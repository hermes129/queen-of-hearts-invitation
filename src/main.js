import '@fontsource/cormorant/latin-500.css';
import '@fontsource/cormorant/latin-600.css';
import '@fontsource/dm-sans/latin-400.css';
import '@fontsource/dm-sans/latin-600.css';
import '@fontsource/pinyon-script/latin-400.css';
import './styles.css';

const $ = (s, r = document) => r.querySelector(s);
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// The venue stands behind the card on wide screens. Set from script so the
// path resolves against the page, whatever base the build uses.
// A full URL: a relative one inside a custom property resolves against the
// stylesheet that uses it (dist/assets/), not the page.
document.body.style.setProperty('--backdrop', `url("${new URL('./assets/chateau.webp', document.baseURI).href}")`);

/* ── Reveal ───────────────────────────────────────────────────────────── */
if (!reduceMotion && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('js-armed');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
  // The last lines sit too near the foot of the page to cross the trigger
  // line, so reaching the bottom reveals whatever is left.
  window.addEventListener('scroll', () => {
    if (window.scrollY + window.innerHeight < document.documentElement.scrollHeight - 8) return;
    document.querySelectorAll('.reveal:not(.is-in)').forEach((el) => el.classList.add('is-in'));
  }, { passive: true });
} else {
  document.documentElement.classList.add('no-anim');
}

/* ── Reply ────────────────────────────────────────────────────────────── */
const dialog = $('#rsvp');
const form = $('#rsvp-form');
const status = $('#rsvp-status');
$('#open-rsvp').addEventListener('click', () => dialog.showModal());
dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close('cancel'); });
dialog.addEventListener('close', () => {
  if (dialog.returnValue === 'send') {
    const data = new FormData(form);
    const first = String(data.get('name') || '').trim().split(' ')[0];
    status.textContent = data.get('coming') === 'yes'
      ? `Thank you${first ? `, ${first}` : ''}! We can't wait to see you.`
      : `Thank you${first ? `, ${first}` : ''}. You'll be missed.`;
  }
  form.reset();
});

// The chat link is a placeholder until there is a real group to join.
$('[data-placeholder-link]')?.addEventListener('click', (e) => e.preventDefault());
