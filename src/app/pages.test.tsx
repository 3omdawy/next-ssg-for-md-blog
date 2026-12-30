import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, it, expect, vi } from "vitest";
import { mockContentDirectory } from "../../test/mock-content";
import config from "@/config";
import Home from "./page";
import BlogIndexPage from "./blog/page";
import * as postPage from "./blog/[...slug]/page";
import * as categoryPage from "./categories/[category]/page";
import * as tagPage from "./tags/[tag]/page";
import * as seriesPage from "./series/[slug]/page";
import SeriesPage from "./series/page";
import * as staticPage from "./[slug]/page";
import ErrorPage from "./error";
import RootLayout from "./layout";

vi.mock("@/lib/markdown", (importOriginal) => mockContentDirectory(importOriginal));
vi.mock("next/font/google", () => ({
  Cairo: () => ({ variable: "cairo" }),
  Montserrat: () => ({ variable: "montserrat" }),
}));
// An async server component, tested on its own in ArticleContent.test.tsx
vi.mock("@/components/blog/ArticleContent", () => ({
  default: ({ content }: { content: string }) => <div data-testid="content">{content}</div>,
}));

const params = <T,>(value: T) => ({ params: Promise.resolve(value) });
const headings = (level: number) =>
  screen.queryAllByRole("heading", { level }).map((heading) => heading.textContent);

afterEach(() => {
  vi.unstubAllEnvs();
  vi.stubGlobal("IntersectionObserver", MockObserver);
});

class MockObserver {
  observe() {}
  unobserve() {}
}
vi.stubGlobal("IntersectionObserver", MockObserver);

describe("Home and blog index", () => {
  it("shows the five latest posts on the home page", async () => {
    render(await Home());
    expect(headings(3)).toEqual([
      "Draft post",
      "Newer post",
      "One shared tag",
      "Third part",
      "First part",
    ]);
  });

  it("lists every dated post on the blog page", async () => {
    render(await BlogIndexPage());
    expect(headings(3)).toHaveLength(7);
    expect(screen.getByLabelText("Search posts")).toBeInTheDocument();
  });
});

describe("Post page", () => {
  it("builds one page for each post, or only the requested one", async () => {
    expect(await postPage.generateStaticParams()).toContainEqual({
      slug: ["01-react-basics", "a-first"],
    });
    vi.stubEnv("ONLY_BUILD_SLUG", "folder/post");
    vi.spyOn(console, "log").mockImplementation(() => {});
    expect(await postPage.generateStaticParams()).toEqual([{ slug: ["folder", "post"] }]);
  });

  it("shows the post with its series, tags and table of contents", async () => {
    render(await postPage.default(params({ slug: ["01-react-basics", "b-second"] })));
    expect(headings(1)).toEqual(["Second part"]);
    expect(screen.getByText(/Part of:/)).toHaveAttribute("href", "/series/01-react-basics");
    expect(screen.getByText("First part")).toBeInTheDocument();
    expect(screen.getByText("Third part")).toBeInTheDocument();
  });

  it("shows tags and headings of a standalone post", async () => {
    render(await postPage.default(params({ slug: ["other"] })));
    expect(screen.getByRole("link", { name: "#css" })).toHaveAttribute("href", "/tags/css");
    expect(screen.getByRole("link", { name: "First" })).toHaveAttribute("href", "#first");
  });

  it("sets the page title, and handles a missing post", async () => {
    expect(await postPage.generateMetadata(params({ slug: ["old"] }))).toEqual({
      title: `Older post | ${config.site.name}`,
      description: "Written first",
    });
    const missing = params({ slug: ["missing"] });
    expect(await postPage.generateMetadata(missing)).toEqual({ title: "Post Not Found" });
    await expect(postPage.default(missing)).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
  });
});

describe("Tag and category pages", () => {
  it("lists the posts of an Arabic tag from its encoded address", async () => {
    const encoded = params({ tag: encodeURIComponent("عربي") });
    render(await tagPage.default(encoded));
    expect(headings(3)).toEqual(["Newer post"]);
    expect((await tagPage.generateMetadata(encoded)).title).toContain('"عربي"');
    expect(await tagPage.generateStaticParams()).toContainEqual({ tag: "css" });
  });

  it("lists the posts of an Arabic category", async () => {
    const encoded = params({ category: encodeURIComponent("عام") });
    render(await categoryPage.default(encoded));
    expect(headings(3)).toEqual(["Newer post"]);
    expect((await categoryPage.generateMetadata(encoded)).title).toContain("عام");
    expect(await categoryPage.generateStaticParams()).toContainEqual({ category: "Guides" });
  });
});

describe("Series pages", () => {
  it("lists the series and its first parts", async () => {
    render(await SeriesPage());
    expect(headings(2)).toEqual(["React Basics"]);
    expect(screen.getByText("First part")).toBeInTheDocument();
  });

  it("shows the parts in order with their reading time", async () => {
    render(await seriesPage.default(params({ slug: "01-react-basics" })));
    expect(headings(2)).toEqual(["First part", "Second part", "Third part"]);
    expect(screen.getAllByText("1 min read")).toHaveLength(3);
    expect(await seriesPage.generateStaticParams()).toEqual([{ slug: "01-react-basics" }]);
  });

  it("handles a missing series", async () => {
    const missing = params({ slug: "missing" });
    expect(await seriesPage.generateMetadata(missing)).toEqual({ title: "Series Not Found" });
    await expect(seriesPage.default(missing)).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
  });
});

describe("Static page, error page and layout", () => {
  it("shows the About page", async () => {
    const about = params({ slug: "about" });
    render(await staticPage.default(about));
    expect(headings(1)).toEqual(["About Me"]);
    expect((await staticPage.generateMetadata(about)).title).toContain("About Me");
    expect(await staticPage.generateStaticParams()).toContainEqual({ slug: "about" });
  });

  it("handles a missing static page", async () => {
    const missing = params({ slug: "missing" });
    expect(await staticPage.generateMetadata(missing)).toEqual({ title: "Page Not Found" });
    await expect(staticPage.default(missing)).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
  });

  it("offers a retry after an error", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const reset = vi.fn();
    render(<ErrorPage error={new Error("Broken")} reset={reset} />);
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(reset).toHaveBeenCalledOnce();
  });

  it("wraps every page in the header and footer", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    render(<RootLayout>Page body</RootLayout>, { container: document });
    expect(document.documentElement).toHaveAttribute("lang", "en");
    expect(screen.getByRole("main")).toHaveTextContent("Page body");
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });
});
