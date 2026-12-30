const express = require('express');
const path = require('path');
const compression = require('compression');
const helmet = require('helmet');
const { initDB, queryAll, queryOne, execute } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0';

function getSiteUrl(req) {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, '');
  const proto = req.headers['x-forwarded-proto'] || req.protocol || 'http';
  const host = req.headers['x-forwarded-host'] || req.get('host') || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function parseProject(row) {
  if (!row) return null;
  return {
    ...row,
    tools_used: JSON.parse(row.tools_used || '[]'),
    process_steps: JSON.parse(row.process_steps || '[]'),
    key_insights: JSON.parse(row.key_insights || '[]'),
    metrics: JSON.parse(row.metrics || '{}'),
    chart_data: JSON.parse(row.chart_data || '{}')
  };
}

function parseBlog(row) {
  if (!row) return null;
  return {
    ...row,
    tags: JSON.parse(row.tags || '[]')
  };
}

// Middleware
app.use(compression());
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", 'https://cdn.tailwindcss.com', 'https://cdn.jsdelivr.net'],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        imgSrc: ["'self'", 'data:', 'https:'],
        connectSrc: ["'self'"],
        frameSrc: ["'self'", 'https://www.youtube.com', 'https://www.loom.com']
      }
    },
    crossOriginEmbedderPolicy: false
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Static assets (relative paths resolve cleanly from /public)
app.use(express.static(path.join(__dirname, 'public'), { maxAge: '1h' }));

// Shared SSR page shell for Blogs & Legal pages (Google & Bing SEO friendly)
function renderPageShell({ title, description, keywords, canonicalUrl, ogType = 'website', jsonLd, bodyHtml, extraHead = '' }) {
  return `<!DOCTYPE html>
<html lang="en" class="scroll-smooth">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  <meta name="keywords" content="${escapeHtml(keywords)}" />
  <meta name="author" content="Riddhi Barole" />
  <meta name="robots" content="index, follow, max-image-preview:large" />
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:type" content="${escapeHtml(ogType)}" />
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
  <meta property="og:site_name" content="Riddhi Barole | Data Analyst Portfolio" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(title)}" />
  <meta name="twitter:description" content="${escapeHtml(description)}" />
  <link rel="icon" type="image/svg+xml" href="/images/favicon.svg" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet" />
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" href="/css/styles.css" />
  ${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : ''}
  ${extraHead}
</head>
<body class="bg-slate-50 text-slate-900 font-sans antialiased">
  <div id="reading-progress" class="fixed top-0 left-0 h-1 bg-gradient-to-r from-indigo-600 to-emerald-500 z-50" style="width:0%"></div>
  <header class="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-slate-200/80">
    <nav class="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between" aria-label="Primary Navigation">
      <a href="/" class="flex items-center shrink-0" aria-label="Riddhi Barole Home">
        <img src="/images/logo.svg" alt="Riddhi Barole Logo" class="h-10 w-auto" />
      </a>
      <div class="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
        <a href="/#projects" class="hover:text-indigo-600 transition-colors">Projects</a>
        <a href="/#skills" class="hover:text-indigo-600 transition-colors">Skills</a>
        <a href="/#about" class="hover:text-indigo-600 transition-colors">About</a>
        <a href="/blog" class="text-indigo-600 font-semibold">Blog</a>
        <a href="/#contact" class="px-4 py-2 rounded-lg bg-slate-900 text-white hover:bg-indigo-600 transition-colors">Contact</a>
      </div>
      <a href="/" class="md:hidden text-sm font-semibold text-indigo-600">← Home</a>
    </nav>
  </header>

  <main>${bodyHtml}</main>

  <footer class="bg-slate-950 text-slate-300 mt-20">
    <div class="max-w-6xl mx-auto px-5 py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-b border-slate-800">
      <div>
        <img src="/images/logo-light.svg" alt="Riddhi Barole Logo" class="h-9 w-auto mb-2" />
        <p class="text-sm text-slate-400 max-w-md">Aspiring Data Analyst &amp; Engineering Student at SBJITMR, Nagpur turning raw data into clear business decisions.</p>
      </div>
      <div class="flex flex-wrap gap-5 text-sm">
        <a href="/#projects" class="hover:text-white transition-colors">Projects</a>
        <a href="/blog" class="hover:text-white transition-colors">Blog</a>
        <a href="/terms" class="hover:text-white transition-colors">Terms</a>
        <a href="/privacy-policy" class="hover:text-white transition-colors">Privacy Policy</a>
        <a href="/cookie-policy" class="hover:text-white transition-colors">Cookie Policy</a>
        <a href="/gdpr" class="hover:text-white transition-colors">GDPR</a>
        <a href="/sitemap.xml" class="hover:text-white transition-colors">Sitemap</a>
      </div>
    </div>
    <div class="max-w-6xl mx-auto px-5 py-6 text-xs text-slate-500 flex flex-col sm:flex-row justify-between gap-2">
      <span>© ${new Date().getFullYear()} Riddhi Barole. All rights reserved.</span>
      <span>Built with HTML, Tailwind CSS, JS, Node.js &amp; SQLite.</span>
    </div>
  </footer>
  <script>
    window.addEventListener('scroll', () => {
      const el = document.getElementById('reading-progress');
      if (!el) return;
      const doc = document.documentElement;
      const pct = (doc.scrollTop / (doc.scrollHeight - doc.clientHeight || 1)) * 100;
      el.style.width = Math.min(100, Math.max(0, pct)) + '%';
    });
  </script>
</body>
</html>`;
}

