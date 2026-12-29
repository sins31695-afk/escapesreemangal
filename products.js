/**
 * Escape Sreemangal — Structured Data & Shared Store
 *
 * Edit `DEFAULT_SITE_DATA` to update the initial 8 partner resorts,
 * add-on rates, experiences, updates, and agency contact settings
 * without touching any HTML layout files.
 *
 * All changes made inside the Admin Panel (admin.html) are saved to
 * localStorage under `STORE_KEY` and immediately reflected on index.html.
 */

const ESCAPE_STORE_KEY = 'escape_sreemangal_state_v1';
const ESCAPE_ADMIN_SESSION_KEY = 'escape_sreemangal_admin_session_v1';
const ESCAPE_GITHUB_CONFIG_KEY = 'escape_sreemangal_github_cfg_v1';

const DEFAULT_SITE_DATA = {
  settings: {
    brandName: 'Escape Sreemangal',
    tagline: 'Curated, stress-free journeys through the tea capital of Bangladesh.',
    heroHeadline: 'Sreemangal, arranged from arrival to departure.',
    heroSubheadline:
      'Skip piecing together rooms, local transport, and guides. Choose a trusted partner resort, add private jeep tours and authentic Manipuri dining, and confirm everything in one conversation.',
    heroImage: 'assets/hero-tea-garden.jpg',
    heroBadge: 'Local Travel Concierge · Sreemangal',
    whatsappNumber: '8801341007521',
    phoneDisplay: '01341007521',
    callNumber: '+8801341007521',
    email: 'hello@escapesreemangal.com',
    address: 'Station Road, Sreemangal, Moulvibazar 3210, Bangladesh',
    instagramUrl: 'https://www.instagram.com/escape_sreemangal_?hvrq=dWRqNmhtOWQ0a2Jv&utm_source=qr',
    instagramHandle: '@escape_sreemangal_',
    facebookUrl: 'https://www.facebook.com/share/19v3AANwJh/?mibextid=wwXIfr',
    facebookHandle: 'Escape Sreemangal',
    bkashNumber: '01341007521',
    nagadNumber: '01341007521',
    advanceNote: '30% advance via bKash or Nagad after room availability is confirmed.',
    currency: 'BDT',
    footerNote: 'Curated local trips, partner stays, and private transport in Sreemangal.',
    adminUsername: 'admin',
    adminPassword: 'sreemangal2026'
  },

  resorts: [
    {
      id: 'tea-mist-sanctuary',
      name: 'Tea Mist Sanctuary',
      roomName: 'Deluxe Timber Cottage',
      area: 'Radhanagar',
      nightlyRate: 6500,
      maxGuests: 3,
      available: true,
      featured: true,
      image: 'assets/resort-forest-villa.jpg',
      gallery: [
        'assets/resort-forest-villa.jpg',
        'assets/hero-tea-garden.jpg',
        'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1100&q=80',
        'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1100&q=80'
      ],
      amenities: ['Breakfast Included', 'Tea Garden View', 'Wi-Fi', 'Quiet Lawn'],
      description: 'Timber cottages set along a quiet hillside bordering mature tea estates.'
    },
    {
      id: 'lawachara-canopy-lodge',
      name: 'Lawachara Canopy Lodge',
      roomName: 'Canopy Forest Villa',
      area: 'Lawachara Road',
      nightlyRate: 7800,
      maxGuests: 3,
      available: true,
      featured: true,
      image: 'https://images.unsplash.com/photo-1587061949409-02df41d5e562?auto=format&fit=crop&w=1000&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1587061949409-02df41d5e562?auto=format&fit=crop&w=1100&q=80',
        'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1100&q=80',
        'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1100&q=80',
        'assets/hero-tea-garden.jpg'
      ],
      amenities: ['Breakfast Included', 'Forest Deck', 'AC Rooms', 'Private Veranda'],
      description: 'Low-impact forest villas minutes from the Lawachara rainforest entrance.'
    },
    {
      id: 'balishira-garden-retreat',
      name: 'Balishira Garden Retreat',
      roomName: 'Garden Deluxe Room',
      area: 'Balishira',
      nightlyRate: 5200,
      maxGuests: 3,
      available: true,
      featured: false,
      image: 'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=1000&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=1100&q=80',
        'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1100&q=80',
        'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=1100&q=80'
      ],
      amenities: ['Garden Courtyard', 'AC Rooms', 'Wi-Fi', 'Parking'],
      description: 'A calm, well-kept boutique property ideal for couples and small families.'
    },
    {
      id: 'surma-veranda-bungalow',
      name: 'Surma Veranda Bungalow',
      roomName: 'Heritage Pool Bungalow',
      area: 'Kalighat',
      nightlyRate: 9200,
      maxGuests: 4,
      available: true,
      featured: true,
      image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1100&q=80',
        'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1100&q=80',
        'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1100&q=80',
        'assets/resort-forest-villa.jpg'
      ],
      amenities: ['Swimming Pool', 'Breakfast Included', 'AC Rooms', 'Tea Estate Walk'],
      description: 'Spacious heritage-inspired bungalow with wide verandas and pool access.'
    },
    {
      id: 'dolubari-bamboo-hideaway',
      name: 'Dolubari Bamboo Hideaway',
      roomName: 'Couple Bamboo Suite',
      area: 'Dolubari',
      nightlyRate: 4600,
      maxGuests: 2,
      available: true,
      featured: false,
      image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1000&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1100&q=80',
        'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=1100&q=80',
        'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=1100&q=80'
      ],
      amenities: ['Bamboo Architecture', 'Hammock Deck', 'Breakfast Included', 'Birding Spot'],
      description: 'Handcrafted bamboo suites tucked inside a peaceful residential orchard.'
    },
    {
      id: 'madhabpur-ridge-residency',
      name: 'Madhabpur Ridge Residency',
      roomName: 'Ridge View Room',
      area: 'Kamalganj Road',
      nightlyRate: 6900,
      maxGuests: 3,
      available: true,
      featured: false,
      image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1000&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1100&q=80',
        'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1100&q=80',
        'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1100&q=80'
      ],
      amenities: ['Hill View', 'AC Rooms', 'Restaurant', 'Early Check-in Support'],
      description: 'Clean contemporary rooms positioned conveniently for Madhabpur Lake trips.'
    },
    {
      id: 'rainforest-courtyard-inn',
      name: 'Rainforest Courtyard Inn',
      roomName: 'Standard AC Room',
      area: 'Bhanugach Road',
      nightlyRate: 3900,
      maxGuests: 3,
      available: true,
      featured: false,
      image: 'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1000&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1100&q=80',
        'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1100&q=80',
        'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1100&q=80'
      ],
      amenities: ['Value Stay', 'AC Rooms', 'Wi-Fi', 'Near Station'],
      description: 'Comfortable, minimalist stay with quick access to Sreemangal railway station.'
    },
    {
      id: 'noakhali-tea-house',
      name: 'Grand Leaf Estate Villas',
      roomName: 'Private Pool Villa',
      area: 'Sreemangal Outskirts',
      nightlyRate: 11500,
      maxGuests: 4,
      available: true,
      featured: true,
      image: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1000&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1100&q=80',
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1100&q=80',
        'https://images.unsplash.com/photo-1602002418082-a4443e081dd1?auto=format&fit=crop&w=1100&q=80',
        'assets/hero-tea-garden.jpg'
      ],
      amenities: ['Infinity Pool', 'Breakfast Included', 'Private Butler', 'Cycling Trail'],
      description: 'Private poolside villas surrounded by open green horizons and quiet lanes.'
    }
  ],

  experiences: {
    transfer: {
      id: 'transfer',
      title: 'Railway Station / Bus Stand Transfer',
      subtitle: 'Private arrival and departure pickup from Sreemangal station or bus counter.',
      description:
        'A reliable local driver meets you directly at the platform or bus stand so you never have to negotiate fares with luggage.',
      image: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=1000&q=80',
      available: true,
      options: {
        pickup: { label: 'Pickup Only', price: 600, available: true },
        dropoff: { label: 'Drop-off Only', price: 600, available: true },
        both: { label: 'Pickup & Drop-off (Both)', price: 1100, available: true }
      }
    },
    jeep: {
      id: 'jeep',
      title: 'Private 4x4 Jeep Tour',
      subtitle: 'Open-top exploration through tea gardens, Lawachara forest, and Madhabpur Lake.',
      description:
        'Travel at your own pace in a dedicated private jeep with flexible stops for morning mist, tea estates, and scenic viewpoints.',
      image: 'assets/experience-jeep.jpg',
      available: true,
      options: {
        halfDay: {
          label: 'Half-Day Jeep Tour (4–5 hrs)',
          price: 2800,
          available: true,
          note: 'Covers 2–3 nearby spots such as tea garden lanes and Lawachara.'
        },
        fullDay: {
          label: 'Full-Day Jeep Tour (8–9 hrs)',
          price: 4500,
          available: true,
          note: 'Covers tea gardens, Lawachara, Madhabpur Lake, and Hum Hum or Baiyya Beel route.'
        }
      }
    },
    guide: {
      id: 'guide',
      title: 'Personal Local Guide',
      subtitle: 'Experienced Sreemangal host accompanying your jeep tour.',
      description:
        'Local storytelling, rainforest trail navigation, best photography timing, and seamless coordination across every stop.',
      price: 1200,
      available: true,
      requiresJeep: true
    },
    manipuriFood: {
      id: 'manipuriFood',
      title: 'Authentic Manipuri Dining',
      subtitle: 'Home-cooked traditional Manipuri meal priced per guest.',
      description:
        'Freshly prepared local dishes served in a calm village setting—seasonal herbs, aromatic rice, curries, and traditional chutneys.',
      image: 'assets/experience-manipuri-food.jpg',
      pricePerGuest: 550,
      available: true
    },
    manipuriShop: {
      id: 'manipuriShop',
      title: 'Manipuri Craft & Saree Shop Visit',
      subtitle: 'Complimentary cultural stop included during your jeep tour.',
      description:
        'Visit authentic handloom weavers to explore traditional Manipuri sarees, shawls, and locally crafted textiles with no obligation to buy.',
      price: 0,
      available: true,
      complimentary: true
    }
  },

  updates: [
    {
      id: 'upd-1',
      title: 'Winter Morning Mist Season Now Open',
      date: '2026-12-20',
      tag: 'Seasonal Update',
      summary:
        'Early morning 6:30 AM jeep departures are now available for guests wanting quiet tea garden views before daytime crowds.',
      active: true,
      image: ''
    },
    {
      id: 'upd-2',
      title: 'Direct Station Pickup Included for Early Trains',
      date: '2026-12-12',
      tag: 'Service Notice',
      summary:
        'Our drivers track Upaban and Kalni Express arrivals so pickup timings adjust automatically if trains run late.',
      active: true,
      image: ''
    }
  ],

  faqs: [
    {
      id: 'faq-1',
      question: 'How does booking confirmation work?',
      answer:
        'After you submit your trip plan, our local team checks real-time room and jeep availability with our partner resorts—typically within 30 minutes on WhatsApp. Once confirmed, you hold the reservation with a small advance.'
    },
    {
      id: 'faq-2',
      question: 'How do I pay the advance?',
      answer:
        'We accept bKash and Nagad for the booking advance. The remaining balance is settled directly upon arrival in Sreemangal, and you receive a clear confirmation message with resort contact and driver details.'
    },
    {
      id: 'faq-3',
      question: 'When will our driver or local guide meet us?',
      answer:
        'If you select Railway Station or Bus Stand Pickup, your driver coordinates 1 hour before arrival and waits outside the exit. For jeep tours, your guide confirms the exact departure window the evening prior.'
    },
    {
      id: 'faq-4',
      question: 'Can I customize the Manipuri meal or jeep stops?',
      answer:
        'Yes. Add any dietary notes or preferred viewpoints inside the booking request form. Because every jeep is private, stops and pacing can be adjusted with your driver and guide on the day.'
    }
  ],

  bookings: [
    {
      ref: 'ESC-1042',
      createdAt: '2026-12-26T14:20:00+06:00',
      status: 'Confirmed',
      guestName: 'Rafiqul Islam',
      phone: '+8801711223344',
      arrivalDetails: 'Kalni Express, arrives 10:15 AM',
      notes: 'Vegetarian option preferred for 1 guest during Manipuri dining.',
      resortId: 'tea-mist-sanctuary',
      resortName: 'Tea Mist Sanctuary',
      checkIn: '2026-12-30',
      nights: 2,
      rooms: 1,
      guests: 2,
      transfer: 'Both',
      jeep: 'Full-Day',
      guide: true,
      manipuriFood: true,
      manipuriShop: true,
      roomSubtotal: 13000,
      addonsSubtotal: 7900,
      total: 20900
    },
    {
      ref: 'ESC-1043',
      createdAt: '2026-12-27T09:45:00+06:00',
      status: 'Pending',
      guestName: 'Nusrat Jahan',
      phone: '+8801819556677',
      arrivalDetails: 'Hanif AC Bus from Dhaka, arrives 06:30 AM',
      notes: 'Would love early check-in if possible.',
      resortId: 'lawachara-canopy-lodge',
      resortName: 'Lawachara Canopy Lodge',
      checkIn: '2027-01-03',
      nights: 1,
      rooms: 2,
      guests: 4,
      transfer: 'Pickup Only',
      jeep: 'Half-Day',
      guide: false,
      manipuriFood: true,
      manipuriShop: true,
      roomSubtotal: 15600,
      addonsSubtotal: 5600,
      total: 21200
    }
  ]
};

