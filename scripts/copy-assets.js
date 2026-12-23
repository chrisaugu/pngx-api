import { cp, mkdir, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const src = join(root, "..", "src");
const out = join(root, "..", "build");

// const patterns = [
//     { from: "demo", exts: [".html"] },
//     { from: "demo", exts: [".md", ".html", ".css", ".json"] },
//     // add more folders/patterns as needed
// ];

// for (const { from, exts } of patterns) {
//     const srcDir = join(src, from);
//     const outDir = join(out, from);
//     await mkdir(outDir, { recursive: true });
//     await cp(srcDir, outDir, {
//         recursive: true,
//         filter: (p) => exts.some((e) => p.endsWith(e)),
//     });
// }
const folders = ["docs", "demo", "demo"];

for (const folder of folders) {
  const from = join(src, folder);
  const to = join(out, folder);

  // Remove stale copies so deleted source files don't linger in build/
  await rm(to, { recursive: true, force: true });
  await mkdir(to, { recursive: true });

  // Copy everything (html, md, images, css, etc.) preserving structure
  await cp(from, to, { recursive: true });
}

console.log(`Copied ${folders.join(", ")} -> build/`);
