// Tiny progress logger so a run reads like a clear story in the terminal.

function stamp() {
  return new Date().toISOString().slice(11, 19); // HH:MM:SS
}

const log = {
  step: (msg) => console.log(`\n[${stamp()}] ▶ ${msg}`),
  ok: (msg) => console.log(`[${stamp()}]   ✓ ${msg}`),
  warn: (msg) => console.warn(`[${stamp()}]   ⚠ ${msg}`),
  info: (msg) => console.log(`[${stamp()}]     ${msg}`),
};

module.exports = { log };
