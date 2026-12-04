// 04/12 (dele): desenha a página de links. O mesmo desenho serve para a prévia da aba Links e para /links/ver.
(() => {
  const ICONES = {
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.4" cy="6.6" r="1.3" fill="currentColor"/>',
    tiktok: '<path fill="currentColor" d="M16.6 2h-3.3v13.3a2.9 2.9 0 1 1-2.9-2.9c.3 0 .6 0 .9.1V9.1a6.3 6.3 0 1 0 5.3 6.2V8.6a7.6 7.6 0 0 0 4.4 1.4V6.7a4.4 4.4 0 0 1-4.4-4.4z"/>',
    youtube: '<path fill="currentColor" d="M22.5 7.2a2.8 2.8 0 0 0-2-2C18.8 4.7 12 4.7 12 4.7s-6.8 0-8.5.5a2.8 2.8 0 0 0-2 2A29 29 0 0 0 1 12a29 29 0 0 0 .5 4.8 2.8 2.8 0 0 0 2 2c1.7.5 8.5.5 8.5.5s6.8 0 8.5-.5a2.8 2.8 0 0 0 2-2A29 29 0 0 0 23 12a29 29 0 0 0-.5-4.8zM9.8 15.1V8.9l5.6 3.1z"/>',
    whatsapp: '<path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15l-1.4 5 5.1-1.3A10 10 0 1 0 12 2zm5.3 13.9c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.4.6-.3.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.1 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.3z"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  };
  function rede(l) {
    const s = ((l.url || '') + ' ' + (l.titulo || '')).toLowerCase();
    if (/instagram/.test(s)) return 'instagram'; if (/tiktok/.test(s)) return 'tiktok';
    if (/youtube|youtu\.be/.test(s)) return 'youtube'; if (/whatsapp|wa\.me/.test(s)) return 'whatsapp'; return 'link';
  }
  const svg = nome => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.innerHTML = ICONES[nome] || ICONES.link; return s; };
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const fotoUrl = f => '/links/fotos/' + f;

  function render(box, d, opts = {}) {
    const a = d.aparencia || {}, p = d.perfil || {};
    const pg = el('div', 'lk-pg lk-t-' + (a.tema || 'foto') + ' lk-b-' + (a.botao || 'preto') + ' lk-f-' + (a.forma || 'pilula'));
    pg.style.setProperty('--lk-dest', a.destaque || '#F4C70F');
    const pc = a.pc || {}; pg.style.setProperty('--lk-larg', (pc.largura || 480) + 'px'); pg.style.setProperty('--lk-cart', ((pc.escuro ?? 28) / 100).toFixed(2)); if (pc.cartao === false) pg.classList.add('lk-semcartao'); // 04/12: ajustes do computador
    // 04/12 (dele): fundo com a foto escolhida (ou a do perfil), desfoque e escurecer ajustáveis
    const fundo = a.fundoFoto || p.foto;
    if (a.tema === 'foto' && fundo) {
      const bg = el('div', 'lk-bg'); bg.style.backgroundImage = 'url("' + fotoUrl(fundo) + '")';
      const desf = a.desfoque ?? 38, esc = a.escurecer ?? 55;
      bg.style.filter = 'blur(' + desf + 'px) brightness(' + (1 - esc / 100).toFixed(2) + ') saturate(1.15)';
      if (!desf) bg.style.inset = '0', bg.style.transform = 'none';
      pg.append(bg);
    }
    const col = el('div', 'lk-col');
    if (p.foto) { const im = el('img', 'lk-av'); im.src = fotoUrl(p.foto); im.alt = p.nome || ''; col.append(im); } else col.append(el('div', 'lk-av lk-av-vazio', (p.nome || 'B').slice(0, 1)));
    if (p.nome) col.append(el('h1', 'lk-nome', p.nome));
    if (p.bio) col.append(el('p', 'lk-bio', p.bio));
    if (p.bio2) col.append(el('p', 'lk-bio', p.bio2));
    const ativos = (d.links || []).filter(l => l.ativo !== false && (l.titulo || l.url));
    if (a.icones !== false) {
      const redes = el('div', 'lk-redes'), vistas = new Set();
      for (const l of ativos) { const r = rede(l); if (r === 'link' || vistas.has(r) || !l.url) continue; vistas.add(r);
        const ic = el('a', 'lk-ic'); ic.href = l.url; ic.target = '_blank'; ic.rel = 'noopener'; ic.title = l.titulo || r; ic.append(svg(r)); redes.append(ic); }
      if (vistas.size) col.append(redes);
    }
    const lista = el('div', 'lk-lista');
    for (const l of ativos) {
      const b = el('a', 'lk-bt' + (l.destaque ? ' lk-dest' : '') + (l.url ? '' : ' lk-sem')); if (l.url) { b.href = l.url; b.target = '_blank'; b.rel = 'noopener'; }
      if (opts.preview) b.addEventListener('click', e => e.preventDefault());
      if (l.foto) { const im = el('img', 'lk-th'); im.src = fotoUrl(l.foto); im.alt = ''; b.append(im); }
      else { const th = el('span', 'lk-th lk-th-ic'); th.append(svg(rede(l))); b.append(th); }
      b.append(el('span', 'lk-tt', l.titulo || l.url), el('span', 'lk-esp'));
      lista.append(b);
    }
    col.append(lista);
    // 04/12 (dele): rodapé com o nome do app e a mesma frase do Início do BEdit
    if (a.rodape !== false) {
      const rod = el('footer', 'lk-rod'), marca = el('div', 'lk-marca', 'B'); marca.append(el('span', '', 'edit'));
      const fr = el('p', 'lk-frase'); fr.append('Made in ', el('b', '', 'Ribeirão Preto'), el('span', 'lk-sep', '·'), 'by ', el('b', '', '@g.benedetti08'));
      const fr2 = el('p', 'lk-frase'); let ext; if (opts.fraseImg) { ext = el('img', 'lk-ext'); ext.src = opts.fraseImg; ext.alt = 'the extraordinary'; } else ext = el('em', '', 'the extraordinary'); // publicado: a frase vai como imagem (fonte sem licença para publicar)
      fr2.append('for everyone who wants to reach ', ext);
      rod.append(marca, fr, fr2); col.append(rod);
    }
    pg.append(col);
    box.replaceChildren(pg);
  }
  window.BLinks = { render, rede };
})();
