# auto-pf – Situação atual da transcrição automática (29/12/2026)

Resumo para continuar o trabalho em outra conversa com o Claude.

## Onde está o app
- Repositório: github.com/MahpaLon/auto-pf (ramo main), publicado pelo GitHub Pages.
- Versão atual: **0.14.6** (29/12/2026). Arquivos: index.html, sw.js (cache auto-pf-v36), manual.html, transcricao-worker.js, infracoes.json, manifest.json e ícones.
- **Importante:** antes de pedir qualquer melhoria, baixe do GitHub o index.html, o sw.js e o manual.html atuais (ou envie o link do repositório). Se partir de uma cópia anterior à 0.9.9, a transcrição automática é apagada.

## O que foi feito (0.9.9 e 0.9.10)
- Transcrição automática das entrevistas no próprio celular, opcional, em ⚙ › Transcrição das entrevistas.
- Pacotes: Rápido (whisper-base, ~80 MB) ou Mais preciso (whisper-small, ~250 MB). Instala uma vez por aparelho, com Wi-Fi; depois funciona sem internet.
- Ao parar a gravação, a transcrição começa sozinha. Gravações importadas de outro celular têm o botão "Transcrever automaticamente".
- 0.9.10: corrigiu o layout que quebrava depois da transcrição (o código SHA-256 longo alargava a tela).
- Testado no iPhone em 28/12/2026: funcionou com e sem internet.

## Decisões tomadas
1. Só processador local (WASM). A aceleração gráfica (WebGPU) deu erro no celular e ficou de fora para todos.
2. Antes de instalar, cada usuário escolhe: continuar com o Gravador do celular ou instalar o pacote. Quem não escolheu vê a pergunta ao terminar a primeira gravação.
3. O Gravador do celular continua sempre disponível, como alternativa se a transcrição automática falhar.
4. O texto da transcrição automática não pode ser editado (evitar alegação de fraude ou conflito com o hash). Sai no PDF de anexos com data, pacote e SHA-256 do texto.
5. A transcrição do Gravador fica em campo separado, que só aceita colar (botão "Colar do Gravador"), sem digitação.
6. O pedido ao Copilot usa a transcrição do Gravador, se tiver sido colada; senão, a automática.

## Como funciona por dentro (para quem for alterar o código)
- transcricao-worker.js: Transformers.js 3.8.1 (jsDelivr), modelos onnx-community/whisper-base e whisper-small, device wasm, dtype q8; corta o áudio em trechos de até 30 s no ponto mais silencioso; uma gravação por vez.
- sw.js: guarda no cache auto-pf-asr os arquivos da biblioteca (jsDelivr) e do modelo (Hugging Face), para uso sem internet; o activate preserva auto-pf-asr e auto-pf-ocr.
- index.html: escolha salva no aparelho (localStorage trMode, trModel, trOn), fora da configuração exportável. Nos anexos: transAuto (texto automático), transAutoInfo (data, pacote, hashes), trans e transFonte (texto colado do Gravador). Nos termos (declarações e entrevista): ident.N.trans é o texto colado do Gravador; o automático vem das gravações vinculadas à pessoa.

## Rodada de 29/12/2026
- Removida a página de teste antiga (teste-transcricao.html e teste-transcricao-worker.js). O app não mudou: continua na 0.9.10.
- Este resumo passou a ficar no repositório (RESUMO.md).

## Pendente para a próxima mudança
- Bancos: o usuário vai enviar um relatório novo do GESP para conferir leitura, itens e layout.

## 0.14.6 (30/12/2026)
- NOVIDADES: nenhuma versão pode ser omitida. Versões seguidas do mesmo tema ficam em uma linha com o intervalo, ex.: "0.14.2 a 0.14.6 – Ajustes de redação" (pedido do usuário).

