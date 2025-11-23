# Activation Explainer

A minimal demo that visualizes and explains neural network layer activations using a Cloudflare Worker (AI passthrough), a small frontend UI, and a tiny Python helper to generate sample activation JSON.

## Project Overview

- **What it is:** A compact tool that takes layer activation data (pre/post activations, top-k neurons, activation function) and produces a human-friendly explanation (streamed NDJSON from Cloudflare AI) alongside a simple visualization.
- **Main parts:**
  - Worker: `worker/index.js` — receives activation JSON at `/api/explain`, forwards a prompt to the Cloudflare AI binding and returns the raw NDJSON stream.
  - Frontend: `frontend/index.html` — paste activation JSON, renders a visualization, and displays streamed explanations as they arrive.
  - Test helper: `test/activation.py` — small Python script to generate sample activation JSON for testing.

## Repo Structure

- `worker/` — Cloudflare Worker source, entrypoint `worker/index.js`.
- `frontend/` — Static frontend files (served as `assets` in `wrangler.toml`).
- `test/activation.py` — Sample activation JSON generator.
- `wrangler.toml` — Cloudflare Worker configuration (AI binding configured).
- `prompts.md` — example LLM prompt used by the project.

## Quick Start (Local)

Prereqs (recommended): `node`/`npm`, `wrangler` for Cloudflare workers if you want to run the worker locally, and `python3` for generating test payloads.

1. Generate a sample activation JSON with the included script:

```bash
# from project root (WSL)
python3 test/activation.py --layers 2 --neurons 6 > sample_activation.json
```

2. Serve the frontend (simple static file server):

```bash
# from project root (WSL)
# Option A: lightweight Python static server
cd frontend
python3 -m http.server 8000

# Then open http://localhost:8000 in your browser and paste the contents of sample_activation.json
```

3. Run the Worker locally (optional, using Wrangler):

```bash
# Ensure wrangler is installed: npm install -g wrangler
# Start dev server (this will load the worker and the AI binding if configured locally)
wrangler dev

# With `wrangler dev` running you can configure the frontend to call the dev origin (or proxy requests)
```

4. Direct API test (when worker is running at `http://localhost:8787` or deployed):

```bash
curl -X POST \
  -H "Content-Type: application/json" \
  --data @sample_activation.json \
  http://localhost:8787/api/explain
```

The worker returns an NDJSON stream (each line is a JSON object). The frontend expects objects with a `response` field and appends text as chunks arrive.

## Worker behavior

- Endpoint: `POST /api/explain` — accepts JSON with at least a `layers` field.
- The worker constructs a textual prompt (see `worker/index.js`) and calls the Cloudflare AI binding specified in `wrangler.toml`.
- The response stream is returned unchanged with `Content-Type: application/x-ndjson` so clients can read partial outputs as they arrive.

## Frontend behavior

- Paste activation JSON (or the output of `test/activation.py`) and click Explain.
- The app visualizes `post_activation` values as colored circles and highlights `top_k_neurons`.
- It consumes the NDJSON stream and appends `obj.response` chunks to the `Explanation` pane.

## Generating Test Data

`test/activation.py` is a small generator that prints a JSON object with a `layers` array. Example usage:

```bash
python3 test/activation.py --layers 3 --neurons 8 > sample_activation.json
```

You can open `sample_activation.json` in the UI or send it directly to the worker.

## Deployment

1. Configure your Cloudflare account and ensure `wrangler` is logged in:

```bash
npm install -g wrangler
wrangler login
```

2. Deploy:

```bash
wrangler publish
```

`wrangler.toml` already sets `main = "worker/index.js"` and maps `frontend` as static assets.

## Notes, Security & Privacy

- The worker forwards activation data to an AI model. Activation data may be sensitive depending on your workflow — do not send private or proprietary data to external AI services without reviewing policy and compliance.
- The worker returns the AI stream unmodified. This project intentionally does not post-process responses.

## Contributing

- Improvements welcome: better prompt engineering, batching, richer visualizations, and authentication for the worker.

## License

This repository does not include a license file.