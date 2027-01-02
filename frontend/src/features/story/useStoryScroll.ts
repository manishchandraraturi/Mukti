import { useCallback, useEffect, useState, type RefObject } from "react";

const SCENE_COUNT = 6;

function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - clamp(t), 3);
}

function easeInOut(t: number): number {
  const c = clamp(t);
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

function localProgress(progress: number, index: number): number {
  const span = 1 / SCENE_COUNT;
  return clamp((progress - index * span) / span);
}

function applySceneAnimations(root: HTMLElement, progress: number): void {
  const t0 = localProgress(progress, 0);
  const dayEl = root.querySelector("#story-day");
  if (dayEl) {
    const dayValue = Math.max(1, Math.round(1 + easeOutCubic(t0) * 720));
    dayEl.textContent = `Day ${dayValue}`;
  }
  const tallyPaths = root.querySelectorAll<SVGPathElement>("#story-tally path");
  tallyPaths.forEach((path, idx) => {
    const local = clamp((t0 - idx * 0.12) / 0.5);
    path.setAttribute("stroke-dasharray", "100");
    path.setAttribute("stroke-dashoffset", String(100 - easeOutCubic(local) * 100));
  });

  const t1 = localProgress(progress, 1);
  const gav1 = root.querySelector("#story-gav1");
  if (gav1) {
    const strike = easeOutCubic(clamp((t1 - 0.15) / 0.4));
    const angle = -32 + strike * 32;
    gav1.setAttribute("transform", `translate(508 214) rotate(${angle.toFixed(1)})`);
  }
  const ring1 = root.querySelector("#story-ring1");
  if (ring1) {
    const r = clamp((t1 - 0.45) / 0.4);
    ring1.setAttribute("r", String(14 + r * 52));
    ring1.setAttribute("opacity", String(r > 0 ? (1 - r) * 0.85 : 0));
  }
  const stR = root.querySelector<SVGGElement>("#story-stR");
  if (stR) {
    const s = easeOutCubic(clamp((t1 - 0.42) / 0.3));
    const scale = 1.45 - s * 0.45;
    stR.setAttribute("transform", `translate(400 225) rotate(-11) scale(${scale.toFixed(3)})`);
    stR.setAttribute("opacity", String(s));
  }

  const t2 = localProgress(progress, 2);
  const scan = root.querySelector("#story-scan");
  if (scan) {
    const y = 140 + easeInOut(t2) * 176;
    scan.setAttribute("y", y.toFixed(1));
  }
  ["#story-h1", "#story-h2", "#story-h3"].forEach((sel, idx) => {
    const el = root.querySelector(sel);
    if (el) {
      const lit = clamp((t2 - (0.14 + idx * 0.2)) / 0.15);
      el.setAttribute("opacity", (0.25 + lit * 0.75).toFixed(2));
    }
  });
  const bar = root.querySelector("#story-bar");
  const td = root.querySelector("#story-td");
  if (bar) {
    const fill = 20 + easeOutCubic(t2) * 194;
    bar.setAttribute("width", fill.toFixed(1));
    if (td) {
      td.setAttribute("transform", `translate(${(398 + fill).toFixed(1)} 0)`);
    }
  }
  const mag = root.querySelector("#story-mag");
  if (mag) {
    const my = 198 + easeInOut(t2) * 76;
    const mx = 160 + Math.sin(t2 * Math.PI) * 90;
    mag.setAttribute("transform", `translate(${mx.toFixed(1)} ${my.toFixed(1)})`);
  }
  const pills = root.querySelector("#story-pl");
  if (pills) {
    const p = easeOutCubic(clamp((t2 - 0.52) / 0.32));
    pills.setAttribute("opacity", p.toFixed(2));
    pills.setAttribute("transform", `translate(0 ${(14 - p * 14).toFixed(1)})`);
  }

  const t3 = localProgress(progress, 3);
  const sig = root.querySelector("#story-sig");
  if (sig) {
    const drawn = easeOutCubic(clamp(t3 / 0.45));
    sig.setAttribute("stroke-dasharray", "100");
    sig.setAttribute("stroke-dashoffset", String(100 - drawn * 100));
  }
  const ap = root.querySelector("#story-ap");
  if (ap) {
    const glide = easeInOut(clamp((t3 - 0.45) / 0.5));
    const ax = 296 + glide * 196;
    const ay = 92 + Math.sin(glide * Math.PI) * -28;
    const scale = 1 - glide * 0.24;
    ap.setAttribute("transform", `translate(${ax.toFixed(1)} ${ay.toFixed(1)}) scale(${scale.toFixed(3)})`);
  }

  const t4 = localProgress(progress, 4);
  const gav2 = root.querySelector("#story-gav2");
  if (gav2) {
    const strike = easeOutCubic(clamp((t4 - 0.1) / 0.35));
    gav2.setAttribute("transform", `translate(508 214) rotate(${(-26 + strike * 26).toFixed(1)})`);
  }
  const ring2 = root.querySelector("#story-ring2");
  if (ring2) {
    const r = clamp((t4 - 0.36) / 0.42);
    ring2.setAttribute("r", String(14 + r * 58));
    ring2.setAttribute("opacity", String(r > 0 ? (1 - r) * 0.85 : 0));
  }
  const stG = root.querySelector("#story-stG");
  if (stG) {
    const s = easeOutCubic(clamp((t4 - 0.38) / 0.32));
    const scale = 1.38 - s * 0.38;
    stG.setAttribute("transform", `translate(400 225) rotate(-7) scale(${scale.toFixed(3)})`);
    stG.setAttribute("opacity", String(s));
  }

  const t5 = localProgress(progress, 5);
  const sun = root.querySelector("#story-sun");
  const halo = root.querySelector("#story-halo");
  const rise = easeOutCubic(t5);
  if (sun) {
    sun.setAttribute("cy", (306 - rise * 68).toFixed(1));
  }
  if (halo) {
    halo.setAttribute("transform", `translate(0 ${(-rise * 52).toFixed(1)})`);
  }
  const gateL = root.querySelector("#story-gate-l") as SVGGElement | null;
  const gateR = root.querySelector("#story-gate-r") as SVGGElement | null;
  const open = easeInOut(clamp(t5 / 0.72));
  if (gateL) {
    gateL.style.transformOrigin = "298px 250px";
    gateL.style.transform = `perspective(900px) rotateY(${(-open * 76).toFixed(1)}deg)`;
  }
  if (gateR) {
    gateR.style.transformOrigin = "502px 250px";
    gateR.style.transform = `perspective(900px) rotateY(${(open * 76).toFixed(1)}deg)`;
  }
  const walk = root.querySelector("#story-walk");
  if (walk) {
    const w = easeOutCubic(clamp((t5 - 0.25) / 0.65));
    const scale = 0.84 + w * 0.42;
    walk.setAttribute("transform", `translate(400 ${(284 + w * 38).toFixed(1)}) scale(${scale.toFixed(3)})`);
  }
  const bird = root.querySelector("#story-bird");
  if (bird) {
    const b = easeOutCubic(clamp((t5 - 0.1) / 0.9));
    bird.setAttribute("transform", `translate(${(-24 + b * 68).toFixed(1)} ${(16 - b * 36).toFixed(1)})`);
  }
}

export interface UseStoryScrollResult {
  activeScene: number;
  progress: number;
  reducedMotion: boolean;
  scrollToScene: (index: number) => void;
}

export function useStoryScroll(
  rootRef: RefObject<HTMLDivElement | null>,
  trackRef: RefObject<HTMLDivElement | null>,
): UseStoryScrollResult {
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return false;
    }
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });
  const [activeScene, setActiveScene] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return undefined;
    }
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const listener = (event: MediaQueryListEvent): void => setReducedMotion(event.matches);
    mq.addEventListener("change", listener);
    return () => mq.removeEventListener("change", listener);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return undefined;
    }
    if (reducedMotion) {
      applySceneAnimations(root, 1);
      return undefined;
    }

    let current = 0;
    let target = 0;
    let ryCurrent = 0;
    let rxCurrent = 0;
    let ryTarget = 0;
    let rxTarget = 0;
    let rafId = 0;
    let lastScene = -1;

    function measureTarget(): void {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      target = clamp(-rect.top / scrollable);
    }

    function onPointerMove(event: PointerEvent): void {
      const nx = event.clientX / Math.max(1, window.innerWidth) - 0.5;
      const ny = event.clientY / Math.max(1, window.innerHeight) - 0.5;
      ryTarget = nx * 7;
      rxTarget = -ny * 5;
    }

    function tick(): void {
      current += (target - current) * 0.1;
      ryCurrent += (ryTarget - ryCurrent) * 0.08;
      rxCurrent += (rxTarget - rxCurrent) * 0.08;

      if (root) {
        root.style.setProperty("--story-ry", `${ryCurrent.toFixed(2)}deg`);
        root.style.setProperty("--story-rx", `${rxCurrent.toFixed(2)}deg`);
        const fill = root.querySelector<HTMLDivElement>(".story-progress-fill");
        if (fill) {
          fill.style.width = `${(current * 100).toFixed(2)}%`;
        }
        applySceneAnimations(root, current);

        const nextScene = Math.min(SCENE_COUNT - 1, Math.floor(current * SCENE_COUNT));
        if (nextScene !== lastScene) {
          lastScene = nextScene;
          setActiveScene(nextScene);
        }
        setProgress(current);

        const sceneNodes = root.querySelectorAll<HTMLElement>(".story-scene");
        const captionNodes = root.querySelectorAll<HTMLElement>(".story-caption");
        sceneNodes.forEach((node, idx) => {
          const isCurrent = idx === nextScene;
          node.dataset.active = String(isCurrent);
          node.style.opacity = isCurrent ? "1" : "0";
        });
        captionNodes.forEach((node, idx) => {
          const isCurrent = idx === nextScene;
          node.dataset.active = String(isCurrent);
          node.style.opacity = isCurrent ? "1" : "0";
        });
      }
      rafId = window.requestAnimationFrame(tick);
    }

    measureTarget();
    window.addEventListener("scroll", measureTarget, { passive: true });
    window.addEventListener("resize", measureTarget, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("scroll", measureTarget);
      window.removeEventListener("resize", measureTarget);
      window.removeEventListener("pointermove", onPointerMove);
      window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion, rootRef, trackRef]);

  const scrollToScene = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(SCENE_COUNT - 1, index));
      if (reducedMotion) {
        document.getElementById(`story-card-${clamped}`)?.scrollIntoView({ behavior: "auto" });
        return;
      }
      const track = trackRef.current;
      if (!track) return;
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const top = track.offsetTop + ((clamped + 0.5) / SCENE_COUNT) * scrollable;
      window.scrollTo({ top, behavior: "smooth" });
    },
    [reducedMotion, trackRef],
  );

  return { activeScene, progress, reducedMotion, scrollToScene };
}
