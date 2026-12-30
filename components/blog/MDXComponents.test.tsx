import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import {
  Accordion,
  AccordionGroup,
  Animate,
  Audio,
  Badge,
  Button,
  Carousel,
  Checkbox,
  FancyQuote,
  Icon,
  Streak,
  TableWrapper,
  Video,
} from "./MDXComponents";

describe("MDX components", () => {
  it("opens and closes an accordion", () => {
    render(
      <AccordionGroup>
        <Accordion title="Question">Answer</Accordion>
      </AccordionGroup>
    );
    const header = screen.getByRole("button", { name: "Question" });
    expect(header).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(header);
    expect(header).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(header);
    expect(header).toHaveAttribute("aria-expanded", "false");
  });

  it("ticks and unticks a checkbox", () => {
    const { container } = render(<Checkbox label="Done" checked />);
    const box = container.querySelector(".premium-checkbox-box");
    expect(box).toHaveClass("checked");
    fireEvent.click(screen.getByText("Done"));
    expect(box).not.toHaveClass("checked");
  });

  it("renders a button as a link when it has an address", () => {
    const onClick = vi.fn();
    render(
      <>
        <Button href="/docs">Docs</Button>
        <Button onClick={onClick} variant="outline" size="lg">
          Run
        </Button>
      </>
    );
    expect(screen.getByRole("link", { name: "Docs" })).toHaveAttribute("href", "/docs");
    fireEvent.click(screen.getByRole("button", { name: "Run" }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("draws a known icon and skips an unknown one", () => {
    const { container, rerender } = render(<Icon name="Heart" size={32} />);
    expect(container.querySelector("svg")).toHaveAttribute("width", "32");
    rerender(<Icon name="NotAnIcon" />);
    expect(container.querySelector("svg")).toBeNull();
  });

  it("shows the optional parts of a quote only when they are given", () => {
    const { container, rerender } = render(<FancyQuote>Words</FancyQuote>);
    expect(container.querySelector("footer")).toBeNull();
    rerender(
      <FancyQuote header="Heading" footer="Author" icon="Star">
        Words
      </FancyQuote>
    );
    expect(screen.getByText("Heading")).toBeInTheDocument();
    expect(container.querySelector("footer svg")).not.toBeNull();
  });

  it("renders the static components", () => {
    const { container } = render(
      <>
        <Badge pill>New</Badge>
        <Streak title="Fast" description="Static pages" />
        <Audio src="/a.mp3" title="Recording" />
        <Video src="/v.mp4" poster="/p.jpg" title="Clip" />
        <Animate type="pulse">Moving</Animate>
        <TableWrapper>
          <tbody>
            <tr>
              <td>Cell</td>
            </tr>
          </tbody>
        </TableWrapper>
      </>
    );
    expect(screen.getByText("New")).toHaveClass("pill");
    expect(screen.getByText("Static pages")).toBeInTheDocument();
    expect(container.querySelector("audio source")).toHaveAttribute("src", "/a.mp3");
    expect(container.querySelector("video")).toHaveAttribute("poster", "/p.jpg");
    expect(screen.getByText("Moving")).toHaveClass("animate-pulse");
    expect(screen.getByRole("cell", { name: "Cell" })).toBeInTheDocument();
  });
});

describe("Carousel", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const items = ["One", "Two", "Three"].map((title) => ({ title, image: `/${title}.jpg` }));
  const active = (container: HTMLElement) =>
    container.querySelector(".premium-carousel-item.active img")?.getAttribute("alt");
  const finishTransition = () => act(() => vi.advanceTimersByTime(600));

  it("moves both ways and wraps around", () => {
    const { container } = render(<Carousel items={items} />);
    const [prev, next] = screen.getAllByRole("button");
    finishTransition();

    fireEvent.click(prev);
    expect(active(container)).toBe("Three");
    finishTransition();
    fireEvent.click(next);
    expect(active(container)).toBe("One");
  });

  it("ignores clicks while a slide is moving", () => {
    const { container } = render(<Carousel items={items} />);
    const next = screen.getAllByRole("button")[1];
    fireEvent.click(next);
    fireEvent.click(next);
    expect(active(container)).toBe("Two");
  });

  it("jumps to the slide of a dot", () => {
    const { container } = render(<Carousel items={items} />);
    fireEvent.click(container.querySelectorAll(".premium-carousel-dot")[2]);
    expect(active(container)).toBe("Three");
  });
});
