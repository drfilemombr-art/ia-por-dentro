# EP04 — notas de precisão (o áudio NÃO foi alterado)

Transcrição conferida com faster-whisper (medium, pt): a fala corresponde ao roteiro, palavra por palavra.

## Pontos que valem uma regravação (ou um ajuste no texto do próximo episódio)

1. **"…e escolhe a mais provável."** (≈ 27,4 s)
   Simplificação. Escolher sempre a mais provável é só um modo de geração (decodificação "gulosa"); os assistentes costumam **sortear** entre as opções mais prováveis (temperatura/amostragem). O próprio EP05 ("por que a mesma pergunta dá respostas diferentes") depende disso, então a frase pode soar contraditória depois.
   Sugestão: *"…transforma em probabilidades e, em geral, escolhe entre as mais prováveis."*

2. **"Segundo a própria OpenAI, os testes que avaliam esses modelos premiam o chute."** (≈ 38–43 s)
   O texto da OpenAI (set/2025) fala da **maioria** dos testes/benchmarks usados, que pontuam de forma binária (acerto = 1; erro ou "não sei" = 0). "Os testes" generaliza um pouco.
   Sugestão: *"…a maioria dos testes que avaliam esses modelos premia o chute."*

3. **"Na síndrome de Korsakoff, o paciente preenche lacunas da memória com relatos falsos."** (≈ 6–10 s)
   Correto como descrição clássica, mas nem todo paciente com Korsakoff confabula o tempo todo (é mais marcante em certas fases). Menor; opcional.
   Sugestão: *"…o paciente pode preencher lacunas da memória com relatos falsos."*

## Fontes citadas na tela (confira antes de publicar)
- OpenAI, "Why language models hallucinate", setembro de 2025 (post + artigo de Kalai et al.). Tenho boa confiança de que existe com esse título e data, mas confira o link.
- Smith AL, Greaves F, Panch T. "Hallucination or Confabulation? Neuroanatomy as metaphor in Large Language Models". PLOS Digital Health, 2023. Não consegui verificar online daqui; confira título/volume.

## O que é ilustrativo no vídeo
- Campo de 12.000 peças, alturas, barras do softmax (sem percentuais), candidatos dos rankings ("Moreira", "Tavares", "Rev Clín Hosp", "J Bras Cuid Int", "2019", "2022"): tudo ilustrativo, rotulado na tela.
- A referência "Ribeiro AL, Matos P. … Rev Bras Med Crít. 2021" é fictícia e aparece sempre com o aviso.
- Cérebro: malha real FreeSurfer fsaverage5 (hemisfério esquerdo); o direito é o espelho do esquerdo (dito na tela). O brilho "circuito da memória" é uma posição aproximada na linha média, sem precisão anatômica.
