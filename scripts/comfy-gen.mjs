// Flux pixel-art asset generator for CivicQuest, driving the local ComfyUI API.
//
//   node scripts/comfy-gen.mjs --list
//   node scripts/comfy-gen.mjs --only banana-peel
//   node scripts/comfy-gen.mjs --cat items
//   node scripts/comfy-gen.mjs            (generate everything)
//
// Requires ComfyUI running on 127.0.0.1:8188 with flux1-dev-fp8.safetensors.

import { writeFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const HOST = process.env.COMFY_HOST || "http://127.0.0.1:8188";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "public", "assets");

// Art direction: VIBRANT, glossy, punchy casual-mobile-game style — bright
// saturated colours and high contrast, so it reads as an attractive game.
const PALETTE =
  "bright bold saturated colour palette, vivid greens blues oranges and reds, high contrast, cheerful and punchy";
const STYLE_ICON =
  `vibrant glossy stylised 3D render of a single object, smooth rounded shapes, strong rim lighting and glossy highlights, ${PALETTE}, punchy polished casual mobile game icon, isolated on a pure plain solid white background, no shadow, centered`;
const STYLE_SCENE =
  `vibrant colourful stylised 3D illustration, ${PALETTE}, cheerful, dramatic warm lighting, depth, punchy polished casual mobile game background`;
// Trash items must keep their TRUE real-world material colour (a newspaper is
// grey, cardboard is brown, a battery is one colour) — so NO rainbow palette
// here. Vibrancy comes from gloss, rim lighting and contrast, not recolouring.
const STYLE_TRASH =
  `glossy stylised 3D render of a single discarded piece of rubbish, realistic true natural material colours, used and damaged, strong rim lighting, glossy highlights, high contrast, punchy polished casual mobile game style, isolated on a pure plain solid white background, no shadow, no rainbow, not multicoloured, centered`;
const STYLE_CHAR =
  `vibrant glossy stylised 3D character render, smooth rounded shapes, strong lighting, ${PALETTE}, appealing polished casual mobile game character, full body, isolated on a pure plain solid white background, no shadow, centered`;

