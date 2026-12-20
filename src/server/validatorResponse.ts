import { RespostaGemini } from "./newsletter";

export type Rules = 1 | 3;

export type ValidatorResponse =
  | { ok: false, brokenRule: Rules,  message?: string }
  | { ok: true, output: RespostaGemini, message?: string }

