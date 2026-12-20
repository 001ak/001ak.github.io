/* Aman Kumar · portfolio
   Small, dependency-free enhancements. The page works without this file. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var systemDark = window.matchMedia('(prefers-color-scheme: dark)');

  /* ---------- Theme toggle ---------- */
  var themeBtn = document.querySelector('.theme-toggle');
  var themeMetas = document.querySelectorAll('meta[name="theme-color"]');
  var THEME_COLORS = { light: '#f6f5f1', dark: '#0e1013' };

  function activeTheme() {
    var set = root.getAttribute('data-theme');
    if (set === 'light' || set === 'dark') return set;
    return systemDark.matches ? 'dark' : 'light';
  }

  function syncTheme() {
    var t = activeTheme();
    if (themeBtn) themeBtn.setAttribute('aria-pressed', String(t === 'dark'));
    if (root.hasAttribute('data-theme')) {
      themeMetas.forEach(function (m) { m.setAttribute('content', THEME_COLORS[t]); });
    }
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = activeTheme() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) { /* private mode */ }
      syncTheme();
    });
  }
  if (systemDark.addEventListener) systemDark.addEventListener('change', syncTheme);
  syncTheme();

  /* ---------- Mobile menu ---------- */
  var menuBtn = document.querySelector('.menu-btn');
  var nav = document.getElementById('site-nav');

  function setMenu(open) {
    if (!menuBtn || !nav) return;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
    nav.classList.toggle('is-open', open);
  }
  function menuOpen() { return menuBtn && menuBtn.getAttribute('aria-expanded') === 'true'; }

  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () { setMenu(!menuOpen()); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuOpen()) { setMenu(false); menuBtn.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (menuOpen() && !nav.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
    });
    var wide = window.matchMedia('(min-width: 761px)');
    var onWide = function (e) { if (e.matches) setMenu(false); };
    if (wide.addEventListener) wide.addEventListener('change', onWide);
  }

  /* ---------- Header border on scroll ---------- */
  var header = document.querySelector('[data-header]');
  if (header) {
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Current section in nav ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-list a[href^="#"]'));
  if ('IntersectionObserver' in window && navLinks.length) {
    var byId = {};
    navLinks.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) { a.removeAttribute('aria-current'); });
        var link = byId[entry.target.id];
        if (link) link.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { sectionObserver.observe(s); });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || reduceMotion.matches) {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------- Copy email ---------- */
  var copyBtn = document.querySelector('[data-copy]');
  if (copyBtn) {
    var copyLabel = copyBtn.querySelector('[data-copy-label]');
    var copyStatus = document.querySelector('[data-copy-status]');
    var resetTimer;
    copyBtn.addEventListener('click', function () {
      var text = copyBtn.getAttribute('data-copy');
      var done = function (ok) {
        copyBtn.classList.toggle('is-copied', ok);
        copyLabel.textContent = ok ? 'Copied' : 'Copy failed';
        if (copyStatus) copyStatus.textContent = ok ? 'Email address copied.' : 'Could not copy. The address is ' + text + '.';
        clearTimeout(resetTimer);
        resetTimer = setTimeout(function () {
          copyBtn.classList.remove('is-copied');
          copyLabel.textContent = 'Copy email';
          if (copyStatus) copyStatus.textContent = '';
        }, 2200);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      } else {
        done(false);
      }
    });
  }

  /* ---------- Footer year ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---------- Build-graph animation ----------
     The markup already shows the finished run, so without JS or with reduced
     motion nothing moves. Otherwise the run plays once when it comes into view. */
  var fig = document.querySelector('[data-pipeline]');
  if (fig) {
    var NODE_STATES = ['is-running', 'is-ok', 'is-failed', 'is-skipped'];
    var EDGE_STATES = ['is-done', 'is-blocked', 'is-skipped'];
    var nodes = {};
    fig.querySelectorAll('[data-node]').forEach(function (n) { nodes[n.getAttribute('data-node')] = n; });
    var edges = Array.prototype.slice.call(fig.querySelectorAll('[data-edge]'));
    var logs = fig.querySelectorAll('[data-log]');
    var status = fig.querySelector('[data-status]');
    var replay = fig.querySelector('[data-replay]');
    var timers = [];

    var setNodes = function (ids, state) {
      ids.forEach(function (id) {
        var el = nodes[id];
        if (!el) return;
        NODE_STATES.forEach(function (c) { el.classList.remove(c); });
        if (state) el.classList.add(state);
      });
    };
    var setEdgesFrom = function (ids, state) {
      edges.forEach(function (e) {
        if (ids.indexOf(e.getAttribute('data-edge').split('-')[0]) === -1) return;
        EDGE_STATES.forEach(function (c) { e.classList.remove(c); });
        e.classList.add(state);
      });
    };
    var showLog = function (i) { if (logs[i]) logs[i].classList.add('is-shown'); };
    var setStatus = function (state, text) { status.setAttribute('data-state', state); status.textContent = text; };
    var at = function (ms, fn) { timers.push(setTimeout(fn, ms)); };

    var play = function () {
      timers.forEach(clearTimeout);
      timers = [];
      setNodes(Object.keys(nodes), null);
      edges.forEach(function (e) { EDGE_STATES.forEach(function (c) { e.classList.remove(c); }); });
      logs.forEach(function (l) { l.classList.remove('is-shown'); });
      fig.classList.add('is-animating');
      setStatus('queued', 'queued');

      at(350, function () { setStatus('running', 'running'); showLog(0); setNodes(['1', '2'], 'is-running'); });
      at(1150, function () {
        setNodes(['1', '2'], 'is-ok'); setEdgesFrom(['1', '2'], 'is-done');
        setNodes(['3', '4', '5'], 'is-running'); showLog(1);
      });
      at(2050, function () {
        setNodes(['3', '4'], 'is-ok'); setNodes(['5'], 'is-failed');
        setEdgesFrom(['3', '4'], 'is-done'); setEdgesFrom(['5'], 'is-blocked'); showLog(2);
      });
      at(2550, function () {
        setNodes(['7', '8'], 'is-skipped'); setEdgesFrom(['7'], 'is-skipped');
        setNodes(['6'], 'is-running');
      });
      at(3350, function () {
        setNodes(['6'], 'is-ok'); setEdgesFrom(['6'], 'is-done'); showLog(3);
        setStatus('done', 'finished');
        fig.classList.remove('is-animating');
      });
    };

    if (!reduceMotion.matches) {
      if (replay) {
        replay.hidden = false;
        replay.addEventListener('click', play);
      }
      if ('IntersectionObserver' in window) {
        var figObserver = new IntersectionObserver(function (entries, obs) {
          if (entries[0].isIntersecting) { obs.disconnect(); play(); }
        }, { threshold: 0.35 });
        figObserver.observe(fig);
      } else {
        play();
      }
    }
  }
})();