const MANIFEST = [
  // ---- waste item icons (1024) ----
  ["items", "banana-peel", `an empty browning rotting banana peel splayed open flat with no fruit inside, ${STYLE_TRASH}`],
  ["items", "vegetable-scraps", `a small messy pile of green and orange vegetable peelings, brown potato peels, orange carrot peels and papery onion skins, natural earthy food-waste colours, ${STYLE_TRASH}`],
  ["items", "apple-core", `a gnawed half-eaten browning apple core, red skin and pale browning flesh, ${STYLE_TRASH}`],
  ["items", "newspaper", `a single crumpled creased sheet of off-white grey newspaper printed with columns of small black text, plain newsprint paper, monochrome grey and white, ${STYLE_TRASH}`],
  ["items", "plastic-bottle", `a severely crushed squashed crumpled empty clear plastic water bottle, transparent with a coloured cap, badly mangled, ${STYLE_TRASH}`],
  ["items", "cardboard-box", `a plain brown corrugated kraft cardboard box crushed and collapsed flat, torn and battered, uniform cardboard brown, ${STYLE_TRASH}`],
  ["items", "battery", `a single old used cylindrical AA dry-cell battery, metal casing with one plain coloured paper label, scuffed and corroded, one battery only, ${STYLE_TRASH}`],
  ["items", "medicine-strip", `an empty used silver aluminium foil medicine blister pack, shiny metallic backing with a few empty popped bubbles and one or two small white pills, pharmaceutical packaging, ${STYLE_TRASH}`],
  ["items", "light-bulb", `an old clear glass incandescent light bulb with a visible thin tungsten filament inside and a grey metal screw base, cracked glass, mostly transparent glass, ${STYLE_TRASH}`],
  // ---- bins & props ----
  ["props", "bin-wet", `a green wheelie waste bin with a closed lid and a white water drop symbol on the front, empty, ${STYLE_ICON}`],
  ["props", "bin-dry", `a blue wheelie recycling bin with a closed lid and white recycling arrows symbol, empty, ${STYLE_ICON}`],
  ["props", "bin-special", `an amber orange hazardous waste bin with a warning symbol, ${STYLE_ICON}`],
  ["props", "broom", `a cleaning broom, ${STYLE_ICON}`],
  ["props", "sapling", `a tiny green sapling seedling sprout growing from a small mound of brown soil, ${STYLE_ICON}`],
  ["props", "plant", `a healthy potted green leafy plant, ${STYLE_ICON}`],
  ["props", "watering-can", `a cute watering can, ${STYLE_ICON}`],
  ["props", "board-clean", `a hanging rectangular wooden picture frame containing a simple cute illustration of a clean tidy street, wall poster, no text, ${STYLE_ICON}`],
  ["props", "board-segregate", `a hanging rectangular wooden picture frame containing a simple cute illustration of a tidy clean street corner with three small colourful waste bins in a neat row beside a tree, framed wall picture, no text, ${STYLE_ICON}`],
  ["props", "board-green", `a rectangular hanging wooden picture frame on a wall, inside the frame is a flat cartoon poster drawing of a big green tree and plants, framed wall art, no text, ${STYLE_ICON}`],
  ["props", "board-water", `a hanging rectangular wooden picture frame containing a simple cute illustration of a blue river and green hills landscape scene, framed picture, no text, ${STYLE_ICON}`],
  // ---- character ----
  ["char", "kumar", `a friendly Indian male municipal sanitation worker, green uniform and cap, smiling, waving, ${STYLE_CHAR}`],
  ["char", "kumar-avatar", `a friendly Indian male municipal sanitation worker, head and shoulders bust portrait, wearing a buttoned green uniform shirt and a green cap with a small badge, orange shoulder strap, big warm smile, ${STYLE_CHAR}`],
  // ---- scenes (wide) ----
  ["scenes", "corner-dirty", `a dirty Indian neighbourhood street corner overflowing with a pile of garbage bags and litter, flies, near a wall, daytime, ${STYLE_SCENE}`, 1216, 832],
  ["scenes", "corner-clean", `a clean tidy Indian neighbourhood street corner, swept pavement, a wall, trees, daytime, ${STYLE_SCENE}`, 1216, 832],
  ["scenes", "corner-restored", `a beautiful Indian neighbourhood street corner with a colorful wall mural, potted plants, a CCTV camera, clean pavement, ${STYLE_SCENE}`, 1216, 832],
  ["scenes", "sky-bg", `a calm clean soft pastel sky with gentle fluffy clouds, minimal, no buildings, ${STYLE_SCENE}`, 832, 1216],
  ["props", "house", `a cute small Indian house with a terracotta tiled roof and a door, ${STYLE_ICON}`],
  ["props", "prod-bench", `a park bench made of recycled plastic, ${STYLE_ICON}`],
  ["props", "prod-notebook", `a recycled paper notebook with a spiral binding, ${STYLE_ICON}`],
  ["props", "prod-compost", `a small heap of dark brown compost soil with a tiny green sprout, ${STYLE_ICON}`],
  ["props", "prod-bag", `a brown recycled paper shopping bag, ${STYLE_ICON}`],
  ["props", "truck", `a cute green garbage collection truck seen from directly behind, rear view, driving away, ${STYLE_ICON}`],
  ["scenes", "ward-map", `a charming top-down birds eye illustrated map of a small Indian neighbourhood ward, winding streets and lanes, little houses with terracotta roofs, a small green park with trees, a market area, a pond, a temple, cute game world map with clear open spaces, slight tilt, ${STYLE_SCENE}`, 896, 1216],
  ["scenes", "pov-road", `first person driving point of view looking down an empty neighbourhood road that recedes straight to the horizon, vanishing point, grass verges and a few distant houses and trees on the sides, clear road ahead, ${STYLE_SCENE}`, 896, 1216],
  ["scenes", "pov-street", `first person point of view walking along a neighbourhood footpath toward a row of houses with bins outside, street recedes ahead, ${STYLE_SCENE}`, 896, 1216],
];

