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

/* ── Reveal ─────────────────────────────────────────────────────────────
   Starts only once the cover has gone, so nothing finishes unseen. */
function startReveal() {
  if (reduceMotion || !('IntersectionObserver' in window)) {
    document.documentElement.classList.add('no-anim');
    return;
  }
  document.documentElement.classList.add('js-armed');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add('is-in');
      io.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
  // The last lines sit too near the foot of the page to cross the trigger
  // line, so reaching the bottom reveals whatever is left.
  window.addEventListener('scroll', () => {
    if (window.scrollY + window.innerHeight < document.documentElement.scrollHeight - 8) return;
    document.querySelectorAll('.reveal:not(.is-in)').forEach((el) => el.classList.add('is-in'));
  }, { passive: true });
}

/* ── Cover ────────────────────────────────────────────────────────────────
   The card turns over to show the couple's ace, holds a beat, then grows to
   fill the screen as the cover fades into the page. */
const cover = $('#cover');
const playcard = $('#open-invitation');
const inner = playcard.querySelector('.playcard__inner');
document.body.classList.add('is-locked');

function finish() {
  cover.hidden = true;
  document.body.classList.remove('is-locked');
  $('#main').focus({ preventScroll: true });
  startReveal();
}

async function open() {
  playcard.disabled = true;
  if (reduceMotion) {
    await cover.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: 'forwards' }).finished;
    finish();
    return;
  }
  cover.querySelectorAll('.cover__note, .cover__hint').forEach((el) => el.animate(
    [{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' },
  ));
  await inner.animate([
    { transform: 'rotateY(0deg) scale(1)' },
    { transform: 'rotateY(90deg) scale(1.12)', offset: 0.5 },
    { transform: 'rotateY(180deg) scale(1)' },
  ], { duration: 900, easing: 'cubic-bezier(0.45, 0, 0.25, 1)', fill: 'forwards' }).finished;
  await new Promise((r) => setTimeout(r, 650));
  const grow = Math.max(innerWidth / playcard.offsetWidth, innerHeight / playcard.offsetHeight) * 1.25;
  playcard.style.animation = 'none';
  playcard.animate(
    [{ transform: 'rotate(-3deg) scale(1)' }, { transform: `rotate(0deg) scale(${grow.toFixed(2)})` }],
    { duration: 900, easing: 'cubic-bezier(0.6, 0, 0.3, 1)', fill: 'forwards' },
  );
  await cover.animate([{ opacity: 1 }, { opacity: 1, offset: 0.45 }, { opacity: 0 }],
    { duration: 900, easing: 'ease-in', fill: 'forwards' }).finished;
  finish();
}
playcard.addEventListener('click', open);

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
