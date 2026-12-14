export const shopIntroduction = {
  label: "Explore Our Products",
  description:
    "Discover acoustic solutions for studios, listening rooms and professional spaces. Explore products for absorption, diffusion and bass management, alongside timber acoustic systems, room kits and studio essentials.",
  hero: "/images/home/listening.webp",
  alt: "Timber diffusion and acoustic art installed between loudspeakers in a listening room",
};

export const primaryShopCategories = [
  {
    family: "absorption",
    label: "Acoustic Panels",
    image: "range/absorption-panels",
    hero: "/images/home/installed-panels.webp",
    alt: "Acoustic panels installed on the walls and ceiling of a studio",
    description:
      "Acoustic panels help manage sound reflections and reverberation within a space. Explore Timber Acoustics solutions for recording studios, listening rooms and other interiors, with options across materials, finishes and applications.",
    summary: "Manage reflections and reverberation.",
  },
  {
    family: "bass-traps",
    label: "Bass Traps",
    image: "range/bass-traps",
    description:
      "Explore solutions designed to address low-frequency build-up and improve bass control within a room.",
    summary: "Manage low-frequency build-up.",
  },
  {
    family: "diffusion",
    label: "Diffusers",
    image: "range/wood-diffusers",
    hero: "/images/home/skyline.webp",
    alt: "A timber diffuser installed in a finished listening space",
    description:
      "Explore products designed to scatter sound reflections and help create a more balanced listening environment.",
    summary: "Scatter sound reflections.",
  },
  {
    family: "room-kits",
    label: "Room Kits",
    image: "range/room-kits",
    description:
      "Explore selected acoustic products brought together to help treat a room as a complete space.",
    summary: "Coordinate treatment for a complete room.",
  },
] as const;

export const additionalShopCategories = [
  {
    family: "timberslat",
    label: "TimberSlat",
    image: "hero-slat",
    hero: "/images/timber-theatre.webp",
    alt: "Timber slats on the walls of a home theatre",
    description:
      "Discover timber-based acoustic systems that bring together a considered architectural finish and an acoustic application.",
    summary: "Architectural timber acoustic systems.",
  },
  {
    family: "racks-and-tables",
    label: "Studio Desks & Racks",
    image: "range/studio-furniture",
    description:
      "Explore purpose-designed furniture and equipment solutions for organised and functional studio spaces.",
    summary: "Furniture for organised studio spaces.",
  },
  {
    family: "accessories-and-materials",
    label: "Accessories & Materials",
    image: "range/studio-accessories",
    description:
      "Discover supporting products and materials for acoustic installation and studio requirements.",
    summary: "Installation materials and studio essentials.",
  },
] as const;

export const shopCategories = [...primaryShopCategories, ...additionalShopCategories];
export const acousticMaterials = {
  family: "acoustic-materials",
  label: "Acoustic Materials",
  description: "Browse acoustic materials for studio fit-outs and acoustic installation projects.",
};
export const getShopCategory = (family: string | undefined) =>
  shopCategories.find((category) => category.family === family);
