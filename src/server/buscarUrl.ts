export async function buscarUrl(alvo: string): Promise<string> {
  const resposta = await fetch(`https://r.jina.ai/${alvo}`, {
    // 8s escolhido por teste manual com diferentes links
    signal: AbortSignal.timeout(8000),
    headers: {
      'Authorization': `Bearer ${process.env.JINA_KEY}`,
      'X-Target-Selector': 'article, main'
    }
  });
  if (!resposta.ok) {
      if (resposta.status >= 500) {
        const retry = await fetch(`https://r.jina.ai/${alvo}`, {
          signal: AbortSignal.timeout(8000),
          headers: {
            'Authorization': `Bearer ${process.env.JINA_KEY}`,
            'X-Target-Selector': 'article, main'
          }
        });
        if (retry.ok) return retry.text()
        else throw new Error(`Falha ao buscar ${alvo}: HTTP ${retry.status}, corpo: ${await retry.text()}`);
      }
      else throw new Error(`Falha ao buscar ${alvo}: HTTP ${resposta.status}, corpo: ${await resposta.text()}`);
    }
  return resposta.text();
}