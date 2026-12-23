// Header, phone menu, example buttons and the contact form.
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];

// The header gets a white background once the page is scrolled
const bar = $('.site'), stick = () => bar.classList.toggle('stuck', scrollY > 30);
addEventListener('scroll', stick, { passive: true }); stick();

// Phone menu closes after a choice, a tap elsewhere or Escape
const menu = $('.menu');
document.addEventListener('click', e => { if (menu.open && (e.target.closest('.menu nav a') || !e.target.closest('.menu'))) menu.open = false; });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.open) { menu.open = false; $('summary', menu).focus(); } });

// The "Approve orders" example
$$('[data-ok]').forEach(b => b.addEventListener('click', () => {
  const on = b.dataset.ok === '1'; b.dataset.ok = on ? '' : '1';
  b.textContent = on ? 'Approve orders' : 'Undo';
  b.nextElementSibling.textContent = on ? 'Waiting for your OK' : 'Approved. Orders sent to your suppliers.';
}));

// Contact form: saved through /api/lead; if that fails, the visitor's email app opens with everything filled in
const form = $('#form');
if (form) {
  const f = form.elements, btn = $('button[type=submit]', form), note = $('.note', form), v = n => f[n].value.trim();
  const choose = x => { if (x && [...f.start.options].some(o => o.value === x)) f.start.value = x; };
  $$('[data-pick]').forEach(a => a.addEventListener('click', () => choose(a.dataset.pick)));
  choose(new URLSearchParams(location.search).get('start'));

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const data = { name: v('name'), email: v('email'), company: v('company'), start: f.start.selectedOptions[0].text, goal: v('goal'), website: v('website') };
    btn.disabled = true; btn.textContent = 'Sending…';
    const reset = msg => { note.textContent = msg; btn.disabled = false; btn.textContent = 'Book a call'; };
    try {
      const res = await fetch('/api/lead', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) });
      const out = await res.json().catch(() => ({}));
      if (res.status === 400) return reset(out.error || 'Please check the form and try again.');
      if (!res.ok) throw new Error(out.error);
      const h = document.createElement('h3'), p = document.createElement('p'), q = document.createElement('p');
      h.textContent = `Thank you, ${data.name.split(' ')[0]}. We’ve got it.`; h.tabIndex = -1;
      p.textContent = `A senior partner will email ${data.email} to set up your call.`;
      q.textContent = 'Need us sooner? Write to intake@sabrsystems.com.';
      form.replaceChildren(h, p, q); h.focus();
    } catch {
      const body = [`Name: ${data.name}`, `Company: ${data.company}`, `Work email: ${data.email}`, `Help with: ${data.start}`, '', data.goal].join('\n');
      location.href = `mailto:intake@sabrsystems.com?subject=${encodeURIComponent('Call request: ' + data.company)}&body=${encodeURIComponent(body)}`;
      reset('We couldn’t send that automatically, so your email app should open with your details filled in. You can also write to intake@sabrsystems.com.');
    }
  });
}
