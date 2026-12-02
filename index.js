/**
 * @yunkersek/dsh-prtsui — host half.
 *
 * Teaches the model the ```dsh-ui fence and the PRTS node vocabulary, exposes a
 * validating tool, and bundles the `prtsui` skill. The rendering half lives in
 * ./client.js (web). Rendering is pure DOM: no react-dom, no runtime assets.
 */
import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const name = '@yunkersek/dsh-prtsui'
export const inject = ['systemPrompt']

const HERE = dirname(fileURLToPath(import.meta.url))
const SKILL_PATH = join(HERE, 'SKILL.md')
const SKILL_FALLBACK = '# prtsui\n\nRender ```dsh-ui fences with the PRTS vocabulary.\n'

export const NODE_TYPES = [
  'text', 'hero', 'callout', 'list', 'table', 'stat', 'stats', 'keyvalue',
  'steps', 'choices', 'tabs', 'card', 'chart', 'code', 'divider', 'kbd',
  'badge', 'progress', 'quote', 'compare', 'image', 'accordion',
]

const SECTION_TEXT = `## dsh-ui fence → PRTS inline UI (plugin: @yunkersek/dsh-prtsui)

When a structured block (comparison, status, steps, data, choices, a card) is clearer than prose, emit ONE fenced block in the reply body:

\`\`\`dsh-ui
{"title":"optional banner","gap":10,"items":[{"type":"table","columns":["A","B"],"rows":[["1","2"]]}]}
\`\`\`

Rules
- One JSON object per fence: {"items":[…]} plus optional "title", "gap". A bare array is also accepted.
- Node types: text, hero, callout, list, table, stat, stats, keyvalue, steps, choices, tabs, card, chart, code, divider, kbd, badge, progress, quote, compare, image, accordion.
- callout.tone: info | success | warning | error | brand. steps[].state: done | active | todo. chart.kind: bars | line | donut with data:[{label,value}].
- Every visible string follows the conversation language; the visual language is PRTS (terminal/dark, cyan rails, square corners, hairline strokes, uppercase overline labels).
- Put it where the reader looks: after the sentence that introduces it, not at the very end of a long answer.
- Do not nest fences, do not wrap the JSON in markdown, do not add prose inside the fence.
- Interactions: choices / tabs keep their state locally; a node carrying "action" sends [prtsui-action] back. Panel placement (panel:true) and tool-row rendering are not implemented — keep responses inline.
- Validate non-trivial specs with validate_prtsui before emitting; render_prtsui is a fallback for hosts without the fence channel.`

function summarize(spec) {
  const items = Array.isArray(spec) ? spec : (spec && Array.isArray(spec.items) ? spec.items : [])
  const counts = new Map()
  let bad = []
  for (const item of items) {
    const type = item && typeof item === 'object' ? String(item.type || '') : ''
    if (!NODE_TYPES.includes(type)) { bad.push(type || '(missing type)'); continue }
    counts.set(type, (counts.get(type) || 0) + 1)
  }
  const parts = [...counts.entries()].map(([t, n]) => `${t}×${n}`)
  return [
    '[prtsui-render]',
    `status=${bad.length ? 'partial' : 'ok'}`,
    `nodes=${items.length}`,
    `kinds=${parts.join(' ') || '-'}`,
    ...(bad.length ? [`unknown=${bad.join(',')}`] : []),
  ].join('\n')
}

function validateSpec(spec) {
  const problems = []
  const items = Array.isArray(spec) ? spec : (spec && Array.isArray(spec.items) ? spec.items : null)
  if (!items) return ['items must be an array (or pass {items:[…]})']
  if (items.length === 0) problems.push('items is empty')
  for (const [i, node] of items.entries()) {
    if (!node || typeof node !== 'object' || Array.isArray(node)) { problems.push(`items[${i}] is not an object`); continue }
    if (typeof node.type !== 'string') { problems.push(`items[${i}].type is missing`); continue }
    if (!NODE_TYPES.includes(node.type)) problems.push(`items[${i}].type "${node.type}" is not in the vocabulary`)
    if (node.type === 'table' && (!Array.isArray(node.columns) || !Array.isArray(node.rows))) problems.push(`items[${i}] table needs columns[] and rows[]`)
    if (node.type === 'chart' && (!Array.isArray(node.data) || node.data.length === 0)) problems.push(`items[${i}] chart needs data[]`)
    if (node.type === 'list' && !Array.isArray(node.items)) problems.push(`items[${i}] list needs items[]`)
  }
  return problems
}

