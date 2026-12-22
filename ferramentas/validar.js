/* Confere o conteúdo antes de publicar: node ferramentas/validar.js
   Verifica: YAML válido, siglas de fonte cadastradas, ids de "ver_tambem" e "vai_para",
   ilustrações existentes, travessões, menção de dose (mg, ml) e os quizzes do modo estudo. */
var fs = require('fs'), path = require('path');
var raiz = path.join(__dirname, '..');
global.window = {};
var jsyaml = (function () { var m = { exports: {} }; new Function('module', 'exports', fs.readFileSync(path.join(raiz, 'app/vendor/js-yaml.min.js'), 'utf8'))(m, m.exports); return m.exports.load ? m.exports : window.jsyaml; })();
function ler(rel) { return jsyaml.load(fs.readFileSync(path.join(raiz, 'conteudo', rel), 'utf8')); }
var erros = [], avisos = 0;
function erro(arq, msg) { erros.push(arq + ': ' + msg); }
var fontes = ler('fontes.yaml'), indice = ler('indice.yaml');
var ids = {};
indice.emergencia.concat(indice.dia_a_dia, indice.desastres || []).forEach(function (s) { ids[s.id] = s; });
function varrer(obj, arq) {
  if (Array.isArray(obj)) return obj.forEach(function (x) { varrer(x, arq); });
  if (obj && typeof obj === 'object') {
    if (obj.ref && !fontes[obj.ref]) erro(arq, 'fonte não cadastrada: ' + obj.ref);
    if ('ref' in obj && !obj.local) erro(arq, 'fonte sem página/local: ' + obj.ref);
    Object.keys(obj).forEach(function (k) { varrer(obj[k], arq); });
  } else if (typeof obj === 'string') {
    if (/[\u2014\u2013]/.test(obj)) erro(arq, 'travessão no texto: "' + obj.slice(0, 60) + '"');
    if (/\b\d+(,\d+)?\s?(mg|mL|ml)\b/.test(obj)) erro(arq, 'possível dose: "' + obj.slice(0, 60) + '"');
  }
}
['fontes.yaml', 'textos-gerais.yaml', 'glossario.yaml'].forEach(function (a) { varrer(ler(a), a); });
function conferirIlustracao(arq, nome) { [].concat(nome || []).forEach(function (n) { if (!fs.existsSync(path.join(raiz, 'ilustracoes', n))) erro(arq, 'ilustração não existe: ' + n); }); }
// Todo tópico e toda tela do modo guiado precisa de imagem.
function exigirIlustracao(arq, onde, nome) { if (![].concat(nome || []).length) erro(arq, 'falta ilustracao em ' + onde); conferirIlustracao(arq, nome); }
var gerais = ler('textos-gerais.yaml');
exigirIlustracao('textos-gerais.yaml', 'ligar_192', gerais.ligar_192.ilustracao);
Object.keys(gerais.cores).forEach(function (c) { exigirIlustracao('textos-gerais.yaml', 'cores.' + c, gerais.cores[c].ilustracao); });
(ler('glossario.yaml').termos || []).forEach(function (t) { exigirIlustracao('glossario.yaml', t.termo, t.ilustracao); });
indice.emergencia.concat(indice.dia_a_dia, indice.desastres || []).forEach(function (s) {
  if (!s.arquivo) { console.log('Em breve (sem arquivo): ' + s.id); avisos++; return; }
  var o;
  try { o = ler(s.arquivo); } catch (e) { return erro(s.arquivo, 'YAML inválido: ' + e.message); }
  if (o.id !== s.id) erro(s.arquivo, 'id diferente do índice');
  varrer(o, s.arquivo);
  (o.ver_tambem || (o.final && o.final.ver_tambem) || []).forEach(function (v) { if (!ids[v]) erro(s.arquivo, 'ver_tambem inexistente: ' + v); });
  (o.nao_vale_para || []).forEach(function (n) { if (n.link && !ids[n.link]) erro(s.arquivo, 'link inexistente: ' + n.link); });
  if (o.secao !== 'emergencia') exigirIlustracao(s.arquivo, 'topo', o.ilustracao);
  if (o.secao === 'dia-a-dia') exigirIlustracao('indice.yaml', s.id, s.ilustracao);
  (o.passos || []).forEach(function (p) { if (o.secao === 'emergencia') exigirIlustracao(s.arquivo, 'passo ' + p.id, p.ilustracao); });
  var pids = (o.passos || []).map(function (p) { return p.id; });
  var publicos = ((o.publico && o.publico.opcoes) || []).map(function (op) { return op.id; });
  (o.passos || []).forEach(function (p) {
    (p.so_para || []).forEach(function (x) { if (publicos.indexOf(x) < 0) erro(s.arquivo, 'so_para com público inexistente: ' + x); });
    Object.keys(p.por_publico || {}).forEach(function (x) {
      if (publicos.indexOf(x) < 0) erro(s.arquivo, 'por_publico com público inexistente: ' + x);
      conferirIlustracao(s.arquivo, p.por_publico[x].ilustracao);
    });
    [p.desvio].concat(Object.keys(p.por_publico || {}).map(function (x) { return p.por_publico[x].desvio; })).forEach(function (d) {
      if (d && d.vai_para !== 'fim' && pids.indexOf(d.vai_para) < 0) erro(s.arquivo, 'desvio para passo inexistente: ' + d.vai_para);
    });
    if (p.atalho && !ids[p.atalho.situacao]) erro(s.arquivo, 'atalho para situação inexistente: ' + p.atalho.situacao);
  });
  if (o.gravidade) exigirIlustracao(s.arquivo, 'gravidade', o.gravidade.ilustracao);
  if (o.publico) exigirIlustracao(s.arquivo, 'publico', o.publico.ilustracao);
  (o.perguntas || []).forEach(function (q) { exigirIlustracao(s.arquivo, 'pergunta ' + q.id, q.ilustracao); });
  var qids = (o.perguntas || []).map(function (q) { return q.id; });
  (o.perguntas || []).forEach(function (q) { q.opcoes.forEach(function (op) { if (op.vai_para && op.vai_para !== 'fim' && qids.indexOf(op.vai_para) < 0) erro(s.arquivo, 'vai_para inexistente: ' + op.vai_para); }); });
  if (o.ligar_primeiro && (!o.ligar_primeiro.motivo || !o.ligar_primeiro.porque)) erro(s.arquivo, 'ligar_primeiro precisa de motivo e porque');
  if (o.cor_minima && (['amarelo', 'vermelho'].indexOf(o.cor_minima.cor) < 0 || !o.cor_minima.motivo)) erro(s.arquivo, 'cor_minima precisa de cor (amarelo ou vermelho) e motivo');
  if (o.secao === 'desastres') {
    if (!o.o_que_e || !o.o_que_e.fontes) erro(s.arquivo, 'falta o_que_e com fontes');
    (o.secoes || []).forEach(function (sc, k) { if (!sc.fontes || !sc.fontes.length) erro(s.arquivo, 'seção ' + (k + 1) + ' sem fonte'); });
  }
  if (o.secao === 'emergencia') (o.ligar_primeiro ? ['vermelho'] : ['amarelo', 'vermelho']).forEach(function (c) { if (!o.final || !o.final[c]) erro(s.arquivo, 'falta final.' + c); });
});
// Modo estudo: conteudo/quiz/<id>.yaml, com o id de uma situação ou item do índice.
var pastaQuiz = path.join(raiz, 'conteudo', 'quiz');
var nQuiz = 0;
if (fs.existsSync(pastaQuiz)) fs.readdirSync(pastaQuiz).filter(function (f) { return /\.yaml$/.test(f); }).forEach(function (f) {
  var arq = 'quiz/' + f, q;
  try { q = ler(arq); } catch (e) { return erro(arq, 'YAML inválido: ' + e.message); }
  nQuiz++;
  if (q.id + '.yaml' !== f) erro(arq, 'id diferente do nome do arquivo');
  if (!ids[q.id] || !ids[q.id].arquivo) erro(arq, 'id não existe no índice ou não tem arquivo: ' + q.id);
  if (!q.perguntas || !q.perguntas.length) erro(arq, 'sem perguntas');
  (q.perguntas || []).forEach(function (p, k) {
    var n = 'pergunta ' + (k + 1);
    if (!p.pergunta || !p.certa) erro(arq, n + ': falta pergunta ou certa');
    if (!p.erradas || p.erradas.length < 1) erro(arq, n + ': precisa de ao menos uma resposta errada');
    if ((p.erradas || []).indexOf(p.certa) >= 0) erro(arq, n + ': a certa aparece entre as erradas');
    if (!p.explicacao) erro(arq, n + ': falta explicacao');
    if (!p.fontes || !p.fontes.length) erro(arq, n + ': falta fonte');
  });
  varrer(q, arq);
  if (fs.readFileSync(path.join(raiz, 'sw.js'), 'utf8').indexOf('conteudo/' + arq) < 0) erro('sw.js', 'falta conteudo/' + arq + ' (rode sh ferramentas/atualizar-sw.sh)');
});
var sw = fs.readFileSync(path.join(raiz, 'sw.js'), 'utf8');
indice.emergencia.concat(indice.dia_a_dia, indice.desastres || []).forEach(function (s) { if (s.arquivo && sw.indexOf('conteudo/' + s.arquivo) < 0) erro('sw.js', 'falta ' + s.arquivo + ' (rode sh ferramentas/atualizar-sw.sh)'); });
if (erros.length) { console.log(erros.join('\n')); console.log('\n' + erros.length + ' problema(s).'); process.exit(1); }
console.log('Tudo certo: ' + Object.keys(ids).length + ' itens e ' + nQuiz + ' quizzes conferidos.');
