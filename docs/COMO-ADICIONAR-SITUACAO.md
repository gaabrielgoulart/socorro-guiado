# Como adicionar uma situação nova

Este guia vale para as duas seções do site. Nenhuma delas exige mexer no código: tudo é feito nos arquivos da pasta `conteudo/`.

## Resumo em 5 passos

1. Copie o modelo `docs/modelo-situacao.yaml` (Emergência agora) ou `docs/modelo-dia-a-dia.yaml` (Cuidados do dia a dia).
2. Salve a cópia em `conteudo/emergencia/<id>.yaml` ou `conteudo/dia-a-dia/<id>.yaml`. O `<id>` usa só letras minúsculas sem acento, números e hífen (exemplo: `sangramento-nasal`).
3. Preencha os textos e as fontes. Toda frase de orientação precisa de pelo menos uma fonte com página.
4. Em `conteudo/indice.yaml`, ache a linha da situação e acrescente `arquivo: emergencia/<id>.yaml`. Sem esse campo, o botão continua como "Em breve".
5. Rode `sh ferramentas/atualizar-sw.sh`. Ele refaz a lista de arquivos guardados para uso sem internet (`sw.js`) e aumenta a `VERSAO`.
6. Rode `node ferramentas/validar.js`. Ele confere se o YAML abre, se toda fonte está cadastrada e tem página, se os links e ilustrações existem e se há travessão ou dose no texto.

Se for um caso em que cada minuto conta, avalie incluir o `id` na lista `graves` do `conteudo/indice.yaml`, que aparece em destaque no topo.

Se for uma lesão comum em quem luta, acrescente o `id` na lista `luta` do `conteudo/indice.yaml`. A tela Lutas e treino só reúne guias que já existem, e o campo `nome` troca o nome apenas nela. Os itens de `agora` precisam de `capa`, a imagem do cartão. Quem abre um guia por essa tela vê as ilustrações com tema de luta: ponha o nome da ilustração na lista `artes` e salve a versão de luta como `ilustracoes/luta-<nome>.svg`.

Depois, abra o site, faça o caminho inteiro e confira cada "Por que fazer isso?".

## Estrutura de uma situação de Emergência agora

O modo guiado segue sempre a mesma ordem:

```
checagem de gravidade  →  passos (um por tela)  →  perguntas  →  tela final com a cor
        │
        └─ "Sim" ou "Não sei"  →  tela "Ligue 192 agora"  →  continua os passos (a cor final fica vermelha)
```

| Campo | O que é | Obrigatório |
| --- | --- | --- |
| `id` | Igual ao nome do arquivo e ao `id` em `indice.yaml` | Sim |
| `titulo` | Nome que aparece no topo de cada tela | Sim |
| `secao` | `emergencia` | Sim |
| `nao_e_este_caminho` | Aviso curto para casos parecidos que não são este | Não |
| `revisao` | `status` (rascunho ou revisado), `por` (nome do professor) e `data` | Sim |
| `ligar_primeiro` | Para situações sempre graves (ex.: picada de cobra): abre direto na tela "Ligue 192", mostra os passos e termina no vermelho. Tem `motivo` (frase da tela final) e `porque` (texto e fontes) | Não |
| `cor_minima` | A cor final nunca fica abaixo desta (`amarelo` ou `vermelho`). Tem `cor` e `motivo` (ex.: escorpião e aranha, que sempre precisam de avaliação) | Não |
| `publico` | Tela inicial que pergunta a idade. Tem `pergunta`, `porque` e `opcoes`, cada uma com `id` (`adulto`, `crianca`, `bebe`, `gravida`, `obesa`), `texto` e `detalhe`. Os passos se adaptam com `por_publico` e `so_para` (ex.: RCP e engasgo) | Não |
| `cor_padrao` e `motivo_padrao` | Cor com que a situação começa (ex.: parada cardíaca começa no vermelho) e a frase que explica essa cor na tela final | Não |
| `gravidade` | `pergunta`, lista de `sinais` (cada um com `texto` e `fontes`), `se_sim: vermelho` e `porque` | Recomendado |
| `passos` | Lista de passos, na ordem | Sim |
| `perguntas` | Perguntas que definem a cor final, com `ilustracao` opcional | Não |
| `final` | Textos para `verde`, `amarelo` e `vermelho`, `sinais_de_alerta`, `tetano` e `ver_tambem` | Sim |

