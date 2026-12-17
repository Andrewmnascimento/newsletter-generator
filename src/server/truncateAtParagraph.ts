export const truncateAtParagraph = (text: string, maxChars: number): string => {
  if (text.length <= maxChars) return text;
  const paragraphs = text.split("\n\n");
  if (paragraphs[0].length > maxChars) return "";
  let qtdChars = 0;
  const acceptedParagraphs: string[] = [];
  for (const paragraph of paragraphs) {
    if (qtdChars + paragraph.length > maxChars) break;
    acceptedParagraphs.push(paragraph);
    qtdChars += paragraph.length + 2;
  }
  const resultado = acceptedParagraphs.join("\n\n");
  return resultado;
}

const a = "a".repeat(20);
const texto = [a, a, a].join("\n\n");

console.assert(truncateAtParagraph(texto, 30) === a, "limite 30: só o 1º");
console.assert(truncateAtParagraph(texto, 42) === [a, a].join("\n\n"), "limite 42: cabem 2");
console.assert(truncateAtParagraph(texto, 41) === a, "limite 41: o 2º estoura por 1");
console.assert(truncateAtParagraph(texto, 64) === texto, "limite 64: cabe tudo");
console.assert(truncateAtParagraph(texto, 0) === a, "tudo errado");