# Engine notes

Reasons the code can't show. The code itself carries no comments: `npm run lint` rejects them (`eslint.config.js` for TS/JS, `tools/comments.ts` for CSS, HTML, Python, shell and YAML). Tool directives and the credit headers of generated `content/mocap/` clips are allowed.

## Figure (`core/figure.ts`)

- **Units.** 1 unit ≈ 1.1 cm. `z` points toward the viewer. Stall bar rungs: every 13 from y -13 to -221, `RUNG(1)` lowest, 17 top.
- **Pinning** uses true heights, then the camera, with the pinned joint at depth 0. Otherwise contacts drift as the camera or body turns.
- **Key speeds.** Both sides of a key share one speed, clamped to 3× the segment's mean. Different speeds read as a pop; faster ones overshoot.
- **Bounce** replays transition `i - 1 → i` reversed, mirrored easing included.
- **Spin correction** `(L* - L)/I` integrates to zero, so the landing pose is kept. Angles grow clockwise on screen, opposite to L.
- **Balance** minimises `err² + BAL_REG·d²`. Where turning the arms barely moves the centre of mass, the small-turn term stops a drift between roots. `BAL_REG` is units² of error per degree² of turn.
- **Plants** hold a joint at its lowest height in the window: the pin keeps the lowest point down, so a higher target fights it. Overlapping weights add, so short gaps hold. The strongest contact moves the body, unless a hand is pinned; then each limb reaches.
- **2D turn** never squeezes the body below 0.3 width, so it stays readable.

## Checks (`core/physics.ts`, `content/*.test.ts`)

- Ankles, knees, hands and trunk count as touching from a body part's thickness above a surface.
- `bear` contacts carry weight; `side` contacts (wall, pole, box face) also push sideways, so balance over the base doesn't apply.
- Runs touching the first sample are skipped; they reappear whole in the second loop.

## Moves

- IK wraps arm angles into one turn. Unwrap dense keys or the spline swings the long way round (`fingers.ts`); solve neighbouring keys from the same start pose so they share an arm branch (`pull.ts` typewriter).
- Pole flags are built standing, then rolled 90.
- Crawl hand and foot strides match, so planted pairs stay put.

## Mocap tools

- `--yaw` facing comes from frame 1; frame 0 is often a T-pose.
- Data floors drift and contacts hover a few units, so small heights are ignored and planted limbs get no lift.
- A hip that jumps across the video frame is another person: dropped.
- glTF head bones sit at the skull base; the top is extended along neck→head.
- `--tail s`, `--cutoff hz`, `--beta b` (One-Euro) and `--step n` also exist; see `tools/mocap/cli.ts`.

## App

- `public/sw.js`: pages are network-first, assets cache-first. Asset URLs are deduplicated because `addAll` rejects repeats, and matched with `ignoreVary` because module requests send `Origin`. It registers only in builds; dev serves unbundled modules.
- `vite.config.ts` uses a relative `base` for GitHub Pages' subpath.
- `user-select: none` on `body` stops Chrome's Touch to Search.
- `store.ts` ignores save errors: with storage blocked, progress lasts for the visit.
- Pre-commit runs only tests that import a staged file, because the physics tests are slow.
- `#/moves/<branch>` is the review page, not linked from the app; it shows at most 8 keys per move.
