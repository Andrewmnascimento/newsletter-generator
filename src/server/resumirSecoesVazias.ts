import { RespostaGeminiSchema } from './newsletter';

export function removerSecoesVazias(obj: RespostaGeminiSchema): RespostaGeminiSchema {
  return {
    ...obj,
    secoes: obj.secoes.filter(
      (secao) => Array.isArray(secao.resumos) && secao.resumos.length > 0
    ),
  };
}