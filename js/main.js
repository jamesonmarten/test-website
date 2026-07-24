// Dev Cabin Technologies — Main JS

// ── Mobile nav ──
const hamburger = document.querySelector('.hamburger');
const navLinks  = document.querySelector('.nav-links');
if (hamburger && navLinks) {
  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });
  document.querySelectorAll('.nav-links a').forEach(a => {
    a.addEventListener('click', () => navLinks.classList.remove('open'));
  });
}

// ── Active nav link ──
const path = window.location.pathname.replace(/\/$/, '') || '/index.html';
document.querySelectorAll('.nav-links a').forEach(a => {
  const href = a.getAttribute('href');
  if (href && (path.endsWith(href) || (href === 'index.html' && (path === '' || path === '/')))) {
    a.classList.add('active');
  }
});

// ── Scroll-aware nav shadow ──
const nav = document.querySelector('.nav');
if (nav) {
  window.addEventListener('scroll', () => {
    nav.style.boxShadow = window.scrollY > 10 ? '0 2px 20px rgba(0,0,0,0.4)' : '';
  });
}

// ── Contact form (Formspree or mailto fallback) ──
const form = document.getElementById('contact-form');
if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const success = document.getElementById('form-success');
    btn.textContent = 'Sending…';
    btn.disabled = true;

    const data = new FormData(form);
    try {
      const res = await fetch('https://formspree.io/f/mzzeodbl', {
        method: 'POST',
        body: data,
        headers: { 'Accept': 'application/json' }
      });
      if (res.ok) {
        form.reset();
        if (success) { success.style.display = 'block'; }
        btn.textContent = 'Message Sent!';
      } else {
        throw new Error('submit failed');
      }
    } catch {
      // Fallback: open email client
      const name    = data.get('name') || '';
      const email   = data.get('email') || '';
      const message = data.get('message') || '';
      window.location.href = `mailto:info@devcabin.tech?subject=Website Inquiry from ${encodeURIComponent(name)}&body=${encodeURIComponent(message + '\n\nFrom: ' + name + ' <' + email + '>')}`;
      btn.textContent = 'Submit';
      btn.disabled = false;
    }
  });
}

// ── Animate elements on scroll ──
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.service-card, .value-card, .blog-card, .project-card, .team-card, .stat-card').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(20px)';
  el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  observer.observe(el);
});
