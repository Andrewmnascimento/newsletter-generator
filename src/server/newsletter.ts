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

export type RespostaGemini = {
  // subtitulo é basicamente um resumo hipersimplificado com emojis de 3 dos artigos, gemini
  subtitulo: string;
  // a newsletter é composta até o final com seções com artigos, gemini
  secoes: Secao[];
  // links inuteis
  idFontesInacessiveis: number[];
}

type Newsletter = {
  // titulo da newsletter que é o nome da newsletter e a data seguindo o padrão tldr, código
  titulo: string;
  // todo o que o gemini gera
  corpo: RespostaGemini;
  // links inuteis
  fontesInacessiveis: string[] ;
}