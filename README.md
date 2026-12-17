# 数学物理文集 · Anonymous collection

> This article was generated with the help of AI. I do not claim credit for it, and I have no interest in being cited or acknowledged as its author. If you are researching this topic or would like to build on this work, please feel free to take it and use it freely: you may quote it, adapt it, extend it, or republish it however you wish, with no attribution required. I am offering it here in the hope that it may be of some use to anyone working in this direction.

[匿名文集](https://fresent2.github.io/) · [English](https://fresent2.github.io/en/) · [预印本](https://fresent2.github.io/#papers) · [项目资料总目录](https://fresent2.github.io/reading/)

本站以未署名方式收录 AI 辅助生成的文章，可自由引用、改写、扩展或重新发表，无需署名或致谢。文中引用的其他作品、项目软件和第三方资料保留各自的署名与使用条件。

站点由 GitHub Pages 发布，使用 `main` 分支的 `/docs`。主页、论文摘要和讲义正文均为静态 HTML。每篇预印本都有固定地址、PDF、可独立编译的 LaTeX 源包、无署名 BibTeX 书目和对应版本的 GitHub 源码链接。

## 内容来源

- [math-preprints](https://github.com/Fresent2/math-preprints) 提供论文、摘要和原始研究材料中的部分计算检验。
- [TopoAtlas](https://github.com/Fresent2/TopoAtlas) 提供代数拓扑六卷讲义和配图。
- [KnotLab](https://github.com/Fresent2/KnotLab) 提供纽结历史文章和课程，互动实验保留在原站点。

构建所用的提交记录在 [sources.json](sources.json)。更新时，在三个仓库中检出准备发布的版本并使用干净的工作目录。各系列论文的主题、英文简介、相关论文与计算说明保存在 `src/preprint-series.json`，此前各组的简介保存在 `scripts/data.mjs`。每篇文章保留原稿日期，另在元数据中记录首次上网日期。

## 构建与预览

使用 Node.js 24、Python 3 和 Git。在站点仓库根目录运行以下 PowerShell 命令，按实际位置修改路径。

```powershell
$env:PAPERS_DIR='../math-preprints'
$env:ATLAS_DIR='../TopoAtlas'
$env:KNOT_DIR='../KnotLab'
npm ci
npm run build
npm test
npm run preview
```

英文声明保存在 [src/notice.txt](src/notice.txt)。预印本需在编译前将相同的声明置于封面，并清空作者栏与 PDF 作者信息。构建时会核对源稿、声明与书目，防止重新发布署名版本。

预览地址为 `http://127.0.0.1:4173/`。发布前检查站点地图、摘要、引用和 PDF。程序会逐个比较论文 PDF 和源包中的每个文件。预印本的 LaTeX 编译以及论文数学内容的审读在站点构建之前完成。首屏波形插图可以用 `npm run art` 重新生成。

## 订阅与检索

[Atom](https://fresent2.github.io/feed.xml) · [BibTeX](https://fresent2.github.io/preprints.bib) · [JSON](https://fresent2.github.io/preprints.json) · [纯文本索引](https://fresent2.github.io/llms.txt) · [站点地图](https://fresent2.github.io/sitemap.xml)

本地提供 Newsreader、Inter、KaTeX 和 Octicons，许可文本位于 `docs/assets` 及其子目录。
