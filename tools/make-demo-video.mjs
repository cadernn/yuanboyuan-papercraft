// 纸艺园博苑 · 实机演示视频生成脚本（南门 → 海上月光环，BGM 默认梁祝）
// 用法:  node tools/make-demo-video.mjs
// 产物:  tools/demo-out/yuanboyuan-demo.mp4 (+ frames/*.png 帧序列, liangzhu.wav)
// 依赖: 本机 Chrome + ffmpeg（无需 playwright，直接走 CDP）
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'tools', 'demo-out');
const FRAMES = path.join(OUT, 'frames');
fs.mkdirSync(FRAMES, { recursive: true });

const W = 1600, H = 900, FPS = 15;           // 15fps 的沉稳纸艺观感
const STEP = 1 / FPS;

// ---- 1. 《梁祝》曲谱（宫商角徵羽 -> MIDI，渲染在浏览器 OfflineAudioContext 里做）----
const DEG = [0, 2, 4, 7, 9], TONIC = 62;
const midiOf = (deg, oct) => TONIC + DEG[deg] + 12 * (oct - 4);
const LIANGZHU = [
  // 第一乐句: 3 5 6 1̇ | 2̇—— 1̇ 6 | 5—— 3 5 | 6 5 3 2 | 1———
  [2,4,1],[3,4,1],[4,4,1],[0,5,1], [1,5,2],[0,5,1],[4,4,1], [3,4,2],[2,4,1],[3,4,1], [4,4,1],[3,4,1],[2,4,1],[1,4,1], [0,4,3],
  // 第二乐句（变尾）: 3 5 6 1̇ | 2̇—— 1̇ 6 | 5—— 3 5 | 6 5 3 2 | 1———
  [2,4,1],[3,4,1],[4,4,1],[0,5,1], [1,5,2],[0,5,1],[4,4,1], [3,4,2],[2,4,1],[3,4,1], [4,4,1],[3,4,1],[2,4,1],[0,4,4],
];
let beat = 0;
const melody = [];
for (const [d, o, b] of LIANGZHU) { melody.push([beat, midiOf(d, o)]); beat += b; }
const totalBeats = beat;
const bass = [];
for (let b = 0; b < totalBeats; b += 4) { bass.push([b, 38, 0.13], [b + 2, 45, 0.1]); }
const SCORE = {
  bpm: 60, gain: 0.6, seed: 17, chordVel: 0.1, bassVel: 0.13, melodyVel: 0.32, fadeIn: 0.6, fadeOut: 1.4,
  bars: [{ beats: totalBeats, melody, bass, chord: [62, 66, 69] }],
};

// ---- 2. 静态服务器 ----
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css' };
const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent(req.url.split('?')[0]);
  const fp = path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath);
  if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream' });
  fs.createReadStream(fp).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

// ---- 3. 无头 Chrome（允许自动播放，无需用户手势）----
const cdpPort = 9330 + Math.floor(Math.random() * 400);
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const chrome = spawn(CHROME, [
  '--headless=new', `--remote-debugging-port=${cdpPort}`,
  `--window-size=${W},${H}`, '--no-sandbox', '--enable-webgl',
  '--autoplay-policy=no-user-gesture-required', '--hide-scrollbars',
  'about:blank',
], { stdio: 'ignore' });

let wsUrl = null;
for (let i = 0; i < 50; i++) {
  await new Promise((r) => setTimeout(r, 250));
  try { const l = await (await fetch(`http://127.0.0.1:${cdpPort}/json`)).json(); wsUrl = l.find((t) => t.type === 'page')?.webSocketDebuggerUrl; if (wsUrl) break; } catch {}
}
if (!wsUrl) { console.error('Chrome CDP 启动失败'); process.exit(1); }

const ws = new WebSocket(wsUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let id = 1; const pend = new Map(); const errs = [];
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.reject(new Error(m.error.message)) : p.resolve(m.result); }
  else if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails?.exception?.description || 'err');
});
const send = (method, params = {}) => new Promise((res, rej) => { const i = id++; pend.set(i, { resolve: res, reject: rej }); ws.send(JSON.stringify({ id: i, method, params })); });
const evalJS = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result?.value;
};
const shot = async (idx) => {
  const { data } = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(FRAMES, `f_${String(idx).padStart(5, '0')}.png`), Buffer.from(data, 'base64'));
};

