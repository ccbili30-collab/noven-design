#!/usr/bin/env node
/**
 * Noven Design · 通用静态反腐化闸门（大一统 + 向上革命）
 *
 * 检查任意前端项目的源码目录：
 *  1. 零黑户色值：业务样式/脚本禁止私写硬编码 hex / rgb() / rgba()（上游 tokens 文件放行）
 *  2. 零私有曲线：业务样式/脚本禁止私写 cubic-bezier(...)（上游 tokens / motion 目录放行）
 *  3. 向上革命防双轨：凡标注 `// @replaced-by: <NewSymbol>` 的旧导出，全库零残留消费引用
 *  4. 静默零开销：扫描无豁免的 `setInterval(`，防止空闲后台空转（合法场景可加 `// @nd-allow: 原因`）
 *
 * 用法：
 *   node scripts/check-anti-rot.mjs --root . --allow tokens/tokens.css
 *   node scripts/check-anti-rot.mjs --root ./src --allow src/styles/tokens.css --baseline anti-rot.json
 *   node scripts/check-anti-rot.mjs --root ./src --allow src/styles/tokens.css --baseline anti-rot.json --write-baseline
 */
import fs from 'node:fs';
import path from 'node:path';

const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'coverage', 'tests', '__tests__']);
const STYLE_EXTS = new Set(['.css', '.scss', '.less']);
const CODE_EXTS = new Set(['.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx', '.vue', '.svelte']);

const COLOR_RE = /\brgba?\([^)]*\)|#[0-9a-fA-F]{3,8}\b/g;
const CURVE_RE = /\bcubic-bezier\([^)]*\)/g;
const INTERVAL_RE = /\bsetInterval\s*\(/g;
const REPLACED_BY_RE = /@replaced-by:\s*([A-Za-z0-9_./-]+)/;
const EXPORT_SYM_RE = /export\s+(?:async\s+)?(?:function|const|let|class|type|interface)\s+([A-Za-z_$][A-Za-z0-9_$]*)/;

function parseArgs(argv) {
  const opts = { root: '.', allow: [], skip: [], baseline: null, writeBaseline: false, json: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--root') opts.root = argv[++i];
    else if (arg === '--allow') opts.allow.push(argv[++i]);
    else if (arg === '--skip') opts.skip.push(argv[++i]);
    else if (arg === '--baseline') opts.baseline = argv[++i];
    else if (arg === '--write-baseline') opts.writeBaseline = true;
    else if (arg === '--json') opts.json = true;
  }
  return opts;
}

function walk(dir, extraSkip, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name) || extraSkip.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, extraSkip, out);
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

function stripCommentsAndAllows(text) {
  let inBlock = false;
  const kept = [];
  for (const raw of text.split('\n')) {
    const trimmed = raw.trim();
    if (inBlock) {
      if (trimmed.includes('*/')) inBlock = false;
      continue;
    }
    if (trimmed.startsWith('/*')) {
      if (!trimmed.includes('*/')) inBlock = true;
      continue;
    }
    if (trimmed.startsWith('//') || trimmed.startsWith('*')) continue;
    if (raw.includes('@nd-allow:')) continue;
    kept.push(raw);
  }
  return kept;
}

