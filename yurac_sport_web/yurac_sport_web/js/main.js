const root = document.documentElement;
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = document.getElementById('themeIcon');

    function applyTheme(theme) {
      root.setAttribute('data-theme', theme);
      themeIcon.className = theme === 'light' ? 'bi bi-moon-stars-fill' : 'bi bi-sun-fill';
      themeToggle.setAttribute('aria-label', theme === 'light' ? 'Activar modo oscuro' : 'Activar modo claro');
      document.querySelector('meta[name="theme-color"]').content = theme === 'light' ? '#f6f5f2' : '#101014';
    }
    const savedTheme = localStorage.getItem('yurac-theme');
    const preferredTheme = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    applyTheme(savedTheme || preferredTheme);

    themeToggle.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      localStorage.setItem('yurac-theme', next);
    });

    const menuToggle = document.getElementById('menuToggle');
    const navMenu = document.getElementById('navMenu');
    menuToggle.addEventListener('click', () => navMenu.classList.toggle('open'));
    navMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => navMenu.classList.remove('open')));
    document.getElementById('year').textContent = new Date().getFullYear();

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

    /* ===== Galería por categoría ===== */
    // Para usar tus propias fotos: cambia las rutas en "img" (ej. "assets/deportivas/modelo-1.jpg") y el nombre.
    // Puedes agregar o quitar zapatillas libremente en cada lista.
    const U = id => `https://images.unsplash.com/${id}?auto=format&fit=crop&q=85`;
    const SHOWCASE = {
      deportivas: { title: 'Deportivas', desc: 'Comodidad y energía para moverte.', items: [
        { name: 'Deportiva roja',   img: U('photo-1542291026-7eec264c27ff') },
        { name: 'Deportiva modelo 2', img: U('photo-1552346154-21d32810aba3') },
        { name: 'Deportiva modelo 3', img: U('photo-1549298916-b41d501d3772') }
      ]},
      urbanas: { title: 'Urbanas', desc: 'Diseños que completan tu outfit.', items: [
        { name: 'Urbana blanca',   img: U('photo-1549298916-b41d501d3772') },
        { name: 'Urbana modelo 2', img: U('photo-1542291026-7eec264c27ff') },
        { name: 'Urbana modelo 3', img: U('photo-1552346154-21d32810aba3') }
      ]},
      casuales: { title: 'Casuales', desc: 'Un clásico para todos los días.', items: [
        { name: 'Casual clásica',   img: U('photo-1552346154-21d32810aba3') },
        { name: 'Casual modelo 2',  img: U('photo-1549298916-b41d501d3772') },
        { name: 'Casual modelo 3',  img: U('photo-1542291026-7eec264c27ff') }
      ]}
    };
    const AUTO_SPEED = 45;      // píxeles por segundo
    const AUTO_DIRECTION = 1;   // 1 = las zapatillas se mueven de izquierda a derecha; -1 = de derecha a izquierda
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const showcase = document.getElementById('showcase');
    const track = document.getElementById('scTrack');
    const catButtons = document.querySelectorAll('.category-card[data-cat]');
    const WA = 'https://wa.me/51993493684?text=';
    let current = null, currentItems = [], setW = 0, pos = 0, last = 0, resumeAt = 0, hovering = false, dragging = false, lbOpen = false;

    function big(src) { return src.includes('unsplash.com') ? src.replace(/&q=85.*$/, '&w=1600&q=88') : src; }
    function small(src) { return src.includes('unsplash.com') ? src.replace(/&q=85.*$/, '&w=700&q=80') : src; }

    function buildTrack(cat) {
      const data = SHOWCASE[cat];
      currentItems = data.items;
      let repeat = Math.max(1, Math.ceil(6 / currentItems.length));   // cada "vuelta" tiene al menos 6 tarjetas
      const frag = document.createDocumentFragment();
      for (let copy = 0; copy < 3; copy++) {
        for (let r = 0; r < repeat; r++) {
          currentItems.forEach((it, i) => {
            const b = document.createElement('button');
            b.type = 'button'; b.className = 'sc-item'; b.dataset.i = i;
            b.setAttribute('aria-label', 'Ver en grande: ' + it.name);
            if (copy !== 1 || r !== 0) b.tabIndex = -1;        // solo el primer grupo entra en el orden de tabulación
            b.innerHTML = '<img loading="lazy" draggable="false" alt="' + it.name + '" src="' + small(it.img) + '"><span class="sc-cap">' + it.name + '<i class="bi bi-arrows-fullscreen"></i></span>';
            frag.appendChild(b);
          });
        }
      }
      track.replaceChildren(frag);
      document.getElementById('scTitle').textContent = data.title;
      document.getElementById('scDesc').textContent = data.desc;
      document.getElementById('scWhats').href = WA + encodeURIComponent('Hola YURAC SPORT, quiero ver más modelos ' + data.title.toLowerCase());
      requestAnimationFrame(() => {
        setW = track.scrollWidth / 3;
        pos = setW; track.scrollLeft = setW; last = 0;
      });
    }

    function openCat(cat) {
      if (current === cat) { closeShowcase(); return; }
      const wasOpen = showcase.classList.contains('open');
      current = cat;
      catButtons.forEach(b => b.setAttribute('aria-expanded', String(b.dataset.cat === cat)));
      buildTrack(cat);
      showcase.classList.add('open');
      if (!wasOpen) setTimeout(() => showcase.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' }), 320);
    }
    function closeShowcase() {
      showcase.classList.remove('open');
      catButtons.forEach(b => b.setAttribute('aria-expanded', 'false'));
      const btn = document.querySelector('.category-card[data-cat="' + current + '"]');
      current = null;
      if (btn) btn.focus({ preventScroll: true });
    }
    catButtons.forEach(b => b.addEventListener('click', () => openCat(b.dataset.cat)));
    document.getElementById('scClose').addEventListener('click', closeShowcase);

    /* Desplazamiento automático (se pausa al interactuar) */
    function wrap() {
      if (!setW) return;
      if (track.scrollLeft < setW * 0.5) { track.scrollLeft += setW; pos = track.scrollLeft; }
      else if (track.scrollLeft > setW * 1.5) { track.scrollLeft -= setW; pos = track.scrollLeft; }
    }
    function tick(t) {
      const dt = last ? Math.min(t - last, 60) : 0; last = t;
      const active = current && showcase.classList.contains('open') && !hovering && !dragging && !lbOpen && !document.hidden && t > resumeAt;
      if (active) {
        if (Math.abs(track.scrollLeft - pos) > 1.5) pos = track.scrollLeft;   // el usuario movió el carrusel
        pos -= AUTO_DIRECTION * AUTO_SPEED * dt / 1000;
        track.scrollLeft = pos; wrap();
      } else {
        pos = track.scrollLeft;
      }
      requestAnimationFrame(tick);
    }
    if (!reduceMotion) requestAnimationFrame(tick);
    function pause(ms) { resumeAt = performance.now() + ms; }

    track.addEventListener('mouseenter', () => { hovering = true; });
    track.addEventListener('mouseleave', () => { hovering = false; pause(600); });
    track.addEventListener('focusin', () => pause(4000));
    track.addEventListener('touchstart', () => pause(3500), { passive: true });
    track.addEventListener('touchend', () => pause(2500), { passive: true });
    track.addEventListener('wheel', () => pause(2500), { passive: true });
    let scrollTimer;
    track.addEventListener('scroll', () => { clearTimeout(scrollTimer); scrollTimer = setTimeout(wrap, 140); }, { passive: true });

    /* Arrastrar con el mouse (en pantallas táctiles se desliza con el dedo) */
    let startX = 0, startScroll = 0, moved = 0;
    track.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      dragging = true; moved = 0; startX = e.clientX; startScroll = track.scrollLeft;
    });
    window.addEventListener('pointermove', e => {
      if (!dragging) return;
      const dx = e.clientX - startX; moved = Math.max(moved, Math.abs(dx));
      if (moved > 5) track.classList.add('dragging');
      track.scrollLeft = startScroll - dx;
    });
    window.addEventListener('pointerup', () => {
      if (!dragging) return;
      dragging = false; pause(1500);
      setTimeout(() => track.classList.remove('dragging'), 0);
      wrap();
    });

    function step(dir) {
      const card = track.querySelector('.sc-item');
      const w = card ? card.getBoundingClientRect().width + 16 : 300;
      pause(3500);
      track.scrollBy({ left: dir * w, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
    document.getElementById('scPrev').addEventListener('click', () => step(-1));
    document.getElementById('scNext').addEventListener('click', () => step(1));

    /* Vista ampliada */
    const lb = document.getElementById('lightbox');
    const lbImg = document.getElementById('lbImg');
    let lbIndex = 0, lbOpener = null;
    function showLb(i) {
      lbIndex = (i + currentItems.length) % currentItems.length;
      const it = currentItems[lbIndex];
      lbImg.src = big(it.img); lbImg.alt = it.name;
      document.getElementById('lbName').textContent = it.name;
      document.getElementById('lbWhats').href = WA + encodeURIComponent('Hola YURAC SPORT, me interesa este modelo: ' + it.name + ' (' + SHOWCASE[current].title + ')');
    }
    function openLb(i, opener) {
      lbOpener = opener; lbOpen = true; showLb(i);
      lb.classList.add('open'); document.body.classList.add('lb-lock');
      document.getElementById('lbClose').focus();
    }
    function closeLb() {
      lbOpen = false; lb.classList.remove('open'); document.body.classList.remove('lb-lock');
      pause(1500);
      if (lbOpener) lbOpener.focus({ preventScroll: true });
    }
    track.addEventListener('click', e => {
      const item = e.target.closest('.sc-item');
      if (item && moved <= 5) openLb(+item.dataset.i, item);
      moved = 0;
    });
    document.getElementById('lbClose').addEventListener('click', closeLb);
    document.getElementById('lbPrev').addEventListener('click', () => showLb(lbIndex - 1));
    document.getElementById('lbNext').addEventListener('click', () => showLb(lbIndex + 1));
    lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', e => {
      if (!lbOpen) return;
      if (e.key === 'Escape') closeLb();
      else if (e.key === 'ArrowLeft') showLb(lbIndex - 1);
      else if (e.key === 'ArrowRight') showLb(lbIndex + 1);
      else if (e.key === 'Tab') {
        const f = [...lb.querySelectorAll('button, a[href]')];
        const first = f[0], lastEl = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastEl.focus(); }
        else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
      }
    });
    // Deslizar con el dedo dentro de la vista ampliada
    let lbX = null;
    lb.addEventListener('touchstart', e => { lbX = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', e => {
      if (lbX === null) return;
      const dx = e.changedTouches[0].clientX - lbX; lbX = null;
      if (Math.abs(dx) > 50) showLb(lbIndex + (dx < 0 ? 1 : -1));
    }, { passive: true });