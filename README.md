# Static Site Boilerplate

A fast, minimal, and highly customizable boilerplate for building modern business and service websites. Built with vanilla HTML, CSS, and JavaScript — no build step required.

## ✨ Features

- **Zero Dependencies** — Pure HTML, CSS, and JS
- **Fast & Lightweight** — Static files, instant loads
- **Mobile Responsive** — Works great on all devices
- **Dark Theme** — Modern, professional design with customizable colors
- **Animated Scrolling** — Smooth transitions and scroll effects
- **Contact Form** — Built-in with Formspree fallback
- **SEO Ready** — Proper meta tags, structured data
- **Vercel Ready** — Deploy in seconds with included `vercel.json`

## 🚀 Quick Start

### 1. Clone & Setup
```bash
git clone https://github.com/yourusername/static-site-boilerplate.git my-new-site
cd my-new-site
```

### 2. Customize Config
Edit `config.json` with your:
- Company name, description, URLs
- Brand colors (primary, accent, etc.)
- Navigation links
- Services/features
- Contact info
- Social media links

### 3. Generate Pages
```bash
node generate-pages.js
```

This reads `config.json` and generates all HTML files with your custom content.

### 4. Deploy
**Option A: Vercel (Recommended)**
```bash
vercel --prod
```

**Option B: GitHub Pages**
```bash
git push origin main
```
(Enable Pages in repo settings)

## 📁 File Structure

```
.
├── config.json              # Site configuration (edit this!)
├── generate-pages.js        # Script to generate HTML from config
├── css/
│   └── styles.css          # Global styles (reusable)
├── js/
│   └── main.js             # Interactive features
├── templates/              # HTML templates
│   ├── index.html
│   ├── about.html
│   ├── services.html
│   ├── projects.html
│   ├── team.html
│   ├── blog.html
│   ├── contact.html
│   └── privacy-policy.html
├── vercel.json             # Vercel config
└── README.md
```

## 🎨 Customization

### Colors
Edit the `:root` CSS variables in `css/styles.css`:
```css
:root {
  --primary: #0f172a;
  --secondary: #1e293b;
  --accent: #f2ca2c;
  /* ... */
}
```

Or define them in `config.json` and regenerate.

### Content
All content lives in `config.json`. Update:
- Site metadata (title, description, URLs)
- Hero section (headline, CTA buttons)
- Services/features list
- Contact information
- Social media links

### Pages
Templates are in `templates/` — edit HTML directly or extend `generate-pages.js` for dynamic generation.

## 🔧 Advanced: Custom Page Generator

The `generate-pages.js` script reads `config.json` and injects variables into templates. You can extend it to:
- Auto-generate team member cards
- Populate blog post lists
- Create dynamic service pages
- Generate sitemap.xml

Example:
```javascript
// In generate-pages.js
const config = require('./config.json');
const about = fs.readFileSync('./templates/about.html', 'utf-8');
const output = about.replace('{{COMPANY_NAME}}', config.site.title);
```

## 📊 SEO & Performance

- ✅ Clean, semantic HTML
- ✅ Mobile viewport meta tag
- ✅ Descriptive page titles & meta descriptions
- ✅ Open Graph meta tags (ready to add)
- ✅ 100% Lighthouse scores (typically)
- ✅ Static = super fast

## 🚀 Deployment

### Vercel
1. Push code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Import your repo
4. Done! Auto-deploys on every push

### Netlify
1. Push code to GitHub
2. Go to [netlify.com](https://netlify.com)
3. Drop in the repo
4. Done!

### GitHub Pages
1. Push to `main` branch
2. Settings → Pages → Deploy from `main`
3. Site is live at `yourusername.github.io/repo-name`

## 📧 Contact Form

Uses [Formspree](https://formspree.io) for form handling:
1. Go to formspree.io
2. Create a new form, get your ID
3. Update `config.json` with your Formspree ID
4. Form will email you submissions

**Alternative:** Connect to your own backend or use a service like:
- AWS Lambda + SES
- Firebase
- Supabase
- Zapier

## 🎯 Use Cases

Perfect for:
- 🏢 Service/consulting businesses
- 🚀 SaaS homepages
- 🎨 Agency portfolios
- 📱 Software company sites
- 👔 Professional profiles
- 🏭 Local business sites

## 📝 License

MIT — use freely, modify, commercialize

## 💬 Questions?

Check out the example site at [devcabin-ai-rebuild.vercel.app](https://devcabin-ai-rebuild.vercel.app) to see this boilerplate in action.

---

**Happy building!** ✨
