# @yunkersek/dsh-prtsui

## 安装

```bash
# A. 作为 DSH bundle 安装（推荐，热生效，不必刷新页面）
plugin_manager install_bundle target "@yunkersek/dsh-prtsui"

# B. 与 dsh-genui 二选一：两者都监听 ```dsh-ui 围栏，不能同时启用
plugin_manager set_plugin target "include:genui" enabled false
```

卸载：`plugin_manager remove_bundle target "@yunkersek/dsh-prtsui"`。

PRTS 版 GenUI：把助手回复里的 ` ```dsh-ui ` 围栏渲染成 **prts-design 视觉语言** 的结构化卡片。
它是 `@changfenhuang/dsh-genui` 的同功能替代品（围栏通道），纯 DOM 实现，不加载 React DOM、不下载任何外部资源。

```
@yunkersek/dsh-prtsui
├─ package.json        @yunkersek/dsh-prtsui，dsh.bundle.patch + dsh.client
├─ cordis.patch.yml    插入 id=prtsui
├─ index.js            宿主半：系统提示段、skills provider、render_prtsui / validate_prtsui
├─ client.js           浏览器半：围栏发现 + PRTS 组件渲染（22 种节点）
├─ SKILL.md            技能正文（围栏用法、节点表、视觉规则）
├─ icon.svg  locale/   插件详情用图标与文案
```

## 预览

![@yunkersek/dsh-prtsui 渲染自检](docs/prtsui-preview.png)

上图是 `docs/harness.html` 的离线自检：一个 JSON 围栏渲染成标题横幅 + hero + 三格统计 + 警示条 + 表格 + 三步时间线 + 条形图 + 分段进度 + 选项 + 清单。harness 把 `client.js` 内联进页面，模拟 `window.__ModuleLoader__` 与占位 ctx，用来在真实 Chromium 里验证“围栏 → 卡片”的整条链路（`status: applied | mounted: 1`）。

## 与 dsh-genui 的差异

| 能力 | dsh-genui | @yunkersek/dsh-prtsui |
| --- | --- | --- |
| ```dsh-ui 围栏渲染 | ✅ React 树 + 内置图标库 | ✅ 纯 DOM + PRTS 样式 |
| 组件词表 | ~40 种 | 22 种（text/hero/callout/list/table/stat/stats/keyvalue/steps/choices/tabs/card/chart/code/divider/kbd/badge/progress/quote/compare/image/accordion） |
| 图表 | echarts | 手写 SVG（bars/line/donut） |
| 工具行渲染 `render_ui` | ✅ toolview | ⚠️ `render_prtsui` 只回文本摘要（未注册 toolview） |
| 会话面板 dock（`panel:true`） | ✅ | ❌ 暂按内联处理 |
| 流式逐组件装配 | ✅ | ❌ 等围栏 JSON 完整后一次挂载 |
| 外部资产（echarts/mermaid/three/maplibre/katex） | ~8MB | 0 |
| 主题 | 跟随宿主 token | 直接吃宿主 `--dsw-alias-*`，因此 PRTS 主题与自绘皮肤同时成立 |

已安装但禁用：`@changfenhuang/dsh-genui`（v0.17.0）保留在 profile 里，需要时可 `plugin_manager set_plugin enabled=true` 切回。

## 用法

1. 助手输出围栏（一个 JSON 对象）：

````
```dsh-ui
{"title":"迁移进度","items":[{"type":"progress","value":0.62,"label":"步骤 4/7"},{"type":"callout","tone":"warning","content":"仍有两个模块未接入。"}]}
```
````

2. 客户端 MutationObserver 抓到代码块 → `JSON.parse` → 命中已知 `type` 即挂载，原 `<pre>` 隐藏。
3. 交互节点（tabs / accordion / choices）本地生效；带 `action` 的节点点击后回传 `[prtsui-action] <action> {…}`。

## 识别规则（为什么不用语言标记）

DSH 的代码块 DOM 不带 `language-*` 类，围栏语言在渲染层已丢失。因此识别靠内容：
文本以 `{` 或 `[` 开头、能 `JSON.parse`、且 `items` 中至少一个节点 `type` 命中白名单；未知类型占比 > 50% 时判定为普通 JSON 并跳过，避免把普通 JSON 误渲染成卡片。

## 样式来源

prts-design 的终端（暗）/站点（亮）两套语义令牌 + 组件规格：
- 卡片：1px 发丝边框、`border-radius: 2px`、左上 38×2 青色刻度
- 小标签：10px / 大写 / `letter-spacing: .12–.16em` / `label-secondary`
- 列表与菜单项：左侧 2px 青轨（可透明），hover/选中转青
- 表格：表头大写 mono、单元格发丝下边线、数字 `tabular-nums` 右对齐
- 统计：1px 网格切分，数值 18px/700 mono
- 图表：手写 SVG，1.5px 青色折线、方形端点、发丝基线
- 状态色：success `#4fd18f`、warning `#ffb340`、error `#ff5c5c`、info `#5ddcff`（亮色主题由宿主 token 自动换）

## 已知边界

- 围栏必须等 JSON 完整才渲染（流式中途显示为普通代码块）。
- `panel:true` 未实现 dock；`render_prtsui` 没有 toolview，工具行只出文本。
- 组件词表比 genui 少，复杂交互（表单、滑块、多级筛选）请回退 genui。
- 与 genui 同用会争抢同一批围栏：两个插件不应同时启用。
