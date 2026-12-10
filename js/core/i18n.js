/* ==========================================================================
   TALETRIP – BILINGUAL ENGINE (Đọc trực tiếp từ content-vi.js & content-en.js)
   ========================================================================== */

(function () {
  const STORAGE_KEY = 'taletrip_lang';
  let currentLang = localStorage.getItem(STORAGE_KEY) || 'vi';
  if (currentLang !== 'vi' && currentLang !== 'en') currentLang = 'vi';

  function getContentPack(lang = currentLang) {
    return lang === 'en' ? window.TaleTripContentEN : window.TaleTripContentVI;
  }

  function normalizeText(str) {
    return (str || '').replace(/\s+/g, ' ').trim();
  }

  function getLang() {
    return currentLang;
  }

  function t(key) {
    const pack = getContentPack();
    return (pack && pack.ui && pack.ui[key]) || key;
  }

  /* Dịch các phần tử có thuộc tính data-i18n, data-i18n-aria và data-nav-id */
  function translateDataAttributes() {
    const pack = getContentPack();
    if (!pack) return;

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n;
      const val = pack.ui?.[key];
      if (val) el.textContent = val;
    });

    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const key = el.getAttribute('data-i18n-aria');
      const val = pack.ui?.[key];
      if (val) el.setAttribute('aria-label', val);
    });

    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const key = el.getAttribute('data-i18n-title');
      const val = pack.ui?.[key];
      if (val) el.setAttribute('title', val);
    });

    document.querySelectorAll('[data-nav-id]').forEach((el) => {
      const navId = el.dataset.navId;
      const item = pack.navItems?.find((n) => n.id === navId);
      if (!item) return;

      const field = el.dataset.navField || 'title';
      if (item[field]) el.textContent = item[field];
    });
  }

  /* Dịch văn bản & HTML nội tuyến trên Trang chủ và 7 trang con */
  function translateTextNodesAndBlocks() {
    const viPack = window.TaleTripContentVI;
    const enPack = window.TaleTripContentEN;
    if (!viPack || !enPack) return;

    const pairs = { ...(viPack.ui || {}), ...(enPack.textPairs || {}) };
    // Map ngược từ vi.ui -> en.ui để dịch cả các nút tĩnh
    Object.keys(viPack.ui || {}).forEach((k) => {
      const viStr = normalizeText(viPack.ui[k]);
      const enStr = enPack.ui?.[k];
      if (viStr && enStr) pairs[viStr] = enStr;
    });

    const selectors = ['h1', 'h2', 'h3', 'h4', 'p', 'li', 'span', 'a', 'button'].join(',');

    document.querySelectorAll(selectors).forEach((el) => {
      const hasComplexChildren = Array.from(el.children).some(
        (child) => child.tagName !== 'STRONG' && child.tagName !== 'EM'
      );
      if (hasComplexChildren) return;

      if (!el.dataset.viHtml) {
        el.dataset.viHtml = normalizeText(el.innerHTML);
      }

      const viSource = el.dataset.viHtml;
      if (!viSource) return;

      if (currentLang === 'vi') {
        if (normalizeText(el.innerHTML) !== viSource) {
          el.innerHTML = viSource;
        }
      } else {
        const enTranslation = pairs[viSource];
        if (enTranslation) {
          el.innerHTML = enTranslation;
        }
      }
    });

    // Dịch dữ liệu Lightbox (Mục 2 & Mục 7)
    document.querySelectorAll('[data-lightbox-title]').forEach((el) => {
      if (!el.dataset.viLbTitle) el.dataset.viLbTitle = el.dataset.lightboxTitle;
      if (!el.dataset.viLbDesc) el.dataset.viLbDesc = el.dataset.lightboxDesc || '';

      if (currentLang === 'vi') {
        el.dataset.lightboxTitle = el.dataset.viLbTitle;
        el.dataset.lightboxDesc = el.dataset.viLbDesc;
      } else {
        const titleEn = pairs[normalizeText(el.dataset.viLbTitle)];
        if (titleEn) el.dataset.lightboxTitle = titleEn.replace(/<[^>]+>/g, '');

        const parts = el.dataset.viLbDesc.split(/(?<=\.)\s+/);
        const translatedParts = parts.map((part) => {
          const clean = normalizeText(part);
          const direct = pairs[clean];
          if (direct) return direct.replace(/<[^>]+>/g, '');
          const withStrong = pairs['<strong>Gợi ý:</strong> ' + clean.replace(/^Gợi ý:\s*/, '')];
          if (withStrong) return withStrong.replace(/<[^>]+>/g, '');
          return part;
        });
        el.dataset.lightboxDesc = translatedParts.join(' ');
      }
    });
  }

  function updateLangToggleButtons() {
    document.querySelectorAll('[data-lang-btn], .lang-switch__btn[data-lang]').forEach((btn) => {
      const langVal = btn.dataset.langBtn || btn.dataset.lang;
      const isMatch = langVal === currentLang;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-pressed', String(isMatch));
    });
    document.documentElement.lang = currentLang;
  }

  function applyTranslations() {
    updateLangToggleButtons();
    translateDataAttributes();
    translateTextNodesAndBlocks();

    const eventDetail = { detail: { lang: currentLang } };
    window.dispatchEvent(new CustomEvent('taletrip:langchange', eventDetail));
    document.dispatchEvent(new CustomEvent('taletrip:langchange', eventDetail));
  }

  function setLang(lang) {
    if (lang !== 'vi' && lang !== 'en') return;
    currentLang = lang;
    localStorage.setItem(STORAGE_KEY, lang);
    applyTranslations();
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-lang-btn], .lang-switch__btn[data-lang]');
    if (btn) setLang(btn.dataset.langBtn || btn.dataset.lang);
  });

  window.TaleTripI18n = {
    getLang,
    getContentPack,
    setLang,
    t,
    applyTranslations
  };
})();