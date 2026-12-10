/* ==========================================================================
   TALETRIP – INTERACTIVE MODALS & CULTURE TABS (content-vi.js / content-en.js)
   ========================================================================== */

(function () {
  function getPack() {
    return window.TaleTripI18n
      ? window.TaleTripI18n.getContentPack()
      : window.TaleTripContentVI;
  }

  function initStoryModals() {
    const modal = document.getElementById('storyModal');
    const triggers = document.querySelectorAll('[data-story-id]');
    if (!modal || !triggers.length) return;

    const closeBtn = modal.querySelector('[data-modal-close]');
    const numEl = document.getElementById('modalStoryNum');
    const titleEl = document.getElementById('modalStoryTitle');
    const imgEl = document.getElementById('modalStoryImg');
    const proseEl = document.getElementById('modalStoryProse');
    const meaningEl = document.getElementById('modalStoryMeaning');

    let activeStoryId = null;

    function bindDynamicFallback(img) {
      if (!img) return;
      const host = img.closest('.media-fallback-host');
      if (!host) return;
      img.addEventListener('error', () => {
        host.classList.add('is-fallback');
        let badge = host.querySelector('.media-fallback-badge');
        if (!badge) {
          badge = document.createElement('span');
          badge.className = 'media-fallback-badge';
          host.appendChild(badge);
        }
        badge.textContent = img.getAttribute('src')?.split('/').pop() || 'Ảnh chờ bổ sung';
      });
      img.addEventListener('load', () => {
        host.classList.remove('is-fallback');
        const badge = host.querySelector('.media-fallback-badge');
        if (badge) badge.remove();
      });
    }

    bindDynamicFallback(imgEl);

    function renderStory(id) {
      const data = getPack()?.stories?.[id];
      if (!data) return;

      const host = imgEl.closest('.media-fallback-host');
      if (host) host.classList.remove('is-fallback');
      numEl.textContent = data.num;
      titleEl.textContent = data.title;
      imgEl.src = data.image;
      imgEl.alt = data.title;
      proseEl.innerHTML = data.paragraphs.map((p) => `<p>${p}</p>`).join('');
      meaningEl.textContent = data.meaning;
    }

    function openStory(id) {
      const wasOpen = modal.classList.contains('is-open');
      activeStoryId = id;
      renderStory(id);
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      if (!wasOpen) {
        if (window.TaleTripScrollLock) window.TaleTripScrollLock.lock();
        else document.body.style.overflow = 'hidden';
      }
    }

    function closeModal() {
      if (!modal.classList.contains('is-open')) return;
      activeStoryId = null;
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      if (window.TaleTripScrollLock) window.TaleTripScrollLock.unlock();
      else document.body.style.overflow = '';
    }

    triggers.forEach((btn) => {
      btn.addEventListener('click', () => openStory(btn.dataset.storyId));
    });

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal();
    });

    window.addEventListener('taletrip:langchange', () => {
      if (activeStoryId && modal.classList.contains('is-open')) {
        renderStory(activeStoryId);
      }
    });
  }

  function initBuddhismTabs() {
    const tabBtns = document.querySelectorAll('[data-buddhism-key]');
    const titleEl = document.getElementById('buddhismPanelTitle');
    const descEl = document.getElementById('buddhismPanelDesc');
    const imgEl = document.getElementById('buddhismPanelImg');
    const capEl = document.getElementById('buddhismPanelCap');

    if (!tabBtns.length || !titleEl) return;

    let activeKey = 'tuBi';

    function renderTab(key) {
      const item = getPack()?.buddhismValues?.[key];
      if (!item) return;

      const host = imgEl?.closest('.media-fallback-host');
      if (host) {
        host.classList.remove('is-fallback');
        const oldBadge = host.querySelector('.media-fallback-badge');
        if (oldBadge) oldBadge.remove();
      }
      titleEl.textContent = item.title;
      descEl.textContent = item.desc;
      imgEl.dataset.fallbackLabel = item.image.split('/').pop() || '';
      imgEl.src = item.image;
      imgEl.alt = item.title;
      if (capEl) capEl.textContent = item.caption;
    }

    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeKey = btn.dataset.buddhismKey;
        tabBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        renderTab(activeKey);
      });
    });

    window.addEventListener('taletrip:langchange', () => {
      renderTab(activeKey);
    });
  }

  function initCategoryFilters() {
    document.querySelectorAll('[data-filter-group]').forEach((group) => {
      const targetId = group.dataset.filterGroup;
      const container = document.getElementById(targetId);
      if (!container) return;

      const buttons = Array.from(group.querySelectorAll('[data-filter-value]'));
      const cards = Array.from(container.querySelectorAll('[data-category]'));
      if (!buttons.length || !cards.length) return;

      buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const val = btn.dataset.filterValue;
          buttons.forEach((b) => {
            const active = b === btn;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-pressed', String(active));
          });
          cards.forEach((card) => {
            const cats = (card.dataset.category || '').split(/\s+/);
            const match = val === 'all' || cats.includes(val);
            card.classList.toggle('is-filtered-out', !match);
          });
          if (typeof ScrollTrigger !== 'undefined') {
            ScrollTrigger.refresh();
          }
        });
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initStoryModals();
    initBuddhismTabs();
    initCategoryFilters();
  });
})();