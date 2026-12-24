// 把 src/ 下的多个文件合并成一个可直接粘贴到油猴的 douyin-bili-danmaku.user.js
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { build } from 'esbuild';

const root = import.meta.dirname;
const meta = readFileSync(join(root, 'src/meta.txt'), 'utf8').replace(/\r\n/g, '\n').trim();
if (!meta.startsWith('// ==UserScript==') || !meta.endsWith('// ==/UserScript==')) {
  throw new Error('src/meta.txt 必须以 ==UserScript== 开头、==/UserScript== 结尾');
}

const result = await build({
  absWorkingDir: root,
  entryPoints: ['src/main.js'],
  bundle: true,
  write: false,
  format: 'iife',
  target: 'esnext',
  charset: 'utf8', // 中文原样输出，不转成 \uXXXX
});

// 'use strict' 必须放在函数内部：油猴会在脚本外再包一层，写在最外面可能失效
const IIFE_HEAD = '(() => {\n';
const code = result.outputFiles[0].text;
if (!code.startsWith(IIFE_HEAD)) throw new Error('esbuild 输出格式有变化，请检查 build.mjs');

writeFileSync(
  join(root, 'douyin-bili-danmaku.user.js'),
  `${meta}

// 本文件由 build.mjs 自动生成。请修改 src/ 后运行 node build.mjs，不要直接改这里。
${IIFE_HEAD}  'use strict';
${code.slice(IIFE_HEAD.length)}`
);

const version = meta.match(/^\/\/ @version\s+(\S+)/m)?.[1];
console.log(`已生成 douyin-bili-danmaku.user.js（v${version}）`);
