import { GoogleGenAI } from "@google/genai";
import { buscarUrl } from "./buscarUrl";
import { truncateAtParagraph } from "./truncateAtParagraph";
import { validator } from "./validator";

export type GeracaoResultado =
  | { ok: true; newsletter: NewsletterGerada }
  | { ok: false; status: 422 | 502; error: string };

export type NewsletterGerada = {
  titulo: string;
  corpo: {
    subtitulo: string;
    secoes: Array<{
      tituloSecao: string;
      resumos: Array<{
        tituloResumo: { tituloLink: string; url: string };
        corpo: string;
      }>;
    }>;
    idFontesInacessiveis: string[];
  };
  fontesInacessiveis: string[];
};

export type GerarNewsletterOpcoes = {
  gerarComGemini?: (prompt: string) => Promise<string>;
  geminiApiKey?: string;
  newsletterName?: string;
  includeDateInTitle?: boolean;
};

export async function gerarNewsletter(
  links: string[],
  jinaKey: string,
  opcoes?: GerarNewsletterOpcoes,
): Promise<GeracaoResultado> {
  const linksNumerados = links.map((url, index) => ({
    id: index + 1,
    url,
  }));

  type ResultadoBusca =
    | { ok: true; text: string }
    | { ok: false; reason: string };

  const fetchResults = await Promise.all(
    linksNumerados.map(async ({ id, url }): Promise<{
      id: number;
      url: string;
      resultado: ResultadoBusca;
    }> => {
      try {
        const resultado = await buscarUrl(jinaKey, url);
        return { id, url, resultado };
      } catch {
        return {
          id,
          url,
          resultado: { ok: false, reason: "Erro ao buscar artigo" },
        };
      }
    }),
  );

  const artigosLegiveis: Array<{ id: number; url: string; texto: string }> = [];
  for (const resultado of fetchResults) {
    if (resultado.resultado.ok && resultado.resultado.text.length >= 750) {
      artigosLegiveis.push({
        id: resultado.id,
        url: resultado.url,
        texto: resultado.resultado.text,
      });
    }
  }

  if (artigosLegiveis.length === 0) {
    return { ok: false, status: 422, error: "Nenhum link pôde ser lido" };
  }

  const maxChars = Math.floor(18000 / artigosLegiveis.length);
  const artigosParaPrompt = artigosLegiveis.map((artigo) => ({
    id: artigo.id,
    url: artigo.url,
    texto: truncateAtParagraph(artigo.texto, maxChars),
  }));

  const prompt =
    "Você é um editor de newsletter. Crie uma newsletter em português com os artigos legíveis abaixo.\n" +
    "Retorne estritamente um JSON válido, sem markdown ou texto adicional, exatamente no formato correspondente a este schema:\n" +
    "{\n" +
    '  \"subtitulo\": string,\n' +
    '  \"secoes\": [{ \"tituloSecao\": string, \"resumos\": [{ \"tituloResumo\": { \"tituloLink\": string, \"idSrc\": number }, \"corpo\": string }] }],\n' +
    '  \"idFontesInacessiveis\": number[]\n' +
    "}\n" +
    "Use todos os IDs enviados exatamente uma vez: coloque cada ID em idSrc ou em idFontesInacessiveis.\n" +
    "Não invente fatos nem IDs. Para cada resumo, escreva de 4 a 5 frases, colocando o fato principal primeiro.\n" +
    "Marque em idFontesInacessiveis os artigos paywall ou inutilizáveis.\n\n" +
    "Artigos legíveis:\n" +
    artigosParaPrompt
      .map((artigo) => `${artigo.id}. URL: ${artigo.url}\nConteúdo:\n${artigo.texto}`)
      .join("\n\n");

  const sentIds = artigosLegiveis.map((artigo) => artigo.id);
  let rawText: string;

  try {
    if (opcoes?.gerarComGemini) {
      rawText = await opcoes.gerarComGemini(prompt);
    } else {
      const geminiApiKey = opcoes?.geminiApiKey || process.env.GEMINI_API_KEY;
      if (!geminiApiKey) {
        throw new Error("GEMINI_API_KEY não configurada");
      }

      const ai = new GoogleGenAI({ apiKey: geminiApiKey });
      const resposta = await ai.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });
      const textoResposta = resposta.text;
      if (!textoResposta) {
        throw new Error("Resposta vazia do Gemini");
      }
      rawText = textoResposta;
    }
  } catch {
    return {
      ok: false,
      status: 502,
      error: "Não foi possível se conectar ao Gemini, tente novamente mais tarde",
    };
  }

  const validacao = validator(rawText, sentIds);
  if (!validacao.ok) {
    return {
      ok: false,
      status: 502,
      error: "Não foi possível processar a resposta da LLM, tente novamente",
    };
  }

  const idParaUrl = new Map<number, string>();
  for (const artigo of artigosLegiveis) {
    idParaUrl.set(artigo.id, artigo.url);
  }

  const secoes = validacao.output.secoes
    .filter((secao) => secao.resumos.length > 0)
    .map((secao) => ({
      tituloSecao: secao.tituloSecao,
      resumos: secao.resumos.map((resumo) => ({
        tituloResumo: {
          tituloLink: resumo.tituloResumo.tituloLink,
          url: idParaUrl.get(resumo.tituloResumo.idSrc) ?? "",
        },
        corpo: resumo.corpo,
      })),
    }));

  const fontesInacessiveis = validacao.output.idFontesInacessiveis
    .map((id) => idParaUrl.get(id))
    .filter((url): url is string => url !== undefined);

  const newsletter: NewsletterGerada = {
    titulo: [
      opcoes?.newsletterName ?? "TL;DR",
      ...(opcoes?.includeDateInTitle
        ? [new Date().toISOString().slice(0, 10)]
        : []),
    ].join(" "),
    corpo: {
      subtitulo: validacao.output.subtitulo,
      secoes,
      idFontesInacessiveis: fontesInacessiveis,
    },
    fontesInacessiveis,
  };

  return { ok: true, newsletter };
}