// ==================== API ROUTES ====================

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'riddhi-barole-portfolio', timestamp: new Date().toISOString() });
});

app.get('/api/projects', (req, res) => {
  try {
    const rows = queryAll('SELECT * FROM projects ORDER BY sort_order ASC, id ASC');
    res.json({ projects: rows.map(parseProject) });
  } catch (err) {
    console.error('GET /api/projects error:', err);
    res.status(500).json({ error: 'Failed to load projects' });
  }
});

app.get('/api/projects/:slug', (req, res) => {
  try {
    const row = queryOne('SELECT * FROM projects WHERE slug = ?', [req.params.slug]);
    if (!row) return res.status(404).json({ error: 'Project not found' });
    res.json({ project: parseProject(row) });
  } catch (err) {
    console.error('GET /api/projects/:slug error:', err);
    res.status(500).json({ error: 'Failed to load project' });
  }
});

app.get('/api/blogs', (req, res) => {
  try {
    const rows = queryAll(
      'SELECT id, slug, title, category, read_time, published_at, author, excerpt, tags, cover_image FROM blogs ORDER BY published_at DESC'
    );
    res.json({ blogs: rows.map(parseBlog) });
  } catch (err) {
    console.error('GET /api/blogs error:', err);
    res.status(500).json({ error: 'Failed to load blogs' });
  }
});

app.get('/api/blogs/:slug', (req, res) => {
  try {
    const row = queryOne('SELECT * FROM blogs WHERE slug = ?', [req.params.slug]);
    if (!row) return res.status(404).json({ error: 'Blog post not found' });
    res.json({ blog: parseBlog(row) });
  } catch (err) {
    console.error('GET /api/blogs/:slug error:', err);
    res.status(500).json({ error: 'Failed to load blog post' });
  }
});

app.post('/api/contact', (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim();
    const subject = String(req.body.subject || 'Portfolio Inquiry').trim();
    const message = String(req.body.message || '').trim();

    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Please fill in your name, email, and message.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    if (name.length > 120 || email.length > 180 || subject.length > 200 || message.length > 4000) {
      return res.status(400).json({ error: 'One or more fields exceed the allowed length.' });
    }

    execute('INSERT INTO contacts (name, email, subject, message) VALUES (?, ?, ?, ?)', [
      name, email, subject, message
    ]);
    res.status(201).json({ success: true, message: 'Thank you for reaching out! Your message has been received.' });
  } catch (err) {
    console.error('POST /api/contact error:', err);
    res.status(500).json({ error: 'Unable to submit your message right now. Please try again.' });
  }
});

