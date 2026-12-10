/* ==========================================================================
   TALETRIP – FULLSCREEN LIGHTBOX GALLERY v2 (Zoom, Pan-safe, Bilingual, Fallback)
   Dùng cho Mục 2 (Khám phá địa danh) & Mục 7 (Check-in)
   ========================================================================== */

(function () {
  function initLightbox() {
    const lightbox = document.getElementById('heritageLightbox');
    const triggers = Array.from(document.querySelectorAll('[data-lightbox-index]'));
    if (!lightbox || !triggers.length) return;

    const topBar = lightbox.querySelector('.lightbox__top');
    const stageEl = lightbox.querySelector('.lightbox__stage');
    const imgEl = document.getElementById('lightboxImg');
    const titleEl = document.getElementById('lightboxTitle');
    const descEl = document.getElementById('lightboxDesc');
    const counterEl = document.getElementById('lightboxCounter');
    const closeBtn = document.getElementById('lightboxClose');
    const prevBtn = document.getElementById('lightboxPrev');
    const nextBtn = document.getElementById('lightboxNext');

    // Tự động bổ sung thanh công cụ Phóng to / Thu nhỏ / 100% nếu chưa có trong HTML
    let controlsEl = lightbox.querySelector('.lightbox__controls');
    if (!controlsEl && topBar && closeBtn) {
      controlsEl = document.createElement('div');
      controlsEl.className = 'lightbox__controls';
      controlsEl.innerHTML = `
        <button type="button" class="lightbox__zoom-btn" id="lightboxZoomOut" aria-label="Thu nhỏ" title="Thu nhỏ (-)">−</button>
        <button type="button" class="lightbox__zoom-level" id="lightboxZoomReset" aria-label="Khôi phục 100%" title="Khôi phục 100% (0)">100%</button>
        <button type="button" class="lightbox__zoom-btn" id="lightboxZoomIn" aria-label="Phóng to" title="Phóng to (+)">+</button>
      `;
      topBar.insertBefore(controlsEl, closeBtn);
    }

    const zoomOutBtn = document.getElementById('lightboxZoomOut');
    const zoomResetBtn = document.getElementById('lightboxZoomReset');
    const zoomInBtn = document.getElementById('lightboxZoomIn');

    // Fallback thông báo khi ảnh thực tế chưa bổ sung
    let fallbackNotice = stageEl.querySelector('.lightbox__fallback');
    if (!fallbackNotice && stageEl) {
      fallbackNotice = document.createElement('div');
      fallbackNotice.className = 'lightbox__fallback';
      fallbackNotice.setAttribute('aria-hidden', 'true');
      stageEl.appendChild(fallbackNotice);
    }

    let currentIndex = 0;
    let zoomLevel = 1;
    const MIN_ZOOM = 1;
    const MAX_ZOOM = 2.5;
    const ZOOM_STEP = 0.25;

    function applyZoom(nextZoom) {
      zoomLevel = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(nextZoom * 100) / 100));
      imgEl.style.transform = `scale(${zoomLevel})`;
      imgEl.classList.toggle('is-zoomed', zoomLevel > 1);
      if (zoomResetBtn) {
        zoomResetBtn.textContent = `${Math.round(zoomLevel * 100)}%`;
      }
      if (zoomOutBtn) zoomOutBtn.disabled = zoomLevel <= MIN_ZOOM;
      if (zoomInBtn) zoomInBtn.disabled = zoomLevel >= MAX_ZOOM;
    }

    function getSlideData(index) {
      const el = triggers[index];
      return {
        src: el.dataset.lightboxSrc || '',
        title: el.dataset.lightboxTitle || '',
        desc: el.dataset.lightboxDesc || ''
      };
    }

    function setFallbackState(isMissing, srcPath) {
      imgEl.classList.toggle('is-missing', isMissing);
      if (fallbackNotice) {
        fallbackNotice.classList.toggle('is-visible', isMissing);
        fallbackNotice.innerHTML = isMissing
          ? `<span>Ảnh đang chờ bổ sung</span><code>${srcPath.replace(/^\.\.\//, '')}</code>`
          : '';
      }
    }

    imgEl.addEventListener('error', () => {
      const item = getSlideData(currentIndex);
      setFallbackState(true, item.src);
    });

    imgEl.addEventListener('load', () => {
      setFallbackState(false, '');
    });

    function renderSlide(index) {
      currentIndex = (index + triggers.length) % triggers.length;
      const item = getSlideData(currentIndex);
      applyZoom(1);
      setFallbackState(false, item.src);
      imgEl.src = item.src;
      imgEl.alt = item.title;
      titleEl.textContent = item.title;
      descEl.textContent = item.desc;
      counterEl.textContent = `${String(currentIndex + 1).padStart(2, '0')} / ${String(triggers.length).padStart(2, '0')}`;
    }

    function openAt(index) {
      const wasOpen = lightbox.classList.contains('is-open');
      renderSlide(index);
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      if (!wasOpen) {
        if (window.TaleTripScrollLock) window.TaleTripScrollLock.lock();
        else document.body.style.overflow = 'hidden';
      }
    }

    function close() {
      if (!lightbox.classList.contains('is-open')) return;
      applyZoom(1);
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      if (window.TaleTripScrollLock) window.TaleTripScrollLock.unlock();
      else document.body.style.overflow = '';
    }

    triggers.forEach((el, idx) => {
      el.addEventListener('click', () => openAt(idx));
      if (el.tagName !== 'BUTTON' && el.tagName !== 'A') {
        if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
        if (!el.hasAttribute('role')) el.setAttribute('role', 'button');
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openAt(idx);
          }
        });
      }
    });

    if (prevBtn) prevBtn.addEventListener('click', () => renderSlide(currentIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => renderSlide(currentIndex + 1));
    if (closeBtn) closeBtn.addEventListener('click', close);

    if (zoomInBtn) zoomInBtn.addEventListener('click', () => applyZoom(zoomLevel + ZOOM_STEP));
    if (zoomOutBtn) zoomOutBtn.addEventListener('click', () => applyZoom(zoomLevel - ZOOM_STEP));
    if (zoomResetBtn) zoomResetBtn.addEventListener('click', () => applyZoom(1));

    // Nhấp đúp ảnh để phóng to / thu nhỏ nhanh
    imgEl.addEventListener('dblclick', () => {
      applyZoom(zoomLevel > 1 ? 1 : 1.75);
    });

    // Cuộn chuột trong Lightbox để phóng to / thu nhỏ
    stageEl.addEventListener('wheel', (e) => {
      if (!lightbox.classList.contains('is-open')) return;
      e.preventDefault();
      applyZoom(zoomLevel + (e.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP));
    }, { passive: false });

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox || e.target === stageEl) close();
    });

    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') renderSlide(currentIndex - 1);
      if (e.key === 'ArrowRight') renderSlide(currentIndex + 1);
      if (e.key === '+' || e.key === '=') applyZoom(zoomLevel + ZOOM_STEP);
      if (e.key === '-') applyZoom(zoomLevel - ZOOM_STEP);
      if (e.key === '0') applyZoom(1);
    });

    // Cập nhật tiêu đề/mô tả khi chuyển ngôn ngữ VI / EN trong lúc đang mở
    window.addEventListener('taletrip:langchange', () => {
      if (lightbox.classList.contains('is-open')) {
        const item = getSlideData(currentIndex);
        titleEl.textContent = item.title;
        descEl.textContent = item.desc;
      }
    });

    // Hỗ trợ vuốt trái/phải trên thiết bị di động (khi không đang zoom)
    let touchStartX = 0;
    lightbox.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });

    lightbox.addEventListener('touchend', (e) => {
      if (zoomLevel > 1) return;
      const deltaX = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(deltaX) > 45) {
        renderSlide(deltaX > 0 ? currentIndex - 1 : currentIndex + 1);
      }
    }, { passive: true });
  }

  document.addEventListener('DOMContentLoaded', initLightbox);
})();
