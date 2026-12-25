import { z } from "zod";

// Newsletter type 
export type Newsletter = {
  // titulo da newsletter que é o nome da newsletter e a data seguindo o padrão tldr, código
  titulo: string;
  // todo o que o gemini gera
  corpo: RespostaGemini;
  // links inuteis
  fontesInacessiveis: string[] ;
}

// Zod schema derived from the existing types above
export const RespostaGeminiSchema = z.strictObject({
  subtitulo: z.string(),
  secoes: z.array(
    z.strictObject({
      tituloSecao: z.string(),
      resumos: z.array(
        z.strictObject({
          tituloResumo: z.strictObject({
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
export type RespostaGemini = z.infer<typeof RespostaGeminiSchema>;
