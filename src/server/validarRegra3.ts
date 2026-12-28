// R3: Each submitted ID must appear exactly once in the response,
// and no ID that was not submitted should be included in the response.
import { RespostaGemini } from "./newsletter";

export const validarRegra3 = (obj: RespostaGemini, sent: number[]): { ok: true } | { ok: false, brokenRule: 3 } => {
  // Collect all idSrc from all resumos
  const idsDoResumo: number[] = [];
  for (const secao of obj.secoes) {
    for (const resumo of secao.resumos) {
      idsDoResumo.push(resumo.tituloResumo.idSrc);
    }
  }
  // Get idFontesInacessiveis
  const idsInacessiveis = obj.idFontesInacessiveis;
  
  // All IDs that appear in the response
  const todasIds = [...idsDoResumo, ...idsInacessiveis];
  
  // Check: no ID outside the sent list should appear
  for (const id of todasIds) {
    if (!sent.includes(id)) {
      return { ok: false, brokenRule: 3 };
    }
  }
  
  // Check: every ID in the sent list must appear exactly once
  // Count occurrences of each ID
  const contagem: Record<number, number> = {};
  for (const id of todasIds) {
    contagem[id] = (contagem[id] || 0) + 1;
  }
  
  // Every ID in sent must appear exactly once
  for (const id of sent) {
    if (contagem[id] !== 1) {
      return { ok: false, brokenRule: 3 };
    }
  }
  
  return { ok: true };
}
