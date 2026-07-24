const fs = require('fs');
const path = require('path');

const config = require('./config.json');

// Helper to replace placeholders
function replaceConfigVars(content, config) {
  let result = content;
  
  // Site variables
  result = result.replace(/{{SITE_TITLE}}/g, config.site.title);
  result = result.replace(/{{SITE_DESCRIPTION}}/g, config.site.description);
  result = result.replace(/{{SITE_URL}}/g, config.site.url);
  result = result.replace(/{{SITE_LOGO}}/g, config.site.logo);
  result = result.replace(/{{FAVICON_URL}}/g, config.site.faviconUrl);
  
  // Contact
  result = result.replace(/{{CONTACT_EMAIL}}/g, config.contact.email);
  result = result.replace(/{{CONTACT_PHONE}}/g, config.contact.phone);
  result = result.replace(/{{CONTACT_ADDRESS}}/g, config.contact.address);
  result = result.replace(/{{FORMSPREE_ID}}/g, config.contact.formspreeEndpoint);
  
  // Social
  result = result.replace(/{{SOCIAL_TWITTER}}/g, config.social.twitter);
  result = result.replace(/{{SOCIAL_LINKEDIN}}/g, config.social.linkedin);
  result = result.replace(/{{SOCIAL_INSTAGRAM}}/g, config.social.instagram);
  result = result.replace(/{{SOCIAL_YOUTUBE}}/g, config.social.youtube);
  
  // Hero
  result = result.replace(/{{HERO_BADGE}}/g, config.hero.badge);
  result = result.replace(/{{HERO_HEADLINE}}/g, config.hero.headline);
  result = result.replace(/{{HERO_SUBHEADLINE}}/g, config.hero.subheadline);
  result = result.replace(/{{CTA_PRIMARY_TEXT}}/g, config.hero.ctaPrimary.text);
  result = result.replace(/{{CTA_PRIMARY_URL}}/g, config.hero.ctaPrimary.url);
  result = result.replace(/{{CTA_SECONDARY_TEXT}}/g, config.hero.ctaSecondary.text);
  result = result.replace(/{{CTA_SECONDARY_URL}}/g, config.hero.ctaSecondary.url);
  
  // Partners
  result = result.replace(/{{PARTNERS_TITLE}}/g, config.partners.title);
  
  // Footer
  result = result.replace(/{{COPYRIGHT}}/g, config.footer.copyright);

  // Year
  result = result.replace(/{{YEAR}}/g, String(new Date().getFullYear()));
  
  return result;
}

// Generate pages
const templatesDir = './templates';
const outputDir = './';

if (!fs.existsSync(templatesDir)) {
  console.error(`Templates directory not found at ${templatesDir}`);
  console.error('Please ensure templates/ folder exists with HTML files.');
  process.exit(1);
}

const files = fs.readdirSync(templatesDir).filter(f => f.endsWith('.html'));

files.forEach(file => {
  const templatePath = path.join(templatesDir, file);
  const outputPath = path.join(outputDir, file);
  
  let content = fs.readFileSync(templatePath, 'utf-8');
  content = replaceConfigVars(content, config);
  
  fs.writeFileSync(outputPath, content);
  console.log(`✓ Generated ${file}`);
});

console.log('\n✨ All pages generated successfully!');
