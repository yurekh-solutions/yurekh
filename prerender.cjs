/**
 * Static prerenderer for yurekh.com (SEO)
 * -------------------------------------------------
 * After `vite build`, copies dist/index.html into dist/<route>/index.html for
 * every route, injecting that page's real <title>, meta description, canonical,
 * Open Graph / Twitter tags and JSON-LD — so crawlers get correct HTML on the
 * first byte instead of waiting for React to render.
 *
 * Vercel serves these files directly (filesystem beats the SPA rewrite), then
 * React hydrates and SEOHead keeps the tags in sync client-side.
 *
 * Run:  node prerender.cjs   (wired into `npm run build`)
 */
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");

const DOMAIN = "https://yurekh.com";
const DIST = path.join(__dirname, "dist");

const read = (p) => fs.readFileSync(path.join(__dirname, p), "utf8");
const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* Same brand rule as SEOHead.tsx — append once, never duplicate */
const brand = (t) => (t.includes("Yurekh Solutions") ? t : `${t} | Yurekh Solutions`);

/* ---------- collect routes ---------- */

/* Static pages — titles/descriptions mirror each page's <SEOHead /> props */
const staticRoutes = {
  "/about": {
    title: "About Us | Senior-Led Business Building Studio",
    description:
      "Yurekh Solutions is a senior-led, full-system business building studio delivering AI-powered software, digital branding, and go-to-market strategy as one integrated system. 50,000+ projects delivered, 70% average cost reduction, serving clients across India, UAE, USA, UK, Singapore & Australia.",
    keywords:
      "yurekh solutions about, yurekh about us, senior-led business building studio, ai software company, digital branding agency, go-to-market strategy, global technology partner, business building company mumbai",
  },
  "/services": {
    title: "Our Services | Digital Solutions & Business Building | Yurekh Solutions",
    description:
      "Comprehensive digital services: AI & Machine Learning, Web & App Development, Cloud Solutions, Cybersecurity, Digital Marketing, Branding, SEO, and DevOps. Premium solutions tailored for global businesses.",
    keywords:
      "yurekh services, yurekh solutions services, yurekh digital services, yurekh web development, yurekh mobile app development, yurekh ai development, yurekh cloud solutions, yurekh cybersecurity, yurekh digital marketing, yurekh branding, yurekh seo services, yurekh devops, ui ux design company",
  },
  "/industries": {
    title: "Industries We Serve | Technology, Healthcare, FinTech & More | Yurekh Solutions",
    description:
      "Yurekh Solutions serves 10+ industries including Technology & SaaS, E-Commerce, Healthcare, FinTech, Real Estate, Education, Manufacturing, Hospitality, and Media. Expert solutions tailored to each sector.",
    keywords:
      "yurekh industries, yurekh solutions industries, yurekh technology and saas, yurekh healthcare solutions, yurekh fintech development, yurekh ecommerce solutions, yurekh real estate solutions, yurekh manufacturing erp, yurekh hospitality solutions",
  },
  "/launch-in-india": {
    title: "Build Your Business in India | Market Entry Partner | Yurekh Solutions",
    description:
      "Yurekh Solutions helps international businesses enter and build in India. From company registration and legal compliance to market research, local partnerships, and go-to-market execution — one partner for complete market entry.",
    keywords:
      "yurekh launch in india, yurekh india market entry, yurekh solutions india, company registration india, setting up business in india, india market entry consultant, foreign company registration india, gst registration india, india compliance services",
  },
  "/business-consulting": {
    title: "Global Business Consulting | Start, Scale & Dominate | Yurekh Solutions",
    description:
      "End-to-end business building partner for founders and enterprises. Company formation, legal compliance, brand identity, technology infrastructure, and go-to-market strategy. Serving clients across India, UAE, USA, UK, Singapore & Australia.",
    keywords:
      "yurekh business consulting, yurekh consulting, yurekh solutions consulting, business consulting company mumbai, company formation services, startup consulting, business strategy consulting, go-to-market strategy",
  },
  "/case-study": {
    title: "Case Studies | Real Results & Success Stories | Yurekh Solutions",
    description:
      "Explore how Yurekh Solutions has helped businesses across industries achieve remarkable results. Real case studies showcasing digital transformation, brand building, and technology implementation.",
    keywords:
      "yurekh case studies, yurekh solutions results, yurekh portfolio, digital transformation case study, brand building case study, technology implementation case study",
  },
  "/impact": {
    title: "Our Impact | What We Build | Yurekh Solutions",
    description:
      "We build companies, technology, brands, and markets. End-to-end business building across India, UAE, USA, UK, Singapore & Australia. Strategy, legal, tech, branding & go-to-market.",
    keywords:
      "yurekh impact, yurekh solutions projects, business building projects, technology implementation, brand building work, go-to-market execution",
  },
  "/blogs": {
    title: "Blog | Insights on Business, Technology & Digital Growth | Yurekh Solutions",
    description:
      "Expert insights on business building, technology, AI, digital marketing, branding, and global expansion. Stay ahead with Yurekh Solutions' latest thought leadership and industry trends.",
    keywords:
      "yurekh blog, yurekh solutions insights, business building blog, ai and technology insights, digital marketing tips, branding insights, global expansion insights",
  },
  "/faq": {
    title: "Frequently Asked Questions | Yurekh Solutions",
    description:
      "Find answers to common questions about Yurekh Solutions — costs, timelines, ROI, services, SEO, global expansion, and how to start. Get expert answers to business building, company formation, and scaling questions.",
    keywords:
      "yurekh faq, yurekh solutions faq, business consulting faq, company formation faq, website development faq, yurekh pricing, yurekh contact details",
  },
  "/careers": {
    title: "Careers | Join Our Global Team",
    description:
      "Build your career with Yurekh Solutions. Explore open roles in technology, design, marketing, and business consulting. Remote-friendly culture, competitive benefits, and global growth opportunities.",
    keywords:
      "yurekh careers, yurekh solutions jobs, yurekh hiring, technology jobs, design jobs, marketing jobs, business consulting careers, remote jobs",
  },
  "/bookingform": {
    title: "Book a Consultation | Schedule Your Strategy Session | Yurekh Solutions",
    description:
      "Schedule a consultation with Yurekh Solutions. Discuss your business vision, get expert advice on strategy, technology, branding, and go-to-market. Call +91 91362 42706.",
    keywords:
      "yurekh consultation, book consultation yurekh, yurekh solutions booking, schedule strategy session, business consulting appointment, book a call yurekh",
  },
  "/contact": {
    title: "Contact Yurekh Solutions | Get in Touch for Business Consulting",
    description:
      "Contact Yurekh Solutions for business consulting, AI solutions, branding, and digital transformation. Call +91 91362 42706 or email connect@yurekh.com.",
    keywords:
      "yurekh contact, contact yurekh solutions, yurekh solutions mumbai, connect@yurekh.com, business consulting contact, get a quote yurekh, yurekh office address",
  },
  "/privacy": {
    title: "Privacy Policy",
    description:
      "Read the Yurekh Solutions privacy policy. Learn how we collect, use, and protect your personal information across our website and services.",
    keywords: "yurekh privacy policy, yurekh solutions privacy, data protection yurekh",
  },
  "/terms": {
    title: "Terms & Conditions",
    description:
      "Review the terms and conditions for using Yurekh Solutions services and website, including engagement terms, intellectual property, and liability.",
    keywords: "yurekh terms and conditions, yurekh solutions terms, engagement terms yurekh",
  },
};

