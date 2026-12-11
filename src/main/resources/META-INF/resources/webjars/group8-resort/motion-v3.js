(() => {
  const carousel = document.querySelector('[data-membership-carousel]');
  if (!carousel) return;

  const deck = carousel.querySelector('[data-membership-deck]');
  const track = carousel.querySelector('[data-membership-picker]');
  const controls = carousel.querySelector('[data-membership-controls]');
  const announcement = carousel.querySelector('[data-membership-announcement]');
  const cards = [...track.children];
  const tabs = [...controls.querySelectorAll('[role="tab"]')];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const wrap = index => (index + cards.length) % cards.length;
  let selected = Math.max(0, cards.findIndex(card => card.hash === location.hash));
  let slide, touch, lastSwipe = -Infinity;

  function renderDeck() {
    const ring = [-2, -1, 0, 1, 2].map(offset => {
      const card = cards[wrap(selected + offset)];
      if (Math.abs(offset) < 2) {
        card.toggleAttribute('data-centered', offset === 0);
        return card;
      }
      const buffer = card.cloneNode(true);
      buffer.removeAttribute('data-centered');
      buffer.removeAttribute('data-tilt');
      buffer.inert = true;
      return buffer;
    });
    track.replaceChildren(...ring);
  }

  function updatePanels() {
    tabs.forEach((tab, i) => {
      const active = selected === i;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[i].hidden = !active;
    });
    announcement.textContent = tabs[selected].getAttribute('aria-label');
  }

  function select(index) {
    if (index === selected) return;
    if (slide) {
      slide.cancel();
      slide = null;
      renderDeck();
    }
    const direction = index === wrap(selected + 1) ? 1 : -1;
    selected = index;
    updatePanels();
    if (reduced.matches) {
      renderDeck();
      return;
    }
    const current = track.children[2];
    const next = track.children[2 + direction];
    const distance = next.offsetLeft - current.offsetLeft;
    current.removeAttribute('data-centered');
    next.setAttribute('data-centered', '');
    const animation = track.animate(
      [{ transform: 'translateX(0)' }, { transform: `translateX(${-distance}px)` }],
      { duration: 420, easing: 'cubic-bezier(.22,.75,.25,1)' }
    );
    slide = animation;
    animation.finished.then(() => {
      renderDeck();
      slide = null;
    }, () => {});
  }

  cards.forEach((card, index) => {
    card.tabIndex = -1;
    card.addEventListener('click', event => {
      event.preventDefault();
      if (performance.now() - lastSwipe > 350) select(index);
    });
  });
  controls.querySelectorAll('[data-membership-step]').forEach(button => {
    button.addEventListener('click', () => select(wrap(selected + Number(button.dataset.membershipStep))));
  });
  tabs.forEach((tab, index) => {
    const panel = panels[index];
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    panel.tabIndex = 0;
    tab.addEventListener('click', () => select(index));
    tab.addEventListener('keydown', event => {
      const keys = { ArrowLeft: wrap(index - 1), ArrowRight: wrap(index + 1), Home: 0, End: tabs.length - 1 };
      if (!Object.hasOwn(keys, event.key)) return;
      event.preventDefault();
      const next = keys[event.key];
      select(next);
      tabs[next].focus();
    });
  });
  deck.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch' && event.isPrimary) touch = { x: event.clientX, y: event.clientY };
  });
  deck.addEventListener('pointerup', event => {
    if (!touch || !event.isPrimary) return;
    const dx = event.clientX - touch.x;
    const dy = event.clientY - touch.y;
    touch = null;
    if (Math.abs(dx) < 35 || Math.abs(dx) < 1.2 * Math.abs(dy)) return;
    lastSwipe = performance.now();
    select(wrap(selected + (dx < 0 ? 1 : -1)));
  });
  deck.addEventListener('pointercancel', () => { touch = null; });
  carousel.classList.add('carousel-ready');
  carousel.setAttribute('aria-roledescription', 'carousel');
  controls.hidden = false;
  renderDeck();
  updatePanels();
})();

