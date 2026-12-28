import { NextResponse } from "next/server";
import { validarEntrada } from "@/src/server/validarEntrada";
import { gerarNewsletter } from "@/src/server/gerarNewsletter";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Não foi possível processar a solicitação" },
      { status: 400 },
    );
  }

  const validation = validarEntrada(body);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const jinaKey = process.env.JINA_KEY || "";
  const geminiApiKey = process.env.GEMINI_API_KEY || "";
  const resultado = await gerarNewsletter(validation.links, jinaKey, {
    geminiApiKey,
    newsletterName: validation.newsletterName,
    includeDateInTitle: validation.includeDateInTitle,
  });

  if (!resultado.ok) {
    return NextResponse.json({ error: resultado.error }, { status: resultado.status });
  }

  return NextResponse.json({ newsletter: resultado.newsletter }, { status: 200 });
}
