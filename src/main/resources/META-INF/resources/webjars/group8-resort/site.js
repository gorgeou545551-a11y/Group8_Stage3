'use strict';

const searchForm = document.querySelector('[data-home-search]');
if (searchForm) {
  const checkIn = searchForm.elements.checkIn;
  const checkOut = searchForm.elements.checkOut;
  const picker = searchForm.elements.type;
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date());
  const part = name => Number(parts.find(item => item.type === name).value);
  const date = (year, month, day) => new Date(Date.UTC(year, month - 1, day)).toISOString().slice(0, 10);
  const nextDay = iso => {
    const [year, month, day] = iso.split('-').map(Number);
    return date(year, month, day + 1);
  };

  checkIn.min = date(part('year'), part('month'), part('day') + 1);
  if (!checkIn.value) checkIn.value = checkIn.min;
  const updateCheckout = () => {
    checkOut.min = nextDay(checkIn.value || checkIn.min);
    if (!checkOut.value || checkOut.value < checkOut.min) checkOut.value = checkOut.min;
  };
  checkIn.addEventListener('change', updateCheckout);
  updateCheckout();

  document.querySelectorAll('[data-room-type]').forEach(link => {
    link.addEventListener('click', () => {
      picker.value = link.dataset.roomType;
      window.requestAnimationFrame(() => checkIn.focus({ preventScroll: true }));
    });
  });
}


function wireRoomEditor(dialog) {
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const content = dialog.querySelector('[data-editor-content]');
  const title = dialog.querySelector('#room-editor-title');
  let request;
  let opener;
  dialog.addEventListener('close', () => {
    request?.abort();
    content.replaceChildren();
    opener?.focus({ preventScroll: true });
  });

  document.querySelectorAll('[data-room-editor-link]').forEach(link => {
    link.addEventListener('click', async event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      const controller = new AbortController();
      request = controller;
      title.textContent = link.textContent.trim() === 'Add room' ? 'Add room' : 'Edit room';
      const loading = document.createElement('p');
      loading.setAttribute('role', 'status');
      loading.textContent = 'Loading room form…';
      content.replaceChildren(loading);
      dialog.showModal();
      try {
        const response = await fetch(link.href, { signal: controller.signal, credentials: 'same-origin' });
        if (!response.ok || response.redirected) throw new Error('Room form unavailable');
        const page = new DOMParser().parseFromString(await response.text(), 'text/html');
        const form = page.querySelector('[data-room-editor]');
        if (!form) throw new Error('Room form missing');
        if (controller.signal.aborted) return;
        content.replaceChildren(document.importNode(form, true));
        content.querySelector('input[name="number"]')?.focus();
      } catch {
        if (controller.signal.aborted) return;
        dialog.close();
        window.location.assign(link.href);
      }
    });
  });
}

if (/^#(?:add-room|edit-room-\d+)$/.test(location.hash)) {
  document.getElementById(location.hash.slice(1))?.focus();
}

function wireRoomRemoval(dialog) {
  if (!dialog || typeof dialog.showModal !== 'function') return;
  let pendingForm;
  document.querySelectorAll('form[data-remove-room]').forEach(form => {
    form.addEventListener('submit', event => {
      event.preventDefault();
      pendingForm = form;
      dialog.querySelector('[data-remove-number]').textContent = form.dataset.removeRoom;
      dialog.showModal();
    });
  });
  dialog.addEventListener('close', () => { pendingForm = null; });
  dialog.querySelector('[data-confirm-remove]').addEventListener('click', () => {
    if (!pendingForm) return;
    const form = pendingForm;
    dialog.close();
    HTMLFormElement.prototype.submit.call(form);
  });
}

document.querySelectorAll('[data-close-dialog]').forEach(button => {
  button.addEventListener('click', () => button.closest('dialog').close());
});
wireRoomEditor(document.querySelector('#room-editor-dialog'));
wireRoomRemoval(document.querySelector('#room-remove-dialog'));