app.post('/api/cookie-consent', (req, res) => {
  try {
    const status = String(req.body.status || 'essential').slice(0, 40);
    const analytics = req.body.analytics ? 1 : 0;
    const marketing = req.body.marketing ? 1 : 0;
    const ua = String(req.headers['user-agent'] || '').slice(0, 250);
    execute(
      'INSERT INTO cookie_consents (consent_status, analytics_allowed, marketing_allowed, user_agent) VALUES (?, ?, ?, ?)',
      [status, analytics, marketing, ua]
    );
    res.status(201).json({ success: true, status });
  } catch (err) {
    console.error('POST /api/cookie-consent error:', err);
    res.status(500).json({ error: 'Failed to save consent preference' });
  }
});

// ==================== SEO: ROBOTS.TXT & SITEMAP.XML ====================

app.get('/robots.txt', (req, res) => {
  const siteUrl = getSiteUrl(req);
  res.type('text/plain').send(
`User-agent: *
Allow: /

# Allow Google & Bing bots full crawl access
User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`
  );
});

app.get('/sitemap.xml', (req, res) => {
  const siteUrl = getSiteUrl(req);
  const blogs = queryAll('SELECT slug, published_at FROM blogs ORDER BY published_at DESC');
  const staticPages = [
    { path: '/', priority: '1.0', changefreq: 'weekly' },
    { path: '/blog', priority: '0.9', changefreq: 'weekly' },
    { path: '/resume.html', priority: '0.8', changefreq: 'monthly' },
    { path: '/terms', priority: '0.3', changefreq: 'yearly' },
    { path: '/privacy-policy', priority: '0.3', changefreq: 'yearly' },
    { path: '/cookie-policy', priority: '0.3', changefreq: 'yearly' },
    { path: '/gdpr', priority: '0.3', changefreq: 'yearly' }
  ];

  const today = new Date().toISOString().split('T')[0];
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
  for (const p of staticPages) {
    xml += `  <url>\n    <loc>${escapeHtml(siteUrl + p.path)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${p.changefreq}</changefreq>\n    <priority>${p.priority}</priority>\n  </url>\n`;
  }
  for (const b of blogs) {
    xml += `  <url>\n    <loc>${escapeHtml(siteUrl + '/blog/' + b.slug)}</loc>\n    <lastmod>${escapeHtml(b.published_at)}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>\n`;
  }
  xml += '</urlset>';
  res.type('application/xml').send(xml);
});

// ==================== SSR SEO BLOG PAGES ====================

app.get('/blog', (req, res) => {
  const siteUrl = getSiteUrl(req);
  const blogs = queryAll('SELECT * FROM blogs ORDER BY published_at DESC').map(parseBlog);
  const cards = blogs.map(b => `
    <article class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col">
      <a href="/blog/${escapeHtml(b.slug)}" class="block overflow-hidden aspect-[16/8] bg-slate-900">
        <img src="${escapeHtml(b.cover_image)}" alt="${escapeHtml(b.title)}" class="w-full h-full object-cover hover:scale-105 transition-transform duration-500" loading="lazy" />
      </a>
      <div class="p-6 flex flex-col flex-1">
        <div class="flex items-center gap-3 text-xs font-semibold text-indigo-600 mb-3">
          <span class="px-2.5 py-1 rounded-full bg-indigo-50">${escapeHtml(b.category)}</span>
          <span class="text-slate-400 font-medium">${escapeHtml(b.read_time)}</span>
          <span class="text-slate-400 font-medium">${escapeHtml(b.published_at)}</span>
        </div>
        <h2 class="text-xl font-bold text-slate-900 leading-snug mb-3">
          <a href="/blog/${escapeHtml(b.slug)}" class="hover:text-indigo-600 transition-colors">${escapeHtml(b.title)}</a>
        </h2>
        <p class="text-sm text-slate-600 leading-relaxed mb-5 flex-1">${escapeHtml(b.excerpt)}</p>
        <a href="/blog/${escapeHtml(b.slug)}" class="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:gap-2.5 transition-all">Read Full Article <span aria-hidden="true">→</span></a>
      </div>
    </article>
  `).join('');

  const html = renderPageShell({
    title: 'Data Analytics Blog | Riddhi Barole — Excel, SQL, Python & Career Guides',
    description: 'Practical tutorials, SQL interview patterns, Excel dashboard tips, Python Pandas checklists, and career stories written by Riddhi Barole, Aspiring Data Analyst.',
    keywords: 'data analytics blog, Excel tutorial, SQL queries for data analysts, Python Pandas cleaning, Riddhi Barole blog',
    canonicalUrl: `${siteUrl}/blog`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Blog',
      name: 'Riddhi Barole Data Analytics Blog',
      url: `${siteUrl}/blog`,
      author: { '@type': 'Person', name: 'Riddhi Barole' }
    },
    bodyHtml: `
      <section class="max-w-6xl mx-auto px-5 pt-14 pb-8">
        <div class="max-w-2xl">
          <span class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100 mb-4">Insights &amp; Tutorials</span>
          <h1 class="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 mb-4">Data Analytics Blog</h1>
          <p class="text-lg text-slate-600 leading-relaxed">Actionable guides on Advanced Excel, SQL, Python, and data storytelling—written for aspiring analysts and curious builders.</p>
        </div>
        <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-7 mt-12">${cards}</div>
      </section>
    `
  });
  res.send(html);
});

