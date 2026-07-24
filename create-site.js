#!/usr/bin/env node

/**
 * create-site.js
 * Interactive CLI wizard to scaffold a new static business website
 * from the boilerplate, generate pages, create a GitHub repo, and deploy to Vercel.
 */

const readline = require('readline');
const fs = require('fs');
const path = require('path');
const { execSync, spawnSync } = require('child_process');

// ── ANSI colors ──────────────────────────────────────────────────────────────
const c = {
  reset:   '\x1b[0m',
  bold:    '\x1b[1m',
  dim:     '\x1b[2m',
  cyan:    '\x1b[36m',
  yellow:  '\x1b[33m',
  green:   '\x1b[32m',
  red:     '\x1b[31m',
  magenta: '\x1b[35m',
  blue:    '\x1b[34m',
  white:   '\x1b[37m',
  bgBlue:  '\x1b[44m',
};
const bold   = s => `${c.bold}${s}${c.reset}`;
const dim    = s => `${c.dim}${s}${c.reset}`;
const cyan   = s => `${c.cyan}${s}${c.reset}`;
const yellow = s => `${c.yellow}${s}${c.reset}`;
const green  = s => `${c.green}${s}${c.reset}`;
const red    = s => `${c.red}${s}${c.reset}`;
const mag    = s => `${c.magenta}${s}${c.reset}`;

// ── Readline interface ────────────────────────────────────────────────────────
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

function ask(question, defaultValue = '') {
  const hint = defaultValue ? dim(` [${defaultValue}]`) : '';
  return new Promise(resolve => {
    rl.question(`  ${cyan('?')} ${question}${hint}: `, answer => {
      resolve(answer.trim() || defaultValue);
    });
  });
}

function askRequired(question) {
  return new Promise(async resolve => {
    let value = '';
    while (!value) {
      value = (await ask(question)).trim();
      if (!value) console.log(`  ${red('✖')} This field is required.`);
    }
    resolve(value);
  });
}

async function askYesNo(question, defaultYes = true) {
  const hint = defaultYes ? 'Y/n' : 'y/N';
  const answer = await ask(`${question} ${dim(`(${hint})`)}`);
  if (!answer) return defaultYes;
  return answer.toLowerCase().startsWith('y');
}

function askChoice(question, choices) {
  return new Promise(async resolve => {
    console.log(`\n  ${cyan('?')} ${question}`);
    choices.forEach((c, i) => {
      console.log(`    ${yellow(String(i + 1))}. ${c.label}  ${dim(c.desc || '')}`);
    });
    let index = -1;
    while (index < 0) {
      const answer = await ask(`  Enter number`, '1');
      index = parseInt(answer) - 1;
      if (isNaN(index) || index < 0 || index >= choices.length) {
        console.log(`  ${red('✖')} Please enter a number between 1 and ${choices.length}.`);
        index = -1;
      }
    }
    resolve(choices[index]);
  });
}

async function askLoop(promptFn, addMoreMsg = 'Add another?') {
  const items = [];
  let more = true;
  while (more) {
    const item = await promptFn(items.length);
    if (item) items.push(item);
    more = await askYesNo(addMoreMsg, false);
  }
  return items;
}

function sep(label = '') {
  const line = '─'.repeat(56);
  if (label) {
    const pad = Math.floor((56 - label.length - 2) / 2);
    console.log(`\n${c.cyan}${'─'.repeat(pad)} ${c.bold}${label}${c.reset}${c.cyan} ${'─'.repeat(56 - pad - label.length - 2)}${c.reset}`);
  } else {
    console.log(`\n${c.dim}${line}${c.reset}`);
  }
}

function banner() {
  console.clear();
  console.log(`
${c.cyan}${c.bold}  ╔═══════════════════════════════════════════════════╗
  ║       🏗️  Static Site Builder  ·  Wizard v1.0      ║
  ╚═══════════════════════════════════════════════════╝${c.reset}

  ${dim('Answer the prompts to generate a complete, styled')}
  ${dim('static business website and deploy it in minutes.')}
  ${dim('Press Enter to accept the default value shown in [brackets].')}
`);
}

