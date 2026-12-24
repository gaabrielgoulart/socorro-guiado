/* Socorro Guiado: motor do site.
   Este arquivo não tem conteúdo de saúde. Todo o texto vem dos arquivos em conteudo/.
   Para acrescentar uma situação, veja docs/COMO-ADICIONAR-SITUACAO.md. */
(function () {
  'use strict';

  var dados = { fontes: {}, textos: {}, indice: {} };
  var cache = {};
  var tela = document.getElementById('tela');
  var dialogo = document.getElementById('porque');
  var chip = document.getElementById('cronochip');
  var GRAVIDADE_COR = { verde: 1, amarelo: 2, vermelho: 3 };

  /* ---------- utilidades ---------- */
  function esc(t) {
    return String(t == null ? '' : t)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function carregarYaml(caminho) {
    if (cache[caminho]) return Promise.resolve(cache[caminho]);
    // A pré-visualização no Claude não serve arquivos .yaml; nela, cada YAML tem uma cópia com final .txt.
    function buscar(url) {
      return fetch(url, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(); return r.text(); });
    }
    return buscar('conteudo/' + caminho).catch(function () {
      return buscar('conteudo/' + caminho + '.txt');
    }).catch(function () {
      throw new Error('Não foi possível abrir ' + caminho);
    }).then(function (txt) {
      var obj = jsyaml.load(txt);
      cache[caminho] = obj;
      return obj;
    });
  }
  function mmss(ms) {
    var s = Math.max(0, Math.ceil(ms / 1000));
    var m = Math.floor(s / 60);
    s = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }
  function botaoVoltar(rotulo) {
    return '<button type="button" class="voltar" data-acao="voltar">' + icone('voltar') + esc(rotulo || 'Voltar') + '</button>';
  }
  function rodape(html) {
    return '<div class="rodape-acao"><div>' + html + '</div></div>';
  }
  function mostrar(html) {
    tela.innerHTML = html;
    atualizarFaixaTempo(); // já entra com a tela, para nada mudar de lugar depois
    atualizarAvisoVersao();
    botaoMais.hidden = true;
    window.scrollTo(0, 0);
    tela.focus({ preventScroll: true });
  }
  /* Encaixa a tela do guia: o rodapé fixo nunca pode cobrir a frase, o detalhe, a lista de sinais ou o cronômetro.
     Primeiro diminui a ilustração; se ainda não couber, os botões descem para depois do texto e
     aparece o botão "Ver o resto". */
  var botaoMais = document.getElementById('ver-mais');
  function encaixar() {
    var rod = tela.querySelector('.rodape-acao');
    botaoMais.hidden = true;
    if (!rod || !guia) return;
    var img = tela.querySelector('.ilus');
    rod.classList.remove('solto');
    if (img) { img.style.maxHeight = ''; img.hidden = false; }
    var alvos = tela.querySelectorAll('.frase, .frase + .detalhe, .sinais, .ligar, .btn-ligar-passo, .crono');
    var rolado = window.scrollY;
    var fim = alvos[alvos.length - 1].getBoundingClientRect().bottom + rolado;
    var sobra = fim + 8 - rod.getBoundingClientRect().top;
    if (sobra > 0 && img) {
      var alt = img.getBoundingClientRect().height;
      var nova = Math.max(Math.min(alt, 88), alt - sobra);
      img.style.maxHeight = nova + 'px';
      sobra -= alt - nova;
    }
    if (sobra > 0) {
      rod.classList.add('solto');
      // Tela muito baixa (letra ampliada): a frase vale mais que a ilustração.
      if (img) img.hidden = window.innerHeight < 480;
    }
    atualizarMais();
  }
  function atualizarMais() {
    var rod = tela.querySelector('.rodape-acao.solto');
    botaoMais.hidden = !rod || rod.getBoundingClientRect().top < window.innerHeight - 70;
  }
  function mostrarGuia(html) { mostrar(html); encaixar(); }
  window.addEventListener('scroll', atualizarMais, { passive: true });
  window.addEventListener('resize', encaixar);
  botaoMais.addEventListener('click', function () { window.scrollBy({ top: window.innerHeight * 0.55, behavior: 'smooth' }); });
  /* Aviso de versão nova: nunca aparece no meio de um atendimento nem de um quiz, só quando a pessoa sai deles. */
  var versaoNova = false;
  var avisoVersao = document.getElementById('aviso-versao');
  function atualizarAvisoVersao() { avisoVersao.hidden = !versaoNova || !!guia || !!quiz; }
  document.getElementById('versao-atualizar').addEventListener('click', function () { location.reload(); });
  document.getElementById('versao-depois').addEventListener('click', function () { versaoNova = false; atualizarAvisoVersao(); });
  function itemDoIndice(id) {
    var listas = [['emergencia', dados.indice.emergencia || []], ['dia-a-dia', dados.indice.dia_a_dia || []], ['desastres', dados.indice.desastres || []], ['doencas-comuns', dados.indice.doencas_comuns || []]];
    for (var i = 0; i < listas.length; i++) {
      for (var j = 0; j < listas[i][1].length; j++) {
        if (listas[i][1][j].id === id) return { secao: listas[i][0], item: listas[i][1][j] };
      }
    }
    return null;
  }

  /* ---------- fontes e painel "Por que fazer isso?" ---------- */
  function textoFonte(f) {
    var cat = dados.fontes[f.ref];
    var sigla = cat ? cat.sigla : f.ref;
    var t = sigla + (f.local ? ', ' + f.local : '');
    if (f.classe) t += ' (classe ' + f.classe + ')';
    return t;
  }
  function htmlFontes(lista) {
    return (lista || []).map(function (f) {
      var cat = dados.fontes[f.ref] || {};
      return '<div class="fonte-item"><b>' + esc(cat.sigla || f.ref) + '</b>' +
        (f.local ? ', ' + esc(f.local) : '') +
        (f.classe ? '. Classe da recomendação: ' + esc(f.classe) : '') +
        (cat.titulo ? '<br>' + esc(cat.titulo) + (cat.publicacao ? '. ' + esc(cat.publicacao) : '') + (cat.edicao ? ' (' + esc(cat.edicao) + ')' : '') : '') +
        '</div>';
    }).join('');
  }
  var temClasse = function (lista) { return (lista || []).some(function (f) { return f.classe; }); };
  function abrirPorque(porque, titulo, fechar) {
    if (!porque) return;
    // Sem justificativa, o painel mostra só a fonte, com o título "Fonte".
    var soFonte = !porque.texto;
    document.getElementById('porque-titulo').textContent = soFonte ? 'Fonte' : (titulo || 'Por que fazer isso?');
    document.getElementById('porque-fechar').textContent = fechar || 'Fechar e voltar ao passo';
    document.getElementById('porque-corpo').innerHTML =
      (soFonte ? '' : '<p>' + esc(porque.texto) + '</p><h3>Fontes</h3>') + htmlFontes(porque.fontes) +
      (temClasse(porque.fontes) ? '<p class="classe-nota">Classe da recomendação da AHA: 1 = recomendada; 2a = razoável; 2b = pode ser razoável; 3 = não fazer, porque não traz benefício ou faz mal.</p>' : '');
    if (dialogo.showModal) dialogo.showModal(); else dialogo.setAttribute('open', '');
  }
  // Bônus Lutas e treino: quem entrou pela tela #luta vê as artes de luta e volta para ela ao sair do guia.
  var naLuta = false;
  try { naLuta = sessionStorage.getItem('sg-luta') === '1'; } catch (e) { /* sem armazenamento */ }
  function marcarLuta(sim) {
    naLuta = sim;
    try { if (sim) sessionStorage.setItem('sg-luta', '1'); else sessionStorage.removeItem('sg-luta'); } catch (e) { /* idem */ }
  }
  // A lista "artes" do indice.yaml diz quais ilustrações têm versão de luta (arquivo luta-<nome>).
  function arte(nome) {
    var artes = (dados.indice.luta || {}).artes || [];
    return naLuta && artes.indexOf(nome) >= 0 ? 'luta-' + nome : nome;
  }
  function inicioAtual() { return naLuta ? '#luta' : '#inicio'; }
  // Ilustração da tela: no máximo uma, e só quando ajuda a fazer o passo ou a responder.
  function htmlIlus(nome, classe) {
    if (!nome) return '';
    return '<img class="ilus' + (classe ? ' ' + classe : '') + '" src="ilustracoes/' + esc(arte(nome)) + '" alt="" onerror="this.remove()">';
  }
  function fecharPorque() {
    if (dialogo.close) dialogo.close(); else dialogo.removeAttribute('open');
  }
  document.getElementById('porque-fechar').addEventListener('click', fecharPorque);
  dialogo.addEventListener('click', function (e) { if (e.target === dialogo) fecharPorque(); });

  /* ---------- tela acesa (Wake Lock) ---------- */
  var trava = null;
  var querTela = false;
  function manterTelaAcesa(sim) {
    querTela = sim;
    if (sim && 'wakeLock' in navigator && !trava) {
      navigator.wakeLock.request('screen').then(function (t) {
        trava = t;
        t.addEventListener('release', function () { trava = null; });
      }).catch(function () {});
    }
    if (!sim && trava) { trava.release().catch(function () {}); trava = null; }
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible' && querTela) manterTelaAcesa(true);
  });

  /* ---------- cronômetro ---------- */
  var crono = null; // { passoId, total, restante, rodando, inicio, avisou }
  var tique = null;
  function cronoRestante() {
    if (!crono) return 0;
    return crono.rodando ? crono.restante - (Date.now() - crono.inicio) : crono.restante;
  }
  function bip() {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      var ctx = new Ctx();
      [0, 0.45, 0.9].forEach(function (t) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = 880; o.connect(g); g.connect(ctx.destination);
        g.gain.setValueAtTime(0.25, ctx.currentTime + t);
        o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.3);
      });
    } catch (e) { /* sem som disponível */ }
    if (navigator.vibrate) navigator.vibrate([400, 200, 400, 200, 400]);
  }
  function atualizarCrono() {
    if (!crono) { atualizarFaixaTempo(); return; }
    var r = cronoRestante();
    if (r <= 0 && crono.rodando) {
      crono.rodando = false; crono.restante = 0;
      if (!crono.avisou) { crono.avisou = true; bip(); }
    }
    var saida = document.getElementById('crono-saida');
    var caixa = document.getElementById('crono-caixa');
    if (saida) {
      saida.textContent = mmss(r);
      caixa.classList.toggle('fim', r <= 0);
      var bInicio = document.getElementById('crono-inicio');
      var bPausa = document.getElementById('crono-pausa');
      bInicio.textContent = r <= 0 ? 'Tempo completo' : (crono.rodando ? 'Contando...' : (crono.restante < crono.total ? 'Continuar' : 'Começar'));
      bInicio.disabled = crono.rodando || r <= 0;
      bPausa.disabled = !crono.rodando;
      var prox = document.getElementById('btn-proximo');
      if (prox) prox.textContent = r > 0 && r < crono.total ? 'Feito, próximo (faltam ' + mmss(r) + ')' : 'Feito, próximo';
    }
    atualizarFaixaTempo();
  }
  /* Faixa do tempo: fica logo abaixo da barra do 192 enquanto o cronômetro ou o som da RCP continua em outro passo.
     Ocupa espaço próprio na tela, para nunca cobrir os botões "Voltar" e "Sair".
     Contando, mostra só "Pausar"; pausada, mostra "Continuar" e "Fechar". */
  var chipTexto = document.getElementById('chip-texto');
  var chipPausa = document.getElementById('chip-pausa');
  var chipFechar = document.getElementById('chip-fechar');
  var chipEstado = '';
  function trocarTexto(el, t) { if (el.textContent !== t) el.textContent = t; }
  function donoDaFaixa() {
    if (metro && !metro.fechado && metroTempo() > 0) return metro;
    if (crono && !crono.fechado && (crono.rodando || crono.restante < crono.total)) return crono;
    return null;
  }
  function atualizarFaixaTempo() {
    var dono = donoDaFaixa();
    var noPasso = document.getElementById(dono === metro ? 'metro-caixa' : 'crono-caixa');
    var visivel = !!dono && !noPasso, troca = false, acabou = false;
    if (visivel) {
      if (dono === metro) {
        troca = !!metro.avisoAte && Date.now() < metro.avisoAte;
        trocarTexto(chipTexto, 'RCP ' + mmss(metroTempo()) + (troca ? ': troque quem comprime' : ''));
      } else {
        acabou = cronoRestante() <= 0;
        trocarTexto(chipTexto, crono.rotulo + ': ' + (acabou ? 'tempo completo' : mmss(cronoRestante())));
      }
      trocarTexto(chipPausa, dono.rodando ? 'Pausar' : 'Continuar');
      chipPausa.hidden = acabou;
      chipFechar.hidden = dono.rodando;
    }
    chip.hidden = !visivel;
    // A faixa mudou de altura: encaixa de novo a tela do passo.
    var estado = [visivel, visivel && dono.rodando, troca, acabou].join();
    if (estado !== chipEstado) { chipEstado = estado; encaixar(); }
  }
  chipPausa.addEventListener('click', function () {
    var dono = donoDaFaixa();
    if (!dono) return;
    if (dono === metro) return metro.rodando ? metroPausar() : metroIniciar();
    return crono.rodando ? cronoPausar() : cronoIniciar();
  });
  chipFechar.addEventListener('click', function () {
    var dono = donoDaFaixa();
    if (dono) dono.fechado = true;
    atualizarFaixaTempo();
    tela.focus({ preventScroll: true });
  });
  function cronoIniciar() {
    if (crono && !crono.rodando && cronoRestante() > 0) { crono.rodando = true; crono.fechado = false; crono.inicio = Date.now(); }
    atualizarCrono();
  }
  function cronoPausar() {
    if (crono && crono.rodando) { crono.restante = cronoRestante(); crono.rodando = false; }
    atualizarCrono();
  }
  function iniciarTique() {
    if (!tique) tique = setInterval(atualizarCrono, 250);
  }
  function pararCrono() {
    crono = null;
    clearInterval(tique); tique = null;
    atualizarFaixaTempo();
  }

  /* ---------- metrônomo de compressões (RCP) ----------
     Toca um bipe por compressão no ritmo do passo (campo "metronomo" do YAML).
     No modo com sopros, depois de "compressoes" batidas faz uma pausa de "pausa_s" segundos para os sopros.
     Continua tocando enquanto a pessoa avança os passos, até sair da situação. */
  var metro = null;
  var audio = null;
  function relogio() { return audio ? audio.currentTime : performance.now() / 1000; }
  function tom(t, freq, dur, vol) {
    if (!audio) return;
    var o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = freq; o.connect(g); g.connect(audio.destination);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.start(t); o.stop(t + dur + 0.02);
  }
  function metroTempo() {
    if (!metro) return 0;
    return metro.acumulado + (metro.rodando ? Date.now() - metro.desde : 0);
  }
  function criarMetro(cfg) {
    metro = {
      passoId: cfg.passoId, bpm: cfg.bpm || 110, ciclo: cfg.compressoes || 30, pausa: cfg.pausa_s || 5,
      comSopros: !!cfg.com_sopros, rodando: false, acumulado: 0, desde: 0,
      proximo: 0, k: 1, fase: 'comp', fila: [], laco: null, ultimoAviso: 0
    };
    // Modos que o botão alterna: só compressões, ciclo com sopros e, se houver "dois_socorristas", o ciclo de 2 socorristas (ex.: 15 e 2).
    metro.modos = [0, metro.ciclo].concat(cfg.dois_socorristas ? [cfg.dois_socorristas] : []);
    metro.modo = metro.comSopros ? 1 : 0;
  }
  function textoModoMetro() {
    if (!metro.comSopros) return 'Modo: só compressões (tocar para mudar)';
    var dois = metro.modos.length > 2 && metro.modo === 2;
    return 'Modo: ' + metro.ciclo + ' compressões e 2 sopros' + (dois ? ', com 2 socorristas' : (metro.modos.length > 2 ? ', sozinho' : '')) + ' (tocar para mudar)';
  }
  function metroAgendar() {
    var m = metro, intervalo = 60 / m.bpm;
    while (m.proximo < relogio() + 0.12) {
      var t = m.proximo;
      if (m.fase === 'comp') {
        tom(t, m.k === 1 ? 1320 : 990, 0.06, 0.35);
        m.fila.push({ t: t, tipo: 'batida', k: m.k });
        m.k++;
        if (m.comSopros && m.k > m.ciclo) m.fase = 'sopro';
        m.proximo = t + intervalo;
      } else {
        tom(t, 520, 0.25, 0.3); tom(t + 0.35, 520, 0.25, 0.3);
        m.fila.push({ t: t, tipo: 'sopro' });
        m.fase = 'comp'; m.k = 1;
        m.proximo = t + m.pausa;
      }
    }
    var agora = relogio();
    while (m.fila.length && m.fila[0].t <= agora) metroMostrar(m.fila.shift());
    atualizarMetro();
  }
  function metroMostrar(ev) {
    var bola = document.getElementById('metro-bola');
    if (navigator.vibrate) navigator.vibrate(ev.tipo === 'sopro' ? [150, 200, 150] : 35);
    if (!bola) return;
    bola.classList.remove('bate'); void bola.offsetWidth; bola.classList.add('bate');
    bola.classList.toggle('sopro', ev.tipo === 'sopro');
    document.getElementById('metro-num').textContent = ev.tipo === 'sopro' ? '2' : String(metro.comSopros ? ev.k : '');
    document.getElementById('metro-rotulo').textContent = ev.tipo === 'sopro' ? 'sopros agora' : (metro.comSopros ? 'de ' + metro.ciclo : 'empurre');
  }
  function metroIniciar() {
    if (!metro || metro.rodando) return;
    try {
      if (!audio) { var Ctx = window.AudioContext || window.webkitAudioContext; if (Ctx) audio = new Ctx(); }
      if (audio && audio.state === 'suspended') audio.resume();
    } catch (e) { audio = null; }
    metro.rodando = true; metro.fechado = false; metro.desde = Date.now();
    metro.proximo = relogio() + 0.05; metro.k = 1; metro.fase = 'comp'; metro.fila = [];
    metro.laco = setInterval(metroAgendar, 25);
    atualizarMetro();
  }
  function metroPausar() {
    if (!metro || !metro.rodando) return;
    metro.acumulado = metroTempo(); metro.rodando = false;
    clearInterval(metro.laco); metro.laco = null; metro.fila = [];
    atualizarMetro();
  }
  function pararMetro() {
    if (metro) { clearInterval(metro.laco); metro = null; }
    atualizarFaixaTempo();
  }
  function atualizarMetro() {
    if (!metro) return;
    var ms = metroTempo();
    var caixa = document.getElementById('metro-caixa');
    // A cada 2 minutos, lembra de trocar quem comprime.
    var blocos = Math.floor(ms / 120000);
    if (blocos > metro.ultimoAviso) { metro.ultimoAviso = blocos; metro.avisoAte = Date.now() + 15000; if (navigator.vibrate) navigator.vibrate([300, 150, 300]); }
    if (caixa) {
      document.getElementById('metro-tempo').textContent = mmss(ms);
      var aviso = document.getElementById('metro-aviso');
      aviso.hidden = !(metro.avisoAte && Date.now() < metro.avisoAte);
      var bI = document.getElementById('metro-inicio'), bP = document.getElementById('metro-pausa');
      bI.textContent = metro.rodando ? 'Tocando...' : (ms > 0 ? 'Continuar' : 'Começar');
      bI.disabled = metro.rodando; bP.disabled = !metro.rodando;
      document.getElementById('metro-modo').textContent = textoModoMetro();
      if (!metro.rodando) {
        document.getElementById('metro-num').textContent = metro.bpm;
        document.getElementById('metro-rotulo').textContent = 'por minuto';
        document.getElementById('metro-bola').classList.remove('sopro');
      }
    }
    atualizarFaixaTempo();
  }

  /* ---------- telas gerais ---------- */
  function cartaoEmergencia(s) {
    if (s.arquivo) return '<a class="cartao ativo" href="#' + esc(s.id) + '">' + icone(s.icone) + '<span>' + esc(s.nome) + '</span></a>';
    return '<div class="cartao breve" aria-disabled="true">' + icone(s.icone) + '<span>' + esc(s.nome) + '</span><small>Em breve</small></div>';
  }
  function cartaoLuta(s) {
    return '<a class="cartao ativo cartao-luta" href="#' + esc(s.id) + '">' + (s.capa ? '<img src="ilustracoes/' + esc(s.capa) + '" alt="" loading="lazy" onerror="this.remove()">' : icone(s.icone)) + '<span>' + esc(s.nome) + '</span></a>';
  }
  // Bloco de casos graves (campo "graves" do indice.yaml) acima da lista completa em ordem alfabética.
  function listaEmergencia(nivel) {
    var todas = dados.indice.emergencia || [];
    var graves = (dados.indice.graves || []).map(function (id) {
      return todas.filter(function (s) { return s.id === id; })[0];
    }).filter(Boolean);
    var h = function (texto) { return '<h' + nivel + ' class="grupo">' + texto + '</h' + nivel + '>'; };
    return (graves.length ? h('Casos mais graves') + '<div class="grade graves">' + graves.map(cartaoEmergencia).join('') + '</div>' + h('Todas as situações, de A a Z') : '') +
      '<div class="grade">' + todas.map(cartaoEmergencia).join('') + '</div>';
  }
  function itemDiaADia(s) {
    if (s.arquivo) return '<li><a href="#' + esc(s.id) + '">' + (s.ilustracao ? '<img src="ilustracoes/' + esc(arte(s.ilustracao)) + '" alt="" loading="lazy" onerror="this.remove()">' : '') + '<b>' + esc(s.nome) + '</b></a></li>';
    return '<li><span>' + esc(s.nome) + '<small>Em breve</small></span></li>';
  }
  function semAcento(t) {
    return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  // Palavras que não ajudam a achar a situação. "Meu bebê engasgou" vira "bebe engasgou".
  var VAZIAS = ' a o as os um uma uns umas de do da dos das no na nos nas em e ou que se com sem por pra para pro ao eu ele ela eles elas me meu minha meus minhas seu sua esta estou estao ta to foi fui tem tenho ter ser nao mais aqui agora hoje ontem fazer faco como quando esse essa isso alguem pessoa ajuda socorro consegue consigo ';
  // Compara pelo começo da palavra, para "engasgando" achar "engasgou" e "sangrando" achar "sangramento".
  function mesmaPalavra(p, alvo) {
    if (alvo.indexOf(p) === 0) return true;
    var n = 0, maior = Math.max(p.length, alvo.length);
    while (n < p.length && n < alvo.length && p[n] === alvo[n]) n++;
    return n >= 4 && n >= maior * 0.5 && (n > 4 || maior <= 6);
  }
  function separar(t) { return semAcento(t).split(/[^a-z0-9]+/).filter(Boolean); }
  // Mostra o que combina com o maior número de palavras. O nome da situação vale mais que os sinônimos.
  function buscar(termo) {
    var todas = separar(termo).filter(function (p) { return p.length > 1; });
    if (!todas.length) return null;
    var palavras = todas.filter(function (p) { return VAZIAS.indexOf(' ' + p + ' ') < 0; });
    if (!palavras.length) return todas.length > 1 ? { emergencia: [], dia: [], desastres: [], doencas: [] } : null;
    var melhor = 0;
    function pontuar(lista) {
      return (lista || []).map(function (s) {
        var nome = separar(s.nome), busca = separar(s.busca), pontos = 0, achadas = 0;
        palavras.forEach(function (p) {
          var bate = function (x) { return mesmaPalavra(p, x); };
          // "sangue" quase sempre quer dizer sangramento, e não "Açúcar baixo no sangue".
          var v = p === 'sangue' && nome.indexOf('sangramento') >= 0 ? 2 : (nome.some(bate) ? 1.5 : (busca.some(bate) ? 1 : 0));
          pontos += v; if (v) achadas++;
        });
        if (achadas > melhor) melhor = achadas;
        return { s: s, pontos: pontos, achadas: achadas };
      });
    }
    var r = [dados.indice.emergencia, dados.indice.dia_a_dia, dados.indice.desastres, dados.indice.doencas_comuns].map(pontuar);
    function escolher(l) {
      return l.filter(function (x) { return x.achadas && x.achadas === melhor; })
        .sort(function (a, b) { return b.pontos - a.pontos; }).map(function (x) { return x.s; });
    }
    return { emergencia: escolher(r[0]), dia: escolher(r[1]), desastres: escolher(r[2]), doencas: escolher(r[3]) };
  }
  function desenharBusca(termo) {
    var saida = document.getElementById('busca-resultado');
    var inicioResto = document.getElementById('inicio-resto');
    if (!saida) return;
    var r = buscar(termo);
    if (!r) { saida.innerHTML = ''; saida.hidden = true; inicioResto.hidden = false; return; }
    saida.hidden = false; inicioResto.hidden = true;
    var html = '';
    var luta = dados.textos.luta, daLuta = separar(luta.busca);
    if (separar(termo).some(function (p) { return daLuta.indexOf(p) >= 0; })) html += '<a class="bloco luta" href="#luta">' + icone('luva') + '<div><b>Lutas e treino</b><span>' + esc(luta.resumo) + '</span></div></a>';
    if (r.emergencia.length) html += '<h2>Emergência agora</h2><div class="grade">' + r.emergencia.map(cartaoEmergencia).join('') + '</div>';
    if (r.doencas.length) html += '<h2>Doenças comuns</h2>' + htmlDoencas(r.doencas);
    if (r.dia.length) html += '<h2>Cuidados do dia a dia</h2><ul class="lista-perg">' + r.dia.map(itemDiaADia).join('') + '</ul>';
    if (r.desastres.length) html += '<h2>Desastres e clima</h2><div class="grade">' + r.desastres.map(cartaoEmergencia).join('') + '</div>';
    if (html) html += '<p class="aviso">Não é nenhuma destas? Se houver risco à vida, <a href="tel:192">ligue 192</a>.</p>';
    else {
      var tox = dados.textos.intoxicacao;
      html = '<p>Não achei um guia para "' + esc(termo) + '".</p>' +
        '<a class="btn btn-perigo ligar" href="tel:192">Risco à vida? Ligar 192</a>' +
        (tox ? '<p>' + esc(tox.quando) + ' <a href="tel:' + esc(tox.numero.replace(/\D/g, '')) + '"><b>' + esc(tox.nome) + ' ' + esc(tox.numero) + '</b></a></p>' : '') +
        '<h2>Veja se é uma destas</h2><div class="grade">' + (dados.indice.emergencia || []).map(cartaoEmergencia).join('') + '</div>';
    }
    saida.innerHTML = html;
  }
  function htmlContato() {
    var c = dados.textos.contato;
    if (!c || !c.email) return '';
    return '<section class="contato" aria-labelledby="contato-titulo"><h2 id="contato-titulo">' + icone('carta') + esc(c.titulo) + '</h2>' +
      '<p>' + esc(c.texto) + '</p>' +
      '<p class="contato-assinatura">' + esc(c.assinatura) + '</p>' +
      '<a class="contato-email" href="mailto:' + esc(c.email) + '?subject=' + encodeURIComponent(c.assunto) + '">' + esc(c.email) + '</a>' +
      '<p class="contato-aviso">' + esc(c.aviso) + '</p></section>';
  }
  function telaInicio() {
    var t = dados.textos;
    document.title = t.site.nome;
    mostrar(
      '<div class="marca"><img src="icones/icone.svg" alt=""><div><h1>' + esc(t.site.nome) + '</h1><p>' + esc(t.site.descricao) + '</p></div></div>' +
      '<label class="busca"><span class="sr">Buscar</span>' + icone('lupa') +
      '<input id="busca" type="search" inputmode="search" autocomplete="off" placeholder="Buscar: corte, queimadura, olho..."></label>' +
      '<div id="busca-resultado" class="busca-resultado" hidden aria-live="polite"></div>' +
      '<div id="inicio-resto">' +
      '<h2 class="titulo-secao">' + icone('sirene') + 'Emergência agora</h2>' +
      '<p class="aviso aviso-forte">Se a pessoa não responde ou não respira, <a href="tel:192">ligue 192</a> agora.</p>' +
      '<p class="detalhe">O que aconteceu? Toque e siga o passo a passo.</p>' +
      listaEmergencia(3) +
      '<a class="bloco calmo" href="#dia-a-dia">' + icone('curativo') + '<div><b>Cuidados do dia a dia</b><span>Feridas em cicatrização, curativo, infecção, tétano e quando procurar a UBS.</span></div></a>' +
      '<a class="bloco doencas" href="#doencas-comuns">' + icone('termometro') + '<div><b>Doenças comuns</b><span>Dengue, gripe, resfriado e covid: para onde ir e como cuidar em casa.</span></div></a>' +
      '<a class="bloco desastre" href="#desastres">' + icone('nuvem') + '<div><b>Desastres e clima</b><span>O que fazer em chuva forte, alagamento, vendaval, calor, queimada e deslizamento. Prepare-se: kit, água, falta de luz e plano da família.</span></div></a>' +
      '<nav class="atalhos" aria-label="Mais">' +
      '<a href="#como-usar">' + icone('ajuda') + 'Como usar</a>' +
      '<a href="#glossario">' + icone('livro') + 'Glossário</a>' +
      '<a href="#estudo">' + icone('estudo') + 'Modo estudo</a>' +
      '<a href="#sobre">' + icone('info') + 'Fontes e aviso legal</a>' +
      '</nav>' +
      '<div id="instalar-caixa"></div>' +
      '<p class="aviso-legal">' + esc(t.aviso_legal.curto) + '</p>' +
      htmlContato() +
      '<p class="creditos">' + esc(t.site.autoria) + ' ' + esc(t.site.versao) + '.</p>' +
      '<p class="creditos" id="offline-status"></p>' +
      '<a class="bonus" href="#luta" aria-label="' + esc(t.luta.entrada) + '">' + icone('luva') + '</a>' +
      '</div>'
    );
    var campo = document.getElementById('busca');
    campo.addEventListener('input', function () { desenharBusca(campo.value); });
    desenharInstalar();
    mostrarStatusOffline();
  }
  function telaEmergencia() {
    document.title = 'Emergência agora · ' + dados.textos.site.nome;
    mostrar(
      '<div class="topo"><a class="voltar" href="#inicio">' + icone('voltar') + 'Início</a></div>' +
      '<h1>Emergência agora</h1><p>O que aconteceu?</p>' +
      listaEmergencia(2) +
      '<p class="aviso" style="margin-top:16px">Se a pessoa não responde ou não respira, ligue 192 agora.</p>'
    );
  }
  function telaDiaADia() {
    document.title = 'Cuidados do dia a dia · ' + dados.textos.site.nome;
    mostrar(
      '<div class="topo"><a class="voltar" href="#inicio">' + icone('voltar') + 'Início</a></div>' +
      '<h1>Cuidados do dia a dia</h1><p>Escolha a sua dúvida. Aqui não tem pressa: leia com calma.</p>' +
      '<ul class="lista-perg">' + (dados.indice.dia_a_dia || []).map(itemDiaADia).join('') + '</ul>' +
      '<p class="aviso">Aconteceu agora? Volte ao início e escolha a situação em Emergência agora.</p>'
    );
  }
  // Doenças comuns: item com "guiado: true" abre o modo guiado (cartão); os outros são páginas de leitura (lista).
  function htmlDoencas(itens, titulos) {
    var guiados = itens.filter(function (s) { return s.guiado; });
    var paginas = itens.filter(function (s) { return !s.guiado; });
    return (guiados.length ? (titulos ? '<h2 class="grupo">' + esc(titulos.guiados) + '</h2>' : '') + '<div class="grade">' + guiados.map(cartaoEmergencia).join('') + '</div>' : '') +
      (paginas.length ? (titulos ? '<h2 class="grupo">' + esc(titulos.paginas) + '</h2>' : '') + '<ul class="lista-perg lista-doencas">' + paginas.map(itemDiaADia).join('') + '</ul>' : '');
  }
  // Lutas e treino: só reúne guias das outras seções. O campo "nome" da lista troca o nome nesta tela.
  function telaLuta() {
    var l = dados.textos.luta, ind = dados.indice.luta || {};
    function itens(lista) {
      return (lista || []).map(function (x) {
        var achado = itemDoIndice(x.id);
        if (!achado) return null;
        var s = {};
        Object.keys(achado.item).forEach(function (k) { s[k] = achado.item[k]; });
        if (x.nome) s.nome = x.nome;
        s.capa = x.capa;
        return s;
      }).filter(Boolean);
    }
    document.title = 'Lutas e treino · ' + dados.textos.site.nome;
    mostrar(
      '<div class="topo"><a class="voltar" href="#inicio">' + icone('voltar') + 'Início</a></div>' +
      '<p class="selo-bonus">' + icone('luva') + esc(l.selo) + '</p>' +
      '<h1>Lutas e treino</h1><p>' + esc(l.intro) + '</p>' +
      '<p class="aviso">' + esc(l.regra) + ' <span class="fontes-lista">Fonte: ' + esc(textoFonte(l.regra_fonte)) + '</span></p>' +
      '<h2 class="grupo">' + esc(l.grupos.agora) + '</h2><div class="grade">' + itens(ind.agora).map(cartaoLuta).join('') + '</div>' +
      '<h2 class="grupo">' + esc(l.grupos.depois) + '</h2><ul class="lista-perg">' + itens(ind.depois).map(itemDiaADia).join('') + '</ul>' +
      '<p class="aviso" style="margin-top:16px">Se a pessoa não responde ou não respira, <a href="tel:192">ligue 192</a> agora.</p>'
    );
  }
  function telaDoencasComuns() {
    var d = dados.textos.doencas_comuns;
    document.title = 'Doenças comuns · ' + dados.textos.site.nome;
    mostrar(
      '<div class="topo"><a class="voltar" href="#inicio">' + icone('voltar') + 'Início</a></div>' +
      '<h1>Doenças comuns</h1><p>' + esc(d.intro) + '</p>' +
      htmlDoencas(dados.indice.doencas_comuns || [], d.grupos) +
      '<p class="aviso" style="margin-top:16px">Se a pessoa não responde, está confusa ou com muita falta de ar, <a href="tel:192">ligue 192</a> agora.</p>'
    );
  }
  function telaDesastres() {
    var d = dados.textos.desastres;
    document.title = 'Desastres e clima · ' + dados.textos.site.nome;
    var lista = dados.indice.desastres || [];
    var intros = d.grupos_intro || {};
    var grupos = Object.keys(d.grupos).map(function (g) {
      var itens = lista.filter(function (s) { return s.grupo === g; });
      return itens.length ? '<h2 class="grupo">' + esc(d.grupos[g]) + '</h2>' + (intros[g] ? '<p class="detalhe">' + esc(intros[g]) + '</p>' : '') + '<div class="grade">' + itens.map(cartaoEmergencia).join('') + '</div>' : '';
    }).join('');
    mostrar(
      '<div class="topo"><a class="voltar" href="#inicio">' + icone('voltar') + 'Início</a></div>' +
      '<h1>Desastres e clima</h1><p>' + esc(d.intro) + '</p>' +
      '<a class="btn-199" href="tel:199">' + icone('telefone') + '<span><b>199</b> Defesa Civil</span></a>' +
      grupos +
      htmlRecomendacoesGerais() +
      '<p class="aviso">Alguém ferido? Ligue 192 ou volte ao início e escolha a situação em Emergência agora.</p>'
    );
  }
  function htmlRecomendacoesGerais() {
    var r = dados.textos.desastres.recomendacoes_gerais;
    return '<div class="secao"><h2>Em qualquer desastre</h2><ul>' + r.itens.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
      '<p class="fontes-lista">Fonte: ' + esc(r.fontes.map(textoFonte).join('; ')) + '</p></div>';
  }
  function telaComoUsar() {
    var t = dados.textos;
    document.title = 'Como usar · ' + t.site.nome;
    mostrar(
      '<div class="topo"><a class="voltar" href="#inicio">' + icone('voltar') + 'Início</a></div>' +
      '<h1>Como usar</h1>' +
      (t.como_usar || []).map(function (c) { return '<div class="secao"><h2>' + esc(c.titulo) + '</h2><p>' + esc(c.texto) + '</p></div>'; }).join('') +
      '<div class="secao"><h2>As cores</h2>' + ['verde', 'amarelo', 'vermelho'].map(function (k) {
        var c = t.cores[k];
        return '<div class="faixa ' + k + ' mini">' + icone(c.icone) + '<div><b>' + esc(c.palavra) + '</b><span>' + esc(c.para_onde) + '</span></div></div>';
      }).join('') + '</div>' +
      '<div class="secao"><h2>Instalar no celular</h2><p><b>Android:</b> ' + esc(t.instalar.android) + '</p><p><b>iPhone:</b> ' + esc(t.instalar.iphone) + '</p></div>' +
      '<a class="btn btn-pri" href="#inicio">Começar</a>'
    );
  }
  function telaGlossario() {
    document.title = 'Glossário · ' + dados.textos.site.nome;
    tela.innerHTML = '<p class="carregando">Abrindo...</p>';
    carregarYaml('glossario.yaml').then(function (g) {
      var termos = (g.termos || []).slice().sort(function (a, b) { return a.termo.localeCompare(b.termo, 'pt'); });
      mostrar(
        '<div class="topo"><a class="voltar" href="#inicio">' + icone('voltar') + 'Início</a></div>' +
        '<h1>Glossário</h1><p>Termos técnicos usados no site, em linguagem simples.</p>' +
        '<dl class="glossario">' + termos.map(function (x) {
          return '<dt>' + esc(x.termo) + '</dt><dd>' + (x.ilustracao ? '<img class="ilus ilus-termo" src="ilustracoes/' + esc(x.ilustracao) + '" alt="" loading="lazy" onerror="this.remove()">' : '') + esc(x.explicacao) + '<br><span class="fontes-lista">Fonte: ' + esc(textoFonte(x.fonte)) + '</span></dd>';
        }).join('') + '</dl>'
      );
    }).catch(function (err) { telaErro(err.message); });
  }
  function telaSobre() {
    var t = dados.textos;
    document.title = 'Fontes e aviso legal · ' + t.site.nome;
    var fontes = Object.keys(dados.fontes).map(function (k) {
      var f = dados.fontes[k];
      return '<li><b>' + esc(f.sigla) + '</b>: ' + esc(f.titulo) + (f.publicacao ? '. ' + esc(f.publicacao) : '') + (f.edicao ? ' (' + esc(f.edicao) + ')' : '') + '.' +
        (f.link ? ' <a href="' + esc(f.link) + '" rel="noopener" target="_blank">Link</a>' : '') +
        (f.observacao ? '<br><span class="fontes-lista">' + esc(f.observacao) + '</span>' : '') + '</li>';
    }).join('');
    var tel = (t.emergencia || []).concat(t.intoxicacao ? [t.intoxicacao] : []).map(function (n) {
      return '<li><a href="tel:' + esc(String(n.numero).replace(/\D/g, '')) + '"><b>' + esc(n.numero) + '</b></a> ' + esc(n.nome) + ': ' + esc(n.quando) + '</li>';
    }).join('');
    mostrar(
      '<div class="topo"><a class="voltar" href="#inicio">' + icone('voltar') + 'Início</a></div>' +
      '<h1>Fontes e aviso legal</h1>' +
      '<div class="secao"><h2>Aviso legal</h2><p>' + esc(t.aviso_legal.completo) + '</p></div>' +
      '<div class="secao"><h2>Telefones úteis</h2><ul>' + tel + '</ul></div>' +
      '<div class="secao"><h2>Como as fontes foram usadas</h2><p>Toda orientação cita a fonte e a página. Quando as fontes divergem, valem a diretriz da AHA e da Cruz Vermelha de 2024 para a técnica de primeiros socorros, as diretrizes da AHA de 2025 para RCP e engasgo, e o Ministério da Saúde para o fluxo no SUS, vacinas e notificação. Cada divergência está explicada no "Por que fazer isso?" do passo.</p>' +
      '<p class="fontes-lista">Classe da recomendação da AHA: 1 = recomendada; 2a = razoável; 2b = pode ser razoável; 3 = não fazer, porque não traz benefício ou faz mal.</p></div>' +
      '<div class="secao"><h2>Fontes</h2><ul class="fontes-lista">' + fontes + '</ul></div>' +
      '<div class="secao"><h2>Autoria</h2><p>' + esc(t.site.autoria) + '</p><p>' + esc(t.site.versao) + '. O conteúdo está em revisão pelos professores.</p></div>' +
      htmlContato()
    );
  }
  function telaErro(msg) {
    mostrar('<h1>Algo deu errado</h1><p>' + esc(msg) + '</p><a class="btn btn-pri" href="#inicio">Voltar ao início</a>');
  }

  /* ---------- modo guiado (Emergência agora) ---------- */
  var guia = null; // { s, telas: [], pos, atual: {...}, respostas: [], vermelhoImediato }
  var navegou = false; // true depois da primeira troca de página dentro do site

  // Atalho de outra situação (campo "atalho" de um passo): abre já com o público e o passo escolhidos.
  var inicioPendente = null;
  // Cada tela do guia é uma entrada no histórico do navegador (history.state = { sg: id, n: posição }).
  // Assim o botão "voltar" do celular volta um passo. As telas ficam também no sessionStorage, para
  // continuar do mesmo ponto se a página recarregar ou se a pessoa sair e voltar.
  function chaveGuia(id) { return 'sg-guia-' + id; }
  function retrato() {
    return { atual: guia.atual, respostas: guia.respostas.slice(), vermelhoImediato: guia.vermelhoImediato, publico: guia.publico, corDesvio: guia.corDesvio, motivoDesvio: guia.motivoDesvio, finalDesvio: guia.finalDesvio };
  }
  function aplicarRetrato(r) {
    guia.atual = r.atual; guia.respostas = r.respostas.slice(); guia.vermelhoImediato = r.vermelhoImediato;
    guia.publico = r.publico; guia.corDesvio = r.corDesvio; guia.motivoDesvio = r.motivoDesvio; guia.finalDesvio = r.finalDesvio || null;
  }
  function salvarGuia() {
    try {
      sessionStorage.setItem(chaveGuia(guia.s.id), JSON.stringify({ hora: guia.hora, telas: guia.telas.map(function (r) {
        var c = {}; Object.keys(r).forEach(function (k) { c[k] = r[k]; });
        c.respostas = r.respostas.map(function (x) { return [x.pergunta.id, x.pergunta.opcoes.indexOf(x.opcao)]; });
        return c;
      }) }));
    } catch (e) { /* sem armazenamento: o guia funciona, só não retoma depois de recarregar */ }
  }
  function lerGuia(s) {
    try {
      var g = JSON.parse(sessionStorage.getItem(chaveGuia(s.id)));
      g.telas.forEach(function (r) {
        r.respostas = r.respostas.map(function (x) {
          var q = s.perguntas[acharPergunta(s, x[0])];
          if (!q.opcoes[x[1]]) throw new Error();
          return { pergunta: q, opcao: q.opcoes[x[1]] };
        });
        if (r.atual.tipo === 'passo' && !s.passos[r.atual.i]) throw new Error();
        if (r.atual.tipo === 'pergunta' && acharPergunta(s, r.atual.id) < 0) throw new Error();
      });
      return g.telas.length ? g : null;
    } catch (e) { return null; }
  }
  function zerarRespostas() {
    var s = guia.s;
    guia.respostas = []; guia.vermelhoImediato = !!s.ligar_primeiro; guia.publico = null; guia.corDesvio = null; guia.motivoDesvio = null; guia.finalDesvio = null; guia.hora = '';
  }
  function primeiraTela() {
    var s = guia.s;
    if (s.ligar_primeiro) return { tipo: 'vermelho', i: 0 };
    if (s.publico) return { tipo: 'publico' };
    return { tipo: s.gravidade ? 'gravidade' : 'passo', i: Math.max(0, proximoPasso(0)) };
  }
  function iniciarSituacao(s) {
    pararCrono();
    pararMetro();
    // "ligar_primeiro": a situação é sempre vermelha (ex.: picada de cobra) e abre direto na tela Ligue 192.
    guia = { s: s, telas: [], pos: 0, atual: null };
    zerarRespostas();
    document.title = s.titulo + ' · ' + dados.textos.site.nome;
    manterTelaAcesa(true);
    var pend = inicioPendente; inicioPendente = null;
    var est = history.state;
    if (est && est.sg === s.id) {
      var salvo = lerGuia(s);
      if (salvo && salvo.telas[est.n]) {
        guia.telas = salvo.telas; guia.hora = salvo.hora || ''; guia.pos = est.n;
        aplicarRetrato(guia.telas[est.n]);
        return desenharGuia();
      }
    }
    var primeira = null;
    if (pend && pend.id === s.id) {
      guia.publico = pend.publico || null;
      var k = indicePasso(pend.passo);
      if (k >= 0) primeira = { tipo: 'passo', i: k };
    }
    guia.atual = primeira || primeiraTela();
    guia.telas = [retrato()];
    history.replaceState({ sg: s.id, n: 0, dentro: navegou }, '');
    salvarGuia();
    desenharGuia();
  }
  function irPara(t) {
    guia.atual = t;
    guia.pos++;
    guia.telas.length = guia.pos;
    guia.telas.push(retrato());
    history.pushState({ sg: guia.s.id, n: guia.pos, dentro: true }, '');
    salvarGuia();
    desenharGuia();
  }
  function voltarGuia() {
    if (history.state && history.state.dentro) history.back(); else location.hash = 'inicio';
  }
  window.addEventListener('popstate', function (e) {
    var est = e.state;
    // Ao trocar de situação, quem cuida é a rota (hashchange), que retoma pelo sessionStorage.
    if (!guia || decodeURIComponent(location.hash.slice(1)) !== guia.s.id || !est || est.sg !== guia.s.id || !guia.telas[est.n]) return;
    fecharPorque();
    guia.pos = est.n;
    aplicarRetrato(guia.telas[est.n]);
    desenharGuia();
  });
  function indicePasso(id) {
    var ps = guia.s.passos || [];
    for (var j = 0; j < ps.length; j++) if (ps[j].id === id) return j;
    return -1;
  }
  // Passo com os textos do público escolhido (campo "por_publico").
  function passoEfetivo(p) {
    var extra = guia.publico && p.por_publico && p.por_publico[guia.publico];
    if (!extra) return p;
    var r = {};
    Object.keys(p).forEach(function (k) { r[k] = p[k]; });
    Object.keys(extra).forEach(function (k) { r[k] = extra[k]; });
    return r;
  }
  // Passos que entram na sequência normal: respeita "so_para", "so_por_desvio" e "pular_no_vermelho".
  function passoNaSequencia(p) {
    if (p.so_por_desvio) return false;
    if (p.so_para && guia.publico && p.so_para.indexOf(guia.publico) < 0) return false;
    if (guia.vermelhoImediato && p.pular_no_vermelho) return false;
    if (!guia.vermelhoImediato && p.so_no_vermelho) return false;
    return true;
  }
  function proximoPasso(i) {
    var ps = guia.s.passos;
    for (var j = i; j < ps.length; j++) if (passoNaSequencia(ps[j])) return j;
    return -1;
  }
  function proximoDepoisDosPassos() {
    var s = guia.s;
    if (guia.vermelhoImediato) return { tipo: 'final' };
    var primeira = s.perguntas && s.perguntas.length ? pularPerguntasSemEfeito(s.perguntas[0].id) : null;
    if (primeira && primeira !== 'fim') return { tipo: 'pergunta', id: primeira };
    return { tipo: 'final' };
  }
  function desenharGuia() {
    var s = guia.s, t = guia.atual;
    var topo = '<div class="topo">' + botaoVoltar() + '<a class="voltar sair" href="' + inicioAtual() + '">Sair</a></div>';
    if (t.tipo === 'publico') return desenharPublico(s, topo);
    if (t.tipo === 'gravidade') return desenharGravidade(s, topo);
    if (t.tipo === 'vermelho') return desenharVermelho(s, topo);
    if (t.tipo === 'passo') return desenharPasso(s, t.i, topo);
    if (t.tipo === 'pergunta') return desenharPergunta(s, t.id, topo);
    if (t.tipo === 'final') return desenharFinal(s, topo);
  }

  function desenharPublico(s, topo) {
    var q = s.publico;
    guia.porqueAtual = q.porque;
    var botoes = q.opcoes.map(function (o, k) {
      return '<button type="button" class="btn btn-sec btn-publico" data-acao="publico" data-k="' + k + '"><b>' + esc(o.texto) + '</b>' +
        (o.detalhe ? '<small>' + esc(o.detalhe) + '</small>' : '') + '</button>';
    }).join('');
    mostrar(topo +
      '<p class="progresso">' + esc(s.titulo) + '</p>' +
      '<h1 class="frase">' + esc(q.pergunta) + '</h1>' +
      '<div class="opcoes">' + botoes + '</div>' +
      (q.porque ? '<button type="button" class="btn-link" data-acao="porque">Por que esta pergunta?</button>' : '')
    );
  }

  function desenharGravidade(s, topo) {
    var g = s.gravidade;
    var sinais = g.sinais.map(function (x) { return '<li>' + icone('alerta') + '<span>' + esc(x.texto) + '</span></li>'; }).join('');
    guia.porqueAtual = { texto: g.porque && g.porque.texto, fontes: (g.porque && g.porque.fontes) || [].concat.apply([], g.sinais.map(function (x) { return x.fontes || []; })) };
    mostrarGuia(topo +
      '<p class="progresso">' + esc(s.titulo) + '</p>' +
      htmlIlus(g.ilustracao, 'ilus-sinais') +
      '<h1 class="frase">' + esc(g.pergunta) + '</h1>' +
      (g.intro ? '<p class="detalhe">' + esc(g.intro) + '</p>' : '') +
      '<ul class="sinais">' + sinais + '</ul>' +
      (s.nao_e_este_caminho ? '<p class="detalhe">' + esc(s.nao_e_este_caminho) + '</p>' : '') +
      '<button type="button" class="btn-link" data-acao="porque">Por que fazer isso?</button>' +
      rodape(
        '<button type="button" class="btn btn-perigo" data-acao="grav-sim">Sim, tem um ou mais</button>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
        '<button type="button" class="btn btn-sec" data-acao="grav-naosei">Não sei</button>' +
        '<button type="button" class="btn btn-pri" data-acao="grav-nao">Não</button></div>'
      )
    );
  }

  function desenharVermelho(s, topo) {
    var l = dados.textos.ligar_192;
    var cor = dados.textos.cores.vermelho;
    guia.porqueAtual = (s.ligar_primeiro && s.ligar_primeiro.porque) || (s.gravidade && s.gravidade.porque);
    mostrarGuia(topo +
      '<div class="faixa vermelho">' + icone(cor.icone) + '<div><b>' + esc(l.titulo) + '</b><span>' + esc(cor.significado) + '</span></div></div>' +
      '<a class="btn btn-perigo ligar" href="tel:192">Ligar 192 (SAMU)</a>' +
      '<p class="detalhe" style="text-align:center">Se o celular não abrir a ligação, disque 192.</p>' +
      '<a class="btn btn-sec ligar193" href="tel:193">Ligar 193 (Bombeiros): fogo, produto perigoso, resgate</a>' +
      '<div class="secao"><h2>O que dizer ao atendente</h2>' + '<ul>' + l.o_que_dizer.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
      '<p>' + esc(l.continuar) + '</p></div>' +
      (guia.porqueAtual ? '<button type="button" class="btn-link" data-acao="porque">Por que ligar?</button>' : '') +
      rodape('<button type="button" class="btn btn-pri" data-acao="continuar-passos">Continuar os passos</button>')
    );
  }

  function desenharPasso(s, i, topo) {
    var p = passoEfetivo(s.passos[i]);
    var seq = s.passos.filter(passoNaSequencia);
    var pos = seq.indexOf(s.passos[i]);
    var n = seq.length;
    guia.porqueAtual = p.porque;
    var cronoHtml = '';
    if (p.cronometro_min) {
      if (!crono || crono.passoId !== p.id) {
        crono = { passoId: p.id, rotulo: p.rotulo_cronometro || 'Cronômetro', total: p.cronometro_min * 60000, restante: p.cronometro_min * 60000, rodando: false, inicio: 0, avisou: false };
      }
      iniciarTique();
      cronoHtml = '<div class="crono" id="crono-caixa"><output id="crono-saida" aria-live="off">' + mmss(cronoRestante()) + '</output>' +
        '<div class="crono-botoes"><button type="button" class="btn btn-pri" id="crono-inicio" data-acao="crono-inicio">Começar</button>' +
        '<button type="button" class="btn btn-sec" id="crono-pausa" data-acao="crono-pausa">Pausar</button></div>' +
        (p.aviso_cronometro ? '<p class="alerta-crianca" style="margin:10px 0 0">' + esc(p.aviso_cronometro) + '</p>' : '') + '</div>';
    }
    var metroHtml = '';
    if (p.metronomo) {
      if (!metro) criarMetro({ passoId: p.id, bpm: p.metronomo.bpm, compressoes: p.metronomo.compressoes, pausa_s: p.metronomo.pausa_s, com_sopros: p.metronomo.com_sopros, dois_socorristas: p.metronomo.dois_socorristas });
      metroHtml = '<div class="metro" id="metro-caixa">' +
        '<div class="metro-bola" id="metro-bola" aria-hidden="true"><span id="metro-num">' + esc(metro.bpm) + '</span><small id="metro-rotulo">por minuto</small></div>' +
        '<p class="metro-tempo">Tempo de RCP: <output id="metro-tempo">00:00</output></p>' +
        '<p class="alerta-crianca" id="metro-aviso" hidden>Já se passaram 2 minutos. Se houver outra pessoa, troquem quem comprime agora, sem parar por muito tempo.</p>' +
        '<div class="crono-botoes"><button type="button" class="btn btn-pri" id="metro-inicio" data-acao="metro-inicio">Começar</button>' +
        '<button type="button" class="btn btn-sec" id="metro-pausa" data-acao="metro-pausa">Pausar</button></div>' +
        '<button type="button" class="btn btn-sec metro-modo" id="metro-modo" data-acao="metro-modo"></button>' +
        (p.metronomo.aviso ? '<p class="detalhe" style="margin:8px 0 0">' + esc(p.metronomo.aviso) + '</p>' : '') + '</div>';
    }
    var botaoPrincipal = p.botao || (p.metronomo ? 'Próximo (o som continua)' : 'Feito, próximo');
    mostrarGuia(topo +
      '<p class="progresso">' + esc(s.titulo) + (pos >= 0 ? ' · Passo ' + (pos + 1) + ' de ' + n : '') + '</p>' +
      '<div class="barra" aria-hidden="true"><i style="width:' + (pos >= 0 ? Math.round((pos + 1) / n * 100) : 100) + '%"></i></div>' +
      htmlIlus(p.ilustracao) +
      '<h1 class="frase">' + esc(p.texto) + '</h1>' +
      (p.detalhe ? '<p class="detalhe">' + esc(p.detalhe) + '</p>' : '') +
      // "ligar": botão que disca um número de orientação no próprio passo (ex.: Disque-Intoxicação).
      (p.ligar ? '<a class="btn btn-ligar-passo" href="tel:' + esc(String(p.ligar.numero).replace(/\D/g, '')) + '">' + icone('telefone') + '<span>' + esc(p.ligar.texto) + '</span></a>' : '') +
      cronoHtml + metroHtml +
      (p.marcar_hora ? '<div class="hora-caixa"><label for="hora-inicio">Hora do início</label>' +
        '<div class="hora-linha"><input type="time" id="hora-inicio" value="' + esc(guia.hora) + '">' +
        '<button type="button" class="btn btn-sec" data-acao="hora-agora">Agora</button></div>' +
        '<p id="hora-ok" class="detalhe">' + (guia.hora ? 'Anotado: ' + esc(guia.hora) + '. Conte ao atendente.' : '') + '</p></div>' : '') +
      (p.porque ? '<button type="button" class="btn-link" data-acao="porque">Por que fazer isso?</button>' : '') +
      rodape('<button type="button" class="btn btn-pri" id="btn-proximo" data-acao="proximo">' + esc(botaoPrincipal) + '</button>' +
        (p.desvio ? '<button type="button" class="btn ' + (p.desvio.perigo ? 'btn-perigo' : 'btn-sec') + '" data-acao="desvio">' + esc(p.desvio.texto) + '</button>' : '') +
        (p.atalho ? '<button type="button" class="btn btn-perigo" data-acao="atalho">' + esc(p.atalho.texto) + '</button>' : '') +
        (p.opcional ? '<button type="button" class="btn btn-sec" data-acao="proximo">' + esc(p.texto_pular || 'Não se aplica, pular') + '</button>' : ''))
    );
    atualizarCrono();
    atualizarMetro();
    var campoHora = document.getElementById('hora-inicio');
    if (campoHora) campoHora.addEventListener('change', function () { anotarHora(campoHora.value); });
  }
  function anotarHora(valor) {
    guia.hora = valor || '';
    salvarGuia();
    var ok = document.getElementById('hora-ok');
    if (ok) ok.textContent = guia.hora ? 'Anotado: ' + guia.hora + '. Conte ao atendente.' : '';
  }

  function acharPergunta(s, id) {
    for (var i = 0; i < s.perguntas.length; i++) if (s.perguntas[i].id === id) return i;
    return -1;
  }
  function desenharPergunta(s, id, topo) {
    var idx = acharPergunta(s, id);
    var q = s.perguntas[idx];
    guia.porqueAtual = q.porque;
    var botoes = q.opcoes.map(function (o, k) {
      return '<button type="button" class="btn btn-sec" data-acao="opcao" data-k="' + k + '">' + esc(o.texto) + '</button>';
    }).join('');
    mostrar(topo +
      '<p class="progresso">' + esc(s.titulo) + ' · Para saber onde procurar ajuda</p>' +
      htmlIlus(q.ilustracao, 'ilus-menor') +
      '<h1 class="frase">' + esc(q.texto) + '</h1>' +
      (q.ajuda ? '<p class="detalhe">' + esc(q.ajuda) + '</p>' : '') +
      (q.sinais ? '<ul class="sinais-pergunta">' + q.sinais.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') +
      '<div class="opcoes">' + botoes + '</div>' +
      (q.porque ? '<button type="button" class="btn-link" data-acao="porque">Por que esta pergunta?</button>' : '')
    );
  }
  function responder(k) {
    var s = guia.s;
    var idx = acharPergunta(s, guia.atual.id);
    var q = s.perguntas[idx];
    var o = q.opcoes[k];
    guia.respostas.push({ pergunta: q, opcao: o });
    var prox = pularPerguntasSemEfeito(o.vai_para || (s.perguntas[idx + 1] && s.perguntas[idx + 1].id));
    irPara(prox && prox !== 'fim' ? { tipo: 'pergunta', id: prox } : { tipo: 'final' });
  }
  // Pula a pergunta que já não muda o destino: nenhuma resposta sobe a cor atual e todas seguem para o
  // mesmo lugar. Ex.: se a picada foi no olho (amarelo), não adianta perguntar se o inchaço é grande.
  function pularPerguntasSemEfeito(prox) {
    var s = guia.s;
    while (prox && prox !== 'fim') {
      var i = acharPergunta(s, prox), q = s.perguntas[i];
      if (!q) break;
      var cor = corFinal();
      var sobe = q.opcoes.some(function (op) { return op.cor && GRAVIDADE_COR[op.cor] > GRAVIDADE_COR[cor]; });
      var destinos = q.opcoes.map(function (op) { return op.vai_para || ''; });
      var mesmoDestino = destinos.every(function (d) { return d === destinos[0]; });
      if (sobe || !mesmoDestino) break;
      prox = destinos[0] || (s.perguntas[i + 1] && s.perguntas[i + 1].id);
    }
    return prox;
  }

  function corFinal() {
    var s = guia.s;
    var cor = s.cor_padrao || 'verde';
    if (s.cor_minima && GRAVIDADE_COR[s.cor_minima.cor] > GRAVIDADE_COR[cor]) cor = s.cor_minima.cor;
    if (guia.vermelhoImediato) cor = 'vermelho';
    if (guia.corDesvio && GRAVIDADE_COR[guia.corDesvio] > GRAVIDADE_COR[cor]) cor = guia.corDesvio;
    guia.respostas.forEach(function (r) {
      if (r.opcao.cor && GRAVIDADE_COR[r.opcao.cor] > GRAVIDADE_COR[cor]) cor = r.opcao.cor;
    });
    return cor;
  }
  function todasAsFontes(obj, acc) {
    acc = acc || {};
    if (Array.isArray(obj)) obj.forEach(function (x) { todasAsFontes(x, acc); });
    else if (obj && typeof obj === 'object') {
      if (obj.ref && dados.fontes[obj.ref]) acc[obj.ref] = dados.fontes[obj.ref];
      Object.keys(obj).forEach(function (k) { todasAsFontes(obj[k], acc); });
    }
    return acc;
  }
  function htmlVerTambem(ids) {
    return (ids || []).map(function (id) {
      var achado = itemDoIndice(id);
      if (!achado) return '';
      if (achado.item.arquivo) return '<li><a href="#' + esc(id) + '">' + esc(achado.item.nome) + '</a></li>';
      return '<li>' + esc(achado.item.nome) + ' <small>(em breve)</small></li>';
    }).join('');
  }
  function htmlListaFontes(acc) {
    return '<ul class="fontes-lista">' + Object.keys(acc).map(function (k) {
      var f = acc[k];
      return '<li><b>' + esc(f.sigla) + '</b>: ' + esc(f.titulo) + (f.publicacao ? '. ' + esc(f.publicacao) : '') + (f.edicao ? ' (' + esc(f.edicao) + ')' : '') + '.</li>';
    }).join('') + '</ul>';
  }
  function htmlTetano(tet) {
    if (!tet) return '';
    var t = typeof tet === 'object' ? tet : (tet === 'minimo' ? dados.textos.tetano_minimo : dados.textos.tetano);
    return '<div class="secao"><h2>Vacina contra tétano</h2><p>' + esc(t.texto) + '</p>' + fontesRecolhidas([t.fonte], 'Ver fonte') + '</div>';
  }

  function fontesRecolhidas(lista, rotulo) {
    return '<details class="ver-fontes"><summary>' + esc(rotulo || 'Ver fontes') + '</summary><p class="fontes-lista">' + esc(lista.map(textoFonte).join('; ')) + '</p></details>';
  }
  function desenharFinal(s, topo) {
    pararCrono();
    var cor = corFinal();
    var c = dados.textos.cores[cor];
    // "final" do desvio: tela final própria de quem seguiu por ele (ex.: prego que ainda está cravado).
    // A opção de uma pergunta também pode ter "final" (ex.: dengue com sinal de alarme vai à UPA, e não à UBS).
    var finalResposta = null;
    guia.respostas.forEach(function (r) { if (r.opcao.final && r.opcao.cor === cor) finalResposta = r.opcao.final; });
    var f = (guia.finalDesvio && guia.corDesvio === cor && s.final[guia.finalDesvio]) || s.final[finalResposta] || s.final[cor] || {};
    // Explica a classificação só quando ela não é verde, citando apenas as respostas que levaram a ela.
    var motivos = [];
    if (cor !== 'verde') {
      if (s.ligar_primeiro) motivos.push(s.ligar_primeiro.motivo);
      else if (guia.vermelhoImediato) motivos.push('Havia um sinal de perigo na checagem inicial.');
      if (guia.motivoDesvio && guia.corDesvio === cor) motivos.push(guia.motivoDesvio);
      else if (s.cor_padrao === cor && s.motivo_padrao) motivos.push(s.motivo_padrao);
      // "cor_minima": a situação nunca fica abaixo desta cor (ex.: escorpião sempre precisa de avaliação).
      if (s.cor_minima && s.cor_minima.cor === cor && !guia.vermelhoImediato) motivos.push(s.cor_minima.motivo);
      guia.respostas.forEach(function (r) {
        if (r.opcao.cor === cor) motivos.push(r.pergunta.texto + ' ' + r.opcao.texto + '.');
      });
    }
    var alerta = s.final.sinais_de_alerta;
    mostrar(topo +
      '<div class="faixa ' + cor + '">' + icone(c.icone) + '<div><b>' + esc(f.palavra || c.palavra) + '</b><span>' + esc(f.significado || c.significado) + '</span></div></div>' +
      (motivos.length ? '<div class="motivo-cor"><b>' + (motivos.length > 1 ? 'Motivos' : 'Motivo') + ':</b><ul>' + motivos.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul></div>' : '') +
      (guia.hora ? '<div class="motivo-cor"><b>Hora do início anotada: ' + esc(guia.hora) + '.</b> Conte ao atendente do 192 e à equipe que chegar.</div>' : '') +
      (cor === 'vermelho' ? '<a class="btn btn-perigo ligar" href="tel:192">Ligar 192 (SAMU)</a><a class="btn btn-sec ligar193" href="tel:193">Ligar 193 (Bombeiros): fogo, produto perigoso, resgate</a>' : '') +
      (cor === 'amarelo' ? '<div class="achar-unidade"><p>Achar perto de você (precisa de internet):</p><div class="duas-opcoes">' +
        // Quando "para_onde" só fala em UPA ou hospital, o mapa não oferece a UBS.
        (f.para_onde && !/UBS/.test(f.para_onde)
          ? '<a class="btn btn-sec" href="https://www.google.com/maps/search/pronto-socorro+hospital" target="_blank" rel="noopener">' + icone('mapa') + 'Hospital</a>'
          : '<a class="btn btn-sec" href="https://www.google.com/maps/search/Unidade+B%C3%A1sica+de+Sa%C3%BAde+UBS" target="_blank" rel="noopener">' + icone('mapa') + 'UBS</a>') +
        (f.unidade === 'ubs' ? '' : '<a class="btn btn-sec" href="https://www.google.com/maps/search/UPA+24h" target="_blank" rel="noopener">' + icone('mapa') + 'UPA 24h</a>') + '</div></div>' : '') +
      '<div class="secao"><h2>O que fazer agora</h2><ul>' + (f.o_que_fazer || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
      (f.fontes ? fontesRecolhidas(f.fontes) : '') + '</div>' +
      // Na cor verde não há para onde ir: a tela só responde se precisa de atendimento, sem a explicação da rede.
      (cor === 'verde'
        ? '<div class="secao"><h2>Precisa ir ao serviço de saúde?</h2><p><b>' + esc(f.para_onde || c.para_onde) + '</b></p></div>'
        : '<div class="secao"><h2>Para onde ir no SUS</h2>' + '<p><b>' + esc(f.para_onde || c.para_onde) + '</b></p><p>' + esc(dados.textos.destinos_sus.texto) + '</p>' +
          fontesRecolhidas(dados.textos.destinos_sus.fontes) + '</div>') +
      (alerta ? '<div class="secao"><h2>' + esc(alerta.titulo || 'Sinais de alerta nos próximos dias') + '</h2><p>' + esc(alerta.intro || 'Procure a UBS ou a UPA se aparecer:') + '</p><ul>' + alerta.itens.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
        fontesRecolhidas(alerta.fontes) + '</div>' : '') +
      htmlTetano(s.final.tetano) +
      (s.final.ver_tambem ? '<div class="secao"><h2>Veja também</h2><ul>' + htmlVerTambem(s.final.ver_tambem) + '</ul></div>' : '') +
      '<details class="secao-det"><summary>Fontes desta situação</summary>' + htmlListaFontes(todasAsFontes(s)) +
      (s.revisao && s.revisao.status !== 'revisado' ? '<p class="fontes-lista">Conteúdo em revisão pelos professores.</p>' : '<p class="fontes-lista">Revisado por ' + esc(s.revisao.por) + (s.revisao.data ? ' em ' + esc(s.revisao.data) : '') + '.</p>') + '</details>' +
      '<p class="aviso">' + esc(dados.textos.aviso_legal.curto) + '</p>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
      '<button type="button" class="btn btn-sec" data-acao="recomecar">Recomeçar</button>' +
      '<a class="btn btn-pri" href="' + inicioAtual() + '">' + (naLuta ? 'Lutas e treino' : 'Início') + '</a></div>' +
      '<div id="quiz-link"></div>'
    );
    mostrarLinkQuiz(s.id);
  }

  function acaoGuia(acao, el) {
    var s = guia.s, t = guia.atual;
    switch (acao) {
      case 'voltar': return voltarGuia();
      case 'porque': return abrirPorque(guia.porqueAtual, el.textContent);
      case 'grav-sim':
      case 'grav-naosei':
        guia.vermelhoImediato = true;
        return irPara({ tipo: 'vermelho' });
      case 'grav-nao':
        var primeiro = proximoPasso(0);
        return irPara(primeiro >= 0 ? { tipo: 'passo', i: primeiro } : proximoDepoisDosPassos());
      case 'continuar-passos': return irPara({ tipo: 'passo', i: Math.max(0, proximoPasso(0)) });
      case 'publico':
        guia.publico = s.publico.opcoes[Number(el.getAttribute('data-k'))].id;
        return irPara({ tipo: s.gravidade ? 'gravidade' : 'passo', i: Math.max(0, proximoPasso(0)) });
      case 'proximo':
        var atual = s.passos[t.i];
        if (atual.depois === 'fim') return irPara({ tipo: 'final' });
        if (atual.depois) return irPara({ tipo: 'passo', i: indicePasso(atual.depois) });
        if (atual.so_por_desvio) return irPara(proximoDepoisDosPassos());
        var prox = proximoPasso(t.i + 1);
        if (prox >= 0) return irPara({ tipo: 'passo', i: prox });
        return irPara(proximoDepoisDosPassos());
      case 'desvio':
        var d = passoEfetivo(s.passos[t.i]).desvio;
        if (d.cor) { guia.corDesvio = d.cor; guia.motivoDesvio = d.motivo || null; guia.finalDesvio = d.final || null; }
        if (d.vai_para === 'fim') return irPara({ tipo: 'final' });
        return irPara({ tipo: 'passo', i: indicePasso(d.vai_para) });
      case 'atalho':
        var a = passoEfetivo(s.passos[t.i]).atalho;
        inicioPendente = { id: a.situacao, passo: a.passo, publico: guia.publico };
        location.hash = a.situacao;
        return;
      case 'metro-inicio': return metroIniciar();
      case 'metro-pausa': return metroPausar();
      case 'metro-modo':
        if (metro) {
          metro.modo = (metro.modo + 1) % metro.modos.length;
          metro.comSopros = metro.modos[metro.modo] > 0;
          if (metro.comSopros) metro.ciclo = metro.modos[metro.modo];
          metro.k = 1; metro.fase = 'comp';
        }
        return atualizarMetro();
      case 'opcao': return responder(Number(el.getAttribute('data-k')));
      case 'crono-inicio': return cronoIniciar();
      case 'crono-pausa': return cronoPausar();
      case 'hora-agora':
        var d = new Date(), hh = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
        var campo = document.getElementById('hora-inicio');
        if (campo) campo.value = hh;
        return anotarHora(hh);
      case 'recomecar':
        pararCrono(); pararMetro(); zerarRespostas();
        return irPara(primeiraTela());
    }
  }

  /* ---------- Cuidados do dia a dia ---------- */
  var itemAtual = null;
  function desenharItem(it) {
    itemAtual = it;
    document.title = it.titulo + ' · ' + dados.textos.site.nome;
    var porques = [];
    function linkPorque(p, rotulo) {
      porques.push(p);
      return '<button type="button" class="btn-link" data-acao="porque-item" data-k="' + (porques.length - 1) + '">' + esc(rotulo || 'Por que fazer isso?') + '</button>';
    }
    var passos = (it.passos || []).map(function (p) {
      return '<li><div><b>' + esc(p.texto) + '</b>' + (p.detalhe ? '<span>' + esc(p.detalhe) + '</span>' : '') + (p.porque ? linkPorque(p.porque, 'Por que fazer isso?') : '') + '</div></li>';
    }).join('');
    var termos = (it.termos || []).map(function (t) {
      return '<details><summary>O que é ' + esc(/^[A-ZÁÉÍÓÚÂÊÔÃÕÇ][a-záéíóúâêôãõç]/.test(t.termo) ? t.termo.charAt(0).toLowerCase() + t.termo.slice(1) : t.termo) + '?</summary><p>' + esc(t.explicacao) + '</p><p class="fontes-lista">Fonte: ' + esc(textoFonte(t.fonte)) + '</p></details>';
    }).join('');
    var naoVale = (it.nao_vale_para || []).map(function (n) {
      var achado = n.link && itemDoIndice(n.link);
      return '<li>' + esc(n.texto) + (achado && achado.item.arquivo ? ' <a href="#' + esc(n.link) + '">Abrir</a>' : '') +
        (n.fontes ? '<br><span class="fontes-lista">Fonte: ' + esc(n.fontes.map(textoFonte).join('; ')) + '</span>' : '') + '</li>';
    }).join('');
    var alerta = it.sinais_de_alerta;
    itemAtual.porques = porques;
    var doenca = it.secao === 'doencas-comuns';
    mostrar(
      '<div class="topo"><a class="voltar" href="#' + (doenca ? 'doencas-comuns' : naLuta ? 'luta' : 'dia-a-dia') + '">' + icone('voltar') + (doenca ? 'Doenças comuns' : naLuta ? 'Lutas e treino' : 'Cuidados do dia a dia') + '</a></div>' +
      '<h1>' + esc(it.titulo) + '</h1>' +
      htmlIlus(it.ilustracao) +
      (it.vale_para ? '<p class="detalhe">' + esc(it.vale_para) + '</p>' : '') +
      '<p class="resposta">' + esc(it.resposta.texto) + '</p>' +
      linkPorque({ texto: null, fontes: it.resposta.fontes }, 'Ver a fonte') +
      termos +
      (passos ? '<div class="secao"><h2>Passo a passo</h2><ol class="passos-dia">' + passos + '</ol></div>' : '') +
      (it.troca ? '<div class="secao"><h2>De quanto em quanto tempo trocar?</h2><p>' + esc(it.troca.texto) + '</p></div>' : '') +
      (it.secoes || []).map(function (sc) {
        return '<div class="secao' + (sc.cor ? ' borda-' + esc(sc.cor) : '') + '"><h2>' + esc(sc.titulo) + '</h2>' + (sc.texto ? '<p>' + esc(sc.texto) + '</p>' : '') +
          (sc.itens ? '<ul>' + sc.itens.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') +
          (sc.fontes ? '<p class="fontes-lista">Fontes: ' + esc(sc.fontes.map(textoFonte).join('; ')) + '</p>' : '') + '</div>';
      }).join('') +
      (naoVale ? '<div class="secao"><h2>Quando isto não vale</h2><ul>' + naoVale + '</ul></div>' : '') +
      (alerta ? '<div class="secao"><h2>Sinais de alerta</h2><p>' + esc(alerta.intro || 'Se aparecer um destes sinais, tire o curativo, olhe a ferida e procure a UBS ou a UPA:') + '</p><ul>' + alerta.itens.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
        '<p class="fontes-lista">Fontes: ' + esc(alerta.fontes.map(textoFonte).join('; ')) + '</p></div>' : '') +
      (it.quando_procurar_ubs ? '<div class="secao"><h2>Quando procurar a UBS</h2><ul>' + it.quando_procurar_ubs.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
        (it.fontes_ubs ? '<p class="fontes-lista">Fontes: ' + esc(it.fontes_ubs.map(textoFonte).join('; ')) + '</p>' : '') + '</div>' : '') +
      htmlTetano(it.tetano) +
      (it.ver_tambem ? '<div class="secao"><h2>Veja também</h2><ul>' + htmlVerTambem(it.ver_tambem) + '</ul></div>' : '') +
      '<div class="secao"><h2>Fontes</h2>' + htmlListaFontes(todasAsFontes(it)) + '</div>' +
      '<p class="aviso">' + esc(dados.textos.aviso_legal.curto) + '</p>' +
      '<div id="quiz-link"></div>'
    );
    mostrarLinkQuiz(it.id);
  }

  /* ---------- Desastres e clima ---------- */
  var MOMENTOS = {
    durante: { titulo: 'Durante: o que fazer agora', cor: 'vermelho' },
    depois: { titulo: 'Depois que passar', cor: 'amarelo' },
    antes: { titulo: 'Antes: como se preparar', cor: '' },
    prevencao: { titulo: 'Para prevenir', cor: '' },
    recomendacoes: { titulo: 'Recomendações', cor: '' }
  };
  function lista(itens) {
    return '<ul>' + itens.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
  }
  // Botões de ligação do topo. O campo "ligar" do arquivo troca os números e a ordem.
  var SERVICOS = { '199': 'Defesa Civil', '193': 'Bombeiros', '192': 'SAMU' };
  function botaoLigar(n) {
    return '<a class="btn-199' + (n === '199' ? '' : ' sos') + '" href="tel:' + esc(n) + '">' + icone('telefone') + '<span><b>' + esc(n) + '</b> ' + esc(SERVICOS[n] || '') + '</span></a>';
  }
  function desenharDesastre(it) {
    document.title = it.titulo + ' · ' + dados.textos.site.nome;
    var t = dados.textos.desastres;
    var secoes = (it.secoes || []).map(function (sc) {
      var m = MOMENTOS[sc.momento] || { titulo: '', cor: '' };
      return '<div class="secao' + (m.cor ? ' borda-' + m.cor : '') + '"><h2>' + esc(sc.titulo || m.titulo) + '</h2>' +
        lista(sc.itens || []) + (sc.texto_final ? '<p class="destaque">' + esc(sc.texto_final) + '</p>' : '') +
        '<p class="fontes-lista">Fonte: ' + esc((sc.fontes || []).map(textoFonte).join('; ')) + '</p></div>';
    }).join('');
    var termos = (it.termos || []).map(function (x) {
      return '<details><summary>O que é ' + esc(x.termo.toLowerCase()) + '?</summary><p>' + esc(x.explicacao) + '</p><p class="fontes-lista">Fonte: ' + esc(textoFonte(x.fonte)) + '</p></details>';
    }).join('');
    var limpeza = it.limpeza ? t.limpeza : null;
    var lepto = it.leptospirose ? t.leptospirose : null;
    var extra = { limpeza: limpeza, lepto: lepto };
    var semGerais = it.recomendacoes_gerais === false;
    mostrar(
      '<div class="topo"><a class="voltar" href="#desastres">' + icone('voltar') + 'Desastres e clima</a></div>' +
      '<h1>' + esc(it.titulo) + '</h1>' +
      (it.ilustracao ? '<img class="ilus" src="ilustracoes/' + esc(it.ilustracao) + '" alt="' + esc(it.ilustracao_alt || '') + '" onerror="this.remove()">' : '') +
      '<p class="detalhe">' + esc(it.o_que_e.texto) + ' <span class="fontes-lista">(' + esc(it.o_que_e.fontes.map(textoFonte).join('; ')) + ')</span></p>' +
      termos +
      '<div class="ligar-desastre">' + (it.ligar || ['199', '193']).map(botaoLigar).join('') + '</div>' +
      secoes +
      (limpeza ? '<div class="secao"><h2>' + esc(limpeza.titulo) + '</h2>' + lista(limpeza.itens) +
        '<p class="fontes-lista">Fonte: ' + esc(limpeza.fontes.map(textoFonte).join('; ')) + '</p></div>' : '') +
      (lepto ? '<div class="secao borda-amarelo"><h2>' + esc(lepto.titulo) + '</h2><p>' + esc(lepto.texto) + '</p>' +
        '<p>' + esc(lepto.ubs.intro) + '</p>' + lista(lepto.ubs.itens) +
        '<p><b>' + esc(lepto.urgente.intro) + '</b></p>' + lista(lepto.urgente.itens) +
        '<p class="fontes-lista">Fontes: ' + esc(lepto.fontes.map(textoFonte).join('; ')) + '</p></div>' : '') +
      (semGerais ? '' : htmlRecomendacoesGerais()) +
      (it.ver_tambem ? '<div class="secao"><h2>Se alguém se ferir ou passar mal</h2><ul>' + htmlVerTambem(it.ver_tambem) + '</ul></div>' : '') +
      '<div class="secao"><h2>Fontes</h2>' + htmlListaFontes(todasAsFontes([it, extra, semGerais ? {} : t.recomendacoes_gerais])) + '</div>' +
      '<p class="aviso">' + esc(dados.textos.aviso_legal.curto) + '</p>'
    );
  }

  /* ---------- Modo estudo (quiz) ----------
     As perguntas ficam em conteudo/quiz/<id>.yaml, com o mesmo id da situação ou do item.
     O quiz só aparece fora do atendimento: na tela final, no fim do item e na página #estudo. */
  var quiz = null; // { q, id, nome, ordem: [], i, acertos, respondida, opcoes: [] }
  function caminhoQuiz(id) { return 'quiz/' + id + '.yaml'; }
  function guardado(id) {
    try { return JSON.parse(localStorage.getItem('sg-quiz-' + id) || 'null'); } catch (e) { return null; }
  }
  function guardar(id, acertos, total) {
    try {
      var ant = guardado(id);
      if (!ant || acertos >= ant.melhor) localStorage.setItem('sg-quiz-' + id, JSON.stringify({ melhor: acertos, total: total }));
    } catch (e) { /* sem armazenamento */ }
  }
  function embaralhar(lista) {
    var a = lista.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function mostrarLinkQuiz(id) {
    carregarYaml(caminhoQuiz(id)).then(function (q) {
      var caixa = document.getElementById('quiz-link');
      if (!caixa || !q.perguntas || !q.perguntas.length) return;
      caixa.innerHTML = '<a class="bloco estudo" href="#estudo/' + esc(id) + '">' + icone('estudo') +
        '<div><b>Modo estudo</b><span>Teste o que aprendeu: ' + q.perguntas.length + ' perguntas, com a explicação e a fonte de cada resposta.</span></div></a>';
    }).catch(function () { /* sem quiz para este item */ });
  }
  function telaEstudo() {
    document.title = 'Modo estudo · ' + dados.textos.site.nome;
    var e = dados.textos.estudo || {};
    var emerg = dados.indice.emergencia || [];
    var dia = dados.indice.dia_a_dia || [];
    var doencas = (dados.indice.doencas_comuns || []).filter(function (s) { return s.guiado; });
    function linha(s) {
      return '<li data-quiz="' + esc(s.id) + '"><span>' + esc(s.nome) + '<small>Verificando...</small></span></li>';
    }
    mostrar(
      '<div class="topo"><a class="voltar" href="#inicio">' + icone('voltar') + 'Início</a></div>' +
      '<h1>Modo estudo</h1><p>' + esc(e.intro || '') + '</p>' +
      '<h2>Emergência agora</h2><ul class="lista-perg lista-quiz">' + emerg.filter(function (s) { return s.arquivo; }).map(linha).join('') + '</ul>' +
      '<h2>Doenças comuns</h2><ul class="lista-perg lista-quiz">' + doencas.map(linha).join('') + '</ul>' +
      '<div id="quiz-dia" hidden><h2>Cuidados do dia a dia</h2><ul class="lista-perg lista-quiz">' + dia.filter(function (s) { return s.arquivo; }).map(linha).join('') + '</ul></div>' +
      '<p class="aviso">' + esc(e.aviso || dados.textos.aviso_legal.curto) + '</p>'
    );
    Array.prototype.forEach.call(document.querySelectorAll('[data-quiz]'), function (li) {
      var id = li.getAttribute('data-quiz');
      var deDia = !!li.closest('#quiz-dia');
      carregarYaml(caminhoQuiz(id)).then(function (q) {
        var n = (q.perguntas || []).length;
        var g = guardado(id);
        var nome = li.querySelector('span').firstChild.textContent;
        li.innerHTML = '<a href="#estudo/' + esc(id) + '">' + esc(nome) +
          '<small>' + n + ' perguntas' + (g ? ' · melhor resultado: ' + g.melhor + ' de ' + g.total : '') + '</small></a>';
        if (deDia) document.getElementById('quiz-dia').hidden = false;
      }).catch(function () {
        if (deDia) { li.remove(); return; }
        li.querySelector('small').textContent = 'Em breve';
      });
    });
  }
  function iniciarQuiz(id) {
    var achado = itemDoIndice(id);
    if (!achado) return telaEstudo();
    tela.innerHTML = '<p class="carregando">Abrindo...</p>';
    carregarYaml(caminhoQuiz(id)).then(function (q) {
      quiz = { q: q, id: id, nome: achado.item.nome, ordem: embaralhar(q.perguntas.map(function (x, k) { return k; })), i: 0, acertos: 0, respondida: null, erros: [] };
      document.title = 'Modo estudo: ' + achado.item.nome + ' · ' + dados.textos.site.nome;
      desenharQuiz();
    }).catch(function () { telaEstudo(); });
  }
  function desenharQuiz() {
    var n = quiz.ordem.length;
    if (quiz.i >= n) return desenharQuizFim();
    var p = quiz.q.perguntas[quiz.ordem[quiz.i]];
    if (!quiz.respondida) quiz.opcoes = embaralhar([{ texto: p.certa, certa: true }].concat(p.erradas.map(function (t) { return { texto: t, certa: false }; })));
    var r = quiz.respondida;
    var botoes = quiz.opcoes.map(function (o, k) {
      var cls = 'btn btn-sec opcao-quiz';
      if (r) cls += o.certa ? ' certa' : (r.k === k ? ' errada' : ' apagada');
      return '<button type="button" class="' + cls + '" data-acao="quiz-opcao" data-k="' + k + '"' + (r ? ' disabled' : '') + '>' +
        (r && o.certa ? icone('certo') : '') + (r && !o.certa && r.k === k ? icone('errado') : '') + '<span>' + esc(o.texto) + '</span></button>';
    }).join('');
    var expl = '';
    if (r) {
      expl = '<div class="quiz-explica ' + (r.certa ? 'ok' : 'nao') + '" role="status"><b>' + (r.certa ? 'Resposta certa.' : 'Não é essa.') + '</b>' +
        '<p>' + esc(p.explicacao) + '</p><h3>Fontes</h3>' + htmlFontes(p.fontes) +
        (temClasse(p.fontes) ? '<p class="classe-nota">Classe da recomendação da AHA: 1 = recomendada; 2a = razoável; 2b = pode ser razoável; 3 = não fazer, porque não traz benefício ou faz mal.</p>' : '') + '</div>';
    }
    mostrar(
      '<div class="topo"><a class="voltar" href="#estudo">' + icone('voltar') + 'Modo estudo</a><a class="voltar sair" href="#' + esc(quiz.id) + '">Ver a situação</a></div>' +
      '<p class="progresso">' + esc(quiz.nome) + ' · Pergunta ' + (quiz.i + 1) + ' de ' + n + '</p>' +
      '<div class="barra" aria-hidden="true"><i style="width:' + Math.round((quiz.i + (r ? 1 : 0)) / n * 100) + '%"></i></div>' +
      '<h1 class="frase">' + esc(p.pergunta) + '</h1>' +
      '<div class="opcoes">' + botoes + '</div>' + expl +
      (r ? rodape('<button type="button" class="btn btn-pri" data-acao="quiz-proxima">' + (quiz.i + 1 < n ? 'Próxima pergunta' : 'Ver resultado') + '</button>') : '')
    );
    if (r) { var ex = tela.querySelector('.quiz-explica'); if (ex && ex.scrollIntoView) ex.scrollIntoView({ block: 'nearest' }); }
  }
  function desenharQuizFim() {
    var n = quiz.ordem.length;
    guardar(quiz.id, quiz.acertos, n);
    var e = dados.textos.estudo || {};
    var msg = quiz.acertos === n ? e.tudo_certo : (quiz.acertos >= Math.ceil(n * 0.7) ? e.bom : e.rever);
    var revisar = quiz.erros.map(function (k) { return '<li>' + esc(quiz.q.perguntas[k].pergunta) + '<br><b>' + esc(quiz.q.perguntas[k].certa) + '</b></li>'; }).join('');
    mostrar(
      '<div class="topo"><a class="voltar" href="#estudo">' + icone('voltar') + 'Modo estudo</a></div>' +
      '<p class="progresso">' + esc(quiz.nome) + '</p>' +
      '<div class="placar"><b>' + quiz.acertos + ' de ' + n + '</b><span>respostas certas</span></div>' +
      (msg ? '<p>' + esc(msg) + '</p>' : '') +
      (revisar ? '<div class="secao"><h2>Para revisar</h2><ul>' + revisar + '</ul></div>' : '') +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:16px">' +
      '<button type="button" class="btn btn-sec" data-acao="quiz-refazer">Refazer</button>' +
      '<a class="btn btn-pri" href="#' + esc(quiz.id) + '">Ver a situação</a></div>' +
      '<a class="btn btn-sec" style="margin-top:8px" href="#estudo">Outros temas</a>'
    );
  }
  function acaoQuiz(acao, el) {
    if (acao === 'quiz-opcao') {
      if (quiz.respondida) return true;
      var k = Number(el.getAttribute('data-k'));
      var certa = quiz.opcoes[k].certa;
      quiz.respondida = { k: k, certa: certa };
      if (certa) quiz.acertos++; else quiz.erros.push(quiz.ordem[quiz.i]);
      desenharQuiz();
      return true;
    }
    if (acao === 'quiz-proxima') { quiz.i++; quiz.respondida = null; desenharQuiz(); return true; }
    if (acao === 'quiz-refazer') { iniciarQuiz(quiz.id); return true; }
    return false;
  }

  /* ---------- cliques ---------- */
  tela.addEventListener('click', function (e) {
    var el = e.target.closest('[data-acao]');
    if (!el) return;
    var acao = el.getAttribute('data-acao');
    if (quiz && acaoQuiz(acao, el)) return;
    if (acao === 'porque-item' && itemAtual) return abrirPorque(itemAtual.porques[Number(el.getAttribute('data-k'))], el.textContent, 'Fechar');
    if (guia) acaoGuia(acao, el);
  });

  /* ---------- rotas (#inicio, #emergencia, #dia-a-dia, #luta, #doencas-comuns, #desastres, #<id>) ---------- */
  var TELAS_DE_LISTA = ['inicio', 'emergencia', 'dia-a-dia', 'doencas-comuns', 'desastres', 'como-usar', 'glossario', 'sobre', 'estudo'];
  function rota() {
    fecharPorque();
    var h = decodeURIComponent(location.hash.replace(/^#/, ''));
    if (h !== (guia && guia.s.id)) { guia = null; manterTelaAcesa(false); pararCrono(); pararMetro(); }
    itemAtual = null;
    quiz = null;
    avisoVersao.hidden = true;
    if (h === 'luta') marcarLuta(true);
    else if (!h || TELAS_DE_LISTA.indexOf(h) >= 0) marcarLuta(false);
    if (!h || h === 'inicio') return telaInicio();
    if (h === 'emergencia') return telaEmergencia();
    if (h === 'dia-a-dia') return telaDiaADia();
    if (h === 'luta') return telaLuta();
    if (h === 'doencas-comuns') return telaDoencasComuns();
    if (h === 'desastres') return telaDesastres();
    if (h === 'como-usar') return telaComoUsar();
    if (h === 'glossario') return telaGlossario();
    if (h === 'sobre') return telaSobre();
    if (h === 'estudo') return telaEstudo();
    if (h.indexOf('estudo/') === 0) return iniciarQuiz(h.slice(7));
    var achado = itemDoIndice(h);
    if (!achado || !achado.item.arquivo) return telaInicio();
    tela.innerHTML = '<p class="carregando">Abrindo...</p>';
    carregarYaml(achado.item.arquivo).then(function (obj) {
      if (achado.secao === 'emergencia' || achado.item.guiado) iniciarSituacao(obj);
      else if (achado.secao === 'desastres') desenharDesastre(obj);
      else desenharItem(obj);
    }).catch(function (err) { telaErro(err.message); });
  }

  Promise.all([carregarYaml('fontes.yaml'), carregarYaml('textos-gerais.yaml'), carregarYaml('indice.yaml')])
    .then(function (r) {
      dados.fontes = r[0]; dados.textos = r[1]; dados.indice = r[2];
      // Emergência agora aparece em ordem alfabética em todas as telas (pedido do Gabriel, dez. 2026).
      if (dados.indice.emergencia) dados.indice.emergencia.sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt-BR'); });
      window.addEventListener('hashchange', function () { navegou = true; rota(); });
      rota();
    })
    .catch(function (err) { telaErro(err.message + '. Verifique a conexão e recarregue a página.'); });

  /* ---------- instalar e sem internet ---------- */
  var pedidoInstalar = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); pedidoInstalar = e; desenharInstalar(); });
  window.addEventListener('appinstalled', function () { pedidoInstalar = null; desenharInstalar(); });
  function desenharInstalar() {
    var caixa = document.getElementById('instalar-caixa');
    if (!caixa) return;
    var instalado = window.matchMedia && window.matchMedia('(display-mode: standalone)').matches;
    if (instalado) { caixa.innerHTML = ''; return; }
    if (pedidoInstalar) {
      caixa.innerHTML = '<button type="button" class="btn btn-sec" id="btn-instalar">' + icone('baixar') + 'Instalar no celular</button>';
      document.getElementById('btn-instalar').addEventListener('click', function () {
        pedidoInstalar.prompt();
        pedidoInstalar.userChoice.finally(function () { pedidoInstalar = null; desenharInstalar(); });
      });
    } else {
      caixa.innerHTML = '<p class="detalhe"><a href="#como-usar">Como instalar no celular</a> para abrir mais rápido e usar sem internet.</p>';
    }
  }
  function mostrarStatusOffline() {
    var el = document.getElementById('offline-status');
    if (!el) return;
    if (!navigator.onLine) { el.textContent = 'Sem internet agora. Usando a cópia guardada no aparelho.'; return; }
    if (navigator.serviceWorker && navigator.serviceWorker.controller) el.textContent = 'Pronto para usar sem internet.';
  }
  window.addEventListener('online', mostrarStatusOffline);
  window.addEventListener('offline', mostrarStatusOffline);

  if ('serviceWorker' in navigator && location.protocol === 'https:' && !/claude|claudeusercontent/.test(location.hostname)) {
    // Página que já abriu com a cópia guardada e trocou de sw.js no meio: o conteúdo na tela é o antigo.
    var tinhaCopia = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (tinhaCopia) { versaoNova = true; atualizarAvisoVersao(); }
      tinhaCopia = true;
    });
    navigator.serviceWorker.register('sw.js').then(function (reg) {
      // Aplicativo instalado pode ficar dias aberto: ao voltar para ele, procura versão nova.
      document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'visible' && !guia && !versaoNova) reg.update().catch(function () {});
      });
    }).catch(function () {});
  }
})();
