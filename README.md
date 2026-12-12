# dsh-plugin-panoramic-room

A DeepSeek Harness bundle that ships the [`panoramic-room`](skill/SKILL.md)
skill: build and refine **fixed-view 360° web rooms** — look around by
dragging, camera stays put.

Distributed as a DSH bundle so any profile can install it as a plugin, instead
of cloning a skills repository and copying a folder into `~/.agents/skills/`.

```bash
dsh plugin --profile <profile> add dsh-plugin-panoramic-room@0.1.0
```

Then restart nothing: the skill shows up in the model's skill catalog as
`panoramic-room` on the next turn.

## What the skill does

| Area | Covered by |
| --- | --- |
| Four directional images → room | `skill/references/four-views.md` |
| Single equirectangular panorama or existing Three.js scene | `skill/references/four-views.md`, `skill/assets/panorama.ts` |
| Drag-to-look, inertia, pitch clamp | `skill/references/interaction.md`, `skill/scripts/check-turn.mjs` |
| CSS3D exhibits, wall pins, hotspots | `skill/references/staging.md` |
| Window light on floor / wall / ceiling | `skill/references/lighting.md` |
| Seam, missing-face and drift checks | `skill/references/verification.md` |

The body of `SKILL.md` stays unloaded until the model selects the skill; the
catalog only carries its name and description.

## Install

### From npm (recommended)

[`dsh-plugin-panoramic-room@0.1.0`](https://www.npmjs.com/package/dsh-plugin-panoramic-room/v/0.1.0)
is available on the public npm registry. Replace `<profile>` with your DeepSeek
Harness profile name.

```bash
dsh plugin --profile <profile> add dsh-plugin-panoramic-room@0.1.0
```

Install, skill registration, and removal were verified with DeepSeek Harness
`0.2.2-rc.5` on Linux using the public npm registry. If your configured registry
mirror does not list this version yet, use the pinned GitHub install below.

### From GitHub (pinned fallback)

```bash
dsh plugin --profile <profile> add github:continuing2022/dsh-plugin-panoramic-room#a9992a624f1d3041712e87f9256091f56cd2ab14
```

### From a local checkout

```bash
git clone https://github.com/continuing2022/dsh-plugin-panoramic-room.git
dsh plugin --profile <profile> add ./dsh-plugin-panoramic-room
```

## Remove

```bash
dsh plugin --profile <profile> remove dsh-plugin-panoramic-room
```

The skill unregisters with the plugin. Workspace skills are untouched.

## How it works

`cordis.patch.yml` inserts one row, `panoramic-room`, into the profile's plugin
stack. `index.js` reads the packaged `skill/SKILL.md`, splits its frontmatter,
and registers `{ name, description, content, source: 'bundled', resourceBase }`
with the harness's `skills` service inside `ctx.effect`, so disposal is owned
by the row. No network, no dependencies, no build step.

DSH merges skill layers nearest-first (`project → preset → global`), so a
project-level `panoramic-room` skill still wins for the repository it belongs
to, while the runtime registration outranks a same-name user-level skill.

## Repository layout

```
index.js            registration through ctx.skills
cordis.patch.yml    bundle patch that inserts the row
icon.svg            plugin icon (declared in package.json)
locale/             en / zh plugin titles and descriptions
docs/DETAIL.md      the detail page shown in the plugin UI
skill/              the skill itself (SKILL.md + references + assets + scripts)
```

Upstream skill source: [`continuing2022/skills/skills/panoramic-room`](https://github.com/continuing2022/skills/tree/main/skills/panoramic-room).
This bundle mirrors that directory under `skill/`; syncing is a manual copy
today, so upstream edits land here by re-copying the folder and bumping the
version.

## Requirements

DSH `>=0.2.0-0 <0.3.0-0` (including the `0.2.2` preview line), declared as
`engines.dsh`.

## License

MIT. The skill content is distributed from the upstream `continuing2022/skills`
repository; see [LICENSE](LICENSE).