// ── Color palette presets ─────────────────────────────────────────────────────
const PALETTES = [
  { label: 'Dark Navy + Gold',     desc: '(like devcabin.tech)',           primary: '#0f172a', secondary: '#1e293b', accent: '#f2ca2c', accentDark: '#d4a800' },
  { label: 'Deep Black + Cyan',    desc: 'modern SaaS/tech',               primary: '#09090b', secondary: '#18181b', accent: '#06b6d4', accentDark: '#0891b2' },
  { label: 'Dark Forest + Lime',   desc: 'organic / eco brands',           primary: '#0f1a0f', secondary: '#1a2e1a', accent: '#84cc16', accentDark: '#65a30d' },
  { label: 'Slate + Electric Blue',desc: 'professional services',          primary: '#0f172a', secondary: '#1e293b', accent: '#3b82f6', accentDark: '#2563eb' },
  { label: 'Dark Purple + Pink',   desc: 'creative / agency',              primary: '#1a0a2e', secondary: '#2d1b56', accent: '#f472b6', accentDark: '#ec4899' },
  { label: 'Charcoal + Orange',    desc: 'bold / construction / sports',   primary: '#1c1917', secondary: '#292524', accent: '#f97316', accentDark: '#ea6c0a' },
  { label: 'Custom',               desc: 'enter your own hex values',      primary: '', secondary: '', accent: '', accentDark: '' },
];

