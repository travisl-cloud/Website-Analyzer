// Shared LLM helpers — one Anthropic client, brain-file loading, streaming
// completion, and tolerant JSON parsing. Keeps the stage modules clean (DRY).

const Anthropic = require("@anthropic-ai/sdk").default;
const fs = require("fs");
const path = require("path");
const cfg = require("./config");

let _client;
function client() {
  if (!_client) _client = new Anthropic({ apiKey: cfg.anthropicKey() });
  return _client;
}

// Concatenate one or more brain/*.md files into a single system prompt.
function readBrain(...rels) {
  return rels
    .map((r) => fs.readFileSync(path.join(__dirname, "..", "brain", r), "utf8"))
    .join("\n\n---\n\n");
}

function stripFences(t) {
  return String(t)
    .replace(/^\s*```(?:html|json)?\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
}

// Pull the first {...} object out of a model response and parse it.
function parseJSONLoose(t) {
  let s = stripFences(t);
  const a = s.indexOf("{");
  const b = s.lastIndexOf("}");
  if (a >= 0 && b > a) s = s.slice(a, b + 1);
  return JSON.parse(s);
}

// Streamed completion (avoids HTTP timeouts on large outputs). Returns text.
async function streamText({ system, messages, maxTokens = 8000 }) {
  const stream = client().messages.stream({
    model: cfg.MODEL,
    max_tokens: maxTokens,
    system,
    messages,
  });
  const msg = await stream.finalMessage();
  return msg.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("\n");
}

module.exports = { client, readBrain, stripFences, parseJSONLoose, streamText };
