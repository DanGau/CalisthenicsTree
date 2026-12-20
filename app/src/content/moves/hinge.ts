import { RUNG, type Move, type Pose, type Stage } from '../../core/figure'
import { H, KNEEL, ang, put, put3, repPath } from './mobility'

const supine = (h: number, feet: [number, number] | null, far?: [number, number]): Pose => {
  const hx = Math.sqrt(46 ** 2 - (h - H.lie) ** 2)
  const t = ang(-hx, h - H.lie)
  const p: Pose = [t, 0, 0, 0, 0, 0, 0, far?.[0] ?? 0, far?.[1] ?? 0, t, -90]
  const legs = feet ? (far ? { foot: feet } : { foot: feet, farFoot: feet }) : {}
  return put(p, [hx, h], { ...legs, hand: [52, H.hand], farHand: [52, H.hand] }, { hand: 1, farHand: 1 })
}
const FEET: [number, number] = [77, H.ankle]
const TOP_THIGH = ang(42.3, -15.3)
const supPin = { x: 'shoulder' as const, at: [0, 0] as [number, number] }

const thrust = (h: number): Pose => {
  const hx = Math.sqrt(46 ** 2 - (h - 43) ** 2)
  const t = ang(-hx, h - 43)
  return put([t, 0, 0, 0, 0, 0, 0, 135, 100, t, -130], [hx, h], { foot: [84, H.ankle], hand: [-40, 37], farHand: [-40, 37] }, { hand: 1, farHand: 1 })
}

const rdl = (t: number, c: number, head: number, far: [number, number], farArm: [number, number] = [0, 0], hip: [number, number] = [-14, 75]): Pose =>
  put([t, 0, 0, ...farArm, 0, 0, ...far, c, head], hip, { foot: [0, H.ankle] })
const hinge = (s: number): Pose => {
  const k = Math.min(1, s / 0.3)
  const k2 = k * (2 - k)
  const lean = 87 * s
  return rdl(180 - lean, 180 - lean, 180 - lean + 3 * s, [-8 - 79 * s, -8 - 79 * s], [0, 0], [-14 * Math.sin((s * Math.PI) / 2), 81 - 6 * k2])
}

const AIR_CAM = 30
const plane = (r: number): [Pose, Partial<Stage>] => {
  const hip: [number, number] = [-14, 75]
  const p: Pose = [93, 25 * r, 110 * r, 0, 0, 0, 0, -87, -87 - 50 * r, 96, 100]
  const [q, st] = put3(p, { roll: -80 * r }, hip, { foot: [0, H.ankle, 0] })
  return [q, { ...st, armOut: 80 * r, farArmOut: 85 * r, farLegOut: -15 * r }]
}
const [air0, air1] = [plane(0), plane(1)]

const lean = (d: number): Pose => {
  const T = 180 - d
  return [T, T - 172, T - 20, T - 172, T - 20, -d, KNEEL, -d, KNEEL, T, T]
}
const catchAt = (d: number): Pose => {
  const T = 180 - d
  const hip: [number, number] = [Math.sin((d * Math.PI) / 180) * 38, H.knee + Math.cos((d * Math.PI) / 180) * 38]
  const sx = hip[0] + Math.sin((T * Math.PI) / 180) * 46
  return put([T, -90, 0, -90, 0, -d, KNEEL, -d, KNEEL, T, T - 10], hip, { hand: [sx + 4, H.hand], farHand: [sx + 4, H.hand] })
}
const nordicPin = { x: 'knee' as const, at: [0, 0] as [number, number] }
const nordic = (d: number, down: number, up: number): Move => ({
  keys: [lean(0), lean(d / 3), lean((2 * d) / 3), lean(d)], ...nordicPin, mode: 'cycle', ms: 1000,
  beats: [{ hold: 0.4, dur: down / 3 }, { dur: down / 3 }, { dur: down / 3 }, { hold: 0.3, dur: up }],
})