(() => {
  const form = document.querySelector('[data-group-book]');
  const estimate = document.querySelector('[data-group-estimate]');
  if (!form || !estimate) return;

  const choices = [...form.querySelectorAll('[data-group-room]')].map(row => ({
    row,
    checkbox: row.querySelector('[name="selectedRoom"]'),
    category: row.dataset.category,
    cents: BigInt(row.dataset.nightly.replace('.', ''))
  }));
  for (const choice of choices) {
    choice.guestDetails = document.getElementById('room-guests-' + choice.checkbox.value);
    choice.fields = choice.guestDetails.querySelectorAll('[data-room-field]');
  }
  const nights = BigInt(form.dataset.nights);
  const member = form.dataset.member === 'true';
  const money = new Intl.NumberFormat('en', { style: 'currency', currency: 'CNY', currencyDisplay: 'code' });
  const display = cents => money.format(Number(cents) / 100);
  const count = estimate.querySelector('[data-group-count]');
  const charges = estimate.querySelector('[data-group-subtotal]');
  const savings = estimate.querySelector('[data-group-saving]');
  const total = estimate.querySelector('[data-group-total]');
  const empty = form.querySelector('[data-no-selected]');
  const mobile = document.querySelector('[data-group-mobile-summary]');
  const mobileTotal = mobile.querySelector('[data-group-mobile-total]');
  const mobileBreakdown = mobile.querySelector('[data-group-mobile-breakdown]');
  const dates = document.querySelector('[data-group-dates]');
  const quantityPanel = form.querySelector('[data-group-quantity]');
  const categories = quantityPanel.querySelector('[data-room-category]');
  const quantity = quantityPanel.querySelector('[data-room-quantity]');
  const limit = 20;
  const roomGroups = new Map();
  for (const choice of choices) {
    if (!roomGroups.has(choice.category)) {
      roomGroups.set(choice.category, []);
      categories.add(new Option(choice.category, choice.category));
    }
    roomGroups.get(choice.category).push(choice);
  }
  function updateQuantity() {
    const group = roomGroups.get(categories.value);
    const outsideGroup = choices.filter(choice => choice.category !== categories.value && choice.checkbox.checked).length;
    quantity.max = Math.min(group.length, limit - outsideGroup);
    quantity.value = group.filter(choice => choice.checkbox.checked).length;
  }

  function update() {
    let selected = 0;
    let nightly = 0n;
    for (const { row, checkbox, guestDetails, fields, cents } of choices) {
      const checked = checkbox.checked;
      row.classList.toggle('is-selected', checked);
      guestDetails.hidden = !checked;
      for (const field of fields) {
        field.disabled = !checked;
        field.required = checked;
      }
      if (checked) {
        selected++;
        nightly += cents;
      }
    }
    for (const { checkbox } of choices) checkbox.disabled = selected >= limit && !checkbox.checked;
    const subtotal = nightly * nights;
    const due = member ? (subtotal * 90n + 50n) / 100n : subtotal;
    count.textContent = selected;
    charges.textContent = display(subtotal);
    if (savings) savings.textContent = display(subtotal - due);
    total.textContent = display(due);
    empty.hidden = selected !== 0;
    mobile.hidden = selected === 0;
    mobileTotal.textContent = selected + (selected === 1 ? ' room' : ' rooms') + ' · ' + display(due) + ' estimated';
    mobileBreakdown.textContent = nights.toString() + (nights === 1n ? ' night · ' : ' nights · ') + display(subtotal) + ' room charges'
      + (member ? ' · ' + display(subtotal - due) + ' member savings' : '');
    updateQuantity();
    form.querySelector('[type="submit"]').disabled = selected === 0;
  }

  quantityPanel.querySelector('[data-apply-quantity]').addEventListener('click', () => {
    if (!quantity.value || !quantity.reportValidity()) return;
    const group = roomGroups.get(categories.value);
    const preferred = [...group.filter(choice => choice.checkbox.checked), ...group.filter(choice => !choice.checkbox.checked)];
    preferred.forEach((choice, index) => {
      choice.checkbox.checked = index < quantity.valueAsNumber;
    });
    update();
  });
  categories.addEventListener('change', updateQuantity);
  dates.addEventListener('submit', () => {
    dates.querySelectorAll('[name="selectedRoom"]').forEach(input => input.remove());
    for (const { checkbox } of choices) {
      if (!checkbox.checked) continue;
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = 'selectedRoom';
      input.value = checkbox.value;
      dates.append(input);
    }
  });
  form.addEventListener('change', event => {
    if (event.target.name !== 'selectedRoom') return;
    categories.value = event.target.closest('[data-group-room]').dataset.category;
    update();
  });
  window.addEventListener('pageshow', update);
  window.visualViewport?.addEventListener('resize', () => {
    mobile.classList.toggle('keyboard-open', innerHeight - window.visualViewport.height > 140);
  });
  update();
  quantityPanel.hidden = false;
  estimate.hidden = false;
})();

