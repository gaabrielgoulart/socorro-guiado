# Socorro Guiado

Plataforma web de primeiros socorros e cuidados com ferimentos, feita por Gabriel Goulart da Silva Barros, estudante de Enfermagem da Universidade de Brasília (UnB), campus Ceilândia, como projeto voltado à comunidade.

Versão 1.0 (dezembro de 2026), com o conteúdo completo da primeira versão:

* **Emergência agora** (modo guiado, 11 situações): sangramento forte, queimadura por calor, queimadura por produto químico, mordida de animal, picada de abelha, prego ou objeto enferrujado, corte, arranhão e ralado, torção, cisco no olho e sangramento no nariz.
* **Cuidados do dia a dia** (12 itens): cicatrização de corte, arranhão e ralado, ponta do dedo, curativo aberto ou fechado, troca de curativo, sinais de infecção, queimadura em casa, o que não colocar, vacina contra tétano, torção nos dias seguintes, quando procurar UBS, UPA ou 192, e o que acontece depois de uma mordida.
* **Lutas e treino** (bônus): fica fora da lista do início. Abre pela luva no fim da tela inicial, pela busca (por exemplo, "jiu-jitsu") ou pelo link `#luta`. É a tela que reúne as lesões comuns de quem luta (concussão, luxação, contusão, distensão, dente, nariz, tampão do dedo, orelha inchada e volta ao treino).
* Busca por palavras populares, glossário, tela de fontes e aviso legal, como usar, instalação no celular e uso sem internet.

Spray de pimenta ficou fora desta versão até haver fonte específica.

## Como o projeto está organizado

```
index.html                 página única do site
app/                       código (não tem conteúdo de saúde)
  app.js                   motor: telas, modo guiado, cronômetro, cores
  estilo.css               visual
  icones.js                ícones em SVG
  vendor/js-yaml.min.js    leitor de YAML (licença MIT)
conteudo/                  TODO o texto do site, para revisão por professores
  fontes.yaml              catálogo de fontes (siglas)
  textos-gerais.yaml       aviso legal, 192 e 193, cores, destinos no SUS, tétano
  indice.yaml              lista de situações e itens, com palavras para a busca
  glossario.yaml           termos técnicos explicados
  emergencia/*.yaml        uma situação por arquivo
  dia-a-dia/*.yaml         um item por arquivo
  quiz/*.yaml              perguntas do Modo estudo, uma situação por arquivo
ilustracoes/               desenhos dos passos (SVG)
icones/                    ícone do aplicativo
manifest.webmanifest, sw.js  instalação no celular e acesso sem internet
docs/                      guia para acrescentar situações e modelos
ferramentas/               validar.js (confere o conteúdo), atualizar-sw.sh (lista offline), gerar-previa.sh
```

O professor pode ler e comentar os arquivos de `conteudo/` sem abrir o site. Cada passo cita a sigla da fonte e a página.

## Acrescentar uma situação

Veja [docs/COMO-ADICIONAR-SITUACAO.md](docs/COMO-ADICIONAR-SITUACAO.md).

## Rodar no computador

O site precisa ser aberto por um servidor (o navegador não lê os arquivos YAML direto do disco):

```
npx http-server -p 8080
```

Depois abra `http://localhost:8080`.

## Pré-visualização no Claude

A pré-visualização no Claude não serve arquivos `.yaml`. Rode `sh ferramentas/gerar-previa.sh`: ele cria a pasta `previa/` com cada YAML copiado com final `.txt`, e o site usa essa cópia quando não acha o `.yaml`.

## Publicação no GitHub Pages

1. Crie um repositório público no GitHub (por exemplo, `socorro-guiado`) e envie todos os arquivos desta pasta para a raiz.
2. No repositório, abra Settings, Pages. Em Source, escolha "Deploy from a branch", a branch `main` e a pasta `/ (root)`. Salve.
3. Em alguns minutos o site fica em `https://SEU-USUARIO.github.io/socorro-guiado/`. O arquivo `.nojekyll` já está na raiz.
4. Abra o endereço no celular e instale (Chrome: Instalar app; iPhone: Compartilhar, Adicionar à Tela de Início).

Sempre que mudar algum arquivo, rode `sh ferramentas/atualizar-sw.sh` antes de enviar, para os celulares baixarem a versão nova.