app.get('/blog/:slug', (req, res) => {
  const siteUrl = getSiteUrl(req);
  const row = queryOne('SELECT * FROM blogs WHERE slug = ?', [req.params.slug]);
  if (!row) {
    return res.status(404).send(renderPageShell({
      title: 'Article Not Found | Riddhi Barole',
      description: 'The requested blog post could not be found.',
      keywords: 'Riddhi Barole',
      canonicalUrl: `${siteUrl}/blog`,
      bodyHtml: `<section class="max-w-3xl mx-auto px-5 py-24 text-center"><h1 class="text-4xl font-bold mb-4">Article Not Found</h1><p class="text-slate-600 mb-8">The post you are looking for may have moved.</p><a href="/blog" class="px-5 py-3 rounded-xl bg-indigo-600 text-white font-semibold">Back to Blog</a></section>`
    }));
  }
  const blog = parseBlog(row);
  const related = queryAll('SELECT slug, title, category, read_time FROM blogs WHERE slug != ? ORDER BY published_at DESC LIMIT 3', [blog.slug]);
  const tagBadges = blog.tags.map(t => `<span class="px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700">#${escapeHtml(t)}</span>`).join('');
  const relatedHtml = related.map(r => `
    <a href="/blog/${escapeHtml(r.slug)}" class="block p-5 rounded-xl bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-md transition-all">
      <div class="text-xs font-semibold text-indigo-600 mb-1.5">${escapeHtml(r.category)} • ${escapeHtml(r.read_time)}</div>
      <div class="font-bold text-slate-900 leading-snug">${escapeHtml(r.title)}</div>
    </a>
  `).join('');

  const html = renderPageShell({
    title: blog.meta_title,
    description: blog.meta_description,
    keywords: blog.meta_keywords,
    canonicalUrl: `${siteUrl}/blog/${blog.slug}`,
    ogType: 'article',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: blog.title,
      description: blog.meta_description,
      datePublished: blog.published_at,
      dateModified: blog.published_at,
      author: { '@type': 'Person', name: blog.author },
      publisher: { '@type': 'Person', name: 'Riddhi Barole' },
      mainEntityOfPage: `${siteUrl}/blog/${blog.slug}`
    },
    bodyHtml: `
      <article class="max-w-3xl mx-auto px-5 pt-12 pb-8">
        <nav aria-label="Breadcrumb" class="text-xs font-medium text-slate-500 mb-6 flex items-center gap-2">
          <a href="/" class="hover:text-indigo-600">Home</a><span>/</span>
          <a href="/blog" class="hover:text-indigo-600">Blog</a><span>/</span>
          <span class="text-slate-700 truncate">${escapeHtml(blog.category)}</span>
        </nav>
        <div class="flex items-center gap-3 text-xs font-semibold text-indigo-600 mb-4">
          <span class="px-3 py-1 rounded-full bg-indigo-50">${escapeHtml(blog.category)}</span>
          <span class="text-slate-500 font-medium">${escapeHtml(blog.read_time)}</span>
          <span class="text-slate-500 font-medium">Published ${escapeHtml(blog.published_at)}</span>
        </div>
        <h1 class="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight mb-5">${escapeHtml(blog.title)}</h1>
        <p class="text-lg text-slate-600 leading-relaxed mb-8">${escapeHtml(blog.excerpt)}</p>
        <div class="rounded-2xl overflow-hidden shadow-lg border border-slate-200 mb-10 bg-slate-900">
          <img src="${escapeHtml(blog.cover_image)}" alt="${escapeHtml(blog.title)}" class="w-full h-auto" />
        </div>
        <div class="blog-prose text-slate-700 leading-relaxed space-y-5">${blog.content}</div>
        <div class="flex flex-wrap gap-2 mt-10 pt-6 border-t border-slate-200">${tagBadges}</div>
        <div class="mt-10 p-6 rounded-2xl bg-indigo-50/70 border border-indigo-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div class="font-bold text-slate-900">Written by Riddhi Barole</div>
            <p class="text-sm text-slate-600">Aspiring Data Analyst • B.E. Student at SBJITMR, Nagpur</p>
          </div>
          <a href="/#contact" class="px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors shrink-0">Connect With Me</a>
        </div>
        <div class="mt-14">
          <h2 class="text-xl font-bold text-slate-900 mb-5">More from the Blog</h2>
          <div class="grid sm:grid-cols-3 gap-4">${relatedHtml}</div>
        </div>
      </article>
    `
  });
  res.send(html);
});

