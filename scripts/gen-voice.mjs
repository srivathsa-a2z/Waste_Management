// Pre-render Kumar's lines to MP3 with a natural en-IN neural voice via
// Microsoft Edge TTS (no API key, needs internet at generation time only).
//
//   node scripts/gen-voice.mjs

import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import { createWriteStream } from "node:fs";
import { mkdir, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "public", "voice");

const dialogue = JSON.parse(
  await readFile(join(ROOT, "data", "missed-dialogue.json"), "utf8")
);

await mkdir(OUT, { recursive: true });

const tts = new MsEdgeTTS();
await tts.setMetadata(
  dialogue.voice,
  OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3
);

function synth(id, text) {
  return new Promise((resolve, reject) => {
    const res = tts.toStream(text);
    const stream = res.audioStream || res;
    const file = join(OUT, `${id}.mp3`);
    const ws = createWriteStream(file);
    let bytes = 0;
    stream.on("data", (c) => {
      bytes += c.length;
      ws.write(c);
    });
    stream.on("end", () => {
      ws.end();
      console.log(`✓ ${id}.mp3 (${(bytes / 1024).toFixed(0)}kb)`);
      resolve();
    });
    stream.on("error", reject);
  });
}

const ids = Object.keys(dialogue.nodes);
console.log(`Rendering ${ids.length} lines with ${dialogue.voice}…`);
for (const id of ids) {
  await synth(id, dialogue.nodes[id].text);
}
console.log("done.");
