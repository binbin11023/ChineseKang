// 打包脚本：把 src/ 下的 ES 模块和 three.js 打成单个 assets/app.js（IIFE），
// 这样 index.html 既能通过本地服务器访问，也能直接双击打开。
import { readFile } from 'node:fs/promises';
import { build } from 'esbuild';

// 将许可随脚本一起分发，保证单文件离线版也包含两份完整声明。
const [projectLicense, threeLicense] = await Promise.all([
  readFile('LICENSE', 'utf8'),
  readFile('node_modules/three/LICENSE', 'utf8'),
]);
const notice = [projectLicense, threeLicense]
  .map(text => `/*!\n${text.trim().replaceAll('\r\n', '\n')}\n*/`)
  .join('\n');

await build({
  entryPoints: ['src/main.js'],
  bundle: true,
  format: 'iife',
  target: ['es2020'],
  outfile: 'assets/app.js',
  minify: !process.argv.includes('--dev'),
  sourcemap: process.argv.includes('--dev') ? 'inline' : false,
  banner: { js: notice },
  legalComments: 'eof',
  logLevel: 'info',
});
console.log('✓ 已生成 assets/app.js');
