/* Ícones em SVG (traço), usados nas grades, faixas de cor e botões.
   Para acrescentar um ícone, crie uma chave nova com o conteúdo interno do <svg viewBox="0 0 48 48">. */
window.ICONES = {
  gota: '<path d="M24 6c7 10 12 16 12 23a12 12 0 0 1-24 0c0-7 5-13 12-23z"/>',
  chama: '<path d="M24 5c2 8 10 11 10 22a10 10 0 0 1-20 0c0-6 3-9 5-12 1 4 3 6 5 6-2-6-1-11 0-16z"/><path d="M24 30c2 2 4 4 4 7a4 4 0 0 1-8 0c0-3 2-5 4-7z"/>',
  frasco: '<path d="M19 6h10M21 6v12L11 38a3 3 0 0 0 3 4h20a3 3 0 0 0 3-4L27 18V6"/><path d="M15 30h18"/>',
  pata: '<circle cx="14" cy="20" r="4"/><circle cx="21" cy="12" r="4"/><circle cx="29" cy="12" r="4"/><circle cx="35" cy="20" r="4"/><path d="M24 23c6 0 11 7 11 12 0 4-4 5-6 4l-5-2-5 2c-2 1-6 0-6-4 0-5 5-12 11-12z"/>',
  abelha: '<ellipse cx="24" cy="28" rx="9" ry="12"/><path d="M15 25h18M15 31h18M24 16v-4M20 8l4 4 4-4"/><path d="M15 22c-6-6-12-2-9 3 2 3 6 2 9 0M33 22c6-6 12-2 9 3-2 3-6 2-9 0"/><path d="M24 40v4"/>',
  prego: '<path d="M14 8h20M24 8v28l-2 6M22 16h4M22 24h4"/>',
  corte: '<path d="M10 38L38 10"/><path d="M14 30l4 4M20 24l4 4M26 18l4 4"/>',
  arranhao: '<path d="M10 16c8-2 20-2 28 0M10 24c8-2 20-2 28 0M10 32c8-2 20-2 28 0"/>',
  tornozelo: '<path d="M18 4v22c0 4-2 6-6 8-3 2-2 8 2 8h22c4 0 4-5 0-6l-8-3c-2-1-2-3-2-5V4"/>',
  olho: '<path d="M4 24s8-12 20-12 20 12 20 12-8 12-20 12S4 24 4 24z"/><circle cx="24" cy="24" r="5"/>',
  nariz: '<path d="M24 6c-2 10-8 18-8 24a6 6 0 0 0 6 6h4a6 6 0 0 0 6-6c0-6-6-14-8-24z"/><path d="M22 38v6M26 38v4"/>',
  sirene: '<path d="M14 34V24a10 10 0 0 1 20 0v10"/><path d="M10 34h28v6H10zM24 4v4M8 12l3 3M40 12l-3 3"/>',
  curativo: '<rect x="6" y="17" width="36" height="14" rx="7" transform="rotate(-30 24 24)"/><path d="M20 22h.01M24 24h.01M28 26h.01M22 27h.01M26 21h.01"/>',
  casa: '<path d="M6 22L24 8l18 14"/><path d="M11 19v21h26V19"/><path d="M20 40V28h8v12"/>',
  unidade: '<rect x="8" y="12" width="32" height="28" rx="2"/><path d="M24 18v12M18 24h12M16 40v-5h16v5"/>',
  telefone: '<path d="M13 21a26 26 0 0 0 14 14l5-5c.6-.6 1.4-.7 2-.4 2 .8 4.4 1.2 6.6 1.2 1.2 0 2 .8 2 2V40c0 1.2-.8 2-2 2C21 42 6 27 6 7.6c0-1.2.8-2 2-2h7.2c1.2 0 2 .8 2 2 0 2.4.4 4.6 1.2 6.6.2.6.1 1.4-.4 2z"/>',
  alerta: '<path d="M24 6L4 42h40z"/><path d="M24 20v10M24 36h.01"/>',
  voltar: '<path d="M30 10L16 24l14 14"/>',
  lupa: '<circle cx="21" cy="21" r="12"/><path d="M30 30l11 11"/>',
  ajuda: '<circle cx="24" cy="24" r="18"/><path d="M18 19a6 6 0 1 1 9 5c-2 1-3 2-3 5M24 35h.01"/>',
  livro: '<path d="M8 10c6-2 11-1 16 3 5-4 10-5 16-3v28c-6-2-11-1-16 3-5-4-10-5-16-3z"/><path d="M24 13v28"/>',
  info: '<circle cx="24" cy="24" r="18"/><path d="M24 22v12M24 15h.01"/>',
  mapa: '<path d="M24 44s14-14 14-24a14 14 0 0 0-28 0c0 10 14 24 14 24z"/><circle cx="24" cy="20" r="5"/>',
  baixar: '<path d="M24 6v24M14 20l10 10 10-10M8 40h32"/>'
};

window.icone = function (nome, viewBox) {
  var corpo = window.ICONES[nome] || window.ICONES.alerta;
  return '<svg viewBox="' + (viewBox || '0 0 48 48') + '" aria-hidden="true" focusable="false">' + corpo + '</svg>';
};
