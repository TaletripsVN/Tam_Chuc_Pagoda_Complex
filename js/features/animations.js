/* ==========================================================================
   TALETRIP – CHÙA TAM CHÚC | ANIMATION & SCROLL STORYTELLING ENGINE
   Bao gồm:
   1. Lenis Smooth Scrolling đồng bộ với GSAP ScrollTrigger
   2. Hero & Sub-page Hero Parallax
   3. Text Reveal & Scroll Fade-in theo nhịp lưới (Stagger)
   4. Image Reveal cho các công trình di sản & khảo cổ
   5. Vertical Timeline Animation (Mục 1: vẽ trục thời gian & xuất hiện từng mốc)
   6. Scroll-based Storytelling (Mục 2: tự động active thanh điều hướng 7 địa danh)
   7. Fallback đầy đủ bằng IntersectionObserver khi không tải được CDN
   ========================================================================== */

(function () {
  const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. LENIS SMOOTH SCROLLING (Desktop & đồng bộ GSAP Ticker)
     ------------------------------------------------------------------------ */
  function initSmoothScroll() {
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (prefersReducedMotion() || isTouch || typeof Lenis === 'undefined') return null;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });
    window.TaleTripLenis = lenis;

    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }

    // Cuộn mượt khi nhấn anchor nội bộ (#kham-pha, #loi-chao, #dien-tam-the...)
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const targetId = anchor.getAttribute('href');
        if (!targetId || targetId === '#') return;
        const targetEl = document.querySelector(targetId);
        if (!targetEl) return;

        e.preventDefault();
        lenis.scrollTo(targetEl, { offset: -80, duration: 1.2 });
      });
    });

    return lenis;
  }

  /* ------------------------------------------------------------------------
     2. HERO & SUB-PAGE PARALLAX
     ------------------------------------------------------------------------ */
  function initHeroParallax() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    if (window.innerWidth <= 768) return;

    // Trang chủ Hero
    const homeHero = document.getElementById('heroSection');
    const homeHeroImg = document.querySelector('.hero__bg-img');
    if (homeHero && homeHeroImg) {
      gsap.to(homeHeroImg, {
        yPercent: 14,
        ease: 'none',
        scrollTrigger: {
          trigger: homeHero,
          start: 'top top',
          end: 'bottom top',
          scrub: true
        }
      });
    }

    // 7 Trang nội dung Sub-page Hero
    const pageHero = document.querySelector('.page-hero');
    const pageHeroImg = document.querySelector('.page-hero__img');
    if (pageHero && pageHeroImg) {
      gsap.fromTo(
        pageHeroImg,
        { scale: 1.08, yPercent: -3 },
        {
          scale: 1.02,
          yPercent: 10,
          ease: 'none',
          scrollTrigger: {
            trigger: pageHero,
            start: 'top top',
            end: 'bottom top',
            scrub: true
          }
        }
      );
    }
  }

  /* ------------------------------------------------------------------------
     3. TEXT REVEAL & SCROLL FADE-IN (Tự động nhóm stagger cho các lưới thẻ)
     ------------------------------------------------------------------------ */
  function initScrollReveals() {
    const allRevealItems = Array.from(document.querySelectorAll('.reveal-item'));
    if (!allRevealItems.length) return;

    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
      // Fallback thuần trình duyệt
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
        allRevealItems.forEach((el) => observer.observe(el));
      } else {
        allRevealItems.forEach((el) => el.classList.add('is-visible'));
      }
      return;
    }

    // Text Reveal cho tiêu đề trang con
    const subHeroTitle = document.querySelector('.page-hero__title');
    const subHeroLead = document.querySelector('.page-hero__lead');
    if (subHeroTitle) {
      gsap.from(subHeroTitle, {
        y: 24,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out'
      });
    }
    if (subHeroLead) {
      gsap.from(subHeroLead, {
        y: 18,
        opacity: 0,
        duration: 0.85,
        delay: 0.15,
        ease: 'power3.out'
      });
    }

    // Nhóm các thẻ nằm chung container lưới để chạy hiệu ứng stagger tinh tế
    const gridSelectors = [
      '.explore-grid',
      '.story-cards-grid',
      '.values-grid',
      '.vesak-grid',
      '.food-grid',
      '.transport-grid',
      '.route-steps',
      '.guide-services-grid',
      '.time-grid',
      '.tips-grid',
      '.checkin-masonry'
    ];

    const handled = new Set();

    gridSelectors.forEach((selector) => {
      document.querySelectorAll(selector).forEach((grid) => {
        const children = Array.from(grid.querySelectorAll('.reveal-item'));
        if (!children.length) return;

        children.forEach((c) => handled.add(c));

        gsap.fromTo(
          children,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: grid,
              start: 'top 84%',
              once: true
            }
          }
        );
      });
    });

    // Các khối nội dung đơn lẻ còn lại
    allRevealItems.forEach((el) => {
      if (handled.has(el)) return;
      gsap.fromTo(
        el,
        { opacity: 0, y: 26 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true
          }
        }
      );
    });
  }

  /* ------------------------------------------------------------------------
     4. IMAGE REVEAL (Hiệu ứng mở khung ảnh di sản & địa danh)
     ------------------------------------------------------------------------ */
  function initImageReveals() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    if (window.innerWidth <= 768) return;

    const mediaContainers = document.querySelectorAll(
      '.archaeology-media, .lm-tam-the__banner, .lm-phap-chu__media, .lm-quan-am__frame, .lm-chua-ngoc__media, .lm-cot-kinh__pillar-img, .lm-dinh__media, .lm-ho-luc-nhac__pano'
    );

    mediaContainers.forEach((box) => {
      const img = box.querySelector('img');
      if (!img) return;

      gsap.fromTo(
        img,
        { scale: 1.1 },
        {
          scale: 1,
          duration: 1.25,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: box,
            start: 'top 85%',
            once: true
          }
        }
      );
    });
  }

  /* ------------------------------------------------------------------------
     5. VERTICAL TIMELINE ANIMATION (Mục 1: Câu chuyện lịch sử)
     ------------------------------------------------------------------------ */
  function initTimelineAnimation() {
    const timeline = document.querySelector('.vertical-timeline');
    if (!timeline) return;

    // Tạo thanh tiến trình vàng đồng chạy dọc theo trục thời gian
    const progressLine = document.createElement('div');
    progressLine.className = 'timeline-progress-line';
    progressLine.setAttribute('aria-hidden', 'true');
    timeline.appendChild(progressLine);

    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
      progressLine.style.transform = 'translateX(-50%) scaleY(1)';
      return;
    }

    gsap.fromTo(
      progressLine,
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: timeline,
          start: 'top 72%',
          end: 'bottom 68%',
          scrub: 0.4
        }
      }
    );

    const nodes = timeline.querySelectorAll('.timeline-node');
    const isDesktop = window.innerWidth > 900;

    nodes.forEach((node, index) => {
      const content = node.querySelector('.timeline-node__content');
      const media = node.querySelector('.timeline-node__media');
      const dot = node.querySelector('.timeline-node__dot');
      const direction = index % 2 === 0 ? -1 : 1;

      if (dot) {
        gsap.fromTo(
          dot,
          { scale: 0.4, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.5,
            ease: 'back.out(1.7)',
            scrollTrigger: {
              trigger: node,
              start: 'top 80%',
              once: true
            }
          }
        );
      }

      if (content) {
        gsap.fromTo(
          content,
          { opacity: 0, x: isDesktop ? direction * 26 : 0, y: isDesktop ? 0 : 20 },
          {
            opacity: 1,
            x: 0,
            y: 0,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: node,
              start: 'top 82%',
              once: true
            }
          }
        );
      }

      if (media) {
        gsap.fromTo(
          media,
          { opacity: 0, x: isDesktop ? -direction * 26 : 0, y: isDesktop ? 0 : 20 },
          {
            opacity: 1,
            x: 0,
            y: 0,
            duration: 0.85,
            delay: 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: node,
              start: 'top 82%',
              once: true
            }
          }
        );
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. SCROLL STORYTELLING (Mục 2: Tự động đánh dấu địa danh đang đọc)
     ------------------------------------------------------------------------ */
  function initLandmarkScrollSpy() {
    const pills = Array.from(document.querySelectorAll('.landmark-pill'));
    if (!pills.length) return;

    const sections = pills
      .map((pill) => {
        const href = pill.getAttribute('href');
        return href ? document.querySelector(href) : null;
      })
      .filter(Boolean);

    if (!sections.length || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeId = '#' + entry.target.id;
          pills.forEach((pill) => {
            const isMatch = pill.getAttribute('href') === activeId;
            pill.classList.toggle('is-active', isMatch);
            if (isMatch) {
              pill.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
            }
          });
        });
      },
      { rootMargin: '-35% 0px -45% 0px', threshold: 0.05 }
    );

    sections.forEach((sec) => observer.observe(sec));
  }

  /* ------------------------------------------------------------------------
     KHỞI CHẠY TOÀN BỘ HỆ THỐNG ANIMATION
     ------------------------------------------------------------------------ */
  function init() {
    if (prefersReducedMotion()) {
      document.querySelectorAll('.reveal-item').forEach((el) => el.classList.add('is-visible'));
      return;
    }

    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
      document.documentElement.classList.add('gsap-ready');
    }

    initSmoothScroll();
    initHeroParallax();
    initScrollReveals();
    initImageReveals();
    initTimelineAnimation();
    initLandmarkScrollSpy();
  }

  window.TaleTripAnimations = { init };
})();

