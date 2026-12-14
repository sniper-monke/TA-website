import {
  BoxGeometry,
  BufferGeometry,
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  LineBasicMaterial,
  LineLoop,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  Shape,
  ShapeGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { panelDepth, type RoomGeometry, type PanelPlacement } from "@/lib/room-layout";

export type RoomSceneLayout = {
  room: RoomGeometry;
  panel: { width: number; height: number };
  placements: PanelPlacement[];
  surface: string;
};
export type CameraView = "perspective" | "above" | "left" | "right";

export function createRoomPlannerScene(host: HTMLDivElement, onFailure: () => void) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", { antialias: true });
  if (!context) throw new Error("WebGL is unavailable.");
  const renderer = new WebGLRenderer({ canvas, context, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  canvas.setAttribute("aria-hidden", "true");
  host.append(canvas);

  const scene = new Scene();
  scene.background = new Color("#f3ece0");
  const model = new Group();
  scene.add(model, new HemisphereLight("#fff8ec", "#898173", 2.2));
  const light = new DirectionalLight("#fff7eb", 2);
  light.position.set(-4, 8, 5);
  scene.add(light);
  const camera = new PerspectiveCamera(42, 1, 0.015, 100);
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.enableDamping = false;
  controls.minPolarAngle = 0.035;
  controls.maxPolarAngle = Math.PI / 2 - 0.025;

  const material = {
    floor: new MeshStandardMaterial({ color: "#b49171", roughness: 1 }),
    wall: new MeshStandardMaterial({ color: "#eee2d0", roughness: 1 }),
    selected: new MeshStandardMaterial({ color: "#daceb7", roughness: 1 }),
    panel: new MeshStandardMaterial({ color: "#a34e31", roughness: 0.95 }),
    overhead: new MeshStandardMaterial({ color: "#397676", roughness: 0.95 }),
    edge: new LineBasicMaterial({ color: "#a49079" }),
  };
  const geometry = new Set<BufferGeometry>();
  let walls: { group: Group; centre: Vector3; inward: Vector3 }[] = [];
  let roomKey = "";
  let roomRadius = 1;
  let lastSurface = "all";
  const defaultDirection = new Vector3(1, 0.91, 1.22);
  const perspectiveDirection = defaultDirection.clone();
  let frame = 0;
  let failed = false;
  let disposed = false;

  const fail = () => {
    if (failed || disposed) return;
    failed = true;
    onFailure();
  };
  const contextLost = (event: Event) => {
    event.preventDefault();
    fail();
  };
  const render = () => {
    frame = 0;
    if (failed || disposed) return;
    const offset = new Vector3();
    for (const wall of walls) {
      wall.group.visible = offset.copy(camera.position).sub(wall.centre).dot(wall.inward) > 0;
    }
    try {
      renderer.render(scene, camera);
    } catch {
      fail();
    }
  };
  const requestRender = () => {
    if (!frame && !failed && !disposed) frame = requestAnimationFrame(render);
  };
  const fitDistance = () => {
    const vertical = (camera.fov * Math.PI) / 360;
    const limitingHalfAngle = Math.min(vertical, Math.atan(Math.tan(vertical) * camera.aspect));
    return (roomRadius * 1.08) / Math.sin(limitingHalfAngle);
  };
  const setView = (view: CameraView) => {
    const offset = camera.position.clone().sub(controls.target);
    if (view === "left" || view === "right") {
      offset.applyAxisAngle(camera.up, ((view === "left" ? 1 : -1) * Math.PI) / 7);
    } else {
      if (view === "above") offset.set(0, 1, 0.04);
      else offset.copy(perspectiveDirection);
      offset.normalize().multiplyScalar(fitDistance());
    }
    camera.position.copy(controls.target).add(offset);
    controls.update();
    requestRender();
  };
  const resize = () => {
    const { clientWidth, clientHeight } = host;
    if (!clientWidth || !clientHeight) return;
    const previousFit = fitDistance();
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(clientWidth, clientHeight, false);
    const distanceScale = fitDistance() / previousFit;
    camera.position.sub(controls.target).multiplyScalar(distanceScale).add(controls.target);
    controls.update();
    requestRender();
  };
  const observe = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(resize);
  observe?.observe(host);
  window.addEventListener("resize", resize);
  canvas.addEventListener("webglcontextlost", contextLost);
  controls.addEventListener("change", requestRender);
  resize();

  const clearModel = () => {
    model.clear();
    for (const item of geometry) item.dispose();
    geometry.clear();
    walls = [];
  };

  function update({ room, panel, placements, surface }: RoomSceneLayout) {
    clearModel();
    const scale = 4 / Math.max(room.width, room.height, room.length);
    const x = (value: number) => (value - room.width / 2) * scale;
    const z = (value: number) => (value - room.length / 2) * scale;
    const height = room.height * scale;
    const floorOutline = room.corners.map(([px, pz]) => new Vector2(x(px), -z(pz)));
    const floor = new ShapeGeometry(new Shape(floorOutline));
    geometry.add(floor);
    const floorMesh = new Mesh(floor, material.floor);
    floorMesh.rotateX(-Math.PI / 2);
    model.add(floorMesh);
    const outline = new BufferGeometry().setFromPoints(
      room.corners.map(([px, pz]) => new Vector3(x(px), 0.006, z(pz))),
    );
    geometry.add(outline);
    model.add(new LineLoop(outline, material.edge));

    const depth = panelDepth * scale;
    const wallPanel = new BoxGeometry(panel.width * scale, panel.height * scale, depth);
    const ceilingPanel = new BoxGeometry(panel.width * scale, depth, panel.height * scale);
    geometry.add(wallPanel);
    geometry.add(ceilingPanel);
    const groups = new Map<string, Group>();
    for (const wall of room.walls) {
      const [dx, dz] = wall.direction;
      const centre = new Vector3(
        x((wall.start[0] + wall.end[0]) / 2),
        height / 2,
        z((wall.start[1] + wall.end[1]) / 2),
      );
      const wallFace = new PlaneGeometry(wall.span * scale, height);
      geometry.add(wallFace);
      const group = new Group();
      const mesh = new Mesh(wallFace, surface === wall.id ? material.selected : material.wall);
      mesh.rotation.y = -Math.atan2(dz, dx);
      mesh.position.copy(centre);
      group.add(mesh);
      walls.push({ group, centre, inward: new Vector3(-dz, 0, dx) });
      groups.set(wall.id, group);
      model.add(group);
    }

    for (const placement of placements) {
      const wall = room.walls.find(({ id }) => id === placement.surface);
      if (!wall) {
        const mesh = new Mesh(ceilingPanel, material.overhead);
        mesh.position.set(x(placement.x), height - depth / 2, z(placement.z));
        model.add(mesh);
        continue;
      }
      const [dx, dz] = wall.direction;
      const mesh = new Mesh(wallPanel, material.panel);
      mesh.rotation.y = -Math.atan2(dz, dx);
      mesh.position.set(
        x(placement.x) - (dz * depth) / 2,
        placement.y * scale,
        z(placement.z) + (dx * depth) / 2,
      );
      groups.get(wall.id)?.add(mesh);
    }

    const nextKey = [room.width, room.length, room.height, room.shape].join("/");
    if (roomKey !== nextKey || lastSurface !== surface) {
      roomKey = nextKey;
      lastSurface = surface;
      const targetWall = room.walls.find(({ id }) => id === surface);
      if (targetWall) {
        const [dx, dz] = targetWall.direction;
        perspectiveDirection.set(-dz, 0.72, dx).applyAxisAngle(camera.up, Math.PI / 7);
      } else {
        perspectiveDirection.copy(defaultDirection);
      }
      roomRadius = (Math.hypot(room.width, room.height, room.length) * scale) / 2;
      controls.target.set(0, height / 2, 0);
      controls.minDistance = roomRadius * 0.7;
      controls.maxDistance = Math.max(28, fitDistance() * 2);
      setView("perspective");
    }
    requestRender();
  }

  return {
    update,
    setView,
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(frame);
      observe?.disconnect();
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("webglcontextlost", contextLost);
      controls.removeEventListener("change", requestRender);
      controls.dispose();
      clearModel();
      for (const item of Object.values(material)) item.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
