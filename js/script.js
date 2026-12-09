(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  // Mobile nav
  const toggle = $('#navToggle'), links = $('#navLinks');
  const setMenu = open => { links.classList.toggle('open', open); toggle.setAttribute('aria-expanded', open); };
  toggle.addEventListener('click', () => setMenu(!links.classList.contains('open')));
  $$('a', links).forEach(a => a.addEventListener('click', () => setMenu(false)));

  // Active nav link
  const navMap = new Map($$('a', links).map(a => [a.getAttribute('href').slice(1), a]));
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { navMap.forEach(a => a.classList.remove('active')); navMap.get(e.target.id)?.classList.add('active'); }
  }), { rootMargin: '-45% 0px -50% 0px' });
  navMap.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });

  // Scroll reveal
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
    reveals.forEach(r => io.observe(r));
  } else reveals.forEach(r => r.classList.add('in'));

  // Video modal (one shared player => never two videos at once)
  const modal = $('#modal'), box = $('#modalBox'), player = $('#player');
  let lastCard = null;
  const openVideo = card => {
    lastCard = card;
    box.className = 'modal__box is-' + card.dataset.format;
    player.poster = card.dataset.poster || '';
    player.src = card.dataset.video;
    player.setAttribute('aria-label', card.dataset.title);
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    player.play().catch(() => {});
    $('.modal__close').focus();
  };
  const closeVideo = () => {
    player.pause(); player.removeAttribute('src'); player.load();
    modal.hidden = true; document.body.style.overflow = '';
    lastCard?.focus();
  };
  $$('.card').forEach(c => c.addEventListener('click', () => openVideo(c)));
  $$('[data-close]', modal).forEach(b => b.addEventListener('click', closeVideo));
  document.addEventListener('keydown', e => {
    if (modal.hidden) return;
    if (e.key === 'Escape') closeVideo();
    if (e.key === 'Tab') {
      const f = $$('button, video', modal), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // ---- Theme + language ----
  const root = document.documentElement;
  const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };

  const themeBtn = $('#themeBtn');
  const setTheme = t => {
    root.dataset.theme = t; store.set('theme', t);
    const ar = root.lang === 'ar';
    themeBtn.setAttribute('aria-label', t === 'light' ? (ar ? 'التبديل إلى الوضع الداكن' : 'Switch to dark mode') : (ar ? 'التبديل إلى الوضع الفاتح' : 'Switch to light mode'));
  };
  themeBtn.addEventListener('click', () => setTheme(root.dataset.theme === 'light' ? 'dark' : 'light'));

  // [selector, Arabic text]. English is read from the page itself the first time.
  const AR = [
    ['.nav__links a[href="#about"]', 'نبذة'], ['.nav__links a[href="#work"]', 'أعمالي'],
    ['.nav__links a[href="#services"]', 'خدماتي'], ['.nav__links a[href="#contact"]', 'تواصل'],
    ['.nav__logo span', 'مينا سعيد'], ['.hero h1', 'مينا سعيد'],
    ['.hero__title', 'محرر فيديو ومصمم بصري'],
    ['.hero__tag', '"أحوّل الأفكار إلى حياة، إطارًا بعد إطار."'],
    ['.hero__intro', 'أصنع محتوى فيديو جذابًا من خلال مونتاج مدروس وإيقاع إبداعي واهتمام بالتفاصيل.'],
    ['.hero__cta .btn--primary', 'شاهد أعمالي'], ['.hero__cta .btn--ghost', 'تحدّث معي'],
    ['.hero__badge', 'متاح لمشاريع جديدة'],
    ['#about h2', 'نبذة صغيرة عني'],
    ['#about p:nth-of-type(1)', 'أنا مينا سعيد، محرر فيديو ومصمم بصري، وخلفيتي في التصميم الجرافيكي.'],
    ['#about p:nth-of-type(2)', 'أركّز على صناعة محتوى فيديو جذاب بأسلوب بصري نظيف وإيقاع مدروس واهتمام بالتفاصيل.'],
    ['#about p:nth-of-type(3)', 'تساعدني خلفيتي في التصميم على التعامل مع كل مشروع بفهم للتكوين والخطوط والألوان والتسلسل البصري.'],
    ['#work .section__head h2', 'أعمال مختارة'],
    ['#work .section__head p', 'مجموعة من المشاريع تعكس أسلوبي في المونتاج وسرد القصص بصريًا.'],
    ['#work .group-title:nth-of-type(1)', 'محتوى قصير'], ['#work .group-title:nth-of-type(2)', 'محتوى طويل'],
    ['.more__text strong', 'شاهد المزيد من الفيديوهات'], ['.more__text small', 'تصفّح الأعمال كاملة على Behance'],
    ['#services h2', 'الخدمات'],
    ['.service:nth-child(1) h3', 'مونتاج الفيديوهات القصيرة'],
    ['.service:nth-child(1) p', 'تنفيذ فيديوهات عمودية جذابة لإنستجرام ريلز وتيك توك ومنصات التواصل الأخرى، بإيقاع إبداعي وعرض بصري متقن.'],
    ['.service:nth-child(2) h3', 'مونتاج فيديوهات يوتيوب'],
    ['.service:nth-child(2) p', 'مونتاج فيديوهات يوتيوب منظمة بقطعات نظيفة وإيقاع جذاب وصوت مُحسَّن وهوية بصرية متسقة.'],
    ['.service:nth-child(3) h3', 'فيديوهات تعليمية وطبية'],
    ['.service:nth-child(3) p', 'مونتاج المحتوى التعليمي والطبي مع التركيز على الوضوح والتسلسل المنطقي والعناصر البصرية الداعمة.'],
    ['#contact h2', 'عندك فكرة؟'], ['.contact__lead', 'لنحوّلها إلى واقع.'],
    ['.contact__lead + p', 'متاح لمشاريع العمل الحر والتعاون الإبداعي.'], ['#talkBtn', 'تحدّث معي'],
    ['.channels li:nth-child(1) span', 'واتساب'], ['.channels li:nth-child(2) span', 'إنستجرام'],
    ['.channels li:nth-child(3) span', 'جيميل'], ['.channels li:nth-child(4) span', 'بيهانس'],
    ['.tools li:nth-child(1)', ' مونتاج الفيديو'], ['.tools li:nth-child(2)', ' موشن جرافيك ومؤثرات'],
    ['.tools li:nth-child(3)', ' تعديل الصور'], ['.tools li:nth-child(4)', ' رسوم متجهة وأصول تصميم'],
    ['.footer > p', ' مينا سعيد. الأعمال تتحدث عن نفسها.']
  ];
  const MARQ = { en: ['Reels', 'TikTok', 'YouTube', 'Educational', 'Medical', 'Motion', 'Color', 'Typography'], ar: ['ريلز', 'تيك توك', 'يوتيوب', 'تعليمي', 'طبي', 'موشن', 'ألوان', 'خطوط'] };
  const textNode = el => [...el.childNodes].reverse().find(n => n.nodeType === 3 && n.textContent.trim());
  const items = AR.map(([sel, ar]) => { const el = $(sel); const n = el && textNode(el); return n ? { n, ar, en: n.textContent } : null; }).filter(Boolean);
  const TITLE = { en: document.title, ar: 'مينا سعيد — محرر فيديو ومصمم بصري' };

  const langBtn = $('#langBtn');
  const setLang = l => {
    root.lang = l; root.dir = l === 'ar' ? 'rtl' : 'ltr'; store.set('lang', l);
    items.forEach(i => { i.n.textContent = i[l]; });
    $('.marquee__track').innerHTML = Array(4).fill(MARQ[l].map(w => `<span>${w}</span>`).join('')).join('');
    document.title = TITLE[l];
    langBtn.textContent = l === 'ar' ? 'EN' : 'AR';
    langBtn.setAttribute('aria-label', l === 'ar' ? 'Switch to English' : 'التبديل إلى العربية');
    setTheme(root.dataset.theme === 'light' ? 'light' : 'dark');
  };
  langBtn.addEventListener('click', () => setLang(root.lang === 'ar' ? 'en' : 'ar'));
  setLang(store.get('lang') === 'ar' ? 'ar' : 'en');

  $('#year').textContent = new Date().getFullYear();
})();
