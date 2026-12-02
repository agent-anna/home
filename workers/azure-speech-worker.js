const ALLOWED_ORIGINS = new Set([
  "https://agent-anna.github.io"
]);

function corsHeaders(origin) {
  return {
    "Access-Control-Allow-Origin": origin || "https://agent-anna.github.io",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}

function json(data, status, origin, extra = {}) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...corsHeaders(origin),
      ...extra
    }
  });
}

function xmlEscape(value) {
  return String(value).replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;",
    '"': "&quot;", "'": "&apos;"
  })[ch]);
}

function safePercent(value, fallback) {
  const v = String(value || fallback);
  return /^[-+]?\d{1,3}%$/.test(v) ? v : fallback;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (request.method === "OPTIONS") {
      if (origin && !ALLOWED_ORIGINS.has(origin)) return new Response(null, { status: 403 });
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }
    if (origin && !ALLOWED_ORIGINS.has(origin)) {
      return json({ error: "Origin not allowed." }, 403, origin);
    }

    const url = new URL(request.url);
    if (url.pathname === "/health" && request.method === "GET") {
      return json({ ok: true, service: "Agent Anna Azure Speech", routes: ["/voices", "/speak"] }, 200, origin);
    }

    const key = env.AZURE_SPEECH_KEY;
    const region = env.AZURE_SPEECH_REGION;
    const resourceEndpoint = (env.AZURE_SPEECH_ENDPOINT || "").replace(/\/$/, "");
    if (!key || !region || !resourceEndpoint) {
      return json({ error: "Worker configuration is incomplete. Set AZURE_SPEECH_KEY, AZURE_SPEECH_REGION and AZURE_SPEECH_ENDPOINT as Worker secrets/variables." }, 503, origin);
    }

    if (url.pathname === "/voices" && request.method === "GET") {
      const upstream = await fetch(resourceEndpoint + "/tts/cognitiveservices/voices/list", {
        headers: { "Ocp-Apim-Subscription-Key": key, "Accept": "application/json" }
      });
      const body = await upstream.text();
      return new Response(body, {
        status: upstream.status,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          ...corsHeaders(origin),
          "Cache-Control": "public, max-age=3600"
        }
      });
    }

    if (url.pathname === "/speak" && request.method === "POST") {
      const clientIP = request.headers.get("CF-Connecting-IP") || "unknown";
      if (env.SPEECH_LIMITER) {
        const rate = await env.SPEECH_LIMITER.limit({ key: clientIP });
        if (!rate.success) return json({ error: "Speech request limit reached. Please wait before generating more audio." }, 429, origin);
      }

      let input;
      try { input = await request.json(); }
      catch { return json({ error: "Request body must be valid JSON." }, 400, origin); }

      const text = String(input.text || "").trim();
      const voice = String(input.voice || "");
      const language = String(input.language || voice.split("-").slice(0, 2).join("-"));
      if (!text) return json({ error: "Text is required." }, 400, origin);
      if (text.length > 10000) return json({ error: "Text is too long. Maximum 10,000 characters per MP3." }, 413, origin);
      if (!/^[A-Za-z0-9-]{5,100}$/.test(voice)) return json({ error: "A valid Azure voice ShortName is required." }, 400, origin);
      if (!/^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8})+$/.test(language)) return json({ error: "A valid BCP-47 language code is required." }, 400, origin);

      const rate = safePercent(input.rate, "0%");
      const pitch = safePercent(input.pitch, "0%");
      const ssml = `<speak version="1.0" xml:lang="${xmlEscape(language)}"><voice name="${xmlEscape(voice)}" xml:lang="${xmlEscape(language)}"><prosody rate="${rate}" pitch="${pitch}">${xmlEscape(text)}</prosody></voice></speak>`;

      const upstream = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
        method: "POST",
        headers: {
          "Ocp-Apim-Subscription-Key": key,
          "Content-Type": "application/ssml+xml",
          "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3",
          "User-Agent": "AgentAnnaSocialStudio"
        },
        body: ssml
      });

      if (!upstream.ok) {
        const detail = (await upstream.text()).slice(0, 700);
        return json({ error: "Azure Speech returned " + upstream.status + ".", detail }, upstream.status, origin);
      }

      return new Response(upstream.body, {
        status: 200,
        headers: {
          "Content-Type": "audio/mpeg",
          "Content-Disposition": "attachment; filename=agent-anna-speech.mp3",
          "Cache-Control": "no-store",
          ...corsHeaders(origin)
        }
      });
    }

    return json({ error: "Route not found. Use GET /health, GET /voices or POST /speak." }, 404, origin);
  }
};
