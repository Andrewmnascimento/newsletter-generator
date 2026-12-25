"use client";

import { useState } from "react";

export const NewsletterForm = () => {
  const [rawLinks, setRawLinks] = useState("");
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true); 

    // Split by newline, trim each line, remove empty lines
    const lines = rawLinks.split("\n").map((line) => line.trim()).filter((line) => line.length > 0);

    if (lines.length < 5 || lines.length > 10) {
      setError("Envie entre 5 e 10 links.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ links: lines }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Erro ao gerar newsletter. Tente novamente.");
      }

      const data = await res.json();
      setDraft(data.newsletter || "");
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message || "Erro inesperado. Tente novamente.");
      } 
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!draft) return;
    try {
      await navigator.clipboard.write([
        new ClipboardItem({
          "text/html": new Blob([html], { type: 'text/html' })
        })
      ]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError("Não foi possível copiar o rascunho.");
      }
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6 text-center">Gerar Newsletter</h2>

      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-800 rounded border border-red-200">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <textarea
          placeholder="Cole um link por linha (5 a 10 links)"
          value={rawLinks}
          onChange={(e) => setRawLinks(e.target.value)}

          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
        <button
          type="submit"
          disabled={loading}
          className={`px-6 py-2 rounded-md border-black border cursor-pointer text-black ${loading ? "opacity-50 cursor-not-allowed" : "bg-primary-600 hover:bg-primary-700 transition-colors"} ${loading ? "disabled" : ""}`}>
          {loading ? "Gerando..." : "Gerar Newsletter"}
        </button>
      </form>

      {draft && (
        <div className="mt-8 p-4 bg-gray-50 rounded-md border border-gray-200">
          <p className="whitespace-pre-wrap text-sm">{draft}</p>
        </div>
      )}

      {draft && (
        <div className="mt-4 flex gap-2">
          <button
            onClick={handleCopy}
            disabled={copied}
            className={`px-4 py-2 rounded-md text-sm ${copied ? "opacity-50 cursor-not-allowed" : "bg-green-600 text-white hover:bg-green-700 transition-colors"}`}>
            {copied ? "Copiado!" : "Copiar"}
          </button>
        </div>
      )}
    </div>
  );
};