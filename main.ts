// main.ts — the make.fun entry point for the Black Friday Deal Finder.
//
// It copies the finished static site (everything under app/) and the
// screenshots into the output directory, then writes dossier.json using
// buildDossier from the kit's vendor file, which is copied unchanged. The
// site itself needs no build step: what is in app/ is what a browser runs.

import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const root = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
cpSync(join(root, "app"), join(out, "app"), { recursive: true });
cpSync(join(root, "screenshots"), join(out, "screenshots"), { recursive: true });

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(out, "dossier.json"), JSON.stringify(dossier));

console.log(`Deal Finder site written to ${out}`);
