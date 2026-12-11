// 打包脚本：把 src/ 下的 ES 模块和 three.js 打成单个 assets/app.js（IIFE），
// 这样 index.html 既能通过本地服务器访问，也能直接双击打开。
import { build } from 'esbuild';

await build({
  entryPoints: ['src/main.js'],
  bundle: true,
  format: 'iife',
  target: ['es2020'],
  outfile: 'assets/app.js',
  minify: !process.argv.includes('--dev'),
  sourcemap: process.argv.includes('--dev') ? 'inline' : false,
  legalComments: 'none',
  logLevel: 'info',
});
console.log('✓ 已生成 assets/app.js');
