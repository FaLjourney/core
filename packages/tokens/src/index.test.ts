import { describe, expect, it } from "vitest";
import {
  DTCG_VERSION,
  flattenTokens,
  toCssVariables,
  toTailwindTheme,
  type DtcgGroup,
} from "./index";

const tokens: DtcgGroup = {
  color: {
    brandPrimary: { $value: "#0af", $type: "color" },
    neutral: { 900: { $value: "#111", $type: "color" } },
  },
  spacing: {
    md: { $value: { value: 16, unit: "px" }, $type: "dimension" },
  },
  opacity: {
    disabled: { $value: 0.5, $type: "number" },
  },
  font: {
    body: { $value: "Manrope", $type: "fontFamily" },
  },
};

describe("flattenTokens", () => {
  it("meratakan grup bersarang dengan nama kebab-case", () => {
    expect(DTCG_VERSION).toBe("2025.10");
    expect(flattenTokens(tokens)).toEqual([
      {
        path: ["color", "brandPrimary"],
        name: "color-brand-primary",
        value: "#0af",
        type: "color",
      },
      {
        path: ["color", "neutral", "900"],
        name: "color-neutral-900",
        value: "#111",
        type: "color",
      },
      {
        path: ["spacing", "md"],
        name: "spacing-md",
        value: { value: 16, unit: "px" },
        type: "dimension",
      },
      {
        path: ["opacity", "disabled"],
        name: "opacity-disabled",
        value: 0.5,
        type: "number",
      },
      {
        path: ["font", "body"],
        name: "font-body",
        value: "Manrope",
        type: "fontFamily",
      },
    ]);
  });

  it("menghormati prefix dan mewariskan $type grup dari JSON", () => {
    // Bentuk hasil JSON.parse: $type di grup, bukan di token.
    const fromJson = {
      color: { $type: "color", primary: { $value: "#fff" } },
    } as unknown as DtcgGroup;
    expect(flattenTokens(fromJson, ["brand"])).toEqual([
      {
        path: ["brand", "color", "primary"],
        name: "brand-color-primary",
        value: "#fff",
        type: "color",
      },
    ]);
  });
});

describe("toCssVariables", () => {
  it("menulis warna apa adanya, dimension jadi px, number apa adanya", () => {
    expect(toCssVariables(tokens)).toBe(
      ":root {\n" +
        "\t--color-brand-primary: #0af;\n" +
        "\t--color-neutral-900: #111;\n" +
        "\t--spacing-md: 16px;\n" +
        "\t--opacity-disabled: 0.5;\n" +
        "\t--font-body: Manrope;\n" +
        "}\n",
    );
  });

  it("memakai selector kustom", () => {
    expect(
      toCssVariables(
        { color: { a: { $value: "#000" } } },
        '[data-theme="dark"]',
      ),
    ).toContain('[data-theme="dark"] {');
  });
});

describe("toTailwindTheme", () => {
  it("memetakan color dan spacing/dimension, melewati grup lain", () => {
    const theme = toTailwindTheme({
      ...tokens,
      dimension: {
        gutter: { $value: { value: 1.5, unit: "rem" }, $type: "dimension" },
      },
    });
    expect(theme).toBe(
      "@theme {\n" +
        "\t--color-brand-primary: #0af;\n" +
        "\t--color-neutral-900: #111;\n" +
        "\t--spacing-md: 16px;\n" +
        "\t--spacing-gutter: 1.5rem;\n" +
        "}\n",
    );
  });
});
