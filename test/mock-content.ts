import path from "path";

/** Point the post reader at test/fixtures/blog in place of content/blog. */
export async function mockContentDirectory(importOriginal: () => Promise<unknown>) {
  const original = (await importOriginal()) as typeof import("../lib/markdown");
  return { ...original, contentDirectory: path.resolve(__dirname, "fixtures/blog") };
}
