"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import {
  ARTWORK_IDS,
  type ArtworkId,
  getArtworkCropStyle,
  type ShelfFilter,
} from "./demoVolumes";

export interface BookshelfItem {
  id: string;
  artworkId: ArtworkId;
  title: string;
  subtitle: string;
  preset: string;
  metaLine: string;
  category: Exclude<ShelfFilter, "all">;
}

interface EndlessBookshelfProps {
  items: BookshelfItem[];
  initialIndex?: number;
  focusId?: string | null;
  onOpenItem: (item: BookshelfItem) => void;
  onDeleteItem?: (item: BookshelfItem) => void;
}

const TABS: { key: ShelfFilter; label: string }[] = [
  { key: "all", label: "ALL" },
  { key: "recent", label: "RECENT" },
  { key: "agentic", label: "AGENTIC" },
  { key: "simple", label: "SIMPLE" },
];

function smoothstep(x: number) {
  return x * x * (3 - 2 * x);
}

function easeOffset(r: number) {
  if (r <= -1) return -0.5;
  if (r >= 1) return 0.5;
  return (r + Math.sin(Math.PI * r) / Math.PI) * 0.5;
}

function mod(n: number, m: number) {
  return ((n % m) + m) % m;
}

/**
 * Interactive endless 3D horizontal carousel of vertical book volumes.
 * Ported directly from docs/prototypes/querydesk-bookshelf.html.
 */