## 0.14.5 (30/12/2026)
- NOVIDADES: a lista não menciona o próprio histórico. As versões 0.14.3 e 0.14.4 só mexeram nela e foram reunidas na 0.14.5 ("Ajustes de redação"). Mudança só de texto entra como "Ajustes de redação"; se houver várias seguidas, reunir em uma linha com o intervalo (ver 0.14.6).

## 0.14.4 (30/12/2026)
- Histórico de versões do app (NOVIDADES): constam TODAS as etapas, cada uma com uma frase curta dizendo só o que mudou. O usuário quer que o trabalho feito fique visível para quem usa o app. Seguir esse padrão em toda versão nova; detalhes só neste arquivo.

## 0.14.3 (29/12/2026)
- Histórico de versões do app (NOVIDADES) resumido. Padrão substituído na 0.14.4.

## 0.14.2 (29/12/2026)
- Texto: "(a – i)" nos itens complementares de bancos, para evitar a cacofonia.

## 0.14.1 (29/12/2026)
- Bancos: o que o relatório antigo do GESP traz fora da IN 340 (porta com detector de metais, cabine) não é lido nem mostrado, nem para consulta.
- Teste do alarme: manter o texto "Acionamento do alarme pelo vigilante" (decisão do usuário; importa para eventuais ACIs).

## 0.14.0 (29/12/2026)
- Bancos: não há mais anexo de texto. Cada item traz "Previsto no plano de segurança", "Verificado na vistoria" e o resultado, como no relatório do GESP. Os itens seguem só a IN 340. Até 6 páginas é aceitável.
- Seções I (obrigatórios) e II (produtos controlados). Itens a e b citam armas e munições; o item a mostra as quantidades. Item f (AMPO) aceita "Não se aplica".
- Portaria nº 11/2022-CGCSP/DIREX/PF (alterada pela nº 13/2022) segue válida no que não contraria a IN 340: teste do alarme (arts. 9º e 10, §§ 1º e 2º) e 5 minutos para acesso (art. 7º), citados no relatório.
- Leitura do GESP por foto: ignora os campos em branco de cada item, o ruído das bordas e a seção "Informações Complementares".

## 0.13.0 (29/12/2026)
- Bancos (processo e ofício): teste do alarme dentro do item 4 e quesitos do CFTV dentro do item 6, como no original. O Anexo A deixou de existir.
- O antigo Anexo B passou a se chamar "ANEXO – EMPRESA DE SEGURANÇA" (pedido do usuário). O conteúdo não mudou: dados do plano e verificações dos itens 1 a 9, só quando há irregularidade.
- Base legal de cada item na tabela IFART (arts. 145 a 150 para os itens 1 a 9; art. 173 e outros para os itens a – i). A estrutura dos itens não mudou.
- Sem correspondência no texto da IN 340: prazos do teste do alarme (30 e 3 minutos) e placa com telefone de emergência (item 8). Mantidos.

## 0.12.2 (29/12/2026)
- Decisão do usuário: "veículos especiais blindados" saiu do item 5.1 de Transporte de Valores (o art. 7º da IN não os cita). No Serviço Orgânico (item 4.1) permanece, com base no art. 41, IV, d.

## 0.12.1 (29/12/2026)
- Regra: nas fiscalizações de processos NÃO há recusa de assinatura nem testemunhas, porque a vistoria é pedida pela própria empresa. Vale só para as de ofício e a clandestina.
- Regra: nas fiscalizações de processos vale sempre o número original do processo (tela, PDFs, anexos, termos e nomes de arquivo). O número gerado pelo app é só interno. Sem o número, o arquivo sai como "Proc_numero_nao_informado" e o app avisa a pendência.
- Conferido nos 11 modelos de processos.

