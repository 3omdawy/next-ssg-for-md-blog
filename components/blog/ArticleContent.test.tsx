// @vitest-environment node
import { prerender } from "react-dom/static";
import { describe, it, expect } from "vitest";
import { ArticleContent } from "./ArticleContent";

async function renderToHtml(props: React.ComponentProps<typeof ArticleContent>) {
  const { prelude } = await prerender(<ArticleContent {...props} />);
  return new Response(prelude as ReadableStream).text();
}

describe("ArticleContent", () => {
  it("shows HTML from a Markdown post, left to right", async () => {
    const html = await renderToHtml({ content: "<p>Hello <strong>there</strong></p>" });
    expect(html).toContain("<p>Hello <strong>there</strong></p>");
    expect(html).toContain('dir="ltr"');
  });

  it("turns right to left for Arabic text or an Arabic language setting", async () => {
    expect(await renderToHtml({ content: "<p>مرحبا بكم في المدونة</p>" })).toContain('dir="rtl"');
    expect(await renderToHtml({ content: "<p>Hello</p>", language: "ar" })).toContain('dir="rtl"');
  });

  it("renders the custom components of an MDX post", async () => {
    const html = await renderToHtml({
      content: '## Title\n\n<Badge variant="success">New</Badge>\n\n```js\nconst a = 1;\n```',
      mdxSource: true,
    });
    expect(html).toContain('id="title"');
    expect(html).toContain("badge-success");
    expect(html).toContain("hljs");
  });

  it("passes JavaScript values to MDX components", async () => {
    const html = await renderToHtml({
      content: '<Carousel items={[{ image: "/a.jpg", title: "First slide" }]} />',
      mdxSource: true,
    });
    expect(html).toContain("First slide");
  });
});
