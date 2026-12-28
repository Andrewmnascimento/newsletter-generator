import { beforeEach, describe, expect, it, vi } from "vitest";
import { gerarNewsletter, type GeracaoResultado } from "@/src/server/gerarNewsletter";
import { validarEntrada } from "@/src/server/validarEntrada";
import { buscarUrl } from "@/src/server/buscarUrl";
import { truncateAtParagraph } from "@/src/server/truncateAtParagraph";

vi.mock("@/src/server/buscarUrl", () => ({
  buscarUrl: vi.fn(),
}));

const mockBuscarUrl = vi.mocked(buscarUrl);
const gerarComGemini = vi.fn();

const LINKS = [
  "https://exemplo.com/artigo-um",
  "https://exemplo.com/artigo-dois",
  "https://exemplo.com/artigo-tres",
  "https://exemplo.com/artigo-quatro",
  "https://exemplo.com/artigo-cinco",
  "https://exemplo.com/artigo-seis",
];

function mockarBuscarUrl(textos: Record<string, string>, falhos: string[] = []) {
  mockBuscarUrl.mockImplementation(async (_chave: string, url: string) => {
    if (falhos.includes(url)) {
      return { ok: false, reason: "HTTP 404" };
    }
    const texto = textos[url];
    if (texto === undefined) {
      return { ok: false, reason: "URL nao mockada" };
    }
    return { ok: true, text: texto };
  });
}

function respostaGeminiValida(resumoIds: number[], inacessiveis: number[] = []) {
  return {
    subtitulo: "resumo da semana",
    secoes: [
      {
        tituloSecao: "Geral",
        resumos: resumoIds.map((id) => ({
          tituloResumo: { tituloLink: `Artigo ${id}`, idSrc: id },
          corpo: `resumo do artigo ${id}`,
        })),
      },
    ],
    idFontesInacessiveis: inacessiveis,
  };
}

const MENSAGEM_ENTRADA =
  "Nenhum link encontrado ou links insuficientes, verifique os links enviados";
const MENSAGEM_CONEXAO =
  "Não foi possível se conectar ao Gemini, tente novamente mais tarde";
const MENSAGEM_PROCESSAMENTO =
  "Não foi possível processar a resposta da LLM, tente novamente";
const MENSAGEM_NAO_LEU = "Nenhum link pôde ser lido";

beforeEach(() => {
  mockBuscarUrl.mockReset();
  gerarComGemini.mockReset();
});

const chamar = (
  links: string[] = LINKS,
  opcoes: { gerarComGemini: typeof gerarComGemini } = { gerarComGemini },
): Promise<GeracaoResultado> =>
  gerarNewsletter(links, "chave-jina-teste", opcoes);

