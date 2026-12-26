import { createHash } from "node:crypto"
import { mkdir, readFile, readdir, unlink, writeFile } from "node:fs/promises"
import { join } from "node:path"
import sharp from "sharp"

const folder = "photos"
const output = "public/ivory-pocket"
const details = JSON.parse(await readFile(join(folder, "details.json"), "utf8"))
const names = (await readdir(folder, { withFileTypes: true }))
  .filter(file => file.isFile() && /\.(jpe?g|png|webp|avif)$/i.test(file.name))
  .map(file => file.name)
  .sort((a, b) => a.localeCompare(b, "en", { numeric: true }))

await mkdir(output, { recursive: true })
const photos = []
// Keep the controls usable before any personal photos have been supplied.
const artwork = [
  { name: "vend3d-card.webp", caption: "Vend3D", alt: "A black mug with a lime-green decal" },
  { name: "floodguard-card.webp", caption: "FloodGuard AI", alt: "A river winding through a mountain valley" },
  { name: "smartaid-card.webp", caption: "SmartAid", alt: "SmartAid emergency app interface" },
]
const sources = names.length
  ? names.map(name => ({ ...details[name], name }))
  : artwork
for (const { name, alt, caption, focal } of sources) {
  if (photos.length === 4) {
    console.warn("Ivory Pocket displays up to four photos. Extra files were skipped.")
    break
  }
  const title = name.replace(/\.[^.]+$/, "").replace(/^\d+[ _-]+/, "").replace(/[_-]+/g, " ").trim()
  const description = alt?.trim() || title || `Photo ${photos.length + 1}`
  let image
  try {
    image = await sharp(join(names.length ? folder : "public/art", name)).autoOrient()
      .resize({ width: 800, withoutEnlargement: true })
      .webp({ quality: 87 }).toBuffer({ resolveWithObject: true })
  } catch {
    console.warn("Skipping unreadable photo", name)
    continue
  }
  const id = createHash("sha256").update(name).digest("hex").slice(0, 16)
  const version = createHash("sha256").update(image.data).digest("hex").slice(0, 12)
  const file = `${id}-${version}.webp`
  await writeFile(join(output, file), image.data)
  photos.push({
    id, src: "/ivory-pocket/" + file, width: image.info.width, height: image.info.height,
    alt: description, caption: caption ?? description,
    focal: Array.isArray(focal) && focal.length === 2 && focal.every(Number.isFinite) ? focal : undefined,
  })
}
await writeFile(join(output, "album.json"), JSON.stringify(photos))
for (const file of await readdir(output)) {
  if (/^[a-f0-9]{16}-[a-f0-9]{12}\.webp$/.test(file) && !photos.some(p => p.src.endsWith(file))) {
    await unlink(join(output, file))
  }
}
