/**
 * @yunkersek/dsh-prtsui — client half (web).
 *
 * Finds ```dsh-ui fenced JSON in the rendered transcript and mounts it as a
 * PRTS-styled DOM tree (prts-design visual language: terminal surfaces, cyan
 * rails, square corners, hairline strokes, uppercase overline labels).
 *
 * Pure DOM on purpose: no react-dom, no runtime assets, no CDN.
 */
window.__ModuleLoader__.load({
  id: '@yunkersek/dsh-prtsui',
  factory(require) {
    const TYPES = new Set([
      'text', 'hero', 'callout', 'list', 'table', 'stat', 'stats', 'keyvalue',
      'steps', 'choices', 'tabs', 'card', 'chart', 'code', 'divider', 'kbd',
      'badge', 'progress', 'quote', 'compare', 'image', 'accordion',
    ])

    const CSS = `
.prtsui{--p-bg:var(--dsw-alias-bg-layer-1,#1a1b1c);--p-bg2:var(--dsw-alias-bg-layer-2,#232425);--p-line:var(--dsw-alias-border-l2,#2f3133);--p-soft:var(--dsw-alias-border-l1,#262729);--p-fg:var(--dsw-alias-label-primary,#f0f0f0);--p-fg2:var(--dsw-alias-label-secondary,#c9c9c9);--p-acc:var(--dsw-alias-brand-primary,#18d1ff);--p-acc2:var(--dsw-alias-state-warn-primary,#ffb340);--p-ok:var(--dsw-alias-state-success-primary,#4fd18f);--p-warn:var(--dsw-alias-state-warn-primary,#ffb340);--p-err:var(--dsw-alias-state-error-primary,#ff5c5c);--p-on:var(--dsw-alias-label-on-color,#04161c);--p-mono:ui-monospace,SFMono-Regular,Consolas,monospace;position:relative;margin:10px 0;border:1px solid var(--p-line);background:var(--p-bg);color:var(--p-fg);font-size:13px;line-height:1.66;border-radius:2px;overflow:hidden}
.prtsui::before{content:'';position:absolute;left:0;top:0;width:38px;height:2px;background:var(--p-acc);z-index:2}
.prtsui-banner{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:7px 12px;border-bottom:1px solid var(--p-soft);background:linear-gradient(180deg,color-mix(in srgb,var(--p-acc) 8%,transparent),transparent)}
.prtsui-banner span{font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:var(--p-fg2)}
.prtsui-banner i{font:600 10px/1 var(--p-mono);font-style:normal;letter-spacing:.1em;color:var(--p-acc)}
.prtsui-body{display:flex;flex-direction:column;gap:var(--prtsui-gap,10px);padding:12px}
.prtsui p{margin:0}
.prtsui-eyebrow{font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:color-mix(in srgb,var(--p-fg2) 72%,transparent)}
.prtsui-hero{display:flex;flex-direction:column;gap:4px;padding-bottom:10px;border-bottom:1px solid var(--p-soft)}
.prtsui-hero h3{margin:0;font-size:20px;line-height:1.24;font-weight:700;letter-spacing:.02em}
.prtsui-hero small{color:var(--p-fg2);font-size:12px}
.prtsui-callout{position:relative;padding:9px 12px 9px 14px;background:var(--p-bg2);border-left:3px solid var(--p-info)}
.prtsui-callout[data-tone=success]{border-left-color:var(--p-ok)}
.prtsui-callout[data-tone=warning]{border-left-color:var(--p-warn)}
.prtsui-callout[data-tone=error]{border-left-color:var(--p-err)}
.prtsui-callout[data-tone=brand]{border-left-color:var(--p-acc)}
.prtsui-callout b{display:block;margin-bottom:2px;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--p-fg2);font-weight:600}
.prtsui-list{margin:0;padding:0;list-style:none;display:flex;flex-direction:column}
.prtsui-list li{display:flex;gap:9px;padding:4px 0;border-bottom:1px solid var(--p-soft)}
.prtsui-list li:last-child{border-bottom:0}
.prtsui-list .idx{flex:none;min-width:18px;font:600 10px/1.9 var(--p-mono);color:color-mix(in srgb,var(--p-acc) 82%,transparent);letter-spacing:.06em}
.prtsui-list .txt{flex:1}
.prtsui-list .badge{flex:none}
.prtsui table{width:100%;border-collapse:collapse;font-size:12px}
.prtsui caption{caption-side:top;text-align:left;padding-bottom:5px;font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:color-mix(in srgb,var(--p-fg2) 70%,transparent)}
.prtsui th{text-align:left;font:600 10px/1.6 var(--p-mono);letter-spacing:.12em;text-transform:uppercase;color:var(--p-fg2);padding:0 10px 6px;border-bottom:1px solid var(--p-line);white-space:nowrap}
.prtsui td{padding:6px 10px;border-bottom:1px solid var(--p-soft);vertical-align:top}
.prtsui tr:last-child td{border-bottom:0}
.prtsui td[data-align=right],.prtsui th[data-align=right]{text-align:right;font-variant-numeric:tabular-nums}
.prtsui td[data-align=center],.prtsui th[data-align=center]{text-align:center}
.prtsui-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:1px;background:var(--p-soft)}
.prtsui-stat{background:var(--p-bg);padding:9px 11px;display:flex;flex-direction:column;gap:2px}
.prtsui-stat span{font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:color-mix(in srgb,var(--p-fg2) 76%,transparent)}
.prtsui-stat strong{font:700 18px/1.2 var(--p-mono);font-variant-numeric:tabular-nums;letter-spacing:.01em}
.prtsui-stat em{font-style:normal;font-size:11px;color:var(--p-fg2)}
.prtsui-stat i{font-style:normal;font:600 10px/1 var(--p-mono);letter-spacing:.06em;color:var(--p-ok)}
.prtsui-stat i[data-neg=true]{color:var(--p-err)}
.prtsui-kv{display:grid;grid-template-columns:auto 1fr;gap:1px;background:var(--p-soft);border:1px solid var(--p-soft)}
.prtsui-kv>div{background:var(--p-bg);padding:6px 10px;font-size:12px}
.prtsui-kv>div:nth-child(odd){color:var(--p-fg2);white-space:nowrap;font-size:11px;letter-spacing:.04em}
.prtsui-steps{display:flex;flex-direction:column;gap:0}
.prtsui-step{position:relative;display:flex;gap:10px;padding:0 0 12px 0}
.prtsui-step:last-child{padding-bottom:0}
.prtsui-step .dot{flex:none;width:9px;height:9px;margin-top:5px;border:1px solid var(--p-line);background:var(--p-bg);transform:rotate(45deg)}
.prtsui-step[data-state=done] .dot{border-color:var(--p-ok);background:var(--p-ok)}
.prtsui-step[data-state=active] .dot{border-color:var(--p-acc);background:color-mix(in srgb,var(--p-acc) 26%,transparent);box-shadow:0 0 0 3px color-mix(in srgb,var(--p-acc) 16%,transparent)}
.prtsui-step .rail{position:absolute;left:4px;top:16px;bottom:0;width:1px;background:var(--p-soft)}
.prtsui-step:last-child .rail{display:none}
.prtsui-step h4{margin:0;font-size:13px;font-weight:600}
.prtsui-step[data-state=active] h4{color:var(--p-acc)}
.prtsui-step[data-state=todo] h4{color:var(--p-fg2);font-weight:500}
.prtsui-step p{margin:2px 0 0;font-size:12px;color:var(--p-fg2)}
.prtsui-choices{display:flex;flex-direction:column;gap:6px}
.prtsui-choice{display:flex;align-items:flex-start;gap:9px;width:100%;text-align:left;padding:8px 11px;border:1px solid var(--p-line);border-left:2px solid transparent;background:var(--p-bg2);color:var(--p-fg);font:inherit;font-size:12px;cursor:pointer;border-radius:0;transition:border-color .12s,background .12s}
.prtsui-choice:hover{border-left-color:var(--p-acc);background:color-mix(in srgb,var(--p-acc) 12%,transparent)}
.prtsui-choice[data-picked=true]{border-left-color:var(--p-acc);color:var(--p-acc);background:color-mix(in srgb,var(--p-acc) 10%,transparent)}
.prtsui-choice .mark{flex:none;font:600 10px/1.7 var(--p-mono);color:color-mix(in srgb,var(--p-acc) 84%,transparent)}
.prtsui-choice small{display:block;color:var(--p-fg2);font-size:11px;margin-top:2px}
.prtsui-tabs{display:flex;flex-direction:column;gap:10px}
.prtsui-tabbar{display:flex;gap:2px;border-bottom:1px solid var(--p-soft)}
.prtsui-tab{appearance:none;border:0;background:none;color:var(--p-fg2);font:inherit;font-size:12px;padding:6px 12px 7px;cursor:pointer;border-bottom:2px solid transparent;margin-bottom:-1px}
.prtsui-tab:hover{color:var(--p-fg)}
.prtsui-tab[data-on=true]{color:var(--p-acc);border-bottom-color:var(--p-acc);font-weight:600}
.prtsui-panel{display:flex;flex-direction:column;gap:10px}
.prtsui-panel[hidden]{display:none}
.prtsui-card{border:1px solid var(--p-line);background:var(--p-bg2)}
.prtsui-card>.head{display:flex;align-items:baseline;gap:8px;padding:7px 11px;border-bottom:1px solid var(--p-soft);flex-wrap:wrap}
.prtsui-card>.head b{font-size:11px;letter-spacing:.12em;text-transform:uppercase;font-weight:600;color:var(--p-fg2)}
.prtsui-card>.head strong{font-size:13px;font-weight:600}
.prtsui-card>.body{padding:10px 11px;display:flex;flex-direction:column;gap:10px}
.prtsui-chart{display:flex;flex-direction:column;gap:6px}
.prtsui-chart svg{width:100%;display:block;overflow:visible}
.prtsui-bars{display:flex;flex-direction:column;gap:5px}
.prtsui-bar{display:grid;grid-template-columns:minmax(58px,auto) 1fr auto;gap:9px;align-items:center;font-size:11px}
.prtsui-bar span{color:var(--p-fg2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.prtsui-bar .track{height:8px;background:var(--p-bg2);border:1px solid var(--p-soft);position:relative}
.prtsui-bar .fill{height:100%;background:var(--p-acc)}
.prtsui-bar em{font:600 11px/1 var(--p-mono);font-style:normal;font-variant-numeric:tabular-nums;color:var(--p-fg2)}
.prtsui-legend{display:flex;flex-wrap:wrap;gap:10px;font-size:11px;color:var(--p-fg2)}
.prtsui-legend i{display:inline-block;width:8px;height:8px;margin-right:5px;vertical-align:middle}
.prtsui pre.code{margin:0;padding:10px 12px;background:var(--p-bg2);border:1px solid var(--p-soft);overflow:auto;font:12px/1.6 var(--p-mono);color:var(--p-fg)}
.prtsui-divider{display:flex;align-items:center;gap:10px;color:color-mix(in srgb,var(--p-fg2) 74%,transparent);font-size:10px;letter-spacing:.16em;text-transform:uppercase}
.prtsui-divider::before,.prtsui-divider::after{content:'';flex:1;height:1px;background:var(--p-soft)}
.prtsui-kbd{display:inline-flex;gap:4px}
.prtsui-kbd kbd{font:600 10px/1 var(--p-mono);padding:3px 5px;border:1px solid var(--p-line);border-bottom-width:2px;background:var(--p-bg2);color:var(--p-fg2);border-radius:2px}
.prtsui-badge{display:inline-flex;align-items:center;padding:1px 6px;border:1px solid var(--p-line);font:600 10px/1.6 var(--p-mono);letter-spacing:.06em;text-transform:uppercase;color:var(--p-fg2);border-radius:0}
.prtsui-badge[data-tone=brand]{border-color:color-mix(in srgb,var(--p-acc) 54%,transparent);color:var(--p-acc)}
.prtsui-badge[data-tone=success]{border-color:color-mix(in srgb,var(--p-ok) 54%,transparent);color:var(--p-ok)}
.prtsui-badge[data-tone=warning]{border-color:color-mix(in srgb,var(--p-warn) 54%,transparent);color:var(--p-warn)}
.prtsui-badge[data-tone=error]{border-color:color-mix(in srgb,var(--p-err) 54%,transparent);color:var(--p-err)}
.prtsui-progress{display:flex;flex-direction:column;gap:4px}
.prtsui-progress .lbl{display:flex;justify-content:space-between;font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--p-fg2)}
.prtsui-progress .lbl b{font-family:var(--p-mono);letter-spacing:.06em;font-variant-numeric:tabular-nums}
.prtsui-progress .track{height:8px;background:var(--p-bg2);border:1px solid var(--p-soft);display:flex}
.prtsui-progress .seg{height:100%}
.prtsui-progress .seg[data-tone=ok]{background:var(--p-ok)}
.prtsui-progress .seg[data-tone=brand]{background:var(--p-acc)}
.prtsui-progress .seg[data-tone=warn]{background:var(--p-warn)}
.prtsui-progress .seg[data-tone=err]{background:var(--p-err)}
.prtsui-progress .seg[data-tone=pending]{background:repeating-linear-gradient(-45deg,transparent 0 4px,color-mix(in srgb,var(--p-fg2) 22%,transparent) 4px 8px)}
.prtsui-quote{margin:0;padding:6px 0 6px 12px;border-left:2px solid var(--p-line);color:var(--p-fg2);font-style:italic}
.prtsui-quote cite{display:block;margin-top:4px;font-style:normal;font-size:11px;letter-spacing:.06em}
.prtsui-compare{display:grid;grid-template-columns:1fr 1fr;gap:1px;background:var(--p-soft)}
.prtsui-compare>div{background:var(--p-bg2);padding:9px 11px;display:flex;flex-direction:column;gap:6px}
.prtsui-compare b{font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--p-fg2)}
.prtsui-compare>div:last-child b{color:var(--p-acc)}
.prtsui figure{margin:0;display:flex;flex-direction:column;gap:5px}
.prtsui figure img{width:100%;display:block;border:1px solid var(--p-soft)}
.prtsui figcaption{font-size:11px;color:var(--p-fg2)}
.prtsui-acc{display:flex;flex-direction:column}
.prtsui-acc details{border-bottom:1px solid var(--p-soft);padding:6px 0}
.prtsui-acc summary{cursor:pointer;font-size:12px;font-weight:600;list-style:none;display:flex;gap:8px;align-items:center}
.prtsui-acc summary::before{content:'+';font:600 11px/1 var(--p-mono);color:var(--p-acc)}
.prtsui-acc details[open] summary::before{content:'−'}
.prtsui-acc .inner{padding:8px 0 4px 18px;display:flex;flex-direction:column;gap:10px}
.prtsui-raw-note{font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:color-mix(in srgb,var(--p-fg2) 60%,transparent)}
@media (max-width:640px){.prtsui-compare{grid-template-columns:1fr}}
`

    // ---------------- helpers ----------------
    function h(tag, cls, text) {
      const el = document.createElement(tag)
      if (cls) el.className = cls
      if (text !== undefined && text !== null) el.textContent = String(text)
      return el
    }
    const s = (v) => (v === undefined || v === null ? '' : String(v))
    const arr = (v) => (Array.isArray(v) ? v : [])

    function tone(node) {
      const t = s(node.tone).toLowerCase()
      return ['info', 'success', 'warning', 'error', 'brand'].includes(t) ? t : 'info'
    }

    // ---------------- node renderers ----------------
    const R = {}

    R.text = (n) => h('p', null, s(n.content ?? n.text))

    R.hero = (n) => {
      const box = h('div', 'prtsui-hero')
      if (n.eyebrow) box.append(h('div', 'prtsui-eyebrow', n.eyebrow))
      if (n.title) box.append(h('h3', null, n.title))
      if (n.subtitle) box.append(h('small', null, n.subtitle))
      if (n.content) box.append(h('p', null, n.content))
      return box
    }

    R.callout = (n) => {
      const box = h('div', 'prtsui-callout')
      box.dataset.tone = tone(n)
      if (n.title) box.append(h('b', null, n.title))
      box.append(h('div', null, s(n.content)))
      return box
    }

    R.list = (n) => {
      const ol = h(n.ordered ? 'ol' : 'ul', 'prtsui-list')
      arr(n.items).forEach((it, i) => {
        const li = h('li')
        li.append(h('span', 'idx', n.ordered ? String(i + 1).padStart(2, '0') : '·'))
        const obj = it && typeof it === 'object' ? it : { text: it }
        const txt = h('span', 'txt', s(obj.text ?? obj.content ?? obj.label))
        li.append(txt)
        if (obj.badge) {
          const b = h('span', 'prtsui-badge', obj.badge)
          if (obj.tone) b.dataset.tone = s(obj.tone).toLowerCase()
          li.append(b)
        }
        ol.append(li)
      })
      return ol
    }

    R.table = (n) => {
      const table = h('table')
      if (n.caption) table.append(h('caption', null, n.caption))
      const align = arr(n.align)
      const thead = h('thead')
      const hr = h('tr')
      arr(n.columns).forEach((c, i) => {
        const th = h('th', null, c)
        if (align[i]) th.dataset.align = s(align[i])
        hr.append(th)
      })
      thead.append(hr)
      table.append(thead)
      const tbody = h('tbody')
      arr(n.rows).forEach((row) => {
        const tr = h('tr')
        arr(row).forEach((cell, i) => {
          const td = h('td', null, s(cell))
          if (align[i]) td.dataset.align = s(align[i])
          tr.append(td)
        })
        tbody.append(tr)
      })
      table.append(tbody)
      return table
    }

    function statCard(n) {
      const box = h('div', 'prtsui-stat')
      box.append(h('span', null, s(n.label)))
      box.append(h('strong', null, s(n.value)))
      if (n.hint) box.append(h('em', null, s(n.hint)))
      if (n.delta !== undefined && n.delta !== null) {
        const d = h('i', null, s(n.delta))
        d.dataset.neg = String(n.delta).trim().startsWith('-') ? 'true' : 'false'
        box.append(d)
      }
      return box
    }

    R.stat = (n) => {
      const wrap = h('div', 'prtsui-stats')
      wrap.append(statCard(n))
      return wrap
    }

    R.stats = (n) => {
      const wrap = h('div', 'prtsui-stats')
      arr(n.items).forEach((it) => wrap.append(statCard(it || {})))
      return wrap
    }

    R.keyvalue = (n) => {
      const grid = h('div', 'prtsui-kv')
      arr(n.pairs).forEach((p) => {
        grid.append(h('div', null, s(p.key ?? p.k)))
        grid.append(h('div', null, s(p.value ?? p.v)))
      })
      return grid
    }

    R.steps = (n) => {
      const wrap = h('div', 'prtsui-steps')
      const current = typeof n.current === 'number' ? n.current : -1
      arr(n.steps).forEach((st, i) => {
        const obj = st && typeof st === 'object' ? st : { title: st }
        const state = s(obj.state) || (current >= 0 ? (i < current ? 'done' : i === current ? 'active' : 'todo') : 'todo')
        const row = h('div', 'prtsui-step')
        row.dataset.state = ['done', 'active', 'todo'].includes(state) ? state : 'todo'
        row.append(h('span', 'dot'))
        row.append(h('span', 'rail'))
        const body = h('div')
        body.append(h('h4', null, s(obj.title)))
        if (obj.content) body.append(h('p', null, s(obj.content)))
        row.append(body)
        wrap.append(row)
      })
      return wrap
    }

    function dispatch(ctx, action, payload) {
      const text = '[prtsui-action] ' + action + ' ' + JSON.stringify(payload || {})
      try {
        const sessions = ctx && ctx.sessions
        if (!sessions) return
        const ids = (sessions.list && sessions.list.getSnapshot && sessions.list.getSnapshot().ids) || []
        let target = null
        for (const id of ids) {
          try {
            const info = sessions.retainInfo && sessions.retainInfo(id)
            const snap = info && info.getSnapshot && info.getSnapshot()
            if (snap && snap.retainedBy && snap.retainedBy.mainView > 0) { target = id; break }
          } catch { /* ignore */ }
        }
        if (!target) return
        const conv = sessions.scope(target).get('conversation')
        if (conv && typeof conv.send === 'function') conv.send(text)
      } catch (err) {
        console.warn('[prtsui] action failed', err)
      }
    }

    R.choices = (n, ctx) => {
      const wrap = h('div', 'prtsui-choices')
      const action = n.action ? s(n.action) : ''
      arr(n.options).forEach((opt, i) => {
        const obj = opt && typeof opt === 'object' ? opt : { label: opt }
        const btn = h('button', 'prtsui-choice')
        btn.type = 'button'
        btn.append(h('span', 'mark', action ? '›' : String(i + 1).padStart(2, '0')))
        const body = h('span')
        body.append(h('span', null, s(obj.label)))
        if (obj.description) body.append(h('small', null, s(obj.description)))
        btn.append(body)
        btn.addEventListener('click', () => {
          wrap.querySelectorAll('.prtsui-choice').forEach((el) => { el.dataset.picked = 'false' })
          btn.dataset.picked = 'true'
          if (action) dispatch(ctx, action, { value: obj.value ?? obj.label ?? i, label: obj.label ?? null })
        })
        wrap.append(btn)
      })
      return wrap
    }

    R.tabs = (n, ctx) => {
      const wrap = h('div', 'prtsui-tabs')
      const bar = h('div', 'prtsui-tabbar')
      const panes = h('div', 'prtsui-panel')
      const panels = []
      arr(n.tabs).forEach((tab, i) => {
        const obj = tab && typeof tab === 'object' ? tab : { label: tab, items: [] }
        const btn = h('button', 'prtsui-tab', s(obj.label))
        btn.type = 'button'
        btn.dataset.on = i === 0 ? 'true' : 'false'
        const pane = h('div', 'prtsui-panel')
        pane.hidden = i !== 0
        arr(obj.items).forEach((child) => {
          const el = renderNode(child, ctx)
          if (el) pane.append(el)
        })
        panels.push({ btn, pane })
        btn.addEventListener('click', () => {
          panels.forEach((p, j) => {
            p.btn.dataset.on = j === i ? 'true' : 'false'
            p.pane.hidden = j !== i
          })
        })
        bar.append(btn)
      })
      wrap.append(bar)
      panels.forEach((p) => wrap.append(p.pane))
      void panes
      return wrap
    }

    R.card = (n, ctx) => {
      const card = h('div', 'prtsui-card')
      const head = h('div', 'head')
      if (n.eyebrow) head.append(h('b', null, n.eyebrow))
      if (n.title) head.append(h('strong', null, n.title))
      if (head.childNodes.length) card.append(head)
      const body = h('div', 'body')
      arr(n.items).forEach((child) => {
        const el = renderNode(child, ctx)
        if (el) body.append(el)
      })
      card.append(body)
      return card
    }

    R.chart = (n) => {
      const kind = s(n.kind || 'bars').toLowerCase()
      const data = arr(n.data).map((d) => ({ label: s(d && d.label), value: Number(d && d.value) || 0 }))
      const wrap = h('div', 'prtsui-chart')
      const H = Number(n.height) || 0
      if (kind === 'donut') {
        const total = data.reduce((a, b) => a + b.value, 0) || 1
        const NS = 'http://www.w3.org/2000/svg'
        const svg = document.createElementNS(NS, 'svg')
        svg.setAttribute('viewBox', '0 0 120 120')
        svg.setAttribute('height', String(H || 132))
        const colors = ['var(--p-acc)', 'var(--p-ok)', 'var(--p-warn)', 'var(--p-err)', 'var(--p-info, #5ddcff)', 'color-mix(in srgb,var(--p-fg2) 48%,transparent)']
        let offset = 0
        const toRad = (deg) => (deg - 90) * Math.PI / 180
        data.forEach((d, i) => {
          const frac = d.value / total
          const a0 = offset, a1 = offset + frac * Math.PI * 2
          offset = a1
          const r0 = 34, r1 = 50
          const p = (r, a) => `${(60 + r * Math.cos(a)).toFixed(2)} ${(60 + r * Math.sin(a)).toFixed(2)}`
          if (frac <= 0) return
          const path = document.createElementNS(NS, 'path')
          path.setAttribute('d', `M ${p(r1, toRad(((a0 * 180) / Math.PI)))} A ${r1} ${r1} 0 ${frac > 0.5 ? 1 : 0} 1 ${p(r1, toRad(((a1 * 180) / Math.PI)))} L ${p(r0, toRad(((a1 * 180) / Math.PI)))} A ${r0} ${r0} 0 ${frac > 0.5 ? 1 : 0} 0 ${p(r0, toRad(((a0 * 180) / Math.PI)))} Z`)
          path.setAttribute('fill', colors[i % colors.length])
          path.setAttribute('stroke', 'var(--p-bg)')
          path.setAttribute('stroke-width', '1.5')
          svg.append(path)
        })
        wrap.append(svg)
        const legend = h('div', 'prtsui-legend')
        data.forEach((d, i) => {
          const item = h('span')
          const chip = h('i')
          chip.style.background = colors[i % colors.length]
          item.append(chip, document.createTextNode(`${d.label} ${((d.value / total) * 100).toFixed(1)}%`))
          legend.append(item)
        })
        wrap.append(legend)
        return wrap
      }
      if (kind === 'line') {
        const NS = 'http://www.w3.org/2000/svg'
        const W = 320
        const HH = H || 120
        const max = Math.max(1, ...data.map((d) => d.value))
        const step = data.length > 1 ? W / (data.length - 1) : W
        const pts = data.map((d, i) => `${(i * step).toFixed(2)},${(HH - (d.value / max) * (HH - 12) - 4).toFixed(2)}`)
        const svg = document.createElementNS(NS, 'svg')
        svg.setAttribute('viewBox', `0 0 ${W} ${HH}`)
        svg.setAttribute('height', String(HH))
        const grid = document.createElementNS(NS, 'line')
        grid.setAttribute('x1', '0'); grid.setAttribute('x2', String(W))
        grid.setAttribute('y1', String(HH - 4)); grid.setAttribute('y2', String(HH - 4))
        grid.setAttribute('stroke', 'var(--p-soft)'); grid.setAttribute('stroke-width', '1')
        svg.append(grid)
        const poly = document.createElementNS(NS, 'polyline')
        poly.setAttribute('points', pts.join(' '))
        poly.setAttribute('fill', 'none')
        poly.setAttribute('stroke', 'var(--p-acc)')
        poly.setAttribute('stroke-width', '1.5')
        svg.append(poly)
        data.forEach((d, i) => {
          const c = document.createElementNS(NS, 'circle')
          c.setAttribute('cx', String(i * step)); c.setAttribute('cy', String(HH - (d.value / max) * (HH - 12) - 4))
          c.setAttribute('r', '2.2'); c.setAttribute('fill', 'var(--p-acc)')
          svg.append(c)
        })
        wrap.append(svg)
        const legend = h('div', 'prtsui-legend')
        legend.append(document.createTextNode(`${data[0] ? data[0].label : ''} → ${data[data.length - 1] ? data[data.length - 1].label : ''}${n.unit ? ' · ' + n.unit : ''}`))
        wrap.append(legend)
        return wrap
      }
      const max = Math.max(1, ...data.map((d) => d.value))
      const bars = h('div', 'prtsui-bars')
      data.forEach((d) => {
        const row = h('div', 'prtsui-bar')
        row.append(h('span', null, d.label))
        const track = h('div', 'track')
        const fill = h('div', 'fill')
        fill.style.width = `${Math.max(1.5, (d.value / max) * 100).toFixed(2)}%`
        track.append(fill)
        row.append(track)
        row.append(h('em', null, `${d.value}${n.unit ? ' ' + n.unit : ''}`))
        bars.append(row)
      })
      wrap.append(bars)
      return wrap
    }

    R.code = (n) => {
      const pre = h('pre', 'code', s(n.content ?? n.code))
      return pre
    }

    R.divider = (n) => h('div', 'prtsui-divider', s(n.label || ''))

    R.kbd = (n) => {
      const wrap = h('span', 'prtsui-kbd')
      arr(n.keys).forEach((k) => wrap.append(h('kbd', null, s(k))))
      return wrap
    }

    R.badge = (n) => {
      const b = h('span', 'prtsui-badge', s(n.content))
      if (n.tone) b.dataset.tone = s(n.tone).toLowerCase()
      return b
    }

    R.progress = (n) => {
      const wrap = h('div', 'prtsui-progress')
      const label = h('div', 'lbl')
      label.append(h('span', null, s(n.label || '进度')))
      const rawValue = Number(n.value)
      const pct = Math.max(0, Math.min(100, rawValue <= 1 ? rawValue * 100 : rawValue))
      label.append(h('b', null, `${pct.toFixed(1)}%`))
      wrap.append(label)
      const track = h('div', 'track')
      const segs = arr(n.segments)
      if (segs.length) {
        segs.forEach((sg) => {
          const seg = h('div', 'seg')
          seg.dataset.tone = s(sg && sg.tone || 'brand').toLowerCase()
          seg.style.width = `${Number(sg && sg.value) || 0}%`
          track.append(seg)
        })
      } else {
        const seg = h('div', 'seg')
        seg.dataset.tone = s(n.tone || 'brand').toLowerCase()
        seg.style.width = `${pct}%`
        track.append(seg)
        if (pct < 100) {
          const rest = h('div', 'seg')
          rest.dataset.tone = 'pending'
          rest.style.width = `${100 - pct}%`
          track.append(rest)
        }
      }
      wrap.append(track)
      return wrap
    }

    R.quote = (n) => {
      const q = h('blockquote', 'prtsui-quote')
      q.append(document.createTextNode(s(n.content)))
      if (n.cite) q.append(h('cite', null, `— ${s(n.cite)}`))
      return q
    }

    R.compare = (n) => {
      const wrap = h('div', 'prtsui-compare')
      for (const key of ['before', 'after']) {
        const side = n[key]
        if (!side) continue
        const col = h('div')
        col.append(h('b', null, s(side.title || (key === 'before' ? 'Before' : 'After'))))
        arr(side.items).forEach((it) => {
          const obj = it && typeof it === 'object' ? it : { text: it }
          col.append(h('span', null, s(obj.text ?? obj.content ?? obj)))
        })
        wrap.append(col)
      }
      return wrap
    }

    R.image = (n) => {
      const fig = h('figure')
      const img = document.createElement('img')
      img.src = s(n.src)
      img.alt = s(n.alt || '')
      img.loading = 'lazy'
      fig.append(img)
      if (n.caption) fig.append(h('figcaption', null, n.caption))
      return fig
    }

    R.accordion = (n, ctx) => {
      const wrap = h('div', 'prtsui-acc')
      arr(n.items).forEach((it) => {
        const details = document.createElement('details')
        const summary = document.createElement('summary')
        summary.textContent = s(it && it.title)
        details.append(summary)
        const inner = h('div', 'inner')
        arr(it && it.items).forEach((child) => {
          const el = renderNode(child, ctx)
          if (el) inner.append(el)
        })
        details.append(inner)
        wrap.append(details)
      })
      return wrap
    }

    function renderNode(node, ctx) {
      if (node === null || node === undefined) return null
      if (typeof node === 'string') return h('p', null, node)
      if (typeof node !== 'object') return h('p', null, s(node))
      const type = s(node.type)
      const fn = R[type]
      if (!fn) return null
      try {
        return fn(node, ctx)
      } catch (err) {
        console.warn('[prtsui] node render failed', type, err)
        return null
      }
    }

    function parseSpec(raw) {
      const text = String(raw || '').trim()
      if (!text || (text[0] !== '{' && text[0] !== '[')) return null
      let data
      try { data = JSON.parse(text) } catch { return null }
      let items
      if (Array.isArray(data)) items = data
      else if (data && typeof data === 'object' && Array.isArray(data.items)) items = data.items
      else return null
      const known = items.filter((it) => it && typeof it === 'object' && TYPES.has(s(it.type)))
      if (known.length === 0) return null
      if (known.length < items.length && items.length > 1) {
        // a stray non-PRTS key means this is probably ordinary JSON, not a spec
        const unknownRatio = (items.length - known.length) / items.length
        if (unknownRatio > 0.5) return null
      }
      return { root: data, spec: { title: data && data.title ? s(data.title) : '', gap: data && Number(data.gap) || 0, items } }
    }

    function build(spec, ctx) {
      const root = h('div', 'prtsui')
      if (spec.gap) root.style.setProperty('--prtsui-gap', `${spec.gap}px`)
      if (spec.title) {
        const banner = h('div', 'prtsui-banner')
        banner.append(h('span', null, spec.title))
        banner.append(h('i', null, 'PRTS'))
        root.append(banner)
      }
      const body = h('div', 'prtsui-body')
      spec.items.forEach((node) => {
        const el = renderNode(node, ctx)
        if (el) body.append(el)
      })
      root.append(body)
      return root
    }

    // ---------------- mounting ----------------
    function textOf(pre) {
      const code = pre.querySelector('code')
      return code ? code.textContent : pre.textContent
    }

    function isHidden(pre) {
      return pre.dataset.prtsuiMounted === '1'
    }

    // The chat shell wraps every fenced block in a card that also paints the
    // "code block / copy" toolbar. Mounting before <pre> would leave that
    // chrome visible above the PRTS card, so walk up and hide the whole wrap.
    function blockWrap(pre) {
      let el = pre
      for (let depth = 0; depth < 4; depth += 1) {
        const parent = el.parentElement
        if (!parent || parent.classList.contains('prtsui-host')) break
        if (parent.querySelectorAll('pre').length > 1) break
        if (parent.querySelectorAll('.prtsui-host').length > 0) break
        if (parent.childElementCount > 8) break
        if (/代码块|Code block|Copy code|复制/.test(String(parent.textContent || ''))) return parent
        el = parent
      }
      return pre
    }

    function hideWrap(wrap) {
      if (!wrap) return
      wrap.dataset.prtsuiWrap = '1'
      wrap.style.display = 'none'
    }

    function showWrap(wrap) {
      if (!wrap || wrap.dataset.prtsuiWrap !== '1') return
      wrap.style.display = ''
      delete wrap.dataset.prtsuiWrap
    }

    // Mounts made by an older build left the code-block card visible with the
    // host nested inside it; hoist the host out and hide the leftover card.
    function repairExisting() {
      for (const host of document.querySelectorAll('.prtsui-host')) {
        const wrap = host.parentElement
        if (!wrap || wrap.classList.contains('prtsui-host')) continue
        if (wrap.dataset.prtsuiWrap === '1') continue
        if (!wrap.querySelector('pre')) continue
        if (!/代码块|Code block|Copy code|复制/.test(String(wrap.textContent || ''))) continue
        if (!wrap.parentNode) continue
        wrap.parentNode.insertBefore(host, wrap)
        hideWrap(wrap)
      }
    }

    function apply(ctx) {
      const style = document.createElement('style')
      style.dataset.plugin = '@yunkersek/dsh-prtsui'
      style.textContent = CSS
      document.head.append(style)
      repairExisting()

      const state = new Map() // pre -> { host, root, sig }
      let sweeping = false
      let timer = null

      function mount(pre, parsed) {
        const entry = state.get(pre)
        const sig = JSON.stringify(parsed.spec)
        if (entry && entry.sig === sig) return
        const host = entry ? entry.host : h('div', 'prtsui-host')
        host.replaceChildren(build(parsed.spec, ctx))
        if (!entry) {
          const wrap = blockWrap(pre)
          if (wrap.parentNode) wrap.parentNode.insertBefore(host, wrap)
          pre.dataset.prtsuiMounted = '1'
          hideWrap(wrap)
          state.set(pre, { host, sig, wrap })
          return
        }
        state.set(pre, { host, sig, wrap: entry.wrap })
      }

      function sweep() {
        if (sweeping) return
        sweeping = true
        try {
          for (const pre of document.querySelectorAll('pre')) {
            if (pre.closest('.prtsui-host')) continue
            if (pre.dataset.prtsuiSkip === '1') continue
            const raw = textOf(pre)
            const parsed = parseSpec(raw)
            if (!parsed) {
              const entry = state.get(pre)
              if (entry && !String(raw).includes('"items"')) {
                // the fence was edited away: restore the plain code block
                entry.host.remove()
                showWrap(entry.wrap)
                delete pre.dataset.prtsuiMounted
                state.delete(pre)
              }
              continue
            }
            mount(pre, parsed)
          }
        } finally {
          sweeping = false
        }
      }

      function schedule() {
        if (timer) return
        timer = window.setTimeout(() => { timer = null; sweep() }, 80)
      }

      const observer = new MutationObserver(() => schedule())
      observer.observe(document.body, { childList: true, subtree: true, characterData: true })
      sweep()
      const interval = window.setInterval(sweep, 2000)

      return () => {
        observer.disconnect()
        window.clearInterval(interval)
        if (timer) window.clearTimeout(timer)
        for (const [pre, entry] of state.entries()) {
          entry.host.remove()
          showWrap(entry.wrap)
          delete pre.dataset.prtsuiMounted
        }
        state.clear()
        style.remove()
      }
    }

    return {
      inject: ['sessions'],
      apply(ctx) {
        return ctx.effect(() => apply(ctx), '@yunkersek/dsh-prtsui: fence renderer')
      },
    }
  },
})
