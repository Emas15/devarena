import fs from "node:fs";
import path from "node:path";

const dir = path.resolve("src/lib/roadmaps/seed");
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".ts") && x !== "index.ts")) {
  const p = path.join(dir, f);
  let s = fs.readFileSync(p, "utf8");
  const next = s.replace(
    /\n[ \t]+\n(\s+\{\r?\n\s+title: [^\n]+\r?\n\s+url: [^\n]+\r?\n\s+platform: [^\n]+\r?\n\s+difficulty: [^\n]+\r?\n\s+is_free: false)/g,
    "\n$1",
  );
  if (next !== s) {
    fs.writeFileSync(p, next);
    console.log("cleaned", f);
  } else {
    console.log("ok", f);
  }
}
