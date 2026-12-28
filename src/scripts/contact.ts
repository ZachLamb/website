const root = document.querySelector<HTMLElement>('[data-contact]')!;
const form = root.querySelector('form')!;
const send = form.querySelector('button')!;
const note = form.querySelector<HTMLElement>('[role=status]')!;
const sent = root.querySelector<HTMLElement>('[data-sent]')!;
const label = send.textContent;

function fail(words: string): void {
  note.textContent = words;
  note.toggleAttribute('data-failed', true);
}

/** The browser's own check passes spaces, and its words for half an address don't say what is missing. */
function check(field: HTMLInputElement | HTMLTextAreaElement): void {
  field.setCustomValidity('');
  const { typeMismatch, patternMismatch } = field.validity;
  if (typeMismatch || patternMismatch) field.setCustomValidity(root.dataset.wholeEmail!);
  else if (field.value && !field.value.trim()) field.setCustomValidity(root.dataset.blank!);
}
const fields = form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('.field');

/** What was typed goes along to the page in another language, and is forgotten as soon as it is there. */
const DRAFT = 'draft';
for (const link of document.querySelectorAll('[data-language]')) {
  link.addEventListener('click', () => {
    try {
      sessionStorage.setItem(DRAFT, JSON.stringify([...fields].map(({ value }) => value)));
    } catch (error) {
      console.warn('The message could not be kept:', error); // Storage can be turned off.
    }
  });
}
try {
  const draft: unknown = JSON.parse(sessionStorage.getItem(DRAFT) ?? 'null');
  sessionStorage.removeItem(DRAFT);
  if (Array.isArray(draft)) fields.forEach((field, i) => (field.value ||= String(draft[i] ?? '')));
} catch (error) {
  console.warn('The message could not be brought back:', error);
}

for (const field of fields) {
  field.addEventListener('input', () => check(field));
  check(field); // Browsers may bring back what was typed before a reload.
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (send.ariaDisabled === 'true') return;
  const body = JSON.stringify(Object.fromEntries(new FormData(form)));
  note.removeAttribute('data-failed');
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
      fail(response.status === 429 ? root.dataset.busy! : root.dataset.failed!);
    }
  } catch {
    // The connection dropped. What was typed is still there to send again.
    fail(root.dataset.failed!);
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
