/* ==========================================================================
   TALETRIP – NAVIGATION & TRANSITION CONTROLLER
   ========================================================================== */

(function () {
  function updatePrevNextTooltips() {
    if (!window.TaleTripI18n) return;
    const prevBtn = document.getElementById('prevPageBtn');
    const nextBtn = document.getElementById('nextPageBtn');

    if (prevBtn) {
      const targetName = window.TaleTripI18n.t(prevBtn.dataset.routeI18n);
      const label = `${window.TaleTripI18n.t('nav.prev')}: ${targetName}`;
      prevBtn.title = label;
      prevBtn.setAttribute('aria-label', label);
    }

    if (nextBtn) {
      const targetName = window.TaleTripI18n.t(nextBtn.dataset.routeI18n);
      const label = `${window.TaleTripI18n.t('nav.next')}: ${targetName}`;
      nextBtn.title = label;
      nextBtn.setAttribute('aria-label', label);
    }
  }

  function init() {
    const header = document.getElementById('siteHeader');
    const menuBtn = document.getElementById('menuToggleBtn');
    const drawer = document.getElementById('navDrawer');
    const closeBtn = document.getElementById('drawerCloseBtn');
    const backdrop = document.getElementById('drawerBackdrop');
    const veil = document.getElementById('pageTransition');

    let drawerIsOpen = false;
    function setDrawerState(isOpen) {
      if (!drawer || !backdrop || !menuBtn) return;
      if (isOpen === drawerIsOpen) return;
      drawerIsOpen = isOpen;
      drawer.classList.toggle('is-open', isOpen);
      backdrop.classList.toggle('is-open', isOpen);
      document.body.classList.toggle('drawer-open', isOpen);
      menuBtn.setAttribute('aria-expanded', String(isOpen));
      drawer.setAttribute('aria-hidden', String(!isOpen));
      backdrop.setAttribute('aria-hidden', String(!isOpen));
      if (window.TaleTripScrollLock) {
        if (isOpen) window.TaleTripScrollLock.lock();
        else window.TaleTripScrollLock.unlock();
      }
    }

    if (menuBtn) {
      menuBtn.addEventListener('click', () => {
        const isCurrentlyOpen = drawer.classList.contains('is-open');
        setDrawerState(!isCurrentlyOpen);
      });
    }

    if (closeBtn) closeBtn.addEventListener('click', () => setDrawerState(false));
    if (backdrop) backdrop.addEventListener('click', () => setDrawerState(false));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer && drawer.classList.contains('is-open')) {
        setDrawerState(false);
      }
    });

    // Đổi trạng thái Header khi cuộn trang
    function handleScroll() {
      if (!header) return;
      header.classList.toggle('is-scrolled', window.scrollY > 40);
    }
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    // Cập nhật tooltip nút Prev/Next khi đổi ngôn ngữ
    document.addEventListener('taletrip:langchange', updatePrevNextTooltips);
    updatePrevNextTooltips();

    // Chuyển trang mượt không làm gãy link
    document.querySelectorAll('[data-nav-link]').forEach((link) => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (!href || href.startsWith('#') || e.metaKey || e.ctrlKey || e.shiftKey) return;

        e.preventDefault();
        setDrawerState(false);

        if (veil) {
          veil.classList.add('is-active');
          setTimeout(() => {
            window.location.href = href;
          }, 260);
        } else {
          window.location.href = href;
        }
      });
    });

    // Đảm bảo tắt veil khi người dùng nhấn nút Back của trình duyệt
    window.addEventListener('pageshow', () => {
      if (veil) veil.classList.remove('is-active');
    });
  }

  window.TaleTripNav = { init };
})();