export function EndlessBookshelf({
  items,
  initialIndex = 0,
  focusId = null,
  onOpenItem,
  onDeleteItem,
}: EndlessBookshelfProps) {
  const safeItems = useMemo<BookshelfItem[]>(() => items, [items]);

  const count = safeItems.length;
  // Wrap endlessly once there are enough unique items to form a continuous shelf.
  const isEndless = count >= 4;
  const totalVirtual = isEndless ? count * 3 : count;
  const startS =
    Math.min(initialIndex, Math.max(0, count - 1)) + (isEndless ? count : 0);

  const [activeIdx, setActiveIdx] = useState(
    () => mod(Math.round(startS), Math.max(1, count)),
  );
  const [activeTab, setActiveTab] = useState<ShelfFilter>("all");

  const shelfRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const playBtnRef = useRef<HTMLButtonElement>(null);
  const tabIndRef = useRef<HTMLSpanElement>(null);
  const tabBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tapeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const spineRefs = useRef<(HTMLDivElement | null)[]>([]);
  const coverRefs = useRef<(HTMLDivElement | null)[]>([]);

  const targetRef = useRef(startS);
  const scrollRef = useRef(startS);
  const activeRef = useRef(activeIdx);
  const itemsRef = useRef(safeItems);
  const onOpenRef = useRef(onOpenItem);

  useEffect(() => {
    itemsRef.current = safeItems;
  }, [safeItems]);

  useEffect(() => {
    onOpenRef.current = onOpenItem;
  }, [onOpenItem]);

  const currentItem = safeItems[activeIdx] ?? safeItems[0];

  // Focus a newly created Project by ID when requested by the parent shelf.
  useEffect(() => {
    if (!focusId || count === 0) return;
    const idx = safeItems.findIndex((item) => item.id === focusId);
    if (idx === -1) return;
    if (isEndless) {
      const curr = Math.round(targetRef.current);
      const curMod = mod(curr, count);
      let diff = idx - curMod;
      if (diff > count / 2) diff -= count;
      if (diff < -count / 2) diff += count;
      targetRef.current = curr + diff;
    } else {
      targetRef.current = idx;
    }
    setActiveIdx(idx);
    activeRef.current = idx;
  }, [focusId, safeItems, count, isEndless]);

  // Keep sliding pill indicator aligned with the selected filter tab.
  useEffect(() => {
    const activeTabIndex = TABS.findIndex((tab) => tab.key === activeTab);
    const btn = tabBtnRefs.current[activeTabIndex >= 0 ? activeTabIndex : 0];
    const ind = tabIndRef.current;
    if (btn && ind) {
      ind.style.width = `${btn.offsetWidth}px`;
      ind.style.transform = `translateX(${btn.offsetLeft}px)`;
    }
  }, [activeTab, count]);

  useEffect(() => {
    if (count === 0) return;

    const shelf = shelfRef.current;
    const stage = stageRef.current;
    const playBtn = playBtnRef.current;
    if (!shelf || !stage || !playBtn) return;

    const reduceMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = reduceMQ.matches;
    const onReduceChange = (e: MediaQueryListEvent) => {
      reduced = e.matches;
    };
    reduceMQ.addEventListener("change", onReduceChange);

    let W = window.innerWidth;
    let VH = window.innerHeight;
    let H = Math.min(VH * 0.46, W * 0.31);
    let ws = H * 0.19;
    let d = H * 0.56;
    let gap = H * 0.03;
    let shelfCy = VH / 2;

    const measure = () => {
      W = window.innerWidth;
      VH = window.innerHeight;
      H = W <= 767 ? Math.min(W * 0.6, VH * 0.4) : Math.min(VH * 0.46, W * 0.31);
      ws = H * 0.19;
      d = H * 0.56;
      gap = H * 0.03;
      stage.style.setProperty("--ws", `${ws}px`);
      stage.style.setProperty("--d", `${d}px`);
      const sr = shelf.getBoundingClientRect();
      shelfCy = sr.top + sr.height / 2;
    };

    measure();
    window.addEventListener("resize", measure);

    let mx = W / 2;
    let my = VH / 2;
    let pointerSeen = false;
    let hoverV = -1;
    let tiltX = 0;
    let tiltY = 0;
    let dragActive = false;
    let dragging = false;
    let dragStartX = 0;
    let dragT0 = 0;
    let dragPid = -1;
    let suppressClick = false;
    let wheelTimer: ReturnType<typeof setTimeout> | undefined;

    const lifts = new Float32Array(totalVirtual);
    const rs = new Float32Array(totalVirtual);

    const clampTarget = (value: number) =>
      isEndless ? value : Math.max(0, Math.min(count - 1, value));

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      dragActive = true;
      dragging = false;
      dragStartX = e.clientX;
      dragT0 = targetRef.current;
      dragPid = e.pointerId;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "touch") {
        mx = e.clientX;
        my = e.clientY;
        pointerSeen = true;
      }
      if (dragActive && e.pointerId === dragPid) {
        const dx = e.clientX - dragStartX;
        if (!dragging && Math.abs(dx) > 5) {
          dragging = true;
          suppressClick = true;
          try {
            shelf.setPointerCapture(dragPid);
          } catch {
            // ignore capture errors on synthetic pointers
          }
        }
        if (dragging) {
          targetRef.current = clampTarget(dragT0 - dx / (ws + gap));
        }
      }
    };

    const endDrag = (e: PointerEvent) => {
      if (!dragActive || e.pointerId !== dragPid) return;
      if (dragging) {
        targetRef.current = clampTarget(Math.round(targetRef.current));
        window.setTimeout(() => {
          suppressClick = false;
        }, 0);
      }
      dragActive = false;
      dragging = false;
      dragPid = -1;
    };

    const onWheel = (e: WheelEvent) => {
      if (document.querySelector("dialog[open]")) return;
      e.preventDefault();
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      targetRef.current = clampTarget(
        targetRef.current + (delta / (ws + gap)) * 0.5,
      );
      if (wheelTimer) clearTimeout(wheelTimer);
      wheelTimer = setTimeout(() => {
        targetRef.current = clampTarget(Math.round(targetRef.current));
      }, 160);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (document.querySelector("dialog[open]")) return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        targetRef.current = clampTarget(Math.round(targetRef.current) - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        targetRef.current = clampTarget(Math.round(targetRef.current) + 1);
      } else if (e.key === "Enter" && document.activeElement === document.body) {
        const current = itemsRef.current[activeRef.current];
        if (current) onOpenRef.current(current);
      }
    };

    const tapeEls = tapeRefs.current.slice(0, totalVirtual);
    const tapeEnterHandlers: Array<() => void> = [];
    const tapeLeaveHandlers: Array<() => void> = [];
    const tapeClickHandlers: Array<() => void> = [];

    for (let v = 0; v < totalVirtual; v++) {
      const el = tapeEls[v];
      if (!el) continue;
      const enter = () => {
        hoverV = v;
      };
      const leave = () => {
        if (hoverV === v) hoverV = -1;
      };
      const click = () => {
        if (suppressClick) return;
        const r = rs[v];
        if (Math.abs(r) < 0.5) {
          const item = itemsRef.current[v % count];
          if (item) onOpenRef.current(item);
        } else {
          targetRef.current = clampTarget(Math.round(scrollRef.current + r));
        }
      };
      tapeEnterHandlers[v] = enter;
      tapeLeaveHandlers[v] = leave;
      tapeClickHandlers[v] = click;
      el.addEventListener("pointerenter", enter);
      el.addEventListener("pointerleave", leave);
      el.addEventListener("click", click);
    }

    shelf.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      let s = scrollRef.current;
      let T = targetRef.current;
      const diff = T - s;
      if (Math.abs(diff) < 1e-4 || reduced) {
        s = T;
      } else {
        const k = dragging ? 18 : 5.2;
        s += diff * (1 - Math.exp(-k * dt));
      }

      if (isEndless && Math.abs(s - startS) > 4 * count) {
        const shift = Math.round((s - startS) / totalVirtual) * totalVirtual;
        if (shift !== 0) {
          s -= shift;
          T -= shift;
          dragT0 -= shift;
        }
      } else if (!isEndless) {
        s = clampTarget(s);
        T = clampTarget(T);
      }

      scrollRef.current = s;
      targetRef.current = T;

      const curIdx = mod(Math.round(s), count);
      if (curIdx !== activeRef.current) {
        activeRef.current = curIdx;
        setActiveIdx(curIdx);
      }

      const settled = Math.abs(T - s) < 0.3;
      const onCover =
        pointerSeen &&
        settled &&
        Math.abs(mx - W / 2) <= 0.55 * d &&
        Math.abs(my - shelfCy) <= 0.55 * H;

      let targetTiltY = 0;
      let targetTiltX = 0;
      if (onCover) {
        targetTiltY = ((mx - W / 2) / (0.55 * d)) * 9;
        targetTiltX = -((my - shelfCy) / (H / 2)) * 6;
      } else if (pointerSeen) {
        targetTiltY = ((mx - W / 2) / W) * 5;
      }

      const kTilt = reduced ? 1 : 1 - Math.exp(-7 * dt);
      tiltY += (targetTiltY - tiltY) * kTilt;
      tiltX += (targetTiltX - tiltX) * kTilt;

      const cullLimit = W / 2 + 1.5 * d;
      const kLift = reduced ? 1 : 1 - Math.exp(-12 * dt);

      for (let v = 0; v < totalVirtual; v++) {
        const el = tapeRefs.current[v];
        const sp = spineRefs.current[v];
        const cv = coverRefs.current[v];
        if (!el || !sp || !cv) continue;

        let r = isEndless ? mod(v - s, totalVirtual) : v - s;
        if (isEndless && r > totalVirtual / 2) r -= totalVirtual;
        rs[v] = r;

        const x = r * (ws + gap) + (d - ws + 1.6 * gap) * easeOffset(r);
        if (Math.abs(x) > cullLimit) {
          if (el.style.visibility !== "hidden") el.style.visibility = "hidden";
          continue;
        }
        if (el.style.visibility !== "visible") el.style.visibility = "visible";

        const absR = Math.abs(r);
        const o = smoothstep(Math.max(0, 1 - absR));
        const liftTarget = hoverV === v && absR > 0.5 ? 1 : 0;
        lifts[v] += (liftTarget - lifts[v]) * kLift;

        const ry = -90 * o + tiltY * o;
        const rx = tiltX * o;
        const rz = -4.5 * o;
        const tz = o * 0.2 * H;
        const ty = -o * 0.025 * H - lifts[v] * 0.045 * H;

        el.style.transform = `translate3d(${x.toFixed(2)}px,${ty.toFixed(2)}px,${tz.toFixed(2)}px) rotateZ(${rz.toFixed(3)}deg) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg)`;
        el.style.zIndex = String(Math.round(100 - absR * 4));
        sp.style.setProperty("--shade", (o * 0.55).toFixed(3));
        cv.style.setProperty("--shade", ((1 - o) * 0.5).toFixed(3));
      }

      const playScale = smoothstep(Math.max(0, 1 - Math.abs(T - s) * 3));
      const px = W / 2 - 0.5 * d - 6;
      const py = shelfCy + 0.36 * H;
      playBtn.style.transform = `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0) scale(${playScale.toFixed(4)})`;
      playBtn.style.pointerEvents = playScale > 0.5 ? "auto" : "none";

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      if (wheelTimer) clearTimeout(wheelTimer);
      reduceMQ.removeEventListener("change", onReduceChange);
      window.removeEventListener("resize", measure);
      shelf.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", endDrag);
      window.removeEventListener("pointercancel", endDrag);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
      for (let v = 0; v < totalVirtual; v++) {
        const el = tapeEls[v];
        if (!el) continue;
        if (tapeEnterHandlers[v]) {
          el.removeEventListener("pointerenter", tapeEnterHandlers[v]);
        }
        if (tapeLeaveHandlers[v]) {
          el.removeEventListener("pointerleave", tapeLeaveHandlers[v]);
        }
        if (tapeClickHandlers[v]) {
          el.removeEventListener("click", tapeClickHandlers[v]);
        }
      }
    };
  }, [count, isEndless, startS, totalVirtual]);

  const jumpToCategory = (cat: ShelfFilter) => {
    setActiveTab(cat);
    if (count === 0) return;
    let targetIdx = 0;
    if (cat !== "all") {
      const found = safeItems.findIndex((item) => item.category === cat);
      if (found === -1) return;
      targetIdx = found;
    }
    if (isEndless) {
      const curr = Math.round(targetRef.current);
      const curMod = mod(curr, count);
      let diff = targetIdx - curMod;
      if (diff > count / 2) diff -= count;
      if (diff < -count / 2) diff += count;
      targetRef.current = curr + diff;
    } else {
      targetRef.current = targetIdx;
    }
  };

  if (count === 0 || !currentItem) {
    return null;
  }

  return (
    <>
      <nav className="qd-tabs" aria-label="Project Filters">
        <span ref={tabIndRef} className="qd-tab-ind" aria-hidden="true" />
        {TABS.map((tab, i) => (
          <button
            key={tab.key}
            ref={(el) => {
              tabBtnRefs.current[i] = el;
            }}
            type="button"
            onClick={() => jumpToCategory(tab.key)}
            className={`qd-lbl qd-tab ${activeTab === tab.key ? "on" : ""}`}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <section
        ref={shelfRef}
        className="qd-carousel-shelf"
        aria-label="Project Archive Shelf"
      >
        <div ref={stageRef} className="qd-carousel-stage">
          {Array.from({ length: totalVirtual }, (_, v) => {
            const item = safeItems[v % count];
            const artworkId = item.artworkId ?? ARTWORK_IDS[v % ARTWORK_IDS.length];
            return (
              <div
                key={v}
                ref={(el) => {
                  tapeRefs.current[v] = el;
                }}
                className="qd-tape"
                aria-label={item.title}
              >
                <div
                  ref={(el) => {
                    spineRefs.current[v] = el;
                  }}
                  className="qd-sp"
                  style={getArtworkCropStyle(`spine-${artworkId}`)}
                />
                <div
                  ref={(el) => {
                    coverRefs.current[v] = el;
                  }}
                  className="qd-cv"
                  style={getArtworkCropStyle(`cover-${artworkId}`)}
                />
              </div>
            );
          })}
        </div>
      </section>

      <button
        ref={playBtnRef}
        type="button"
        onClick={() => onOpenItem(currentItem)}
        className="qd-play-ring"
        aria-label={`Open ${currentItem.title}`}
      >
        <svg viewBox="0 0 12 12" className="h-3 w-3 translate-x-[1.5px]" aria-hidden="true">
          <polygon points="2,1 11,6 2,11" fill="currentColor" />
        </svg>
      </button>

      <div className="qd-cap" aria-live="polite">
        <button
          type="button"
          onClick={() => onOpenItem(currentItem)}
          className="font-editorial cursor-pointer text-2xl leading-tight font-normal tracking-[-0.01em] text-[var(--qd-ink)] transition hover:text-white sm:text-[31px]"
        >
          {currentItem.title}
        </button>
        <span className="qd-lbl font-medium text-[var(--qd-accent)]">
          {currentItem.subtitle} / {currentItem.preset}
        </span>
        <div className="flex items-center gap-3">
          <span className="text-[11px] font-medium tracking-[0.08em] text-[var(--qd-ink)]/85 uppercase">
            {currentItem.metaLine}
          </span>
          {onDeleteItem ? (
            <button
              type="button"
              onClick={() => onDeleteItem(currentItem)}
              aria-label={`Delete ${currentItem.title}`}
              className="cursor-pointer rounded-full border border-[var(--qd-ink)]/25 px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.08em] text-[var(--qd-ink-muted)] uppercase transition hover:border-[var(--qd-accent)] hover:text-[var(--qd-accent)]"
            >
              Delete
            </button>
          ) : null}
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          const next = Math.round(targetRef.current) - 1;
          targetRef.current = isEndless ? next : Math.max(0, next);
        }}
        className="qd-arr left-1.5 sm:left-5"
        aria-label="Previous project"
      >
        <svg
          viewBox="0 0 18 10"
          className="h-2.5 w-[18px]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="square"
          aria-hidden="true"
        >
          <path d="M5 1 L1 5 L5 9 M1.5 5 L17 5" />
        </svg>
      </button>
      <button
        type="button"
        onClick={() => {
          const next = Math.round(targetRef.current) + 1;
          targetRef.current = isEndless ? next : Math.min(count - 1, next);
        }}
        className="qd-arr right-1.5 sm:right-5"
        aria-label="Next project"
      >
        <svg
          viewBox="0 0 18 10"
          className="h-2.5 w-[18px]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="square"
          aria-hidden="true"
        >
          <path d="M13 1 L17 5 L13 9 M16.5 5 L1 5" />
        </svg>
      </button>
    </>
  );
}