function workflow(prompt, width, height, seed, steps = 26, guidance = 3.2, cutout = false) {
  const wf = {
    "4": { class_type: "CheckpointLoaderSimple", inputs: { ckpt_name: "flux1-dev-fp8.safetensors" } },
    "6": { class_type: "CLIPTextEncode", inputs: { text: prompt, clip: ["4", 1] } },
    "33": { class_type: "CLIPTextEncode", inputs: { text: "", clip: ["4", 1] } },
    "30": { class_type: "FluxGuidance", inputs: { guidance, conditioning: ["6", 0] } },
    "5": { class_type: "EmptySD3LatentImage", inputs: { width, height, batch_size: 1 } },
    "3": {
      class_type: "KSampler",
      inputs: {
        seed, steps, cfg: 1.0, sampler_name: "euler", scheduler: "beta",
        denoise: 1.0, model: ["4", 0], positive: ["30", 0], negative: ["33", 0], latent_image: ["5", 0],
      },
    },
    "8": { class_type: "VAEDecode", inputs: { samples: ["3", 0], vae: ["4", 2] } },
  };
  if (cutout) {
    // BiRefNet matting -> clean alpha, robust to tinted backgrounds
    wf["40"] = { class_type: "LoadBackgroundRemovalModel", inputs: { bg_removal_name: "birefnet.safetensors" } };
    wf["41"] = { class_type: "RemoveBackground", inputs: { bg_removal_model: ["40", 0], image: ["8", 0] } };
    wf["43"] = { class_type: "InvertMask", inputs: { mask: ["41", 0] } };
    wf["42"] = { class_type: "JoinImageWithAlpha", inputs: { image: ["8", 0], alpha: ["43", 0] } };
    wf["9"] = { class_type: "SaveImage", inputs: { filename_prefix: "civicquest", images: ["42", 0] } };
  } else {
    wf["9"] = { class_type: "SaveImage", inputs: { filename_prefix: "civicquest", images: ["8", 0] } };
  }
  return wf;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Remove the white background by flood-filling inward from the borders:
// only light, low-saturation pixels *connected to the edge* are erased, so a
// soft contact shadow goes but light areas enclosed by the object survive.
async function keyCutout(file) {
  const { data, info } = await sharp(file)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;

  const isBg = (p) => {
    const i = p * 4;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const mn = Math.min(r, g, b);
    const mx = Math.max(r, g, b);
    return mn > 204 && mx - mn < 28; // light + nearly grey (white or soft shadow)
  };

  const visited = new Uint8Array(w * h);
  const stack = [];
  for (let x = 0; x < w; x++) {
    stack.push(x, (h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    stack.push(y * w, y * w + (w - 1));
  }
  while (stack.length) {
    const p = stack.pop();
    if (visited[p] || !isBg(p)) continue;
    visited[p] = 1;
    data[p * 4 + 3] = 0;
    const x = p % w, y = (p / w) | 0;
    if (x > 0) stack.push(p - 1);
    if (x < w - 1) stack.push(p + 1);
    if (y > 0) stack.push(p - w);
    if (y < h - 1) stack.push(p + w);
  }

  // 1px alpha feather: soften any opaque pixel touching a transparent one
  for (let p = 0; p < w * h; p++) {
    if (data[p * 4 + 3] === 0) continue;
    const x = p % w, y = (p / w) | 0;
    const near =
      (x > 0 && data[(p - 1) * 4 + 3] === 0) ||
      (x < w - 1 && data[(p + 1) * 4 + 3] === 0) ||
      (y > 0 && data[(p - w) * 4 + 3] === 0) ||
      (y < h - 1 && data[(p + w) * 4 + 3] === 0);
    if (near && Math.min(data[p * 4], data[p * 4 + 1], data[p * 4 + 2]) > 196)
      data[p * 4 + 3] = 150;
  }

  const out = await sharp(data, { raw: { width: w, height: h, channels: 4 } })
    .trim({ threshold: 1 })
    .png()
    .toBuffer();
  await writeFile(file, out);
}

async function freeVram() {
  try {
    await fetch(`${HOST}/free`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ unload_models: true, free_memory: true }),
    });
    console.log("• freed VRAM");
  } catch {
    console.log("• /free skipped");
  }
}