const ghd = { t: 'box', x: -70, w: 66, h: 70 } as const
const ext = (t: number, c: number, head: number): Pose => [t, c - 172, c - 20, c - 172, c - 20, -90, -90, -90, -90, c, head]

const STALL_HIP: [number, number] = [-70, 80.5]
const stallPin = (hip: [number, number], wall: 1 | -1 = 1): Partial<Move> => ({ x: 'hip', y: 'hip', at: [hip[0], -hip[1]], props: [{ t: 'stall', x: 0, wall }] })
const back = (deg: number): [number, number] => [STALL_HIP[0] - 76 * Math.sin((deg * Math.PI) / 180), STALL_HIP[1] - 76 * Math.cos((deg * Math.PI) / 180)]
const revHyper = (near: number, far: number): Pose => put([150, 0, 0, 0, 0, 0, 0, 0, 0, 152, 160, -2], STALL_HIP,
  { hand: [0, -RUNG(9)], farHand: [0, -RUNG(9)], foot: near ? back(near) : [-75, H.ankle], farFoot: far ? back(far) : [-75, H.ankle] })

export const MOVES: Record<string, Move> = {
  glute_bridge: { ...repPath((s) => supine(H.lie + (29 - H.lie) * s, FEET), 0.8, 1.5, 0.3, 0.6), ...supPin },
  sl_bridge: { ...repPath((s) => supine(H.lie + (29 - H.lie) * s, FEET, [125 + (TOP_THIGH - 125) * s, 125 + (TOP_THIGH - 125) * s]), 0.8, 1.6, 0.3, 0.6), ...supPin },
  slider_curl: { ...repPath((s) => supine(25 + 4 * s, [117 - 40 * s, H.ankle]), 1, 1.8, 0.3, 0.4), ...supPin },
  sl_hip_thrust: { ...repPath((s) => thrust(15 + 28 * s), 0.8, 1.6, 0.3, 0.6), x: 'foot', at: [84, 0], props: [{ t: 'box', x: -45, w: 50, h: 33 }] },
  sl_rdl: { ...repPath(hinge, 1.9, 1.1, 0.4, 0.3), x: 'foot', ms: 1000 },
  airplane: {
    keys: [air0[0], air1[0]], solid: true, view: AIR_CAM,
    beats: [{ ...air0[1], hold: 0.4, dur: 1.8 }, { ...air1[1], hold: 0.8, dur: 1.8 }],
    mode: 'cycle', x: 'foot', ms: 1000,
  },
  nordic_neg: {
    keys: [lean(0), lean(18), lean(36), lean(52), lean(66), catchAt(75)], ...nordicPin, mode: 'cycle', ms: 1000,
    beats: [{ hold: 0.4, dur: 1 }, { dur: 0.9 }, { dur: 0.9 }, { dur: 0.45 }, { dur: 0.2 }, { hold: 0.6, dur: 1.4 }],
  },
  nordic_pause: {
    keys: [lean(0), lean(22), lean(45), lean(47), lean(62), catchAt(75)], ...nordicPin, mode: 'cycle', ms: 1000,
    beats: [{ hold: 0.4, dur: 1.1 }, { dur: 1.1 }, { hold: 1.4, dur: 0.5 }, { dur: 0.5 }, { dur: 0.25 }, { hold: 0.6, dur: 1.4 }],
  },
  nordic: nordic(66, 3.6, 1.8),
  nordic_strict: nordic(80, 4.5, 2.2),
  stall_hip_ext: {
    keys: [revHyper(0, 0), revHyper(32, 0), revHyper(0, 0), revHyper(0, 32)], mode: 'cycle', ...stallPin(STALL_HIP), ms: 1000,
    beats: [{ hold: 0.2, dur: 1 }, { hold: 0.4, dur: 1.5 }, { hold: 0.2, dur: 1 }, { hold: 0.4, dur: 1.5 }],
  },
  back_ext: { ...repPath((s) => ext(8 + 82 * s, -2 + 92 * s, -8 + 100 * s), 1, 1.6, 0.3, 0.6), x: 'hip', y: 'hip', at: [0, -80], props: [ghd] },
}
