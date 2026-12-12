import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../serve.mjs', import.meta.url));

function expectStartupError(port, pattern) {
  const result = spawnSync(process.execPath, [script, port], {
    encoding: 'utf8', windowsHide: true, timeout: 5000,
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr, pattern);
  assert.doesNotMatch(result.stdout, /http:/);
}

test('非法端口给出可操作的错误提示', () => {
  for (const port of ['abc', '-1', '1.5', '65536']) {
    expectStartupError(port, /端口必须是 0 到 65535 之间的整数/);
  }
});

test('自动端口就绪后可访问完整页面，服务仅发布运行资源', async () => {
  const child = spawn(process.execPath, [script, '0'], { windowsHide: true, timeout: 20000 });
  const closed = once(child, 'close');
  try {
    let address;
    for await (const line of createInterface({ input: child.stdout })) {
      const url = line.match(/http:\/\/127\.0\.0\.1:\d+\/index\.html/);
      if (url) {
        address = new URL(url[0]);
        break;
      }
    }
    assert.ok(Number(address?.port) > 0, '应输出实际监听的端口');
    expectStartupError(address.port, /已被占用/);
    const request = (path, method = 'GET') => fetch(new URL(path, address), { method });
    for (const [path, type] of [
      ['/index.html', 'text/html'], ['/assets/style.css', 'text/css'], ['/assets/app.js', 'text/javascript'],
    ]) {
      const file = await readFile(new URL('..' + path, import.meta.url));
      const response = await request(path + '?v=1');
      assert.equal(response.status, 200);
      assert.equal(response.headers.get('content-type'), type + '; charset=utf-8');
      assert.deepEqual(Buffer.from(await response.arrayBuffer()), file);
      const head = await request(path, 'HEAD');
      assert.equal(head.status, 200);
      assert.equal(head.headers.get('content-length'), String(file.length));
      assert.equal(await head.text(), '');
    }
    assert.equal(await (await request('/')).text(), await (await request('/index.html')).text());
    for (const path of ['/package.json', '/src/main.js', '/test/ui.mjs', '/assets/missing.js']) {
      assert.equal((await request(path)).status, 404, path);
    }
    assert.equal((await request('/%XX')).status, 400);
    const post = await request('/', 'POST');
    assert.equal(post.status, 405);
    assert.equal(post.headers.get('allow'), 'GET, HEAD');
  } finally {
    child.kill();
    await closed;
  }
});
