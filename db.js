const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'portfolio.sqlite');

let db = null;

const SEED_PROJECTS = [
  {
    slug: 'telecom-customer-churn-analysis',
    title: 'Telecom Customer Churn Analysis',
    category: 'Python & Excel',
    short_desc: 'Diagnosed a 26.5% churn rate across 7,043 telecom subscribers and uncovered actionable retention levers worth ~$420K/yr in recurring revenue.',
    business_problem: 'Customer churn rates in a subscription telecom dataset were rising sharply among month-to-month fiber-optic customers. Leadership needed to understand why customers were leaving and which segments should be targeted first with retention offers.',
    tools_used: '["Excel (Pivot Tables, XLOOKUP, Dashboard)","Python (Pandas, NumPy, Seaborn)","SQL (CTEs, Cohort Queries)"]',
    process_steps: '["Audited 7,043 subscriber records for missing TotalCharges, duplicate IDs, and inconsistent tenure bins using Python Pandas.","Converted categorical billing and contract fields into clean analysis flags and validated revenue totals with Excel XLOOKUP & Pivot Tables.","Segmented churn across contract type, tenure cohort, payment method, and tech-support adoption using Seaborn heatmaps and SQL aggregations.","Built an executive Excel KPI dashboard with slicers for region, contract type, and senior-citizen status."]',
    key_insights: '["Month-to-month subscribers churned at 42.7% vs. only 2.8% for two-year contracts.","Customers without Online Security or Tech Support were 2.4x more likely to cancel within the first 6 months.","Electronic-check payers accounted for 45% of all churned accounts, signaling payment friction.","Migrating top 15% high-risk fiber customers to annual plans with bundled support projects a ~19% churn reduction."]',
    metrics: '{"Rows Analyzed":"7,043","Churn Rate":"26.5%","Retention Lift":"+19%","Revenue Protected":"$420K"}',
    chart_type: 'bar',
    chart_data: '{"label":"Churn Rate by Contract Type (%)","labels":["Month-to-Month","One-Year","Two-Year","Bundled Support","No Support"],"values":[42.7,11.3,2.8,15.2,39.4]}',
    github_url: 'https://github.com/riddhibarole/telecom-churn-analysis',
    workbook_url: '/downloads/telecom-churn-dataset.csv',
    workbook_label: 'Download Excel/CSV Workbook',
    visual_image: '/images/project-churn.svg',
    featured: 1,
    sort_order: 1
  },
  {
    slug: 'superstore-sales-profitability-dashboard',
    title: 'Retail Superstore Sales & Profitability Dashboard',
    category: 'Excel & SQL',
    short_desc: 'Built an interactive executive dashboard analyzing $2.3M in retail sales across 9,994 orders to eliminate discount leakage and boost net margins.',
    business_problem: 'Revenue was growing steadily across four US regions, yet net profitability stalled in the Central region and Furniture category. Management asked where aggressive discounting was eroding margins.',
    tools_used: '["Advanced Excel (Pivot Tables, Slicers, Power Query)","SQL (Window Functions, Joins)","Data Storytelling"]',
    process_steps: '["Cleaned 9,994 order rows in Power Query, standardizing ship dates, postal codes, and product hierarchies.","Engineered derived metrics including Profit Margin %, Discount Tier, Order Lead Time, and YoY Growth using Excel formulas and SQL.","Cross-checked sub-category profitability with dynamic Pivot Tables and highlighted negative-margin SKUs using conditional formatting.","Designed a one-page management dashboard tracking Sales, Profit, Margin %, and Regional Contribution."]',
    key_insights: '["Orders discounted above 20% generated 68% of all negative-profit transactions, especially in Tables and Bookcases.","Technology led profit margin at 17.4%, while Furniture lagged at just 2.5%.","West region outperformed Central by $54K in profit on nearly comparable order volume.","Capping unapproved discounts at 15% could recover an estimated $68K in annual profit."]',
    metrics: '{"Orders Analyzed":"9,994","Total Revenue":"$2.3M","Avg Margin":"12.5%","Recoverable Profit":"$68K"}',
    chart_type: 'line',
    chart_data: '{"label":"Quarterly Profit Margin Trend (%)","labels":["Q1","Q2","Q3","Q4","Q1+","Q2+"],"values":[9.4,11.1,10.8,14.2,13.6,15.8]}',
    github_url: 'https://github.com/riddhibarole/superstore-sales-dashboard',
    workbook_url: '/downloads/superstore-sales-summary.csv',
    workbook_label: 'Download Excel/CSV Workbook',
    visual_image: '/images/project-sales.svg',
    featured: 1,
    sort_order: 2
  },
  {
    slug: 'upi-digital-payments-trend-analysis',
    title: 'India UPI & Digital Payments Trend Analysis',
    category: 'Python & Visualization',
    short_desc: 'Explored 36 months of simulated Indian digital payment transactions to map festival spikes, city-tier adoption, and category growth patterns.',
    business_problem: 'A fintech team wanted to understand how digital payment volume shifts across Tier-1 vs. Tier-2/3 cities and seasonal festivals so they could optimize server capacity and cashback campaigns.',
    tools_used: '["Python (Pandas, NumPy, Matplotlib)","Excel (XLOOKUP, Forecasting)","Statistical Analysis"]',
    process_steps: '["Merged monthly transaction logs with city-tier lookup tables using Pandas merge and verified totals against summary sheets.","Removed duplicate failed-retry entries and flagged peak festival weeks (Diwali, New Year, sale events).","Created Matplotlib & Seaborn visual stories comparing average ticket size, volume share, and category velocity.","Built a simple moving-average forecast in Excel to estimate next-quarter payment load."]',
    key_insights: '["Tier-2 and Tier-3 cities grew 38% YoY in transaction count, driven by small-ticket QR merchant payments.","Average P2M ticket size stabilized around ₹410 while P2P transfers averaged ₹2,150.","Festival months triggered a 1.48x surge in transaction volume, peaking between 7 PM and 10 PM.","Targeted cashback on recurring utility bills showed the highest 90-day repeat usage rate."]',
    metrics: '{"Months Tracked":"36","Cities Covered":"42","Tier-2/3 Growth":"+38%","Peak Surge":"1.48x"}',
    chart_type: 'doughnut',
    chart_data: '{"label":"Transaction Share by Category (%)","labels":["Merchant QR","P2P Transfers","Bills & Recharge","E-Commerce","Travel"],"values":[39,27,16,12,6]}',
    github_url: 'https://github.com/riddhibarole/upi-payments-analysis',
    workbook_url: '/downloads/upi-payments-trends.csv',
    workbook_label: 'Download Excel/CSV Workbook',
    visual_image: '/images/project-upi.svg',
    featured: 1,
    sort_order: 3
  },
  {
    slug: 'employee-attrition-hr-analytics',
    title: 'HR Employee Attrition & Engagement Analytics',
    category: 'SQL, Python & Excel',
    short_desc: 'Identified top drivers of employee turnover across 1,470 records, giving HR teams an early-warning scorecard for high-risk departments.',
    business_problem: 'Replacing mid-level talent was costing the organization months of onboarding and productivity. HR wanted data-backed clarity on whether compensation, overtime, or manager tenure drove exits most strongly.',
    tools_used: '["SQL (Aggregations, CASE WHEN)","Python (Pandas, Matplotlib)","Excel (KPI Scorecard, Pivot Charts)"]',
    process_steps: '["Standardized salary bands, tenure brackets, and survey scores in SQL and exported clean views for Python analysis.","Tested attrition correlation across overtime status, distance from home, job satisfaction, and years since last promotion.","Summarized findings into an executive HR scorecard with clear traffic-light indicators for department heads."]',
    key_insights: '["Employees working regular overtime exited at 30.5% vs. 10.4% for non-overtime peers.","Early-career staff (0–2 years tenure) represented 41% of total voluntary departures.","Combining overtime with low job satisfaction elevated attrition risk above 48%.","Structured quarterly check-ins and workload balancing outperformed flat bonus adjustments."]',
    metrics: '{"Employee Records":"1,470","Overtime Attrition":"30.5%","Risk Drivers":"5","Accuracy Focus":"High"}',
    chart_type: 'bar',
    chart_data: '{"label":"Attrition Rate by Department & Overtime (%)","labels":["Sales (OT)","Lab Tech (OT)","R&D (No OT)","HR (Avg)","Finance (Avg)"],"values":[34.2,29.8,9.6,15.4,11.2]}',
    github_url: 'https://github.com/riddhibarole/hr-attrition-analytics',
    workbook_url: '/downloads/hr-attrition-summary.csv',
    workbook_label: 'Download Excel/CSV Workbook',
    visual_image: '/images/project-hr.svg',
    featured: 1,
    sort_order: 4
  }
];

