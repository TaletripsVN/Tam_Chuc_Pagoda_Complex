/* ==========================================================================
   TALETRIP – SHARED LAYOUT RENDERER
   Tự động sinh Header, Drawer Menu 7 mục, Page Transition & Footer
   Tự xử lý đường dẫn tương đối để mở trực tiếp từng trang HTML không bị lỗi
   ========================================================================== */

(function () {
  const ROUTES = [
    { id: 'home',     num: '00', i18n: 'nav.home', label: 'Trang chủ',          path: 'index.html' },
    { id: 'lich-su',  num: '01', i18n: 'nav.01',   label: 'Câu chuyện lịch sử', path: 'pages/lich-su.html' },
    { id: 'dia-danh', num: '02', i18n: 'nav.02',   label: 'Khám phá địa danh',  path: 'pages/dia-danh.html' },
    { id: 'van-hoa',  num: '03', i18n: 'nav.03',   label: 'Văn hóa',            path: 'pages/van-hoa.html' },
    { id: 'am-thuc',  num: '04', i18n: 'nav.04',   label: 'Ẩm thực',            path: 'pages/am-thuc.html' },
    { id: 'duong-di', num: '05', i18n: 'nav.05',   label: 'Đường đi',           path: 'pages/duong-di.html' },
    { id: 'cam-nang', num: '06', i18n: 'nav.06',   label: 'Cẩm nang du lịch',   path: 'pages/cam-nang.html' },
    { id: 'check-in', num: '07', i18n: 'nav.07',   label: 'Check-in',           path: 'pages/check-in.html' }
  ];

  function getRootPrefix() {
    return document.body.dataset.root || './';
  }

  function resolvePath(relativePath) {
    return getRootPrefix() + relativePath;
  }

  function getAdjacentRoutes(currentId) {
    const idx = ROUTES.findIndex((r) => r.id === currentId);
    const safeIdx = idx === -1 ? 0 : idx;
    const prevIdx = (safeIdx - 1 + ROUTES.length) % ROUTES.length;
    const nextIdx = (safeIdx + 1) % ROUTES.length;
    return { prev: ROUTES[prevIdx], next: ROUTES[nextIdx] };
  }

  function renderHeaderAndDrawer() {
    const currentId = document.body.dataset.page || 'home';
    const { prev, next } = getAdjacentRoutes(currentId);

    const headerMount = document.getElementById('site-header-mount');
    if (headerMount) {
      headerMount.innerHTML = `
        <header class="site-header" id="siteHeader">
          <div class="site-header__inner">
            <div class="header-left">
              <button
                type="button"
                class="menu-toggle"
                id="menuToggleBtn"
                aria-expanded="false"
                aria-controls="navDrawer"
                data-i18n-aria="nav.menu"
              >
                <span class="menu-toggle__icon" aria-hidden="true">
                  <span></span><span></span><span></span>
                </span>
                <span class="menu-toggle__label" data-i18n="nav.menu">Danh mục</span>
              </button>
            </div>

            <a href="${resolvePath('index.html')}" class="site-brand" data-nav-link>
              <span class="site-brand__name">TALETRIP</span>
              <span class="site-brand__sub">CHÙA TAM CHÚC</span>
            </a>

            <div class="header-right">
              <div class="lang-switch" role="group" aria-label="Chuyển đổi ngôn ngữ">
                <button type="button" class="lang-switch__btn is-active" data-lang="vi" data-lang-btn="vi" aria-pressed="true">VI</button>
                <button type="button" class="lang-switch__btn" data-lang="en" data-lang-btn="en" aria-pressed="false">EN</button>
              </div>

              <div class="page-nav-group">
                <a
                  href="${resolvePath(prev.path)}"
                  class="page-nav-btn"
                  id="prevPageBtn"
                  data-nav-link
                  data-route-i18n="${prev.i18n}"
                  title="Trang trước"
                  aria-label="Trang trước"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M15 18l-6-6 6-6"/>
                  </svg>
                </a>
                <a
                  href="${resolvePath(next.path)}"
                  class="page-nav-btn"
                  id="nextPageBtn"
                  data-nav-link
                  data-route-i18n="${next.i18n}"
                  title="Trang tiếp theo"
                  aria-label="Trang tiếp theo"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M9 18l6-6-6-6"/>
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </header>

        <div class="drawer-backdrop" id="drawerBackdrop" aria-hidden="true"></div>

        <aside class="nav-drawer" id="navDrawer" aria-hidden="true" aria-label="Điều hướng chính">
          <div class="nav-drawer__header">
            <span class="nav-drawer__title" data-i18n="nav.drawerTitle">HÀNH TRÌNH TAM CHÚC</span>
            <button type="button" class="nav-drawer__close" id="drawerCloseBtn" aria-label="Đóng menu">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
                <path d="M18 6L6 18M6 6l12 12"/>
              </svg>
            </button>
          </div>

          <nav class="nav-drawer__body">
            <ul class="nav-drawer__list">
              ${ROUTES.map((route) => {
                const activeClass = route.id === currentId ? 'is-active' : '';
                const ariaCurrent = route.id === currentId ? 'aria-current="page"' : '';
                return `
                  <li>
                    <a href="${resolvePath(route.path)}" class="nav-drawer__link ${activeClass}" ${ariaCurrent} data-nav-link>
                      <span class="nav-drawer__num">${route.num}</span>
                      <span class="nav-drawer__text" data-i18n="${route.i18n}">${route.label}</span>
                      <span class="nav-drawer__arrow" aria-hidden="true">→</span>
                    </a>
                  </li>
                `;
              }).join('')}
            </ul>
          </nav>

          <div class="nav-drawer__footer" data-i18n="nav.drawerNote">
            TALETRIP – Chạm vào miền di sản, khám phá câu chuyện nghìn năm giữa non nước Ninh Bình.
          </div>
        </aside>

        <div class="page-transition" id="pageTransition" aria-hidden="true"></div>
      `;
    }
  }

  function renderFooter() {
    const footerMount = document.getElementById('site-footer-mount');
    if (!footerMount) return;

    const sevenChapters = ROUTES.filter((r) => r.id !== 'home');

    footerMount.innerHTML = `
      <footer class="site-footer" aria-label="Chân trang TALETRIP">
        <div class="site-footer__bg" aria-hidden="true">
          <img src="${resolvePath('assets/images/index/trang-chu-tam-chuc.jpg')}" alt="" loading="lazy" decoding="async" />
        </div>
        <div class="site-footer__glow" aria-hidden="true"></div>
        <div class="container">
          <div class="site-footer__grid">
            <div class="site-footer__col site-footer__col--brand reveal-item">
              <a href="${resolvePath('index.html')}" class="site-footer__brand-lockup" data-nav-link>
                <span class="site-footer__brand">TALETRIP</span>
                <span class="site-footer__brand-sub">CHÙA TAM CHÚC</span>
              </a>
              <p class="site-footer__slogan" data-i18n="hero.slogan">
                Chạm vào miền di sản – Khám phá câu chuyện nghìn năm giữa non nước.
              </p>
              <div class="site-footer__location">
                <p class="site-footer__meta" data-i18n="footer.address">
                  Khu du lịch quốc gia Tam Chúc, phường Tam Chúc, tỉnh Ninh Bình, Việt Nam.
                </p>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=20.5641,105.8197"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="site-footer__map-link"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                    <circle cx="12" cy="10" r="3"/>
                  </svg>
                  <span data-i18n="footer.mapLink">Mở bản đồ Tam Chúc</span>
                  <svg class="site-footer__map-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M7 17L17 7M7 7h10v10"/>
                  </svg>
                </a>
              </div>
            </div>

            <div class="site-footer__col reveal-item">
              <h3 class="site-footer__heading" data-i18n="footer.navHeading">Khám phá di sản</h3>
              <ul class="site-footer__links">
                ${sevenChapters.slice(0, 4).map((r) => `
                  <li>
                    <a href="${resolvePath(r.path)}" class="site-footer__link" data-nav-link>
                      <span class="site-footer__num">${r.num}</span>
                      <span class="site-footer__label" data-i18n="${r.i18n}">${r.label}</span>
                    </a>
                  </li>
                `).join('')}
              </ul>
            </div>

            <div class="site-footer__col reveal-item">
              <h3 class="site-footer__heading" data-i18n="footer.infoHeading">Thông tin hành trình</h3>
              <ul class="site-footer__links">
                ${sevenChapters.slice(4).map((r) => `
                  <li>
                    <a href="${resolvePath(r.path)}" class="site-footer__link" data-nav-link>
                      <span class="site-footer__num">${r.num}</span>
                      <span class="site-footer__label" data-i18n="${r.i18n}">${r.label}</span>
                    </a>
                  </li>
                `).join('')}
                <li>
                  <a href="${resolvePath('index.html')}" class="site-footer__link" data-nav-link>
                    <span class="site-footer__num">00</span>
                    <span class="site-footer__label" data-i18n="nav.home">Trang chủ</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div class="site-footer__bottom reveal-item">
            <span class="site-footer__copy" data-i18n="footer.copyright">Copyright © TALETRIP · Dự án Website khám phá di sản Chùa Tam Chúc.</span>
            <span class="site-footer__tag">Interactive Digital Heritage</span>
          </div>
        </div>
      </footer>

      <button
        type="button"
        class="back-to-top"
        id="backToTopBtn"
        aria-label="Quay về đầu trang"
        data-i18n-aria="backToTop"
        data-i18n-title="backToTop"
        title="Quay về đầu trang"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 19V5M5 12l7-7 7 7"/>
        </svg>
      </button>
    `;
  }

  window.TaleTripLayout = {
    ROUTES,
    init() {
      renderHeaderAndDrawer();
      renderFooter();
    }
  };
})();