// ── Main wizard ───────────────────────────────────────────────────────────────
async function run() {
  banner();

  // ── 1. Site Basics ───────────────────────────────────────────────────────────
  sep('SITE BASICS');
  const siteTitle       = await askRequired('Company / Site name');
  const siteDescription = await askRequired('One-line description (for SEO meta)');
  const siteUrl         = await ask('Site URL (leave blank if not set yet)', 'https://yoursite.com');
  const logoUrl         = await ask('Logo image URL (leave blank to use text logo)', '');
  const faviconUrl      = await ask('Favicon URL', `${siteUrl}/favicon.ico`);

  // ── 2. Color Scheme ──────────────────────────────────────────────────────────
  sep('COLOR SCHEME');
  const paletteChoice = await askChoice('Choose a color palette', PALETTES);
  let { primary, secondary, accent, accentDark } = paletteChoice;

  if (paletteChoice.label === 'Custom') {
    console.log(`\n  ${dim('Enter hex values (e.g. #1a2b3c)')}`);
    primary    = await ask('Primary background color',   '#0f172a');
    secondary  = await ask('Secondary background color', '#1e293b');
    accent     = await ask('Accent / brand color',       '#f2ca2c');
    accentDark = await ask('Accent hover/dark variant',  '#d4a800');
  } else {
    console.log(`\n  ${green('✔')} Using: ${bold(paletteChoice.label)}`);
    console.log(`    Primary: ${yellow(primary)}  Secondary: ${yellow(secondary)}`);
    console.log(`    Accent:  ${yellow(accent)}  Accent Dark: ${yellow(accentDark)}`);
  }

  // ── 3. Hero Section ──────────────────────────────────────────────────────────
  sep('HERO SECTION');
  const heroBadge        = await ask('Announcement badge text', `🚀 Now Open for New Clients`);
  const heroHeadline     = await ask('Main headline',           `${siteTitle}`);
  const heroSubheadline  = await ask('Sub-headline / tagline',  siteDescription);
  const ctaPrimaryText   = await ask('Primary CTA button text', 'Get Started');
  const ctaPrimaryUrl    = await ask('Primary CTA button URL',  'contact.html');
  const ctaSecondaryText = await ask('Secondary CTA button text', 'Learn More');
  const ctaSecondaryUrl  = await ask('Secondary CTA button URL',  'services.html');

  // ── 4. Partners / Logos ──────────────────────────────────────────────────────
  sep('PARTNER LOGOS');
  const partnersTitle = await ask('Partners section heading', 'Trusted by Leading Businesses');
  const addPartners   = await askYesNo('Add partner/client logo URLs?', false);
  let partnerLogos    = [];
  if (addPartners) {
    console.log(`  ${dim('Paste full image URLs (CDN, Unsplash, etc.)')}`);
    let more = true;
    while (more) {
      const logoName = await ask(`  Logo ${partnerLogos.length + 1} label (e.g. "Acme Corp")`);
      const logoSrc  = await ask(`  Logo ${partnerLogos.length + 1} image URL`);
      if (logoSrc) partnerLogos.push({ name: logoName || `Partner ${partnerLogos.length + 1}`, url: logoSrc });
      more = await askYesNo('Add another partner logo?', false);
    }
  }

  // ── 5. Services ──────────────────────────────────────────────────────────────
  sep('SERVICES');
  console.log(`  ${dim('Add your service/product offerings. (Emoji icons recommended)')}`);
  const addServices = await askYesNo('Add services now?', true);
  let services = [];
  if (addServices) {
    let more = true;
    while (more) {
      const icon  = await ask(`  Service ${services.length + 1} icon (emoji)`, '🎯');
      const title = await askRequired(`  Service ${services.length + 1} title`);
      const desc  = await ask(`  Service ${services.length + 1} description`);
      const link  = await ask(`  Service ${services.length + 1} link URL`, 'services.html');
      services.push({ icon, title, description: desc, link });
      more = await askYesNo('Add another service?', false);
    }
  }

  // ── 6. Team Members ──────────────────────────────────────────────────────────
  sep('TEAM MEMBERS');
  const addTeam = await askYesNo('Add team members?', false);
  let team = [];
  if (addTeam) {
    let more = true;
    while (more) {
      const name     = await askRequired(`  Member ${team.length + 1} name`);
      const role     = await ask(`  Member ${team.length + 1} role/title`);
      const photoUrl = await ask(`  Member ${team.length + 1} photo URL (leave blank for placeholder)`);
      team.push({ name, role, photoUrl });
      more = await askYesNo('Add another team member?', false);
    }
  }

  // ── 7. Blog Posts ────────────────────────────────────────────────────────────
  sep('BLOG POSTS');
  const addBlog = await askYesNo('Add blog post entries?', false);
  let blogPosts = [];
  if (addBlog) {
    let more = true;
    while (more) {
      const date    = await ask(`  Post ${blogPosts.length + 1} date`, new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }));
      const title   = await askRequired(`  Post ${blogPosts.length + 1} title`);
      const summary = await ask(`  Post ${blogPosts.length + 1} summary`);
      const url     = await ask(`  Post ${blogPosts.length + 1} URL`, '#');
      blogPosts.push({ date, title, summary, url });
      more = await askYesNo('Add another blog post?', false);
    }
  }

  // ── 8. Contact Info ──────────────────────────────────────────────────────────
  sep('CONTACT INFO');
  const contactEmail    = await askRequired('Business email address');
  const contactPhone    = await ask('Phone number', '');
  const contactAddress  = await ask('Address', '');
  const formspreeId     = await ask('Formspree form ID (formspree.io — leave blank to use mailto fallback)', '');

  // ── 9. Social Links ──────────────────────────────────────────────────────────
  sep('SOCIAL MEDIA');
  const twitter   = await ask('Twitter/X URL',   '');
  const linkedin  = await ask('LinkedIn URL',     '');
  const instagram = await ask('Instagram URL',    '');
  const youtube   = await ask('YouTube URL',      '');

  // ── 10. Output / Deploy ──────────────────────────────────────────────────────
  sep('PROJECT SETUP');
  const projectDir   = await ask('Output folder name (will be created in ~/)', slugify(siteTitle));
  const createGitHub = await askYesNo('Create a GitHub repository?', true);
  const deployVercel = await askYesNo('Deploy to Vercel after generating?', true);

  rl.close();

  // ── Build config ─────────────────────────────────────────────────────────────
  const year = new Date().getFullYear();
  const config = {
    site: {
      title: siteTitle,
      description: siteDescription,
      url: siteUrl,
      logo: logoUrl,
      faviconUrl,
    },
    branding: {
      primaryColor:   primary,
      secondaryColor: secondary,
      accentColor:    accent,
      accentDark:     accentDark,
      textColor:      '#f8fafc',
      textMuted:      '#94a3b8',
      cardBg:         secondary,
      borderColor:    lightenHex(secondary),
    },
    nav: {
      links: [
        { text: 'About',    href: 'about.html' },
        { text: 'Services', href: 'services.html' },
        { text: 'Projects', href: 'projects.html' },
        { text: 'Team',     href: 'team.html' },
        { text: 'Blog',     href: 'blog.html' },
        { text: ctaPrimaryText, href: 'contact.html', cta: true },
      ],
    },
    hero: {
      badge: heroBadge,
      headline: heroHeadline,
      subheadline: heroSubheadline,
      ctaPrimary:   { text: ctaPrimaryText,   url: ctaPrimaryUrl },
      ctaSecondary: { text: ctaSecondaryText, url: ctaSecondaryUrl },
    },
    partners: { title: partnersTitle, logos: partnerLogos },
    services,
    team,
    blog: blogPosts,
    contact: {
      email:             contactEmail,
      phone:             contactPhone,
      address:           contactAddress,
      formspreeEndpoint: formspreeId,
    },
    social: { twitter, linkedin, instagram, youtube },
    footer: {
      copyright: `© ${year} ${siteTitle}. All rights reserved.`,
    },
  };

  // ── Scaffold the project ──────────────────────────────────────────────────────
  const outDir = path.join(process.env.HOME, projectDir);

  sep('GENERATING');

  // Copy boilerplate
  const boilerplateDir = __dirname;
  copyDir(boilerplateDir, outDir, ['node_modules', '.git', '.vercel']);
  console.log(`  ${green('✔')} Copied boilerplate to ${bold(outDir)}`);

  // Write config.json
  fs.writeFileSync(path.join(outDir, 'config.json'), JSON.stringify(config, null, 2));
  console.log(`  ${green('✔')} config.json written`);

  // Patch CSS with brand colors
  patchCSS(path.join(outDir, 'css', 'styles.css'), config.branding);
  console.log(`  ${green('✔')} Brand colors applied to CSS`);

  // Patch Formspree ID in JS
  if (formspreeId) {
    const jsPath = path.join(outDir, 'js', 'main.js');
    let js = fs.readFileSync(jsPath, 'utf-8');
    js = js.replace(/https:\/\/formspree\.io\/f\/[a-z0-9]+/, `https://formspree.io/f/${formspreeId}`);
    fs.writeFileSync(jsPath, js);
    console.log(`  ${green('✔')} Formspree endpoint updated`);
  }

  // Run generate-pages.js in the new project dir
  process.chdir(outDir);
  const gen = spawnSync('node', ['generate-pages.js'], { cwd: outDir, encoding: 'utf-8' });
  if (gen.status !== 0) {
    console.error(`  ${red('✖')} generate-pages.js failed:\n${gen.stderr}`);
    process.exit(1);
  }
  console.log(`  ${green('✔')} Pages generated`);

  // Inject dynamic content into generated HTML
  injectDynamicContent(outDir, config);
  console.log(`  ${green('✔')} Dynamic content injected (services, team, blog, partners)`);

  // ── GitHub ───────────────────────────────────────────────────────────────────
  if (createGitHub) {
    sep('GITHUB');
    try {
      execSync(`git init && git add . && git commit -m "Initial commit — generated by static-site-builder"`, { cwd: outDir, stdio: 'inherit' });
      execSync(`gh repo create ${projectDir} --public --description "${siteDescription}" --source=. --remote=origin --push`, { cwd: outDir, stdio: 'inherit' });
      console.log(`\n  ${green('✔')} GitHub repo: https://github.com/$(gh api user --jq .login)/${projectDir}`);
    } catch (e) {
      console.log(`  ${yellow('⚠')} GitHub step failed — you can push manually later.`);
    }
  }

  // ── Vercel ───────────────────────────────────────────────────────────────────
  let vercelUrl = '';
  if (deployVercel) {
    sep('VERCEL DEPLOY');
    try {
      const result = execSync('vercel --prod --yes 2>&1', { cwd: outDir, encoding: 'utf-8' });
      const match = result.match(/Aliased\s+https:\/\/([^\s]+)/);
      if (match) vercelUrl = `https://${match[1]}`;
      // fallback
      const fallback = result.match(/Production\s+https:\/\/([^\s]+\.vercel\.app)/);
      if (!vercelUrl && fallback) vercelUrl = `https://${fallback[1]}`;
      console.log(result);
    } catch (e) {
      console.log(`  ${yellow('⚠')} Vercel deploy failed — run ${cyan('vercel --prod')} manually in ${outDir}`);
    }
  }

  // ── Done ─────────────────────────────────────────────────────────────────────
  sep('');
  console.log(`\n${c.green}${c.bold}  🎉 Site created successfully!${c.reset}\n`);
  console.log(`  ${bold('Project:')}  ${outDir}`);
  if (createGitHub) console.log(`  ${bold('GitHub:')}   https://github.com/$(gh api user --jq .login)/${projectDir}`);
  if (vercelUrl)    console.log(`  ${bold('Live URL:')} ${cyan(vercelUrl)}`);
  console.log(`\n  ${dim('To make changes and redeploy:')}`);
  console.log(`  ${yellow(`cd ~/${projectDir} && vercel --prod`)}\n`);
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function slugify(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function lightenHex(hex) {
  // Produce a slightly lighter border color from a hex background
  const n = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, ((n >> 16) & 0xff) + 40);
  const g = Math.min(255, ((n >> 8)  & 0xff) + 40);
  const b = Math.min(255, ((n)       & 0xff) + 40);
  return `#${[r,g,b].map(x => x.toString(16).padStart(2,'0')).join('')}`;
}

