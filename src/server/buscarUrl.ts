export async function buscarUrl(key: string, alvo: string): Promise<{ ok: true, text: string } | { ok: false, reason: string }> {
  const init: RequestInit = {
    signal: AbortSignal.timeout(8000),
    headers: {
      'Authorization': `Bearer ${key}`,
      'X-Target-Selector': 'article, main'
    }
  };

  try {
    const resposta = await fetch(`https://r.jina.ai/${alvo}`, init);

    if (!resposta.ok) {
      // 4xx fails immediately
      if (resposta.status >= 400 && resposta.status < 500) {
        return { ok: false, reason: `HTTP ${resposta.status}` };
      }

      // 5xx or timeout: one retry
      try {
        const retry = await fetch(`https://r.jina.ai/${alvo}`, init);
        if (retry.ok) {
          const text = await retry.text();
          return { ok: true, text };
        }
        return { ok: false, reason: `HTTP ${retry.status}` };
      } catch (retryError) {
        // Retry also failed (timeout or network error)
        return { ok: false, reason: (retryError as Error).message };
      }
    }

    const text = await resposta.text();
    return { ok: true, text };
  } catch (error) {
    // Never throws - always returns an object
    return { ok: false, reason: (error as Error).message };
  }
}