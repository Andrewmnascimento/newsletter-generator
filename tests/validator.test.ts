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

const casos = Object.entries(inputs).map(([caminhoInput, input]) => {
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
})

it.each(casos)('processa $nome corretamente', ({ input, expected }) => {
  const validado: ValidatorResponse = validator(input, [1, 3, 4, 5, 6]);
  expect(validado).toMatchObject(expected);
  if (!validado.ok) {
    expect(validado.brokenRule).toEqual(expected.brokenRule)
  }
})
