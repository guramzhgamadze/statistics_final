// Browser test: uses the page like a reader, with real clicks and keys, in a Chrome of its own.
// usage: node uitest.mjs walk <width> <lesson id...>  every step in order: a wrong answer, the hint, the right answer
//        node uitest.mjs links <width>                every link of the intro opens the lesson it names
//        node uitest.mjs old <width> [<i> <n>]        answers saved on the committed page stay with their questions,
//                                                     and the page opens at the lesson where the reader stopped
//                                                     (only every n-th lesson from i, to run parts side by side)
// FILE=<path> tests that file instead of ../index.html, PAGE=<address> a page online, CHROME=<path> another Chrome.
import { execFileSync, spawn } from 'node:child_process';
import { mkdtemp, readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const FILE = process.env.FILE || join(HERE, '..', 'index.html');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const [, , part, width, ...rest] = process.argv;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// one address for both versions of the page, so that they share the saved answers
let served = await readFile(FILE, 'utf8');
const server = createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(served);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const PAGE = process.env.PAGE || `http://127.0.0.1:${server.address().port}/`;

// ---------- Chrome over the DevTools protocol ----------
const profile = await mkdtemp(join(tmpdir(), 'stat-'));
const browser = spawn(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
  '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
let port = '';
for (let i = 0; i < 100 && !port; i += 1) {
  await wait(100);
  port = (await readFile(join(profile, 'DevToolsActivePort'), 'utf8').catch(() => '')).split('\n')[0];
}
const tab = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
const socket = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((ok, no) => {
  socket.onopen = ok;
  socket.onerror = no;
});
const waiting = new Map();
const bad = [];
let last = 0;
socket.onmessage = (message) => {
  const d = JSON.parse(message.data);
  if (d.id) {
    const [ok, no] = waiting.get(d.id);
    waiting.delete(d.id);
    if (d.error) {
      no(new Error(d.error.message));
    } else {
      ok(d.result);
    }
  } else if (d.method === 'Runtime.exceptionThrown') {
    bad.push('error on the page: ' + (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text));
  }
};
const send = (method, params = {}) => new Promise((ok, no) => {
  last += 1;
  waiting.set(last, [ok, no]);
  socket.send(JSON.stringify({ id: last, method, params }));
});
await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: Number(width), height: 800, deviceScaleFactor: 1, mobile: Number(width) < 700 });

