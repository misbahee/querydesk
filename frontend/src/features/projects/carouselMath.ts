export interface ShelfMetrics {
  width: number;
  viewportHeight: number;
  cardHeight: number;
  spineWidth: number;
  coverWidth: number;
  gap: number;
}

export interface CardPose {
  x: number;
  ty: number;
  tz: number;
  rx: number;
  ry: number;
  rz: number;
  zIndex: number;
  spineShade: number;
  coverShade: number;
  visible: boolean;
}

export function smoothstep(x: number): number {
  return x * x * (3 - 2 * x);
}

export function easeOffset(relativeOffset: number): number {
  if (relativeOffset <= -1) return -0.5;
  if (relativeOffset >= 1) return 0.5;
  return (relativeOffset + Math.sin(Math.PI * relativeOffset) / Math.PI) * 0.5;
}

export function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

export function measureShelf(
  width: number,
  viewportHeight: number,
): ShelfMetrics {
  const cardHeight =
    width <= 767
      ? Math.min(width * 0.6, viewportHeight * 0.4)
      : Math.min(viewportHeight * 0.46, width * 0.31);
  return {
    width,
    viewportHeight,
    cardHeight,
    spineWidth: cardHeight * 0.19,
    coverWidth: cardHeight * 0.56,
    gap: cardHeight * 0.03,
  };
}

export function clampShelfTarget(
  value: number,
  count: number,
  isEndless: boolean,
): number {
  return isEndless ? value : Math.max(0, Math.min(count - 1, value));
}

export function shortestWrapTarget(
  currentTarget: number,
  targetIndex: number,
  count: number,
  isEndless: boolean,
): number {
  if (!isEndless) return targetIndex;
  const curr = Math.round(currentTarget);
  const curMod = mod(curr, count);
  let diff = targetIndex - curMod;
  if (diff > count / 2) diff -= count;
  if (diff < -count / 2) diff += count;
  return curr + diff;
}

export function computeCardPose({
  relativeOffset,
  metrics,
  cullLimit,
  tiltX,
  tiltY,
  lift,
}: {
  relativeOffset: number;
  metrics: ShelfMetrics;
  cullLimit: number;
  tiltX: number;
  tiltY: number;
  lift: number;
}): CardPose {
  const { cardHeight, spineWidth, coverWidth, gap } = metrics;
  const x =
    relativeOffset * (spineWidth + gap) +
    (coverWidth - spineWidth + 1.6 * gap) * easeOffset(relativeOffset);
  if (Math.abs(x) > cullLimit) {
    return {
      x,
      ty: 0,
      tz: 0,
      rx: 0,
      ry: 0,
      rz: 0,
      zIndex: 0,
      spineShade: 0,
      coverShade: 0,
      visible: false,
    };
  }

  const absOffset = Math.abs(relativeOffset);
  const openProgress = smoothstep(Math.max(0, 1 - absOffset));

  return {
    x,
    ty: -openProgress * 0.025 * cardHeight - lift * 0.045 * cardHeight,
    tz: openProgress * 0.2 * cardHeight,
    rx: tiltX * openProgress,
    ry: -90 * openProgress + tiltY * openProgress,
    rz: -4.5 * openProgress,
    zIndex: Math.round(100 - absOffset * 4),
    spineShade: openProgress * 0.55,
    coverShade: (1 - openProgress) * 0.5,
    visible: true,
  };
}
