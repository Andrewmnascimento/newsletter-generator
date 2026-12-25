import { RespostaGeminiSchema } from "./newsletter";
import type { ValidatorResponse } from "./validatorResponse";
import { removerSecoesVazias } from "./resumirSecoesVazias";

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
  const output = removerSecoesVazias(result.data);
  return { ok: true, output }
}