// ==================== LEGAL & GDPR COMPLIANCE PAGES ====================

const LEGAL_PAGES = {
  terms: {
    title: 'Terms & Conditions | Riddhi Barole',
    heading: 'Terms & Conditions',
    desc: 'Terms and conditions governing the use of Riddhi Barole’s personal data analyst portfolio website.',
    content: `
      <p>Last updated: December 2026. Welcome to the personal portfolio website of <strong>Riddhi Barole</strong>. By accessing or using this website, you agree to comply with these Terms &amp; Conditions.</p>
      <h2>1. Portfolio Content &amp; Intellectual Property</h2>
      <p>All original articles, project write-ups, logos, dashboard visuals, and website code presented on this site belong to Riddhi Barole unless otherwise credited to public datasets or open-source libraries.</p>
      <h2>2. Educational &amp; Sample Data Disclaimer</h2>
      <p>Case studies and downloadable CSV/Excel sample workbooks are provided for portfolio demonstration and educational purposes only. Simulated or publicly sourced figures should not be relied upon as financial, legal, or commercial advice.</p>
      <h2>3. External Links</h2>
      <p>This website links to third-party platforms such as GitHub, LinkedIn, Kaggle, and YouTube. We are not responsible for the content or privacy practices of external websites.</p>
      <h2>4. Contact &amp; Updates</h2>
      <p>We may update these terms occasionally to reflect site improvements. For questions, contact <a href="mailto:riddhi.barole@example.com">riddhi.barole@example.com</a>.</p>
    `
  },
  'privacy-policy': {
    title: 'Privacy Policy | Riddhi Barole',
    heading: 'Privacy Policy',
    desc: 'Privacy Policy explaining how contact form submissions and cookie preferences are handled on Riddhi Barole’s portfolio.',
    content: `
      <p>Last updated: December 2026. Your privacy matters. This policy explains what limited data this website collects and how it is protected.</p>
      <h2>1. Information We Collect</h2>
      <ul>
        <li><strong>Contact Form Submissions:</strong> When you send a message via the contact form, we store your name, email address, subject, and message in our SQLite database solely to respond to your inquiry.</li>
        <li><strong>Cookie Preferences:</strong> When you accept or customize cookies, we record your preference locally in your browser and optionally log an anonymous timestamped consent entry.</li>
      </ul>
      <h2>2. How We Use Information</h2>
      <p>Information submitted through the contact form is used exclusively to reply to recruiters, collaborators, or visitors. We never sell, rent, or trade your personal data with third parties.</p>
      <h2>3. Data Security &amp; Retention</h2>
      <p>We use industry-standard HTTP security headers (Helmet), input validation, and minimal data retention. Messages are kept only as long as necessary to address your inquiry.</p>
      <h2>4. Your Rights</h2>
      <p>You may request access to, correction of, or deletion of your submitted contact message at any time by emailing <a href="mailto:riddhi.barole@example.com">riddhi.barole@example.com</a>.</p>
    `
  },
  'cookie-policy': {
    title: 'Cookie Policy | Riddhi Barole',
    heading: 'Cookie Policy',
    desc: 'Cookie Policy detailing essential and optional cookies used on Riddhi Barole’s personal portfolio website.',
    content: `
      <p>Last updated: December 2026. This website uses minimal, privacy-respecting cookies and browser local storage to deliver a smooth experience.</p>
      <h2>1. Essential Storage (Always Active)</h2>
      <p>Used to remember your cookie consent choice and display preference (light/dark mode). These do not track you across other websites.</p>
      <h2>2. Optional Analytics Cookies</h2>
      <p>If enabled through the Cookie Consent Banner, anonymous usage statistics may be used in aggregate to understand which blog posts and projects visitors find most helpful.</p>
      <h2>3. Managing Your Preferences</h2>
      <p>You can clear cookies or local storage from your browser settings at any time, or revisit our banner preference by resetting site data for this domain.</p>
    `
  },
  gdpr: {
    title: 'GDPR Compliance | Riddhi Barole',
    heading: 'GDPR Compliance Notice',
    desc: 'How Riddhi Barole’s portfolio website adheres to GDPR data minimization, consent, and transparency principles.',
    content: `
      <p>Last updated: December 2026. We follow the core principles of the General Data Protection Regulation (GDPR) for all visitors, including users in the European Economic Area (EEA) and the United Kingdom.</p>
      <h2>1. Lawful Basis for Processing</h2>
      <p>We process personal data submitted through our contact form based on your explicit action and consent (Article 6(1)(a) GDPR) or legitimate interest in responding to recruitment inquiries.</p>
      <h2>2. Data Minimization &amp; Transparency</h2>
      <p>We only ask for what is necessary to reply to you: your name, email address, and message. No hidden trackers or third-party advertising pixels are loaded without consent.</p>
      <h2>3. Your GDPR Rights</h2>
      <ul>
        <li>Right to be informed and right of access</li>
        <li>Right to rectification and erasure ("right to be forgotten")</li>
        <li>Right to restrict or object to processing</li>
        <li>Right to withdraw cookie consent at any time</li>
      </ul>
      <p>To exercise any of these rights, please email <a href="mailto:riddhi.barole@example.com">riddhi.barole@example.com</a>. We respond within 7 business days.</p>
    `
  }
};