async function generate(cat, name, prompt, width = 1024, height = 1024, seed, steps = 26) {
  const cutout = cat !== "scenes" && cat !== "samples";
  const s = seed ?? Math.floor(Math.random() * 1e15);
  const res = await fetch(`${HOST}/prompt`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt: workflow(prompt, width, height, s, steps, 3.2, cutout) }),
  });
  if (!res.ok) throw new Error(`prompt failed: ${res.status} ${await res.text()}`);
  const { prompt_id } = await res.json();

  const t0 = Date.now();
  let image = null;
  while (Date.now() - t0 < 300000) {
    await sleep(1500);
    const h = await (await fetch(`${HOST}/history/${prompt_id}`)).json();
    const entry = h[prompt_id];
    if (entry?.status?.completed) {
      const out = Object.values(entry.outputs).find((o) => o.images?.length);
      image = out?.images?.[0];
      break;
    }
    if (entry?.status?.status_str === "error") throw new Error("ComfyUI execution error");
  }
  if (!image) throw new Error(`timed out waiting for ${name}`);

  const url = `${HOST}/view?filename=${encodeURIComponent(image.filename)}&subfolder=${encodeURIComponent(image.subfolder || "")}&type=${image.type}`;
  const buf = Buffer.from(await (await fetch(url)).arrayBuffer());
  const dir = join(OUT, cat);
  await mkdir(dir, { recursive: true });
  const file = join(dir, `${name}.png`);
  if (cutout) {
    // BiRefNet already produced clean alpha; just tighten the transparent border
    const trimmed = await sharp(buf).trim({ threshold: 1 }).png().toBuffer().catch(() => buf);
    await writeFile(file, trimmed);
  } else {
    await writeFile(file, buf);
  }
  console.log(`✓ ${cat}/${name}.png  (${((Date.now() - t0) / 1000).toFixed(1)}s, ${(buf.length / 1024).toFixed(0)}kb)`);
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes("--list")) {
    MANIFEST.forEach(([c, n]) => console.log(`${c}/${n}`));
    return;
  }
  // style exploration: same scene in three art directions, muted-pastel palette
  if (args.includes("--samples")) {
    await freeVram();
    const PALETTE =
      "muted pastel color palette of dusty rose, sage green, warm sand beige and soft dusty blue, low saturation, soft calm cohesive desaturated tones";
    const subject =
      "a quiet Indian neighbourhood street corner with a small pile of garbage bags and scattered litter against a plain wall, a couple of low buildings, daytime";
    const styles = [
      ["style-soft3d", `isometric low-poly 3D render of ${subject}, minimalist and elegant, clean geometric shapes, soft ambient occlusion, Monument Valley art style, ${PALETTE}, soft even lighting`],
      ["style-storybook", `hand-painted storybook illustration of ${subject}, soft gouache and watercolor textures, gentle brushwork, cozy warm children's picture book art, ${PALETTE}, soft diffused light`],
      ["style-cartoon", `polished Pixar-style 3D cartoon render of ${subject}, appealing soft rounded forms, refined cinematic lighting, subtle depth of field, ${PALETTE}`],
    ];
    console.log("Generating 3 style samples…");
    for (const [n, p] of styles) await generate("samples", n, p, 1216, 832, undefined, 28);
    console.log("done.");
    return;
  }

  // ad-hoc one-off: --prompt "..." --name foo
  if (args.includes("--prompt")) {
    await freeVram();
    const p = args[args.indexOf("--prompt") + 1];
    const n = args.includes("--name") ? args[args.indexOf("--name") + 1] : "custom";
    await generate("samples", n, p, 1024, 1024);
    console.log("done.");
    return;
  }

  const only = args.includes("--only") ? args[args.indexOf("--only") + 1] : null;
  const cat = args.includes("--cat") ? args[args.indexOf("--cat") + 1] : null;
  const names = args.includes("--names")
    ? args[args.indexOf("--names") + 1].split(",")
    : null;

  let list = MANIFEST;
  if (only) list = MANIFEST.filter(([, n]) => n === only);
  else if (names) list = MANIFEST.filter(([, n]) => names.includes(n));
  else if (cat) list = MANIFEST.filter(([c]) => c === cat);

  if (!list.length) {
    console.log("no matching assets");
    return;
  }

  await freeVram();
  console.log(`Generating ${list.length} asset(s)…`);
  for (const [c, n, p, w, h] of list) {
    try {
      await generate(c, n, p, w, h);
    } catch (e) {
      console.error(`✗ ${c}/${n}: ${e.message}`);
    }
  }
  console.log("done.");
}

main();
