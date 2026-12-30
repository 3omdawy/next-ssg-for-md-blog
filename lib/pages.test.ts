import { describe, it, expect } from "vitest";
import { getAllPageSlugs, getPageBySlug } from "./pages";

describe("Static pages", () => {
  it("lists and renders the About page", async () => {
    expect(getAllPageSlugs()).toContain("about");
    const page = await getPageBySlug("about");
    expect(page?.frontmatter.title).toBeTruthy();
    expect(page?.content).toContain("<h2");
  });

  it("returns null for a page that does not exist", async () => {
    expect(await getPageBySlug("missing")).toBeNull();
  });
});