### Quando usar ilustração

A imagem é opcional. Use só quando ela mostra como fazer o passo (posição das mãos, da pessoa, do material) ou quando ver ajuda a responder (tipo de corte, bolha, inchaço). Tela de sinais, de escolha da pessoa, de "Ligue 192" e tela final ficam só com texto. Na dúvida, deixe sem imagem.

* No glossário, todo termo tem uma imagem que explica a palavra. O `validar.js` acusa quando falta.
* No máximo uma imagem por tela. O `validar.js` acusa quando há mais de uma.
* A imagem deve mostrar o que o texto da tela diz, sem lesão ou cena de outra situação.
* Em situação com `publico`, todo passo com `ilustracao` precisa de uma imagem própria em `por_publico` para cada pessoa que não seja `adulto`. O `validar.js` acusa quando falta, para a imagem de adulto nunca aparecer para bebê, criança, grávida ou pessoa obesa.

### Passo

```yaml
- id: resfriar                       # nome curto, sem espaço
  texto: Coloque a queimadura embaixo de água corrente.   # ordem direta, até 12 palavras
  detalhe: "Use água da torneira, em temperatura ambiente."  # opcional, até 20 palavras
  ilustracao: resfriar.svg           # opcional, arquivo em ilustracoes/
  cronometro_min: 20                 # opcional: mostra o cronômetro
  rotulo_cronometro: Água            # opcional: nome do cronômetro quando a pessoa avança
  aviso_cronometro: "Em criança, pare se ela tremer."   # opcional
  opcional: true                     # opcional: mostra também o botão "Não se aplica, pular" (ex.: torniquete)
  pular_no_vermelho: true            # opcional: some quando a checagem inicial deu vermelho (ex.: gelo na anafilaxia)
  porque:
    texto: Justificativa em 2 a 4 frases, com termo técnico explicado entre parênteses.
    fontes:
      - { ref: AHA-PS-2024, local: "e571, rec. 1", classe: "1" }
      - { ref: SBQ-2021, local: "cap. 9, p. 77" }
```

Campos extras de passo, usados em parada cardíaca e engasgo:

```yaml
  so_para: [crianca, bebe]           # o passo só aparece para estes públicos
  por_publico:                       # troca texto, detalhe, ilustracao, metronomo ou desvio conforme a idade
    bebe: { texto: "Ponha a base de uma mão no meio do peito do bebê.", ilustracao: rcp-maos-bebe.svg }
  botao: "Não respira normalmente"   # troca o rótulo do botão principal
  texto_pular: "Não tem DEA, pular"  # troca o rótulo do botão de pular (com opcional: true)
  desvio:                            # segundo botão que muda o caminho
    texto: "Respira normalmente"
    vai_para: lateral                # id de outro passo, ou fim (tela final)
    cor: amarelo                     # opcional: cor mínima a partir daqui
    motivo: "A pessoa respirava normalmente."   # opcional: frase da tela final
    perigo: true                     # opcional: botão vermelho
    final: objeto_preso              # opcional (com cor): bloco de "final" usado no lugar do bloco da cor
  so_por_desvio: true                # o passo só é mostrado quando um desvio leva até ele
  depois: fim                        # ao tocar no botão principal, vai para a tela final (ou para o id de outro passo)
  atalho:                            # botão que abre outra situação num passo, mantendo a idade escolhida
    texto: "Abrir a RCP com o som de compressões"
    situacao: parada-cardiaca
    passo: posicionar
  ligar: { numero: "0800 722 6001", texto: "Ligar 0800 722 6001" }   # botão que disca um número de orientação
  metronomo:                         # som e vibração no ritmo das compressões
    bpm: 110
    compressoes: 30                  # pausa a cada 30 compressões quando com_sopros for true
    pausa_s: 5
    com_sopros: false                # a pessoa pode trocar na tela ("só compressões" ou "30 e 2 sopros")
    dois_socorristas: 15             # opcional: acrescenta o modo de 2 socorristas (15 e 2), usado em criança e bebê
    aviso: "Troque de pessoa a cada 2 minutos, se houver alguém."
```

### Pergunta

A cor final é a mais grave entre as respostas (vermelho > amarelo > verde). Cada opção pode ter:

