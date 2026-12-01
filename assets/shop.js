/* SM Sport Performance: shop
   Products come from assets/products.js. There is no checkout server: like the job card,
   the basket is written out as an order message the customer sends on WhatsApp or by email,
   and we reply to confirm stock, postage and payment. */
(() => {
  'use strict';

  const SITE = window.SITE || {};
  const PRODUCTS = (window.PRODUCTS || []).filter((p) => p && /^[a-z0-9-]+$/i.test(p.id || ''));
  const CATEGORIES = window.SHOP_CATEGORIES || {};
  const FEATURED = window.SHOP_FEATURED || [];
  const byId = new Map(PRODUCTS.map((p) => [p.id, p]));

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const store = {
    get(key) { try { return window.localStorage.getItem(key); } catch (e) { return null; } },
    set(key, value) { try { window.localStorage.setItem(key, value); } catch (e) { /* storage blocked */ } },
  };

  const digits = (value) => String(value || '').replace(/\D/g, '');
  const waNumber = digits(SITE.whatsapp);
  const waLink = (text) => (waNumber ? `https://wa.me/${waNumber}${text ? `?text=${encodeURIComponent(text)}` : ''}` : '');

  const money = (amount) => new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);

  const escapeHtml = (value) => String(value == null ? '' : value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const copyToClipboard = (text) => (
    navigator.clipboard && navigator.clipboard.writeText
      ? navigator.clipboard.writeText(text)
      : Promise.reject(new Error('Clipboard unavailable'))
  );

  const selectText = (el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  };

  /* ---------- Product drawings (line art on a 64 × 64 grid) ---------- */

  const ART = {
    tee: '<path d="M23 9 9 16l4 11 6-2v30h26V25l6 2 4-11-14-7c-1 4.5-5 7.5-9 7.5S24 13.5 23 9z"/><path d="M27 30l5-5 5 5-5 9z" class="art-red"/>',
    hoodie: '<path d="M24 10c1-3.5 4.5-5.5 8-5.5s7 2 8 5.5l12 6 3 31h-7l-2-19v28H18V28l-2 19H9l3-31z"/><path d="M24 10c1.5 6 4.5 9 8 9s6.5-3 8-9M29 19v8M35 19v8"/><path d="M22 41h20l-3 8H25z" class="art-red"/>',
    cap: '<path d="M12 40a20 19 0 0 1 40 0z"/><path d="M52 40h6c2.5 0 2.5 5 0 5H12v-5"/><path d="M32 21v19M22 26c3 4 4.5 9 5 14" /><circle cx="32" cy="20" r="1.8"/><path d="M36 28l6 0-4 8h-6z" class="art-red"/>',
    stickers: '<path d="M22 22h32v24l-8 8H22z"/><path d="M46 54v-8h8"/><path d="M10 12h26v8M10 12v26h10"/><path d="M29 41l9-14h7l-9 14z" class="art-red"/>',
    keyring: '<circle cx="20" cy="20" r="11"/><path d="M27 27l6 6"/><path d="M33 31l22 0-8 24H25z" class="art-red"/><circle cx="36" cy="37" r="2.4"/>',
    freshener: '<path d="M32 4v12"/><path d="M32 16l15 18-15 26-15-26z"/><path d="M27 34l8-10 4 4-8 12z" class="art-red"/>',
    oil: '<path d="M18 20h20l9 9v29H18z"/><path d="M24 10h10v10H24z"/><path d="M47 33l9-5"/><path d="M18 34h29v14H18z" class="art-red"/>',
    fluid: '<path d="M24 14h16v8l5 6v30H19V28l5-6z"/><path d="M27 6h10v8H27z"/><path d="M32 33c-4 5-6 8-6 11a6 6 0 0 0 12 0c0-3-2-6-6-11z" class="art-red"/>',
    hose: '<path d="M8 22h16c8 0 12 4 12 12v2c0 7 4 10 10 10h10"/><path d="M8 32h16c2 0 2 2 2 4v2c0 12 8 18 20 18h10"/><path d="M14 18v18M50 42v18" class="art-red"/>',
    intercooler: '<path d="M10 18h44v28H10z"/><path d="M17 18v28M24 18v28M31 18v28M38 18v28M45 18v28"/><path d="M4 22h6M4 42h6M54 22h6M54 42h6" class="art-red"/>',
    coilover: '<path d="M27 4h10v14H27z"/><path d="M20 18h24"/><path d="M22 23l20 4-20 4 20 4-20 4 20 4" class="art-red"/><path d="M20 46h24"/><path d="M28 46v12h8V46"/>',
    wheel: '<circle cx="32" cy="32" r="24"/><circle cx="32" cy="32" r="5"/><path d="M32 37v19M27 31 9 27M37 31l18-4"/><path d="M29 8h6v6h-6z" class="art-red"/>',
    handbrake: '<path d="M34 54V26L48 10l5 4-12 15v25"/><path d="M24 54h24v6H24z"/><path d="M47 9l7 6" class="art-red"/><circle cx="41" cy="44" r="3" class="art-red"/>',
    hub: '<circle cx="32" cy="32" r="22"/><circle cx="32" cy="32" r="12" class="art-red"/><circle cx="32" cy="32" r="4"/><path d="M32 10v4M32 50v4M10 32h4M50 32h4"/>',
    chip: '<path d="M18 18h28v28H18z"/><path d="M24 10v8M32 10v8M40 10v8M24 46v8M32 46v8M40 46v8M10 24h8M10 32h8M10 40h8M46 24h8M46 32h8M46 40h8"/><path d="M34 22l-8 11h6l-3 9 9-12h-6z" class="art-red"/>',
    flag: '<path d="M14 58V6"/><path d="M14 8h36l-6 11 6 11H14"/><path d="M14 8h9v11h-9zM32 8h9v11h-9zM23 19h9v11h-9z" class="art-red"/>',
    align: '<path d="M14 12h10v40H14zM40 12h10v40H40z"/><path d="M24 32h16"/><path d="M19 6v6M45 6v6M19 52v6M45 52v6"/><path d="M8 32l6-4v8zM56 32l-6-4v8z" class="art-red"/>',
    voucher: '<path d="M6 18h52v9a5 5 0 0 0 0 10v9H6v-9a5 5 0 0 0 0-10z"/><path d="M42 18v28" stroke-dasharray="3 4"/><path d="M15 36l8-11h8l-8 11z" class="art-red"/>',
  };

  const artSvg = (name) => `<svg class="pcard__art" viewBox="0 0 64 64" aria-hidden="true" focusable="false">${ART[name] || ART.stickers}</svg>`;

  const STOCK = {
    in: { text: 'In stock', cls: 'is-in' },
    low: { text: 'Low stock', cls: 'is-low' },
    order: { text: 'Ordered in for you', cls: 'is-order' },
  };

  const priceFor = (product, optionIndex) => {
    const prices = product.option && product.option.prices;
    if (prices && optionIndex != null && typeof prices[optionIndex] === 'number') return prices[optionIndex];
    return typeof product.price === 'number' ? product.price : null;
  };

  const priceLabel = (product) => {
    const prices = product.option && product.option.prices;
    if (prices && prices.length) return `From ${money(Math.min(...prices))}`;
    return typeof product.price === 'number' ? money(product.price) : 'Price on request';
  };

  const mediaHtml = (product) => (product.image
    ? `<img class="pcard__photo" src="${escapeHtml(product.image)}" alt="" loading="lazy">`
    : artSvg(product.art));

  /* ---------- Product cards ---------- */

  const cardHtml = (product, featured) => {
    const stock = STOCK[product.stock] || STOCK.in;
    const category = CATEGORIES[product.category] || '';
    const option = product.option && Array.isArray(product.option.values) && product.option.values.length ? product.option : null;
    const optId = `opt-${product.id}${featured ? '-f' : ''}`;
    const tags = [
      `<span class="pcard__stock ${stock.cls}">${stock.text}</span>`,
      product.fitting ? '<span class="pcard__fit"><svg class="icon" aria-hidden="true"><use href="#i-service"></use></svg>Fitting available</span>' : '',
    ].join('');

    const buy = featured
      ? `<a class="service__link pcard__view" href="shop.html#${product.id}">View in shop <svg class="icon" aria-hidden="true"><use href="#i-arrow"></use></svg></a>`
      : `<div class="pcard__buy">
          ${option ? `
          <label class="pcard__opt" for="${optId}">
            <span>${escapeHtml(option.name || 'Option')}</span>
            <select id="${optId}" data-option>
              ${option.values.map((value, i) => `<option value="${i}">${escapeHtml(value)}</option>`).join('')}
            </select>
          </label>` : ''}
          <button class="btn btn--sm pcard__add" type="button" data-add="${product.id}">
            <svg class="icon" aria-hidden="true"><use href="#i-bag"></use></svg> Add to basket
          </button>
        </div>`;

    return `
      <article class="pcard bolted" id="${featured ? `f-${product.id}` : product.id}" data-category="${escapeHtml(product.category)}" aria-labelledby="t-${product.id}${featured ? '-f' : ''}">
        <div class="pcard__media">
          ${mediaHtml(product)}
          ${product.badge ? `<span class="pcard__badge">${escapeHtml(product.badge)}</span>` : ''}
        </div>
        <div class="pcard__body">
          <p class="pcard__cat">${escapeHtml(category)}</p>
          <h3 class="pcard__name" id="t-${product.id}${featured ? '-f' : ''}">${escapeHtml(product.name)}</h3>
          <p class="pcard__price" data-price>${priceLabel(product)}</p>
          <p class="pcard__blurb">${escapeHtml(product.blurb)}</p>
          <div class="pcard__tags">${tags}</div>
          ${buy}
        </div>
      </article>`;
  };

  // Home page: a few featured products linking through to the shop.
  $$('[data-shop-featured]').forEach((grid) => {
    const picks = FEATURED.map((id) => byId.get(id)).filter(Boolean);
    grid.innerHTML = picks.map((p) => cardHtml(p, true)).join('');
  });

  const grid = $('[data-shop-grid]');
  if (!grid) return;

  /* ---------- Shop page: tabs and grid ---------- */

  const tabs = $('[data-shop-tabs]');
  const count = $('[data-shop-count]');
  const tabList = [['all', 'Everything'], ...Object.entries(CATEGORIES)]
    .filter(([key]) => key === 'all' || PRODUCTS.some((p) => p.category === key));

  tabs.innerHTML = tabList.map(([key, label]) => {
    const n = key === 'all' ? PRODUCTS.length : PRODUCTS.filter((p) => p.category === key).length;
    return `<button class="chip" type="button" data-filter="${key}" aria-pressed="false">${escapeHtml(label)} <span class="chip__n">${n}</span></button>`;
  }).join('');

  grid.innerHTML = PRODUCTS.map((p) => cardHtml(p, false)).join('');

  const setFilter = (key, push) => {
    if (!tabList.some(([k]) => k === key)) key = 'all';
    $$('[data-filter]', tabs).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === key)));
    let shown = 0;
    $$('.pcard', grid).forEach((card) => {
      const show = key === 'all' || card.dataset.category === key;
      card.hidden = !show;
      if (show) shown += 1;
    });
    count.textContent = `${shown} ${shown === 1 ? 'product' : 'products'}`;
    if (push) {
      const url = key === 'all' ? window.location.pathname : `#${key}`;
      window.history.replaceState(null, '', url);
    }
  };

  tabs.addEventListener('click', (event) => {
    const button = event.target.closest('[data-filter]');
    if (button) setFilter(button.dataset.filter, true);
  });

  // shop.html#parts opens a tab; shop.html#coilovers jumps to that product.
  const fromHash = () => {
    const hash = decodeURIComponent(window.location.hash.slice(1));
    if (CATEGORIES[hash]) { setFilter(hash, false); return; }
    setFilter('all', false);
    const product = byId.get(hash);
    const card = product && document.getElementById(product.id);
    if (card) {
      card.classList.remove('is-flash');
      void card.offsetWidth;
      card.classList.add('is-flash');
      window.requestAnimationFrame(() => card.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' }));
    }
  };
  fromHash();
  window.addEventListener('hashchange', fromHash);

  // A red glow follows the pointer, like the service cards.
  $$('.pcard', grid).forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      card.style.setProperty('--my', `${event.clientY - rect.top}px`);
    });
  });

  // Variant prices (e.g. gift voucher values) update the price as you choose.
  $$('[data-option]', grid).forEach((select) => {
    const card = select.closest('.pcard');
    const product = byId.get(card.id);
    if (!product.option.prices) return;
    const update = () => { $('[data-price]', card).textContent = money(priceFor(product, Number(select.value))); };
    select.addEventListener('change', update);
    update();
  });

  /* ---------- Basket ---------- */

  const KEY = 'smsp-basket';
  let basket = [];
  try {
    const saved = JSON.parse(store.get(KEY) || '[]');
    if (Array.isArray(saved)) {
      basket = saved.filter((line) => line && byId.has(line.id) && line.qty > 0).map((line) => ({
        id: line.id,
        opt: Number.isInteger(line.opt) ? line.opt : null,
        qty: Math.min(99, Math.max(1, Math.floor(line.qty))),
      }));
    }
  } catch (e) { basket = []; }

  const save = () => store.set(KEY, JSON.stringify(basket));
  const lineKey = (line) => `${line.id}:${line.opt == null ? '' : line.opt}`;
  const lineOption = (line) => {
    const product = byId.get(line.id);
    return product.option && line.opt != null ? product.option.values[line.opt] : '';
  };
  const linePrice = (line) => priceFor(byId.get(line.id), line.opt);
  const itemCount = () => basket.reduce((sum, line) => sum + line.qty, 0);
  const subtotal = () => basket.reduce((sum, line) => sum + (linePrice(line) || 0) * line.qty, 0);
  const hasUnpriced = () => basket.some((line) => linePrice(line) == null);

  const drawer = $('#basket');
  const list = $('#basket-list', drawer);
  const empty = $('#basket-empty', drawer);
  const totals = $('#basket-totals', drawer);
  const viewItems = $('#basket-items', drawer);
  const viewOrder = $('#basket-order', drawer);
  const viewReady = $('#basket-ready', drawer);
  const toast = $('#toast');
  const counters = $$('[data-basket-count]');
  let opener = null;

  const showView = (view) => {
    [viewItems, viewOrder, viewReady].forEach((v) => { v.hidden = v !== view; });
    const focusTarget = view === viewItems ? $('.basket__close', drawer) : $('h3', view);
    if (focusTarget) focusTarget.focus({ preventScroll: true });
    $('.basket__scroll', drawer).scrollTop = 0;
  };

  const render = () => {
    const n = itemCount();
    counters.forEach((el) => {
      el.textContent = String(n);
      el.hidden = n === 0;
    });
    $$('[data-basket-open]').forEach((b) => b.setAttribute('aria-label', `Basket, ${n} ${n === 1 ? 'item' : 'items'}`));

    empty.hidden = n > 0;
    totals.hidden = n === 0;
    list.innerHTML = basket.map((line, i) => {
      const product = byId.get(line.id);
      const option = lineOption(line);
      const price = linePrice(line);
      return `
        <li class="bline">
          <div class="bline__media">${mediaHtml(product)}</div>
          <div class="bline__info">
            <p class="bline__name">${escapeHtml(product.name)}</p>
            ${option ? `<p class="bline__opt">${escapeHtml(product.option.name || 'Option')}: ${escapeHtml(option)}</p>` : ''}
            <div class="qty" role="group" aria-label="Quantity of ${escapeHtml(product.name)}">
              <button type="button" data-qty="${i}" data-step="-1" aria-label="One fewer"><svg class="icon" aria-hidden="true"><use href="#i-minus"></use></svg></button>
              <span aria-live="polite">${line.qty}</span>
              <button type="button" data-qty="${i}" data-step="1" aria-label="One more"><svg class="icon" aria-hidden="true"><use href="#i-plus"></use></svg></button>
            </div>
          </div>
          <div class="bline__end">
            <p class="bline__price">${price == null ? 'POA' : money(price * line.qty)}</p>
            <button class="bline__remove" type="button" data-remove="${i}">Remove</button>
          </div>
        </li>`;
    }).join('');

    $('#basket-subtotal', drawer).textContent = money(subtotal());
    $('#basket-poa', drawer).hidden = !hasUnpriced();
    $('#to-order', drawer).disabled = n === 0;
  };

  let toastTimer = null;
  const showToast = (text) => {
    $('#toast-text', toast).textContent = text;
    toast.hidden = false;
    toast.classList.remove('is-in');
    void toast.offsetWidth;
    toast.classList.add('is-in');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-in'), 3200);
  };

  grid.addEventListener('click', (event) => {
    const button = event.target.closest('[data-add]');
    if (!button) return;
    const product = byId.get(button.dataset.add);
    const select = $('[data-option]', button.closest('.pcard'));
    const opt = select ? Number(select.value) : null;
    const key = lineKey({ id: product.id, opt });
    const existing = basket.find((line) => lineKey(line) === key);
    if (existing) existing.qty = Math.min(99, existing.qty + 1);
    else basket.push({ id: product.id, opt, qty: 1 });
    save();
    render();
    const option = opt != null ? ` (${product.option.values[opt]})` : '';
    showToast(`${product.name}${option} added`);
    button.classList.remove('is-added');
    void button.offsetWidth;
    button.classList.add('is-added');
  });

  list.addEventListener('click', (event) => {
    const qtyButton = event.target.closest('[data-qty]');
    const removeButton = event.target.closest('[data-remove]');
    if (qtyButton) {
      const line = basket[Number(qtyButton.dataset.qty)];
      line.qty = Math.min(99, line.qty + Number(qtyButton.dataset.step));
      if (line.qty < 1) basket.splice(basket.indexOf(line), 1);
    } else if (removeButton) {
      basket.splice(Number(removeButton.dataset.remove), 1);
    } else {
      return;
    }
    save();
    render();
    if (!basket.length) $('.basket__close', drawer).focus();
  });

  const openBasket = (button) => {
    opener = button || null;
    showView(viewItems);
    if (typeof drawer.showModal === 'function') drawer.showModal();
    else drawer.setAttribute('open', '');
    $('.basket__close', drawer).focus();
  };
  const closeBasket = () => {
    if (typeof drawer.close === 'function') drawer.close();
    else drawer.removeAttribute('open');
  };

  $$('[data-basket-open]').forEach((b) => b.addEventListener('click', (event) => {
    event.preventDefault();
    openBasket(b);
  }));
  $('#toast-open', toast).addEventListener('click', () => openBasket(null));
  $('.basket__close', drawer).addEventListener('click', closeBasket);
  $('#keep-shopping', drawer).addEventListener('click', closeBasket);
  drawer.addEventListener('click', (event) => { if (event.target === drawer) closeBasket(); });
  drawer.addEventListener('close', () => { if (opener) opener.focus(); });

  /* ---------- Order card ---------- */

  const form = $('#order-form', drawer);
  const delivery = $('#o-postcode-field', form);
  const fields = {
    name: { el: $('#o-name', form), error: $('#o-name-error', form), check: (v) => v.trim().length >= 2 },
    phone: { el: $('#o-phone', form), error: $('#o-phone-error', form), check: (v) => digits(v).length >= 10 },
    email: { el: $('#o-email', form), error: $('#o-email-error', form), check: (v) => !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) },
    postcode: {
      el: $('#o-postcode', form),
      error: $('#o-postcode-error', form),
      check: (v) => !$('#o-deliver', form).checked || /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i.test(v.trim()),
    },
  };
  const setFieldState = (field, ok) => {
    field.el.classList.toggle('is-invalid', !ok);
    if (ok) field.el.removeAttribute('aria-invalid');
    else field.el.setAttribute('aria-invalid', 'true');
    field.error.hidden = ok;
  };
  Object.values(fields).forEach((field) => field.el.addEventListener('input', () => {
    if (field.el.classList.contains('is-invalid')) setFieldState(field, field.check(field.el.value));
  }));
  $$('input[name="handover"]', form).forEach((radio) => radio.addEventListener('change', () => {
    delivery.hidden = !$('#o-deliver', form).checked;
    if (delivery.hidden) setFieldState(fields.postcode, true);
  }));
  fields.postcode.el.addEventListener('input', () => {
    const el = fields.postcode.el;
    const caret = el.selectionStart;
    el.value = el.value.toUpperCase();
    if (caret !== null) el.setSelectionRange(caret, caret);
  });

  $('#to-order', drawer).addEventListener('click', () => { if (basket.length) showView(viewOrder); });
  $('#back-to-basket', drawer).addEventListener('click', () => showView(viewItems));
  $('#edit-order', drawer).addEventListener('click', () => showView(viewOrder));

  let orderText = '';
  const preview = $('#order-preview', drawer);
  const copyStatus = $('#order-copy-status', drawer);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    let firstProblem = null;
    ['name', 'phone', 'email', 'postcode'].forEach((key) => {
      const field = fields[key];
      const ok = field.check(field.el.value);
      setFieldState(field, ok);
      if (!ok && !firstProblem) firstProblem = field.el;
    });
    if (firstProblem) { firstProblem.focus(); return; }

    const parts = Object.fromEntries(
      new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', hourCycle: 'h23', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
        .formatToParts(new Date()).map((p) => [p.type, p.value]),
    );
    const orderNo = `SMSP-ORD-${parts.month}${parts.day}-${parts.hour}${parts.minute}`;
    const deliver = $('#o-deliver', form).checked;
    const notes = $('#o-notes', form).value.trim();

    const lines = [`SHOP ORDER ${orderNo}`, ''];
    basket.forEach((line) => {
      const product = byId.get(line.id);
      const option = lineOption(line);
      const price = linePrice(line);
      lines.push(`${line.qty} × ${product.name}${option ? ` (${option})` : ''}: ${price == null ? 'price on request' : money(price * line.qty)}`);
    });
    lines.push('', `Subtotal: ${money(subtotal())}${hasUnpriced() ? ' + items on request' : ''}`);
    lines.push(deliver ? `Delivery to: ${fields.postcode.el.value.trim().toUpperCase()} (please quote postage)` : 'Collect from the workshop');
    if (notes) lines.push(`Notes: ${notes}`);
    lines.push('', `Name: ${fields.name.el.value.trim()}`, `Phone: ${fields.phone.el.value.trim()}`);
    if (fields.email.el.value.trim()) lines.push(`Email: ${fields.email.el.value.trim()}`);
    orderText = lines.join('\n');

    preview.textContent = orderText;
    const wa = $('#order-wa', drawer);
    if (waNumber) wa.href = waLink(orderText.replace(/^SHOP ORDER (.+)$/m, '*SHOP ORDER $1*'));
    wa.hidden = !waNumber;
    $('#order-mail', drawer).href = `mailto:${SITE.email || ''}?subject=${encodeURIComponent(`Shop order ${orderNo}`)}&body=${encodeURIComponent(orderText)}`;
    copyStatus.textContent = '';
    showView(viewReady);
  });

  $('#order-copy', drawer).addEventListener('click', () => {
    copyToClipboard(orderText)
      .then(() => { copyStatus.textContent = 'Copied. Paste it into a message to us.'; })
      .catch(() => {
        selectText(preview);
        copyStatus.textContent = 'Text selected. Press Ctrl+C (Cmd+C on a Mac) to copy it.';
      });
  });

  // Once the order is sent, offer to clear the basket.
  $('#order-clear', drawer).addEventListener('click', () => {
    basket = [];
    save();
    render();
    form.reset();
    delivery.hidden = true;
    closeBasket();
    showToast('Basket cleared. Thanks for your order!');
  });

  render();
})();
