# Panoramic room

This plugin adds **one agent skill** — no tools, no commands, no network
access. It publishes the `panoramic-room` skill as a DSH runtime skill, so the
harness can build and refine fixed-view 360° web rooms without a checkout of
any skill repository.

## What the skill is for

Fixed-view panoramic rooms: a camera stands still and the user looks around by
dragging. The skill covers the two usual ways to build one:

- **four directional images** (front / right / back / left) projected onto an
  inward-facing box or blended into a cylindrical roofless room, and
- **a single equirectangular panorama** (or an existing Three.js scene) used as
  the room shell,

plus the parts that usually go wrong afterwards: seam and horizon alignment,
the minimised warp at the top and bottom of the skybox, drag inertia and pitch
clamping, CSS3D exhibits pinned to a wall, hotspot hit-testing in front of the
camera, and window lighting that bleeds onto the floor and ceiling without a
shadow pipeline.

## When it activates

The skill is advertised in the model's skill catalog as `panoramic-room` with
this trigger text:

> Build or refine fixed-view 360° web rooms from panoramas, four directional
> images or Three.js scenes. Use for drag-to-look navigation, room staging,
> CSS3D exhibits, hotspots and window lighting. 适用于全景房间、四向图、拖拽环看、室内布景、墙面交互与采光排查。

It is model-invoked like any other skill: the catalog entry is resident and the
full body loads only once the skill is selected.

## What it contains

```
skill/
├── SKILL.md                     the workflow: intake → projection → interaction → verification
├── agents/openai.yaml           agent-specific presentation hints
├── assets/
│   ├── panorama-math.ts         yaw/pitch ↔ direction, image UV and CSS3D mapping helpers
│   ├── panorama.ts              equirectangular / box-room viewer scaffolding
│   └── room-surface.ts          wall, floor and ceiling surfaces with per-surface lighting
├── references/
│   ├── four-views.md            projecting four directional images into a room
│   ├── staging.md               CSS3D exhibits, wall pins, hotspot layout
│   ├── interaction.md           drag-to-look, inertia, pitch clamp, hotspot hit-testing
│   ├── lighting.md              window light on floor, wall and ceiling
│   └── verification.md          a loop for checking seams, missing faces and drift
└── scripts/check-turn.mjs       static check for a drag-to-look implementation
```

Files are reached through relative links inside `SKILL.md`; the plugin exposes
`skill/` as the skill's resource base, so `references/staging.md`,
`assets/panorama.ts` and friends resolve without copying anything into the
workspace.

## Precedence

The skill registers at the `bundled` layer with source `bundled`. DSH merges
skill layers nearest-first (`project → preset → global`), so:

- a workspace `.agents/skills/panoramic-room` or `.dsh/skills/panoramic-room`
  of the same name still wins — project work stays authoritative;
- the runtime registration outranks a same-name user-level skill, so you do not
  have to disable `~/.agents/skills/panoramic-room` by hand.

Removing the plugin disposes the registration; nothing else is touched.

## Requirements

- DSH `>=0.2.0-0 <0.3.0-0`, including the `0.2.2` preview line (declared as
  `engines.dsh`).
- Nothing else: pure ESM, no dependencies, no build, no runtime service beyond
  the harness's own `skills` service. If that service is absent the plugin
  logs one warning and stays inert.

## Uninstall

Disable or remove the plugin from the profile's plugin settings
(`dsh plugin --profile <name> remove dsh-plugin-panoramic-room`). The skill
unregisters with the plugin row.
