/**
 * Escape Sreemangal — Public Website Application Logic
 * Reads live state from EscapeStore (products.js + localStorage)
 * so any toggle, price update, photo upload, or social link change
 * made in admin.html reflects immediately here.
 */

(function () {
  let state = EscapeStore.load();
  let currentResortFilter = 'all';

  // Current calculator selection
  const booking = {
    resortId: '',
    checkIn: '',
    nights: 2,
    rooms: 1,
    guests: 2,
    transfer: 'none', // 'none' | 'pickup' | 'dropoff' | 'both'
    jeep: 'none', // 'none' | 'halfDay' | 'fullDay'
    guide: false,
    manipuriFood: false,
    manipuriShop: false
  };

  let lastSavedSummary = '';
  let lastWhatsAppUrl = '#';
  let galleryResortId = '';
  let galleryPhotos = [];
  let galleryIndex = 0;

  // DOM helpers
  const $ = (id) => document.getElementById(id);

  function showToast(message) {
    const toast = $('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2800);
  }

  function toISODate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function addDays(isoDate, days) {
    const dt = new Date(isoDate + 'T00:00:00');
    dt.setDate(dt.getDate() + days);
    return toISODate(dt);
  }

  function formatDisplayDate(isoDate) {
    if (!isoDate) return '';
    const dt = new Date(isoDate + 'T00:00:00');
    if (Number.isNaN(dt.getTime())) return isoDate;
    return dt.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }

  function initDefaultDates() {
    const today = new Date();
    const checkInDate = new Date(today);
    checkInDate.setDate(today.getDate() + 3);
    const checkOutDate = new Date(checkInDate);
    checkOutDate.setDate(checkInDate.getDate() + 2);

    const checkInISO = toISODate(checkInDate);
    const checkOutISO = toISODate(checkOutDate);
    const todayISO = toISODate(today);

    booking.checkIn = checkInISO;
    booking.nights = 2;

    if ($('searchCheckIn')) {
      $('searchCheckIn').min = todayISO;
      $('searchCheckIn').value = checkInISO;
    }
    if ($('searchCheckOut')) {
      $('searchCheckOut').min = addDays(todayISO, 1);
      $('searchCheckOut').value = checkOutISO;
    }
    if ($('calcCheckIn')) {
      $('calcCheckIn').min = todayISO;
      $('calcCheckIn').value = checkInISO;
    }
  }

  function sanitizeSelectionAgainstAvailability() {
    // Ensure selected resort exists and is available; otherwise pick first available
    const selectedResort = state.resorts.find((r) => r.id === booking.resortId);
    if (!selectedResort || !selectedResort.available) {
      const firstAvailable = state.resorts.find((r) => r.available);
      booking.resortId = firstAvailable ? firstAvailable.id : '';
    }

    const exp = state.experiences;

    // Transfer
    if (!exp.transfer.available) {
      booking.transfer = 'none';
    } else if (booking.transfer !== 'none') {
      const opt = exp.transfer.options[booking.transfer];
      if (!opt || !opt.available) booking.transfer = 'none';
    }

    // Jeep
    if (!exp.jeep.available) {
      booking.jeep = 'none';
    } else if (booking.jeep !== 'none') {
      const opt = exp.jeep.options[booking.jeep];
      if (!opt || !opt.available) booking.jeep = 'none';
    }

    // Guide (requires available guide AND a jeep tour if requiresJeep is true)
    if (!exp.guide.available || (exp.guide.requiresJeep && booking.jeep === 'none')) {
      booking.guide = false;
    }

    // Manipuri Food
    if (!exp.manipuriFood.available) {
      booking.manipuriFood = false;
    }

    // Manipuri Shop Visit
    if (!exp.manipuriShop.available || booking.jeep === 'none') {
      booking.manipuriShop = false;
    }
  }

  function renderBrandingAndSettings() {
    const s = state.settings;
    document.title = `${s.brandName} — Curated Stays & Local Experiences`;

    $('navBrandName').textContent = s.brandName;
    $('footerBrandName').textContent = s.brandName;
    $('heroBadge').textContent = s.heroBadge || 'Local Travel Concierge · Sreemangal';
    $('heroHeadline').textContent = s.heroHeadline;
    $('heroSubheadline').textContent = s.heroSubheadline;

    const heroImg = $('heroBgImage');
    if (heroImg && s.heroImage) {
      heroImg.src = s.heroImage;
    }

    $('summaryAdvanceNote').textContent =
      s.advanceNote || 'No payment is charged now. Our local team confirms availability first.';
    $('howItWorksPayment').textContent =
      `We confirm real-time room and vehicle availability with our partners, then share bKash (${s.bkashNumber}) or Nagad (${s.nagadNumber}) details to hold your reservation.`;

    $('footerNote').textContent = s.footerNote || s.tagline;
    $('footerAddress').textContent = s.address;
    $('footerPhone').textContent = s.phoneDisplay;
    $('footerEmail').textContent = s.email;
    $('footerCopyright').textContent = `${new Date().getFullYear()} ${s.brandName}. All rights reserved.`;

    // WhatsApp & Direct Call links
    const waDigits = EscapeStore.sanitizePhone(s.whatsappNumber) || '8801341007521';
    const callHrefDigits = s.callNumber
      ? String(s.callNumber).replace(/[^\d+]/g, '')
      : '+' + waDigits;
    const waDirect = `https://wa.me/${waDigits}?text=${encodeURIComponent(
      `Hello ${s.brandName}, I have a question about planning a trip to Sreemangal.`
    )}`;
    const callHref = `tel:${callHrefDigits}`;
    $('whatsappFab').href = waDirect;
    if ($('callFab')) $('callFab').href = callHref;

    // Footer monochrome social links (no brand colors)
    const socialList = $('footerSocialLinks');
    const iconFb = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>`;
    const iconIg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>`;
    const iconWa = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`;
    const iconPhone = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`;

    const links = [];
    if (s.facebookUrl) {
      links.push(`<li><a class="footer-social-link" href="${EscapeStore.escapeHTML(s.facebookUrl)}" target="_blank" rel="noopener"><span class="footer-social-icon">${iconFb}</span><span>${EscapeStore.escapeHTML(s.facebookHandle || 'Escape Sreemangal')}</span></a></li>`);
    }
    if (s.instagramUrl) {
      links.push(`<li><a class="footer-social-link" href="${EscapeStore.escapeHTML(s.instagramUrl)}" target="_blank" rel="noopener"><span class="footer-social-icon">${iconIg}</span><span>${EscapeStore.escapeHTML(s.instagramHandle || '@escape_sreemangal_')}</span></a></li>`);
    }
    links.push(`<li><a class="footer-social-link" href="${waDirect}" target="_blank" rel="noopener"><span class="footer-social-icon">${iconWa}</span><span>WhatsApp: ${EscapeStore.escapeHTML(s.phoneDisplay)}</span></a></li>`);
    links.push(`<li><a class="footer-social-link" href="${EscapeStore.escapeHTML(callHref)}"><span class="footer-social-icon">${iconPhone}</span><span>Direct Call: ${EscapeStore.escapeHTML(s.phoneDisplay)}</span></a></li>`);
    socialList.innerHTML = links.join('');

    // Top Notice Bar (first active update)
    const activeUpdates = state.updates.filter((u) => u.active);
    const noticeBar = $('noticeBar');
    if (activeUpdates.length > 0) {
      const latest = activeUpdates[0];
      noticeBar.hidden = false;
      noticeBar.innerHTML = `<strong>${EscapeStore.escapeHTML(latest.tag || 'Update')}:</strong> ${EscapeStore.escapeHTML(latest.title)} <a href="#updatesSection">Read more</a>`;
    } else {
      noticeBar.hidden = true;
    }
  }

  function renderResorts() {
    const grid = $('resortGrid');
    let list = state.resorts.slice();

    if (currentResortFilter === 'available') {
      list = list.filter((r) => r.available);
    } else if (currentResortFilter === 'under6000') {
      list = list.filter((r) => Number(r.nightlyRate) < 6000);
    }

    if (list.length === 0) {
      grid.innerHTML = `<div class="empty-state" style="grid-column: 1 / -1;">No partner resorts match this filter right now.</div>`;
      return;
    }

    grid.innerHTML = list
      .map((resort) => {
        const isSelected = resort.available && booking.resortId === resort.id;
        const badgeHTML = !resort.available
          ? `<span class="resort-badge is-unavailable">Not Available Right Now</span>`
          : isSelected
          ? `<span class="resort-badge is-selected">Selected</span>`
          : `<span class="resort-badge">${EscapeStore.escapeHTML(resort.area)}</span>`;

        const amenitiesHTML = (resort.amenities || [])
          .slice(0, 4)
          .map((a) => `<span class="amenity-tag">${EscapeStore.escapeHTML(a)}</span>`)
          .join('');

        const photos = getResortPhotos(resort);

        return `
          <article class="resort-card ${isSelected ? 'is-selected' : ''} ${!resort.available ? 'is-unavailable' : ''}">
            <div class="resort-media">
              <button
                type="button"
                class="resort-media-btn"
                data-open-gallery="${EscapeStore.escapeHTML(resort.id)}"
                aria-label="View photos of ${EscapeStore.escapeHTML(resort.name)}"
              >
                <img src="${EscapeStore.escapeHTML(resort.image)}" alt="${EscapeStore.escapeHTML(resort.name)}" loading="lazy" />
                ${badgeHTML}
                <span class="resort-photo-count">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <circle cx="8.5" cy="10.5" r="1.5" />
                    <path d="m21 15-4.5-4.5L7 19" />
                  </svg>
                  ${photos.length} Photo${photos.length > 1 ? 's' : ''}
                </span>
              </button>
            </div>
            <div class="resort-body">
              <div class="resort-area">${EscapeStore.escapeHTML(resort.area)} · Up to ${Number(resort.maxGuests || 3)} guests/room</div>
              <h3 class="resort-name">
                <button type="button" class="resort-name-btn" data-open-gallery="${EscapeStore.escapeHTML(resort.id)}">
                  ${EscapeStore.escapeHTML(resort.name)}
                </button>
              </h3>
              ${resort.roomName ? `<div style="font-size:12.5px;font-weight:500;color:var(--forest);margin:-4px 0 8px;">Room: ${EscapeStore.escapeHTML(resort.roomName)}</div>` : ''}
              <p class="resort-desc">${EscapeStore.escapeHTML(resort.description || '')}</p>
              <button type="button" class="resort-view-link" data-open-gallery="${EscapeStore.escapeHTML(resort.id)}">
                View photos & details
              </button>
              <div class="amenity-list">${amenitiesHTML}</div>
              <div class="resort-footer">
                <div class="price-block">
                  <span class="price-value">${EscapeStore.formatBDT(resort.nightlyRate)}</span>
                  <span class="price-unit">per room / night</span>
                </div>
                <button
                  type="button"
                  class="btn ${isSelected ? 'btn-primary' : 'btn-secondary'} btn-sm"
                  data-select-resort="${EscapeStore.escapeHTML(resort.id)}"
                  ${!resort.available ? 'disabled' : ''}
                >
                  ${!resort.available ? 'Unavailable' : isSelected ? 'Selected' : 'Select Resort'}
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    grid.querySelectorAll('[data-open-gallery]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-open-gallery');
        openResortGallery(id);
      });
    });

    grid.querySelectorAll('[data-select-resort]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-select-resort');
        const target = state.resorts.find((r) => r.id === id);
        if (!target || !target.available) return;
        booking.resortId = id;
        renderResorts();
        renderCalculator();
        $('calculator').scrollIntoView({ behavior: 'smooth', block: 'start' });
        showToast(`${target.name} selected in your trip estimate.`);
      });
    });
  }

  function renderExperiences() {
    const grid = $('experienceGrid');
    const exp = state.experiences;

    const transferAvailable =
      exp.transfer.available &&
      (exp.transfer.options.pickup.available ||
        exp.transfer.options.dropoff.available ||
        exp.transfer.options.both.available);

    const jeepAvailable =
      exp.jeep.available &&
      (exp.jeep.options.halfDay.available || exp.jeep.options.fullDay.available);

    const cards = [
      {
        tag: 'Arrival & Departure',
        title: exp.transfer.title,
        desc: exp.transfer.description,
        image: exp.transfer.image,
        available: transferAvailable,
        rates: [
          {
            label: exp.transfer.options.pickup.label,
            value: EscapeStore.formatBDT(exp.transfer.options.pickup.price),
            off: !exp.transfer.available || !exp.transfer.options.pickup.available
          },
          {
            label: exp.transfer.options.dropoff.label,
            value: EscapeStore.formatBDT(exp.transfer.options.dropoff.price),
            off: !exp.transfer.available || !exp.transfer.options.dropoff.available
          },
          {
            label: exp.transfer.options.both.label,
            value: EscapeStore.formatBDT(exp.transfer.options.both.price),
            off: !exp.transfer.available || !exp.transfer.options.both.available
          }
        ]
      },
      {
        tag: 'Sightseeing',
        title: exp.jeep.title,
        desc: exp.jeep.description,
        image: exp.jeep.image,
        available: jeepAvailable,
        rates: [
          {
            label: exp.jeep.options.halfDay.label,
            value: EscapeStore.formatBDT(exp.jeep.options.halfDay.price),
            off: !exp.jeep.available || !exp.jeep.options.halfDay.available
          },
          {
            label: exp.jeep.options.fullDay.label,
            value: EscapeStore.formatBDT(exp.jeep.options.fullDay.price),
            off: !exp.jeep.available || !exp.jeep.options.fullDay.available
          },
          {
            label: exp.guide.title + ' (Optional)',
            value: EscapeStore.formatBDT(exp.guide.price),
            off: !exp.guide.available
          }
        ]
      },
      {
        tag: 'Local Cuisine',
        title: exp.manipuriFood.title,
        desc: exp.manipuriFood.description,
        image: exp.manipuriFood.image,
        available: exp.manipuriFood.available,
        rates: [
          {
            label: 'Per Guest Rate',
            value: `${EscapeStore.formatBDT(exp.manipuriFood.pricePerGuest)} / guest`,
            off: !exp.manipuriFood.available
          }
        ]
      },
      {
        tag: 'Culture & Handloom',
        title: exp.manipuriShop.title,
        desc: exp.manipuriShop.description,
        image: exp.manipuriShop.image || '',
        available: exp.manipuriShop.available,
        icon: 'loom',
        rates: [
          {
            label: 'During Private Jeep Tour',
            value: 'Complimentary',
            off: !exp.manipuriShop.available
          }
        ]
      }
    ];

    grid.innerHTML = cards
      .map((card) => {
        const mediaHTML = card.image
          ? `<img src="${EscapeStore.escapeHTML(card.image)}" alt="${EscapeStore.escapeHTML(card.title)}" loading="lazy" />`
          : `<div class="exp-media-placeholder" aria-hidden="true">
              <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z" />
              </svg>
            </div>`;

        const ratesHTML = card.rates
          .map(
            (r) => `
              <div class="exp-rate-row ${r.off ? 'is-off' : ''}">
                <span>${EscapeStore.escapeHTML(r.label)}</span>
                <strong>${r.off ? 'Not Available' : EscapeStore.escapeHTML(r.value)}</strong>
              </div>
            `
          )
          .join('');

        return `
          <article class="exp-card ${!card.available ? 'is-unavailable' : ''}">
            <div class="exp-media">${mediaHTML}</div>
            <div class="exp-body">
              <div class="exp-top">
                <span class="exp-tag">${EscapeStore.escapeHTML(card.tag)}</span>
                <span class="status-pill ${card.available ? 'is-open' : 'is-off'}">
                  ${card.available ? 'Available' : 'Not Available Right Now'}
                </span>
              </div>
              <h3 class="exp-title">${EscapeStore.escapeHTML(card.title)}</h3>
              <p class="exp-desc">${EscapeStore.escapeHTML(card.desc)}</p>
              <div class="exp-rates">${ratesHTML}</div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function renderUpdates() {
    const section = $('updatesSection');
    const grid = $('updatesGrid');
    const activeUpdates = state.updates.filter((u) => u.active);

    if (activeUpdates.length === 0) {
      section.hidden = true;
      return;
    }

    section.hidden = false;
    grid.innerHTML = activeUpdates
      .map(
        (u) => `
          <article class="update-card">
            ${u.image ? `<img src="${EscapeStore.escapeHTML(u.image)}" alt="${EscapeStore.escapeHTML(u.title)}" loading="lazy" />` : ''}
            <div class="update-card-body">
              <div class="update-meta">
                <span class="update-tag">${EscapeStore.escapeHTML(u.tag || 'Update')}</span>
                <span>${EscapeStore.escapeHTML(formatDisplayDate(u.date))}</span>
              </div>
              <h3 class="update-title">${EscapeStore.escapeHTML(u.title)}</h3>
              <p class="update-text">${EscapeStore.escapeHTML(u.summary)}</p>
            </div>
          </article>
        `
      )
      .join('');
  }

  function renderFAQs() {
    const container = $('faqList');
    container.innerHTML = state.faqs
      .map(
        (faq, idx) => `
          <div class="faq-item ${idx === 0 ? 'is-open' : ''}">
            <button type="button" class="faq-question" aria-expanded="${idx === 0 ? 'true' : 'false'}">
              <span>${EscapeStore.escapeHTML(faq.question)}</span>
              <span class="faq-icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              </span>
            </button>
            <div class="faq-answer">${EscapeStore.escapeHTML(faq.answer)}</div>
          </div>
        `
      )
      .join('');

    container.querySelectorAll('.faq-question').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.faq-item');
        const isOpen = item.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
    });
  }

  function computePricing() {
    const resort = state.resorts.find((r) => r.id === booking.resortId && r.available) || null;
    const exp = state.experiences;

    const roomSubtotal = resort ? Number(resort.nightlyRate) * booking.nights * booking.rooms : 0;

    let transferCost = 0;
    let transferLabel = 'None';
    if (booking.transfer !== 'none' && exp.transfer.available) {
      const opt = exp.transfer.options[booking.transfer];
      if (opt && opt.available) {
        transferCost = Number(opt.price) || 0;
        transferLabel = opt.label;
      }
    }

    let jeepCost = 0;
    let jeepLabel = 'None';
    if (booking.jeep !== 'none' && exp.jeep.available) {
      const opt = exp.jeep.options[booking.jeep];
      if (opt && opt.available) {
        jeepCost = Number(opt.price) || 0;
        jeepLabel = booking.jeep === 'halfDay' ? 'Half-Day Jeep Tour' : 'Full-Day Jeep Tour';
      }
    }

    const guideCost =
      booking.guide && exp.guide.available && (!exp.guide.requiresJeep || booking.jeep !== 'none')
        ? Number(exp.guide.price) || 0
        : 0;

    const foodCost =
      booking.manipuriFood && exp.manipuriFood.available
        ? (Number(exp.manipuriFood.pricePerGuest) || 0) * booking.guests
        : 0;

    const shopIncluded = Boolean(
      booking.manipuriShop && exp.manipuriShop.available && booking.jeep !== 'none'
    );

    const addonsSubtotal = transferCost + jeepCost + guideCost + foodCost;
    const total = roomSubtotal + addonsSubtotal;

    return {
      resort,
      roomSubtotal,
      transferCost,
      transferLabel,
      jeepCost,
      jeepLabel,
      guideCost,
      foodCost,
      shopIncluded,
      addonsSubtotal,
      total
    };
  }

  function renderCalculator() {
    sanitizeSelectionAgainstAvailability();

    // Resort select dropdown
    const resortSelect = $('calcResort');
    resortSelect.innerHTML = state.resorts
      .map((r) => {
        const disabledAttr = r.available ? '' : 'disabled';
        const suffix = r.available
          ? `${EscapeStore.formatBDT(r.nightlyRate)} / night`
          : 'Not Available Right Now';
        const roomLabel = r.roomName ? ` · ${r.roomName}` : '';
        return `<option value="${EscapeStore.escapeHTML(r.id)}" ${disabledAttr} ${r.id === booking.resortId ? 'selected' : ''}>${EscapeStore.escapeHTML(r.name)}${EscapeStore.escapeHTML(roomLabel)} (${EscapeStore.escapeHTML(r.area)}) — ${suffix}</option>`;
      })
      .join('');

    if (!booking.resortId) {
      resortSelect.insertAdjacentHTML(
        'afterbegin',
        `<option value="" selected disabled>No resorts available right now</option>`
      );
    }

    $('calcCheckIn').value = booking.checkIn;
    $('calcNights').value = String(booking.nights);
    $('calcRooms').value = String(booking.rooms);
    $('calcGuests').value = String(booking.guests);

    // Transfer option tiles
    const t = state.experiences.transfer;
    const transferTiles = [
      { key: 'none', label: 'None', price: 'No transfer', disabled: false },
      {
        key: 'pickup',
        label: 'Pickup Only',
        price: t.available && t.options.pickup.available ? EscapeStore.formatBDT(t.options.pickup.price) : 'Unavailable',
        disabled: !t.available || !t.options.pickup.available
      },
      {
        key: 'dropoff',
        label: 'Drop-off Only',
        price: t.available && t.options.dropoff.available ? EscapeStore.formatBDT(t.options.dropoff.price) : 'Unavailable',
        disabled: !t.available || !t.options.dropoff.available
      },
      {
        key: 'both',
        label: 'Both',
        price: t.available && t.options.both.available ? EscapeStore.formatBDT(t.options.both.price) : 'Unavailable',
        disabled: !t.available || !t.options.both.available
      }
    ];

    $('transferOptions').innerHTML = transferTiles
      .map(
        (opt) => `
          <button
            type="button"
            class="option-tile ${booking.transfer === opt.key ? 'is-selected' : ''}"
            data-transfer="${opt.key}"
            ${opt.disabled ? 'disabled' : ''}
          >
            <span class="option-tile-title">${EscapeStore.escapeHTML(opt.label)}</span>
            <span class="option-tile-price">${EscapeStore.escapeHTML(opt.price)}</span>
          </button>
        `
      )
      .join('');

    $('transferOptions')
      .querySelectorAll('[data-transfer]')
      .forEach((btn) => {
        btn.addEventListener('click', () => {
          booking.transfer = btn.getAttribute('data-transfer');
          renderCalculator();
        });
      });

    // Jeep option tiles
    const j = state.experiences.jeep;
    const jeepTiles = [
      { key: 'none', label: 'No Jeep Tour', price: 'Skip sightseeing', disabled: false },
      {
        key: 'halfDay',
        label: 'Half-Day Jeep',
        price: j.available && j.options.halfDay.available ? EscapeStore.formatBDT(j.options.halfDay.price) : 'Not Available',
        disabled: !j.available || !j.options.halfDay.available
      },
      {
        key: 'fullDay',
        label: 'Full-Day Jeep',
        price: j.available && j.options.fullDay.available ? EscapeStore.formatBDT(j.options.fullDay.price) : 'Not Available',
        disabled: !j.available || !j.options.fullDay.available
      }
    ];

    $('jeepOptions').innerHTML = jeepTiles
      .map(
        (opt) => `
          <button
            type="button"
            class="option-tile ${booking.jeep === opt.key ? 'is-selected' : ''}"
            data-jeep="${opt.key}"
            ${opt.disabled ? 'disabled' : ''}
          >
            <span class="option-tile-title">${EscapeStore.escapeHTML(opt.label)}</span>
            <span class="option-tile-price">${EscapeStore.escapeHTML(opt.price)}</span>
          </button>
        `
      )
      .join('');

    $('jeepOptions')
      .querySelectorAll('[data-jeep]')
      .forEach((btn) => {
        btn.addEventListener('click', () => {
          booking.jeep = btn.getAttribute('data-jeep');
          if (booking.jeep === 'none') {
            if (state.experiences.guide.requiresJeep) booking.guide = false;
            booking.manipuriShop = false;
          }
          renderCalculator();
        });
      });

    // Toggle switches (Guide, Manipuri Food, Manipuri Shop Visit)
    const exp = state.experiences;
    const guideDisabled = !exp.guide.available || (exp.guide.requiresJeep && booking.jeep === 'none');
    const guideHint = !exp.guide.available
      ? 'Not available right now.'
      : exp.guide.requiresJeep && booking.jeep === 'none'
      ? `Select a Jeep Tour above to add a guide (+${EscapeStore.formatBDT(exp.guide.price)}).`
      : `Dedicated local host for your jeep tour (+${EscapeStore.formatBDT(exp.guide.price)}).`;

    const foodDisabled = !exp.manipuriFood.available;
    const foodHint = foodDisabled
      ? 'Not available right now.'
      : `${EscapeStore.formatBDT(exp.manipuriFood.pricePerGuest)} per guest × ${booking.guests} guest${booking.guests > 1 ? 's' : ''} = ${EscapeStore.formatBDT(exp.manipuriFood.pricePerGuest * booking.guests)}.`;

    const shopDisabled = !exp.manipuriShop.available || booking.jeep === 'none';
    const shopHint = !exp.manipuriShop.available
      ? 'Not available right now.'
      : booking.jeep === 'none'
      ? 'Complimentary stop — select a Jeep Tour above to include.'
      : 'Complimentary handloom stop during your jeep tour (BDT 0).';

    $('addonToggles').innerHTML = `
      <label class="toggle-row ${booking.guide ? 'is-active' : ''} ${guideDisabled ? 'is-disabled' : ''}">
        <div class="toggle-info">
          <h4>${EscapeStore.escapeHTML(exp.guide.title)}</h4>
          <p>${EscapeStore.escapeHTML(guideHint)}</p>
        </div>
        <span class="switch">
          <input type="checkbox" id="toggleGuide" ${booking.guide ? 'checked' : ''} ${guideDisabled ? 'disabled' : ''} />
          <span class="switch-slider"></span>
        </span>
      </label>

      <label class="toggle-row ${booking.manipuriFood ? 'is-active' : ''} ${foodDisabled ? 'is-disabled' : ''}">
        <div class="toggle-info">
          <h4>${EscapeStore.escapeHTML(exp.manipuriFood.title)}</h4>
          <p>${EscapeStore.escapeHTML(foodHint)}</p>
        </div>
        <span class="switch">
          <input type="checkbox" id="toggleFood" ${booking.manipuriFood ? 'checked' : ''} ${foodDisabled ? 'disabled' : ''} />
          <span class="switch-slider"></span>
        </span>
      </label>

      <label class="toggle-row ${booking.manipuriShop ? 'is-active' : ''} ${shopDisabled ? 'is-disabled' : ''}">
        <div class="toggle-info">
          <h4>${EscapeStore.escapeHTML(exp.manipuriShop.title)}</h4>
          <p>${EscapeStore.escapeHTML(shopHint)}</p>
        </div>
        <span class="switch">
          <input type="checkbox" id="toggleShop" ${booking.manipuriShop ? 'checked' : ''} ${shopDisabled ? 'disabled' : ''} />
          <span class="switch-slider"></span>
        </span>
      </label>
    `;

    $('toggleGuide').addEventListener('change', (e) => {
      booking.guide = e.target.checked;
      renderCalculator();
    });
    $('toggleFood').addEventListener('change', (e) => {
      booking.manipuriFood = e.target.checked;
      renderCalculator();
    });
    $('toggleShop').addEventListener('change', (e) => {
      booking.manipuriShop = e.target.checked;
      renderCalculator();
    });

    renderPriceSummary();
  }

  function renderPriceSummary() {
    const p = computePricing();
    const checkOut = booking.checkIn ? addDays(booking.checkIn, booking.nights) : '';

    $('summaryDates').textContent = booking.checkIn
      ? `${formatDisplayDate(booking.checkIn)} to ${formatDisplayDate(checkOut)} · ${booking.nights} night${booking.nights > 1 ? 's' : ''}, ${booking.guests} guest${booking.guests > 1 ? 's' : ''}`
      : 'Select dates to calculate stay';

    const lines = [];
    lines.push(`<div class="summary-line is-subhead">Accommodation</div>`);
    if (p.resort) {
      const roomLine = p.resort.roomName ? ` — ${p.resort.roomName}` : '';
      lines.push(`
        <div class="summary-line">
          <span>${EscapeStore.escapeHTML(p.resort.name)}${EscapeStore.escapeHTML(roomLine)} (${booking.rooms} room${booking.rooms > 1 ? 's' : ''} × ${booking.nights} night${booking.nights > 1 ? 's' : ''})</span>
          <strong>${EscapeStore.formatBDT(p.roomSubtotal)}</strong>
        </div>
      `);
    } else {
      lines.push(`
        <div class="summary-line">
          <span>No resort currently selected</span>
          <strong>BDT 0</strong>
        </div>
      `);
    }

    const addonLines = [];
    if (p.transferCost > 0) {
      addonLines.push(`
        <div class="summary-line">
          <span>Transfer: ${EscapeStore.escapeHTML(p.transferLabel)}</span>
          <strong>${EscapeStore.formatBDT(p.transferCost)}</strong>
        </div>
      `);
    }
    if (p.jeepCost > 0) {
      addonLines.push(`
        <div class="summary-line">
          <span>${EscapeStore.escapeHTML(p.jeepLabel)}</span>
          <strong>${EscapeStore.formatBDT(p.jeepCost)}</strong>
        </div>
      `);
    }
    if (p.guideCost > 0) {
      addonLines.push(`
        <div class="summary-line">
          <span>Personal Local Guide</span>
          <strong>${EscapeStore.formatBDT(p.guideCost)}</strong>
        </div>
      `);
    }
    if (p.foodCost > 0) {
      addonLines.push(`
        <div class="summary-line">
          <span>Authentic Manipuri Dining (${booking.guests} guest${booking.guests > 1 ? 's' : ''})</span>
          <strong>${EscapeStore.formatBDT(p.foodCost)}</strong>
        </div>
      `);
    }
    if (p.shopIncluded) {
      addonLines.push(`
        <div class="summary-line">
          <span>Manipuri Craft & Saree Shop Visit</span>
          <strong>Complimentary</strong>
        </div>
      `);
    }

    lines.push(`<div class="summary-line is-subhead">Local Add-ons</div>`);
    if (addonLines.length > 0) {
      lines.push(...addonLines);
    } else {
      lines.push(`<div class="summary-line"><span>No add-ons selected yet</span><strong>BDT 0</strong></div>`);
    }

    $('summaryLines').innerHTML = lines.join('');
    $('summaryRoomSubtotal').textContent = EscapeStore.formatBDT(p.roomSubtotal);
    $('summaryAddonsSubtotal').textContent = EscapeStore.formatBDT(p.addonsSubtotal);
    $('summaryTotal').textContent = EscapeStore.formatBDT(p.total);

    $('openBookingBtn').disabled = !p.resort;
  }

  function buildFormattedSummary(extra = {}) {
    const p = computePricing();
    const checkOut = booking.checkIn ? addDays(booking.checkIn, booking.nights) : '';
    const lines = [
      `${state.settings.brandName} — Booking Request`,
      extra.ref ? `Reference: ${extra.ref}` : null,
      '--------------------------------',
      `Resort: ${p.resort ? p.resort.name + (p.resort.roomName ? ' — ' + p.resort.roomName : '') + ' (' + p.resort.area + ')' : 'Not selected'}`,
      `Check-in: ${formatDisplayDate(booking.checkIn)}`,
      `Check-out: ${formatDisplayDate(checkOut)} (${booking.nights} night${booking.nights > 1 ? 's' : ''})`,
      `Rooms: ${booking.rooms} | Guests: ${booking.guests}`,
      '',
      'Selected Add-ons:',
      `- Station/Bus Transfer: ${p.transferLabel} (${p.transferCost > 0 ? EscapeStore.formatBDT(p.transferCost) : 'BDT 0'})`,
      `- Jeep Tour: ${p.jeepLabel} (${p.jeepCost > 0 ? EscapeStore.formatBDT(p.jeepCost) : 'BDT 0'})`,
      `- Personal Local Guide: ${p.guideCost > 0 ? 'Yes (' + EscapeStore.formatBDT(p.guideCost) + ')' : 'No'}`,
      `- Authentic Manipuri Dining: ${p.foodCost > 0 ? 'Yes, ' + booking.guests + ' guests (' + EscapeStore.formatBDT(p.foodCost) + ')' : 'No'}`,
      `- Manipuri Craft & Saree Shop Visit: ${p.shopIncluded ? 'Yes (Complimentary)' : 'No'}`,
      '',
      `Room Subtotal: ${EscapeStore.formatBDT(p.roomSubtotal)}`,
      `Add-ons Subtotal: ${EscapeStore.formatBDT(p.addonsSubtotal)}`,
      `Estimated Total: ${EscapeStore.formatBDT(p.total)}`
    ];

    if (extra.guestName || extra.phone || extra.arrivalDetails || extra.notes) {
      lines.push('');
      lines.push('Guest Details:');
      if (extra.guestName) lines.push(`Name: ${extra.guestName}`);
      if (extra.phone) lines.push(`WhatsApp / Phone: ${extra.phone}`);
      if (extra.arrivalDetails) lines.push(`Arrival Details: ${extra.arrivalDetails}`);
      if (extra.notes) lines.push(`Notes: ${extra.notes}`);
    }

    return lines.filter((line) => line !== null).join('\n');
  }

  function getResortPhotos(resort) {
    const raw = [];
    if (resort.image) raw.push(resort.image);
    if (Array.isArray(resort.gallery)) {
      resort.gallery.forEach((url) => {
        if (url && !raw.includes(url)) raw.push(url);
      });
    }
    return raw.length > 0 ? raw : ['assets/resort-forest-villa.jpg'];
  }

  function renderGallerySlide() {
    const resort = state.resorts.find((r) => r.id === galleryResortId);
    if (!resort || galleryPhotos.length === 0) return;

    const currentUrl = galleryPhotos[galleryIndex];
    $('galleryMainImage').src = currentUrl;
    $('galleryMainImage').alt = `${resort.name} — Photo ${galleryIndex + 1}`;
    $('galleryCounter').textContent = `${galleryIndex + 1} / ${galleryPhotos.length}`;

    const showNav = galleryPhotos.length > 1;
    $('galleryPrevBtn').hidden = !showNav;
    $('galleryNextBtn').hidden = !showNav;

    $('galleryThumbs').innerHTML = galleryPhotos
      .map(
        (url, idx) => `
          <button
            type="button"
            class="gallery-thumb ${idx === galleryIndex ? 'is-active' : ''}"
            data-thumb-index="${idx}"
            aria-label="View photo ${idx + 1}"
          >
            <img src="${EscapeStore.escapeHTML(url)}" alt="${EscapeStore.escapeHTML(resort.name)} thumbnail ${idx + 1}" loading="lazy" />
          </button>
        `
      )
      .join('');

    $('galleryThumbs')
      .querySelectorAll('[data-thumb-index]')
      .forEach((btn) => {
        btn.addEventListener('click', () => {
          galleryIndex = Number(btn.getAttribute('data-thumb-index')) || 0;
          renderGallerySlide();
        });
      });
  }

  function openResortGallery(resortId) {
    const resort = state.resorts.find((r) => r.id === resortId);
    if (!resort) return;

    galleryResortId = resort.id;
    galleryPhotos = getResortPhotos(resort);
    galleryIndex = 0;

    $('galleryModalTitle').textContent = resort.name;
    $('galleryArea').textContent = `${resort.area}${resort.roomName ? ' · ' + resort.roomName : ''} · Up to ${Number(resort.maxGuests || 3)} guests per room`;
    $('galleryTitle').textContent = resort.name;
    $('galleryPrice').textContent = EscapeStore.formatBDT(resort.nightlyRate);
    $('galleryDesc').textContent = resort.description || '';
    $('galleryAmenities').innerHTML = (resort.amenities || [])
      .map((a) => `<span class="amenity-tag">${EscapeStore.escapeHTML(a)}</span>`)
      .join('');

    const statusPill = $('galleryStatusPill');
    statusPill.textContent = resort.available ? 'Available Now' : 'Not Available Right Now';
    statusPill.className = `status-pill ${resort.available ? 'is-open' : 'is-off'}`;

    const selectBtn = $('gallerySelectResortBtn');
    const isSelected = resort.available && booking.resortId === resort.id;
    selectBtn.disabled = !resort.available;
    selectBtn.textContent = !resort.available
      ? 'Unavailable'
      : isSelected
      ? 'Selected in Calculator'
      : 'Select This Resort';

    renderGallerySlide();
    $('resortGalleryModal').classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeResortGallery() {
    $('resortGalleryModal').classList.remove('is-open');
    document.body.style.overflow = '';
  }

  function openBookingModal() {
    const p = computePricing();
    if (!p.resort) {
      showToast('Please select an available resort first.');
      return;
    }
    $('bookingFormView').hidden = false;
    $('bookingSuccessView').hidden = true;
    $('modalSummaryPreview').textContent = buildFormattedSummary();
    $('bookingModal').classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeBookingModal() {
    $('bookingModal').classList.remove('is-open');
    document.body.style.overflow = '';
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      showToast('Booking summary copied to clipboard.');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast('Booking summary copied to clipboard.');
    }
  }

  function bindEvents() {
    // Mobile menu
    const menuToggle = $('menuToggle');
    const mobileNav = $('mobileNav');
    menuToggle.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileNav.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });

    // Hero Search Bar -> syncs with calculator & scrolls down
    $('searchCheckIn').addEventListener('change', (e) => {
      const val = e.target.value;
      if (!val) return;
      $('searchCheckOut').min = addDays(val, 1);
      if ($('searchCheckOut').value <= val) {
        $('searchCheckOut').value = addDays(val, 1);
      }
    });

    $('heroSearchForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const ci = $('searchCheckIn').value;
      const co = $('searchCheckOut').value;
      if (ci && co) {
        const diffDays = Math.round(
          (new Date(co + 'T00:00:00') - new Date(ci + 'T00:00:00')) / 86400000
        );
        booking.checkIn = ci;
        booking.nights = Math.min(7, Math.max(1, diffDays || 1));
      }
      booking.guests = Number($('searchGuests').value) || 2;
      booking.rooms = Number($('searchRooms').value) || 1;
      renderCalculator();
      $('calculator').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    // Resort Filters
    $('resortFilters').querySelectorAll('[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        $('resortFilters').querySelectorAll('[data-filter]').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        currentResortFilter = btn.getAttribute('data-filter');
        renderResorts();
      });
    });

    // Calculator inputs
    $('calcResort').addEventListener('change', (e) => {
      booking.resortId = e.target.value;
      renderResorts();
      renderPriceSummary();
    });
    $('calcCheckIn').addEventListener('change', (e) => {
      booking.checkIn = e.target.value;
      renderPriceSummary();
    });
    $('calcNights').addEventListener('change', (e) => {
      booking.nights = Number(e.target.value) || 1;
      renderPriceSummary();
    });
    $('calcRooms').addEventListener('change', (e) => {
      booking.rooms = Number(e.target.value) || 1;
      renderPriceSummary();
    });
    $('calcGuests').addEventListener('change', (e) => {
      booking.guests = Number(e.target.value) || 1;
      renderCalculator();
    });

    // Modal controls
    $('openBookingBtn').addEventListener('click', openBookingModal);
    $('closeModalBtn').addEventListener('click', closeBookingModal);
    $('doneSuccessBtn').addEventListener('click', closeBookingModal);
    $('bookingModal').addEventListener('click', (e) => {
      if (e.target === $('bookingModal')) closeBookingModal();
    });

    // Resort Gallery modal controls
    $('closeGalleryBtn').addEventListener('click', closeResortGallery);
    $('galleryCloseSecondaryBtn').addEventListener('click', closeResortGallery);
    $('resortGalleryModal').addEventListener('click', (e) => {
      if (e.target === $('resortGalleryModal')) closeResortGallery();
    });
    $('galleryPrevBtn').addEventListener('click', () => {
      if (galleryPhotos.length <= 1) return;
      galleryIndex = (galleryIndex - 1 + galleryPhotos.length) % galleryPhotos.length;
      renderGallerySlide();
    });
    $('galleryNextBtn').addEventListener('click', () => {
      if (galleryPhotos.length <= 1) return;
      galleryIndex = (galleryIndex + 1) % galleryPhotos.length;
      renderGallerySlide();
    });
    $('gallerySelectResortBtn').addEventListener('click', () => {
      const target = state.resorts.find((r) => r.id === galleryResortId);
      if (!target || !target.available) return;
      booking.resortId = target.id;
      closeResortGallery();
      renderResorts();
      renderCalculator();
      $('calculator').scrollIntoView({ behavior: 'smooth', block: 'start' });
      showToast(`${target.name} selected in your trip estimate.`);
    });

    document.addEventListener('keydown', (e) => {
      if ($('resortGalleryModal').classList.contains('is-open')) {
        if (e.key === 'Escape') closeResortGallery();
        if (e.key === 'ArrowLeft' && galleryPhotos.length > 1) {
          galleryIndex = (galleryIndex - 1 + galleryPhotos.length) % galleryPhotos.length;
          renderGallerySlide();
        }
        if (e.key === 'ArrowRight' && galleryPhotos.length > 1) {
          galleryIndex = (galleryIndex + 1) % galleryPhotos.length;
          renderGallerySlide();
        }
        return;
      }
      if (e.key === 'Escape' && $('bookingModal').classList.contains('is-open')) {
        closeBookingModal();
      }
    });

    $('copyPreviewBtn').addEventListener('click', () => copyText(buildFormattedSummary()));
    $('copyFinalBtn').addEventListener('click', () => copyText(lastSavedSummary));

    // Booking Form Submission -> Save to Admin Bookings + Open WhatsApp
    $('bookingForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const guestName = $('guestName').value.trim();
      const phone = $('guestPhone').value.trim();
      const arrivalDetails = $('arrivalDetails').value.trim();
      const notes = $('specialNotes').value.trim();

      if (!guestName || !phone) {
        showToast('Please enter your name and WhatsApp/phone number.');
        return;
      }

      const p = computePricing();
      if (!p.resort) {
        showToast('Selected resort is unavailable. Please choose another.');
        return;
      }

      const ref = 'ESC-' + String(Math.floor(1000 + Math.random() * 9000));
      const newBooking = {
        ref,
        createdAt: new Date().toISOString(),
        status: 'Pending',
        guestName,
        phone,
        arrivalDetails,
        notes,
        resortId: p.resort.id,
        resortName: p.resort.name,
        checkIn: booking.checkIn,
        nights: booking.nights,
        rooms: booking.rooms,
        guests: booking.guests,
        transfer: p.transferLabel,
        jeep: p.jeepLabel,
        guide: p.guideCost > 0,
        manipuriFood: p.foodCost > 0,
        manipuriShop: p.shopIncluded,
        roomSubtotal: p.roomSubtotal,
        addonsSubtotal: p.addonsSubtotal,
        total: p.total
      };

      state = EscapeStore.addBooking(newBooking);

      lastSavedSummary = buildFormattedSummary({ ref, guestName, phone, arrivalDetails, notes });
      const waDigits = EscapeStore.sanitizePhone(state.settings.whatsappNumber) || '8801700000000';
      lastWhatsAppUrl = `https://wa.me/${waDigits}?text=${encodeURIComponent(lastSavedSummary)}`;

      $('savedRefCode').textContent = ref;
      $('finalSummaryText').textContent = lastSavedSummary;
      $('openWhatsAppAgainLink').href = lastWhatsAppUrl;

      $('bookingFormView').hidden = true;
      $('bookingSuccessView').hidden = false;
      $('bookingForm').reset();

      window.open(lastWhatsAppUrl, '_blank', 'noopener');
    });

    // Header scroll polish
    const header = document.querySelector('.site-header');
    if (header) {
      window.addEventListener('scroll', () => {
        header.classList.toggle('is-scrolled', window.scrollY > 18);
      }, { passive: true });
    }

    // Live sync if admin panel updates localStorage in another tab
    window.addEventListener('storage', (e) => {
      if (e.key === ESCAPE_STORE_KEY) {
        state = EscapeStore.load();
        renderAll();
      }
    });
  }

  function renderAll() {
    renderBrandingAndSettings();
    sanitizeSelectionAgainstAvailability();
    renderResorts();
    renderExperiences();
    renderUpdates();
    renderCalculator();
    renderFAQs();
  }

  const hasCachedState = (() => {
    try {
      return Boolean(localStorage.getItem(ESCAPE_STORE_KEY));
    } catch {
      return false;
    }
  })();
  const shouldWaitForLiveData = window.location.protocol !== 'file:' && !hasCachedState;

  initDefaultDates();
  if (!shouldWaitForLiveData) {
    renderAll();
  } else {
    renderBrandingAndSettings();
    renderExperiences();
    renderUpdates();
    renderFAQs();
    const grid = $('resortGrid');
    if (grid) {
      grid.innerHTML = `<div class="empty-state" style="grid-column: 1 / -1;">Loading latest partner stays…</div>`;
    }
  }
  bindEvents();

  // Fetch latest published data.json on GitHub Pages so all visitors see live admin updates
  EscapeStore.fetchLiveData().then((liveState) => {
    state = liveState;
    renderAll();
  });
})();
