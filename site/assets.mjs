import { copyFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
process.chdir(fileURLToPath(new URL("..", import.meta.url)));
await sharp("apps/web/app/brand/assets/garden.webp")
  .resize(1200, 630, { position: "attention" })
  .jpeg({ quality: 88 })
  .toFile("site/public/pendoya.jpg");
for (const name of ["inter", "plus-jakarta-sans"])
  copyFileSync(
    "apps/web/app/brand/assets/" + name + "-LICENSE.txt",
    "site/public/" + name + "-LICENSE.txt",
  );
