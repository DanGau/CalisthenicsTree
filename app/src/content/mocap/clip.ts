import type { Move, Plant, Pose, Stage } from '../../core/figure'

export const COLS = ['lift', 'shift', 'turn', 'roll', 'twist', 'armOut', 'farArmOut', 'foreOut', 'farForeOut', 'legOut', 'farLegOut', 'shinOut', 'farShinOut'] as const satisfies readonly (keyof Stage)[]

export type Row = number[]

export function clip(base: Omit<Move, 'keys' | 'beats' | 'solid'>, rows: Row[], plants?: Plant[]): Move {
  const shift = rows[rows.length - 1][13] - rows[0][13]
  return {
    solid: true, ms: 1000, ...(base.mode === 'cycle' && shift ? { travel: shift } : {}), ...base, ...(plants?.length ? { plants } : {}),
    keys: rows.map((r) => r.slice(0, 12) as Pose),
    beats: rows.map((r) => ({ ...Object.fromEntries(COLS.map((c, j) => [c, r[12 + j]])), dur: r[25], hold: r[26] })),
  }
}