/* Brand-first meta keywords — mirrors src/lib/seo.ts (keep both in step) */
const brandKeywordString = (subject, extras = [], noun = "services") => {
  const s = subject.trim().toLowerCase();
  const lead = [`yurekh ${s}`, `yurekh solutions ${s}`, `${s} ${noun}`, `${s} company in india`];
  const seen = new Set();
  const out = [];
  for (const raw of [...lead, ...extras, "yurekh solutions", "yurekh"]) {
    const k = String(raw).trim().toLowerCase();
    if (!k || seen.has(k)) continue;
    seen.add(k);
    out.push(k);
  }
  return out.slice(0, 14).join(", ");
};

/* Detail pages — line-scan the data files (fields appear as name → slug → … → seoTitle → seoDescription → keywords) */
const scanDataFile = (file) => {
  const out = [];
  let cur = null;
  const push = () => {
    if (cur && cur.slug && cur.seoTitle && cur.seoDescription) out.push(cur);
    cur = null;
  };
  for (const line of read(file).split(/\r?\n/)) {
    let m;
    if ((m = line.match(/^ {8}name:\s*"([^"]+)"/))) {
      push();
      cur = { name: m[1] };
    }
    else if (cur && (m = line.match(/^ {8}slug:\s*"([a-z0-9-]+)"/))) cur.slug = m[1];
    else if (cur && (m = line.match(/^ {8}seoTitle:\s*"([^"]+)"/))) cur.seoTitle = m[1];
    else if (cur && (m = line.match(/^ {8}seoDescription:\s*"([^"]+)"/))) cur.seoDescription = m[1];
    else if (cur && (m = line.match(/^ {8}keywords:\s*\[(.*)\]/))) {
      cur.keywords = [...m[1].matchAll(/"([^"]*)"/g)].map((x) => x[1]);
    }
  }
  push();
  return out;
};

/* Blog posts — slug → title → description triplets in BlogSection.tsx */
const scanBlogs = () => {
  const out = [];
  let cur = null;
  for (const line of read(path.join("src", "components", "BlogSection.tsx")).split(/\r?\n/)) {
    let m;
    if ((m = line.match(/^\s*slug:\s*"([a-z0-9-]+)"/))) cur = { slug: m[1] };
    else if (cur && !cur.title && (m = line.match(/^\s*title:\s*"([^"]+)"/))) cur.title = m[1];
    else if (cur && cur.title && (m = line.match(/^\s*description:\s*"([^"]+)"/))) {
      cur.description = m[1];
      out.push(cur);
      cur = null;
    }
  }
  return out;
};

/* FAQ — question → answer pairs in pages/FAQ.tsx (single source of truth) */
const scanFaqs = () => {
  const out = [];
  for (const line of read(path.join("src", "pages", "FAQ.tsx")).split(/\r?\n/)) {
    let m;
    if ((m = line.match(/^\s*question:\s*"([^"]+)"/))) out.push({ question: m[1] });
    else if (out.length && !out[out.length - 1].answer && (m = line.match(/^\s*answer:\s*"([^"]+)"/))) {
      out[out.length - 1].answer = m[1];
    }
  }
  return out.filter((f) => f.answer);
};

const routes = [];

const faqs = scanFaqs();

for (const [route, meta] of Object.entries(staticRoutes)) {
  routes.push({
    route,
    title: brand(meta.title),
    description: meta.description,
    keywords: meta.keywords,
    crumb: meta.title.split("|")[0].trim(),
    /* Full FAQPage schema on /faq only — crawlers get all Q&A on first byte */
    ...(route === "/faq" && faqs.length
      ? {
          schema: {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((f) => ({
              "@type": "Question",
              name: f.question,
              acceptedAnswer: { "@type": "Answer", text: f.answer },
            })),
          },
        }
      : {}),
  });
}

for (const s of scanDataFile(path.join("src", "data", "services.ts"))) {
  routes.push({
    route: `/services/${s.slug}`,
    title: brand(s.seoTitle),
    description: s.seoDescription,
    keywords: brandKeywordString(s.name, s.keywords),
    crumb: s.name,
    parent: { name: "Services", url: `${DOMAIN}/services/` },
    schema: { "@context": "https://schema.org", "@type": "Service", name: s.name, description: s.seoDescription, url: `${DOMAIN}/services/${s.slug}/`, provider: { "@type": "Organization", name: "Yurekh Solutions", url: DOMAIN, telephone: "+91-9136242706" } },
  });
}

for (const i of scanDataFile(path.join("src", "data", "industries.ts"))) {
  routes.push({
    route: `/industries/${i.slug}`,
    title: brand(i.seoTitle),
    description: i.seoDescription,
    keywords: brandKeywordString(i.name, i.keywords, "solutions"),
    crumb: i.name,
    parent: { name: "Industries", url: `${DOMAIN}/industries/` },
    schema: { "@context": "https://schema.org", "@type": "Service", name: `${i.name} Industry Solutions`, description: i.seoDescription, url: `${DOMAIN}/industries/${i.slug}/`, provider: { "@type": "Organization", name: "Yurekh Solutions", url: DOMAIN, telephone: "+91-9136242706" } },
  });
}

for (const b of scanBlogs()) {
  routes.push({
    route: `/blogs/${b.slug}`,
    title: brand(b.title),
    description: b.description,
    keywords: `yurekh blog, yurekh solutions insights, ${b.title.toLowerCase()}`,
    crumb: b.title,
    parent: { name: "Blog", url: `${DOMAIN}/blogs/` },
    schema: { "@context": "https://schema.org", "@type": "BlogPosting", headline: b.title, description: b.description, url: `${DOMAIN}/blogs/${b.slug}/`, image: `${DOMAIN}/og-image.png`, author: { "@type": "Organization", name: "Yurekh Solutions", url: DOMAIN }, publisher: { "@type": "Organization", name: "Yurekh Solutions", logo: { "@type": "ImageObject", url: `${DOMAIN}/logoyurekh.png` } } },
  });
}

/* ---------- render ---------- */

const template = fs.readFileSync(path.join(DIST, "index.html"), "utf8");

const renderRoute = ({ route, title, description, keywords, crumb, parent, schema }) => {
  const url = `${DOMAIN}${route}/`;
  const t = esc(title);
  const d = esc(description);
  const k = keywords ? esc(keywords) : null;
  let html = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${t}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${d}$2`)
    .replace(/(<meta name="keywords" content=")[^"]*(")/, (m, a, z) => (k ? `${a}${k}${z}` : m))
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<link rel="alternate" hreflang="[^"]+" href=")[^"]*(")/g, `$1${url}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${t}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${d}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${t}$2`)
    .replace(/(<meta name="twitter:description" content=")[^"]*(")/, `$1${d}$2`);

  /* per-route breadcrumb + type schema for crawler-first HTML */
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${DOMAIN}/` },
      ...(parent ? [{ "@type": "ListItem", position: 2, name: parent.name, item: parent.url }] : []),
      { "@type": "ListItem", position: parent ? 3 : 2, name: crumb, item: url },
    ],
  };
  const blocks = [breadcrumb, ...(schema ? [schema] : [])]
    .map((s) => `    <script type="application/ld+json">${JSON.stringify(s)}</script>`)
    .join("\n");
  html = html.replace("</head>", `${blocks}\n  </head>`);

  const dir = path.join(DIST, ...route.split("/").filter(Boolean));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), html, "utf8");
};

