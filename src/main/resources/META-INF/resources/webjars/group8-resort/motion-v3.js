(() => {
  const form = document.querySelector('[data-group-book]');
  const estimate = document.querySelector('[data-group-estimate]');
  if (!form || !estimate) return;

  const choices = [...form.querySelectorAll('[data-group-room]')].map(row => ({
    row,
    checkbox: row.querySelector('[name="selectedRoom"]'),
    fields: row.querySelectorAll('[data-room-field]'),
    cents: BigInt(row.dataset.nightly.replace('.', ''))
  }));
  const nights = BigInt(form.dataset.nights);
  const member = form.dataset.member === 'true';
  const money = new Intl.NumberFormat('en', { style: 'currency', currency: 'CNY', currencyDisplay: 'code' });
  const display = cents => money.format(Number(cents) / 100);
  const count = estimate.querySelector('[data-group-count]');
  const charges = estimate.querySelector('[data-group-subtotal]');
  const savings = estimate.querySelector('[data-group-saving]');
  const total = estimate.querySelector('[data-group-total]');

  function update() {
    let selected = 0;
    let nightly = 0n;
    for (const { row, checkbox, fields, cents } of choices) {
      const checked = checkbox.checked;
      row.classList.toggle('is-selected', checked);
      for (const field of fields) {
        field.disabled = !checked;
        field.required = checked;
      }
      if (checked) {
        selected++;
        nightly += cents;
      }
    }
    for (const { checkbox } of choices) checkbox.disabled = selected >= 20 && !checkbox.checked;
    const subtotal = nightly * nights;
    const due = member ? (subtotal * 90n + 50n) / 100n : subtotal;
    count.textContent = selected;
    charges.textContent = display(subtotal);
    if (savings) savings.textContent = display(subtotal - due);
    total.textContent = display(due);
  }

  form.addEventListener('change', event => {
    if (event.target.name === 'selectedRoom') update();
  });
  window.addEventListener('pageshow', update);
  update();
  estimate.hidden = false;
})();
