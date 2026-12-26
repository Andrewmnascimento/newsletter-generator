import { RespostaGemini } from "./newsletter";
import { RespostaGeminiSchema } from "./newsletter";
import type { ValidatorResponse } from "./validatorResponse";
import { removerSecoesVazias } from "./resumirSecoesVazias";
import { validarRegra3 } from './validarRegra3'

export const validator = (input: string, sent: number[]): ValidatorResponse => {
  let resposta: unknown;
  try {
    resposta = JSON.parse(input);
  } catch {
    return { ok: false, brokenRule: 1 }
  }
  // Validate with Zod schema
  const result = RespostaGeminiSchema.safeParse(resposta);
  if (!result.success) {
    return { ok: false, brokenRule: 1 }
  }
  // Post-process: remove empty sections (tituloSecao vazia e resumos vazios)
  const afterR2 = removerSecoesVazias(result.data);
  // R3: Check that each submitted ID appears exactly once
  const r3Result = validarRegra3(afterR2, sent);
  if (r3Result.ok === false) {
    return r3Result;
  }
  // Post-process complete, return validated output
  return { ok: true, output: afterR2 }
}