(() => {
  const search = document.querySelector('[data-catalogue-search]');
  if (!search) return;

  const { checkIn, checkOut } = search.elements;
  const stayLength = search.querySelector('[data-catalogue-nights]');
  const updateStayLength = () => {
    const nights = (checkOut.valueAsNumber - checkIn.valueAsNumber) / 86_400_000;
    stayLength.textContent = nights > 0 ? nights + (nights === 1 ? ' night' : ' nights') : '';
  };
  checkIn.addEventListener('input', updateStayLength);
  checkOut.addEventListener('input', updateStayLength);

  const selection = document.querySelector('[data-room-selection]');
  if (!selection) return;

  const storeKey = 'resort.room-selection:' + new URL(search.action).pathname;
  const datesKey = form => form.elements.checkIn.value + '/' + form.elements.checkOut.value;
  const dates = datesKey(selection);
  const inputs = [...document.querySelectorAll('input[type="checkbox"][form="room-selection"]')];
  const count = selection.querySelector('[data-selection-count]');
  const clear = selection.querySelector('[data-selection-clear]');
  const button = selection.querySelector('[type="submit"]');
  const load = () => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storeKey));
      if (saved?.dates === dates && Array.isArray(saved.rooms)) return saved.rooms;
    } catch {
      // The current page can still track selections when storage is unavailable.
    }
    return [];
  };
  const save = key => {
    try {
      sessionStorage.setItem(storeKey, JSON.stringify({ dates: key, rooms: [...picked] }));
    } catch {
      // The submitted form remains authoritative when storage is unavailable.
    }
  };
  let picked = new Set(load());

  function render() {
    const offScreen = new Set(picked);
    for (const input of inputs) {
      input.checked = picked.has(input.value);
      input.disabled = !input.checked && picked.size >= 20;
      offScreen.delete(input.value);
    }
    selection.querySelectorAll('[data-retained-room]').forEach(input => input.remove());
    for (const id of offScreen) {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = 'selectedRoom';
      input.value = id;
      input.dataset.retainedRoom = '';
      selection.append(input);
    }
    count.hidden = false;
    count.textContent = picked.size
      ? picked.size + (picked.size === 1 ? ' room selected' : ' rooms selected') +
        (offScreen.size ? ' · ' + offScreen.size + ' outside these results' : '')
      : 'Select one or more available rooms.';
    button.textContent = picked.size ? 'Continue to guest details' : 'Choose rooms';
    clear.hidden = picked.size === 0;
  }
  for (const input of inputs) {
    input.addEventListener('change', () => {
      if (input.checked) picked.add(input.value);
      else picked.delete(input.value);
      save(dates);
      render();
    });
  }
  clear.addEventListener('click', () => {
    picked.clear();
    save(dates);
    render();
    button.focus();
  });
  search.addEventListener('submit', () => save(datesKey(search)));
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    picked = new Set(load());
    render();
  });
  render();
})();
