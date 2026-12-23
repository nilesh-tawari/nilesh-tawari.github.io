(function () {
  'use strict';

  var toastEl = document.getElementById('toast');
  var toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('show');
    }, 2400);
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(successMsg);
      }).catch(function () {
        fallbackCopy(text, successMsg);
      });
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand('copy');
      showToast(successMsg);
    } catch (e) {
      showToast('Unable to copy automatically.');
    }
    document.body.removeChild(area);
  }

  /* ------------------------------------------------------------------------
     Theme Toggle (persisted)
     ------------------------------------------------------------------------ */
  var themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      var next = isDark ? 'light' : 'dark';
      if (next === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
      } else {
        document.documentElement.removeAttribute('data-theme');
      }
      try {
        localStorage.setItem('nt-theme', next);
      } catch (e) {}
    });
  }

  /* ------------------------------------------------------------------------
     Print / Save PDF
     ------------------------------------------------------------------------ */
  var printBtn = document.getElementById('print-pdf-btn');
  if (printBtn) {
    printBtn.addEventListener('click', function () {
      window.print();
    });
  }

  /* ------------------------------------------------------------------------
     Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  var menuBtn = document.getElementById('mobile-menu-btn');
  var drawer = document.getElementById('mobile-drawer');
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', function () {
      var open = drawer.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        drawer.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ------------------------------------------------------------------------
     Copy Email
     ------------------------------------------------------------------------ */
  var copyEmailBtn = document.getElementById('copy-email-btn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', function () {
      copyText('tawari.nilesh@gmail.com', 'Email copied: tawari.nilesh@gmail.com');
    });
  }

  /* ------------------------------------------------------------------------
     ACSII Leadership Pillar Switcher
     ------------------------------------------------------------------------ */
  var pillarTabs = document.querySelectorAll('.pillar-tab');
  var pillarPanels = document.querySelectorAll('[data-pillar-panel]');
  pillarTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var target = tab.getAttribute('data-pillar');
      pillarTabs.forEach(function (t) {
        var active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      pillarPanels.forEach(function (panel) {
        var match = target === 'all' || panel.getAttribute('data-pillar-panel') === target;
        panel.classList.toggle('is-hidden', !match);
      });
    });
  });

  /* ------------------------------------------------------------------------
     LLM Curation Domain Mode Switcher
     ------------------------------------------------------------------------ */
  var domainModes = {
    bioactivity: {
      step: '6. SiTL Review (100%)',
      note: '<strong>Bioactivity mode (SiTL):</strong> Open-weight models on owned GPUs perform extraction and normalization, followed by scientist-in-the-loop review of every record prior to CAS BioFinder® release (~25&times; protocol yield benchmark).'
    },
    polymers: {
      step: '6. SoTL / LLM-as-Judge',
      note: '<strong>Polymers mode (SoTL):</strong> Adds a thin prompt and ISO 1043-1 / 1629 taxonomy layer, using LLM-as-judge scoring with scientist review by exception across P-S-P-P curation.'
    },
    metabolites: {
      step: '6. SoTL / LLM-as-Judge',
      note: '<strong>Metabolites mode (SoTL):</strong> Reuses the same seven-stage pipeline and governed controlled-vocabulary hub (~7.5K terms), escalating only flagged edge cases to scientists.'
    },
    rna: {
      step: '6. SoTL / LLM-as-Judge',
      note: '<strong>RNA Therapeutics mode (SoTL):</strong> Deployed on the shared open-weight inference stack using domain prompts and LLM-as-judge scoring — new domain added without building a new pipeline.'
    }
  };

  var modeChips = document.querySelectorAll('.mini-chip[data-mode]');
  var reviewStep = document.getElementById('pipe-review-step');
  var pipelineNote = document.getElementById('pipeline-note');
  modeChips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var mode = chip.getAttribute('data-mode');
      var cfg = domainModes[mode];
      if (!cfg) return;
      modeChips.forEach(function (c) {
        c.classList.toggle('active', c === chip);
      });
      if (reviewStep) reviewStep.textContent = cfg.step;
      if (pipelineNote) pipelineNote.innerHTML = cfg.note;
    });
  });

  /* ------------------------------------------------------------------------
     Selected Publications Filter & Copy Citation
     ------------------------------------------------------------------------ */
  var pubFilterBtns = document.querySelectorAll('.filter-btn[data-filter]');
  var pubItems = document.querySelectorAll('.pub-item');
  var pubCountNote = document.getElementById('pub-count-note');

  pubFilterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var filter = btn.getAttribute('data-filter');
      var shown = 0;
      pubFilterBtns.forEach(function (b) {
        b.classList.toggle('active', b === btn);
      });
      pubItems.forEach(function (item) {
        var cats = (item.getAttribute('data-cats') || '').split(/\s+/);
        var match = filter === 'all' || cats.indexOf(filter) !== -1;
        item.classList.toggle('is-hidden', !match);
        if (match) shown++;
      });
      if (pubCountNote) {
        pubCountNote.textContent = 'Showing ' + shown + ' of ' + pubItems.length + ' selected';
      }
    });
  });

  document.querySelectorAll('.copy-cite-btn[data-cite]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      copyText(btn.getAttribute('data-cite'), 'Citation copied to clipboard');
    });
  });

  /* ------------------------------------------------------------------------
     Scroll Spy & Reveal Animations
     ------------------------------------------------------------------------ */
  var sections = document.querySelectorAll('main section[id]');
  var navLinks = document.querySelectorAll('.nav-links a, .mobile-drawer a');

  function updateActiveNav() {
    var scrollPos = window.scrollY + 120;
    var currentId = '';
    sections.forEach(function (sec) {
      if (sec.offsetTop <= scrollPos) {
        currentId = sec.id;
      }
    });
    navLinks.forEach(function (link) {
      var href = link.getAttribute('href');
      link.classList.toggle('active', href === '#' + currentId);
    });
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });
  updateActiveNav();

  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -24px 0px' });
    reveals.forEach(function (el) {
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) {
      el.classList.add('visible');
    });
  }
})();