* `cor`: `verde`, `amarelo` ou `vermelho`;
* `vai_para`: o `id` da próxima pergunta. Sem esse campo, segue a próxima pergunta da lista. Use `vai_para: fim` para ir direto à tela final.
* O site pula sozinho a pergunta que já não muda o destino: se nenhuma resposta dela sobe a cor que a pessoa já tem e todas seguem para o mesmo lugar, ela não aparece. Uma pergunta em que todas as respostas dão a mesma cor não serve para decidir; nesse caso use `cor_minima` com o motivo.

```yaml
- id: tamanho
  texto: Qual o tamanho da área com bolhas?
  ajuda: "Compare com a palma da mão da pessoa."   # opcional
  opcoes:
    - { texto: "Menor que a palma da mão", cor: verde }
    - { texto: "Maior que a palma da mão", cor: amarelo }
  porque: { texto: "...", fontes: [ { ref: AHA-PS-2024, local: "e572, rec. 1" } ] }
```

Quando a cor final é amarela ou vermelha, a tela final mostra logo abaixo da faixa o motivo: as respostas que levaram a essa cor. No verde não aparece motivo, porque não há nada a explicar.

Em `gravidade`, o campo opcional `intro` mostra uma frase curta antes da lista de sinais (na dengue, avisa que ela também pode ser leve).

Duas opções extras da pergunta, usadas em Doenças comuns:

* `sinais` (na pergunta): lista de sinais mostrada antes dos botões.
* `final` (na opção, junto com `cor`): bloco de `final` usado no lugar do bloco da cor. Exemplo: na dengue, o sinal de alarme é amarelo, mas manda para a UPA (`final: upa`).

### Tela final

```yaml
final:
  verde:    { o_que_fazer: [ ... ], fontes: [ ... ] }
  amarelo:  { o_que_fazer: [ ... ], fontes: [ ... ] }
  vermelho: { o_que_fazer: [ ... ], fontes: [ ... ] }
  sinais_de_alerta: { itens: [ ... ], fontes: [ ... ] }   # pode ter titulo e intro próprios
  tetano: true          # texto de alto risco de textos-gerais.yaml; "minimo" usa o de risco mínimo; ou um bloco próprio com texto e fonte
  ver_tambem: [curativo-aberto-ou-fechado]   # ids de itens de Cuidados do dia a dia
```

Cada cor pode ter `palavra` (troca o título da faixa) e `para_onde` (troca o destino no SUS) e `significado` (troca a frase abaixo do título) quando a situação pede um lugar diferente do padrão, como UPA ou hospital em vez de UBS.

O destino no SUS de cada cor e o significado das cores ficam em `conteudo/textos-gerais.yaml` e valem para todas as situações.

## Estrutura de um item de Cuidados do dia a dia

Os itens são lidos com calma, em uma página só. Campos: `titulo`, `vale_para`, `resposta` (texto curto e fontes), `termos` (glossário), `secoes` (blocos livres com `titulo`, `texto`, `itens`, `fontes` e, se quiser, `cor`), `passos` (cada um com `texto`, `detalhe` e `porque`), `troca`, `nao_vale_para`, `quando_procurar_ubs`, `sinais_de_alerta` (pode ter `intro`, a frase antes da lista), `tetano` e `ver_tambem`.

Quando a checagem inicial dá vermelho, o modo guiado mostra a tela "Ligue 192", depois só os passos que não têm `pular_no_vermelho` e vai direto para a tela final vermelha, sem as perguntas. Veja o exemplo completo em `conteudo/dia-a-dia/curativo-aberto-ou-fechado.yaml`.

## Fontes

* Termos técnicos gerais ficam em `conteudo/glossario.yaml` e aparecem na tela Glossário.
* Use só as siglas cadastradas em `conteudo/fontes.yaml`. Para uma fonte nova, acrescente um bloco nesse arquivo.
* `local` traz a página, o protocolo ou a recomendação. Na AHA-PS 2024, use a página da revista (e5xx) e o número da recomendação.
* `classe` é a classe da recomendação da AHA: 1 (recomendada), 2a (razoável), 2b (pode ser razoável).
* Quando a AHA e uma fonte brasileira concordam, cite as duas, a AHA primeiro.
* Em divergência, vale a AHA-PS 2024 para técnica e o Ministério da Saúde para fluxo no SUS, vacina e notificação. Registre a decisão no texto do `porque`.
* Não escreva nome de remédio com dose.