// ---------- what a reader does ----------
const run = async (code) => {
  const r = await send('Runtime.evaluate', { expression: code, awaitPromise: true, returnByValue: true, userGesture: true });
  if (r.exceptionDetails) {
    throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  }
  return r.result.value;
};
const open = async (hash) => {
  await send('Page.navigate', { url: 'about:blank' });
  await send('Page.navigate', { url: PAGE + hash });
  // asks the page itself: the load event of about:blank can come late
  for (let i = 0; i < 300; i += 1) {
    if (await run(`location.href.startsWith(${JSON.stringify(PAGE)}) && document.readyState === 'complete' && !!document.querySelector('.lnum')`).catch(() => false)) {
      return;
    }
    await wait(50);
  }
  throw new Error('the page does not open: ' + PAGE + hash);
};
const press = async (find) => {
  const [x, y] = await run(`(() => {
    const n = ${find};
    if (!n) throw new Error('nothing to press: ' + ${JSON.stringify(find)});
    n.scrollIntoView({ block: 'center' });
    const b = n.getClientRects()[0];
    return [b.x + b.width / 2, b.y + b.height / 2];
  })()`);
  for (const type of ['mousePressed', 'mouseReleased']) {
    await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
  }
  await wait(20);
};
const button = (words) => `[...document.querySelectorAll('#main button')].find((b) => b.textContent.includes(${JSON.stringify(words)}))`;
const write = async (id, value) => {
  await press(`document.getElementById('${id}')`);
  await run(`document.getElementById('${id}').value = ''`);
  await send('Input.insertText', { text: value });
};
const shows = (sel) => run(`!!document.querySelector(${JSON.stringify(sel)})`);
const place = () => run(`document.querySelector('.lnum').textContent`);
const answer = async (s) => {
  if (s.t === 'num') {
    await write('ans', String(s.a));
    await press(button('შემოწმება'));
  } else if (s.t === 'nums') {
    for (const [i, a] of s.fields.entries()) {
      await write('f' + i, String(a));
    }
    await press(button('შემოწმება'));
  } else if (s.t === 'mc') {
    await press(`document.querySelectorAll('#main .opt')[${s.a}]`);
  } else if (s.t === 'multi') {
    for (const i of s.a) {
      await press(`document.querySelectorAll('#main .chip')[${i}]`);
    }
    await press(button('შემოწმება'));
  } else if (s.t === 'open') {
    await press(button('ნიმუშის ნახვა'));
    await press(button('ვიცოდი'));
  }
};
// nothing sticks out of the screen, no formula markup is left in the text
const untidy = (where) => run(`(() => {
  const out = [];
  const w = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth > w) out.push('the page is wider than the screen');
  for (const n of document.querySelectorAll('#main *')) {
    if (n.closest('.tbl-wrap, .formula') && !n.matches('.tbl-wrap, .formula')) continue;
    const b = n.getBoundingClientRect();
    if (b.width && b.right > w + 1) out.push(n.tagName + '.' + n.className + ' sticks out');
  }
  const m = document.querySelector('#main').textContent.match(/\\[\\[|\\]\\]|\\{\\{|√\\{|undefined|NaN/);
  if (m) out.push('raw text ' + m[0]);
  return out.map((x) => ${JSON.stringify(where)} + ': ' + x);
})()`);

// ---------- the parts ----------
async function walk(id) {
  await open('#' + id);
  await run('localStorage.clear()');
  await open('#' + id);
  const L = await run(`(({ steps, test }) => ({
    test: !!test,
    steps: steps.map((s) => ({ t: s.t, a: s.a, hint: !!s.hint, fields: (s.fields || []).map((f) => f.a) })),
  }))(LESSONS.find((l) => l.id === ${JSON.stringify(id)}))`);
  for (const [i, s] of L.steps.entries()) {
    const where = `${id}.${i + 1}`;
    if (!(await place()).includes(`ნაბიჯი ${i + 1} / ${L.steps.length}`)) {
      bad.push(`${where}: the page shows ${await place()}`);
      return;
    }
    bad.push(...await untidy(where));
    if (s.t === 'learn') {
      await press(button('შემდეგი'));
      continue;
    }
    if (!L.test && (s.t === 'num' || s.t === 'nums')) {
      await answer({ t: s.t, a: 987.5, fields: s.fields.map(() => 987.5) });
      if (!await shows('.fb.bad')) {
        bad.push(where + ': a wrong answer is accepted');
      }
      if (s.hint) {
        await press(button('მინიშნება'));
        if (!await shows('.hintbox')) {
          bad.push(where + ': no hint');
        }
        bad.push(...await untidy(where + ', hint'));
      }
    }
    await answer(s);
    if (!await shows('.fb.ok, .model')) {
      bad.push(where + ': the right answer is not accepted');
    }
    bad.push(...await untidy(where + ', answered'));
    await press(button(i === L.steps.length - 1 ? 'შეჯამება' : 'შემდეგი'));
  }
  if (!(await place()).includes('შეჯამება')) {
    bad.push(id + ': no summary at the end');
  }
  console.log(`${id}: ${L.steps.length} steps`);
}

