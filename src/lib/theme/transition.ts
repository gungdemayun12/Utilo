const DURATION = 520;
const FRAMES = 10;
const STORAGE_KEY = "utilo:glitch-pattern";

type Strip = [number, number];
type Rect = [number, number, number, number];

type Pattern = {
  axis: "X" | "Y";
  make: () => (time: number) => Rect[];
};

function strips(min: number, max: number): Strip[] {
  const runs: Strip[] = [];
  for (let start = 0; start < 100; ) {
    const end = Math.min(100, start + min + Math.random() * (max - min));
    runs.push([start, end]);
    start = end;
  }
  return runs;
}

const PATTERNS: Pattern[] = [
  // Scatter: full-width bands break through at staggered times.
  {
    axis: "X",
    make: () => {
      const bands = strips(2, 12).map(([top, bottom]) => ({
        top,
        bottom,
        at: Math.random() ** 0.8 * 0.9,
      }));
      return (time) =>
        bands
          .filter((band) => band.at <= time)
          .map(({ top, bottom }) => [0, top, 100, bottom]);
    },
  },
  // Center: a horizontal tear widens outward from the middle.
  {
    axis: "X",
    make: () => {
      const bands = strips(1.5, 7.5).map(([top, bottom]) => {
        const distance = Math.abs((top + bottom) / 2 - 50) / 50;
        const middle = top <= 50 && bottom >= 50;
        return {
          top,
          bottom,
          at: middle
            ? 0
            : Math.min(0.75, distance * 0.5 + Math.random() * 0.2),
          speed: 120 + Math.random() * 180,
        };
      });
      return (time) =>
        bands.flatMap(({ top, bottom, at, speed }) => {
          const half = Math.min(50, (time - at) * speed + 1);
          return time < at ? [] : [[50 - half, top, 50 + half, bottom]];
        });
    },
  },
  // Blocks: uneven grid cells flip in sequence.
  {
    axis: "X",
    make: () => {
      const columns = strips(5, 12);
      const cells = strips(7, 16).flatMap(([top, bottom]) =>
        columns.map(([left, right]) => ({
          rect: [left, top, right, bottom] as Rect,
          at: Math.random() ** 0.9 * 0.9,
        })),
      );
      return (time) =>
        cells.filter((cell) => cell.at <= time).map((cell) => cell.rect);
    },
  },
  // Scan: thin horizontal bands sweep up or down like a CRT refresh.
  {
    axis: "X",
    make: () => {
      const down = Math.random() < 0.5;
      const bands = strips(1.5, 6).map(([top, bottom]) => ({
        top,
        bottom,
        at: Math.min(
          0.92,
          ((down ? top : 100 - bottom) / 100) * 0.8 + Math.random() * 0.12,
        ),
      }));
      return (time) =>
        bands
          .filter((band) => band.at <= time)
          .map(({ top, bottom }) => [0, top, 100, bottom]);
    },
  },
  // Drip: vertical columns fall from the top edge at varying speeds.
  {
    axis: "Y",
    make: () => {
      const columns = strips(2, 9).map(([left, right]) => ({
        left,
        right,
        at: Math.random() ** 0.9 * 0.6,
        speed: 250 + Math.random() * 350,
      }));
      return (time) =>
        columns.flatMap(({ left, right, at, speed }) =>
          time < at
            ? []
            : [[left, 0, right, Math.min(100, (time - at) * speed + 4)]],
        );
    },
  },
];

function pickPattern(): Pattern {
  let last = -1;
  try {
    last = Number(sessionStorage.getItem(STORAGE_KEY) ?? -1);
  } catch {
    last = -1;
  }

  let index = Math.floor(Math.random() * PATTERNS.length);
  if (index === last) {
    index =
      (index + 1 + Math.floor(Math.random() * (PATTERNS.length - 1))) %
      PATTERNS.length;
  }

  try {
    sessionStorage.setItem(STORAGE_KEY, String(index));
  } catch {
    // Ignore storage restriction
  }

  return PATTERNS[index];
}

function toClipPolygon(rects: Rect[]): string {
  if (rects.length === 0) return "inset(50%)";
  const point = (x: number, y: number) => `${x.toFixed(2)}% ${y.toFixed(2)}%`;
  const points = rects.flatMap(([left, top, right, bottom]) => [
    point(0, top),
    point(left, top),
    point(right, top),
    point(right, bottom),
    point(left, bottom),
    point(left, top),
    point(0, top),
  ]);
  return `polygon(${points.join(", ")})`;
}

function buildKeyframes(): { incoming: Keyframe[]; outgoing: Keyframe[] } {
  const { axis, make } = pickPattern();
  const through = make();
  const jolt = (frame: number, reach: number) =>
    `translate${axis}(${((Math.random() * 2 - 1) * reach * (1 - frame / FRAMES)).toFixed(1)}px)`;
  const steps = Array.from({ length: FRAMES }, (_, frame) => frame);

  return {
    incoming: [
      ...steps.map((frame) => ({
        offset: frame / FRAMES,
        clipPath: toClipPolygon(through(frame / (FRAMES - 1))),
        transform: jolt(frame, 18),
        easing: "steps(1, end)",
      })),
      { offset: 1, clipPath: "inset(0)", transform: "none" },
    ],
    outgoing: [
      ...steps.map((frame) => ({
        offset: frame / FRAMES,
        transform: jolt(frame, 8),
        easing: "steps(1, end)",
      })),
      { offset: 1, transform: "none" },
    ],
  };
}

type ViewTransitionDocument = Document & {
  startViewTransition?: (callback: () => void) => {
    ready: Promise<void>;
    finished: Promise<void>;
  };
};

export function playThemeTransition(applyUpdate: () => void): void {
  if (typeof document === "undefined" || typeof window === "undefined") {
    applyUpdate();
    return;
  }

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const doc = document as ViewTransitionDocument;

  if (reduced || typeof doc.startViewTransition !== "function") {
    applyUpdate();
    return;
  }

  const transition = doc.startViewTransition(() => {
    applyUpdate();
  });

  transition.ready
    .then(() => {
      const { incoming, outgoing } = buildKeyframes();
      document.documentElement.animate(incoming, {
        duration: DURATION,
        pseudoElement: "::view-transition-new(root)",
      });
      document.documentElement.animate(outgoing, {
        duration: DURATION,
        pseudoElement: "::view-transition-old(root)",
      });
    })
    .catch(() => {
      // View transition cancelled or skipped; DOM already reflects new theme.
    });
}