try {
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: `http://127.0.0.1:${port}/?capture` });
  for (let i = 0; i < 180; i++) { await new Promise((r) => setTimeout(r, 250)); if (await evalJS('Boolean(window.__papercraft?.ready)')) break; }
  if (!(await evalJS('Boolean(window.__papercraft?.ready)'))) throw new Error('页面未就绪');

  // 中轴线路线: 起点(28.1, 87.9) -> 观月栈桥岸 -> 栈桥尽端(近月光环)
  const AX0 = [28.0, 86.0], AX1 = [-12.6, -80.5];
  const axisAt = (t) => [+(AX0[0] + (AX1[0] - AX0[0]) * t).toFixed(2), +(AX0[1] + (AX1[1] - AX0[1]) * t).toFixed(2)];
  const route = [];
  route.push([28.1, 87.9]);                       // 主展岛起点（南门花门南侧）
  for (let t = 0; t <= 0.9; t += 0.06) route.push(axisAt(t));
  route.push([-11.1, -74.5]);                     // 观月栈桥尽端

  // ---- 4. 开场: 全局俯瞰 -> 回到地图，角色面向屏幕 -> 启程 ----
  console.log('开场俯瞰全图……');
  let frame = 0;
  await evalJS('__papercraftOverview.setOverview(true); __papercraft.step(1.5);');
  for (let k = 0; k < FPS * 3.5; k++) { await evalJS('__papercraft.step(1/15)'); await shot(frame++); }

  await evalJS('__papercraftOverview.setOverview(false); __papercraft.step(0.6);');
  await evalJS('__papercraft.place(28.1, 87.9); __papercraft.face(0, 1); __papercraft.step(1.0);');
  for (let k = 0; k < FPS * 1.4; k++) { await evalJS('__papercraft.step(1/15)'); await shot(frame++); }

  // 注入单帧步进器（每帧 steer + step 一次）
  await evalJS(`(() => {
    const R = ${JSON.stringify(route)};
    window.__demo = {
      route: R, wi: 0, stuck: 0, lastX: 0, lastZ: 0,
      init() { __papercraft.place(R[0][0], R[0][1]); __papercraft.face(0, 1); __papercraft.step(1.2); this.lastX = __papercraft.heroPos.x; this.lastZ = __papercraft.heroPos.z; },
      stepFrame() {
        const hp = __papercraft.heroPos;
        let t = this.route[this.wi];
        let dx = t[0] - hp.x, dz = t[1] - hp.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 2.0 && this.wi < this.route.length - 1) { this.wi++; t = this.route[this.wi]; dx = t[0] - hp.x; dz = t[1] - hp.z; }
        __papercraft.steer(dx, dz);
        __papercraft.step(${STEP});
        const moved = Math.hypot(hp.x - this.lastX, hp.z - this.lastZ);
        this.stuck = moved < 0.02 ? this.stuck + 1 : 0;
        this.lastX = hp.x; this.lastZ = hp.z;
        return { x: +hp.x.toFixed(2), z: +hp.z.toFixed(2), y: +hp.y.toFixed(2), wi: this.wi, done: this.wi === this.route.length - 1 && Math.hypot(hp.x - t[0], hp.z - t[1]) < 2.2, stuck: this.stuck };
      }
    };
    window.__demo.init();
  })()`);

  // ---- 5. 逐帧推进 + 截图 ----
  console.log('开始录制演示……');
  let reached = false;
  for (let f = 0; f < 950 && !reached; f++) {
    const st = await evalJS('window.__demo.stepFrame()');
    await shot(frame++);
    if (st.stuck > 90) { console.warn('角色疑似卡住，提前结束'); break; }
    if (st.done) {
      reached = true;
      // 到达月光环：定格欣赏几帧（镜头聚焦月光环）
      await evalJS(`__papercraft.steer(null); __papercraft.look(-12.6, -79.0, 26, 3.0); __papercraft.step(1/30);`);
      for (let k = 0; k < FPS * 4; k++) { await evalJS('__papercraft.step(1/15)'); await shot(frame++); }
    }
  }
  console.log(`录制完成，共 ${frame} 帧`);

  // ---- 6. 在浏览器里离线渲染《梁祝》BGM（OfflineAudioContext 只在浏览器里存在）----
  const audioDur = Math.max(2, frame / FPS + 1.5);
  const audioB64 = await evalJS(`(async () => {
    const { renderScoreOffline } = await import('papercraft/lib/paper-music.js');
    const { encodeWav16 } = await import('papercraft/lib/paper-sound.js');
    const audio = await renderScoreOffline(${JSON.stringify(SCORE)}, ${audioDur}, { sampleRate: 44100 });
    const bytes = encodeWav16(audio);
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, Math.min(i + 0x8000, bytes.length)));
    return btoa(bin);
  })()`);
  fs.writeFileSync(path.join(OUT, 'liangzhu.wav'), Buffer.from(audioB64, 'base64'));
  console.log('梁祝 BGM 已渲染 (liangzhu.wav)');

  // ---- 7. ffmpeg 合成视频 ----
  const outMp4 = path.join(OUT, 'yuanboyuan-demo.mp4');
  try {
    execSync(`ffmpeg -y -framerate ${FPS} -i "${path.join(FRAMES, 'f_%05d.png')}" -i "${path.join(OUT, 'liangzhu.wav')}" -c:v libx264 -pix_fmt yuv420p -crf 18 -c:a aac -b:a 192k -shortest "${outMp4}"`, { stdio: 'inherit' });
    console.log('演示视频已生成:', outMp4);
  } catch (e) {
    console.error('ffmpeg 合成失败（请确认已安装 ffmpeg）:', e.message);
  }

  if (errs.length) console.warn('页面异常:', errs);
} finally {
  ws.close(); chrome.kill(); server.close();
}
