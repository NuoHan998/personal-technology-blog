---
title: "从零搭建一个霓虹赛博朋克技术博客——Astro + 纯 CSS 实录"
summary: "一个周末，Astro SSG，手写 CSS，零框架依赖。记录从空白目录到霓虹赛博朋克主题的全过程。"
tags: [astro, css, frontend, blog]
difficulty: medium
pubDate: 2026-06-27
---

## 为什么自己写博客？

市面上有无数博客框架和主题。Hexo、Hugo、VitePress——它们都很好，但都有一个共同的问题：**它们看起来像模板。**

2026 年的技术博客，尤其是挂在简历上的那种，最怕的就是"又一个暗色博客"。面试官每天看几十份简历，如果你打开一个链接，看到的是千篇一律的 Inter 字体 + 白色背景 + 蓝色链接——这个链接在他们脑子里存活不超过 5 秒。

我的目标是：**打开链接后的 3 秒内，面试官脑子里出现"这是什么鬼"——然后右键检查元素。**

## 技术选型：为什么是 Astro？

几个候选：

| 方案 | 优点 | 缺点 |
|------|------|------|
| Hexo/Hugo | 成熟，插件多 | 主题系统限制大，改起来累 |
| Next.js | 灵活，React 生态 | 太重了，纯博客不需要 |
| 纯 HTML | 最快，零构建 | 手动维护文章列表会疯 |
| **Astro** | 静态输出 + Markdown + 零运行时 JS | 相对新，模板少 |

选了 Astro。核心逻辑：
- Markdown 写文章 → Astro 构建时渲染为 HTML → 部署到 Vercel
- 默认输出零 JavaScript——面试官打开就是一个纯 HTML 页面，加载速度拉满
- 但需要交互的地方（粒子 Canvas、CRT 动画）可以用原生 JS 按需加载

## 视觉主题：霓虹赛博朋克

### 设计 Token 先行

直接写 CSS 之前，先把设计系统的变量定下来。这样后续改任何颜色只需要改一个地方：

```css
:root {
  --bg-primary: #0a0a0f;       /* 深黑带蓝底调 */
  --bg-card: #111118;          /* 卡片背景 */
  --text-primary: #e0e0e0;     /* 正文 */
  --text-heading: #ffffff;     /* 标题 */
  --accent-neon-pink: #ff2d95; /* 霓虹粉——链接 hover、HP 条 */
  --accent-cyber-cyan: #00f0ff;/* 赛博青——代码高亮、glow 边框 */
}
```

8 个变量定义了整个网站的视觉基调。没用 Tailwind，没用 CSS 框架——纯手写，零依赖。

### 霓虹网格背景

CSS `repeating-linear-gradient` + `position: fixed` 伪元素：

```css
body::before {
  content: '';
  position: fixed;
  inset: 0;
  pointer-events: none;
  background-image:
    repeating-linear-gradient(0deg, transparent, transparent 3px,
      rgba(255,45,149,0.04) 3px, rgba(255,45,149,0.04) 5px),
    repeating-linear-gradient(90deg, transparent, transparent 3px,
      rgba(0,240,255,0.04) 3px, rgba(0,240,255,0.04) 5px);
}
```

> ⚠️ 这里有一个坑：`background-attachment: fixed` 在 Chromium 上会触发全页面重绘（paint storm）。改用 `position: fixed` 伪元素替代背景附着，性能好很多。

### CRT 开机动画

首次加载时一个 0.3 秒的扫描线闪烁效果。用 `sessionStorage` 做标记——同一个会话中只播放一次，刷新页面不会重复触发：

```js
if (typeof sessionStorage === 'undefined') return;           // SSG 构建安全
if (sessionStorage.getItem('crt-booted')) return;           // 已播过
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; // 尊重无障碍

sessionStorage.setItem('crt-booted', '1');
// 创建全屏覆盖层，3 次闪烁后淡出...
```

> ⚠️ 第二个坑：`sessionStorage` 在 Astro SSG 构建时（Node 环境）是 `undefined`。必须做 `typeof` 守卫，否则 `astro build` 直接抛错。

### 鼠标轨迹粒子

Canvas 叠加层，鼠标移动时生成霓虹色粒子：

```js
// 粒子过期后自终止 rAF 循环——不休眠空转
if (particles.length === 0) {
  rafId = null;
  return;
}
```

关掉触屏设备的粒子（`pointer: coarse`），尊重 `prefers-reduced-motion`。

### 代码块霓虹线

用 Astro 的 Shiki 语法高亮 + 自定义 transformer 注入 `data-language` 属性：

```js
// astro.config.mjs
function langDataTransformer() {
  return {
    pre(node) {
      const code = node.children?.find(c => c.type === 'element' && c.tagName === 'code');
      const cls = code.properties.class.match(/language-(\w+)/);
      if (cls) node.properties['data-language'] = cls[1];
    }
  };
}
```

CSS 按语言变色：

```css
pre[data-language="js"]   { border-left-color: #f0db4f; }  /* JS 黄 */
pre[data-language="rust"] { border-left-color: #f74c00; }  /* Rust 橙 */
pre[data-language="css"]  { border-left-color: #ff2d95; }  /* CSS 粉 */
```

> ⚠️ 第三个坑：Astro 的 Shiki 默认输出 `class="astro-code"`，不包含 `.language-*`。必须用 transformer 注入自定义属性。

## 踩过的坑汇总

1. **`sessionStorage` 在 SSG 构建时 undefined** → `typeof` 守卫
2. **`background-attachment: fixed` 触发全页重绘** → `position:fixed` 伪元素
3. **Shiki 不输出 `.language-*` class** → 自定义 transformer
4. **Canvas `pointer-events: none`** → 不加这个整个页面无法点击
5. **Zod `z.date()` 不接受 ISO 字符串** → `z.coerce.date()`
6. **Vercel clean URL** → `vercel.json` 加 `"cleanUrls": true`

## 写完后的感受

一个周末，从空白目录到一个面试官打开会说"卧槽"的博客。

这个博客本身——它的视觉、代码、性能——就是最好的技术名片。比任何"熟练使用 React/Vue/Angular"的简历文案都有说服力。

后续计划：Live2D 看板娘、WebGL 粒子、视觉小说引擎模式的博客文章。但 v1 已经上线了——而"已经上线"比"以后会做"重要 100 倍。
