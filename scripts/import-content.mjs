/**
 * Import Plan A learning pack into Starlight docs content.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC_PACK = path.resolve(ROOT, '..', 'investing-for-beginners-学习包');
const DOCS = path.join(ROOT, 'src', 'content', 'docs');

const STAGES = [
  {
    dir: '01-入门指南',
    label: '01 · 入门指南',
    blurb: '心态、目标、能力地图。建议最先阅读。',
  },
  {
    dir: '02-美股入门',
    label: '02 · 美股入门',
    blurb: '交易、订单、财报、估值与市场结构（新手主战场）。',
  },
  {
    dir: '03-期权进阶',
    label: '03 · 期权进阶',
    blurb: 'Call/Put、希腊字母、策略与风险管理。',
  },
  {
    dir: '04-加密货币',
    label: '04 · 加密货币',
    blurb: '现货/合约、钱包、链上机制与常见风险。',
  },
  {
    dir: '05-术语示例',
    label: '05 · 术语示例',
    blurb: '公开术语范围示例（非完整术语库）。',
  },
];

function ensureDir(p) {
  fs.mkdirSync(p, { recursive: true });
}

function rimrafDocs() {
  if (!fs.existsSync(DOCS)) return;
  for (const name of fs.readdirSync(DOCS)) {
    fs.rmSync(path.join(DOCS, name), { recursive: true, force: true });
  }
}

function stripExistingFrontmatter(raw) {
  if (!raw.startsWith('---')) return { meta: {}, body: raw };
  const end = raw.indexOf('\n---', 3);
  if (end === -1) return { meta: {}, body: raw };
  const fm = raw.slice(3, end).trim();
  const body = raw.slice(end + 4).replace(/^\r?\n/, '');
  const meta = {};
  for (const line of fm.split(/\r?\n/)) {
    const m = line.match(/^([A-Za-z_\u4e00-\u9fff]+):\s*(.*)$/);
    if (!m) continue;
    meta[m[1]] = m[2].trim();
  }
  return { meta, body };
}

function firstH1(body) {
  const m = body.match(/^#\s+(.+)$/m);
  return m ? m[1].trim() : null;
}

function yamlEscape(s) {
  return `"${String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}

function parseOrderFromName(filename) {
  const m = filename.match(/^(\d+)/);
  return m ? Number(m[1]) : 9999;
}

function cleanTitle(title, filename) {
  let t = (title || '').trim();
  if (!t) {
    t = filename.replace(/\.md$/i, '').replace(/^\d+-/, '');
  }
  // drop trailing question marks for slightly cleaner sidebar (keep in H1)
  return t;
}

function importStage(stage) {
  const srcDir = path.join(SRC_PACK, stage.dir);
  if (!fs.existsSync(srcDir)) {
    console.warn('missing stage', stage.dir);
    return { count: 0, firstSlug: null };
  }
  const outDir = path.join(DOCS, stage.dir);
  ensureDir(outDir);

  const files = fs
    .readdirSync(srcDir)
    .filter((f) => f.endsWith('.md') && f !== '00-本章目录.md')
    .sort((a, b) => parseOrderFromName(a) - parseOrderFromName(b) || a.localeCompare(b, 'zh'));

  let firstSlug = null;
  let i = 0;
  for (const file of files) {
    i += 1;
    const raw = fs.readFileSync(path.join(srcDir, file), 'utf8');
    const { meta, body } = stripExistingFrontmatter(raw);
    const order = parseOrderFromName(file);
    const title = cleanTitle(meta['标题'] || firstH1(body), file);
    const description =
      meta['说明'] ||
      meta['主题'] ||
      `${stage.label} · 第 ${order} 篇`;

    const fm = [
      '---',
      `title: ${yamlEscape(title)}`,
      `description: ${yamlEscape(description)}`,
      'sidebar:',
      `  order: ${order}`,
      '---',
      '',
    ].join('\n');

    const outName = file;
    fs.writeFileSync(path.join(outDir, outName), fm + body, 'utf8');
    if (!firstSlug) {
      firstSlug = `${stage.dir}/${outName.replace(/\.md$/i, '')}`;
    }
  }

  // stage index page
  const firstFile = files[0];
  const firstTitle = firstFile
    ? cleanTitle(null, firstFile)
    : '';
  const firstRel = firstFile ? `./${firstFile.replace(/\.md$/i, '')}/` : '';
  const indexBody = [
    '---',
    `title: ${yamlEscape(stage.label)}`,
    `description: ${yamlEscape(stage.blurb)}`,
    'sidebar:',
    '  order: 0',
    '---',
    '',
    `# ${stage.label}`,
    '',
    stage.blurb,
    '',
    `本阶段共 **${files.length}** 篇精简词条。请从侧边栏按序号阅读，或点击下方继续。`,
    '',
    firstRel
      ? `**开始阅读：** [${firstTitle}](${firstRel})`
      : '',
    '',
    '> 内容来自开源仓库精简公开版，完整词条见 [小隐寺投资百科](https://xiaoyinsi.com/wiki)。',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(outDir, 'index.md'), indexBody, 'utf8');

  return { count: files.length, firstSlug };
}

function writeHome(stats) {
  const total = stats.reduce((a, b) => a + b.count, 0);
  const md = `---
title: 投资入门学习路径
description: 美股、期权与加密货币精简词条阅读站（仓库公开版整理）
template: splash
hero:
  title: 投资入门阅读站
  tagline: 按官方公开顺序整理的精简词条 · 左侧两级目录 · 可本地与 GitHub Pages 阅读
  actions:
    - text: 从入门指南开始
      link: 01-入门指南/
      icon: right-arrow
      variant: primary
    - text: 打开美股入门
      link: 02-美股入门/
      icon: open-book
      variant: minimal
---

import { CardGrid, LinkCard } from '@astrojs/starlight/components';

## 怎么读

1. 先读 **01 · 入门指南**（心态与框架）
2. 再按 **美股 → 期权 → 加密** 顺序推进
3. 每篇很短：先建立概念，需要时再去官网 Wiki 深入
4. 支持搜索、暗色模式、上一篇/下一篇；浏览器会记住你上次读到哪

## 学习路径总览

共 **${total}** 篇词条（不含各阶段索引页）。

<CardGrid>
${stats
  .map(
    (s) =>
      `  <LinkCard title="${s.label}" href="${s.dir}/" description="${s.blurb}（${s.count} 篇）" />`
  )
  .join('\n')}
</CardGrid>

## 继续阅读

<p id="continue-reading-slot">打开任意词条后，这里会显示你上次读到的位置。</p>

## 关于来源

- 内容整理自 [xuchonglang/investing-for-beginners](https://github.com/xuchonglang/investing-for-beginners)
- 仅供个人学习阅读；版权归原作者 / 小隐寺
- 完整百科：[xiaoyinsi.com/wiki](https://xiaoyinsi.com/wiki)

`;
  fs.writeFileSync(path.join(DOCS, 'index.mdx'), md, 'utf8');
}

function writeSidebarConfig(stats) {
  // Generate a small JSON consumed by astro.config if needed; primarily we use autogenerate
  const payload = {
    stages: stats.map((s) => ({
      label: s.label,
      directory: s.dir,
      count: s.count,
    })),
  };
  fs.writeFileSync(
    path.join(ROOT, 'scripts', 'sidebar-meta.json'),
    JSON.stringify(payload, null, 2),
    'utf8'
  );
}

function main() {
  if (!fs.existsSync(SRC_PACK)) {
    const hasDocs = fs.existsSync(path.join(DOCS, 'index.mdx'));
    if (hasDocs) {
      console.log('Learning pack not found; keeping existing src/content/docs');
      process.exit(0);
    }
    console.error('Learning pack not found:', SRC_PACK);
    process.exit(1);
  }
  rimrafDocs();
  ensureDir(DOCS);

  const stats = [];
  for (const stage of STAGES) {
    const r = importStage(stage);
    stats.push({ ...stage, ...r });
    console.log(stage.dir, r.count);
  }
  writeHome(stats);
  writeSidebarConfig(stats);
  console.log('Import done. Total articles:', stats.reduce((a, b) => a + b.count, 0));
}

main();
