import { describe, expect, it } from "vitest";
import { normalizeSiteUrl } from "./site-url";

describe("normalizeSiteUrl", () => {
  it.each([
    ["my-blog.vercel.app", "https://my-blog.vercel.app"],
    [" my-blog.vercel.app ", "https://my-blog.vercel.app"],
    ["https://my-blog.com", "https://my-blog.com"],
    ["http://localhost:3000", "http://localhost:3000"],
    ["", "http://localhost:3000"],
    [undefined, "http://localhost:3000"],
  ])("turns %j into %s", (value, expected) => {
    expect(normalizeSiteUrl(value)).toBe(expected);
  });
});
