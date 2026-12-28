# NOTES: Newsletter de curadoria (projeto de aprendizado)

> Regra de ouro: toda sessão termina com o "Próximo passo" escrito aqui.
> Última atualização: ____ (preencher)

## O que é

O usuário cola de 5 a 10 links e recebe um rascunho de newsletter de curadoria,
no estilo TLDR, que ele copia e cola no Substack ou no Beehiiv.

- Sem CTA, sem patrocinador, sem login, sem pagamento e sem banco no MVP.
- Roda só no meu computador.
- É um **veículo de aprendizado**, não um produto para lançar. O produto de verdade
  será a ideia do nicho de idiomas.

## Linha de chegada

Uma pessoa cola links e recebe a newsletter na tela (front-end).
Verificação: 3 ou 4 conjuntos de links reais, incluindo um com paywall e um com link
que falha; mensagens de erro que dizem o que falhou e o que o usuário faz; o rascunho
cola no Substack/Beehiiv com a formatação intacta (a confirmar).

## Decisões e motivos

- **Stack:** Next.js (App Router, route handlers), TypeScript, Tailwind, pnpm, Zod, Vitest.
  Sem NestJS: o backend é uma rota só, e quero familiaridade com o Next para o outro projeto.
- **Modelo e scraping:** Gemini 2.5 Flash (API grátis; conferir os limites no AI Studio)
  e Jina Reader com o header `X-Target-Selector: article, main`.
- **Uma única chamada ao Gemini**, com os artigos numerados. O Gemini devolve **ids**,
  nunca URLs; o código resolve a URL a partir do id.
- **Formato:** JSON como fonte da verdade. O HTML sai do JSON e é copiado como `text/html`
  (os editores das plataformas não interpretam markdown colado).
- **Cada item:** link + parágrafo de 4 a 5 frases. A primeira dá o fato principal; o resto
  é um resumo fiel que deixa espaço para o leitor abrir o artigo. Nada que não esteja no texto.
- **Chaves:** só no servidor (nunca `NEXT_PUBLIC_`), em `.env.local`, que fica no `.gitignore`.
- **XSS:** o texto vem de terceiros. Escapar tudo, evitar `dangerouslySetInnerHTML`,
  aceitar só URLs `http`/`https`.
- **Descartado:** análise por densidade de links (a Wikipédia deu 5,37 links/1000 e a home 4,19;
  não separa artigo de listagem). Fallback sem filtro quando dá 4xx (4xx falha direto).
- **Paywall com texto longo passa de propósito:** o Gemini o marca em `idFontesInacessiveis`.
- Testes são feitos com base num par de fixtures input-output que é verificado pelo vitest.
- Uma seção vazia é aquela que não tem resumos

## Fluxo

1. Checar a entrada: de 5 a 10 itens enviados e cada um é uma URL válida (antes de qualquer rede).
2. Buscar os links em paralelo (`Promise.allSettled`). Timeout de 8 s e uma retentativa
   para 5xx e timeout. 4xx falha direto.
3. Rejeitar texto abaixo do mínimo de caracteres (valor **a definir**, olhando páginas reais).
4. Cortar cada texto com `truncateAtParagraph` e um orçamento por artigo.
5. Uma chamada ao Gemini com saída JSON estruturada.
6. Validar a resposta (R1 a R3), limpar, resolver os ids em URLs.
7. Mostrar o rascunho e a lista de fontes inacessíveis.

## Regras do validador (ele também limpa)

- **R1:** o schema do type deve ser seguido à risca pela resposta, incluindo a syntax correta da linguagem JSON (Zod).
- **R2:** nenhuma seção deve estar vazia; se houver, é removida.
- **R3:** cada id enviado deve aparecer uma unica vez na resposta e nenhum id que não foi enviado deve estar na resposta

Ordem de execução: R1, R2, R3 (o fixture 04 precisa do schema antes de tudo).

