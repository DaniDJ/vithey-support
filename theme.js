/* Mode d'affichage : Auto (suit l'appareil), Clair ou Sombre. Le choix reste sur l'appareil du visiteur
   (localStorage, jamais envoyé nulle part). Le script s'exécute avant l'affichage pour éviter un clignotement. */
(function () {
  var KEY = 'muskadia-theme';
  var root = document.documentElement;
  function read() {
    try { var v = localStorage.getItem(KEY); return v === 'light' || v === 'dark' ? v : 'auto'; } catch (e) { return 'auto'; }
  }
  function apply(mode) {
    if (mode === 'auto') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', mode);
  }
  apply(read());
  root.classList.add('js'); // l'en-tête commun replie son menu sur mobile seulement si le script tourne

  var L = {
    fr: { auto: 'Auto', light: 'Clair', dark: 'Sombre', label: 'Mode d’affichage' },
    en: { auto: 'Auto', light: 'Light', dark: 'Dark', label: 'Display mode' },
    it: { auto: 'Auto', light: 'Chiaro', dark: 'Scuro', label: 'Aspetto' },
    es: { auto: 'Auto', light: 'Claro', dark: 'Oscuro', label: 'Apariencia' },
    'pt-BR': { auto: 'Auto', light: 'Claro', dark: 'Escuro', label: 'Aparência' },
    de: { auto: 'Auto', light: 'Hell', dark: 'Dunkel', label: 'Darstellung' }
  };
  function lang() {
    var h = (location.hash || '').slice(1);
    if (L[h]) return h;
    var d = (root.getAttribute('lang') || '').replace('_', '-');
    if (L[d]) return d;
    var n = (navigator.language || 'en');
    return L[n] ? n : (L[n.slice(0, 2)] ? n.slice(0, 2) : 'en');
  }
  var HOME = { fr: '/', en: '/en/', it: '/it/', es: '/es/', 'pt-BR': '/pt-br/', de: '/de/' };
  var HOMEWORD = { fr: 'Accueil', en: 'Home page', it: 'Pagina iniziale', es: 'Inicio', 'pt-BR': 'Início', de: 'Startseite' };
  var ICON = { auto: '◐', light: '☀', dark: '☾' };
  var ORDER = ['auto', 'light', 'dark'];

  document.addEventListener('DOMContentLoaded', function () {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'mode-toggle';
    function paint() {
      var m = read(), t = L[lang()];
      b.textContent = ICON[m] + ' ' + t[m];
      b.setAttribute('aria-label', t.label + ' : ' + t[m]);
      b.title = t.label;
    }
    b.addEventListener('click', function () {
      var next = ORDER[(ORDER.indexOf(read()) + 1) % 3];
      try { if (next === 'auto') localStorage.removeItem(KEY); else localStorage.setItem(KEY, next); } catch (e) {}
      apply(next);
      paint();
    });
    window.addEventListener('hashchange', paint);
    paint();
    // En-tête commun : le bouton de thème prend sa place dans la barre (sinon il flotte en haut à droite)
    var slot = document.querySelector('.mode-slot');
    var langFixed = document.querySelector('.lang-fixed');
    if (!slot && langFixed) {
      // pages hors accueil : sélecteur de langue et bouton de thème côte à côte (plus de chevauchement
      // quand le libellé du thème s'allonge : « Sombre », « Dunkel »…)
      slot = document.createElement('div');
      slot.className = 'top-tools';
      langFixed.parentNode.insertBefore(slot, langFixed);
      slot.appendChild(langFixed);
    }
    (slot || document.body).appendChild(b);
    // en-tête commun, mobile et tablette : le bouton de thème descend dans le pied de page
    var foot = slot && slot.classList.contains('mode-slot') && document.querySelector('footer');
    if (foot) {
      var footSlot = document.createElement('div');
      footSlot.className = 'mode-foot';
      foot.appendChild(footSlot);
      var mq = window.matchMedia('(max-width: 62rem)');
      var place = function () { (mq.matches ? footSlot : slot).appendChild(b); };
      if (mq.addEventListener) mq.addEventListener('change', place); else mq.addListener(place);
      place();
    }
    // pages hors accueil : le bouton logo ramène à l'accueil de la langue affichée (guide, support… changent de langue par #code)
    var home = document.querySelector('.home-btn');
    if (home) {
      var setHome = function () { home.href = HOME[lang()] || '/'; home.title = HOMEWORD[lang()] || 'Muskadia'; };
      window.addEventListener('hashchange', setHome);
      setHome();
    }
    initHeader();
    initToTop();
  });

  // Bouton « haut de page » (accueils et pages SEO) : apparaît après un écran de défilement
  var TOP = { fr: 'Haut de page', en: 'Back to top', it: 'Torna su', es: 'Volver arriba', 'pt-BR': 'Voltar ao topo', de: 'Nach oben' };
  function initToTop() {
    if (!document.querySelector('.site-head')) return;
    var t = document.createElement('button');
    t.type = 'button';
    t.className = 'to-top';
    t.innerHTML = '<span aria-hidden="true">\u2191</span>';
    t.setAttribute('aria-label', TOP[lang()] || TOP.en);
    t.title = t.getAttribute('aria-label');
    t.addEventListener('click', function () {
      var smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
      var brand = document.querySelector('.site-head .brand');
      if (brand) brand.focus({ preventScroll: true });
    });
    function update() { t.classList.toggle('show', window.scrollY > window.innerHeight); }
    window.addEventListener('scroll', update, { passive: true });
    update();
    document.body.appendChild(t);
  }

  // Menus de l'en-tête commun (<details>) : un seul ouvert à la fois, fermés au clic extérieur et à Échap ;
  // bouton « Menu » sur mobile (aria-expanded).
  function initHeader() {
    var head = document.querySelector('.site-head');
    if (!head) return;
    var menus = head.querySelectorAll('details');
    var btn = head.querySelector('.menu-btn');
    function closeMenus(except) {
      for (var i = 0; i < menus.length; i++) if (menus[i] !== except) menus[i].open = false;
    }
    function setOpen(open) {
      head.classList.toggle('open', open);
      if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (!open) closeMenus();
    }
    for (var i = 0; i < menus.length; i++) {
      menus[i].addEventListener('toggle', function (e) { if (e.target.open) closeMenus(e.target); });
    }
    if (btn) btn.addEventListener('click', function () { setOpen(!head.classList.contains('open')); });
    document.addEventListener('click', function (e) {
      if (!head.contains(e.target)) { closeMenus(); setOpen(false); }
      else if (!e.target.closest('details')) closeMenus();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var open = head.querySelector('details[open]');
      if (open) { open.open = false; open.querySelector('summary').focus(); }
      else if (head.classList.contains('open')) { setOpen(false); btn.focus(); }
    });
    // un lien d'ancre de la même page referme le menu mobile
    head.addEventListener('click', function (e) { if (e.target.closest('a[href*="#"]')) setOpen(false); });
  }
})();