Object.entries(LEGAL_PAGES).forEach(([routeKey, page]) => {
  app.get(`/${routeKey}`, (req, res) => {
    const siteUrl = getSiteUrl(req);
    res.send(renderPageShell({
      title: page.title,
      description: page.desc,
      keywords: `Riddhi Barole, ${page.heading}, data analyst portfolio legal`,
      canonicalUrl: `${siteUrl}/${routeKey}`,
      bodyHtml: `
        <section class="max-w-3xl mx-auto px-5 pt-14 pb-10">
          <a href="/" class="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 mb-6 hover:underline">← Back to Portfolio</a>
          <h1 class="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 mb-8">${escapeHtml(page.heading)}</h1>
          <div class="bg-white rounded-2xl border border-slate-200 p-8 md:p-10 shadow-sm blog-prose text-slate-700 leading-relaxed space-y-5">
            ${page.content}
          </div>
        </section>
      `
    }));
  });
});

// Fallback 404 for unknown routes
app.use((req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'API endpoint not found' });
  }
  res.status(404).sendFile(path.join(__dirname, 'public', 'index.html'));
});

initDB()
  .then(() => {
    app.listen(PORT, HOST, () => {
      console.log(`Riddhi Barole Portfolio server running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize SQLite database:', err);
    process.exit(1);
  });
