import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useReducedMotionPreference } from "@/hooks/use-reduced-motion";

export function HomeVideo({
  clip,
  label,
  priority = false,
}: {
  clip: "hero" | "panels" | "workshop";
  label: string;
  priority?: boolean;
}) {
  const reduced = useReducedMotionPreference();
  const frame = useRef<HTMLDivElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [paused, setPaused] = useState(false);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);
  const path = `/images/home/video/${clip}`;

  useEffect(() => {
    const element = frame.current;
    if (!element || reduced) return;
    if (typeof IntersectionObserver === "undefined") {
      setLoaded(true);
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        const inView = (entry?.intersectionRatio ?? 0) >= 0.15;
        setVisible(inView);
        if (inView) setLoaded(true);
      },
      { threshold: 0.15 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [reduced]);

  useEffect(() => {
    const video = player.current;
    if (!video || reduced || failed) return;
    let active = true;
    const syncPlayback = () => {
      if (!visible || paused || document.hidden) {
        video.pause();
      } else {
        void video.play().catch((error: DOMException) => {
          if (active && error.name !== "AbortError") setPaused(true);
        });
      }
    };
    syncPlayback();
    document.addEventListener("visibilitychange", syncPlayback);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", syncPlayback);
    };
  }, [loaded, visible, paused, reduced, failed]);

  return (
    <div className="timber-home-video" data-clip={clip} ref={frame}>
      <div className="timber-home-video-media" aria-hidden="true">
        <img
          src={`${path}.webp`}
          alt=""
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          decoding="async"
        />
        {loaded && !reduced && !failed && (
          <video
            ref={player}
            src={`${path}.mp4`}
            muted
            loop
            playsInline
            preload="none"
            data-started={started}
            onPlaying={() => setStarted(true)}
            onError={() => setFailed(true)}
          />
        )}
      </div>
      {loaded && !reduced && !failed && (
        <button
          className="timber-home-video-control"
          type="button"
          aria-label={`${paused ? "Play" : "Pause"} ${label} video`}
          onClick={() => {
            if (paused && visible && player.current) {
              void player.current.play().then(
                () => setPaused(false),
                () => setPaused(true),
              );
            } else {
              setPaused(!paused);
            }
          }}
        >
          {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
        </button>
      )}
    </div>
  );
}
