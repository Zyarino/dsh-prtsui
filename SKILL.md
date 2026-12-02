---
name: prtsui
description: Render structured interactive UI inline with the PRTS (明日方舟 / 终端) visual language using a ```dsh-ui fence. Use instead of dsh-genui when a comparison, status, steps, table, stats, chart, choices, or card layout is clearer than prose.
---

# prtsui — PRTS 风的结构化内联 UI

本插件接管 ```dsh-ui 围栏：围栏里的 JSON 会被渲染成 PRTS 风格的卡片，**不是** 代码块。
它替代 `dsh-genui`（已安装但禁用，随时可切回）。

## 什么时候用

- 需要比较 2–4 个选项 / 前后对照 → `table`、`compare`、`choices`
- 汇报状态、进度、指标 → `stats`、`progress`、`list`、`callout`
- 说明流程、分支、实施顺序 → `steps`、`accordion`
- 需要用户点选、筛选、决定 → `choices`（带 `action`）
- 单个结论要突出 → `hero` + `callout`

普通解释、短清单默认用正文；只有结构化更清楚时才出围栏，且信息只呈现一次。

## 围栏格式

````
```dsh-ui
{"title":"可选的横幅标题","gap":10,"items":[{"type":"table","columns":["维度","A"],"rows":[["延迟","12ms"]]}]}
```
````

- 一个围栏一个 JSON 对象：`{"items":[…], "title"?, "gap"?}`；也接受裸数组。
- 不要嵌套围栏、不要在里面写 Markdown、不要加注释。
- 放在引入它的那句话之后，而不是长回答的末尾。

## 节点

| type | 关键字段 |
| --- | --- |
| `text` | `content` |
| `hero` | `eyebrow` `title` `subtitle` `content` |
| `callout` | `tone`: info/success/warning/error/brand，`title` `content` |
| `list` | `items`（字符串或 `{text,badge,tone}`），`ordered` |
| `table` | `columns[]` `rows[][]` `caption` `align[]` |
| `stat` / `stats` | `label` `value` `hint` `delta`；`stats.items[]` |
| `keyvalue` | `pairs:[{key,value}]` |
| `steps` | `steps:[{title,content,state:done\|active\|todo}]` 或 `current` 索引 |
| `choices` | `options:[{label,description,value}]` `action` `multiple` |
| `tabs` | `tabs:[{label,items:[…]}]` |
| `card` | `eyebrow` `title` `items:[…]`（容器） |
| `chart` | `kind`: bars/line/donut，`data:[{label,value}]` `unit` `height` |
| `code` | `content` `language` |
| `progress` | `value`(0–1 或 0–100) `label` `segments:[{tone,value}]` |
| `kbd` | `keys:["ctrl","r"]` |
| `badge` | `content` `tone` |
| `quote` | `content` `cite` |
| `compare` | `before:{title,items[]}` `after:{title,items[]}` |
| `image` | `src` `alt` `caption` |
| `accordion` | `items:[{title,items:[…]}]` |

## 交互

- `tabs` / `accordion` / `choices` 的选中状态由客户端本地维护。
- 节点带 `action`（例如 `{"type":"choices","action":"pick-mode","options":[…]}`）时，点击会回传
  `[prtsui-action] pick-mode {"value":"…"}`，你据此继续。
- `panel:true` 与工具行渲染尚未实现：保持内联；需要工具行卡片时改用 `render_prtsui` 并说明局限。

## 视觉语言（PRTS / prts-design）

终端质感：方形直角、1px 发丝描边、青色（`#18d1ff` 系）强调轨与顶部 38px 刻度、大写字母 + 0.12–0.16em 字距的小标签、tabular-nums 的数字、状态色绿/黄/红、列表左侧 2px 青轨。所有可见文案跟随对话语言，不要为了“好看”混入英文。

## 校验

非平凡围栏先调 `validate_prtsui`（参数 `{"spec":{…}}`），它返回 `status`、节点统计与问题列表；
`render_prtsui` 是同规格的兜底通道（工具行渲染，宿主无围栏能力时用）。
