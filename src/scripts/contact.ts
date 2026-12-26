const root = document.querySelector<HTMLElement>('[data-contact]')!;
const form = root.querySelector('form')!;
const send = form.querySelector('button')!;
const note = form.querySelector<HTMLElement>('[role=status]')!;
const sent = root.querySelector<HTMLElement>('[data-sent]')!;
const label = send.textContent;

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (send.ariaDisabled === 'true') return;
  const body = JSON.stringify(Object.fromEntries(new FormData(form)));
  send.ariaDisabled = 'true'; // `disabled` would drop the keyboard's place.
  send.textContent = note.textContent = root.dataset.sending!;
  try {
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
    });
    if (response.ok) {
      form.reset();
      form.hidden = true;
      sent.hidden = false;
      note.textContent = '';
      sent.querySelector('p')!.focus();
    } else {
      // The server's own reasons are in English, and the form already checks the rest.
      note.textContent = (response.status === 429 ? root.dataset.busy : root.dataset.failed)!;
    }
  } catch {
    // The connection dropped. What was typed is still there to send again.
    note.textContent = root.dataset.failed!;
  } finally {
    send.ariaDisabled = 'false';
    send.textContent = label;
  }
});

sent.querySelector('button')!.addEventListener('click', () => {
  sent.hidden = true;
  form.hidden = false;
  form.querySelector('input')!.focus();
});

root.hidden = false;