const SPEC_SCHEMA = {
  type: 'object',
  properties: {
    spec: {
      type: 'object',
      properties: { title: { type: 'string' }, gap: { type: 'number' }, items: { type: 'array', items: { type: 'object' } } },
      required: ['items'],
      additionalProperties: true,
    },
  },
  required: ['spec'],
  additionalProperties: false,
}

function makeTools() {
  const renderTool = {
    name: 'render_prtsui',
    description: 'Render a PRTS-styled UI card in the tool row from a spec {title?, gap?, items:[…]}. Prefer a ```dsh-ui fence in the reply body; use this tool only when the host has no fence channel.',
    parameters: SPEC_SCHEMA,
    output: {
      schema: { type: 'string' },
      render(_args, value) { return [{ type: 'text', text: String(value) }] },
      presentationMeta(args) {
        const spec = args && typeof args === 'object' ? args.spec : undefined
        return spec && typeof spec === 'object' ? spec : null
      },
    },
    async execute(args) {
      const spec = args && typeof args === 'object' ? args.spec : undefined
      const problems = validateSpec(spec)
      if (problems.length) return ['[prtsui-render]', 'status=invalid', `problems=${problems.join('; ')}`, 'next=fix_and_retry'].join('\n')
      return summarize(spec)
    },
  }

  const validateTool = {
    name: 'validate_prtsui',
    description: 'Validate a ```dsh-ui PRTS spec before emitting it. Returns status, node counts, and a list of problems.',
    parameters: SPEC_SCHEMA,
    output: {
      schema: { type: 'string' },
      render(_args, value) { return [{ type: 'text', text: String(value) }] },
    },
    async execute(args) {
      const spec = args && typeof args === 'object' ? args.spec : undefined
      const problems = validateSpec(spec)
      if (problems.length) return ['[prtsui-validate]', 'status=invalid', ...problems.map((p) => `problem=${p}`), 'next=fix_and_emit'].join('\n')
      return ['[prtsui-validate]', 'status=ok', summarize(spec)].join('\n')
    },
  }

  return [renderTool, validateTool]
}

function makeSkillProvider() {
  let cache
  async function read() {
    if (!cache) cache = await readFile(SKILL_PATH, 'utf8').catch(() => SKILL_FALLBACK)
    return cache
  }
  function frontmatter(raw) {
    const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(raw)
    if (!m) return { description: 'Render ```dsh-ui fences with the PRTS visual language.' }
    const body = m[1]
    const desc = /^description:\s*(.+)$/m.exec(body)
    return { description: desc ? desc[1].trim() : 'Render ```dsh-ui fences with the PRTS visual language.' }
  }
  return {
    name: 'prtsui',
    async list() {
      const raw = await read()
      const { description } = frontmatter(raw)
      return [{
        name: 'prtsui',
        description,
        invocation: { modelInvocable: true, userInvocable: true },
        source: 'bundled',
        provider: 'prtsui',
        path: SKILL_PATH,
        resourceBase: { kind: 'directory', path: HERE },
        rank: 600,
        locator: SKILL_PATH,
      }]
    },
    async get(candidate) {
      // The registry hands back the candidate descriptor from list(), not a bare name.
      const wanted = typeof candidate === 'string' ? candidate : candidate && candidate.name
      if (wanted !== 'prtsui') return undefined
      const raw = await read()
      const { description } = frontmatter(raw)
      return {
        name: 'prtsui',
        description,
        invocation: { modelInvocable: true, userInvocable: true },
        source: 'bundled',
        provider: 'prtsui',
        path: SKILL_PATH,
        resourceBase: { kind: 'directory', path: HERE },
        rank: 600,
        locator: SKILL_PATH,
        content: raw,
      }
    },
  }
}

export function apply(ctx) {
  ctx.systemPrompt.section({
    name: 'prtsui:fence',
    order: ctx.systemPrompt.getSectionOrder('STRUCTURED_OUTPUT'),
    text: () => SECTION_TEXT,
  })

  ctx.inject(['skills'], (skillCtx) => {
    skillCtx.skills.registerProvider(() => makeSkillProvider())
  })

  ctx.inject(['tools'], (toolsCtx) => {
    for (const tool of makeTools()) {
      toolsCtx.effect(() => toolsCtx.tools.register(tool), `@yunkersek/dsh-prtsui: ${tool.name}`)
    }
  })
}
