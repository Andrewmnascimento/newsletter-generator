import { z } from "zod";

type Artigo = {
  // titulo gerado pelo gemini
  tituloLink: string;
  // idSrc retornado pelo gemini referente ao titulo
  idSrc: number;
}

type Resumo = {
  // resumo precisa de link para o leitor poder acessar, gemini
  tituloResumo: Artigo;
  // resumo precisa do corpo do resumo ( obviamente jajajaja )
  corpo: string;
}

type Secao = {
  // seção necessita de titulo, gemini
  tituloSecao: string;
  // uma seção é composta de varios resumos, no caso da tldr boa parte tem apenas 2, gemini 
  resumos: Resumo[];
}

// Original type exported for validatorResponse.ts
export type RespostaGemini = {
  // subtitulo é basicamente um resumo hipersimplificado com emojis de 3 dos artigos, gemini
  subtitulo: string;
  // a newsletter é composta até o final com seções com artigos, gemini
  secoes: Secao[];
  // links inuteis
  idFontesInacessiveis: number[];
}

// Newsletter type - kept for reference but not the focus
type Newsletter = {
  // titulo da newsletter que é o nome da newsletter e a data seguindo o padrão tldr, código
  titulo: string;
  // todo o que o gemini gera
  corpo: RespostaGemini;
  // links inuteis
  fontesInacessiveis: string[] ;
}

// Zod schema derived from the existing types above
export const RespostaGeminiZod = z.strictObject({
  subtitulo: z.string(),
  secoes: z.array(
    z.object({
      tituloSecao: z.string(),
      resumos: z.array(
        z.object({
          tituloResumo: z.object({
            tituloLink: z.string(),
            idSrc: z.number(),
          }),
          corpo: z.string(),
        })
      ),
    })
  ),
  idFontesInacessiveis: z.array(z.number()),
});

// Export the TypeScript type using z.infer - this is a different type for validation purposes
export type RespostaGeminiSchema = z.infer<typeof RespostaGeminiZod>;
// Note: RespostaGemini (the original type) and RespostaGeminiSchema (the Zod-inferred type)
// have slightly different shapes due to Zod's strict mode, but the original is preserved for imports.