## Ícones e ilustrações

* Ícones da grade: chave `icone` em `indice.yaml`. Os ícones disponíveis estão em `app/icones.js`.
* Ilustrações dos passos: arquivos SVG em `ilustracoes/`, com proporção 4:3 (viewBox `0 0 400 300`) e fundo `#eef3f8`.

## Conferir antes de publicar

* [ ] O arquivo abre sem erro (o site mostra "Algo deu errado" se o YAML tiver erro de recuo).
* [ ] Cada passo, sinal e critério de cor tem fonte com página.
* [ ] Frases curtas, em português, sem travessão.
* [ ] Nenhum remédio com dose.
* [ ] O caminho completo foi testado no celular, incluindo "Sim" na checagem e cada cor final.
* [ ] `indice.yaml` atualizado (com palavras de `busca`) e `sh ferramentas/atualizar-sw.sh` rodado.
* [ ] `node ferramentas/validar.js` sem problemas.

## Seção Doenças comuns

Os arquivos ficam em `conteudo/doencas-comuns/<id>.yaml` e aparecem em `indice.yaml`, na lista `doencas_comuns`. Item com `guiado: true` (e `icone`) usa a estrutura de Emergência agora: checagem de gravidade, perguntas e cor final. Os `passos` têm `so_no_vermelho: true`, porque só servem para quem espera o 192. Item sem `guiado` usa a estrutura do dia a dia. No bloco de `final`, `unidade: ubs` deixa só o botão da UBS no mapa.

## Seção Desastres e clima

Usa as cartilhas "Como agir?" da Defesa Civil (sigla `DC-COMO-AGIR` em `fontes.yaml`). Cada arquivo fica em `conteudo/desastres/<id>.yaml` e aparece em `indice.yaml`, na lista `desastres`, com um `grupo` (`agua`, `vento`, `seco`, `terreno` ou `preparo`, nomes em `textos-gerais.yaml`). As páginas do grupo `preparo` (Prepare-se) ficam em `conteudo/prepare-se/<id>.yaml` e usam outras fontes oficiais, porque as cartilhas não detalham esses temas.

| Campo | O que é |
| --- | --- |
| `o_que_e` | Explicação curta do fenômeno, com `fontes` |
| `ilustracao` e `ilustracao_alt` | Imagem do topo e a descrição dela para leitor de tela |
| `secoes` | Lista com `momento` (`durante`, `depois`, `antes`, `prevencao` ou `recomendacoes`), `itens` e `fontes`. `titulo` é opcional e troca o título padrão do momento. `texto_final` mostra uma frase em destaque depois da lista |
| `termos` | Opcional, igual ao dos Cuidados do dia a dia |
| `limpeza` e `leptospirose` | `true` mostra os blocos de limpeza da casa e de leptospirose de `textos-gerais.yaml` (GVS v3) |
| `ligar` | Opcional. Números dos botões do topo, na ordem (`["193", "192"]`). Sem o campo, aparecem 199 e 193 |
| `recomendacoes_gerais` | `false` esconde o bloco "Em qualquer desastre", que só vale para as cartilhas |
| `ver_tambem` | Ids de outras situações do site, mostrados em "Se alguém se ferir" |

A tela mostra primeiro o que fazer durante, depois o que fazer quando passar, e só então como se preparar e prevenir.

## Quiz do Modo estudo

Cada situação pode ter um quiz curto, que aparece na página "Modo estudo" (atalho na tela inicial), no fim da tela final da situação e no fim dos itens do dia a dia. O quiz nunca aparece no meio do passo a passo, para não atrapalhar quem está atendendo.

1. Copie `docs/modelo-quiz.yaml` para `conteudo/quiz/<id>.yaml`, com o mesmo `<id>` da situação.
2. Escreva de 4 a 6 perguntas tiradas do próprio conteúdo da situação. Cada uma tem `pergunta`, `certa`, `erradas` (uma ou mais), `explicacao` e `fontes` com página.
3. Rode `sh ferramentas/atualizar-sw.sh` e `node ferramentas/validar.js`.

Não é preciso mexer em `indice.yaml`: o site encontra o quiz pelo nome do arquivo. Situação sem quiz aparece como "Em breve" na página do Modo estudo. O melhor resultado de cada quiz fica guardado só no aparelho da pessoa.