async function links() {
  await open('#intro');
  const card = await run(`LESSONS.find((l) => l.id === 'intro').steps.findIndex((s) => (s.html || '').includes('<a href')) + 1`);
  const all = `[...document.querySelectorAll('#main .body a')]`;
  await open(`#intro.${card}`);
  const ids = await run(`${all}.map((a) => a.getAttribute('href').slice(1))`);
  for (const [i, id] of ids.entries()) {
    // twice: a link must not go silent once it has been used
    for (let time = 1; time <= 2; time += 1) {
      await run(`document.querySelector('.li').click()`);
      await run(`document.querySelector('.dot').click()`);
      for (let n = 1; n < card; n += 1) {
        await press(button('შემდეგი'));
      }
      await press(`${all}[${i}]`);
      const good = await run(`document.querySelector('.lhead h2').innerHTML === (() => {
        const h = document.createElement('h2');
        h.innerHTML = LESSONS.find((l) => l.id === ${JSON.stringify(id)}).title;
        return h.innerHTML;
      })() && document.querySelector('.lhead').getBoundingClientRect().top > -2`);
      if (!good) {
        bad.push(`link to ${id}, time ${time}: does not open the lesson`);
      }
    }
  }
  if (ids.length < 2) {
    bad.push('no links in the intro');
  }
  console.log(`${ids.length} links`);
}

async function old() {
  const now = served;
  served = execFileSync('git', ['show', 'HEAD:index.html'], { cwd: HERE, encoding: 'utf8', maxBuffer: 1 << 26 });
  await open('#d1');
  const saved = await run(`(() => {
    const key = (L, s, i) => L.id + '.' + (s.sid === undefined ? i : s.sid);
    const ans = {};
    const text = {};
    LESSONS.forEach((L) => L.steps.forEach((s, i) => {
      ans[key(L, s, i)] = { ok: true, first: true, r: 2 };
      text[key(L, s, i)] = s.q || s.title;
    }));
    localStorage.setItem('stat1-final-v2', JSON.stringify({ ans, last: 0, open: {} }));
    return text;
  })()`);
  await open('');
  await run(`document.querySelectorAll('.li')[LESSONS.findIndex((l) => l.id === 'th')].click()`);
  served = now;
  await open('');
  if (!await run(`document.querySelector('.lhead h2').textContent === LESSONS.find((l) => l.id === 'th').title`)) {
    bad.push('the reader stopped at the theory lesson, the page opens at: ' + await run(`document.querySelector('.lhead h2').textContent`));
  }
  await open('#d1');
  const [views, added, wrong] = await run(`(() => {
    const saved = ${JSON.stringify(saved)};
    const added = [];
    const wrong = [];
    let views = 0;
    // a link, not location.hash: Chrome stops following the address after 200 changes
    const link = document.body.appendChild(document.createElement('a'));
    for (const L of LESSONS.filter((x, i) => i % ${Number(rest[1] || 1)} === ${Number(rest[0] || 0)})) {
      for (const [i, s] of L.steps.entries()) {
        link.setAttribute('href', '#' + L.id + '.' + (i + 1));
        link.click();
        views += 1;
        const key = L.id + '.' + (s.sid === undefined ? i : s.sid);
        const answered = !!document.querySelector('#main .fb.ok, #main .model');
        if (!(key in saved)) {
          added.push(key);
          if (answered) wrong.push(key + ' is new, but shown as answered');
        } else if (s.q && saved[key] !== s.q) {
          wrong.push(key + ' holds the answer to another question: ' + saved[key].slice(0, 50));
        } else if (s.t !== 'learn' && !answered) {
          wrong.push(key + ' lost its answer');
        }
      }
    }
    return [views, added, wrong];
  })()`);
  bad.push(...wrong);
  console.log(`${views} steps; added since the committed version: ${added.join(', ') || 'none'}`);
}

if (part === 'walk') {
  for (const id of rest) {
    await walk(id);
  }
} else if (part === 'links') {
  await links();
} else if (part === 'old') {
  await old();
} else {
  bad.push('say walk, links or old');
}
bad.forEach((x) => console.log('BAD', x));
console.log(bad.length ? `${bad.length} problems` : 'fine');
await send('Browser.close').catch(() => {});
browser.kill();
server.close();
process.exit(bad.length ? 1 : 0);
