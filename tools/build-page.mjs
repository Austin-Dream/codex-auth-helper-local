// 由 source/page.template.html + source/bookmarklet.js 生成 开始使用.html
// 用法：node tools/build-page.mjs
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const templatePath = join(root, "source", "page.template.html");
const scriptPath = join(root, "source", "bookmarklet.js");
const outputPath = join(root, "开始使用.html");
const marker = "/*__BOOKMARKLET_SOURCE__*/";

const template = await readFile(templatePath, "utf8");
const script = (await readFile(scriptPath, "utf8")).trim();

if (!template.includes(marker)) {
  throw new Error("页面模板中找不到书签脚本占位符：" + marker);
}
if (script.includes("</script")) {
  throw new Error("书签脚本中出现 </script，无法安全嵌入页面");
}
if (script.includes(marker)) {
  throw new Error("书签脚本中出现占位符，无法安全生成页面");
}

const output = template.replace(marker, script);
if (output.includes(marker)) {
  throw new Error("生成后仍有占位符残留");
}

await writeFile(outputPath, output, "utf8");
console.log("已生成：" + outputPath);
console.log("书签脚本大小：" + Buffer.byteLength(script, "utf8") + " 字节");
