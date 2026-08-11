/**
 * The data-viz palette, in the same values as `styles/theme.css`.
 *
 * Charts read roles from here rather than literal hex, so a palette change is a
 * one-file edit. Every set below was checked with the dataviz validator against
 * the Primer dark canvas `#0d1117` — see the notes on each export. Do not add a
 * 4th categorical hue: past three slots this palette no longer clears the
 * all-pairs CVD floor, so a 4th namespace folds into `other`.
 */

export const SURFACE = '#0d1117';
export const CANVAS = '#010409';
export const LINE = '#30363d';
export const LINE_MUTED = '#21262d';
export const INK = '#e6edf3';
export const INK_MUTED = '#7d8590';
export const INK_SUBTLE = '#6e7681';

/**
 * Categorical — tag namespaces. Fixed order, never cycled.
 * all-pairs on #0d1117: worst CVD ΔE 8.6 (protan), worst normal-vision ΔE 21.1.
 */
export const CATEGORICAL = {
  structure: '#2f81f7',
  technique: '#1a7f37',
  weakness: '#c0871c',
  other: INK_SUBTLE,
} as const;

export type Namespace = keyof typeof CATEGORICAL;

export const namespaceColor = (ns: string): string =>
  (CATEGORICAL as Record<string, string>)[ns] ?? CATEGORICAL.other;

/** Ordinal — hint ladder L0→L4. Monotone lightness, single hue, light end 2.06:1. */
export const HINT_RAMP = ['#693e00', '#845306', '#9e6a03', '#bb8009', '#d29922'] as const;

export const hintColor = (level?: string): string => {
  const i = level ? Number.parseInt(level.replace(/^L/i, ''), 10) : Number.NaN;
  return Number.isFinite(i) ? (HINT_RAMP[Math.min(Math.max(i, 0), 4)] ?? INK_SUBTLE) : INK_SUBTLE;
};

/** Ordinal — generic magnitude (blue). Light end 2.04:1 on the canvas. */
export const SEQUENTIAL = ['#0d419d', '#1158c7', '#1f6feb', '#388bfd', '#58a6ff'] as const;

/** The single accent used when one series is the point. */
export const ACCENT = '#2f81f7';

/** Ordinal — activity heat. Index 0 is a surface (no activity), not a hue step. */
export const HEAT = ['#161b22', '#11552b', '#196c2e', '#26a641', '#39d353'] as const;

/**
 * Status — reserved. Never a series colour, always paired with a glyph + label
 * so meaning never rides on hue alone.
 */
export const STATUS = {
  'solved-optimal': '#3fb950',
  'solved-suboptimal': '#d29922',
  revealed: '#db6d28',
  unsolved: '#f85149',
} as const;

/** Monochrome glyphs that carry outcome meaning without colour. */
export const OUTCOME_GLYPH: Record<string, string> = {
  'solved-optimal': '◆',
  'solved-suboptimal': '◇',
  revealed: '△',
  unsolved: '×',
};

export const outcomeColor = (outcome?: string): string =>
  (STATUS as Record<string, string>)[outcome ?? ''] ?? INK_SUBTLE;

/** Bucket a 0..1 intensity onto the heat ramp. 0 stays on the empty surface. */
export function heatStep(intensity: number): string {
  if (intensity <= 0) return HEAT[0];
  const i = Math.min(HEAT.length - 1, Math.max(1, Math.ceil(intensity * (HEAT.length - 1))));
  return HEAT[i];
}

/** Bucket a 0..1 intensity onto the sequential ramp. */
export function seqStep(intensity: number): string {
  const i = Math.min(
    SEQUENTIAL.length - 1,
    Math.max(0, Math.round(intensity * (SEQUENTIAL.length - 1))),
  );
  return SEQUENTIAL[i];
}
