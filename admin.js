/**
 * Escape Sreemangal — Admin Control Panel Logic
 * Saves all edits, uploads, and availability toggles directly to EscapeStore
 * (localStorage) so changes appear immediately on index.html.
 */

(function () {
  let state = EscapeStore.load();
  let activeTab = 'overview';
  let currentHeroImage = state.settings.heroImage;
  let currentResortImage = '';
  let currentResortGallery = [];
  let currentUpdateImage = '';
  let inMemoryLoggedIn = false;

  const $ = (id) => document.getElementById(id);

  function showToast(msg) {
    const el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => el.classList.remove('is-visible'), 2800);
  }

  let isPublishing = false;

  async function publishLiveToGitHub(silentIfUnconfigured = false) {
    const cfg = EscapeStore.getGitHubConfig();
    if (!cfg.repo || !cfg.token) {
      if (!silentIfUnconfigured) {
        switchTab('settings');
        showToast('Enter your GitHub repo and token under GitHub Pages Live Sync.');
      }
      return;
    }
    if (isPublishing) return;
    isPublishing = true;
    const statusEl = $('ghSyncStatus');
    if (statusEl) statusEl.textContent = 'Publishing to GitHub...';
    const result = await EscapeStore.publishToGitHub(state, cfg);
    isPublishing = false;
    if (result.ok) {
      if (statusEl) statusEl.textContent = `Last published: ${new Date().toLocaleTimeString()}`;
      showToast(result.message);
    } else {
      if (statusEl) statusEl.textContent = `Error: ${result.error}`;
      showToast('GitHub publish failed — check Site Settings.');
    }
  }

  function persist(message) {
    const res = EscapeStore.save(state);
    if (!res.ok) {
      alert(res.error);
      return false;
    }
    if (message) showToast(message);
    const cfg = EscapeStore.getGitHubConfig();
    if (cfg.autoPublish && cfg.repo && cfg.token) {
      publishLiveToGitHub(true);
    }
    return true;
  }

  function formatDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso.length === 10 ? iso + 'T00:00:00' : iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function statusPillClass(status) {
    if (status === 'Confirmed' || status === 'Completed') return 'pill-success';
    if (status === 'Cancelled') return 'pill-danger';
    if (status === 'Pending') return 'pill-warn';
    return 'pill-neutral';
  }

  // Auth (safe across file:// and browser storage restrictions)
  function isLoggedIn() {
    if (inMemoryLoggedIn) return true;
    try {
      return (
        sessionStorage.getItem(ESCAPE_ADMIN_SESSION_KEY) === '1' ||
        localStorage.getItem(ESCAPE_ADMIN_SESSION_KEY) === '1'
      );
    } catch {
      return false;
    }
  }

  function setLoggedIn(flag) {
    inMemoryLoggedIn = Boolean(flag);
    try {
      if (flag) {
        sessionStorage.setItem(ESCAPE_ADMIN_SESSION_KEY, '1');
      } else {
        sessionStorage.removeItem(ESCAPE_ADMIN_SESSION_KEY);
        localStorage.removeItem(ESCAPE_ADMIN_SESSION_KEY);
      }
    } catch {
      // ignore storage errors, rely on in-memory flag
    }
  }

  function checkAuthView() {
    if (isLoggedIn()) {
      $('loginView').hidden = true;
      $('dashboardView').hidden = false;
      renderAll();
    } else {
      $('loginView').hidden = false;
      $('dashboardView').hidden = true;
    }
  }

  function switchTab(tab) {
    activeTab = tab;
    document.querySelectorAll('.tab-section').forEach((sec) => {
      sec.hidden = sec.id !== `tab-${tab}`;
    });
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-tab') === tab);
    });
    $('sidebarNav').classList.remove('is-open');
    renderActiveTab();
  }

  function renderActiveTab() {
    if (activeTab === 'overview') renderOverview();
    if (activeTab === 'bookings') renderBookings();
    if (activeTab === 'resorts') renderResorts();
    if (activeTab === 'experiences') renderExperiencesEditor();
    if (activeTab === 'updates') renderUpdates();
    if (activeTab === 'settings') renderSettingsForm();
  }

  function renderAll() {
    const pendingCount = state.bookings.filter((b) => b.status === 'Pending').length;
    $('navPendingBadge').textContent = String(pendingCount);
    renderActiveTab();
  }

  /* ================= OVERVIEW ================= */
  function renderOverview() {
    const pending = state.bookings.filter((b) => b.status === 'Pending').length;
    const confirmed = state.bookings.filter((b) => b.status === 'Confirmed').length;
    const openResorts = state.resorts.filter((r) => r.available).length;
    const activeUpdates = state.updates.filter((u) => u.active).length;

    $('navPendingBadge').textContent = String(pending);

    $('overviewKpis').innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">Total Bookings</div>
        <div class="kpi-value">${state.bookings.length}</div>
        <div class="kpi-sub">${confirmed} confirmed</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Pending Requests</div>
        <div class="kpi-value">${pending}</div>
        <div class="kpi-sub">Needs WhatsApp reply</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Available Resorts</div>
        <div class="kpi-value">${openResorts} / ${state.resorts.length}</div>
        <div class="kpi-sub">Live on website</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Active Updates</div>
        <div class="kpi-value">${activeUpdates}</div>
        <div class="kpi-sub">Published notices</div>
      </div>
    `;

    const exp = state.experiences;
    const toggles = [
      {
        key: 'transfer',
        title: 'Station / Bus Transfer',
        sub: exp.transfer.available ? 'Available' : 'Not Available Right Now',
        checked: exp.transfer.available
      },
      {
        key: 'jeepHalf',
        title: 'Jeep Tour — Half-Day',
        sub: exp.jeep.available && exp.jeep.options.halfDay.available ? EscapeStore.formatBDT(exp.jeep.options.halfDay.price) : 'Not Available Right Now',
        checked: exp.jeep.available && exp.jeep.options.halfDay.available
      },
      {
        key: 'jeepFull',
        title: 'Jeep Tour — Full-Day',
        sub: exp.jeep.available && exp.jeep.options.fullDay.available ? EscapeStore.formatBDT(exp.jeep.options.fullDay.price) : 'Not Available Right Now',
        checked: exp.jeep.available && exp.jeep.options.fullDay.available
      },
      {
        key: 'guide',
        title: 'Personal Local Guide',
        sub: exp.guide.available ? EscapeStore.formatBDT(exp.guide.price) : 'Not Available Right Now',
        checked: exp.guide.available
      },
      {
        key: 'manipuriFood',
        title: 'Authentic Manipuri Dining',
        sub: exp.manipuriFood.available ? `${EscapeStore.formatBDT(exp.manipuriFood.pricePerGuest)} / guest` : 'Not Available Right Now',
        checked: exp.manipuriFood.available
      },
      {
        key: 'manipuriShop',
        title: 'Manipuri Craft & Saree Shop',
        sub: exp.manipuriShop.available ? 'Complimentary stop' : 'Not Available Right Now',
        checked: exp.manipuriShop.available
      }
    ];

    $('quickToggleGrid').innerHTML = toggles
      .map(
        (t) => `
          <div class="toggle-tile">
            <div>
              <h4>${EscapeStore.escapeHTML(t.title)}</h4>
              <span>${EscapeStore.escapeHTML(t.sub)}</span>
            </div>
            <label class="switch">
              <input type="checkbox" data-quick-toggle="${t.key}" ${t.checked ? 'checked' : ''} />
              <span class="switch-slider"></span>
            </label>
          </div>
        `
      )
      .join('');

    $('quickToggleGrid')
      .querySelectorAll('[data-quick-toggle]')
      .forEach((input) => {
        input.addEventListener('change', (e) => {
          const key = e.target.getAttribute('data-quick-toggle');
          const on = e.target.checked;
          if (key === 'transfer') state.experiences.transfer.available = on;
          if (key === 'jeepHalf') {
            state.experiences.jeep.options.halfDay.available = on;
            if (on) state.experiences.jeep.available = true;
          }
          if (key === 'jeepFull') {
            state.experiences.jeep.options.fullDay.available = on;
            if (on) state.experiences.jeep.available = true;
          }
          if (key === 'guide') state.experiences.guide.available = on;
          if (key === 'manipuriFood') state.experiences.manipuriFood.available = on;
          if (key === 'manipuriShop') state.experiences.manipuriShop.available = on;

          persist(`Availability updated (${on ? 'Available' : 'Not Available'}).`);
          renderOverview();
        });
      });

    const recent = state.bookings.slice(0, 5);
    if (recent.length === 0) {
      $('overviewRecentBookings').innerHTML = `<div class="empty-state">No bookings received yet.</div>`;
    } else {
      $('overviewRecentBookings').innerHTML = buildBookingsTableHTML(recent, true);
      bindBookingTableActions($('overviewRecentBookings'));
    }
  }

  /* ================= BOOKINGS ================= */
  function buildBookingsTableHTML(rows, compact = false) {
    return `
      <table>
        <thead>
          <tr>
            <th>Ref</th>
            <th>Guest</th>
            <th>Stay</th>
            <th>Add-ons</th>
            <th>Total</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${rows
            .map((b) => {
              const addons = [];
              if (b.transfer && b.transfer !== 'None') addons.push(`Transfer: ${b.transfer}`);
              if (b.jeep && b.jeep !== 'None') addons.push(b.jeep);
              if (b.guide) addons.push('Guide');
              if (b.manipuriFood) addons.push('Manipuri Dining');
              if (b.manipuriShop) addons.push('Shop Visit');

              return `
                <tr>
                  <td><strong>${EscapeStore.escapeHTML(b.ref)}</strong><br><span style="font-size:11.5px;color:var(--ink-muted)">${formatDate(b.createdAt)}</span></td>
                  <td><strong>${EscapeStore.escapeHTML(b.guestName)}</strong><br><span style="font-size:12px;color:var(--ink-secondary)">${EscapeStore.escapeHTML(b.phone)}</span></td>
                  <td>${EscapeStore.escapeHTML(b.resortName)}<br><span style="font-size:12px;color:var(--ink-muted)">${formatDate(b.checkIn)} · ${b.nights}N, ${b.rooms}R, ${b.guests}G</span></td>
                  <td style="max-width:190px;font-size:12px;color:var(--ink-secondary);">${addons.length ? EscapeStore.escapeHTML(addons.join(', ')) : 'Room only'}</td>
                  <td><strong>${EscapeStore.formatBDT(b.total)}</strong></td>
                  <td>
                    <select class="select" style="min-height:32px;padding:4px 8px;font-size:12px;width:120px;" data-status-ref="${EscapeStore.escapeHTML(b.ref)}">
                      ${['Pending', 'Confirmed', 'Completed', 'Cancelled']
                        .map((st) => `<option value="${st}" ${b.status === st ? 'selected' : ''}>${st}</option>`)
                        .join('')}
                    </select>
                  </td>
                  <td>
                    <div style="display:flex;gap:6px;">
                      <button type="button" class="btn btn-secondary btn-sm" data-view-booking="${EscapeStore.escapeHTML(b.ref)}">View</button>
                      ${
                        compact
                          ? ''
                          : `<button type="button" class="btn btn-danger btn-sm" data-delete-booking="${EscapeStore.escapeHTML(b.ref)}">Delete</button>`
                      }
                    </div>
                  </td>
                </tr>
              `;
            })
            .join('')}
        </tbody>
      </table>
    `;
  }

  function bindBookingTableActions(container) {
    container.querySelectorAll('[data-status-ref]').forEach((sel) => {
      sel.addEventListener('change', (e) => {
        const ref = e.target.getAttribute('data-status-ref');
        const target = state.bookings.find((b) => b.ref === ref);
        if (!target) return;
        target.status = e.target.value;
        persist(`Booking ${ref} marked as ${target.status}.`);
        $('navPendingBadge').textContent = String(
          state.bookings.filter((b) => b.status === 'Pending').length
        );
        if (activeTab === 'overview') renderOverview();
      });
    });

    container.querySelectorAll('[data-view-booking]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ref = btn.getAttribute('data-view-booking');
        const b = state.bookings.find((item) => item.ref === ref);
        if (!b) return;
        openBookingDetail(b);
      });
    });

    container.querySelectorAll('[data-delete-booking]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ref = btn.getAttribute('data-delete-booking');
        if (!confirm(`Delete booking ${ref}?`)) return;
        state.bookings = state.bookings.filter((item) => item.ref !== ref);
        persist(`Booking ${ref} deleted.`);
        renderBookings();
        $('navPendingBadge').textContent = String(
          state.bookings.filter((b) => b.status === 'Pending').length
        );
      });
    });
  }

  function openBookingDetail(b) {
    $('bookingDetailTitle').textContent = `Booking ${b.ref}`;
    const waDigits = EscapeStore.sanitizePhone(b.phone);
    const waHref = waDigits
      ? `https://wa.me/${waDigits.startsWith('88') ? waDigits : '88' + waDigits}?text=${encodeURIComponent(
          `Hello ${b.guestName}, this is ${state.settings.brandName} regarding your booking request (${b.ref}) for ${b.resortName}.`
        )}`
      : '#';

    $('bookingDetailBody').innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">
        <span class="pill ${statusPillClass(b.status)}">${EscapeStore.escapeHTML(b.status)}</span>
        <span style="font-size:12.5px;color:var(--ink-muted)">Submitted ${formatDate(b.createdAt)}</span>
      </div>
      <div class="sub-row" style="margin-bottom:12px;">
        <div>
          <strong>${EscapeStore.escapeHTML(b.guestName)}</strong>
          <div style="font-size:13px;color:var(--ink-secondary)">${EscapeStore.escapeHTML(b.phone)}</div>
        </div>
        ${waDigits ? `<a class="btn btn-primary btn-sm" href="${waHref}" target="_blank" rel="noopener">Message Guest on WhatsApp</a>` : ''}
      </div>
      <div class="form-grid form-grid-2" style="gap:10px;font-size:13.5px;margin-bottom:14px;">
        <div><strong>Resort:</strong> ${EscapeStore.escapeHTML(b.resortName)}</div>
        <div><strong>Check-in:</strong> ${formatDate(b.checkIn)}</div>
        <div><strong>Stay:</strong> ${b.nights} night(s), ${b.rooms} room(s)</div>
        <div><strong>Guests:</strong> ${b.guests}</div>
        <div><strong>Transfer:</strong> ${EscapeStore.escapeHTML(b.transfer || 'None')}</div>
        <div><strong>Jeep Tour:</strong> ${EscapeStore.escapeHTML(b.jeep || 'None')}</div>
        <div><strong>Local Guide:</strong> ${b.guide ? 'Yes' : 'No'}</div>
        <div><strong>Manipuri Dining:</strong> ${b.manipuriFood ? 'Yes' : 'No'}</div>
        <div><strong>Shop Visit:</strong> ${b.manipuriShop ? 'Yes (Complimentary)' : 'No'}</div>
        <div><strong>Arrival Details:</strong> ${EscapeStore.escapeHTML(b.arrivalDetails || 'Not provided')}</div>
      </div>
      ${b.notes ? `<div class="sub-row" style="margin-bottom:14px;"><div><strong>Special Notes</strong><div style="font-size:13px;color:var(--ink-secondary)">${EscapeStore.escapeHTML(b.notes)}</div></div></div>` : ''}
      <hr class="divider" />
      <div style="display:flex;justify-content:space-between;font-size:13.5px;margin-bottom:4px;"><span>Room Subtotal</span><strong>${EscapeStore.formatBDT(b.roomSubtotal)}</strong></div>
      <div style="display:flex;justify-content:space-between;font-size:13.5px;margin-bottom:8px;"><span>Add-ons Subtotal</span><strong>${EscapeStore.formatBDT(b.addonsSubtotal)}</strong></div>
      <div style="display:flex;justify-content:space-between;font-size:17px;"><strong>Estimated Total</strong><strong style="color:var(--forest)">${EscapeStore.formatBDT(b.total)}</strong></div>
    `;
    $('bookingDetailModal').classList.add('is-open');
  }

  function renderBookings() {
    const query = ($('bookingSearch').value || '').trim().toLowerCase();
    const statusFilter = $('bookingStatusFilter').value;

    let filtered = state.bookings.slice();
    if (statusFilter !== 'All') {
      filtered = filtered.filter((b) => b.status === statusFilter);
    }
    if (query) {
      filtered = filtered.filter((b) =>
        [b.ref, b.guestName, b.phone, b.resortName, b.arrivalDetails]
          .join(' ')
          .toLowerCase()
          .includes(query)
      );
    }

    if (filtered.length === 0) {
      $('bookingsTableWrap').innerHTML = `<div class="empty-state">No matching bookings found.</div>`;
      return;
    }

    $('bookingsTableWrap').innerHTML = buildBookingsTableHTML(filtered, false);
    bindBookingTableActions($('bookingsTableWrap'));
  }

  function exportBookingsCsv() {
    const headers = [
      'Ref', 'Created', 'Status', 'Guest Name', 'Phone', 'Resort', 'Check-in',
      'Nights', 'Rooms', 'Guests', 'Transfer', 'Jeep', 'Guide', 'Manipuri Dining',
      'Shop Visit', 'Arrival Details', 'Notes', 'Room Subtotal', 'Add-ons Subtotal', 'Total BDT'
    ];
    const rows = state.bookings.map((b) =>
      [
        b.ref, b.createdAt, b.status, b.guestName, b.phone, b.resortName, b.checkIn,
        b.nights, b.rooms, b.guests, b.transfer, b.jeep, b.guide ? 'Yes' : 'No',
        b.manipuriFood ? 'Yes' : 'No', b.manipuriShop ? 'Yes' : 'No', b.arrivalDetails || '',
        (b.notes || '').replace(/\r?\n/g, ' '), b.roomSubtotal, b.addonsSubtotal, b.total
      ]
        .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `escape-sreemangal-bookings-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Bookings exported as CSV.');
  }

  /* ================= RESORTS & PACKAGES ================= */
  function renderResorts() {
    const grid = $('adminResortsGrid');
    if (state.resorts.length === 0) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">No resorts added yet. Click "Add New Resort" to begin.</div>`;
      return;
    }

    grid.innerHTML = state.resorts
      .map(
        (r) => `
          <article class="admin-item-card">
            <div class="admin-item-media">
              <img src="${EscapeStore.escapeHTML(r.image)}" alt="${EscapeStore.escapeHTML(r.name)}" />
            </div>
            <div class="admin-item-body">
              <div class="admin-item-top">
                <div>
                  <h3 style="font-size:16px;font-weight:600;">${EscapeStore.escapeHTML(r.name)}</h3>
                  ${r.roomName ? `<div style="font-size:12.5px;font-weight:500;color:var(--forest);">${EscapeStore.escapeHTML(r.roomName)}</div>` : ''}
                  <div style="font-size:12.5px;color:var(--ink-muted)">${EscapeStore.escapeHTML(r.area)} · ${EscapeStore.formatBDT(r.nightlyRate)} / night</div>
                </div>
                <span class="pill ${r.available ? 'pill-success' : 'pill-danger'}">
                  ${r.available ? 'Available' : 'Off'}
                </span>
              </div>
              <p style="font-size:13px;color:var(--ink-secondary);">${EscapeStore.escapeHTML(r.description || '')}</p>
              <div class="admin-item-actions">
                <label style="display:inline-flex;align-items:center;gap:8px;font-size:12.5px;cursor:pointer;">
                  <span class="switch">
                    <input type="checkbox" data-toggle-resort="${EscapeStore.escapeHTML(r.id)}" ${r.available ? 'checked' : ''} />
                    <span class="switch-slider"></span>
                  </span>
                  <span>${r.available ? 'Available' : 'Not Available'}</span>
                </label>
                <div style="display:flex;gap:6px;">
                  <button type="button" class="btn btn-secondary btn-sm" data-edit-resort="${EscapeStore.escapeHTML(r.id)}">Edit</button>
                  <button type="button" class="btn btn-danger btn-sm" data-delete-resort="${EscapeStore.escapeHTML(r.id)}">Delete</button>
                </div>
              </div>
            </div>
          </article>
        `
      )
      .join('');

    grid.querySelectorAll('[data-toggle-resort]').forEach((input) => {
      input.addEventListener('change', (e) => {
        const id = e.target.getAttribute('data-toggle-resort');
        const target = state.resorts.find((r) => r.id === id);
        if (!target) return;
        target.available = e.target.checked;
        persist(`${target.name} marked as ${target.available ? 'Available' : 'Not Available Right Now'}.`);
        renderResorts();
      });
    });

    grid.querySelectorAll('[data-edit-resort]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-edit-resort');
        const target = state.resorts.find((r) => r.id === id);
        if (target) openResortModal(target);
      });
    });

    grid.querySelectorAll('[data-delete-resort]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-delete-resort');
        const target = state.resorts.find((r) => r.id === id);
        if (!target || !confirm(`Delete "${target.name}"?`)) return;
        state.resorts = state.resorts.filter((r) => r.id !== id);
        persist(`Resort "${target.name}" deleted.`);
        renderResorts();
      });
    });
  }

  function openResortModal(resort = null) {
    $('resortModalTitle').textContent = resort ? 'Edit Resort' : 'Add New Resort';
    $('resortIdInput').value = resort ? resort.id : '';
    $('resortNameInput').value = resort ? resort.name : '';
    if ($('resortRoomNameInput')) $('resortRoomNameInput').value = resort ? resort.roomName || '' : '';
    $('resortAreaInput').value = resort ? resort.area : '';
    $('resortRateInput').value = resort ? resort.nightlyRate : 5500;
    $('resortMaxGuestsInput').value = resort ? resort.maxGuests || 3 : 3;
    $('resortAmenitiesInput').value = resort ? (resort.amenities || []).join(', ') : '';
    $('resortDescInput').value = resort ? resort.description || '' : '';
    $('resortAvailableInput').checked = resort ? Boolean(resort.available) : true;
    currentResortImage = resort
      ? resort.image
      : 'assets/resort-forest-villa.jpg';
    currentResortGallery =
      resort && Array.isArray(resort.gallery) ? resort.gallery.slice() : [];
    $('resortImageUrl').value = currentResortImage;
    $('resortPreviewImg').src = currentResortImage;
    $('resortImageUpload').value = '';
    $('resortGalleryUpload').value = '';
    $('resortGalleryUrlInput').value = '';
    renderAdminResortGallery();
    $('resortModal').classList.add('is-open');
  }

  function renderAdminResortGallery() {
    const grid = $('resortGalleryGrid');
    if (!grid) return;
    if (currentResortGallery.length === 0) {
      grid.innerHTML = `<div style="grid-column:1/-1;font-size:12.5px;color:var(--ink-muted);">No extra gallery photos added yet. Upload images or paste URLs below.</div>`;
      return;
    }
    grid.innerHTML = currentResortGallery
      .map(
        (url, idx) => `
          <div class="admin-gallery-item">
            <img src="${EscapeStore.escapeHTML(url)}" alt="Gallery photo ${idx + 1}" />
            <button type="button" class="admin-gallery-remove" data-remove-gallery="${idx}" aria-label="Remove photo">&times;</button>
          </div>
        `
      )
      .join('');
    grid.querySelectorAll('[data-remove-gallery]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-remove-gallery'));
        currentResortGallery.splice(idx, 1);
        renderAdminResortGallery();
      });
    });
  }

  /* ================= EXPERIENCES & TOGGLES ================= */
  function renderExperiencesEditor() {
    const exp = state.experiences;
    $('experiencesEditor').innerHTML = `
      <!-- Transfer -->
      <div class="panel">
        <div class="panel-header">
          <div>
            <h3 class="panel-title">Railway Station / Bus Stand Transfer</h3>
            <p class="panel-subtitle">Control master availability and individual pickup/drop-off prices.</p>
          </div>
          <label style="display:inline-flex;align-items:center;gap:8px;font-size:13px;">
            <span class="switch"><input type="checkbox" id="expTransferMaster" ${exp.transfer.available ? 'checked' : ''} /><span class="switch-slider"></span></span>
            <strong>${exp.transfer.available ? 'Enabled' : 'Off'}</strong>
          </label>
        </div>
        <div class="form-grid form-grid-2" style="margin-bottom:14px;">
          <div class="field"><label>Title</label><input id="expTransferTitle" class="input" value="${EscapeStore.escapeHTML(exp.transfer.title)}" /></div>
          <div class="field"><label>Image URL</label><input id="expTransferImage" class="input" value="${EscapeStore.escapeHTML(exp.transfer.image || '')}" /></div>
          <div class="field" style="grid-column:1/-1;"><label>Description</label><textarea id="expTransferDesc" class="textarea">${EscapeStore.escapeHTML(exp.transfer.description)}</textarea></div>
        </div>
        <div class="form-grid form-grid-3">
          <div class="sub-row" style="flex-direction:column;align-items:stretch;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong>Pickup Only</strong>
              <label class="switch"><input type="checkbox" id="expTransferPickupOn" ${exp.transfer.options.pickup.available ? 'checked' : ''} /><span class="switch-slider"></span></label>
            </div>
            <div class="field"><label>Price (BDT)</label><input id="expTransferPickupPrice" type="number" class="input" value="${exp.transfer.options.pickup.price}" /></div>
          </div>
          <div class="sub-row" style="flex-direction:column;align-items:stretch;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong>Drop-off Only</strong>
              <label class="switch"><input type="checkbox" id="expTransferDropoffOn" ${exp.transfer.options.dropoff.available ? 'checked' : ''} /><span class="switch-slider"></span></label>
            </div>
            <div class="field"><label>Price (BDT)</label><input id="expTransferDropoffPrice" type="number" class="input" value="${exp.transfer.options.dropoff.price}" /></div>
          </div>
          <div class="sub-row" style="flex-direction:column;align-items:stretch;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong>Both (Round Trip)</strong>
              <label class="switch"><input type="checkbox" id="expTransferBothOn" ${exp.transfer.options.both.available ? 'checked' : ''} /><span class="switch-slider"></span></label>
            </div>
            <div class="field"><label>Price (BDT)</label><input id="expTransferBothPrice" type="number" class="input" value="${exp.transfer.options.both.price}" /></div>
          </div>
        </div>
      </div>

      <!-- Jeep Tour -->
      <div class="panel">
        <div class="panel-header">
          <div>
            <h3 class="panel-title">Private 4x4 Jeep Tour</h3>
            <p class="panel-subtitle">Toggle Half-Day or Full-Day jeep options independently and upload a custom photo.</p>
          </div>
          <label style="display:inline-flex;align-items:center;gap:8px;font-size:13px;">
            <span class="switch"><input type="checkbox" id="expJeepMaster" ${exp.jeep.available ? 'checked' : ''} /><span class="switch-slider"></span></span>
            <strong>${exp.jeep.available ? 'Enabled' : 'Off'}</strong>
          </label>
        </div>
        <div class="upload-box" style="margin-bottom:14px;">
          <img id="expJeepPreview" class="upload-preview" src="${EscapeStore.escapeHTML(exp.jeep.image || '')}" alt="Jeep tour preview" />
          <div class="upload-row">
            <input type="file" id="expJeepUpload" accept="image/*" class="input" style="max-width:250px;padding:6px;" />
            <input type="text" id="expJeepImage" class="input" value="${EscapeStore.escapeHTML(exp.jeep.image || '')}" placeholder="Image URL" style="flex:1;min-width:180px;" />
          </div>
        </div>
        <div class="form-grid" style="margin-bottom:14px;">
          <div class="field"><label>Title</label><input id="expJeepTitle" class="input" value="${EscapeStore.escapeHTML(exp.jeep.title)}" /></div>
          <div class="field"><label>Description</label><textarea id="expJeepDesc" class="textarea">${EscapeStore.escapeHTML(exp.jeep.description)}</textarea></div>
        </div>
        <div class="form-grid form-grid-2">
          <div class="sub-row" style="flex-direction:column;align-items:stretch;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong>Half-Day Jeep Tour</strong>
              <label class="switch"><input type="checkbox" id="expJeepHalfOn" ${exp.jeep.options.halfDay.available ? 'checked' : ''} /><span class="switch-slider"></span></label>
            </div>
            <div class="field"><label>Label</label><input id="expJeepHalfLabel" class="input" value="${EscapeStore.escapeHTML(exp.jeep.options.halfDay.label)}" /></div>
            <div class="field"><label>Price (BDT)</label><input id="expJeepHalfPrice" type="number" class="input" value="${exp.jeep.options.halfDay.price}" /></div>
          </div>
          <div class="sub-row" style="flex-direction:column;align-items:stretch;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong>Full-Day Jeep Tour</strong>
              <label class="switch"><input type="checkbox" id="expJeepFullOn" ${exp.jeep.options.fullDay.available ? 'checked' : ''} /><span class="switch-slider"></span></label>
            </div>
            <div class="field"><label>Label</label><input id="expJeepFullLabel" class="input" value="${EscapeStore.escapeHTML(exp.jeep.options.fullDay.label)}" /></div>
            <div class="field"><label>Price (BDT)</label><input id="expJeepFullPrice" type="number" class="input" value="${exp.jeep.options.fullDay.price}" /></div>
          </div>
        </div>
      </div>

      <!-- Guide -->
      <div class="panel">
        <div class="panel-header">
          <div>
            <h3 class="panel-title">Personal Local Guide</h3>
            <p class="panel-subtitle">Optional local host accompanying guests on their jeep tour.</p>
          </div>
          <label style="display:inline-flex;align-items:center;gap:8px;font-size:13px;">
            <span class="switch"><input type="checkbox" id="expGuideOn" ${exp.guide.available ? 'checked' : ''} /><span class="switch-slider"></span></span>
            <strong>${exp.guide.available ? 'Available' : 'Off'}</strong>
          </label>
        </div>
        <div class="form-grid form-grid-2">
          <div class="field"><label>Title</label><input id="expGuideTitle" class="input" value="${EscapeStore.escapeHTML(exp.guide.title)}" /></div>
          <div class="field"><label>Price (BDT)</label><input id="expGuidePrice" type="number" class="input" value="${exp.guide.price}" /></div>
        </div>
      </div>

      <!-- Authentic Manipuri Dining -->
      <div class="panel">
        <div class="panel-header">
          <div>
            <h3 class="panel-title">Authentic Manipuri Dining</h3>
            <p class="panel-subtitle">Priced per guest. Toggle OFF anytime if unavailable today.</p>
          </div>
          <label style="display:inline-flex;align-items:center;gap:8px;font-size:13px;">
            <span class="switch"><input type="checkbox" id="expFoodOn" ${exp.manipuriFood.available ? 'checked' : ''} /><span class="switch-slider"></span></span>
            <strong>${exp.manipuriFood.available ? 'Available' : 'Off'}</strong>
          </label>
        </div>
        <div class="upload-box" style="margin-bottom:14px;">
          <img id="expFoodPreview" class="upload-preview" src="${EscapeStore.escapeHTML(exp.manipuriFood.image || '')}" alt="Manipuri dining preview" />
          <div class="upload-row">
            <input type="file" id="expFoodUpload" accept="image/*" class="input" style="max-width:250px;padding:6px;" />
            <input type="text" id="expFoodImage" class="input" value="${EscapeStore.escapeHTML(exp.manipuriFood.image || '')}" placeholder="Image URL" style="flex:1;min-width:180px;" />
          </div>
        </div>
        <div class="form-grid form-grid-2">
          <div class="field"><label>Title</label><input id="expFoodTitle" class="input" value="${EscapeStore.escapeHTML(exp.manipuriFood.title)}" /></div>
          <div class="field"><label>Price per Guest (BDT)</label><input id="expFoodPrice" type="number" class="input" value="${exp.manipuriFood.pricePerGuest}" /></div>
          <div class="field" style="grid-column:1/-1;"><label>Description</label><textarea id="expFoodDesc" class="textarea">${EscapeStore.escapeHTML(exp.manipuriFood.description)}</textarea></div>
        </div>
      </div>

      <!-- Manipuri Craft & Saree Shop Visit -->
      <div class="panel">
        <div class="panel-header">
          <div>
            <h3 class="panel-title">Manipuri Craft & Saree Shop Visit</h3>
            <p class="panel-subtitle">Complimentary cultural stop included during the jeep tour.</p>
          </div>
          <label style="display:inline-flex;align-items:center;gap:8px;font-size:13px;">
            <span class="switch"><input type="checkbox" id="expShopOn" ${exp.manipuriShop.available ? 'checked' : ''} /><span class="switch-slider"></span></span>
            <strong>${exp.manipuriShop.available ? 'Available' : 'Off'}</strong>
          </label>
        </div>
        <div class="form-grid form-grid-2">
          <div class="field"><label>Title</label><input id="expShopTitle" class="input" value="${EscapeStore.escapeHTML(exp.manipuriShop.title)}" /></div>
          <div class="field"><label>Optional Image URL</label><input id="expShopImage" class="input" value="${EscapeStore.escapeHTML(exp.manipuriShop.image || '')}" /></div>
          <div class="field" style="grid-column:1/-1;"><label>Description</label><textarea id="expShopDesc" class="textarea">${EscapeStore.escapeHTML(exp.manipuriShop.description)}</textarea></div>
        </div>
      </div>
    `;

    // Bind image uploaders inside experiences tab
    $('expJeepUpload').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const dataUrl = await EscapeStore.processImageFile(file, 1000, 0.78);
        $('expJeepImage').value = dataUrl;
        $('expJeepPreview').src = dataUrl;
        showToast('Jeep photo ready — click Save All Changes.');
      } catch (err) {
        alert(err.message);
      }
    });

    $('expFoodUpload').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const dataUrl = await EscapeStore.processImageFile(file, 1000, 0.78);
        $('expFoodImage').value = dataUrl;
        $('expFoodPreview').src = dataUrl;
        showToast('Manipuri dining photo ready — click Save All Changes.');
      } catch (err) {
        alert(err.message);
      }
    });
  }

  function saveExperiences() {
    const exp = state.experiences;
    exp.transfer.available = $('expTransferMaster').checked;
    exp.transfer.title = $('expTransferTitle').value.trim();
    exp.transfer.image = $('expTransferImage').value.trim();
    exp.transfer.description = $('expTransferDesc').value.trim();
    exp.transfer.options.pickup.available = $('expTransferPickupOn').checked;
    exp.transfer.options.pickup.price = Number($('expTransferPickupPrice').value) || 0;
    exp.transfer.options.dropoff.available = $('expTransferDropoffOn').checked;
    exp.transfer.options.dropoff.price = Number($('expTransferDropoffPrice').value) || 0;
    exp.transfer.options.both.available = $('expTransferBothOn').checked;
    exp.transfer.options.both.price = Number($('expTransferBothPrice').value) || 0;

    exp.jeep.available = $('expJeepMaster').checked;
    exp.jeep.title = $('expJeepTitle').value.trim();
    exp.jeep.image = $('expJeepImage').value.trim();
    exp.jeep.description = $('expJeepDesc').value.trim();
    exp.jeep.options.halfDay.available = $('expJeepHalfOn').checked;
    exp.jeep.options.halfDay.label = $('expJeepHalfLabel').value.trim();
    exp.jeep.options.halfDay.price = Number($('expJeepHalfPrice').value) || 0;
    exp.jeep.options.fullDay.available = $('expJeepFullOn').checked;
    exp.jeep.options.fullDay.label = $('expJeepFullLabel').value.trim();
    exp.jeep.options.fullDay.price = Number($('expJeepFullPrice').value) || 0;

    exp.guide.available = $('expGuideOn').checked;
    exp.guide.title = $('expGuideTitle').value.trim();
    exp.guide.price = Number($('expGuidePrice').value) || 0;

    exp.manipuriFood.available = $('expFoodOn').checked;
    exp.manipuriFood.title = $('expFoodTitle').value.trim();
    exp.manipuriFood.image = $('expFoodImage').value.trim();
    exp.manipuriFood.pricePerGuest = Number($('expFoodPrice').value) || 0;
    exp.manipuriFood.description = $('expFoodDesc').value.trim();

    exp.manipuriShop.available = $('expShopOn').checked;
    exp.manipuriShop.title = $('expShopTitle').value.trim();
    exp.manipuriShop.image = $('expShopImage').value.trim();
    exp.manipuriShop.description = $('expShopDesc').value.trim();

    if (persist('Experiences and availability settings saved.')) {
      renderExperiencesEditor();
    }
  }

  /* ================= UPDATES & NOTICES ================= */
  function renderUpdates() {
    const grid = $('adminUpdatesGrid');
    if (state.updates.length === 0) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">No updates posted yet. Click "Post New Update" to publish an announcement.</div>`;
      return;
    }

    grid.innerHTML = state.updates
      .map(
        (u) => `
          <article class="admin-item-card">
            ${u.image ? `<div class="admin-item-media"><img src="${EscapeStore.escapeHTML(u.image)}" alt="${EscapeStore.escapeHTML(u.title)}" /></div>` : ''}
            <div class="admin-item-body">
              <div class="admin-item-top">
                <div>
                  <div style="font-size:11.5px;color:var(--ink-muted);margin-bottom:4px;">${EscapeStore.escapeHTML(u.tag || 'Update')} · ${formatDate(u.date)}</div>
                  <h3 style="font-size:16px;font-weight:600;">${EscapeStore.escapeHTML(u.title)}</h3>
                </div>
                <span class="pill ${u.active ? 'pill-success' : 'pill-neutral'}">${u.active ? 'Live' : 'Hidden'}</span>
              </div>
              <p style="font-size:13px;color:var(--ink-secondary);">${EscapeStore.escapeHTML(u.summary)}</p>
              <div class="admin-item-actions">
                <label style="display:inline-flex;align-items:center;gap:8px;font-size:12.5px;cursor:pointer;">
                  <span class="switch">
                    <input type="checkbox" data-toggle-update="${EscapeStore.escapeHTML(u.id)}" ${u.active ? 'checked' : ''} />
                    <span class="switch-slider"></span>
                  </span>
                  <span>${u.active ? 'Visible' : 'Hidden'}</span>
                </label>
                <div style="display:flex;gap:6px;">
                  <button type="button" class="btn btn-secondary btn-sm" data-edit-update="${EscapeStore.escapeHTML(u.id)}">Edit</button>
                  <button type="button" class="btn btn-danger btn-sm" data-delete-update="${EscapeStore.escapeHTML(u.id)}">Delete</button>
                </div>
              </div>
            </div>
          </article>
        `
      )
      .join('');

    grid.querySelectorAll('[data-toggle-update]').forEach((input) => {
      input.addEventListener('change', (e) => {
        const id = e.target.getAttribute('data-toggle-update');
        const target = state.updates.find((u) => u.id === id);
        if (!target) return;
        target.active = e.target.checked;
        persist(`Update ${target.active ? 'published' : 'hidden'}.`);
        renderUpdates();
      });
    });

    grid.querySelectorAll('[data-edit-update]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-edit-update');
        const target = state.updates.find((u) => u.id === id);
        if (target) openUpdateModal(target);
      });
    });

    grid.querySelectorAll('[data-delete-update]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-delete-update');
        if (!confirm('Delete this update?')) return;
        state.updates = state.updates.filter((u) => u.id !== id);
        persist('Update deleted.');
        renderUpdates();
      });
    });
  }

  function openUpdateModal(upd = null) {
    $('updateModalTitle').textContent = upd ? 'Edit Update' : 'Post New Update';
    $('updateIdInput').value = upd ? upd.id : '';
    $('updateTitleInput').value = upd ? upd.title : '';
    $('updateTagInput').value = upd ? upd.tag || '' : 'Seasonal Update';
    $('updateDateInput').value = upd ? upd.date : new Date().toISOString().slice(0, 10);
    $('updateSummaryInput').value = upd ? upd.summary : '';
    $('updateActiveInput').checked = upd ? Boolean(upd.active) : true;
    currentUpdateImage = upd ? upd.image || '' : '';
    $('updateImageUrl').value = currentUpdateImage;
    $('updatePreviewImg').src = currentUpdateImage;
    $('updatePreviewImg').hidden = !currentUpdateImage;
    $('updateImageUpload').value = '';
    $('updateModal').classList.add('is-open');
  }

  /* ================= SITE SETTINGS ================= */
  function renderSettingsForm() {
    const s = state.settings;
    currentHeroImage = s.heroImage;
    $('heroPreviewImg').src = s.heroImage;
    $('setHeroImageUrl').value = s.heroImage;
    $('setBrandName').value = s.brandName;
    $('setHeroBadge').value = s.heroBadge || '';
    $('setHeroHeadline').value = s.heroHeadline;
    $('setHeroSubheadline').value = s.heroSubheadline;
    $('setFooterNote').value = s.footerNote || '';
    $('setWhatsappNumber').value = s.whatsappNumber;
    $('setPhoneDisplay').value = s.phoneDisplay;
    if ($('setCallNumber')) $('setCallNumber').value = s.callNumber || '';
    $('setInstagramHandle').value = s.instagramHandle || '';
    $('setInstagramUrl').value = s.instagramUrl || '';
    $('setFacebookHandle').value = s.facebookHandle || '';
    $('setFacebookUrl').value = s.facebookUrl || '';
    $('setEmail').value = s.email;
    $('setAddress').value = s.address;
    $('setBkash').value = s.bkashNumber;
    $('setNagad').value = s.nagadNumber;
    $('setAdvanceNote').value = s.advanceNote || '';
    $('setAdminUser').value = s.adminUsername;
    $('setAdminPass').value = s.adminPassword;

    // GitHub Pages Live Sync fields
    const gh = EscapeStore.getGitHubConfig();
    if ($('ghRepo')) $('ghRepo').value = gh.repo || '';
    if ($('ghBranch')) $('ghBranch').value = gh.branch || 'main';
    if ($('ghPath')) $('ghPath').value = gh.path || 'data.json';
    if ($('ghToken')) $('ghToken').value = gh.token || '';
    if ($('ghAutoPublish')) $('ghAutoPublish').checked = Boolean(gh.autoPublish);
  }

  function saveSettings() {
    const s = state.settings;
    s.heroImage = $('setHeroImageUrl').value.trim() || currentHeroImage;
    s.brandName = $('setBrandName').value.trim() || 'Escape Sreemangal';
    s.heroBadge = $('setHeroBadge').value.trim();
    s.heroHeadline = $('setHeroHeadline').value.trim();
    s.heroSubheadline = $('setHeroSubheadline').value.trim();
    s.footerNote = $('setFooterNote').value.trim();
    s.whatsappNumber = $('setWhatsappNumber').value.trim();
    s.phoneDisplay = $('setPhoneDisplay').value.trim();
    if ($('setCallNumber')) s.callNumber = $('setCallNumber').value.trim();
    s.instagramHandle = $('setInstagramHandle').value.trim();
    s.instagramUrl = $('setInstagramUrl').value.trim();
    s.facebookHandle = $('setFacebookHandle').value.trim();
    s.facebookUrl = $('setFacebookUrl').value.trim();
    s.email = $('setEmail').value.trim();
    s.address = $('setAddress').value.trim();
    s.bkashNumber = $('setBkash').value.trim();
    s.nagadNumber = $('setNagad').value.trim();
    s.advanceNote = $('setAdvanceNote').value.trim();
    s.adminUsername = $('setAdminUser').value.trim() || 'admin';
    s.adminPassword = $('setAdminPass').value.trim() || 'sreemangal2026';

    persist('Site settings, background photo, and social IDs saved.');
  }

  /* ================= EVENTS ================= */
  function bindEvents() {
    // Login
    $('loginForm').addEventListener('submit', (e) => {
      e.preventDefault();
      state = EscapeStore.load();
      const user = ($('loginUser').value || '').trim().toLowerCase();
      const pass = ($('loginPass').value || '').trim();
      const expectedUser = String(state.settings.adminUsername || 'admin').trim().toLowerCase();
      const expectedPass = String(state.settings.adminPassword || 'sreemangal2026').trim();
      if (user === expectedUser && pass === expectedPass) {
        setLoggedIn(true);
        $('loginError').hidden = true;
        checkAuthView();
        showToast('Signed in to Escape Sreemangal Admin.');
      } else {
        $('loginError').textContent = 'Invalid username or password.';
        $('loginError').hidden = false;
      }
    });

    $('logoutBtn').addEventListener('click', () => {
      setLoggedIn(false);
      checkAuthView();
    });

    // Sidebar nav
    $('sidebarToggle').addEventListener('click', () => {
      $('sidebarNav').classList.toggle('is-open');
    });
    document.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
    });
    document.querySelectorAll('[data-goto-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.getAttribute('data-goto-tab')));
    });

    // Bookings toolbar
    $('bookingSearch').addEventListener('input', renderBookings);
    $('bookingStatusFilter').addEventListener('change', renderBookings);
    $('exportBookingsCsvBtn').addEventListener('click', exportBookingsCsv);

    // Booking Detail modal
    $('closeBookingDetailBtn').addEventListener('click', () =>
      $('bookingDetailModal').classList.remove('is-open')
    );

    // Resorts modal
    $('addResortBtn').addEventListener('click', () => openResortModal(null));
    $('closeResortModalBtn').addEventListener('click', () => $('resortModal').classList.remove('is-open'));
    $('cancelResortBtn').addEventListener('click', () => $('resortModal').classList.remove('is-open'));

    $('resortImageUpload').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const dataUrl = await EscapeStore.processImageFile(file, 1000, 0.78);
        currentResortImage = dataUrl;
        $('resortImageUrl').value = dataUrl;
        $('resortPreviewImg').src = dataUrl;
      } catch (err) {
        alert(err.message);
      }
    });

    $('resortImageUrl').addEventListener('input', (e) => {
      const val = e.target.value.trim();
      if (val) {
        currentResortImage = val;
        $('resortPreviewImg').src = val;
      }
    });

    $('resortGalleryUpload').addEventListener('change', async (e) => {
      const files = Array.from(e.target.files || []);
      if (files.length === 0) return;
      for (const file of files) {
        try {
          const dataUrl = await EscapeStore.processImageFile(file, 1000, 0.76);
          currentResortGallery.push(dataUrl);
        } catch (err) {
          alert(err.message);
        }
      }
      e.target.value = '';
      renderAdminResortGallery();
    });

    $('addGalleryUrlBtn').addEventListener('click', () => {
      const url = ($('resortGalleryUrlInput').value || '').trim();
      if (!url) return;
      currentResortGallery.push(url);
      $('resortGalleryUrlInput').value = '';
      renderAdminResortGallery();
    });

    $('resortForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = $('resortIdInput').value.trim();
      const amenities = $('resortAmenitiesInput')
        .value.split(',')
        .map((a) => a.trim())
        .filter(Boolean);

      const mainImage = $('resortImageUrl').value.trim() || currentResortImage;
      const galleryClean = currentResortGallery.filter(Boolean);
      if (mainImage && !galleryClean.includes(mainImage)) {
        galleryClean.unshift(mainImage);
      }

      const data = {
        id:
          id ||
          $('resortNameInput')
            .value.trim()
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-') +
            '-' +
            Math.floor(Math.random() * 999),
        name: $('resortNameInput').value.trim(),
        roomName: $('resortRoomNameInput') ? $('resortRoomNameInput').value.trim() : '',
        area: $('resortAreaInput').value.trim(),
        nightlyRate: Math.max(0, Number($('resortRateInput').value) || 0),
        maxGuests: Number($('resortMaxGuestsInput').value) || 3,
        amenities,
        description: $('resortDescInput').value.trim(),
        available: $('resortAvailableInput').checked,
        image: mainImage,
        gallery: galleryClean
      };

      if (id) {
        const idx = state.resorts.findIndex((r) => r.id === id);
        if (idx !== -1) state.resorts[idx] = { ...state.resorts[idx], ...data };
      } else {
        state.resorts.push(data);
      }

      if (persist(`Resort "${data.name}" saved.`)) {
        $('resortModal').classList.remove('is-open');
        renderResorts();
      }
    });

    // Save Experiences
    $('saveExperiencesBtn').addEventListener('click', saveExperiences);

    // Updates modal
    $('addUpdateBtn').addEventListener('click', () => openUpdateModal(null));
    $('closeUpdateModalBtn').addEventListener('click', () => $('updateModal').classList.remove('is-open'));
    $('cancelUpdateBtn').addEventListener('click', () => $('updateModal').classList.remove('is-open'));

    $('updateImageUpload').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const dataUrl = await EscapeStore.processImageFile(file, 1000, 0.78);
        currentUpdateImage = dataUrl;
        $('updateImageUrl').value = dataUrl;
        $('updatePreviewImg').src = dataUrl;
        $('updatePreviewImg').hidden = false;
      } catch (err) {
        alert(err.message);
      }
    });

    $('clearUpdateImageBtn').addEventListener('click', () => {
      currentUpdateImage = '';
      $('updateImageUrl').value = '';
      $('updatePreviewImg').src = '';
      $('updatePreviewImg').hidden = true;
      $('updateImageUpload').value = '';
    });

    $('updateForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = $('updateIdInput').value.trim();
      const payload = {
        id: id || 'upd-' + Date.now(),
        title: $('updateTitleInput').value.trim(),
        tag: $('updateTagInput').value.trim() || 'Update',
        date: $('updateDateInput').value,
        summary: $('updateSummaryInput').value.trim(),
        active: $('updateActiveInput').checked,
        image: $('updateImageUrl').value.trim()
      };

      if (id) {
        const idx = state.updates.findIndex((u) => u.id === id);
        if (idx !== -1) state.updates[idx] = payload;
      } else {
        state.updates.unshift(payload);
      }

      if (persist('Update saved.')) {
        $('updateModal').classList.remove('is-open');
        renderUpdates();
      }
    });

    // Settings
    $('saveSettingsBtn').addEventListener('click', saveSettings);
    if ($('sidebarPublishBtn')) {
      $('sidebarPublishBtn').addEventListener('click', () => publishLiveToGitHub(false));
    }
    if ($('saveGhConfigBtn')) {
      $('saveGhConfigBtn').addEventListener('click', () => {
        EscapeStore.saveGitHubConfig({
          repo: $('ghRepo').value.trim(),
          branch: $('ghBranch').value.trim() || 'main',
          path: $('ghPath').value.trim() || 'data.json',
          token: $('ghToken').value.trim(),
          autoPublish: $('ghAutoPublish').checked
        });
        showToast('GitHub Live Sync config saved in this browser.');
      });
    }
    if ($('publishLiveBtn')) {
      $('publishLiveBtn').addEventListener('click', () => {
        EscapeStore.saveGitHubConfig({
          repo: $('ghRepo').value.trim(),
          branch: $('ghBranch').value.trim() || 'main',
          path: $('ghPath').value.trim() || 'data.json',
          token: $('ghToken').value.trim(),
          autoPublish: $('ghAutoPublish').checked
        });
        publishLiveToGitHub(false);
      });
    }
    if ($('downloadDataJsonBtn')) {
      $('downloadDataJsonBtn').addEventListener('click', () => {
        const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'data.json';
        a.click();
        URL.revokeObjectURL(url);
        showToast('data.json downloaded.');
      });
    }
    $('heroImageUpload').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const dataUrl = await EscapeStore.processImageFile(file, 1440, 0.8);
        currentHeroImage = dataUrl;
        $('setHeroImageUrl').value = dataUrl;
        $('heroPreviewImg').src = dataUrl;
        showToast('Hero photo loaded — click Save Settings to publish.');
      } catch (err) {
        alert(err.message);
      }
    });
    $('setHeroImageUrl').addEventListener('input', (e) => {
      const val = e.target.value.trim();
      if (val) {
        currentHeroImage = val;
        $('heroPreviewImg').src = val;
      }
    });

    // Backup / Restore / Reset
    $('exportJsonBtn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `escape-sreemangal-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Backup JSON exported.');
    });

    $('importJsonInput').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const parsed = JSON.parse(ev.target.result);
          EscapeStore.save(parsed);
          state = EscapeStore.load();
          renderAll();
          showToast('Backup restored successfully.');
        } catch {
          alert('Invalid JSON backup file.');
        }
      };
      reader.readAsText(file);
    });

    $('resetDataBtn').addEventListener('click', () => {
      if (!confirm('Reset all resorts, settings, updates, and bookings back to default?')) return;
      state = EscapeStore.reset();
      renderAll();
      showToast('All data reset to defaults.');
    });

    // Live sync across tabs when new bookings arrive
    window.addEventListener('storage', (e) => {
      if (e.key === ESCAPE_STORE_KEY) {
        state = EscapeStore.load();
        if (isLoggedIn()) renderAll();
      }
    });
  }

  bindEvents();
  checkAuthView();
})();
