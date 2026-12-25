import { expect, it } from 'vitest';
import { removerSecoesVazias } from '@/src/server/resumirSecoesVazias';
import { RespostaGemini } from '@/src/server/newsletter';

const casos = [
  {
    "nome": 'título "", resumos []',
    "input": {
      "subtitulo": "um substitulo aqui fi",
      "secoes": [
        {
          "tituloSecao": "secao 1",
          "resumos": [
            {
              "tituloResumo": {
                "tituloLink": "noticia 1",
                "idSrc": 1
              },
              "corpo": "um resumin dessa noticia"
            },
            {
              "tituloResumo": {
                "tituloLink": "noticia 3",
                "idSrc": 3
              },
              "corpo": "um resumin dessa noticia"
            }
          ]
        },
        {
          "tituloSecao": "secao 2",
          "resumos": [
            {
              "tituloResumo": {
                "tituloLink": "noticia 5",
                "idSrc": 5
              },
              "corpo": "um resumin dessa noticia"
            },
            {
              "tituloResumo": {
                "tituloLink": "noticia 6",
                "idSrc": 6
              },
              "corpo": "um resumin dessa noticia"
            }
          ]
        },
        {
          "tituloSecao": "",
          "resumos": []
        }
      ],
      "idFontesInacessiveis": [4]
    },
    "expected": {
      "subtitulo": "um substitulo aqui fi",
      "secoes": [
        {
          "tituloSecao": "secao 1",
          "resumos": [
            {
              "tituloResumo": {
                "tituloLink": "noticia 1",
                "idSrc": 1
              },
              "corpo": "um resumin dessa noticia"
            },
            {
              "tituloResumo": {
                "tituloLink": "noticia 3",
                "idSrc": 3
              },
              "corpo": "um resumin dessa noticia"
            }
          ]
        },
        {
          "tituloSecao": "secao 2",
          "resumos": [
            {
              "tituloResumo": {
                "tituloLink": "noticia 5",
                "idSrc": 5
              },
              "corpo": "um resumin dessa noticia"
            },
            {
              "tituloResumo": {
                "tituloLink": "noticia 6",
                "idSrc": 6
              },
              "corpo": "um resumin dessa noticia"
            }
          ]
        }
      ],
      "idFontesInacessiveis": [4]
    }
  },
  {
    "nome": 'título "Modelos", resumos []',
    "input": {
      "subtitulo": "um substitulo aqui fi",
      "secoes": [
        {
          "tituloSecao": "secao 1",
          "resumos": [
            {
              "tituloResumo": {
                "tituloLink": "noticia 1",
                "idSrc": 1
              },
              "corpo": "um resumin dessa noticia"
            },
            {
              "tituloResumo": {
                "tituloLink": "noticia 3",
                "idSrc": 3
              },
              "corpo": "um resumin dessa noticia"
            }
          ]
        },
        {
          "tituloSecao": "secao 2",
          "resumos": [
            {
              "tituloResumo": {
                "tituloLink": "noticia 5",
                "idSrc": 5
              },
              "corpo": "um resumin dessa noticia"
            },
            {
              "tituloResumo": {
                "tituloLink": "noticia 6",
                "idSrc": 6
              },
              "corpo": "um resumin dessa noticia"
            }
          ]
        },
        {
          "tituloSecao": "Modelos",
          "resumos": []
        }
      ],
      "idFontesInacessiveis": [4]
    },
    "expected": {
      "subtitulo": "um substitulo aqui fi",
      "secoes": [
        {
          "tituloSecao": "secao 1",
          "resumos": [
            {
              "tituloResumo": {
                "tituloLink": "noticia 1",
                "idSrc": 1
              },
              "corpo": "um resumin dessa noticia"
            },
            {
              "tituloResumo": {
                "tituloLink": "noticia 3",
                "idSrc": 3
              },
              "corpo": "um resumin dessa noticia"
            }
          ]
        },
        {
          "tituloSecao": "secao 2",
          "resumos": [
            {
              "tituloResumo": {
                "tituloLink": "noticia 5",
                "idSrc": 5
              },
              "corpo": "um resumin dessa noticia"
            },
            {
              "tituloResumo": {
                "tituloLink": "noticia 6",
                "idSrc": 6
              },
              "corpo": "um resumin dessa noticia"
            }
          ]
        }
      ],
      "idFontesInacessiveis": [4]
    }
  },
  {
    "nome": 'título "", 1 resumo',
    "input": {
      "subtitulo": "um substitulo aqui fi",
      "secoes": [
        {
          "tituloSecao": "secao 1",
          "resumos": [
            {
              "tituloResumo": {
                "tituloLink": "noticia 1",
                "idSrc": 1
              },
              "corpo": "um resumin dessa noticia"
            },
            {
              "tituloResumo": {
                "tituloLink": "noticia 3",
                "idSrc": 3
              },
              "corpo": "um resumin dessa noticia"
            }
          ]
        },
        {
          "tituloSecao": "secao 2",
          "resumos": [
            {
              "tituloResumo": {
                "tituloLink": "noticia 5",
                "idSrc": 5
              },
              "corpo": "um resumin dessa noticia"
            },
            {
              "tituloResumo": {
                "tituloLink": "noticia 6",
                "idSrc": 6
              },
              "corpo": "um resumin dessa noticia"
            }
          ]
        },
        {
          "tituloSecao": "",
          "resumos": [
            {
              "tituloResumo": {
                "tituloLink": "noticia 7",
                "idSrc": 7
              },
              "corpo": "um resumo"
            }
          ]
        }
      ],
      "idFontesInacessiveis": [4]
    },
    "expected": {
      "subtitulo": "um substitulo aqui fi",
      "secoes": [
        {
          "tituloSecao": "secao 1",
          "resumos": [
            {
              "tituloResumo": {
                "tituloLink": "noticia 1",
                "idSrc": 1
              },
              "corpo": "um resumin dessa noticia"
            },
            {
              "tituloResumo": {
                "tituloLink": "noticia 3",
                "idSrc": 3
              },
              "corpo": "um resumin dessa noticia"
            }
          ]
        },
        {
          "tituloSecao": "secao 2",
          "resumos": [
            {
              "tituloResumo": {
                "tituloLink": "noticia 5",
                "idSrc": 5
              },
              "corpo": "um resumin dessa noticia"
            },
            {
              "tituloResumo": {
                "tituloLink": "noticia 6",
                "idSrc": 6
              },
              "corpo": "um resumin dessa noticia"
            }
          ]
        },
        {
          "tituloSecao": "",
          "resumos": [
            {
              "tituloResumo": {
                "tituloLink": "noticia 7",
                "idSrc": 7
              },
              "corpo": "um resumo"
            }
          ]
        }
      ],
      "idFontesInacessiveis": [4]
    }
  },
  {
    "nome": 'título "Modelos", 1 resumo',
    "input": {
      "subtitulo": "um substitulo aqui fi",
      "secoes": [
        {
          "tituloSecao": "secao 1",
          "resumos": [
            {
              "tituloResumo": {
                "tituloLink": "noticia 1",
                "idSrc": 1
              },
              "corpo": "um resumin dessa noticia"
            },
            {
              "tituloResumo": {
                "tituloLink": "noticia 3",
                "idSrc": 3
              },
              "corpo": "um resumin dessa noticia"
            }
          ]
        },
        {
          "tituloSecao": "secao 2",
          "resumos": [
            {
              "tituloResumo": {
                "tituloLink": "noticia 5",
                "idSrc": 5
              },
              "corpo": "um resumin dessa noticia"
            },
            {
              "tituloResumo": {
                "tituloLink": "noticia 6",
                "idSrc": 6
              },
              "corpo": "um resumin dessa noticia"
            }
          ]
        },
        {
          "tituloSecao": "Modelos",
          "resumos": [
            {
              "tituloResumo": {
                "tituloLink": "noticia 7",
                "idSrc": 7
              },
              "corpo": "um resumo"
            }
          ]
        }
      ],
      "idFontesInacessiveis": [4]
    },
    "expected": {
      "subtitulo": "um substitulo aqui fi",
      "secoes": [
        {
          "tituloSecao": "secao 1",
          "resumos": [
            {
              "tituloResumo": {
                "tituloLink": "noticia 1",
                "idSrc": 1
              },
              "corpo": "um resumin dessa noticia"
            },
            {
              "tituloResumo": {
                "tituloLink": "noticia 3",
                "idSrc": 3
              },
              "corpo": "um resumin dessa noticia"
            }
          ]
        },
        {
          "tituloSecao": "secao 2",
          "resumos": [
            {
              "tituloResumo": {
                "tituloLink": "noticia 5",
                "idSrc": 5
              },
              "corpo": "um resumin dessa noticia"
            },
            {
              "tituloResumo": {
                "tituloLink": "noticia 6",
                "idSrc": 6
              },
              "corpo": "um resumin dessa noticia"
            }
          ]
        },
        {
          "tituloSecao": "Modelos",
          "resumos": [
            {
              "tituloResumo": {
                "tituloLink": "noticia 7",
                "idSrc": 7
              },
              "corpo": "um resumo"
            }
          ]
        }
      ],
      "idFontesInacessiveis": [4]
    }
  }
];

it.each(casos)('processa $nome corretamente', ({ input, expected }) => {
  const processado: RespostaGemini = removerSecoesVazias(input);
  expect(processado).toMatchObject(expected);
})