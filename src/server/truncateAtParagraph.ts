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