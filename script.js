/* ==========================================================================
   DermaDentix — Interactive Single-View Clinic Scripts
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const CLINIC_WHATSAPP_NUMBER = '919890802620';

  // 0. Dark / Light Theme Toggle + Single Header Symbol Sync
  const themeToggle = document.getElementById('themeToggle');
  const brandSymbolImg = document.getElementById('brandSymbolImg');

  const syncThemeLogo = (isDark) => {
    if (brandSymbolImg) {
      brandSymbolImg.src = isDark ? 'images/clinic-symbol-dark.png' : 'images/clinic-symbol-light.png';
    }
  };

  const savedTheme = localStorage.getItem('dermadentix-theme');
  if (savedTheme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    syncThemeLogo(true);
  } else {
    syncThemeLogo(false);
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      if (isDark) {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('dermadentix-theme', 'light');
        syncThemeLogo(false);
      } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('dermadentix-theme', 'dark');
        syncThemeLogo(true);
      }
    });
  }

  // 1. Sticky Header Shadow
  const header = document.getElementById('siteHeader');
  const toggleHeaderShadow = () => {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 16);
  };
  window.addEventListener('scroll', toggleHeaderShadow, { passive: true });
  toggleHeaderShadow();

  // 2. Single-View Navigation (Only Selected Section Visible)
  const pageViews = document.querySelectorAll('.page-view');
  const navLinks = document.querySelectorAll('[data-view]');
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');

  const validViews = new Set(Array.from(pageViews).map((el) => el.dataset.page));

  const showView = (viewName, { updateHash = true, scrollTop = true } = {}) => {
    const targetView = validViews.has(viewName) ? viewName : 'home';

    pageViews.forEach((section) => {
      section.classList.toggle('active', section.dataset.page === targetView);
    });

    navLinks.forEach((link) => {
      link.classList.toggle('active', link.dataset.view === targetView);
    });

    if (mobileNav && menuToggle) {
      mobileNav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    }

    if (updateHash && window.location.hash !== `#${targetView}`) {
      history.pushState(null, '', `#${targetView}`);
    }

    if (scrollTop) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Handle clicks on any element with data-view
  document.addEventListener('click', (e) => {
    const viewTrigger = e.target.closest('[data-view]');
    if (!viewTrigger) return;
    e.preventDefault();
    showView(viewTrigger.dataset.view);
  });

  // Handle initial hash & browser back/forward
  const syncViewFromHash = () => {
    const hash = window.location.hash.replace('#', '').trim();
    if (hash === 'appointment') {
      showView('contact', { updateHash: false, scrollTop: false });
      return;
    }
    if (hash === 'gallery') {
      showView('clinic', { updateHash: false, scrollTop: false });
      return;
    }
    showView(validViews.has(hash) ? hash : 'home', { updateHash: false, scrollTop: false });
  };

  window.addEventListener('hashchange', syncViewFromHash);
  syncViewFromHash();

  // 3. Mobile Navigation Drawer
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mobileNav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });
  }

  // 4. Graceful Image Fallbacks (hides missing local images cleanly)
  document.querySelectorAll('img[data-fallback]').forEach((img) => {
    img.addEventListener('error', () => {
      img.style.display = 'none';
    });
    if (img.complete && img.naturalWidth === 0) {
      img.style.display = 'none';
    }
  });

  // 5. Service Category Filter Tabs
  const tabButtons = document.querySelectorAll('.tab-btn');
  const serviceCards = document.querySelectorAll('.service-card');

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      tabButtons.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      serviceCards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hidden', !match);
      });
    });
  });

  // 6. Pre-fill Booking Form from Doctor / Service CTAs & switch to Contact View
  const departmentSelect = document.getElementById('department');
  const concernInput = document.getElementById('concern');

  const prefillAppointment = (dept, concernText) => {
    showView('contact');
    if (departmentSelect && dept) {
      departmentSelect.value = dept;
    }
    if (concernInput && concernText) {
      concernInput.value = concernText;
    }
    setTimeout(() => {
      const nameInput = document.getElementById('patientName');
      if (nameInput) nameInput.focus();
    }, 300);
  };

  document.querySelectorAll('[data-book-dept]').forEach((el) => {
    el.addEventListener('click', () => {
      prefillAppointment(el.dataset.bookDept, el.dataset.bookConcern || '');
    });
  });

  // 7. FAQ Accordion
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const btn = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    if (!btn || !answer) return;

    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');

      faqItems.forEach((other) => {
        other.classList.remove('open');
        const otherBtn = other.querySelector('.faq-question');
        const otherAns = other.querySelector('.faq-answer');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        if (otherAns) otherAns.style.maxHeight = null;
      });

      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
        answer.style.maxHeight = `${answer.scrollHeight}px`;
      }
    });
  });

  // 8. Lightbox Modal for Clinic & Inauguration Photos
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxImage = document.getElementById('lightboxImage');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');

  const closeLightbox = () => {
    if (lightboxModal) lightboxModal.classList.remove('open');
  };

  document.querySelectorAll('[data-lightbox-src]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      if (!lightboxModal || !lightboxImage || !lightboxCaption) return;
      lightboxImage.src = trigger.dataset.lightboxSrc;
      lightboxImage.alt = trigger.dataset.lightboxCaption || 'DermaDentix Clinic Photo';
      lightboxCaption.textContent = trigger.dataset.lightboxCaption || '';
      lightboxModal.classList.add('open');
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }
  if (lightboxModal) {
    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal) closeLightbox();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });

  // 9. Set Minimum Date on Appointment Picker to Today
  const dateInput = document.getElementById('preferredDate');
  if (dateInput) {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    dateInput.min = `${yyyy}-${mm}-${dd}`;
  }

  // 10. Supabase Helpers + Appointment Form Submission -> Supabase & WhatsApp
  const sbConfig = window.DERMADENTIX_SUPABASE || {};
  const SUPABASE_URL = (sbConfig.url || '')
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/rest\/v1$/i, '');
  const SUPABASE_KEY = (sbConfig.anonKey || '').trim();
  const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);

  const supabaseHeaders = (prefer) => {
    const headers = {
      apikey: SUPABASE_KEY,
    };
    // Legacy JWT anon keys require Bearer auth, whereas sb_publishable_* keys are not JWTs
    if (!SUPABASE_KEY.startsWith('sb_publishable_')) {
      headers.Authorization = `Bearer ${SUPABASE_KEY}`;
    }
    if (prefer) {
      headers['Content-Type'] = 'application/json';
      headers.Prefer = prefer;
    }
    return headers;
  };

  const saveAppointmentToSupabase = async (payload) => {
    if (!isSupabaseConfigured) return { saved: false, reason: 'unconfigured' };
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/appointments`, {
        method: 'POST',
        headers: supabaseHeaders('return=minimal'),
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const errText = await res.text();
        console.warn('Supabase appointment save failed:', res.status, errText);
        return { saved: false, reason: errText };
      }
      return { saved: true };
    } catch (err) {
      console.warn('Supabase appointment network error:', err);
      return { saved: false, reason: err.message };
    }
  };

  const fetchReviewsFromSupabase = async () => {
    if (!isSupabaseConfigured) return [];
    try {
      const res = await fetch(
        `${SUPABASE_URL}/rest/v1/reviews?is_approved=eq.true&order=created_at.desc&select=reviewer_name,treatment,rating,comment,created_at`,
        {
          headers: supabaseHeaders(),
        }
      );
      if (!res.ok) return [];
      const rows = await res.json();
      return Array.isArray(rows)
        ? rows.map((row) => ({
            name: row.reviewer_name,
            treatment: row.treatment || 'Patient Review',
            rating: row.rating,
            comment: row.comment,
            createdAt: row.created_at,
          }))
        : [];
    } catch (err) {
      console.warn('Supabase reviews fetch error:', err);
      return [];
    }
  };

  const saveReviewToSupabase = async (payload) => {
    if (!isSupabaseConfigured) return { saved: false, reason: 'unconfigured' };
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/reviews`, {
        method: 'POST',
        headers: supabaseHeaders('return=minimal'),
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const errText = await res.text();
        console.warn('Supabase review save failed:', res.status, errText);
        return { saved: false, reason: errText };
      }
      return { saved: true };
    } catch (err) {
      console.warn('Supabase review network error:', err);
      return { saved: false, reason: err.message };
    }
  };

  const bookingForm = document.getElementById('bookingForm');
  const confirmationBox = document.getElementById('bookingConfirmation');
  const confirmSummary = document.getElementById('confirmSummary');
  const whatsappSendLink = document.getElementById('whatsappSendLink');

  if (bookingForm) {
    bookingForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = document.getElementById('patientName').value.trim();
      const phone = document.getElementById('patientPhone').value.trim();
      const dept = document.getElementById('department').value;
      const mode = document.getElementById('consultMode').value;
      const date = document.getElementById('preferredDate').value;
      const timeSlot = document.getElementById('timeSlot').value;
      const concern = document.getElementById('concern').value.trim();

      if (!name || !phone) {
        alert('Please enter your name and phone number.');
        return;
      }

      const submitBtn = bookingForm.querySelector('button[type="submit"]');
      const originalBtnText = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Saving Appointment...';
      }

      const dbResult = await saveAppointmentToSupabase({
        patient_name: name,
        patient_phone: phone,
        department: dept,
        consult_mode: mode,
        preferred_date: date || null,
        time_slot: timeSlot || null,
        concern: concern || null,
      });

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
      }

      const messageLines = [
        'Hello DermaDentix Clinic,',
        'I would like to book an appointment:',
        `• Name: ${name}`,
        `• Phone: ${phone}`,
        `• Department: ${dept}`,
        `• Consultation Mode: ${mode}`,
        date ? `• Preferred Date: ${date}` : null,
        timeSlot ? `• Preferred Time: ${timeSlot}` : null,
        concern ? `• Concern / Treatment: ${concern}` : null,
      ].filter(Boolean);

      const whatsappUrl = `https://wa.me/${CLINIC_WHATSAPP_NUMBER}?text=${encodeURIComponent(
        messageLines.join('\n')
      )}`;

      if (confirmSummary) {
        const savedNote = dbResult.saved
          ? 'Your appointment details have been saved to our clinic database. '
          : '';
        confirmSummary.textContent = `Thank you, ${name}. ${savedNote}Your ${dept} (${mode}) request${
          date ? ` for ${date}` : ''
        } is ready. Click below to confirm on DermaDentix WhatsApp (+91 98908 02620).`;
      }

      if (whatsappSendLink) {
        whatsappSendLink.href = whatsappUrl;
      }

      if (confirmationBox) {
        confirmationBox.classList.add('visible');
        confirmationBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    });
  }

  // 11. Real Google Reviews (Remaining 11 shown below the 3 featured Google cards) + Live Form
  const PINNED_REVIEWS = [
    {
      name: 'Rohan Beldar',
      rating: 5,
      treatment: 'Clinic Visit • 2 weeks ago (Google)',
      comment:
        'Had a really good experience at Dermaadentix. The clinic is clean and well maintained, and the overall atmosphere feels comfortable. The staff was polite and helpful. Overall, a good experience. Would recommend!',
    },
    {
      name: 'Rahul RB',
      rating: 5,
      treatment: 'Dental & Skin Cosmetics • a week ago (Google)',
      comment:
        'Excellent clinic for all Dental & Skin Cosmetic enhancement, procedures by Dr Mugdha & Dr Akash, Go for it!',
    },
    {
      name: 'Ashnuta',
      rating: 5,
      treatment: 'Laser Session • a month ago (Google)',
      comment:
        'Had my first laser session at Dermaadentix, and it was a really good experience! The doctor was great and made me feel comfortable throughout. The clinic is also really nice and well-maintained. Really appreciate the doctor’s care and efforts.',
    },
    {
      name: 'Mangesh Gaikwad',
      rating: 5,
      treatment: 'Acne Treatment • 2 months ago (Google)',
      comment:
        'Really happy with my acne treatment. I could genuinely see a difference in my skin within a short time... The treatment was explained well and the results are really good. Dr listened to all my problems with full patience and explained all procedures and treatment options available. Highly recommend!!',
    },
    {
      name: 'Mitali Deshpande',
      rating: 5,
      treatment: 'Consultation • 2 months ago (Google)',
      comment:
        'Had a really good experience at DermaaDentix. The clinic is clean, well-maintained, and the staff is very polite and welcoming. The consultation was detailed, and everything was explained clearly without making me feel rushed.',
    },
    {
      name: 'Sagar Medhi',
      rating: 5,
      treatment: 'Acne & Marks • 2 months ago (Google)',
      comment:
        'Dr Akash giving treatment for acne to my daughter. Now she has no new acne. Old marks also decreasing. Very good treatment. Advanced technology.',
    },
    {
      name: 'Shubham Pawar',
      rating: 5,
      treatment: 'Melasma Treatment • 2 months ago (Google)',
      comment:
        'I am from Pashan and recently visited Dr. Akash for my mom’s melasma treatment... After just the first sitting, we could already see a noticeable improvement in her pigmentation. Most recommended doctors in Pashan for skin.',
    },
    {
      name: 'Abhi Gopalghare',
      rating: 5,
      treatment: 'Dental Care • 2 months ago (Google)',
      comment:
        'Excellent dental care by Dr. Mugdha! Very professional, gentle, and caring. Highly recommended!',
    },
    {
      name: 'Aniket Alane',
      rating: 5,
      treatment: 'Hydra Facial • 2 months ago (Google)',
      comment: 'Best Hydra facial I ever experienced...',
    },
    {
      name: 'Pratik Adaling',
      rating: 5,
      treatment: '5★ Google Rating • 2 months ago',
      comment: 'Rated 5 out of 5 stars on Google Reviews.',
    },
    {
      name: 'Archana Gopalghare',
      rating: 5,
      treatment: '5★ Google Rating • 2 months ago',
      comment: 'Rated 5 out of 5 stars on Google Reviews.',
    },
  ];

  const reviewsFeed = document.getElementById('liveReviewsFeed');
  const reviewForm = document.getElementById('reviewForm');
  const reviewStatus = document.getElementById('reviewStatus');

  const getStoredReviews = () => {
    try {
      const raw = localStorage.getItem('dermadentix-reviews');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  };

  const renderReviews = async () => {
    if (!reviewsFeed) return;
    const remoteReviews = await fetchReviewsFromSupabase();
    const customerReviews = isSupabaseConfigured
      ? remoteReviews.map((r) => ({ ...r, isGoogle: false }))
      : getStoredReviews().map((r) => ({ ...r, isGoogle: false }));

    const pinned = PINNED_REVIEWS.map((r) => ({ ...r, isGoogle: true }));
    const allReviews = [...customerReviews, ...pinned];
    reviewsFeed.innerHTML = '';

    if (allReviews.length === 0) {
      return;
    }

    const createGoogleBadge = () => {
      const span = document.createElement('span');
      span.className = 'google-g-badge';
      span.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"/></svg>Google';
      return span;
    };

    allReviews.forEach((rev) => {
      const card = document.createElement('article');
      card.className = 'review-card';

      const head = document.createElement('div');
      head.className = 'review-card-head';

      const authorWrap = document.createElement('div');
      authorWrap.className = 'review-author-wrap';

      const author = document.createElement('h4');
      author.textContent = rev.name;
      authorWrap.appendChild(author);

      if (rev.isGoogle) {
        authorWrap.appendChild(createGoogleBadge());
      }

      const badge = document.createElement('span');
      badge.className = 'tag';
      badge.textContent = rev.treatment || 'Patient Review';

      head.appendChild(authorWrap);
      head.appendChild(badge);

      const stars = document.createElement('div');
      stars.className = 'review-stars';
      const count = Math.min(5, Math.max(1, Number(rev.rating) || 5));
      stars.textContent = '★'.repeat(count) + '☆'.repeat(5 - count);

      const text = document.createElement('p');
      text.textContent = rev.comment;

      card.appendChild(head);
      card.appendChild(stars);
      card.appendChild(text);
      reviewsFeed.appendChild(card);
    });
  };

  renderReviews();

  if (reviewForm) {
    reviewForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('reviewerName').value.trim();
      const treatment = document.getElementById('reviewerTreatment').value;
      const rating = Number(document.getElementById('reviewerRating').value) || 5;
      const comment = document.getElementById('reviewerComment').value.trim();

      if (!name || !comment) return;

      const submitBtn = reviewForm.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Publishing...';
      }

      if (isSupabaseConfigured) {
        const res = await saveReviewToSupabase({
          reviewer_name: name,
          treatment,
          rating,
          comment,
          is_approved: true,
        });
        if (reviewStatus) {
          reviewStatus.textContent = res.saved
            ? 'Thank you! Your review has been published.'
            : 'Could not save to database right now. Please try again.';
        }
      } else {
        const existing = getStoredReviews();
        existing.unshift({
          name,
          treatment,
          rating,
          comment,
          createdAt: new Date().toISOString(),
        });
        localStorage.setItem('dermadentix-reviews', JSON.stringify(existing));
        if (reviewStatus) {
          reviewStatus.textContent = 'Thank you! Your review has been published locally.';
        }
      }

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Publish Review';
      }
      reviewForm.reset();
      await renderReviews();
    });
  }
});
