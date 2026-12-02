// STRAYD Microsoft Neural TTS relay
// Deploy as a Cloudflare Worker. This keeps Microsoft's required WebSocket
// handshake headers server-side; the GitHub Pages browser cannot set them.
const ALLOWED_ORIGIN = "https://agent-anna.github.io";
const EDGE_TOKEN = "6A5AA1D4EAFF4E9FB37E23D68491D6F4";
const EDGE_VERSION = "143.0.3650.75";
const EDGE_HOST = "https://api.msedgeservices.com/tts/cognitiveservices/websocket/v1";
const recent = new Map();

function cors(origin) {
  return {
    "Access-Control-Allow-Origin": origin === ALLOWED_ORIGIN ? ALLOWED_ORIGIN : "null",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}
function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...cors(origin), "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });
}
function uuid() {
  return crypto.randomUUID().replace(/-/g, "");
}
function hex(bytes) {
  return Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("").toUpperCase();
}
function rol16(x) { return ((x << 16) | (x >>> 16)) >>> 0; }
function words(bytes) {
  const padded = new Uint8Array(Math.ceil(bytes.length / 8) * 8);
  padded.set(bytes);
  const view = new DataView(padded.buffer);
  return Array.from({ length: padded.length / 4 }, (_, i) => view.getUint32(i * 4, true));
}
function cs64a(w, a, b) {
  let acc = 0, last = 0;
  for (let i = 0; i < w.length; i += 2) {
    let t = rol16((Math.imul(rol16(w[i]), 0xef0569fb) + Math.imul(w[i], a)) >>> 0);
    let q = Math.imul(t, 0x76f50f34) >>> 0;
    acc = (acc + Math.imul(rol16(q), 0xc3efea97) + q) >>> 0;
    t = rol16((Math.imul(rol16(w[i + 1]), 0xc31713db) + Math.imul(w[i + 1], b)) >>> 0);
    q = Math.imul(t, 0x1881ce3c) >>> 0;
    last = (Math.imul(rol16(q), 0x35bd1ec9) + q) >>> 0;
    acc = (acc + last) >>> 0;
  }
  return [last, acc];
}
function cs64b(w, a, b) {
  let state = 0, acc = 0;
  for (let i = 0; i < w.length; i += 2) {
    state = Math.imul(state + w[i], a) >>> 0;
    for (const c of [0xcf98b111, 0x87085b9f, 0x12ceb96d, 0x257e1d83]) state = Math.imul(rol16(state), c) >>> 0;
    let t = Math.imul(w[i + 1] + state, b) >>> 0;
    t = Math.imul(rol16(t), 0xa27416f5) >>> 0;
    t = rol16(Math.imul(rol16(t), 0xd38396ff) >>> 0);
    acc = (acc + state) >>> 0;
    state = Math.imul(rol16(Math.imul(t, 0x7c932b89) >>> 0), 0xbfa49f69) >>> 0;
    acc = (acc + state) >>> 0;
  }
  return [state, acc];
}
async function gecV2(now = Date.now()) {
  const prefixWords = [0x79706f43,0x68676972,0x43282074,0x694d2029,0x736f7263,0x2074666f,0x70726f43,0x7461726f,0x2e6e6f69,0x6c6c4120,0x67697220,0x20737468,0x65736572,0x64657672,0x0000002e];
  let ticks = Math.floor(now / 1000) + 11644473600;
  ticks -= ticks % 300;
  ticks *= 10000000;
  const suffix = new TextEncoder().encode(String(ticks) + EDGE_TOKEN);
  const data = new Uint8Array(57 + suffix.length);
  const view = new DataView(data.buffer);
  prefixWords.forEach((v, i) => view.setUint32(i * 4, v, true));
  data.set(suffix, 57);
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", data));
  const w = words(data), k = words(digest), a = (k[0] | 1) >>> 0, b = (k[1] | 1) >>> 0;
  const [s0,s1] = cs64a(w,a,b), [r0,r1] = cs64b(w,a,b);
  const out = new DataView(new ArrayBuffer(8));
  out.setUint32(0, s0 ^ r0, true);
  out.setUint32(4, s1 ^ r1, true);
  return hex(new Uint8Array(out.buffer)) + "-" + hex(digest);
}
function frame(headers, body) {
  return Object.entries(headers).map(([k,v]) => k + ": " + v + "\r\n").join("") + "\r\n" + body;
}
function parseHeaders(message) {
  const h = {};
  message.split("\r\n").forEach(line => {
    const i = line.indexOf(":");
    if (i > 0) h[line.slice(0,i).trim().toLowerCase()] = line.slice(i+1).trim();
  });
  return h;
}
function xml(s) {
  return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;");
}
async function synthesize(input) {
  const text = String(input.text || "").trim();
  const voice = String(input.voice || "");
  if (!text || text.length > 20000) throw new Error("Text must contain 1–20,000 characters.");
  if (!/^[a-z]{2,3}-[A-Za-z0-9-]+Neural$/.test(voice)) throw new Error("Invalid Microsoft Neural voice ID.");
  const parts = voice.split("-");
  const lang = parts.slice(0, -1).join("-");
  const rate = Math.max(-50, Math.min(50, Number(input.rate || 0)));
  const pitch = Math.max(-50, Math.min(50, Number(input.pitch || 0)));
  const id = uuid(), token = await gecV2(), date = new Date().toString();
  const qs = new URLSearchParams({
    "Ocp-Apim-Subscription-Key": EDGE_TOKEN,
    "Sec-MS-GEC": token,
    "Sec-MS-GEC-Version": "2-" + EDGE_VERSION,
    "ConnectionId": id
  });
  const upstream = await fetch(EDGE_HOST + "?" + qs, {
    headers: {
      "Upgrade": "websocket",
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0",
      "Accept-Encoding": "gzip, deflate, br, zstd",
      "Accept-Language": "en-US,en;q=0.9",
      "Pragma": "no-cache",
      "Cache-Control": "no-cache",
      "Origin": "chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold",
      "Sec-WebSocket-Version": "13",
      "Cookie": "muid=" + uuid() + ";"
    }
  });
  if (upstream.status !== 101 || !upstream.webSocket) {
    const detail = await upstream.text().catch(() => "");
    throw new Error("Microsoft handshake failed (HTTP " + upstream.status + "). " + detail.slice(0,160));
  }
  const ws = upstream.webSocket;
  ws.accept();
  const config = frame({
    "Content-Type":"application/json; charset=utf-8",
    "Path":"speech.config",
    "X-Timestamp":date
  }, JSON.stringify({context:{synthesis:{audio:{
    metadataoptions:{sentenceBoundaryEnabled:false,wordBoundaryEnabled:false},
    outputFormat:"audio-24khz-48kbitrate-mono-mp3"
  }}}}));
  const ssml = "<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='" + xml(lang) +
    "'><voice name='" + xml(voice) + "'><prosody rate='" + (rate >= 0 ? "+" : "") + rate +
    "%' pitch='" + (pitch >= 0 ? "+" : "") + pitch + "Hz'>" + xml(text) +
    "</prosody></voice></speak>";
  const content = frame({
    "Content-Type":"application/ssml+xml",
    "Path":"ssml",
    "X-RequestId":id,
    "X-Timestamp":date
  }, ssml);
  const audioParts = [];
  return await new Promise((resolve, reject) => {
    let settled = false, timer;
    const finish = (err, bytes) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try { ws.close(); } catch {}
      if (err) reject(err); else resolve(new Uint8Array(bytes));
    };
    const arm = () => {
      clearTimeout(timer);
      timer = setTimeout(() => finish(new Error("Microsoft TTS timed out.")), 25000);
    };
    arm();
    ws.addEventListener("open", () => { arm(); ws.send(config); ws.send(content); });
    ws.addEventListener("message", event => {
      arm();
      if (typeof event.data === "string") {
        const h = parseHeaders(event.data);
        if (h.path === "turn.end") {
          const total = audioParts.reduce((n, p) => n + p.length, 0);
          if (total < 1000) return finish(new Error("Microsoft returned an empty audio response."));
          const joined = new Uint8Array(total);
          let offset = 0;
          for (const p of audioParts) { joined.set(p, offset); offset += p.length; }
          finish(null, joined);
        } else if (h.path === "response" && Number(h["status-code"]) >= 400) {
          finish(new Error("Microsoft synthesis error: " + h["status-code"]));
        }
      } else {
        const data = event.data instanceof ArrayBuffer ? new Uint8Array(event.data) : null;
        if (data && data.length >= 3) {
          const headerLength = (data[0] << 8) | data[1];
          if (data.length > headerLength + 2) audioParts.push(data.slice(headerLength + 2));
        }
      }
    });
    ws.addEventListener("error", () => finish(new Error("Microsoft WebSocket transport error.")));
    ws.addEventListener("close", () => { if (!settled) finish(new Error("Microsoft closed the connection before audio completed.")); });
  });
}
export default {
  async fetch(request) {
    const origin = request.headers.get("Origin") || "";
    if (request.method === "OPTIONS") {
      if (origin !== ALLOWED_ORIGIN) return new Response(null, { status: 403 });
      return new Response(null, { status: 204, headers: cors(origin) });
    }
    if (origin !== ALLOWED_ORIGIN) return json({error:"Origin not allowed."}, 403, origin);
    if (request.method !== "POST") return json({error:"POST only."}, 405, origin);
    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    const now = Date.now(), previous = recent.get(ip) || 0;
    if (now - previous < 1500) return json({error:"Please wait a moment before previewing another voice."}, 429, origin);
    recent.set(ip, now);
    try {
      const input = await request.json();
      const bytes = await synthesize(input);
      return new Response(bytes, {
        status: 200,
        headers: { ...cors(origin), "Content-Type":"audio/mpeg", "Cache-Control":"no-store", "Content-Length":String(bytes.length) }
      });
    } catch (error) {
      return json({error: error instanceof Error ? error.message : String(error)}, 502, origin);
    }
  }
};
