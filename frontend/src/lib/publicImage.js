import fs from "node:fs";
import path from "node:path";

const EXTS = [".webp", ".png", ".jpg", ".jpeg"];

export function resolvePublicImage(srcOrBase) {
  if (!srcOrBase || typeof srcOrBase !== "string" || !srcOrBase.startsWith("/")) {
    return null;
  }

  const publicDir = path.join(process.cwd(), "public");
  const clean = srcOrBase.replace(/^\//, "");
  const exact = path.join(publicDir, clean);
  if (path.extname(clean) && fs.existsSync(exact)) {
    return srcOrBase;
  }

  const baseNoExt = clean.replace(/\.[^/.]+$/, "");
  for (const ext of EXTS) {
    const candidate = path.join(publicDir, `${baseNoExt}${ext}`);
    if (fs.existsSync(candidate)) {
      return `/${baseNoExt}${ext}`;
    }
  }

  return null;
}
