import { expect, it } from 'vitest';
import { validator } from '@/src/server/validator';
import { ValidatorResponse } from '@/src/server/validatorResponse';

const inputs = import.meta.glob<string>('../fixtures/*.input.json', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const outputs = import.meta.glob<Record<string, unknown>>('../fixtures/*.expected.json', {
  import: 'default',
  eager: true,
})

const casosFixtures = Object.entries(inputs).map(([caminhoInput, input]) => {
  const caminhoOutput = caminhoInput.replace('.input.json', '.expected.json')
  const expected = outputs[caminhoOutput]

  if (!expected) {
    throw new Error(`Arquivo esperado não encontrado: ${caminhoOutput}`)
  }

  return {
    nome: caminhoInput.split('/').pop()!.replace('.input.json', ''),
    input,
    expected,
  }
});

const casosRegra1 = [
  {
    nome: "string que não é JSON",
    input: "string aleatória que não é JSON",
    expected: { "ok": false, "brokenRule": 1 }
  },
  {
    nome: "JSON que não é objeto",
    input: "[]",
    expected: { "ok": false, "brokenRule": 1 }
  }
]; 

const casos = casosFixtures.concat(casosRegra1);
casos.push({
  nome: "02 aceito pela R1: seção vazia não é erro de schema",
  input: inputs['../fixtures/02-secao-vazia-titulo-vazio.input.json'],
  expected: { ok: true }
})

it.each(casos)('processa $nome corretamente', ({ input, expected }) => {
  const validado: ValidatorResponse = validator(input, [1, 3, 4, 5, 6]);
  expect(validado).toMatchObject(expected);
})

it('teste fixture 01, sent [1, 3, 4, 5, 6, 7]', () => {
  const validado: ValidatorResponse = validator(inputs["../fixtures/01-valido.input.json"], [1, 3, 4, 5, 6, 7]);
  expect(validado).toMatchObject({ ok: false, brokenRule: 3 });
})

it('teste fixture 01, sent [1, 3, 5, 6]', () => {
  const validado: ValidatorResponse = validator(inputs["../fixtures/01-valido.input.json"], [1, 3, 5, 6]);
  expect(validado).toMatchObject({ ok: false, brokenRule: 3 });
})

it('teste para R3 , input valido', () => {
  const caso = JSON.stringify({
    subtitulo: "um subtitulo",
    secoes: [
      {
        tituloSecao: "secao 1",
        resumos: [
          {
            tituloResumo: {
              tituloLink: "noticia 2",
              idSrc: 2
            },
            corpo: "um resumin"
          },
          {
            tituloResumo: {
              tituloLink: "noticia 3",
              idSrc: 3
            },
            corpo: "um resumin"
          }
        ]
      },
      {
        tituloSecao: "secao 2",
        resumos: [
          {
            tituloResumo: {
              tituloLink: "noticia 7",
              idSrc: 7
            },
            corpo: "um resumin"
          }
        ]
      }
    ],
    idFontesInacessiveis:[]
    })
  const validado: ValidatorResponse = validator(caso, [2, 3, 7]);
  expect(validado).toMatchObject({ ok: true, output: JSON.parse(caso)});
})

