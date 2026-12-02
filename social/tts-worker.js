/**
 * STRAYD / DJ ANNA Azure Speech proxy
 * Deploy as a Cloudflare Worker. Set AZURE_SPEECH_KEY, AZURE_SPEECH_REGION,
 * and ALLOWED_ORIGIN as Worker secrets/vars. Never put the Azure key in HTML.
 */
const LOCALES = new Set([
  "en-AU","en-GB","en-US","en-IN","en-SG","en-PH","en-NZ","en-CA","en-IE","en-ZA",
  "sv-SE","th-TH","zh-CN","zh-HK","zh-TW","ja-JP","ko-KR","id-ID","ms-MY","vi-VN","hi-IN"
]);
const VOICES = new Set([
  "en-US-AvaMultilingualNeural","en-US-EmmaMultilingualNeural","en-US-AndrewMultilingualNeural","en-US-BrianMultilingualNeural",
  "en-AU-NatashaNeural","en-AU-WilliamNeural","en-GB-SoniaNeural","en-GB-RyanNeural",
  "en-US-JennyNeural","en-US-GuyNeural","en-IN-NeerjaNeural","en-IN-PrabhatNeural",
  "en-SG-LunaNeural","en-SG-WayneNeural","en-PH-RosaNeural","en-PH-JamesNeural",
  "sv-SE-SofieNeural","sv-SE-MattiasNeural","th-TH-PremwadeeNeural","th-TH-NiwatNeural",
  "zh-CN-XiaoxiaoNeural","zh-CN-YunxiNeural","zh-HK-HiuGaaiNeural","zh-HK-WanLungNeural",
  "ja-JP-NanamiNeural","ja-JP-KeitaNeural","ko-KR-SunHiNeural","ko-KR-InJoonNeural",
  "id-ID-GadisNeural","id-ID-ArdiNeural","ms-MY-YasminNeural","ms-MY-OsmanNeural",
  "vi-VN-HoaiMyNeural","vi-VN-NamMinhNeural"
]);
const cors = (env) => ({
  "Access-Control-Allow-Origin": env.ALLOWED_ORIGIN || "*",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Vary": "Origin"
});
const reply = (body, status, env, extra={}) => new Response(body, {status, headers:{...cors(env),...extra}});
const xml = s => String(s).replace(/[<>&'"]/g, c => ({"<":"&lt;",">":"&gt;","&":"&amp;","'":"&apos;",'"':"&quot;"}[c]));
export default {
 async fetch(request, env) {
  if (request.method === "OPTIONS") return reply(null,204,env);
  if (!env.AZURE_SPEECH_KEY || !env.AZURE_SPEECH_REGION) return reply("Speech service is not configured.",503,env);
  const url = new URL(request.url);
  if (url.pathname.endsWith("/health")) return reply(JSON.stringify({ok:true,provider:"Azure AI Speech",mp3:true}),200,env,{"Content-Type":"application/json"});
  if (url.pathname.endsWith("/voices") && request.method === "GET") {
    const r = await fetch("https://"+env.AZURE_SPEECH_REGION+".tts.speech.microsoft.com/cognitiveservices/voices/list",{headers:{"Ocp-Apim-Subscription-Key":env.AZURE_SPEECH_KEY}});
    if (!r.ok) return reply(await r.text(),r.status,env);
    const list = await r.json();
    const chosen = list.filter(v => LOCALES.has(v.Locale) && VOICES.has(v.ShortName)).map(v=>({name:v.Name,shortName:v.ShortName,locale:v.Locale,gender:v.Gender}));
    return reply(JSON.stringify(chosen),200,env,{"Content-Type":"application/json","Cache-Control":"public, max-age=3600"});
  }
  if (!url.pathname.endsWith("/speak") || request.method !== "POST") return reply("Not found",404,env);
  let data;
  try { data = await request.json(); } catch { return reply("Expected JSON body.",400,env); }
  const text = String(data.text || "").trim();
  const voice = String(data.voice || "");
  const language = String(data.language || "");
  if (!text || text.length > 7000) return reply("Text must contain 1–7000 characters.",400,env);
  if (!VOICES.has(voice)) return reply("Voice is not in the approved voice list.",400,env);
  if (!LOCALES.has(language)) return reply("Language/accent is not supported by this campaign endpoint.",400,env);
  const rate = /^([+-](?:[0-9]|[1-9][0-9])%)$/.test(String(data.rate||"")) ? data.rate : "+5%";
  const pitch = /^([+-](?:[0-9]|[1-9][0-9])%)$/.test(String(data.pitch||"")) ? data.pitch : "+2%";
  const ssml = '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xmlns:mstts="https://www.w3.org/2001/mstts" xml:lang="'+language+'"><voice name="'+voice+'"><lang xml:lang="'+language+'"><prosody rate="'+rate+'" pitch="'+pitch+'">'+xml(text)+'</prosody></lang></voice></speak>';
  const r = await fetch("https://"+env.AZURE_SPEECH_REGION+".tts.speech.microsoft.com/cognitiveservices/v1",{
    method:"POST",
    headers:{"Ocp-Apim-Subscription-Key":env.AZURE_SPEECH_KEY,"Content-Type":"application/ssml+xml","X-Microsoft-OutputFormat":"audio-24khz-160kbitrate-mono-mp3","User-Agent":"STRAYD-DJ-ANNA"},
    body:ssml
  });
  if (!r.ok) return reply(await r.text(),r.status,env);
  return new Response(r.body,{status:200,headers:{...cors(env),"Content-Type":"audio/mpeg","Cache-Control":"no-store","Content-Disposition":'attachment; filename="STRAYD_DJ_ANNA.mp3"'}});
 }
};
