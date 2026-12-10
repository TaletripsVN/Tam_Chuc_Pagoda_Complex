/* ==========================================================================
   TALETRIP – MAIN ENTRY POINT (Unified, Deduplicated & Scroll-Lock Safe)
   ========================================================================== */

(function () {
  let scrollLockCount = 0;

  window.TaleTripScrollLock = {
    lock() {
      scrollLockCount += 1;
      document.body.style.overflow = 'hidden';
      if (window.TaleTripLenis && typeof window.TaleTripLenis.stop === 'function') {
        window.TaleTripLenis.stop();
      }
    },
    unlock() {
      scrollLockCount = Math.max(0, scrollLockCount - 1);
      if (scrollLockCount === 0) {
        document.body.style.overflow = '';
        if (window.TaleTripLenis && typeof window.TaleTripLenis.start === 'function') {
          window.TaleTripLenis.start();
        }
      }
    }
  };
})();

document.addEventListener('DOMContentLoaded', () => {
  // 1. Dựng Header, Drawer, Back-to-Top & Footer dùng chung
  if (window.TaleTripLayout) window.TaleTripLayout.init();

  // 2. Áp dụng ngôn ngữ đã lưu (VI / EN)
  if (window.TaleTripI18n) window.TaleTripI18n.applyTranslations();

  // 3. Khởi tạo điều hướng, Drawer & chuyển trang mượt
  if (window.TaleTripNav) window.TaleTripNav.init();

  // 4. Xử lý dự phòng thanh lịch cho ảnh cục bộ nếu có lỗi tải
  initGracefulImageFallback();

  // 5. Khởi chạy hệ thống Animation, Parallax, Timeline, ScrollSpy & Smooth Scroll
  if (window.TaleTripAnimations) {
    window.TaleTripAnimations.init();
  } else {
    initFallbackScrollReveal();
  }

  // 6. Chuyển đổi chế độ Lưới bất đối xứng / Carousel ở Trang chủ
  initExploreViewSwitcher();

  // 7. Nút quay về đầu trang (Back to Top)
  initBackToTop();
});

function initGracefulImageFallback() {
  document.querySelectorAll('img[data-fallback-label]').forEach((img) => {
    const applyFallback = () => {
      const host = img.closest('.media-fallback-host');
      if (!host || host.classList.contains('is-fallback')) return;
      host.classList.add('is-fallback');

      const badge = document.createElement('span');
      badge.className = 'media-fallback-badge';
      badge.textContent = img.dataset.fallbackLabel;
      host.appendChild(badge);
    };

    img.addEventListener('error', applyFallback);
    if (img.complete && img.naturalWidth === 0) applyFallback();
  });
}

function initFallbackScrollReveal() {
  const revealEls = document.querySelectorAll('.reveal-item');
  if (!revealEls.length) return;

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }
}

function initExploreViewSwitcher() {
  const grid = document.getElementById('exploreGrid');
  const buttons = document.querySelectorAll('.view-switcher__btn');
  if (!grid || !buttons.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.viewMode;
      grid.classList.toggle('is-carousel', mode === 'carousel');
      buttons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
    });
  });
}

function initBackToTop() {
  const btn = document.getElementById('backToTopBtn');
  if (!btn) return;

  const toggleVisibility = () => {
    btn.classList.toggle('is-visible', window.scrollY > 360);
  };

  window.addEventListener('scroll', toggleVisibility, { passive: true });
  toggleVisibility();

  btn.addEventListener('click', () => {
    if (window.TaleTripLenis && typeof window.TaleTripLenis.scrollTo === 'function') {
      window.TaleTripLenis.scrollTo(0, { duration: 1.1 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });
}
