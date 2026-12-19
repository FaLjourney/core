/**
 * Token desain format DTCG (Design Tokens Community Group), versi 2025.10.
 * Hanya bagian minimum yang dipakai produk-produk core: token `$value`,
 * grup bersarang, lalu ekspor ke CSS variables dan tema Tailwind v4.
 */

export const DTCG_VERSION = "2025.10" as const;

export interface DtcgToken {
  $value: unknown;
  $type?: string;
  $description?: string;
}

export interface DtcgGroup {
  [key: string]: DtcgToken | DtcgGroup;
}

export interface FlatToken {
  /** Jalur grup + nama token, mis. ['color', 'brand', 'primary']. */
  path: string[];
  /** path dalam kebab-case, mis. 'color-brand-primary'. */
  name: string;
  value: unknown;
  /** $type token, atau $type grup induk terdekat bila token tidak punya. */
  type?: string;
}

function isToken(node: DtcgToken | DtcgGroup): node is DtcgToken {
  return "$value" in node;
}

function kebab(segment: string): string {
  return segment
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
}

/**
 * Ratakan grup bersarang jadi daftar token. Kunci berawalan `$`
 * (metadata grup seperti $type/$description) tidak dianggap token,
 * tapi $type grup diwariskan ke token di dalamnya sesuai DTCG.
 */
export function flattenTokens(
  group: DtcgGroup,
  prefix: string[] = [],
): FlatToken[] {
  const out: FlatToken[] = [];
  const walk = (
    node: DtcgGroup,
    path: string[],
    inheritedType?: string,
  ): void => {
    const groupType =
      typeof node.$type === "string" ? node.$type : inheritedType;
    for (const [key, child] of Object.entries(node)) {
      if (key.startsWith("$")) continue;
      const childPath = [...path, key];
      if (isToken(child)) {
        out.push({
          path: childPath,
          name: childPath.map(kebab).join("-"),
          value: child.$value,
          type: child.$type ?? groupType,
        });
      } else {
        walk(child, childPath, groupType);
      }
    }
  };
  walk(group, prefix);
  return out;
}

/**
 * Nilai token jadi nilai CSS, atau undefined bila tidak bisa ditulis
 * sebagai satu nilai CSS sederhana (mis. shadow/gradient komposit).
 * String (termasuk warna) apa adanya, dimension {value, unit} jadi
 * "16px", number/boolean apa adanya, array digabung ", ",
 * objek warna DTCG memakai `hex`-nya bila ada.
 */
function cssValue(value: unknown): string | undefined {
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean")
    return String(value);
  if (Array.isArray(value)) {
    const parts = value.map(cssValue);
    return parts.every((part) => part !== undefined)
      ? parts.join(", ")
      : undefined;
  }
  if (value !== null && typeof value === "object") {
    const record = value as Record<string, unknown>;
    if (typeof record.value === "number" && typeof record.unit === "string") {
      return `${record.value}${record.unit}`;
    }
    if (typeof record.hex === "string") return record.hex;
  }
  return undefined;
}

function declarations(lines: string[], selector: string): string {
  return lines.length
    ? `${selector} {\n${lines.join("\n")}\n}\n`
    : `${selector} {\n}\n`;
}

/** Semua token jadi CSS variables: `--color-brand-primary: #...;` */
export function toCssVariables(group: DtcgGroup, selector = ":root"): string {
  const lines: string[] = [];
  for (const token of flattenTokens(group)) {
    const value = cssValue(token.value);
    if (value !== undefined) lines.push(`\t--${token.name}: ${value};`);
  }
  return declarations(lines, selector);
}

/**
 * Tema Tailwind v4 (`@theme`). Pemetaan sengaja sederhana, hanya grup
 * tingkat atas yang dikenal namespace Tailwind:
 *   color.*             -> --color-*    (color.brand.primary -> --color-brand-primary)
 *   spacing.*, dimension.* -> --spacing-*
 * Grup lain (font, radius, shadow, ...) dilewati; pakai toCssVariables
 * untuk semuanya. Token tepat di grupnya (mis. `color` sendiri) dilewati
 * karena tidak punya nama di namespace-nya.
 */
export function toTailwindTheme(group: DtcgGroup): string {
  const namespace: Record<string, string> = {
    color: "color",
    spacing: "spacing",
    dimension: "spacing",
  };
  const lines: string[] = [];
  for (const token of flattenTokens(group)) {
    const [head, ...rest] = token.path;
    const ns = head === undefined ? undefined : namespace[head];
    if (!ns || rest.length === 0) continue;
    const value = cssValue(token.value);
    if (value !== undefined)
      lines.push(`\t--${ns}-${rest.map(kebab).join("-")}: ${value};`);
  }
  return declarations(lines, "@theme");
}