## 0.12.0 (29/12/2026)
- Modelos em papel recebidos: transporte de valores, segurança privada e escola de formação. Serviram só para o layout; os itens do app já seguiam a IN 340/2026.
- Layout do formulário oficial (procPages, ramo "frm") em todos os relatórios de processos, menos o carro-forte, e nos de instituições financeiras (processo e ofício). Bancos: conteúdo mantido, só o layout mudou.
- Função item: pergunta, opções ( X ) e justificativa. Função ciente: notificação e dados do representante.
- Itens conferidos com o texto oficial da IN (arts. 6º, 7º, 19, 20, 21, 41, 78, 80 e 168 a 171). Ajustadas só as referências de artigos nos títulos.
- Decisão: a blindagem do carro-forte (art. 78, I a IV) é verificada no processo e NÃO entra no relatório de vistoria. Não incluir.
- Item 5.1 de Transporte de Valores: resolvido na 0.12.2.
- Leitura (parseProc): sufixo do processo (2025/123456_3), telefone na linha de baixo do endereço e tipo de empresa com a OMP manuscrita sobreposta. Testado com as três fotos reais.

## 0.11.0 (29/12/2026)
- Decisão: o layout do carro-forte NÃO vale para as demais fiscalizações (ver o layout próprio na 0.12.0).
- Decisão: somente CPF, sem RG, em telas, leitura, PDFs e pedidos ao Copilot. Exceção: a lista de conferência PLD 1 cita RG porque descreve o cadastro exigido da empresa pela IN 196/2021.
- Carro-forte: o formulário em papel está desatualizado; vale a redação pela IN 340/2026. Conferido na 0.12.0.
- Policiais da unidade: CFG.rol (nome, mat, cargo, pad), vai na exportação da configuração. polPad preenche os documentos novos.
- Fila: cada fiscalização tem S.did; as guardadas ficam no IndexedDB "auto" (versão 2), depósito "d"; a aberta fica no localStorage "draft". Cada anexo tem o campo doc. dbAll traz só os da aberta; dbTodos traz todos.
- Fiscalização preparada (S.prep): "Iniciar agora" atualiza número, data e hora.
- Backup .autopf: "AUTOPF1", tamanho do índice, índice JSON e anexos em sequência, conferidos por SHA-256 na restauração. Sem senha.

## 0.10.0 (29/12/2026)
- Finalidade do app: substituir o papel. Não gera processos; a numeração só vincula documentos até a juntada no sistema oficial.
- (A tabela em uma página vale só para o carro-forte.) Layout compacto: renderProc/procPages em index.html. Testa letras de 21 a 18 px e usa a maior que dá o menor número de páginas. Carro-forte em 1 página.
- Cabeçalho das fiscalizações de processos: linhas 1 e 2 e "SUPERINTENDÊNCIA REGIONAL - UF" (função cabec; UF do final da sigla, em UFdoc). Vale também para os anexos e termos de declarações desses processos. As de ofício e a clandestina mantêm as 5 linhas.
- Copilot: rsPrompt (resumo "QUE,"), ctxDados (dados qualificados), cpAbrir (painel com abrir o Copilot e enviar até 3 arquivos). Resposta entra por "Colar resumo do Copilot" ou "Colar resposta do Copilot".
- Copilot dentro do app: não feito. Exige registro do app na Microsoft com aprovação do administrador e licença por usuário.
- Assinatura em tela cheia (sgAbrir): o quadro é desenhado deitado, sem depender da rotação do aparelho.
- Escanear documento (scStart): cantos ajustáveis, correção de perspectiva e limpeza de sombras (limparFoto), sem biblioteca externa.
- CNPJ não lido em foto: o leitor perdia a pontuação. acharCnpj tolera isso e só aceita com dígito verificador correto.
- Manual reescrito nas partes de instalação, configuração e uso.

## Forma de trabalho
- Ler este resumo e os arquivos atuais do repositório antes de alterar.
- Publicar no ramo main depois de cada alteração.
- Atualizar este resumo ao final de cada rodada.
- Próximo passo: aguardar o retorno do uso em campo.

## Ideias de melhoria já levantadas (não feitas)
- Um único pedido ao Copilot com todos os entrevistados, colando a resposta uma vez e distribuindo em cada termo.