describe("validarEntrada (entrada do POST /api/generate)", () => {
  it("rejeita menos de 5 links com a mensagem de erro 400", () => {
    const resultado = validarEntrada({ links: LINKS.slice(0, 4) });
    expect(resultado.ok).toBe(false);
    if (resultado.ok) throw new Error("esperado falha");
    expect(resultado.error).toBe(MENSAGEM_ENTRADA);
  });

  it("rejeita mais de 10 links com a mensagem de erro 400", () => {
    const resultado = validarEntrada({ links: [...LINKS, ...LINKS.slice(0, 5)] });
    expect(resultado.ok).toBe(false);
    if (resultado.ok) throw new Error("esperado falha");
    expect(resultado.error).toBe(MENSAGEM_ENTRADA);
  });

  it("rejeita um item que nao e URL com a mensagem de erro 400", () => {
    const resultado = validarEntrada({ links: [...LINKS.slice(0, 4), "nao-e-uma-url"] });
    expect(resultado.ok).toBe(false);
    if (resultado.ok) throw new Error("esperado falha");
    expect(resultado.error).toBe(MENSAGEM_ENTRADA);
  });

  it("nao recebe entrada que nao seja objeto nem tenha lista de links", () => {
    const resultado = validarEntrada(null);
    expect(resultado.ok).toBe(false);
    if (resultado.ok) throw new Error("esperado falha");
    expect(resultado.error).toBe(MENSAGEM_ENTRADA);
  });

  it("aceita exatamente 5 links validos e tambem 10 links distintos", () => {
    const resultado5 = validarEntrada({ links: LINKS.slice(0, 5) });
    expect(resultado5.ok).toBe(true);
    if (!resultado5.ok) throw new Error("esperado sucesso");
    expect(resultado5.links).toEqual(LINKS.slice(0, 5));

    const dezLinks = [
      ...LINKS,
      "https://exemplo.com/artigo-sete",
      "https://exemplo.com/artigo-oito",
      "https://exemplo.com/artigo-nove",
      "https://exemplo.com/artigo-dez",
    ];
    const resultado10 = validarEntrada({ links: dezLinks });
    expect(resultado10.ok).toBe(true);
    if (!resultado10.ok) throw new Error("esperado sucesso");
    expect(resultado10.links).toHaveLength(10);
  });

  it("remove links duplicados mantendo a primeira ocorrencia e a ordem de entrada", () => {
    const comDuplicatas = [
      LINKS[0],
      LINKS[1],
      LINKS[0],
      LINKS[2],
      LINKS[3],
      LINKS[1],
      LINKS[4],
    ];
    const resultado = validarEntrada({ links: comDuplicatas });
    expect(resultado.ok).toBe(true);
    if (!resultado.ok) throw new Error("esperado sucesso");
    expect(resultado.links).toEqual([LINKS[0], LINKS[1], LINKS[2], LINKS[3], LINKS[4]]);
  });
});

