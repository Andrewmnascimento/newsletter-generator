import { describe, expect, it } from "vitest";
import { truncateAtParagraph } from "@/src/server/truncateAtParagraph";

const a = "a".repeat(20);
const texto = [a, a, a].join("\n\n");

describe('truncateAtParagraph', () => {
  it("limite 30: só o 1º", () => {
    expect(truncateAtParagraph(texto, 30)).toBe(a);
  });
  it("limite 42: cabem 2", () => {
    expect(truncateAtParagraph(texto, 42)).toBe([a, a].join("\n\n"));
  });
  it("limite 41: o 2º estoura por 1", () => {
    expect(truncateAtParagraph(texto, 41)).toBe(a);
  });
  it("limite 64: cabe tudo", () => {
    expect(truncateAtParagraph(texto, 64)).toBe(texto);
  });
  it("limite 0: não passa nada", () => {
    expect(truncateAtParagraph(texto, 0)).toBe("");
  });
})