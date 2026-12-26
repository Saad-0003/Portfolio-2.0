import { readFile } from "node:fs/promises"
import { join } from "node:path"
import type { Photo } from "@/components/ivory-pocket/album"

export async function readAlbum(): Promise<readonly Photo[]> {
  const path = join(process.cwd(), "public/ivory-pocket/album.json")
  return JSON.parse(await readFile(path, "utf8"))
}
