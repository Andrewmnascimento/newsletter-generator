import type { RespostaGemini } from "./newsletter";
import type { ValidatorResponse } from "./validatorResponse";

export const validator = (input: string, sended: number[]): ValidatorResponse => {
  let resposta: RespostaGemini = JSON.parse(input);
  return {
    ok: true, output: resposta
  }
}