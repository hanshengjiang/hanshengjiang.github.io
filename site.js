/* Progressive navigation: all content and section links work without JavaScript. */
(() => {
  'use strict';

  // Keep a direct MP3 link when inline playback is unavailable.
  const pronunciation = document.querySelector('a.profile-pronunciation-link');
  const guide = document.getElementById('name-guide');
  if (pronunciation && guide && window.Audio) {
    const controls = pronunciation.parentElement;
    const contact = document.getElementById('contact');
    const syllables = [...guide.querySelectorAll('[data-start]')];
    const clip = new Audio();
    clip.preload = 'none';
    clip.src = pronunciation.href;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = pronunciation.className;
    button.setAttribute('aria-description', pronunciation.getAttribute('aria-description'));
    button.setAttribute('aria-controls', guide.id);
    button.setAttribute('aria-expanded', 'false');
    button.append(...pronunciation.childNodes);

    // Use the Chinese name's line when the guide would cover Contact or run off-screen.
    function fitGuide() {
      if (guide.hidden || !contact) return;
      guide.classList.remove('is-compact');
      const availableBottom = Math.min(contact.getBoundingClientRect().top, window.innerHeight);
      if (guide.getBoundingClientRect().bottom + 6 > availableBottom) {
        guide.classList.add('is-compact');
      }
    }
    window.addEventListener('resize', fitGuide);

    let closeTimer;
    function showGuide(open) {
      clearTimeout(closeTimer);
      guide.hidden = !open;
      button.setAttribute('aria-expanded', String(open));
      if (open) fitGuide();
      else clip.pause();
    }

    function closeAfter(delay) {
      clearTimeout(closeTimer);
      closeTimer = setTimeout(() => showGuide(false), delay);
    }

    // Use the audio clock so restarts, buffering and the pause after Jiāng stay in sync.
    let frame;
    let current;
    function syncSyllable() {
      cancelAnimationFrame(frame);
      const playing = !clip.paused && !clip.ended && !clip.error;
      const time = clip.currentTime;
      const next = playing
        ? syllables.find(({ dataset }) => time >= dataset.start && time < dataset.end)
        : undefined;
      if (current !== next) {
        current?.removeAttribute('aria-current');
        current = next;
        if (current) current.setAttribute('aria-current', 'true');
      }
      button.classList.toggle('is-playing', playing);
      if (playing) frame = requestAnimationFrame(syncSyllable);
    }
    for (const event of ['playing', 'pause', 'ended', 'error']) clip.addEventListener(event, syncSyllable);
    clip.addEventListener('ended', () => {
      if (clip.ended && !guide.hidden) closeAfter(1500);
    });

    document.addEventListener('click', (event) => {
      if (!guide.hidden && !controls.contains(event.target)) showGuide(false);
    });
    document.addEventListener('focusin', (event) => {
      if (!guide.hidden && !controls.contains(event.target) && event.target.matches(':focus-visible')) showGuide(false);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !guide.hidden) showGuide(false);
    });
    button.addEventListener('click', async () => {
      showGuide(true);
      try {
        clip.currentTime = 0;
        await clip.play();
      } catch (error) {
        if (error.name === 'AbortError') return;
        pronunciation.textContent = 'Jiāng Hànshēng (MP3)';
        pronunciation.removeAttribute('aria-description');
        const restoreFocus = document.activeElement === button;
        button.replaceWith(pronunciation);
        if (restoreFocus) pronunciation.focus({ preventScroll: true });
        if (!guide.hidden) closeAfter(5000);
      }
    });
    pronunciation.replaceWith(button);
  }

  // Upgrade inline names into buttons; without JavaScript, the photos stay visible.
  for (const label of document.querySelectorAll('[data-disclosure-target]')) {
    const figure = document.getElementById(label.dataset.disclosureTarget);
    if (!figure) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'inline-disclosure';
    button.textContent = label.textContent;
    button.setAttribute('aria-controls', figure.id);
    button.setAttribute('aria-expanded', 'false');
    figure.hidden = true;
    button.addEventListener('click', () => {
      figure.hidden = !figure.hidden;
      button.setAttribute('aria-expanded', String(!figure.hidden));
    });
    label.replaceWith(button);
  }

  // Keep old index.html bookmarks working while showing the directory URL.
  if (/^https?:$/.test(window.location.protocol) &&
      window.location.pathname.endsWith('/index.html')) {
    const cleanPath = window.location.pathname.slice(0, -'index.html'.length);
    window.history.replaceState(window.history.state, '',
      cleanPath + window.location.search + window.location.hash);
  }

  const header = document.querySelector('.site-header');
  const navigation = document.getElementById('site-navigation');
  const menuButton = document.getElementById('menu-toggle');
  if (!header || !navigation || !menuButton) return;

  const mobile = window.matchMedia('(max-width: 760px)');
  const links = [...navigation.querySelectorAll('a[href^="#"]')];
  const sections = [...document.querySelectorAll('[data-nav-section]')];
  let framePending = false;
  let headerHeight = 0;
  let navigationTarget = null;
  let navigationReached = false;
  let navigationIdleTimer = null;
  let activeSectionId = null;

  function fragmentTarget(hash) {
    if (!hash || hash === '#') return null;
    try {
      return document.getElementById(decodeURIComponent(hash.slice(1)));
    } catch {
      return null;
    }
  }

  function revealTarget(target) {
    let revealed = false;
    for (let element = target; element; element = element.parentElement) {
      if (element.tagName === 'DETAILS' && !element.open) {
        element.open = true;
        revealed = true;
      }
    }
    return revealed;
  }

  function measureHeader() {
    // An expanded menu must not become the page's permanent scroll offset.
    if (header.classList.contains('is-menu-open')) return;
    const height = Math.ceil(header.getBoundingClientRect().height);
    if (height !== headerHeight) {
      headerHeight = height;
      document.documentElement.style.setProperty('--header-height', `${height}px`);
    }
  }

  function setMenuOpen(open, restoreFocus = false) {
    const isOpen = mobile.matches && open;
    header.classList.toggle('is-menu-open', isOpen);
    menuButton.setAttribute('aria-expanded', String(isOpen));
    if (!isOpen) measureHeader();
    if (restoreFocus) menuButton.focus();
  }

  function selectNavigationTarget(target) {
    window.clearTimeout(navigationIdleTimer);
    navigationTarget = target;
    navigationReached = false;
    scheduleUpdate();
  }

  function resumeScrollTracking() {
    if (navigationTarget) selectNavigationTarget(null);
  }

  function updateActiveLink() {
    framePending = false;
    measureHeader();
    if (!sections.length) return;

    const activationLine = headerHeight + 32;
    let active = sections[0];
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= activationLine) active = section;
    }
    // The final section can be too short to reach the activation line.
    if (window.scrollY > 0 &&
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      active = sections[sections.length - 1];
    }

    if (navigationTarget) {
      const margin = parseFloat(window.getComputedStyle(navigationTarget).scrollMarginTop) || 0;
      const targetY = window.scrollY + navigationTarget.getBoundingClientRect().top - margin;
      const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const destinationY = Math.max(0, Math.min(targetY, maxY));
      const atDestination = Math.abs(window.scrollY - destinationY) <= 2;

      // Short sections can share the same clamped scroll position. Honor the
      // selected destination through smooth scrolling, until the reader moves on.
      if (navigationReached && !atDestination) {
        navigationTarget = null;
      } else {
        navigationReached = atDestination;
        active = navigationTarget.closest('[data-nav-section]') || active;
      }
    }

    for (const link of links) {
      if (fragmentTarget(link.hash) === active) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    }

    // Keep the address in sync without jumping or adding scroll history entries.
    // Explicit navigation keeps its exact fragment (including abstract deep links).
    if (!navigationTarget) {
      const hash = `#${encodeURIComponent(active.id)}`;
      if (window.location.hash !== hash) {
        window.history.replaceState(window.history.state, '',
          window.location.pathname + window.location.search + hash);
      }
    }

    // Share the resolved section, including the parent of an abstract deep link.
    if (active.id !== activeSectionId) {
      activeSectionId = active.id;
      document.dispatchEvent(new CustomEvent('site:sectionchange', {
        detail: { sectionId: active.id }
      }));
    }
  }

  function scheduleUpdate() {
    if (navigationTarget && !navigationReached) {
      window.clearTimeout(navigationIdleTimer);
      navigationIdleTimer = window.setTimeout(() => {
        // History may restore a manually scrolled position instead of the hash.
        // Also release a native smooth scroll that was interrupted before arrival.
        if (!navigationReached) resumeScrollTracking();
      }, 150);
    }
    if (framePending) return;
    framePending = true;
    window.requestAnimationFrame(updateActiveLink);
  }

  function restoreFragment() {
    const target = fragmentTarget(window.location.hash);
    selectNavigationTarget(target);
    if (target && (revealTarget(target) || target.closest('.news-window'))) {
      // Restore deep links after disclosure opening or news-window sizing.
      window.requestAnimationFrame(() => target.scrollIntoView({ block: 'start', behavior: 'instant' }));
    }
    scheduleUpdate();
  }

  header.classList.add('is-enhanced');
  setMenuOpen(false);

  menuButton.addEventListener('click', () => {
    setMenuOpen(menuButton.getAttribute('aria-expanded') !== 'true');
  });

  document.addEventListener('keydown', (event) => {
    if (!event.defaultPrevented &&
        ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key) &&
        event.target instanceof Element &&
        !event.target.closest('input, textarea, select, [contenteditable]') &&
        !(event.key === ' ' && event.target.closest('button, summary, [role="button"]'))) {
      resumeScrollTracking();
    }
    if (event.key === 'Escape' && header.classList.contains('is-menu-open')) {
      setMenuOpen(false, true);
    }
  });

  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
    const target = link && fragmentTarget(link.hash);
    if (!target) return;

    revealTarget(target);
    if (header.contains(link)) setMenuOpen(false);
    selectNavigationTarget(target);

    // Move keyboard focus with the destination while keeping native link history.
    if (!target.hasAttribute('tabindex')) {
      target.setAttribute('tabindex', '-1');
      target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
    }
    target.focus({ preventScroll: true });
    scheduleUpdate();
  });

  mobile.addEventListener('change', () => {
    const focusedLink = navigation.contains(document.activeElement);
    const focusedButton = document.activeElement === menuButton;
    setMenuOpen(false);
    if (mobile.matches && focusedLink) menuButton.focus();
    if (!mobile.matches && focusedButton && links[0]) links[0].focus();
    scheduleUpdate();
  });

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('wheel', resumeScrollTracking, { passive: true });
  window.addEventListener('touchmove', resumeScrollTracking, { passive: true });
  document.addEventListener('pointerdown', (event) => {
    if (!navigationReached) resumeScrollTracking();
    if (header.classList.contains('is-menu-open') && !header.contains(event.target)) setMenuOpen(false);
  }, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });
  window.addEventListener('hashchange', restoreFragment);
  window.addEventListener('load', restoreFragment, { once: true });
  document.addEventListener('toggle', scheduleUpdate, true);
  if ('ResizeObserver' in window) new ResizeObserver(scheduleUpdate).observe(header);

  // Print complete abstracts, then restore the reader's choices.
  let closedBeforePrint = null;
  window.addEventListener('beforeprint', () => {
    if (closedBeforePrint !== null) return;
    closedBeforePrint = [...document.querySelectorAll('details:not([open])')];
    for (const details of closedBeforePrint) details.open = true;
  });
  window.addEventListener('afterprint', () => {
    if (closedBeforePrint === null) return;
    for (const details of closedBeforePrint) details.open = false;
    closedBeforePrint = null;
    scheduleUpdate();
  });

  // Include the heading and the requested rows; CSS caps small screens.
  const newsWindow = document.querySelector('.news-window');
  const newsList = newsWindow && newsWindow.querySelector('.news-list');
  if (newsList) {
    const newsSection = newsWindow.closest('#news');
    const newsShell = newsWindow.parentElement;
    let newsTouchHeld = false;

    function syncNewsScrollbar() {
      const height = newsWindow.clientHeight;
      const total = newsWindow.scrollHeight;
      const thumbHeight = Math.min(height, Math.max(28, height * height / Math.max(total, 1)));
      const thumbTop = (height - thumbHeight) * newsWindow.scrollTop / Math.max(total - height, 1);
      newsShell.style.setProperty('--news-thumb-height', `${thumbHeight}px`);
      newsShell.style.setProperty('--news-thumb-top', `${thumbTop}px`);
    }

    function setNewsActive(active) {
      newsSection.classList.toggle('is-scroll-active', active);
      if (!active) endNewsTouch();
      syncNewsScrollbar();
    }

    function sizeNewsWindow() {
      const items = [...newsList.children];
      const visibleRows = Number(newsWindow.dataset.visibleRows) || 4;
      const last = items[Math.min(visibleRows, items.length) - 1];
      if (!last) return;
      const height = Math.ceil(last.getBoundingClientRect().bottom - newsWindow.getBoundingClientRect().top + newsWindow.scrollTop);
      newsWindow.style.setProperty('--news-window-height', `${height}px`);
      syncNewsScrollbar();
    }
    newsSection.classList.add('is-scroll-gated');
    newsSection.addEventListener('click', () => setNewsActive(true));
    newsSection.addEventListener('focusin', (event) => {
      if (event.target.matches(':focus-visible')) setNewsActive(true);
    });
    newsSection.addEventListener('focusout', (event) => {
      if (!newsSection.contains(event.relatedTarget)) setNewsActive(false);
    });
    document.addEventListener('pointerdown', (event) => {
      if (!newsSection.contains(event.target)) setNewsActive(false);
    });
    document.addEventListener('focusin', (event) => {
      if (!newsSection.contains(event.target)) setNewsActive(false);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') setNewsActive(false);
    });
    // Keep native touch scrolling; only mirror its state in the visible indicator.
    newsWindow.addEventListener('touchstart', (event) => {
      newsSection.classList.remove('is-touch-scrolling');
      newsTouchHeld = event.touches.length === 1;
    }, { passive: true });
    function endNewsTouch() {
      newsTouchHeld = false;
      newsSection.classList.remove('is-touch-scrolling');
    }
    newsWindow.addEventListener('touchend', endNewsTouch, { passive: true });
    newsWindow.addEventListener('touchcancel', endNewsTouch, { passive: true });
    newsWindow.addEventListener('scroll', () => {
      syncNewsScrollbar();
      if (newsTouchHeld && newsSection.classList.contains('is-scroll-active')) {
        newsSection.classList.add('is-touch-scrolling');
      }
    }, { passive: true });
    sizeNewsWindow();
    if ('ResizeObserver' in window) {
      const newsResizeObserver = new ResizeObserver(sizeNewsWindow);
      newsResizeObserver.observe(newsList);
      newsResizeObserver.observe(newsWindow);
    } else window.addEventListener('resize', sizeNewsWindow);
    if (document.fonts) document.fonts.ready.then(sizeNewsWindow);
  }

  restoreFragment();
  updateActiveLink();
})();