const SEED_BLOGS = [
  {
    slug: 'how-to-build-an-entry-level-data-analyst-portfolio-2026',
    title: 'How to Build an Entry-Level Data Analyst Portfolio That Recruiters Actually Read',
    meta_title: 'How to Build a Data Analyst Portfolio (2026 Guide) | Riddhi Barole',
    meta_description: 'Step-by-step guide for engineering students and aspiring data analysts to build a standout portfolio using Excel, SQL, Python, and real business storytelling.',
    meta_keywords: 'data analyst portfolio, entry level data analyst projects, aspiring data analyst guide, Riddhi Barole blog, Excel Python SQL portfolio',
    category: 'Career Guide',
    read_time: '6 min read',
    published_at: '2026-11-18',
    author: 'Riddhi Barole',
    excerpt: 'Recruiters spend less than 30 seconds scanning a junior portfolio. Here is the exact case-study structure—Business Problem, Cleaning Process, Visuals, and Impact—that gets interviews.',
    tags: '["Portfolio","Career","Data Analytics","Freshers"]',
    cover_image: '/images/blog-portfolio.svg',
    content: `
      <p>When I started learning data analytics as an engineering student at SBJITMR Nagpur, my first mistake was dumping raw Jupyter notebooks onto GitHub with zero business context. Recruiters and hiring managers rarely have time to read 300 lines of boilerplate code—they want to know whether you can <strong>frame a business question, clean messy data, and communicate an insight clearly</strong>.</p>
      <h2>1. Lead with the Business Problem, Not the Tool</h2>
      <p>Instead of titling a project <em>"Pandas EDA on Telecom Dataset"</em>, frame it as a decision problem: <em>"Why are month-to-month telecom subscribers churning 15x faster than two-year customers?"</em> That immediately signals commercial thinking.</p>
      <h2>2. Show Your Data Cleaning Process</h2>
      <p>Real-world company data is messy. Highlight at least 2–3 concrete cleaning steps you took—handling blank numeric strings, deduplicating order IDs, standardizing dates, or validating totals with Excel <code>XLOOKUP</code> and Pivot Tables.</p>
      <h2>3. Use a Balanced Tool Stack</h2>
      <ul>
        <li><strong>Advanced Excel:</strong> Pivot Tables, Power Query, XLOOKUP, and clean executive dashboards prove you can deliver value on Day 1.</li>
        <li><strong>SQL:</strong> Joins, <code>GROUP BY</code>, <code>CASE WHEN</code>, CTEs, and window functions show you can pull data directly from production warehouses.</li>
        <li><strong>Python:</strong> Pandas, NumPy, Matplotlib, and Seaborn demonstrate scalable analysis and statistical thinking.</li>
      </ul>
      <h2>4. Quantify the Business Recommendation</h2>
      <p>Every strong case study ends with an actionable takeaway: <em>"Capping unapproved discounts above 20% could recover ~$68K in annual margin."</em> Even on public datasets, quantifying the <strong>"so what?"</strong> separates top candidates from the crowd.</p>
      <h2>5. Prove Your Communication Skills</h2>
      <p>Add a 2-minute video walkthrough explaining your dashboard in plain English. Technical skill gets you shortlisted; clear data storytelling gets you hired.</p>
    `
  },
  {
    slug: 'excel-pivot-tables-xlookup-dashboard-best-practices',
    title: 'Excel for Data Analysts: Pivot Tables, XLOOKUP, and Dashboard Best Practices',
    meta_title: 'Excel for Data Analysts: Pivot Tables & XLOOKUP Guide | Riddhi Barole',
    meta_description: 'Master the essential Excel skills corporate recruiters test: Pivot Tables, XLOOKUP, conditional formatting, and clean executive KPI dashboard design.',
    meta_keywords: 'Excel for data analyst, XLOOKUP vs VLOOKUP, Pivot Tables tutorial, Excel dashboard best practices, advanced Excel skills',
    category: 'Excel',
    read_time: '7 min read',
    published_at: '2026-11-26',
    author: 'Riddhi Barole',
    excerpt: 'Excel remains the backbone of business decision-making. Learn how to combine XLOOKUP, dynamic Pivot Tables, and clean visual hierarchy to build boardroom-ready dashboards.',
    tags: '["Excel","Dashboards","XLOOKUP","Pivot Tables"]',
    cover_image: '/images/blog-excel.svg',
    content: `
      <p>Despite the rise of cloud warehouses and Python notebooks, <strong>Microsoft Excel is still the #1 day-to-day tool</strong> in finance, operations, retail, and consulting teams. Knowing how to transform a flat CSV export into a clean, interactive dashboard is a superpower for any aspiring analyst.</p>
      <h2>Why XLOOKUP Replaced VLOOKUP</h2>
      <p><code>XLOOKUP</code> fixes nearly every classic VLOOKUP headache: it searches left or right, defaults to an exact match, includes built-in error handling (<code>if_not_found</code>), and doesn't break when columns are inserted or reordered.</p>
      <pre><code>=XLOOKUP(A2, LookupTable[CustomerID], LookupTable[Segment], "Unmapped")</code></pre>
      <h2>Build a 3-Layer Workbook Architecture</h2>
      <ol>
        <li><strong>Raw Data Sheet:</strong> Never edit raw exports directly. Format them as an Excel Table (<code>Ctrl + T</code>) so formulas and Pivot Tables auto-expand.</li>
        <li><strong>Calculation / Staging Sheet:</strong> Keep Pivot Tables, helper columns, and lookup tables neatly organized and labeled.</li>
        <li><strong>Executive Dashboard Sheet:</strong> Place 3–4 KPI cards at the top, followed by 2–3 high-signal charts and clickable slicers.</li>
      </ol>
      <h2>Visual Design Rules That Instant-Upgrade Your Sheet</h2>
      <ul>
        <li>Remove heavy gridlines and loud rainbow palettes—use one primary brand color and neutral grays.</li>
        <li>Put the takeaway in the chart title (e.g., <em>"Furniture Discounts Above 20% Drive Profit Loss"</em>).</li>
        <li>Sort bar charts descending so the eye immediately finds the top and bottom performers.</li>
      </ul>
      <p>Practice these habits on your next project and recruiters will immediately notice the polish.</p>
    `
  },
  {
    slug: 'sql-queries-every-aspiring-data-analyst-must-know',
    title: '10 Essential SQL Patterns Every Aspiring Data Analyst Must Master',
    meta_title: '10 Essential SQL Queries for Data Analysts | Riddhi Barole',
    meta_description: 'A practical breakdown of SQL joins, CTEs, CASE WHEN, GROUP BY, and window functions commonly asked in data analyst interviews.',
    meta_keywords: 'SQL for data analysts, SQL interview questions, CTE SQL tutorial, window functions SQL, data analytics SQL guide',
    category: 'SQL',
    read_time: '8 min read',
    published_at: '2026-12-04',
    author: 'Riddhi Barole',
    excerpt: 'Almost every large company tests SQL first. Here are the exact query patterns—CTEs, window functions, and conditional aggregation—that cover 90% of analytics work.',
    tags: '["SQL","Interviews","Database","Analytics"]',
    cover_image: '/images/blog-sql.svg',
    content: `
      <p>If Excel is where business stakeholders view answers, <strong>SQL is where analysts find them</strong>. In nearly every technical interview for data analyst roles, you will be asked to write readable, accurate SQL against relational tables.</p>
      <h2>1. Conditional Aggregation with CASE WHEN</h2>
      <p>Instead of running three separate queries to compute churn by segment, compute it in a single clean scan:</p>
      <pre><code>SELECT
  contract_type,
  COUNT(*) AS total_customers,
  ROUND(100.0 * SUM(CASE WHEN churn = 'Yes' THEN 1 ELSE 0 END) / COUNT(*), 2) AS churn_rate_pct
FROM customers
GROUP BY contract_type
ORDER BY churn_rate_pct DESC;</code></pre>
      <h2>2. Common Table Expressions (CTEs) for Readability</h2>
      <p>Break multi-step transformations into named <code>WITH</code> blocks. CTEs make complex queries far easier to debug, review, and explain aloud during an interview.</p>
      <h2>3. Window Functions: ROW_NUMBER, RANK, and LAG</h2>
      <p>Window functions let you calculate month-over-month growth, running totals, and top-N-per-category without collapsing rows:</p>
      <pre><code>SELECT
  month,
  revenue,
  LAG(revenue) OVER (ORDER BY month) AS prev_month_revenue
FROM monthly_sales;</code></pre>
      <h2>4. Watch Out for JOIN Fan-Out</h2>
      <p>Before trusting any aggregated join, check row counts before and after joining. Accidental many-to-many joins silently inflate revenue and conversion metrics.</p>
      <p>Mastering these four core habits will make you confident in both live coding rounds and real-world analytics projects.</p>
    `
  },
  {
    slug: 'python-pandas-data-cleaning-checklist-beginners',
    title: 'The Complete Python & Pandas Data Cleaning Checklist for Beginners',
    meta_title: 'Python & Pandas Data Cleaning Checklist | Riddhi Barole',
    meta_description: 'Clean messy CSV datasets faster with this practical Pandas workflow covering missing values, duplicates, data types, outliers, and sanity checks.',
    meta_keywords: 'Python data cleaning, Pandas tutorial beginners, NumPy data analysis, EDA checklist, Matplotlib Seaborn visualization',
    category: 'Python',
    read_time: '7 min read',
    published_at: '2026-12-12',
    author: 'Riddhi Barole',
    excerpt: 'Analysts spend up to 70% of project time preparing data. Follow this repeatable 6-step Pandas checklist to go from raw CSV to trustworthy insights without bugs.',
    tags: '["Python","Pandas","Data Cleaning","EDA"]',
    cover_image: '/images/blog-python.svg',
    content: `
      <p>Garbage in, garbage out. A gorgeous Seaborn chart built on uncleaned data can lead a business team to the exact wrong decision. Here is the exact 6-step checklist I run on every Python analytics project using <strong>Pandas and NumPy</strong>.</p>
      <h2>Step 1: Inspect Shape, Types, and Sample Rows</h2>
      <p>Always start with <code>df.shape</code>, <code>df.info()</code>, <code>df.head()</code>, and <code>df.describe(include='all')</code>. Pay special attention to numeric columns mistakenly stored as <code>object</code> strings (like <code>TotalCharges</code> in telecom datasets).</p>
      <h2>Step 2: Standardize Column Names</h2>
      <p>Convert headers to clean <code>snake_case</code> so you never fight stray spaces or inconsistent capitalization.</p>
      <h2>Step 3: Audit Missing Values & Duplicates</h2>
      <p>Don't blindly call <code>df.dropna()</code>. Ask <em>why</em> a value is missing: is a blank discount column actually zero, or a broken tracking event?</p>
      <h2>Step 4: Parse Dates Properly</h2>
      <p>Use <code>pd.to_datetime(df['order_date'], errors='coerce')</code> and verify that no valid records quietly turned into <code>NaT</code>.</p>
      <h2>Step 5: Check Outliers and Business Rules</h2>
      <p>Check for negative prices, impossible ages, or order ship dates earlier than order dates. Domain rules catch errors summary statistics miss.</p>
      <h2>Step 6: Export a Verified Clean Snapshot</h2>
      <p>Save your cleaned dataset separately (e.g., <code>data_clean.csv</code>) so your Excel dashboards, SQL loads, and Matplotlib charts all reference one single source of truth.</p>
    `
  },
  {
    slug: 'from-c-programming-engineering-to-data-analytics',
    title: 'From C Programming & Engineering Logic to Data Analytics & Business Strategy',
    meta_title: 'Engineering to Data Analytics Journey | Riddhi Barole SBJITMR',
    meta_description: 'How studying Bachelor of Engineering and C programming at SBJITMR Nagpur built the logical foundation for a career in data analytics and storytelling.',
    meta_keywords: 'engineering student to data analyst, SBJITMR Nagpur, C programming to Python, Riddhi Barole story, data storytelling',
    category: 'Storytelling',
    read_time: '5 min read',
    published_at: '2026-12-20',
    author: 'Riddhi Barole',
    excerpt: 'Engineering teaches you to decompose complex systems into measurable parts. Here is how my coursework in C programming and problem-solving sparked a passion for data strategy.',
    tags: '["Engineering","SBJITMR","Storytelling","Career"]',
    cover_image: '/images/blog-story.svg',
    content: `
      <p>People often ask how a Bachelor of Engineering student at <strong>S.B. Jain Institute of Technology, Management and Research (SBJITMR), Nagpur</strong> gets drawn to business analytics, dashboards, and executive storytelling. For me, the bridge was surprisingly natural: <strong>logical decomposition</strong>.</p>
      <h2>What C Programming Taught Me About Data</h2>
      <p>Writing C programs forces you to respect structure, memory, edge cases, and precision. You learn quickly that one unvalidated input or off-by-one loop breaks the entire output. Those exact habits translate directly into auditing SQL joins, verifying Excel formulas, and checking Pandas data types.</p>
      <h2>Falling in Love with the "Why" Behind the Numbers</h2>
      <p>As I explored Python, Excel dashboards, and case studies, I realized what energized me most wasn't just getting the right number—it was answering <em>"What should the team do next?"</em> Presenting insights at college technical fests and hackathons showed me how a single clear chart can align a room faster than ten pages of text.</p>
      <h2>My Goal Ahead</h2>
      <p>I am actively sharpening my skills across Advanced Excel, SQL, Python, and Data Storytelling so I can step into an analyst role where engineering rigor meets real business impact.</p>
    `
  }
];

