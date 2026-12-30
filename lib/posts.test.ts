import { afterEach, describe, it, expect, vi } from "vitest";
import { mockContentDirectory } from "../test/mock-content";
import {
  extractSeriesInfo,
  filePathToSlug,
  getAllCategories,
  getAllPostSlugs,
  getAllPosts,
  getAllPostsMetadata,
  getAllSeries,
  getAllTags,
  getPostBySlug,
  getPostsByCategory,
  getPostsBySeries,
  getPostsByTag,
  getRelatedPosts,
  getSeriesNavigation,
} from "./posts";

vi.mock("./markdown", (importOriginal) => mockContentDirectory(importOriginal));

const slugs = (posts: { slug: string }[]) => posts.map((post) => post.slug);

describe("Post Utilities", () => {
  describe("extractSeriesInfo", () => {
    it("should return empty object for root files", () => {
      expect(extractSeriesInfo("post.md")).toEqual({});
      expect(extractSeriesInfo("hello-world.mdx")).toEqual({});
    });

    it("should extract series from directory name", () => {
      expect(extractSeriesInfo("react-course/01-intro.md")).toEqual({
        series: "React Course",
        seriesSlug: "react-course",
      });
    });

    it("should format series name correctly", () => {
      expect(extractSeriesInfo("01-web-development/post.md")).toEqual({
        series: "Web Development",
        seriesSlug: "01-web-development",
      });
    });
  });

  describe("filePathToSlug", () => {
    it("should remove .md extension", () => {
      expect(filePathToSlug("hello.md")).toBe("hello");
    });

    it("should remove .mdx extension", () => {
      expect(filePathToSlug("world.mdx")).toBe("world");
    });

    it("should handle nested paths", () => {
      expect(filePathToSlug("folder/post.md")).toBe("folder/post");
    });

    it("should return empty string for dotfile", () => {
      // Ideally it assumes valid input, but let's see.
      // The regex `/\.mdx?$/` just replaces the suffix.
      expect(filePathToSlug(".md")).toBe("");
    });
  });

  describe("reading posts", () => {
    afterEach(() => vi.unstubAllEnvs());

    it("finds every Markdown file, including nested ones, but not the README", () => {
      const all = getAllPostSlugs();
      expect(all).toContain("old");
      expect(all).toContain("new");
      expect(all).toContain("01-react-basics/a-first");
      expect(all).not.toContain("README");
    });

    it("renders Markdown to HTML and fills in the details", async () => {
      const post = await getPostBySlug("other");
      expect(post?.content).toContain('<h2 id="first">');
      expect(post?.mdxSource).toBe(false);
      expect(post?.readingTime).toBe(1);
      expect(post?.tableOfContents).toEqual([{ id: "first", text: "First", level: 2 }]);
      expect(post?.series).toBeUndefined();
    });

    it("keeps MDX as source and writes an excerpt when there is no description", async () => {
      const post = await getPostBySlug("new");
      expect(post?.mdxSource).toBe(true);
      expect(post?.content).toContain("<Badge>New</Badge>");
      expect(post?.excerpt).toContain("Text of the newer post.");
      expect((await getPostBySlug("old"))?.excerpt).toBe("Written first");
    });

    it("reads the series from the folder and accepts Windows separators", async () => {
      const post = await getPostBySlug("01-react-basics\\a-first");
      expect(post?.slug).toBe("01-react-basics/a-first");
      expect(post?.series).toBe("React Basics");
      expect(post?.seriesSlug).toBe("01-react-basics");
    });

    it("returns null for a post that does not exist", async () => {
      expect(await getPostBySlug("missing")).toBeNull();
    });

    it("hides drafts in production only", async () => {
      expect(await getPostBySlug("draft")).not.toBeNull();
      vi.stubEnv("NODE_ENV", "production");
      expect(await getPostBySlug("draft")).toBeNull();
      expect(slugs(await getAllPosts())).not.toContain("draft");
    });
  });

  describe("listing posts", () => {
    it("sorts newest first and leaves out posts without a date", async () => {
      expect(slugs(await getAllPosts())).toEqual([
        "draft",
        "new",
        "other",
        "01-react-basics/c-third",
        "01-react-basics/a-first",
        "01-react-basics/b-second",
        "old",
      ]);
    });

    it("leaves the content out of the metadata", async () => {
      const metadata = await getAllPostsMetadata();
      expect(metadata).toHaveLength(7);
      expect(metadata[0]).not.toHaveProperty("content");
    });

    it("filters by tag and category, including Arabic ones", async () => {
      expect(slugs(await getPostsByTag("react"))).toEqual(["new", "old"]);
      expect(slugs(await getPostsByTag("عربي"))).toEqual(["new"]);
      expect(slugs(await getPostsByCategory("عام"))).toEqual(["new"]);
      expect(await getPostsByTag("nothing")).toEqual([]);
    });

    it("lists each tag and category once, in order", async () => {
      expect(await getAllTags()).toEqual(["css", "draft-only", "react", "عربي"]);
      expect(await getAllCategories()).toEqual(["Guides", "عام"]);
    });

    it("ranks related posts by shared tags", async () => {
      expect(slugs(await getRelatedPosts("new"))).toEqual(["old", "other"]);
      expect(slugs(await getRelatedPosts("new", 1))).toEqual(["old"]);
      expect(await getRelatedPosts("undated")).toEqual([]);
    });
  });

  describe("series", () => {
    const inOrder = [
      "01-react-basics/a-first",
      "01-react-basics/b-second",
      "01-react-basics/c-third",
    ];

    it("follows seriesOrder and not the dates", async () => {
      expect(slugs(await getPostsBySeries("01-react-basics"))).toEqual(inOrder);
    });

    it("groups posts into series", async () => {
      const series = await getAllSeries();
      expect(series).toHaveLength(1);
      expect(series[0]).toMatchObject({ name: "React Basics", slug: "01-react-basics" });
      expect(slugs(series[0].posts)).toEqual(inOrder);
    });

    it("links to the previous and next parts", async () => {
      const middle = await getSeriesNavigation(inOrder[1]);
      expect(middle.prev?.slug).toBe(inOrder[0]);
      expect(middle.next?.slug).toBe(inOrder[2]);
      expect((await getSeriesNavigation(inOrder[0])).prev).toBeNull();
      expect((await getSeriesNavigation(inOrder[2])).next).toBeNull();
    });

    it("has no links for a post outside a series", async () => {
      expect(await getSeriesNavigation("old")).toEqual({ prev: null, next: null });
    });
  });
});
