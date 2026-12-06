// Task 0015: a line carries its language, and each inline part of the other language its own
// (style-guide.md C6, ADR-0009), in both directions; text is never read as HTML.
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Line } from "../../src/ui/Line.tsx";

describe("Line", () => {
  it('renders German with lang="de-CH" and a Turkish part inside it with lang="tr"', () => {
    const { container } = render(<Line text="Probe mit {tr:elma} gemischt" lang="de" />);
    const outer = container.firstElementChild as HTMLElement;
    expect(outer).toHaveAttribute("lang", "de-CH");
    expect(outer).toHaveTextContent("Probe mit elma gemischt");
    const parts = outer.querySelectorAll("[lang]");
    expect(parts).toHaveLength(1);
    expect(parts[0]).toHaveAttribute("lang", "tr");
    expect(parts[0]).toHaveTextContent(/^elma$/);
  });

  it('renders Turkish with lang="tr" and a German part inside it with lang="de-CH"', () => {
    const { container } = render(<Line text="{de:Apfel} kelimesi ve {de:Birne}" lang="tr" />);
    const outer = container.firstElementChild as HTMLElement;
    expect(outer).toHaveAttribute("lang", "tr");
    expect(outer).toHaveTextContent("Apfel kelimesi ve Birne");
    const parts = [...outer.querySelectorAll("[lang]")];
    expect(parts.map((p) => [p.getAttribute("lang"), p.textContent])).toEqual([
      ["de-CH", "Apfel"],
      ["de-CH", "Birne"],
    ]);
  });

  it("gives a line of one language no inner part", () => {
    const { container } = render(<Line text="Einstellungen" lang="de" />);
    expect(container.innerHTML).toBe('<span lang="de-CH">Einstellungen</span>');
  });

  it("shows markup in a text as text, never as HTML", () => {
    const { container } = render(<Line text={'<img src=x onerror="alert(1)"> {tr:<b>x</b>}'} lang="de" />);
    expect(container.querySelector("img, b")).toBeNull();
    expect(container.textContent).toBe('<img src=x onerror="alert(1)"> <b>x</b>');
  });
});