async function initDB() {
  if (db) return db;

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      short_desc TEXT NOT NULL,
      business_problem TEXT NOT NULL,
      tools_used TEXT NOT NULL,
      process_steps TEXT NOT NULL,
      key_insights TEXT NOT NULL,
      metrics TEXT NOT NULL,
      chart_type TEXT NOT NULL,
      chart_data TEXT NOT NULL,
      github_url TEXT,
      workbook_url TEXT,
      workbook_label TEXT,
      visual_image TEXT,
      featured INTEGER DEFAULT 1,
      sort_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS blogs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      meta_title TEXT NOT NULL,
      meta_description TEXT NOT NULL,
      meta_keywords TEXT NOT NULL,
      category TEXT NOT NULL,
      read_time TEXT NOT NULL,
      published_at TEXT NOT NULL,
      author TEXT NOT NULL,
      excerpt TEXT NOT NULL,
      tags TEXT NOT NULL,
      cover_image TEXT,
      content TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT,
      message TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS cookie_consents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      consent_status TEXT NOT NULL,
      analytics_allowed INTEGER DEFAULT 0,
      marketing_allowed INTEGER DEFAULT 0,
      user_agent TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Seed or upsert projects
  const insertProject = db.prepare(`
    INSERT OR REPLACE INTO projects (
      slug, title, category, short_desc, business_problem, tools_used,
      process_steps, key_insights, metrics, chart_type, chart_data,
      github_url, workbook_url, workbook_label, visual_image, featured, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const p of SEED_PROJECTS) {
    insertProject.run([
      p.slug, p.title, p.category, p.short_desc, p.business_problem, p.tools_used,
      p.process_steps, p.key_insights, p.metrics, p.chart_type, p.chart_data,
      p.github_url, p.workbook_url, p.workbook_label, p.visual_image, p.featured, p.sort_order
    ]);
  }
  insertProject.free();

  // Seed or upsert blogs
  const insertBlog = db.prepare(`
    INSERT OR REPLACE INTO blogs (
      slug, title, meta_title, meta_description, meta_keywords, category,
      read_time, published_at, author, excerpt, tags, cover_image, content
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const b of SEED_BLOGS) {
    insertBlog.run([
      b.slug, b.title, b.meta_title, b.meta_description, b.meta_keywords, b.category,
      b.read_time, b.published_at, b.author, b.excerpt, b.tags, b.cover_image, b.content
    ]);
  }
  insertBlog.free();

  saveDB();
  return db;
}

function saveDB() {
  if (!db) return;
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

function queryAll(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

function queryOne(sql, params = []) {
  const rows = queryAll(sql, params);
  return rows[0] || null;
}

function execute(sql, params = []) {
  db.run(sql, params);
  saveDB();
}

module.exports = {
  initDB,
  queryAll,
  queryOne,
  execute,
  saveDB
};
