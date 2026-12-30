import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, it, expect, vi } from "vitest";
import { Header } from "./Header";
import { ThemeScript } from "./ThemeScript";
import { ThemeToggle } from "./ThemeToggle";

const root = document.documentElement;

function setSystemTheme(theme: "light" | "dark") {
  vi.stubGlobal("matchMedia", () => ({ matches: theme === "dark" }));
}

beforeEach(() => {
  localStorage.clear();
  root.classList.remove("dark");
  setSystemTheme("light");
});

describe("Header", () => {
  it("links to the main pages", () => {
    render(<Header />);
    for (const name of ["Blog", "Series", "About"]) {
      expect(screen.getByRole("link", { name })).toHaveAttribute("href", `/${name.toLowerCase()}`);
    }
  });
});

describe("ThemeToggle", () => {
  it("switches the theme and remembers it", () => {
    render(<ThemeToggle />);
    fireEvent.click(screen.getByRole("button", { name: "Switch to dark mode" }));
    expect(root).toHaveClass("dark");
    expect(localStorage.getItem("theme")).toBe("dark");
    fireEvent.click(screen.getByRole("button", { name: "Switch to light mode" }));
    expect(root).not.toHaveClass("dark");
  });

  it("starts from the system setting, unless a theme was saved", () => {
    setSystemTheme("dark");
    const { unmount } = render(<ThemeToggle />);
    expect(root).toHaveClass("dark");
    unmount();
    localStorage.setItem("theme", "light");
    render(<ThemeToggle />);
    expect(root).not.toHaveClass("dark");
  });
});

describe("ThemeScript", () => {
  const runScript = () => {
    const { container } = render(<ThemeScript />);
    new Function(container.querySelector("script")!.innerHTML)();
  };

  it("applies the saved theme before the page is drawn", () => {
    localStorage.setItem("theme", "dark");
    runScript();
    expect(root).toHaveClass("dark");
  });

  it("follows the system setting when nothing is saved", () => {
    runScript();
    expect(root).not.toHaveClass("dark");
    setSystemTheme("dark");
    runScript();
    expect(root).toHaveClass("dark");
  });
});
