/* Ícones em SVG (traço), usados nas grades, faixas de cor e botões.
   Para acrescentar um ícone, crie uma chave nova com o conteúdo interno do <svg viewBox="0 0 48 48">. */
window.ICONES = {
  gota: '<path d="M24 6c7 10 12 16 12 23a12 12 0 0 1-24 0c0-7 5-13 12-23z"/>',
  chama: '<path d="M24 5c2 8 10 11 10 22a10 10 0 0 1-20 0c0-6 3-9 5-12 1 4 3 6 5 6-2-6-1-11 0-16z"/><path d="M24 30c2 2 4 4 4 7a4 4 0 0 1-8 0c0-3 2-5 4-7z"/>',
  frasco: '<path d="M19 6h10M21 6v12L11 38a3 3 0 0 0 3 4h20a3 3 0 0 0 3-4L27 18V6"/><path d="M15 30h18"/>',
  escorpiao: '<path d="M24 38c-5 0-8-3-8-7s3-7 8-7 8 3 8 7-3 7-8 7z"/><path d="M24 24c0-6 2-10 7-13 4-2 7 0 6 3l-3 1"/><path d="M16 29l-6-3M16 33l-6 1M32 29l6-3M32 33l6 1M19 37l-4 5M29 37l4 5"/><path d="M20 24l-6-8-4 1M28 24l-1-4"/>',
  cobra: '<path d="M8 40c6 0 8-4 14-4s8 4 14 4 6-6 0-8c-5-2-12-2-15-6s0-10 6-11"/><path d="M27 15c3-2 6-2 8 0 2 2 0 5-3 5l-5-1"/><path d="M35 17l5-1M40 16l2-2M40 16l2 2"/>',
  aranha: '<ellipse cx="24" cy="28" rx="6" ry="7"/><circle cx="24" cy="18" r="4"/><path d="M19 24l-7-6-4 2M19 28l-9-2-3 4M19 31l-8 3-2 5M20 34l-5 6-1 4M29 24l7-6 4 2M29 28l9-2 3 4M29 31l8 3 2 5M28 34l5 6 1 4"/>',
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
  baixar: '<path d="M24 6v24M14 20l10 10 10-10M8 40h32"/>',
  nuvem: '<path d="M14 34a8 8 0 0 1-1-16 11 11 0 0 1 21-2 9 9 0 0 1 1 18z"/><path d="M18 40l-2 4M26 40l-2 4M34 40l-2 4"/>',
  chuva: '<path d="M14 28a8 8 0 0 1-1-16 11 11 0 0 1 21-2 9 9 0 0 1 1 18z"/><path d="M16 33l-3 7M24 33l-3 7M32 33l-3 7"/>',
  alagamento: '<path d="M10 26h28M12 26V16h24v10"/><circle cx="17" cy="27" r="3"/><circle cx="31" cy="27" r="3"/><path d="M4 32c4 3 8 3 12 0s8-3 12 0 8 3 12 0 4-2 4-2M4 40c4 3 8 3 12 0s8-3 12 0 8 3 12 0"/>',
  enxurrada: '<path d="M6 10c10 2 14 10 18 16s10 10 18 12"/><path d="M6 20c8 2 12 8 15 13s8 8 15 9M30 14l4-2M22 8l4-2"/>',
  inundacao: '<path d="M10 24L24 12l14 12"/><path d="M14 22v10M34 22v10"/><path d="M4 32c4 3 8 3 12 0s8-3 12 0 8 3 12 0 4-2 4-2M4 40c4 3 8 3 12 0s8-3 12 0 8 3 12 0"/>',
  vento: '<path d="M6 18h24a5 5 0 1 0-5-5M6 26h32a5 5 0 1 1-5 5M6 34h16"/>',
  tornado: '<path d="M6 8h36M10 16h28M14 24h20M18 32h12M21 40h6"/>',
  granizo: '<path d="M14 26a8 8 0 0 1-1-16 11 11 0 0 1 21-2 9 9 0 0 1 1 18z"/><circle cx="16" cy="34" r="2.5"/><circle cx="26" cy="38" r="2.5"/><circle cx="34" cy="32" r="2.5"/><circle cx="20" cy="43" r="1.5"/>',
  raio: '<path d="M27 4L11 27h11l-3 17 18-25H25l2-15z"/>',
  sol: '<circle cx="24" cy="24" r="8"/><path d="M24 4v6M24 38v6M4 24h6M38 24h6M10 10l4 4M34 34l4 4M10 38l4-4M34 14l4-4"/>',
  umidade: '<path d="M24 6c7 10 12 16 12 23a12 12 0 0 1-24 0c0-7 5-13 12-23z"/><path d="M18 34l12-12M19 24h.01M29 33h.01"/>',
  incendio: '<path d="M6 42h36"/><path d="M14 42V30l-5 6M14 34l5-5"/><path d="M30 42c-6 0-8-4-8-8 0-5 4-7 5-12 3 4 9 7 9 12 0 5-2 8-6 8z"/>',
  deslizamento: '<path d="M4 40h40L22 12 4 30z"/><path d="M18 22l4 5-3 4 3 4M30 36h.01M36 38h.01M26 39h.01"/>',
  barragem: '<path d="M6 12h10l6 30H6z"/><path d="M22 20c4 2 6 2 10 0s6-2 10 0M24 28c4 2 6 2 9 0s6-2 9 0M26 36c4 2 6 2 8 0s6-2 8 0"/>',
  estudo: '<path d="M4 18l20-9 20 9-20 9z"/><path d="M12 22v10c4 4 20 4 24 0V22M44 18v12"/>',
  certo: '<path d="M10 25l9 9 19-20"/>',
  errado: '<path d="M14 14l20 20M34 14L14 34"/>',
  sair: '<path d="M20 8H10v32h10"/><path d="M22 24h18M32 16l8 8-8 8"/>'
};

window.icone = function (nome, viewBox) {
  var corpo = window.ICONES[nome] || window.ICONES.alerta;
  return '<svg viewBox="' + (viewBox || '0 0 48 48') + '" aria-hidden="true" focusable="false">' + corpo + '</svg>';
};
