/**
 * panoramic-room — publish the packaged panoramic-room skill as a DSH runtime
 * skill through the harness's official skill seam (`ctx.skills`).
 *
 * The catalog entry (name + description) is resident; the body is loaded only
 * when the model invokes the `skill` tool. Registration is a pure in-memory
 * read of the packaged SKILL.md: no network, no process, no daemon, no build
 * step. The skill's relative links (references/, assets/, scripts/) resolve
 * from the packaged `skill/` directory through `resourceBase`.
 *
 * Runtime skills lose to same-name project skills by design: a workspace's
 * `.agents/skills/panoramic-room` stays the source of truth when present.
 */
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

/** Packaged skill directory; relative references inside SKILL.md resolve from here. */
const SKILL_DIRECTORY = join(dirname(fileURLToPath(import.meta.url)), 'skill')
const SKILL_FILE = join(SKILL_DIRECTORY, 'SKILL.md')
const FALLBACK_NAME = 'panoramic-room'

/** `---\n…\n---` block that opens a SKILL.md file. */
const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/u
/** `key: value` line of a YAML frontmatter block. */
const KEY_VALUE = /^([A-Za-z][\w-]*)[ \t]*:[ \t]*(.*)$/u
/** Continuation of the previous plain scalar. */
const CONTINUATION = /^[ \t]+\S/u

function unquote(value) {
  const quoted = value.length >= 2
    && ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'")))
  return quoted ? value.slice(1, -1) : value
}

/**
 * Read the scalar keys of a YAML frontmatter block: quoted or plain values,
 * with indented continuation lines folded onto the previous key. Enough for
 * SKILL.md headers (`name`, `description`, `whenToUse`, …) without a YAML
 * dependency or a `yaml` import that a bundle would have to satisfy.
 */
function parseFrontmatter(source) {
  const fields = {}
  let key
  for (const line of source.split(/\r?\n/u)) {
    const pair = KEY_VALUE.exec(line)
    if (pair !== null) {
      key = pair[1]
      fields[key] = pair[2].trim()
      continue
    }
    if (key !== undefined && CONTINUATION.test(line)) {
      fields[key] = `${fields[key]} ${line.trim()}`.trim()
      continue
    }
    key = undefined
  }
  return Object.fromEntries(Object.entries(fields).map(([name, value]) => [name, unquote(value)]))
}

function messageOf(error) {
  return error instanceof Error ? error.message : String(error)
}

/**
 * Register the packaged skill for the lifetime of this plugin row. Returns
 * nothing: the `skills` service owns teardown through `ctx.effect`.
 */
export function apply(ctx) {
  let text
  try {
    text = readFileSync(SKILL_FILE, 'utf8')
  } catch (error) {
    ctx.logger.warn(`panoramic-room: cannot read ${SKILL_FILE}: ${messageOf(error)}`)
    return
  }

  const block = FRONTMATTER.exec(text)
  const metadata = block === null ? {} : parseFrontmatter(block[1])
  const content = (block === null ? text : text.slice(block[0].length)).trim()
  const name = typeof metadata.name === 'string' && metadata.name !== '' ? metadata.name : FALLBACK_NAME
  const description = typeof metadata.description === 'string' ? metadata.description.trim() : ''
  if (description === '' || content === '') {
    ctx.logger.warn('panoramic-room: SKILL.md needs a frontmatter `description` and a non-empty body; the skill was not registered')
    return
  }

  const registration = {
    name,
    description,
    content,
    source: 'bundled',
    path: SKILL_FILE,
    resourceBase: { kind: 'directory', path: SKILL_DIRECTORY },
  }
  if (typeof metadata.whenToUse === 'string' && metadata.whenToUse.trim() !== '') {
    registration.whenToUse = metadata.whenToUse.trim()
  }

  ctx.effect(() => {
    const skills = ctx.get('skills')
    if (skills === undefined || typeof skills.register !== 'function') {
      ctx.logger.warn('panoramic-room: the `skills` service is unavailable; the skill was not registered')
      return () => {}
    }
    return skills.register(registration)
  }, 'panoramic-room skill')
}
