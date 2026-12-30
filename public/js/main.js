// Riddhi Barole — Portfolio Frontend Logic
(function () {
  let allProjects = [];
  let modalChart = null;
  let heroChart = null;

  // ---------- Utility: HTML escape ----------
  function esc(str = '') {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // ---------- Dark / Light Theme Toggle ----------
  function initTheme() {
    const html = document.documentElement;
    const saved = localStorage.getItem('rb_theme');
    if (saved === 'dark') {
      html.classList.add('dark');
    }
    const updateLogo = () => {
      const isDark = html.classList.contains('dark');
      const headerLogo = document.getElementById('header-logo');
      if (headerLogo) {
        headerLogo.src = isDark ? 'images/logo-light.svg' : 'images/logo.svg';
      }
      const btn = document.getElementById('theme-toggle');
      if (btn) {
        btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
        btn.innerHTML = isDark
          ? '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/></svg>'
          : '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
      }
    };
    updateLogo();

    const toggleBtn = document.getElementById('theme-toggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        html.classList.toggle('dark');
        localStorage.setItem('rb_theme', html.classList.contains('dark') ? 'dark' : 'light');
        updateLogo();
        renderHeroMiniChart();
      });
    }
  }

  // ---------- Mobile Nav Drawer ----------
  function initMobileMenu() {
    const btn = document.getElementById('mobile-menu-btn');
    const menu = document.getElementById('mobile-menu');
    if (!btn || !menu) return;
    btn.addEventListener('click', () => {
      menu.classList.toggle('hidden');
    });
    menu.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => menu.classList.add('hidden'));
    });
  }

  // ---------- Scroll Reveal & Progress ----------
  function initScrollEffects() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

    const bar = document.getElementById('scroll-progress');
    window.addEventListener('scroll', () => {
      if (!bar) return;
      const doc = document.documentElement;
      const pct = (doc.scrollTop / (doc.scrollHeight - doc.clientHeight || 1)) * 100;
      bar.style.width = Math.min(100, Math.max(0, pct)) + '%';
    });
  }

  // ---------- Animated KPI Counters ----------
  function initCounters() {
    const els = document.querySelectorAll('[data-count]');
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        const suffix = el.dataset.suffix || '';
        const duration = 1200;
        const start = performance.now();
        function tick(now) {
          const progress = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = Math.floor(eased * target).toLocaleString() + suffix;
          if (progress < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
        obs.unobserve(el);
      });
    }, { threshold: 0.4 });
    els.forEach(el => obs.observe(el));
  }

  // ---------- Hero Interactive Chart ----------
  function renderHeroMiniChart() {
    const canvas = document.getElementById('hero-analytics-chart');
    if (!canvas || typeof Chart === 'undefined') return;
    if (heroChart) heroChart.destroy();
    const isDark = document.documentElement.classList.contains('dark');
    const gridColor = isDark ? 'rgba(148,163,184,0.14)' : 'rgba(15,23,42,0.06)';
    const labelColor = isDark ? '#94a3b8' : '#64748b';

    heroChart = new Chart(canvas.getContext('2d'), {
      type: 'line',
      data: {
        labels: ['Jan', 'Mar', 'May', 'Jul', 'Sep', 'Nov'],
        datasets: [
          {
            label: 'Retention %',
            data: [73.5, 76.2, 79.8, 82.1, 86.4, 91.2],
            borderColor: '#4f46e5',
            backgroundColor: 'rgba(79,70,229,0.14)',
            borderWidth: 2.5,
            fill: true,
            tension: 0.4,
            pointRadius: 3.5,
            pointBackgroundColor: '#4f46e5'
          },
          {
            label: 'Margin %',
            data: [9.4, 11.1, 12.6, 14.0, 15.2, 17.4],
            borderColor: '#10b981',
            backgroundColor: 'rgba(16,185,129,0.10)',
            borderWidth: 2.2,
            fill: true,
            tension: 0.4,
            pointRadius: 3,
            pointBackgroundColor: '#10b981'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            position: 'bottom',
            labels: { boxWidth: 10, color: labelColor, font: { size: 11 } }
          }
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: labelColor, font: { size: 10 } } },
          y: { grid: { color: gridColor }, ticks: { color: labelColor, font: { size: 10 } } }
        }
      }
    });
  }

  // ---------- Projects Rendering & Modal ----------
  async function loadProjects() {
    const grid = document.getElementById('projects-grid');
    if (!grid) return;
    try {
      const res = await fetch('/api/projects');
      const data = await res.json();
      allProjects = data.projects || [];
      renderProjects(allProjects);
    } catch (err) {
      grid.innerHTML = '<div class="col-span-2 p-8 rounded-2xl bg-red-50 text-red-700 text-sm">Unable to load projects right now. Please refresh the page.</div>';
    }
  }

  function renderProjects(list) {
    const grid = document.getElementById('projects-grid');
    if (!grid) return;

    grid.innerHTML = list.map(p => {
      const metricEntries = Object.entries(p.metrics || {}).slice(0, 3);
      const metricHtml = metricEntries.map(([k, v]) => `
        <div class="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 px-3 py-2">
          <div class="text-xs text-slate-500 dark:text-slate-400">${esc(k)}</div>
          <div class="text-sm font-bold text-slate-900 dark:text-white">${esc(v)}</div>
        </div>
      `).join('');

      const toolsHtml = (p.tools_used || []).map(t =>
        `<span class="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-500/20">${esc(t)}</span>`
      ).join('');

      return `
        <article class="card-lift bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-xl flex flex-col">
          <div class="relative overflow-hidden aspect-[16/9] bg-slate-950">
            <img src="${esc(p.visual_image)}" alt="${esc(p.title)} dashboard chart preview" class="w-full h-full object-cover" loading="lazy" />
            <span class="absolute top-3.5 left-3.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/95 text-slate-900 shadow">${esc(p.category)}</span>
          </div>
          <div class="p-6 flex flex-col flex-1">
            <h3 class="text-xl font-bold text-slate-900 dark:text-white mb-2">${esc(p.title)}</h3>
            <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">${esc(p.short_desc)}</p>

            <div class="mb-4 p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-500/10 border border-amber-100 dark:border-amber-500/20">
              <div class="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300 mb-1">Business Problem</div>
              <p class="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">${esc(p.business_problem)}</p>
            </div>

            <div class="flex flex-wrap gap-1.5 mb-4">${toolsHtml}</div>
            <div class="grid grid-cols-3 gap-2 mb-5">${metricHtml}</div>

            <div class="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
              <button type="button" data-open-project="${esc(p.slug)}" class="px-4 py-2 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-600 dark:hover:bg-indigo-500 transition-colors">
                View Full Case Study →
              </button>
              <div class="flex items-center gap-3 text-xs font-semibold">
                <a href="${esc(p.github_url)}" target="_blank" rel="noopener" class="text-slate-600 dark:text-slate-300 hover:text-indigo-600 transition-colors">GitHub</a>
                <a href="${esc(p.workbook_url)}" download class="text-emerald-600 dark:text-emerald-400 hover:underline">Excel/CSV</a>
              </div>
            </div>
          </div>
        </article>
      `;
    }).join('');

    grid.querySelectorAll('[data-open-project]').forEach(btn => {
      btn.addEventListener('click', () => openProjectModal(btn.dataset.openProject));
    });
  }

  function initProjectFilters() {
    const btns = document.querySelectorAll('[data-filter]');
    btns.forEach(btn => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter;
        btns.forEach(b => {
          b.className = 'filter-btn px-4 py-2 rounded-full text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-400 transition-colors';
        });
        btn.className = 'filter-btn px-4 py-2 rounded-full text-xs font-semibold bg-indigo-600 text-white border border-indigo-600 shadow-sm transition-colors';

        if (filter === 'all') {
          renderProjects(allProjects);
        } else {
          renderProjects(allProjects.filter(p => p.category.toLowerCase().includes(filter.toLowerCase())));
        }
      });
    });
  }

  function openProjectModal(slug) {
    const p = allProjects.find(x => x.slug === slug);
    const modal = document.getElementById('project-modal');
    if (!p || !modal) return;

    document.getElementById('pm-category').textContent = p.category;
    document.getElementById('pm-title').textContent = p.title;
    document.getElementById('pm-problem').textContent = p.business_problem;
    document.getElementById('pm-github').href = p.github_url;
    document.getElementById('pm-workbook').href = p.workbook_url;
    document.getElementById('pm-workbook').textContent = p.workbook_label || 'Download Workbook';

    document.getElementById('pm-tools').innerHTML = (p.tools_used || [])
      .map(t => `<span class="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200">${esc(t)}</span>`)
      .join('');

    document.getElementById('pm-process').innerHTML = (p.process_steps || [])
      .map(s => `<li>${esc(s)}</li>`)
      .join('');

    document.getElementById('pm-insights').innerHTML = (p.key_insights || [])
      .map(i => `<li class="flex items-start gap-2"><span class="text-emerald-500 font-bold mt-0.5">✓</span><span>${esc(i)}</span></li>`)
      .join('');

    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    // Render live interactive Chart.js inside the modal
    const ctx = document.getElementById('pm-chart');
    if (ctx && typeof Chart !== 'undefined') {
      if (modalChart) modalChart.destroy();
      const cd = p.chart_data || {};
      const isDoughnut = p.chart_type === 'doughnut';
      modalChart = new Chart(ctx.getContext('2d'), {
        type: p.chart_type || 'bar',
        data: {
          labels: cd.labels || [],
          datasets: [{
            label: cd.label || 'Metric',
            data: cd.values || [],
            backgroundColor: isDoughnut
              ? ['#4f46e5', '#10b981', '#0ea5e9', '#f59e0b', '#f43f5e']
              : ['#4f46e5', '#6366f1', '#10b981', '#0ea5e9', '#f43f5e'],
            borderColor: p.chart_type === 'line' ? '#10b981' : '#ffffff',
            borderWidth: p.chart_type === 'line' ? 3 : 1,
            borderRadius: p.chart_type === 'bar' ? 8 : 0,
            tension: 0.35,
            fill: false
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: isDoughnut, position: 'bottom' },
            title: { display: true, text: cd.label || '' }
          }
        }
      });
    }
  }

  function initModals() {
    const projectModal = document.getElementById('project-modal');
    const closePm = () => {
      if (projectModal) projectModal.classList.add('hidden');
      document.body.style.overflow = '';
    };
    document.getElementById('pm-close')?.addEventListener('click', closePm);
    projectModal?.addEventListener('click', (e) => {
      if (e.target === projectModal) closePm();
    });

    const videoModal = document.getElementById('video-modal');
    document.getElementById('open-walkthrough-btn')?.addEventListener('click', () => {
      videoModal?.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
    });
    const closeVm = () => {
      if (videoModal) videoModal.classList.add('hidden');
      document.body.style.overflow = '';
    };
    document.getElementById('vm-close')?.addEventListener('click', closeVm);
    videoModal?.addEventListener('click', (e) => {
      if (e.target === videoModal) closeVm();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closePm();
        closeVm();
      }
    });
  }

  // ---------- Load Blogs Preview on Home ----------
  async function loadBlogs() {
    const grid = document.getElementById('blogs-grid');
    if (!grid) return;
    try {
      const res = await fetch('/api/blogs');
      const data = await res.json();
      const blogs = data.blogs || [];
      grid.innerHTML = blogs.map(b => `
        <article class="card-lift bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-xl flex flex-col">
          <a href="/blog/${esc(b.slug)}" class="block overflow-hidden aspect-[16/8] bg-slate-950">
            <img src="${esc(b.cover_image)}" alt="${esc(b.title)}" class="w-full h-full object-cover hover:scale-105 transition-transform duration-500" loading="lazy" />
          </a>
          <div class="p-5 flex flex-col flex-1">
            <div class="flex items-center gap-2.5 text-[11px] font-semibold mb-2.5">
              <span class="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">${esc(b.category)}</span>
              <span class="text-slate-400">${esc(b.read_time)}</span>
            </div>
            <h3 class="text-base font-bold text-slate-900 dark:text-white leading-snug mb-2">
              <a href="/blog/${esc(b.slug)}" class="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">${esc(b.title)}</a>
            </h3>
            <p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4 flex-1">${esc(b.excerpt)}</p>
            <a href="/blog/${esc(b.slug)}" class="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:gap-2 transition-all">Read Article →</a>
          </div>
        </article>
      `).join('');
    } catch (err) {
      grid.innerHTML = '<div class="text-sm text-slate-500">Visit <a href="/blog" class="text-indigo-600 underline">/blog</a> to read all articles.</div>';
    }
  }

  // ---------- Contact Form Submission ----------
  function initContactForm() {
    const form = document.getElementById('contact-form');
    const feedback = document.getElementById('contact-feedback');
    const submitBtn = document.getElementById('contact-submit');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      feedback.className = 'hidden';
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';

      const payload = {
        name: form.name.value.trim(),
        email: form.email.value.trim(),
        subject: form.subject.value.trim(),
        message: form.message.value.trim()
      };

      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Submission failed');
        feedback.textContent = data.message;
        feedback.className = 'mt-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium';
        form.reset();
      } catch (err) {
        feedback.textContent = err.message || 'Something went wrong. Please try again.';
        feedback.className = 'mt-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium';
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send Message';
      }
    });
  }

  // ---------- GDPR Cookie Consent Banner ----------
  function initCookieBanner() {
    const banner = document.getElementById('cookie-banner');
    if (!banner) return;
    const saved = localStorage.getItem('rb_cookie_consent');
    if (!saved) {
      setTimeout(() => banner.classList.remove('hidden'), 650);
    }

    const saveConsent = async (status, analytics, marketing) => {
      localStorage.setItem('rb_cookie_consent', JSON.stringify({ status, analytics, marketing, ts: Date.now() }));
      banner.classList.add('hidden');
      try {
        await fetch('/api/cookie-consent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status, analytics, marketing })
        });
      } catch (_) {
        // Silently ignore offline errors
      }
    };

    document.getElementById('cookie-accept-all')?.addEventListener('click', () => saveConsent('accepted_all', true, false));
    document.getElementById('cookie-essential-only')?.addEventListener('click', () => saveConsent('essential_only', false, false));
    document.getElementById('cookie-reset-link')?.addEventListener('click', (e) => {
      e.preventDefault();
      localStorage.removeItem('rb_cookie_consent');
      banner.classList.remove('hidden');
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initMobileMenu();
    initScrollEffects();
    initCounters();
    renderHeroMiniChart();
    loadProjects();
    initProjectFilters();
    initModals();
    loadBlogs();
    initContactForm();
    initCookieBanner();
  });
})();
