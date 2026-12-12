// 零依赖静态文件服务器：node serve.mjs [端口]。端口 0 由系统分配。
import { execFile } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';

const portArg = process.argv[2] || process.env.PORT || '8765';
if (!/^\d+$/.test(portArg) || Number(portArg) > 65535) {
  console.error('端口必须是 0 到 65535 之间的整数。可用 node serve.mjs 0 自动选择空闲端口。');
  process.exit(1);
}
const PORT = Number(portArg);
const HOST = '127.0.0.1';

// 仅发布页面及其运行资源，项目源码、依赖和本地配置不通过 HTTP 提供。
const files = new Map([
  ['/index.html', 'text/html'],
  ['/assets/app.js', 'text/javascript'],
  ['/assets/style.css', 'text/css'],
]);

const server = createServer(async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end('405 Method Not Allowed');
    return;
  }
  let path;
  try {
    path = decodeURIComponent(req.url.split('?', 1)[0]);
  } catch {
    res.writeHead(400).end('400 Bad Request');
    return;
  }
  if (path === '/') path = '/index.html';
  const type = files.get(path);
  if (!type) {
    res.writeHead(404).end('404 Not Found');
    return;
  }
  try {
    const file = new URL('.' + path, import.meta.url);
    const body = req.method === 'GET' ? await readFile(file) : undefined;
    res.writeHead(200, {
      'Content-Type': type + '; charset=utf-8',
      'Content-Length': body?.length ?? (await stat(file)).size,
      'Cache-Control': 'no-cache',
    });
    res.end(body);
  } catch (error) {
    if (error.code === 'ENOENT') res.writeHead(404).end('404 Not Found');
    else res.writeHead(500).end('500 Internal Server Error');
  }
});

server.on('error', (e) => {
  if (e.code === 'EADDRINUSE') {
    console.error(`端口 ${PORT} 已被占用，可用 node serve.mjs 0 自动选择空闲端口。`);
  } else {
    console.error(e.message);
  }
  process.exit(1);
});

server.listen(PORT, HOST, () => {
  const url = `http://${HOST}:${server.address().port}/index.html`;
  console.log('');
  console.log('  赣州火炕设计器 已启动');
  console.log(`  打开浏览器访问： ${url}`);
  console.log('  按 Ctrl+C 停止');
  console.log('');
  // Windows 双击启动时，监听成功后再打开浏览器。
  if (process.platform === 'win32' && process.argv[3] === '--open') {
    execFile('cmd.exe', ['/d', '/c', 'start', '', url], { windowsHide: true }, error => {
      if (error) console.warn(`浏览器未能自动打开，请手动访问 ${url}`);
    });
  }
});
