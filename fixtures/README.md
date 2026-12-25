# Fixtures do validador

Respostas de exemplo do Gemini (`RespostaGemini`) para testar o validador.
Esta tabela é a **especificação**: os resultados esperados foram calculados à mão,
antes de qualquer código de validação existir.

## Cenário fixo

- O usuário enviou 6 links (ids 1 a 6).
- O fetch do **2** falhou antes do Gemini, então o Gemini recebeu **1, 3, 4, 5 e 6**.
- Lista de enviados nos testes: `[1, 3, 4, 5, 6]` (fica no teste, fora dos JSONs).
- O `01-valido.json` é o modelo: usados 1, 3, 5, 6; marcado como inacessível 4.
- Cada fixture é uma cópia do 01 com **um único defeito**
  (conferir com `diff` contra o 01).

## Regras

- **R1:** o schema do type deve ser seguido à risca pela resposta, incluindo a syntax correta da linguagem JSON (Zod).
- **R2:** nenhuma seção deve estar vazia; se houver, é removida.
- **R3:** cada id enviado deve aparecer uma unica vez na resposta e nenhum id que não foi enviado deve estar na resposta.

## Resultados esperados

| Arquivo | Defeito em relação ao 01 | Esperado | Regra |
|---|---|---|---|
| `01-valido.json` | nenhum, é o modelo | aceito | nenhuma |
| `02-secao-vazia-titulo-vazio.json` | uma seção com `"resumos": []` e `"tituloSecao": ""` (os ids continuam presentes nas outras seções) | aceito, e a seção vazia é removida da saída | R2 |
| `03-id3-resumo-e-inacessivel.json` | o id 3 num resumo **e** em `idFontesInacessiveis` | rejeitado | R3 |
| `04-sem-campo-idFontesInacessiveis.json` | campo `idFontesInacessiveis` ausente | rejeitado | R1 |
| `05-id12-inexistente-nos-resumos.json` | aparece o id 12 nos resumos, que não existe em lugar nenhum | rejeitado | R3 |
| `06-id2-nunca-enviado-nos-resumos.json` | aparece o id 2 nos resumos: existe entre os links do usuário, mas nunca foi enviado ao Gemini | rejeitado | R3 |
| `07-id4-ausente-em-todos-os-lugares.json` | o id 4 não aparece em nenhum lugar (nem em resumo, nem em marcados) | rejeitado | R3 |
| `08-id3-em-dois-resumos.json` | o id 3 aparece em dois resumos | rejeitado | R3 |
| `09-campo-a-mais.json` | campo extra `"campo a mais"` no topo da resposta | rejeitado | R1 |
| `10-tipo-errado-aninhado.json` | `idSrc` com tipo errado (string em vez de número) | rejeitado | R1 |
| `11-campo-aninhado-ausente.json` | campo `idSrc` ausente no objeto `tituloResumo` | rejeitado | R1 |
| `12-campo-a-mais-secao.json` | campo extra `"campo a mais"` dentro de objeto de seção | rejeitado | R1 |
| `13-campo-a-mais-resumo.json` | campo extra `"campo a mais"` dentro de objeto de resumo | rejeitado | R1 |
| `14-campo-a-mais-tituloResumo.json` | campo extra `"campo a mais"` dentro de objeto `tituloResumo` | rejeitado | R1 |
| `011-outroValido.json` | resposta válida com 3 seções e `idFontesInacessiveis:[4]` | aceito | — |

## Por que existem o 05 e o 06

Um validador que confere os ids contra os links que o **usuário mandou** (1 a 6) rejeita o 05
(o 12 não está lá) mas **aceita** o 06 (o 2 está lá). Só o 06 prova que a comparação é feita
contra a lista **enviada ao Gemini** (1, 3, 4, 5, 6).

## Como conferir

- `diff 01-valido.json <arquivo>` mostra só a mudança (um defeito por arquivo).
- Cada arquivo precisa ser JSON válido (mesmo o 04, que viola só o schema).
- Os testes dizem o resultado esperado de cada linha; vermelho por erro de caminho ou de
  leitura de arquivo não conta como vermelho "pelo motivo certo".

## A conferir antes de confiar nesta tabela

- A coluna "Regra" foi montada a partir das regras R1 a R3 atuais; confira linha a linha.
- A R3 ainda precisa de reescrita (ver acima).