## Rotas
| Rota | Método | Entrada | Saída de Sucesso
|---|---|---|---|
| /api/generate | POST | { links: string[] } | { newsletter : Newsletter }


## Cenário de teste fixo

6 links enviados pelo usuário. O fetch do **2** falhou antes do Gemini, então o Gemini
recebeu os ids **1, 3, 4, 5 e 6**. Detalhes e resultados esperados em `fixtures/README.md`.

## Falhas e mensagens

| Falha | Quem sabe | Mensagem | O que o usuário faz |
|---|---|---|---|
| Erro na chamada do Gemini ou limite estourado | código | "Não foi possível se conectar ao Gemini, tente novamente mais tarde" | espera |
| Fetch de um link falhou | código | "Não foi possível obter o artigo x, a newsletter foi gerada sem ele" | recebe a newsletter sem ele |
| Gemini marcou paywall | Gemini | "A newsletter foi gerada sem o artigo x (paywall). Você pode usá-la ou gerar outra com outro link" | decide |
| Resposta do Gemini inválida | código (validador) | "Não foi possível processar a resposta da LLM, tente novamente" | tenta de novo |
| Links insuficientes ou fora de 5 a 10 | código | "Nenhum link encontrado ou links insuficientes, verifique os links enviados" | confere |
| Entrada que não é URL | código | "A entrada x não é uma URL válida" | remove a entrada |

## Regra para aceitar código gerado por agente

Só entra se eu consigo explicar cada linha, desenhar o fluxo e todos os testes passam,
**incluindo testes com dados variados** (um agente pode devolver código que só passa nos
casos que eu escrevi). Eu leio o diff inteiro e confiro que nada fora do pedido foi tocado.

## Em aberto

- Reescrever a R3.
- Tamanho mínimo de texto do fetch (decidir olhando dados reais).
- Orçamento total de caracteres por artigo (regra simples: total dividido pelo número de links).
- Frase do system prompt: todo id enviado aparece exatamente uma vez; não inventar conteúdo.
- Tipo de retorno do validador (aceito/rejeitado, motivo e resposta já limpa).
- Se muitos links falharem e a newsletter sair com poucos itens, isso é aceitável?
- Teste de que a chave não aparece no navegador (só depois do front).
- Lista de peças "aprender" ou "entregar".
- Como sei que a migração para o projeto novo acabou.

## Ordem de trabalho (dia 2 em diante)

1. Estrutura de pastas.
2. Tabela de rotas neste arquivo (método, caminho, entrada, saída, erros).
3. Vitest com os fixtures e um validador de mentira que aceita tudo (prever os vermelhos).
4. Checagem de entrada (testar 4, 5, 10 e 11 links e um item que não é URL).
5. Fetch dos links (devolver o resultado na rota para conferir).
6. Rejeição prévia e corte (devolver o resultado já limpo).
7. System prompt do Gemini.
8. Chamada ao Gemini (devolver a resposta na rota).
9. R1, R2 e R3, uma de cada vez, passando fixtures de vermelho para verde.
10. Ler um rascunho real, como usuário, com 5 links meus; salvar a resposta como fixture.

## Estudo (tentativa de 4 semanas)

MIT 6.005 Software Construction (OCW), cerca de 3 h por semana. Escopo provisório:
verificação estática, testes, revisão de código, controle de versão, especificações.
Entregável: a especificação e os testes do validador, e um texto em inglês sobre isso.
Saída consciente na semana 4 se não houver entregável.

## Estado atual (preencher)

- Projeto novo com 8 fixtures em pares, o teste que os lê (toMatchObject) e o validador de mentira.
- Resultado: só o 01 verde. O 02 falha pela R2 (seção vazia), o 04 pela R1 (schema) e o 03, 05, 06, 07 e 08 pela R3.
- Ainda não existe nenhuma regra implementada.
## Próximo passo (preencher)

Escrever o briefing para o agente da R1 (Zod), com assinatura, texto final das regras, cenário, o que ele pode ou não tocar e o critério de pronto.