import { describe, it, expect } from "vitest";
import {
  calculateReadingTime,
  extractTableOfContents,
  generateExcerpt,
  isArabicText,
  markdownToHtml,
  parseMarkdown,
} from "./markdown";

describe("Markdown Utilities", () => {
  describe("calculateReadingTime", () => {
    it("should calculate reading time correctly", () => {
      const text = "word ".repeat(200); // 200 words
      expect(calculateReadingTime(text)).toBe(1);

      const text2 = "word ".repeat(400); // 400 words
      expect(calculateReadingTime(text2)).toBe(2);
    });

    it("should return 1 minute for short text", () => {
      expect(calculateReadingTime("Short text")).toBe(1);
    });
  });

  describe("generateExcerpt", () => {
    it("should generate excerpt of specified length", () => {
      const text =
        "This is a long text that should be truncated because it exceeds the specified length limit for the excerpt.";
      const excerpt = generateExcerpt(text, 10);
      expect(excerpt.length).toBeLessThanOrEqual(13); // 10 chars + "..."
      expect(excerpt).toBe("This is a...");
    });

    it("should strip markdown syntax", () => {
      const markdown = "# Header\n\n**Bold** text and *italic* text.";
      expect(generateExcerpt(markdown)).toBe("Header Bold text and italic text.");
    });
  });

  describe("isArabicText", () => {
    it("should detect Arabic text", () => {
      expect(isArabicText("مرحبا بكم في مدونتي")).toBe(true);
    });

    it("should detect English text as not Arabic", () => {
      expect(isArabicText("Welcome to my blog")).toBe(false);
    });

    it("should handle mixed text", () => {
      // Majority Arabic
      expect(isArabicText("مرحبا Hello")).toBe(true);
      // Majority English (Ensure Arabic is < 30%)
      // "Hello World This is English" (23 chars) + "مرحبا" (5 chars) = 5/28 = 0.17
      expect(isArabicText("Hello World This is English مرحبا")).toBe(false);
    });
  });

  describe("parseMarkdown", () => {
    it("separates the frontmatter from the content", () => {
      const { frontmatter, content } = parseMarkdown('---\ntitle: "Hello"\n---\n\nBody');
      expect(frontmatter.title).toBe("Hello");
      expect(content.trim()).toBe("Body");
    });
  });

  describe("markdownToHtml", () => {
    it("renders tables, highlighted code and raw HTML", async () => {
      const html = await markdownToHtml(
        '| A |\n| - |\n| 1 |\n\n```js\nconst a = 1;\n```\n\n<div class="note">Hi</div>'
      );
      expect(html).toContain("<td>1</td>");
      expect(html).toContain("hljs");
      expect(html).toContain('<div class="note">Hi</div>');
    });
  });

  describe("extractTableOfContents", () => {
    it("numbers repeated headings and keeps Arabic letters", () => {
      expect(extractTableOfContents("## Setup\n\n### Setup\n\n## مرحبا بك")).toEqual([
        { id: "setup", text: "Setup", level: 2 },
        { id: "setup-1", text: "Setup", level: 3 },
        { id: "مرحبا-بك", text: "مرحبا بك", level: 2 },
      ]);
    });

    it("ignores comments inside code blocks", () => {
      const markdown = "## Install\n\n```bash\n# Get the packages\nnpm ci\n```\n\n## Run";
      expect(extractTableOfContents(markdown).map((item) => item.text)).toEqual(["Install", "Run"]);
    });

    it("links to the same ids as the rendered headings", async () => {
      const markdown = "## Getting started\n\n## Getting started\n\n## البداية";
      const html = await markdownToHtml(markdown);
      for (const { id } of extractTableOfContents(markdown)) {
        expect(html).toContain(`id="${id}"`);
      }
    });
  });
});
