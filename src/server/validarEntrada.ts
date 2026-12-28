import { z } from "zod";

const linkSchema = z.string().refine(
  (url) => {
    try {
      const parsed = new URL(url);
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
      return false;
    }
  },
  { message: "URL inválida" }
);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export function validarEntrada(
  input: unknown,
):
  | {
      ok: true;
      links: string[];
      newsletterName: string;
      includeDateInTitle: boolean;
    }
  | { ok: false; error: string } {
  if (!isRecord(input)) {
    return { ok: false, error: "Nenhum link encontrado ou links insuficientes, verifique os links enviados" };
  }

  const data = input;

  if (!Array.isArray(data.links)) {
    return { ok: false, error: "Nenhum link encontrado ou links insuficientes, verifique os links enviados" };
  }

  const newsletterName =
    data.newsletterName === undefined ? "TL;DR" : data.newsletterName;
  const includeDateInTitle =
    data.includeDateInTitle === undefined ? false : data.includeDateInTitle;

  if (typeof newsletterName !== "string" || newsletterName.trim().length === 0) {
    return { ok: false, error: "Informe o nome da newsletter." };
  }

  if (typeof includeDateInTitle !== "boolean") {
    return { ok: false, error: "A opção de data do título é inválida." };
  }

  // Check count: 5 a 10 items
  if (data.links.length < 5 || data.links.length > 10) {
    return { ok: false, error: "Nenhum link encontrado ou links insuficientes, verifique os links enviados" };
  }

  // Validate each item is a valid http/https URL
  for (const url of data.links) {
    if (!url || typeof url !== "string") {
      return { ok: false, error: "Nenhum link encontrado ou links insuficientes, verifique os links enviados" };
    }
    const parseResult = linkSchema.safeParse(url);
    if (!parseResult.success) {
      return { ok: false, error: "Nenhum link encontrado ou links insuficientes, verifique os links enviados" };
    }
  }

  // Remove duplicates while preserving order (keep first occurrence)
  const seen = new Set<string>();
  const uniqueLinks: string[] = [];
  for (const link of data.links) {
    if (!seen.has(link)) {
      seen.add(link);
      uniqueLinks.push(link);
    }
  }

  if (uniqueLinks.length === 0) {
    return { ok: false, error: "Nenhum link encontrado ou links insuficientes, verifique os links enviados" };
  }

  return {
    ok: true,
    links: uniqueLinks,
    newsletterName: newsletterName.trim(),
    includeDateInTitle,
  };
}