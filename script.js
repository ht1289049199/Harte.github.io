(() => {
  const data = window.SUKYN_DATA;
  const page = document.body.dataset.page;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const escapeHTML = (value) => String(value).replace(/[&<>'"]/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "'": "&#39;",
    '"': "&quot;"
  })[character]);

  const projectURL = (item) => `project.html?id=${encodeURIComponent(item.id)}`;

  const initClock = () => {
    const clocks = document.querySelectorAll('[data-clock]');
    if (!clocks.length) return;
    const formatter = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false });
    const update = () => clocks.forEach((clock) => {
      clock.textContent = formatter.format(new Date());
      clock.setAttribute('datetime', new Date().toISOString());
    });
    update();
    window.setInterval(update, 30000);
  };

  const initMenu = () => {
    const openButton = document.querySelector('[data-menu-open]');
    if (!openButton) return;

    const navigation = [
      ['首页', 'index.html', 'home'],
      ['关于', 'about.html', 'about'],
      ['课程', 'courses.html', 'courses'],
      ['资源', 'resources.html', 'resources']
    ];
    const overlay = document.createElement('div');
    overlay.className = 'menu-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', '网站菜单');
    overlay.setAttribute('aria-hidden', 'true');
    overlay.innerHTML = `
      <button class="menu-backdrop" type="button" data-menu-close aria-label="关闭菜单"></button>
      <div class="menu-brand" aria-hidden="true"><strong>Sukyn_3D</strong><span>独立设计工作室。</span></div>
      <div class="menu-panel">
        <button class="menu-close" type="button" data-menu-close aria-label="关闭菜单">×</button>
        <p class="menu-label">菜单</p>
        <nav class="menu-nav" aria-label="覆盖导航">
          ${navigation.map(([label, href, id]) => `<a href="${href}"${page === id ? ' aria-current="page"' : ''}>${label}</a>`).join('')}
        </nav>
        <div class="menu-footer">
          <div class="menu-socials" aria-label="探索领域">
            <a href="works.html?filter=3D" aria-label="探索 3D 作品">3D</a>
            <a href="works.html?filter=Motion" aria-label="探索动态作品">动</a>
            <a href="works.html?filter=AI" aria-label="探索 AI 作品">AI</a>
          </div>
          <span>© 2026 SUKYN 视觉实践</span>
        </div>
      </div>`;
    document.body.appendChild(overlay);

    let previousFocus = null;
    const closeButtons = overlay.querySelectorAll('[data-menu-close]');
    const closeMenu = () => {
      overlay.classList.remove('is-open');
      overlay.setAttribute('aria-hidden', 'true');
      openButton.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('menu-open');
      if (previousFocus) previousFocus.focus();
    };
    const openMenu = () => {
      previousFocus = document.activeElement;
      overlay.classList.add('is-open');
      overlay.setAttribute('aria-hidden', 'false');
      openButton.setAttribute('aria-expanded', 'true');
      document.body.classList.add('menu-open');
      overlay.querySelector('.menu-close').focus();
    };

    openButton.addEventListener('click', openMenu);
    closeButtons.forEach((button) => button.addEventListener('click', closeMenu));
    overlay.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        closeMenu();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = [...overlay.querySelectorAll('a, button')].filter((element) => element.offsetParent !== null);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  };

  const workCardMarkup = (item) => `
    <a class="work-card" href="${projectURL(item)}" data-ratio="${escapeHTML(item.ratio)}" aria-label="查看 ${escapeHTML(item.title)}">
      <div class="work-card-media"><img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.shortTitle)}" loading="lazy"></div>
      <div class="work-card-caption">
        <div><strong>${escapeHTML(item.title)}</strong><small>${escapeHTML(item.format)}</small></div>
        <span>${escapeHTML(item.year)}</span>
      </div>
    </a>`;

  const initHome = () => {
    const ribbon = document.querySelector('#project-ribbon');
    const scene = document.querySelector('#ribbon-scene');
    if (!ribbon || !scene) return;

    ribbon.innerHTML = data.projects.map((item, index) => `
      <a class="ribbon-card" href="${projectURL(item)}" aria-label="查看 ${escapeHTML(item.title)}" style="--card-index: ${index}">
        <div class="ribbon-card-surface">
          <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.shortTitle)}" ${index > 5 ? 'loading="lazy"' : ''} draggable="false">
          <div class="ribbon-card-caption"><span>${escapeHTML(item.shortTitle)}</span><span>${escapeHTML(item.year)} ↗</span></div>
        </div>
      </a>`).join('');

    let offset = 0;
    let startX = 0;
    let startOffset = 0;
    let activePointer = null;
    let dragged = false;
    const setOffset = (value) => {
      const limit = Math.max(320, window.innerWidth * 0.85);
      offset = Math.min(limit, Math.max(-limit, value));
      ribbon.style.setProperty('--ribbon-offset', `${offset}px`);
    };

    scene.addEventListener('wheel', (event) => {
      if (window.innerWidth <= 760) return;
      event.preventDefault();
      setOffset(offset - (Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY) * 0.65);
    }, { passive: false });

    scene.addEventListener('pointerdown', (event) => {
      if (window.innerWidth <= 760 || event.button !== 0) return;
      activePointer = event.pointerId;
      startX = event.clientX;
      startOffset = offset;
      dragged = false;
      scene.classList.add('is-dragging');
      scene.setPointerCapture(activePointer);
    });
    scene.addEventListener('pointermove', (event) => {
      if (event.pointerId !== activePointer) return;
      const distance = event.clientX - startX;
      if (Math.abs(distance) > 6) dragged = true;
      setOffset(startOffset + distance);
    });
    const release = (event) => {
      if (event.pointerId !== activePointer) return;
      if (scene.hasPointerCapture(activePointer)) scene.releasePointerCapture(activePointer);
      activePointer = null;
      scene.classList.remove('is-dragging');
      window.setTimeout(() => { dragged = false; }, 0);
    };
    scene.addEventListener('pointerup', release);
    scene.addEventListener('pointercancel', release);
    ribbon.addEventListener('click', (event) => {
      if (dragged) {
        event.preventDefault();
        event.stopPropagation();
      }
    });

    const loader = document.querySelector('.loader');
    if (loader) {
      const percentEl = loader.querySelector('[data-loader-percent]');
      const ringValue = loader.querySelector('.ring-value');
      const enterEl = loader.querySelector('[data-loader-enter]');
      const ringLength = 263.9;
      const totalDuration = reducedMotion ? 0 : 4400;
      const startTime = performance.now();

      const setProgress = (value) => {
        const clamped = Math.max(0, Math.min(100, value));
        if (percentEl) percentEl.textContent = `${Math.round(clamped)}%`;
        if (ringValue) {
          ringValue.style.strokeDashoffset = String(ringLength - (ringLength * clamped) / 100);
        }
      };

      const finishLoader = () => {
        setProgress(100);
        if (percentEl) {
          const wrap = percentEl.parentElement;
          wrap.style.opacity = '0';
          wrap.style.transition = 'opacity 300ms var(--ease-hig)';
        }
        if (enterEl) enterEl.classList.add('is-ready');
        const enterSite = () => {
          loader.classList.add('is-finished');
        };
        enterEl.addEventListener('click', enterSite);
        enterEl.addEventListener('keydown', (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            enterSite();
          }
        });
      };

      if (reducedMotion) {
        finishLoader();
      } else {
        const tick = (now) => {
          const elapsed = now - startTime;
          const t = Math.min(1, elapsed / totalDuration);
          // ease-out pacing so early frames stay near 0%, matching the slow 0–0.07s start
          const eased = 1 - Math.pow(1 - t, 1.6);
          setProgress(eased * 100);
          if (t < 1) {
            window.requestAnimationFrame(tick);
          } else {
            finishLoader();
          }
        };
        window.requestAnimationFrame(tick);
      }
    }
  };

  const initWorks = () => {
    const grid = document.querySelector('#works-grid');
    const filterGroup = document.querySelector('[data-filters]');
    if (!grid || !filterGroup) return;
    const buttons = [...filterGroup.querySelectorAll('[data-filter]')];
    const count = document.querySelector('[data-work-count]');
    const validFilters = buttons.map((button) => button.dataset.filter);
    const requested = new URLSearchParams(window.location.search).get('filter');
    let activeFilter = validFilters.includes(requested) ? requested : 'All';

    const render = () => {
      const visible = activeFilter === 'All' ? data.projects : data.projects.filter((item) => item.category === activeFilter);
      grid.innerHTML = visible.map(workCardMarkup).join('');
      count.textContent = `${visible.length} ${visible.length === 1 ? '个项目' : '个项目'}`;
      buttons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.filter === activeFilter)));
    };

    buttons.forEach((button) => button.addEventListener('click', () => {
      activeFilter = button.dataset.filter;
      const url = activeFilter === 'All' ? 'works.html' : `works.html?filter=${encodeURIComponent(activeFilter)}`;
      window.history.replaceState({}, '', url);
      render();
    }));
    render();
  };

  const initCollection = () => {
    const container = document.querySelector('#collection-list');
    if (!container || !['courses', 'resources'].includes(page)) return;
    container.innerHTML = data[page].map((item) => `
      <a class="collection-card" href="${projectURL(item)}" aria-label="打开 ${escapeHTML(item.title)}">
        <div class="collection-card-image"><img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.shortTitle)}" loading="lazy"></div>
        <div class="collection-card-meta">
          <div><strong>${escapeHTML(item.title)}</strong><small>${escapeHTML(item.role)}</small></div>
          <span>打开 ↗</span>
        </div>
      </a>`).join('');
  };

  const initCursorGlow = () => {
    if (reducedMotion) return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const hoverable = window.matchMedia('(hover: hover)').matches;
    if (!finePointer || !hoverable) return;

    const glow = document.createElement('div');
    glow.className = 'cursor-glow';
    glow.setAttribute('aria-hidden', 'true');
    document.body.appendChild(glow);

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;
    let visible = false;
    let rafId = null;

    window.addEventListener('pointermove', (event) => {
      targetX = event.clientX;
      targetY = event.clientY;
      if (!visible) {
        visible = true;
        glow.classList.add('is-visible');
        currentX = targetX;
        currentY = targetY;
      }
    });

    window.addEventListener('pointerdown', () => glow.classList.add('is-pressed'));
    window.addEventListener('pointerup', () => glow.classList.remove('is-pressed'));
    window.addEventListener('pointerleave', () => {
      visible = false;
      glow.classList.remove('is-visible');
    });

    const loop = () => {
      currentX += (targetX - currentX) * 0.22;
      currentY += (targetY - currentY) * 0.22;
      glow.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);
  };

  initClock();
  initMenu();
  initHome();
  initWorks();
  initCollection();
  initCursorGlow();
})();