if (!fs.existsSync(path.join(DIST, "index.html"))) {
  console.error("dist/index.html not found — run `vite build` first.");
  process.exit(1);
}

routes.forEach(renderRoute);

// Only the homepage gets React markup. The other 311 route shells must stay
// empty, otherwise a direct detail-page visit would hydrate the wrong content.
const renderHomepage = async () => {
  process.env.NODE_ENV = "production";
  const entry = pathToFileURL(path.join(__dirname, "dist-ssr", "entry-server.js")).href;
  const { renderHomepage: render } = await import(entry);
  const markup = await render();
  if (!markup.includes("Enterprise Business Solutions")) throw new Error("Homepage hero missing from prerender");
  let home = template.replace('<div id="root"></div>', () => `<div id="root" data-prerender="/">${markup}</div>`);
  if (home === template) throw new Error("Homepage root placeholder not found");
  // The compiled sheet is small after reachability pruning. Inlining it on the
  // homepage removes a blocking round trip without changing any route's styles.
  let inlined = false;
  home = home.replace(/<link\b[^>]*rel="stylesheet"[^>]*>/g, (tag) => {
    const href = tag.match(/href="(\/assets\/[^" ]+\.css)"/);
    if (!href) return tag;
    const css = fs.readFileSync(path.join(DIST, href[1]), "utf8");
    inlined = true;
    // Keep a disabled marker so Vite's lazy-import helper recognizes the sheet
    // already supplied inline instead of downloading and applying it again.
    return `<link rel="stylesheet" href="${href[1]}" disabled data-inlined-styles><style data-home-styles>${css.replace(/<\/style/gi, "<\\/style")}</style>`;
  });
  if (!inlined) throw new Error("Homepage stylesheet not found");
  fs.writeFileSync(path.join(DIST, "index.html"), home, "utf8");
  console.log("Homepage content prerendered with inline styles");
};
renderHomepage().catch((error) => { console.error(error); process.exitCode = 1; });

const services = routes.filter((r) => r.route.startsWith("/services/")).length;
const industries = routes.filter((r) => r.route.startsWith("/industries/")).length;
const blogs = routes.filter((r) => r.route.startsWith("/blogs/")).length;
console.log(
  `prerendered ${routes.length} routes: ${Object.keys(staticRoutes).length} static + ${services} services + ${industries} industries + ${blogs} blogs`
);