function patchCSS(cssPath, branding) {
  let css = fs.readFileSync(cssPath, 'utf-8');
  css = css.replace(/--primary:\s*[^;]+;/,   `--primary: ${branding.primaryColor};`);
  css = css.replace(/--secondary:\s*[^;]+;/,  `--secondary: ${branding.secondaryColor};`);
  css = css.replace(/--accent:\s*[^;]+;/,     `--accent: ${branding.accentColor};`);
  css = css.replace(/--accent-dark:\s*[^;]+;/,`--accent-dark: ${branding.accentDark};`);
  if (branding.cardBg) css = css.replace(/--card-bg:\s*[^;]+;/, `--card-bg: ${branding.cardBg};`);
  if (branding.borderColor) css = css.replace(/--border:\s*[^;]+;/, `--border: ${branding.borderColor};`);
  fs.writeFileSync(cssPath, css);
}

function copyDir(src, dest, ignore = []) {
  if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src)) {
    if (ignore.includes(entry)) continue;
    const srcPath  = path.join(src, entry);
    const destPath = path.join(dest, entry);
    if (fs.statSync(srcPath).isDirectory()) {
      copyDir(srcPath, destPath, ignore);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function injectDynamicContent(outDir, config) {
  const pages = [
    { file: 'index.html',    fn: injectHomepage },
    { file: 'services.html', fn: injectServices },
    { file: 'team.html',     fn: injectTeam },
    { file: 'blog.html',     fn: injectBlog },
  ];
  for (const { file, fn } of pages) {
    const p = path.join(outDir, file);
    if (fs.existsSync(p)) {
      let html = fs.readFileSync(p, 'utf-8');
      html = fn(html, config);
      fs.writeFileSync(p, html);
    }
  }
}

function serviceCardsHTML(services) {
  if (!services.length) return '';
  return services.map(s => `
      <div class="service-card">
        <div class="service-icon">${s.icon}</div>
        <h3>${s.title}</h3>
        <p>${s.description}</p>
        <a href="${s.link}" class="service-link">Learn more →</a>
      </div>`).join('');
}

function partnerLogosHTML(logos) {
  if (!logos.length) return '';
  const imgs = logos.map(l => `<img src="${l.url}" alt="${l.name}" />`).join('\n      ');
  return imgs + '\n      ' + imgs; // duplicate for seamless scroll
}

function teamCardsHTML(team) {
  if (!team.length) return '';
  return team.map(m => {
    const avatar = m.photoUrl
      ? `<img class="team-avatar" src="${m.photoUrl}" alt="${m.name}" />`
      : `<div style="height:220px;background:var(--gradient);display:flex;align-items:center;justify-content:center;font-size:4rem;">👤</div>`;
    return `
      <div class="team-card">
        ${avatar}
        <div class="team-body">
          <h3>${m.name}</h3>
          <p>${m.role}</p>
        </div>
      </div>`;
  }).join('');
}

function blogCardsHTML(posts) {
  if (!posts.length) return '';
  return posts.map(p => `
      <div class="blog-card">
        <p class="blog-date">${p.date}</p>
        <h3>${p.title}</h3>
        <p style="margin-bottom:1rem;">${p.summary}</p>
        <a href="${p.url}">Read more →</a>
      </div>`).join('');
}

function injectHomepage(html, config) {
  // Partner logos
  html = html.replace(
    '<!-- Add partner logos from config.json -->',
    partnerLogosHTML(config.partners.logos)
  );
  // Services
  html = html.replace(
    '<!-- Services will be auto-populated here -->',
    serviceCardsHTML(config.services)
  );
  return html;
}

function injectServices(html, config) {
  return html.replace(
    '<!-- Services from config.json will be listed here -->',
    serviceCardsHTML(config.services)
  );
}

function injectTeam(html, config) {
  return html.replace(
    '<!-- Add team member cards here -->',
    teamCardsHTML(config.team)
  );
}

function injectBlog(html, config) {
  return html.replace(
    '<!-- Add blog post cards here -->',
    blogCardsHTML(config.blog)
  );
}

// ── Run ───────────────────────────────────────────────────────────────────────
run().catch(err => {
  console.error(`\n${red('Fatal error:')} ${err.message}`);
  process.exit(1);
});
