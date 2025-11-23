export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/explain") {
      return handleExplain(request, env);
    }

    return new Response("Activation Explainer Worker");
  }
};


// ========================================================
// /api/explain — pure NDJSON passthrough 
// ========================================================
async function handleExplain(request, env) {
  let body;

  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON");
  }

  const { layers, mode } = body;
  if (!layers) return jsonError("Missing 'layers'");

  const prompt = buildPrompt(layers, mode || "full");

  // Cloudflare AI → returns NDJSON Uint8Array chunks
  const stream = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
    prompt,
      stream: true,
    max_tokens: 1600,       // increase output allowance
    temperature: 0.7, 
    top_p: 0.9
  });

  // DO NOT wrap.
  // DO NOT repackage.
  // DO NOT prepend "data: ".
  // Return stream AS IS.
  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache"
    }
  });
}


// ========================================================
function buildPrompt(layers, mode) {
  const shortPart = `
Provide a short, clear explanation of these neural activations:
${JSON.stringify(layers, null, 2)}

Short Summary:
  `.trim();

  if (mode === "short") return shortPart;

  return `
${shortPart}

Now continue with a full expanded explanation describing:
- What each layer is doing
- What the pre-activation and post-activation values represent
- Why the top-k neurons matter
- Any patterns you can infer

Full Explanation:
  `.trim();
}


// ========================================================
function jsonError(msg) {
  return new Response(JSON.stringify({ error: msg }), {
    status: 400,
    headers: { "Content-Type": "application/json" }
  });
}