function matchesPrefix(rel, prefixes) {
  return prefixes.some(p => {
    const norm = p.replace(/\\/g, '/').replace(/^\.\//, '');
    return rel === norm || rel.startsWith(norm.endsWith('/') ? norm : norm + '/');
  });
}

export function scanProject({ root = '.', allow = [], skip = [] } = {}) {
  const absRoot = path.resolve(root);
  const extraSkip = new Set(skip);
  const files = walk(absRoot, extraSkip).sort();

  const colors = {};
  const curves = {};
  const intervals = {};
  const retired = [];
  const codeDocs = [];

  for (const abs of files) {
    const rel = path.relative(absRoot, abs).replace(/\\/g, '/');
    if (matchesPrefix(rel, skip)) continue;
    const ext = path.extname(rel).toLowerCase();
    const isStyle = STYLE_EXTS.has(ext);
    const isCode = CODE_EXTS.has(ext);
    if (!isStyle && !isCode) continue;

    const text = fs.readFileSync(abs, 'utf8');
    if (isCode) {
      codeDocs.push({ rel, text });
      const rawLines = text.split('\n');
      for (let i = 0; i < rawLines.length; i++) {
        const rep = rawLines[i].match(REPLACED_BY_RE);
        if (!rep) continue;
        for (let j = i + 1; j <= Math.min(i + 4, rawLines.length - 1); j++) {
          const exp = rawLines[j].match(EXPORT_SYM_RE);
          if (exp) {
            retired.push({ symbol: exp[1], replacement: rep[1], definedIn: rel });
            break;
          }
        }
      }
    }

    const lines = stripCommentsAndAllows(text);
    const isUpstream = matchesPrefix(rel, allow);

    if (!isUpstream) {
      let cCount = 0;
      let bCount = 0;
      for (const line of lines) {
        if (isStyle) {
          cCount += (line.match(COLOR_RE) || []).length;
          bCount += (line.match(CURVE_RE) || []).length;
        }
      }
      if (cCount > 0) colors[rel] = cCount;
      if (bCount > 0) curves[rel] = bCount;
    }

    if (isCode && !isUpstream) {
      let iCount = 0;
      for (const line of lines) iCount += (line.match(INTERVAL_RE) || []).length;
      if (iCount > 0) intervals[rel] = iCount;
    }
  }

  const retiredUsages = [];
  for (const item of retired) {
    const symRe = new RegExp(`\\b${item.symbol}\\b`);
    for (const doc of codeDocs) {
      if (doc.rel === item.definedIn) continue;
      if (symRe.test(doc.text)) {
        retiredUsages.push({ ...item, usedIn: doc.rel });
      }
    }
  }

  return { colors, curves, intervals, retiredUsages };
}

function compareAgainstBaseline(report, baseline) {
  const failures = [];
  const checkMap = (label, current, base = {}) => {
    for (const [file, count] of Object.entries(current)) {
      const limit = base[file] || 0;
      if (count > limit) {
        failures.push(`${label} 超标: ${file} (当前 ${count}，允许上限 ${limit})`);
      }
    }
  };
  checkMap('硬编码色值', report.colors, baseline.colors);
  checkMap('私有动效曲线', report.curves, baseline.curves);
  checkMap('空转定时器 setInterval', report.intervals, baseline.intervals);
  for (const u of report.retiredUsages) {
    failures.push(`向上革命残留引用: ${u.usedIn} 仍在引用已退役符号 ${u.symbol}（应替换为 ${u.replacement}）`);
  }
  return failures;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const opts = parseArgs(process.argv.slice(2));
  const report = scanProject(opts);

  if (opts.writeBaseline && opts.baseline) {
    fs.writeFileSync(opts.baseline, JSON.stringify({
      colors: report.colors,
      curves: report.curves,
      intervals: report.intervals
    }, null, 2) + '\n', 'utf8');
    console.log(`已写入基线: ${opts.baseline}`);
    process.exit(0);
  }

  const baseline = opts.baseline && fs.existsSync(opts.baseline)
    ? JSON.parse(fs.readFileSync(opts.baseline, 'utf8'))
    : { colors: {}, curves: {}, intervals: {} };

  const failures = compareAgainstBaseline(report, baseline);
  if (opts.json) {
    console.log(JSON.stringify({ ok: failures.length === 0, failures, report }, null, 2));
  } else if (failures.length === 0) {
    console.log('Noven Design 反腐化闸门通过（0 黑户色值，0 私有曲线，0 退役符号残留，0 空转定时器）。');
  } else {
    console.error(`Noven Design 反腐化闸门拦截 ${failures.length} 项问题:`);
    for (const line of failures) console.error('  - ' + line);
  }
  process.exit(failures.length === 0 ? 0 : 1);
}