/** Deep clone helper */
function cloneData(obj) {
  return JSON.parse(JSON.stringify(obj));
}

/** Shared localStorage data store for both public site and admin panel */
const EscapeStore = {
  mergeWithDefaults(parsed) {
    if (!parsed || typeof parsed !== 'object') return cloneData(DEFAULT_SITE_DATA);
    const base = cloneData(DEFAULT_SITE_DATA);
    const defaultResortsById = new Map(base.resorts.map((r) => [r.id, r]));
    const loadedResorts = Array.isArray(parsed.resorts) ? parsed.resorts : base.resorts;
    const mergedResorts = loadedResorts.map((r) => {
      const def = defaultResortsById.get(r.id);
      const gallery =
        Array.isArray(r.gallery) && r.gallery.length > 0
          ? r.gallery
          : def && Array.isArray(def.gallery)
          ? def.gallery
          : r.image
          ? [r.image]
          : [];
      return { ...r, gallery };
    });
    return {
      settings: { ...base.settings, ...(parsed.settings || {}) },
      resorts: mergedResorts,
      experiences: {
        transfer: {
          ...base.experiences.transfer,
          ...((parsed.experiences && parsed.experiences.transfer) || {}),
          options: {
            pickup: {
              ...base.experiences.transfer.options.pickup,
              ...((parsed.experiences &&
                parsed.experiences.transfer &&
                parsed.experiences.transfer.options &&
                parsed.experiences.transfer.options.pickup) ||
                {})
            },
            dropoff: {
              ...base.experiences.transfer.options.dropoff,
              ...((parsed.experiences &&
                parsed.experiences.transfer &&
                parsed.experiences.transfer.options &&
                parsed.experiences.transfer.options.dropoff) ||
                {})
            },
            both: {
              ...base.experiences.transfer.options.both,
              ...((parsed.experiences &&
                parsed.experiences.transfer &&
                parsed.experiences.transfer.options &&
                parsed.experiences.transfer.options.both) ||
                {})
            }
          }
        },
        jeep: {
          ...base.experiences.jeep,
          ...((parsed.experiences && parsed.experiences.jeep) || {}),
          options: {
            halfDay: {
              ...base.experiences.jeep.options.halfDay,
              ...((parsed.experiences &&
                parsed.experiences.jeep &&
                parsed.experiences.jeep.options &&
                parsed.experiences.jeep.options.halfDay) ||
                {})
            },
            fullDay: {
              ...base.experiences.jeep.options.fullDay,
              ...((parsed.experiences &&
                parsed.experiences.jeep &&
                parsed.experiences.jeep.options &&
                parsed.experiences.jeep.options.fullDay) ||
                {})
            }
          }
        },
        guide: {
          ...base.experiences.guide,
          ...((parsed.experiences && parsed.experiences.guide) || {})
        },
        manipuriFood: {
          ...base.experiences.manipuriFood,
          ...((parsed.experiences && parsed.experiences.manipuriFood) || {})
        },
        manipuriShop: {
          ...base.experiences.manipuriShop,
          ...((parsed.experiences && parsed.experiences.manipuriShop) || {})
        }
      },
      updates: Array.isArray(parsed.updates) ? parsed.updates : base.updates,
      faqs: Array.isArray(parsed.faqs) ? parsed.faqs : base.faqs,
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : base.bookings,
      updatedAt: Number(parsed.updatedAt) || 0
    };
  },

  load() {
    try {
      const raw = localStorage.getItem(ESCAPE_STORE_KEY);
      if (!raw) return cloneData(DEFAULT_SITE_DATA);
      const parsed = JSON.parse(raw);
      // Merge defaults safely so missing keys never break rendering
      return this.mergeWithDefaults(parsed);
    } catch (err) {
      console.warn('EscapeStore load failed, using defaults:', err);
      return cloneData(DEFAULT_SITE_DATA);
    }
  },

  save(state) {
    try {
      state.updatedAt = Date.now();
      localStorage.setItem(ESCAPE_STORE_KEY, JSON.stringify(state));
      return { ok: true };
    } catch (err) {
      console.error('EscapeStore save failed:', err);
      return {
        ok: false,
        error:
          'Browser storage limit reached. Try uploading a smaller image or removing unused uploaded images.'
      };
    }
  },

  addBooking(booking) {
    const state = this.load();
    state.bookings.unshift(booking);
    this.save(state);
    return state;
  },

  reset() {
    const fresh = cloneData(DEFAULT_SITE_DATA);
    this.save(fresh);
    return fresh;
  },

  formatBDT(amount) {
    const num = Number(amount) || 0;
    return 'BDT ' + num.toLocaleString('en-US');
  },

  sanitizePhone(raw) {
    return String(raw || '').replace(/[^\d]/g, '');
  },

  /** Resize and compress an uploaded image file to a DataURL so it persists cleanly in localStorage */
  processImageFile(file, maxWidth = 1280, quality = 0.78) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith('image/')) {
        reject(new Error('Please select a valid image file.'));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read the selected file.'));
      reader.onload = (e) => {
        const img = new Image();
        img.onerror = () => reject(new Error('Could not decode image file.'));
        img.onload = () => {
          const scale = img.width > maxWidth ? maxWidth / img.width : 1;
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          try {
            const dataUrl = canvas.toDataURL('image/jpeg', quality);
            resolve(dataUrl);
          } catch (err) {
            reject(new Error('Could not process image.'));
          }
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  },

  escapeHTML(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  /** Fetch live published data.json (for GitHub Pages live updates across all devices) */
  async fetchLiveData() {
    if (window.location.protocol === 'file:') {
      return this.load();
    }
    try {
      const res = await fetch(`./data.json?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return this.load();
      const remote = await res.json();
      if (!remote || typeof remote !== 'object') return this.load();

      const local = this.load();
      const remoteTime = Number(remote.updatedAt) || 0;
      const localTime = Number(local.updatedAt) || 0;

      // Never overwrite newer local Admin Panel changes with a stale data.json
      if (localTime > remoteTime) {
        return local;
      }

      const mergedBookings = Array.isArray(remote.bookings) ? remote.bookings : local.bookings;
      const merged = { ...remote, bookings: mergedBookings, updatedAt: remoteTime };
      try {
        localStorage.setItem(ESCAPE_STORE_KEY, JSON.stringify(merged));
      } catch (storageErr) {
        console.warn('Could not cache live data.json in localStorage (continuing in memory):', storageErr);
      }
      return this.mergeWithDefaults(merged);
    } catch (err) {
      console.warn('EscapeStore fetchLiveData failed:', err);
      return this.load();
    }
  },

  /** GitHub Pages Live Sync config (stored only in admin's browser, never committed) */
  getGitHubConfig() {
    try {
      const raw = localStorage.getItem(ESCAPE_GITHUB_CONFIG_KEY);
      if (!raw) return { repo: '', branch: 'main', path: 'data.json', token: '', autoPublish: false };
      return {
        repo: '',
        branch: 'main',
        path: 'data.json',
        token: '',
        autoPublish: false,
        ...JSON.parse(raw)
      };
    } catch {
      return { repo: '', branch: 'main', path: 'data.json', token: '', autoPublish: false };
    }
  },

  saveGitHubConfig(cfg) {
    localStorage.setItem(ESCAPE_GITHUB_CONFIG_KEY, JSON.stringify(cfg));
  },

  /** Publish current site state directly to GitHub repo's data.json via REST API */
  async publishToGitHub(state, cfgOverride = null) {
    const cfg = cfgOverride || this.getGitHubConfig();
    const repo = String(cfg.repo || '').trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\.git$/i, '').replace(/^\/|\/$/g, '');
    const branch = String(cfg.branch || 'main').trim();
    const path = String(cfg.path || 'data.json').trim().replace(/^\/+/, '');
    const token = String(cfg.token || '').trim();

    if (!repo || !repo.includes('/') || !token) {
      return { ok: false, error: 'Please enter your GitHub repo (username/repo) and Personal Access Token first.' };
    }

    const apiUrl = `https://api.github.com/repos/${repo}/contents/${path}`;
    const headers = {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json'
    };

    try {
      // Get current file SHA if it exists
      let sha = undefined;
      const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch)}&t=${Date.now()}`, { headers });
      if (getRes.ok) {
        const meta = await getRes.json();
        sha = meta.sha;
      }

      // Ensure remote updatedAt is always newer than cached copies on other devices
      state.updatedAt = Date.now();

      // Encode UTF-8 JSON safely to base64
      const jsonStr = JSON.stringify(state, null, 2);
      const bytes = new TextEncoder().encode(jsonStr);
      let binary = '';
      for (let i = 0; i < bytes.length; i += 0x8000) {
        binary += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
      }
      const content = btoa(binary);

      const body = {
        message: `Update site data from Admin Panel (${new Date().toISOString().slice(0, 16).replace('T', ' ')})`,
        content,
        branch
      };
      if (sha) body.sha = sha;

      const putRes = await fetch(apiUrl, {
        method: 'PUT',
        headers,
        body: JSON.stringify(body)
      });

      if (!putRes.ok) {
        const errData = await putRes.json().catch(() => ({}));
        return {
          ok: false,
          error: errData.message || `GitHub API error (${putRes.status}). Check your repo name and token permissions.`
        };
      }

      return { ok: true, message: 'Published to GitHub! Live site will refresh in ~20–30 seconds.' };
    } catch (err) {
      return { ok: false, error: err.message || 'Network error while publishing to GitHub.' };
    }
  }
};
