"use client";

import { useState } from "react";
import type { FormEvent } from "react";

type Newsletter = {
  titulo: string;
  corpo: {
    subtitulo: string;
    secoes: Array<{
      tituloSecao: string;
      resumos: Array<{
        tituloResumo: {
          tituloLink: string;
          url: string;
        };
        corpo: string;
      }>;
    }>;
  };
  fontesInacessiveis: string[];
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === "string");

const isNewsletterResponse = (
  value: unknown,
): value is { newsletter: Newsletter } => {
  if (!isRecord(value) || !isRecord(value.newsletter)) {
    return false;
  }

  const newsletter = value.newsletter;
  const corpo = newsletter.corpo;

  return (
    typeof newsletter.titulo === "string" &&
    isRecord(corpo) &&
    typeof corpo.subtitulo === "string" &&
    Array.isArray(corpo.secoes) &&
    corpo.secoes.every(
      (secao) =>
        isRecord(secao) &&
        typeof secao.tituloSecao === "string" &&
        Array.isArray(secao.resumos) &&
        secao.resumos.every(
          (resumo) =>
            isRecord(resumo) &&
            isRecord(resumo.tituloResumo) &&
            typeof resumo.tituloResumo.tituloLink === "string" &&
            typeof resumo.tituloResumo.url === "string" &&
            typeof resumo.corpo === "string",
        ),
    ) &&
    isStringArray(newsletter.fontesInacessiveis)
  );
};

const getSafeHref = (url: string): string | null => {
  try {
    const parsedUrl = new URL(url);
    return parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:"
      ? parsedUrl.href
      : null;
  } catch {
    return null;
  }
};

export const NewsletterForm = () => {
  const [rawLinks, setRawLinks] = useState("");
  const [newsletterName, setNewsletterName] = useState("");
  const [includeDateInTitle, setIncludeDateInTitle] = useState(false);
  const [newsletter, setNewsletter] = useState<Newsletter | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const links = rawLinks
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    if (links.length < 5 || links.length > 10) {
      setError("Envie entre 5 e 10 links.");
      return;
    }

    setLoading(true);
    setNewsletter(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          links,
          newsletterName: newsletterName.trim(),
          includeDateInTitle,
        }),
      });
      const data: unknown = await response.json().catch(() => null);

      if (!response.ok) {
        const apiError =
          isRecord(data) && typeof data.error === "string"
            ? data.error.trim()
            : "";
        setError(apiError || "Não foi possível gerar a newsletter. Tente novamente.");
        return;
      }

      if (!isNewsletterResponse(data)) {
        setError("Não foi possível gerar a newsletter. Tente novamente.");
        return;
      }

      setNewsletter(data.newsletter);
    } catch {
      setError("Não foi possível conectar ao serviço. Verifique sua conexão e tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!newsletter) {
      return;
    }

    const text = [
      newsletter.titulo,
      newsletter.corpo.subtitulo,
      ...newsletter.corpo.secoes.flatMap((secao) => [
        secao.tituloSecao,
        ...secao.resumos.flatMap((resumo) => [
          `${resumo.tituloResumo.tituloLink} - ${resumo.tituloResumo.url}`,
          resumo.corpo,
        ]),
      ]),
    ].join("\n\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Não foi possível copiar o rascunho.");
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6 text-center">Gerar Newsletter</h2>

      {error && (
        <div
          role="alert"
          className="mb-4 p-3 bg-red-100 text-red-800 rounded border border-red-200"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block">
          <span className="mb-1 block">Nome da newsletter</span>
          <input
            type="text"
            value={newsletterName}
            onChange={(event) => setNewsletterName(event.target.value)}
            required
            disabled={loading}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={includeDateInTitle}
            onChange={(event) => setIncludeDateInTitle(event.target.checked)}
            disabled={loading}
          />
          <span>Adicionar a data de hoje ao título</span>
        </label>
        <textarea
          placeholder="Cole um link por linha (5 a 10 links)"
          value={rawLinks}
          onChange={(event) => setRawLinks(event.target.value)}
          disabled={loading}
          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
        <button
          type="submit"
          disabled={loading}
          className={`px-6 py-2 rounded-md border-black border cursor-pointer text-black ${
            loading
              ? "opacity-50 cursor-not-allowed"
              : "bg-primary-600 hover:bg-primary-700 transition-colors"
          }`}
        >
          {loading ? "Gerando..." : "Gerar Newsletter"}
        </button>
      </form>

      {loading && (
        <p role="status" className="mt-4">
          Gerando sua newsletter...
        </p>
      )}

      {newsletter && (
        <article
          aria-live="polite"
          className="mt-8 p-4 bg-gray-50 rounded-md border border-gray-200"
        >
          <h3 className="text-xl font-bold">{newsletter.titulo}</h3>
          <p className="mt-2">{newsletter.corpo.subtitulo}</p>

          <div className="mt-6 space-y-6">
            {newsletter.corpo.secoes.map((secao, sectionIndex) => (
              <section key={`${secao.tituloSecao}-${sectionIndex}`}>
                <h4 className="text-lg font-semibold">{secao.tituloSecao}</h4>
                <ul className="mt-3 space-y-4">
                  {secao.resumos.map((resumo, summaryIndex) => {
                    const href = getSafeHref(resumo.tituloResumo.url);

                    return (
                      <li key={`${resumo.tituloResumo.tituloLink}-${summaryIndex}`}>
                        <h5 className="font-medium">
                          {href ? (
                            <a
                              href={href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="underline"
                            >
                              {resumo.tituloResumo.tituloLink}
                            </a>
                          ) : (
                            resumo.tituloResumo.tituloLink
                          )}
                        </h5>
                        <p className="mt-1 whitespace-pre-wrap text-sm">
                          {resumo.corpo}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>

          {newsletter.fontesInacessiveis.length > 0 && (
            <section className="mt-6">
              <h4 className="font-semibold">Fontes inacessíveis</h4>
              <ul className="mt-2 list-disc pl-5">
                {newsletter.fontesInacessiveis.map((url, index) => {
                  const href = getSafeHref(url);

                  return (
                    <li key={`${url}-${index}`} className="break-all">
                      {href ? (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline"
                        >
                          {url}
                        </a>
                      ) : (
                        url
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </article>
      )}

      {newsletter && (
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={handleCopy}
            disabled={copied}
            className={`px-4 py-2 rounded-md text-sm ${
              copied
                ? "opacity-50 cursor-not-allowed"
                : "bg-green-600 text-white hover:bg-green-700 transition-colors"
            }`}
          >
            {copied ? "Copiado!" : "Copiar"}
          </button>
        </div>
      )}
    </div>
  );
};
