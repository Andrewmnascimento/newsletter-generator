Sobre o que faz uma página ser rejeitada antes do gemini:

Decidido: a entrada tem que ser URL válida, e 5 a 10 enviados, antes de qualquer rede. Erro 4xx falha direto. 5xx ou timeout (8s) tem uma retentativa, e se falhar de novo o link vai para as fontes inacessíveis.
De propósito, passa: o paywall com texto longo, porque o Gemini o marca.
Descartada para o MVP: a densidade de links e tamanho minimo de texto.

