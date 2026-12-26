import { RespostaGemini } from './newsletter';

export function removerSecoesVazias(obj: RespostaGemini): RespostaGemini {
  return {
    ...obj,
    secoes: obj.secoes.filter(
      (secao) => secao.resumos.length > 0
    ),
  };
}
