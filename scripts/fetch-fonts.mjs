#!/usr/bin/env node
// Downloads General Sans from Fontshare (Indian Type Foundry) into a
// git-ignored folder. The font is licensed under the ITF Free Font License
// (FFL): self-hosting it on our own website is allowed, but the files may not
// be redistributed through a publicly accessible repository, subset or
// converted. So the repository stores this script, not the font, and the
// files are copied byte for byte from the official download.
//
// Runs automatically before `dev` and `build`. Does nothing when the files
// are already present; pass --force to download again.
import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { inflateRawSync } from "node:zlib";

const SOURCE = "https://api.fontshare.com/v2/fonts/download/general-sans";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "src/assets/fonts/general-sans");

// zip entry path -> file name in outDir
const WANTED = new Map([
  ["GeneralSans_Complete/Fonts/WEB/fonts/GeneralSans-Variable.woff2", "GeneralSans-Variable.woff2"],
  ["GeneralSans_Complete/License/FFL.txt", "FFL.txt"],
]);

const force = process.argv.includes("--force");
const missing = [...WANTED.values()].filter((name) => !existsSync(join(outDir, name)));
if (!force && missing.length === 0) process.exit(0);

console.log(`[fonts] downloading General Sans from ${SOURCE}`);
const res = await fetch(SOURCE);
if (!res.ok) {
  console.error(`[fonts] download failed: HTTP ${res.status}. Download General Sans from https://www.fontshare.com/fonts/general-sans and copy ${[...WANTED.values()].join(", ")} into ${outDir}.`);
  process.exit(1);
}
const zip = Buffer.from(await res.arrayBuffer());

// Minimal zip reader: find the end-of-central-directory record, walk the
// central directory, inflate the entries we want.
const eocd = zip.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
if (eocd < 0) throw new Error("[fonts] response is not a zip archive");
const count = zip.readUInt16LE(eocd + 10);
let p = zip.readUInt32LE(eocd + 16);
const found = new Map();
for (let i = 0; i < count; i++) {
  if (zip.readUInt32LE(p) !== 0x02014b50) throw new Error("[fonts] bad central directory");
  const method = zip.readUInt16LE(p + 10);
  const compSize = zip.readUInt32LE(p + 20);
  const nameLen = zip.readUInt16LE(p + 28);
  const extraLen = zip.readUInt16LE(p + 30);
  const commentLen = zip.readUInt16LE(p + 32);
  const localOffset = zip.readUInt32LE(p + 42);
  const name = zip.toString("utf8", p + 46, p + 46 + nameLen);
  p += 46 + nameLen + extraLen + commentLen;
  if (!WANTED.has(name)) continue;
  const lNameLen = zip.readUInt16LE(localOffset + 26);
  const lExtraLen = zip.readUInt16LE(localOffset + 28);
  const start = localOffset + 30 + lNameLen + lExtraLen;
  const raw = zip.subarray(start, start + compSize);
  if (method === 0) found.set(name, raw);
  else if (method === 8) found.set(name, inflateRawSync(raw));
  else throw new Error(`[fonts] unsupported compression ${method} for ${name}`);
}

await mkdir(outDir, { recursive: true });
for (const [entry, file] of WANTED) {
  const data = found.get(entry);
  if (!data) throw new Error(`[fonts] ${entry} not found in the Fontshare archive`);
  await writeFile(join(outDir, file), data);
  console.log(`[fonts] wrote ${file} (${data.length} bytes)`);
}
