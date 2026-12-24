#!/usr/bin/env bun
// Type-checks every ```tsx block of both READMEs against the library source.
import { $ } from "bun";
import { mkdirSync, rmSync, writeFileSync } from "fs";
import { join } from "path";

const ROOT = join(import.meta.dir, "..");
const EXAMPLE = join(ROOT, "example");
const OUT = join(EXAMPLE, "readme-check");

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT);

try {
  for (const [name, path] of [
    ["root", "README.md"],
    ["package", "packages/react-native-calendar-ui/README.md"],
  ]) {
    const text = await Bun.file(join(ROOT, path)).text();
    const blocks = [...text.matchAll(/^```tsx\n([\s\S]*?)^```$/gm)];
    if (blocks.length === 0) throw new Error(`No tsx examples in ${path}`);
    blocks.forEach(([, code], index) =>
      writeFileSync(join(OUT, `${name}-${index + 1}.tsx`), code)
    );
    console.log(`${path}: ${blocks.length} examples`);
  }
  await $`bunx tsc --noEmit`.cwd(EXAMPLE);
} finally {
  rmSync(OUT, { recursive: true, force: true });
}
