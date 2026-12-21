/* Service worker do Socorro Guiado: guarda o site no aparelho para funcionar sem internet.
   Ao acrescentar um arquivo de conteúdo ou ilustração, inclua o caminho em ARQUIVOS
   e aumente o número da VERSAO, para que os aparelhos baixem a versão nova. */
var VERSAO = 'socorro-guiado-v12';
var ARQUIVOS = [
  './',
  'index.html',
  'manifest.webmanifest',
  'app/app.js',
  'app/estilo.css',
  'app/icones.js',
  'app/vendor/js-yaml.min.js',
  'conteudo/desastres/alagamento.yaml',
  'conteudo/desastres/baixa-umidade.yaml',
  'conteudo/desastres/barragem.yaml',
  'conteudo/desastres/chuvas-intensas.yaml',
  'conteudo/desastres/deslizamento.yaml',
  'conteudo/desastres/enxurrada.yaml',
  'conteudo/desastres/granizo.yaml',
  'conteudo/desastres/incendio-florestal.yaml',
  'conteudo/desastres/inundacao.yaml',
  'conteudo/desastres/onda-de-calor.yaml',
  'conteudo/desastres/tornado.yaml',
  'conteudo/desastres/vendaval.yaml',
  'conteudo/dia-a-dia/arranhei-ralei.yaml',
  'conteudo/dia-a-dia/cortei-ha-dias.yaml',
  'conteudo/dia-a-dia/curativo-aberto-ou-fechado.yaml',
  'conteudo/dia-a-dia/depois-da-mordida.yaml',
  'conteudo/dia-a-dia/ferida-infeccionou.yaml',
  'conteudo/dia-a-dia/o-que-nao-colocar.yaml',
  'conteudo/dia-a-dia/ponta-do-dedo.yaml',
  'conteudo/dia-a-dia/quando-procurar.yaml',
  'conteudo/dia-a-dia/queimadura-em-casa.yaml',
  'conteudo/dia-a-dia/torci-o-pe.yaml',
  'conteudo/dia-a-dia/trocar-curativo.yaml',
  'conteudo/dia-a-dia/vacina-tetano.yaml',
  'conteudo/emergencia/arranhao-ralado.yaml',
  'conteudo/emergencia/cisco-olho.yaml',
  'conteudo/emergencia/corte.yaml',
  'conteudo/emergencia/entorse.yaml',
  'conteudo/emergencia/mordida-animal.yaml',
  'conteudo/emergencia/picada-abelha.yaml',
  'conteudo/emergencia/picada-aranha.yaml',
  'conteudo/emergencia/picada-cobra.yaml',
  'conteudo/emergencia/picada-escorpiao.yaml',
  'conteudo/emergencia/prego-enferrujado.yaml',
  'conteudo/emergencia/queimadura-quimica.yaml',
  'conteudo/emergencia/queimadura-termica.yaml',
  'conteudo/emergencia/sangramento-intenso.yaml',
  'conteudo/emergencia/sangramento-nasal.yaml',
  'conteudo/fontes.yaml',
  'conteudo/glossario.yaml',
  'conteudo/indice.yaml',
  'conteudo/textos-gerais.yaml',
  'icones/icone-192.png',
  'icones/icone-512.png',
  'icones/icone.svg',
  'ilustracoes/abelha.svg',
  'ilustracoes/adornos.svg',
  'ilustracoes/afastar.svg',
  'ilustracoes/alagamento.svg',
  'ilustracoes/aranha.svg',
  'ilustracoes/baixa-umidade.svg',
  'ilustracoes/barragem.svg',
  'ilustracoes/chuvas-intensas.svg',
  'ilustracoes/cobertor.svg',
  'ilustracoes/cobra-parado.svg',
  'ilustracoes/cobra.svg',
  'ilustracoes/cobrir.svg',
  'ilustracoes/copo-olho.svg',
  'ilustracoes/curativo.svg',
  'ilustracoes/deslizamento.svg',
  'ilustracoes/dia-arranhei-ralei.svg',
  'ilustracoes/dia-cortei-ha-dias.svg',
  'ilustracoes/dia-curativo-aberto-ou-fechado.svg',
  'ilustracoes/dia-depois-da-mordida.svg',
  'ilustracoes/dia-ferida-infeccionou.svg',
  'ilustracoes/dia-o-que-nao-colocar.svg',
  'ilustracoes/dia-ponta-do-dedo.svg',
  'ilustracoes/dia-quando-procurar.svg',
  'ilustracoes/dia-queimadura-em-casa.svg',
  'ilustracoes/dia-torci-o-pe.svg',
  'ilustracoes/dia-trocar-curativo.svg',
  'ilustracoes/dia-vacina-tetano.svg',
  'ilustracoes/enfaixar.svg',
  'ilustracoes/enxurrada.svg',
  'ilustracoes/escorpiao.svg',
  'ilustracoes/escovar-po.svg',
  'ilustracoes/ferrao.svg',
  'ilustracoes/gelo.svg',
  'ilustracoes/granizo.svg',
  'ilustracoes/incendio-florestal.svg',
  'ilustracoes/inundacao.svg',
  'ilustracoes/lavar-olho.svg',
  'ilustracoes/lavar-sabao.svg',
  'ilustracoes/lente.svg',
  'ilustracoes/luvas.svg',
  'ilustracoes/nao-amarrar.svg',
  'ilustracoes/nao-assoar.svg',
  'ilustracoes/nao-esfregar.svg',
  'ilustracoes/nao-passar-quimica.svg',
  'ilustracoes/nao-passar-ralado.svg',
  'ilustracoes/nao-passar.svg',
  'ilustracoes/nariz.svg',
  'ilustracoes/objeto-cravado.svg',
  'ilustracoes/observar.svg',
  'ilustracoes/olho.svg',
  'ilustracoes/onda-de-calor.svg',
  'ilustracoes/parte-amputada.svg',
  'ilustracoes/pata.svg',
  'ilustracoes/pressionar.svg',
  'ilustracoes/repouso.svg',
  'ilustracoes/resfriar.svg',
  'ilustracoes/termo-anafilaxia.svg',
  'ilustracoes/termo-antisseptico.svg',
  'ilustracoes/termo-avulsao.svg',
  'ilustracoes/termo-choque.svg',
  'ilustracoes/termo-ciatox.svg',
  'ilustracoes/termo-cornea.svg',
  'ilustracoes/termo-fratura.svg',
  'ilustracoes/termo-hemorragia.svg',
  'ilustracoes/termo-hipotermia.svg',
  'ilustracoes/termo-isquemia.svg',
  'ilustracoes/termo-queimadura-1-grau.svg',
  'ilustracoes/termo-queimadura-2-grau.svg',
  'ilustracoes/termo-queimadura-3-grau.svg',
  'ilustracoes/termo-tetano.svg',
  'ilustracoes/tornado.svg',
  'ilustracoes/torniquete.svg',
  'ilustracoes/unidade.svg',
  'ilustracoes/vacina.svg',
  'ilustracoes/vendaval.svg'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSAO).then(function (c) { return c.addAll(ARQUIVOS); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (nomes) {
    return Promise.all(nomes.filter(function (n) { return n !== VERSAO; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});

/* Rede primeiro, para o conteúdo revisado chegar logo; sem internet, usa a cópia guardada. */
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(function (r) {
      var copia = r.clone();
      caches.open(VERSAO).then(function (c) { c.put(e.request, copia); });
      return r;
    }).catch(function () {
      return caches.match(e.request, { ignoreSearch: true });
    })
  );
});