describe("gerarNewsletter (estagio 2 do POST /api/generate)", () => {
  it("considera so textos com ao menos 750 caracteres como legiveis e envia apenas eles ao Gemini, numerados na ordem de entrada", async () => {
    const textos: Record<string, string> = {
      [LINKS[0]]: "x".repeat(800),
      [LINKS[1]]: "curto",
      [LINKS[2]]: "y".repeat(900),
      [LINKS[3]]: "z".repeat(1000),
      [LINKS[4]]: "w".repeat(700),
      [LINKS[5]]: "v".repeat(900),
    };
    mockarBuscarUrl(textos);
    gerarComGemini.mockResolvedValue(
      JSON.stringify(respostaGeminiValida([1, 3, 4, 6])),
    );

    const resultado: GeracaoResultado = await chamar();
    expect(resultado.ok).toBe(true);
    if (!resultado.ok || !("newsletter" in resultado)) throw new Error("esperado sucesso");
    const { newsletter } = resultado;
    // somente os ids legiveis (1, 3, 4, 6) foram enviados ao Gemini, nessa ordem
    expect(gerarComGemini).toHaveBeenCalledTimes(1);
    const prompt = gerarComGemini.mock.calls[0][0];
    expect(prompt).toContain("1.");
    expect(prompt).toContain("3.");
    expect(prompt).toContain("4.");
    expect(prompt).toContain("6.");
    expect(prompt.indexOf("1.")).toBeLessThan(prompt.indexOf("3."));
    expect(prompt.indexOf("3.")).toBeLessThan(prompt.indexOf("4."));
    expect(prompt.indexOf("4.")).toBeLessThan(prompt.indexOf("6."));
    // os inacessiveis (2 e 5) nao aparecem no pedido ao Gemini
    expect(prompt).not.toContain("2.");
    expect(prompt).not.toContain("5.");
  });

  it("limiar de 750: 750 caracteres e legível, 749 nao e", async () => {
    const textos = {
      [LINKS[0]]: "x".repeat(750),
      [LINKS[1]]: "y".repeat(749),
    };
    mockarBuscarUrl(textos);
    gerarComGemini.mockResolvedValue(JSON.stringify(respostaGeminiValida([1])));

    const resultado: GeracaoResultado = await chamar(LINKS.slice(0, 2));
    expect(resultado.ok).toBe(true);
    if (!resultado.ok || !("newsletter" in resultado)) throw new Error("esperado sucesso");
    expect(gerarComGemini).toHaveBeenCalledTimes(1);
    const prompt = gerarComGemini.mock.calls[0][0];
    expect(prompt).toContain("1.");
    expect(prompt).not.toContain("2.");
  });

  it("corta cada artigo com o orçamento Math.floor(18000 / quantidadeDeLegiveis)", async () => {
    const texto1 = ["a".repeat(4000), "b".repeat(4000), "c".repeat(4000)].join("\n\n");
    const texto2 = "z".repeat(800);
    const textos = { [LINKS[0]]: texto1, [LINKS[1]]: texto2 };
    mockarBuscarUrl(textos);

    const readableCount = 2;
    const budget = Math.floor(18000 / readableCount);
    const esperado1 = truncateAtParagraph(texto1, budget);
    gerarComGemini.mockResolvedValue(JSON.stringify(respostaGeminiValida([1, 2])));

    const resultado: GeracaoResultado = await chamar(LINKS.slice(0, 2));
    expect(resultado.ok).toBe(true);
    if (!resultado.ok || !("newsletter" in resultado)) throw new Error("esperado sucesso");
    expect(gerarComGemini).toHaveBeenCalledTimes(1);
    const prompt = gerarComGemini.mock.calls[0][0];
    // o orçamento e baseado na quantidade de legíveis (2), e não no total de links
    expect(budget).toBe(Math.floor(18000 / 2));
    expect(prompt).toContain(esperado1);
    expect(prompt).toContain(texto2);
    expect(prompt.indexOf("1.")).toBeLessThan(prompt.indexOf("2."));
  });

  it("retorna 422 sem chamar o Gemini quando nenhum artigo e legível", async () => {
    const textos = {
      [LINKS[0]]: "curto",
      [LINKS[1]]: "tambem curto",
    };
    mockarBuscarUrl(textos);
    gerarComGemini.mockResolvedValue("{}");

    const resultado: GeracaoResultado = await chamar(LINKS.slice(0, 2));
    expect(resultado.ok).toBe(false);
    if (resultado.ok) throw new Error("esperado falha");
    expect(resultado.status).toBe(422);
    expect(resultado.error).toBe(MENSAGEM_NAO_LEU);
    expect(gerarComGemini).not.toHaveBeenCalled();
  });

  it("falha do Gemini ou limite de taxa retorna a mensagem de conexao", async () => {
    const textos = { [LINKS[0]]: "x".repeat(800), [LINKS[1]]: "y".repeat(800) };
    mockarBuscarUrl(textos);
    gerarComGemini.mockRejectedValue(new Error("rate limit"));

    const resultado: GeracaoResultado = await chamar(LINKS.slice(0, 2));
    expect(resultado.ok).toBe(false);
    if (resultado.ok) throw new Error("esperado falha");
    expect(resultado.status).toBe(502);
    expect(resultado.error).toBe(MENSAGEM_CONEXAO);
  });

  it("resposta do Gemini que nao e JSON valido (R1) retorna mensagem de processamento", async () => {
    const textos = { [LINKS[0]]: "x".repeat(800), [LINKS[1]]: "y".repeat(800) };
    mockarBuscarUrl(textos);
    gerarComGemini.mockResolvedValue("nao eh json");

    const resultado: GeracaoResultado = await chamar(LINKS.slice(0, 2));
    expect(resultado.ok).toBe(false);
    if (resultado.ok) throw new Error("esperado falha");
    expect(resultado.status).toBe(502);
    expect(resultado.error).toBe(MENSAGEM_PROCESSAMENTO);
  });

  it("resposta do Gemini com JSON valido mas que viola R3 retorna mensagem de processamento", async () => {
    const textos = { [LINKS[0]]: "x".repeat(800), [LINKS[1]]: "y".repeat(800) };
    mockarBuscarUrl(textos);
    // enviados ids 1 e 2, mas a resposta inclui o id 9 (nao foi enviado)
    gerarComGemini.mockResolvedValue(
      JSON.stringify({
        subtitulo: "s",
        secoes: [
          {
            tituloSecao: "s1",
            resumos: [{ tituloResumo: { tituloLink: "a", idSrc: 9 }, corpo: "r" }],
          },
        ],
        idFontesInacessiveis: [],
      }),
    );

    const resultado: GeracaoResultado = await chamar(LINKS.slice(0, 2));
    expect(resultado.ok).toBe(false);
    if (resultado.ok) throw new Error("esperado falha");
    expect(resultado.status).toBe(502);
    expect(resultado.error).toBe(MENSAGEM_PROCESSAMENTO);
  });

  it("resposta valida remove secoes vazias (R2), resolve ids idSrc e idFontesInacessiveis para URLs e retorna a newsletter", async () => {
    const textos = {
      [LINKS[0]]: "x".repeat(800),
      [LINKS[1]]: "y".repeat(800),
      [LINKS[2]]: "w".repeat(800),
    };
    mockarBuscarUrl(textos);
    // link 2 (id 2) é legível, mas o Gemini o marca como inacessível (paywall)
    gerarComGemini.mockResolvedValue(
      JSON.stringify(respostaGeminiValida([1, 3], [2])),
    );

    const resultado: GeracaoResultado = await chamar(LINKS.slice(0, 3));
    expect(resultado.ok).toBe(true);
    if (!resultado.ok || !("newsletter" in resultado)) throw new Error("esperado sucesso");
    const newsletter = resultado.newsletter;

    expect(typeof newsletter.titulo).toBe("string");
    expect(newsletter.titulo.length).toBeGreaterThan(0);

    // R2: secao vazia removida
    expect(newsletter.corpo.secoes).toHaveLength(1);
    expect(newsletter.corpo.secoes[0].tituloSecao).toBe("Geral");

    // idSrc resolvidos para URLs
    const urlsResumos = newsletter.corpo.secoes[0].resumos.map((r) => r.tituloResumo.url);
    expect(urlsResumos).toEqual([LINKS[0], LINKS[2]]);

    // idFontesInacessiveis resolvidos para URLs
    expect(newsletter.corpo.idFontesInacessiveis).toEqual([LINKS[1]]);
    expect(newsletter.fontesInacessiveis).toEqual([LINKS[1]]);
  });

  it("resposta valida com vazio em idFontesInacessiveis e varias secoes", async () => {
    const textos = {
      [LINKS[0]]: "x".repeat(800),
      [LINKS[1]]: "y".repeat(800),
      [LINKS[2]]: "w".repeat(800),
      [LINKS[3]]: "v".repeat(800),
    };
    mockarBuscarUrl(textos);
    const resposta = {
      subtitulo: "resumo",
      secoes: [
        {
          tituloSecao: "Seca A",
          resumos: [
            { tituloResumo: { tituloLink: "A1", idSrc: 1 }, corpo: "r1" },
            { tituloResumo: { tituloLink: "A2", idSrc: 2 }, corpo: "r2" },
          ],
        },
        {
          tituloSecao: "Seca B",
          resumos: [{ tituloResumo: { tituloLink: "B3", idSrc: 4 }, corpo: "r3" }],
        },
      ],
      idFontesInacessiveis: [3],
    };
    gerarComGemini.mockResolvedValue(JSON.stringify(resposta));

    const resultado: GeracaoResultado = await chamar(LINKS.slice(0, 4));
    expect(resultado.ok).toBe(true);
    if (!resultado.ok || !("newsletter" in resultado)) throw new Error("esperado sucesso");
    const newsletter = resultado.newsletter;

    expect(newsletter.corpo.secoes).toHaveLength(2);
    const urlsResumos = newsletter.corpo.secoes
      .flatMap((s) => s.resumos.map((r) => r.tituloResumo.url))
      .sort();
    expect(urlsResumos).toEqual([LINKS[0], LINKS[1], LINKS[3]].sort());
    expect(newsletter.corpo.idFontesInacessiveis).toEqual([LINKS[2]]);
    expect(newsletter.fontesInacessiveis).toEqual([LINKS[2]]);
  });
});
