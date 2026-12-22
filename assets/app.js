/* ==========================================================================
   A.D.Gad Enterprise App Interactions v2.0
   Handles: Scroll Progress, Header Scroll State, Drawer, Spotlight Cards,
            Scroll Reveal, Counters, Filters, FAQ, Interactive E-Menu Demo,
            Contact Form (Mailto + WhatsApp) with ?service= Preselect
   ========================================================================== */

(function () {
  'use strict';

  function t(key, fallback) {
    if (window.ADGAD_I18N && typeof window.ADGAD_I18N.t === 'function') {
      return window.ADGAD_I18N.t(key, fallback);
    }
    return fallback !== undefined ? fallback : key;
  }

  /* Toast Notification */
  window.showToast = function (msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(() => el.classList.add('hidden'), 3400);
  };

  /* Scroll Progress Bar + Sticky Header State + Back-to-Top */
  const header = document.querySelector('.site-header');
  const progressBar = document.querySelector('.scroll-progress-bar');
  const scrollTopBtn = document.getElementById('scrollTopBtn');

  function onScroll() {
    const y = window.scrollY || document.documentElement.scrollTop;
    if (header) header.classList.toggle('scrolled', y > 20);
    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (y / docHeight) * 100) : 0;
      progressBar.style.width = pct + '%';
    }
    if (scrollTopBtn) {
      scrollTopBtn.classList.toggle('hidden', y < 320);
      scrollTopBtn.classList.toggle('flex', y >= 320);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* Slide-out Drawer Navigation */
  const openBtn = document.getElementById('sidebarOpenBtn');
  const closeBtn = document.getElementById('sidebarCloseBtn');
  const drawer = document.getElementById('sidebarDrawer');
  const overlay = document.getElementById('sidebarOverlay');

  function openDrawer() {
    if (!drawer || !overlay) return;
    drawer.classList.add('open');
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');
    if (openBtn) openBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }
  function closeDrawer() {
    if (!drawer || !overlay) return;
    drawer.classList.remove('open');
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
    if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  if (openBtn) openBtn.addEventListener('click', openDrawer);
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  if (overlay) overlay.addEventListener('click', closeDrawer);
  document.querySelectorAll('.drawer-link').forEach((link) => {
    link.addEventListener('click', closeDrawer);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDrawer();
  });

  /* Mouse-Tracking Spotlight on Glass / Bento Cards */
  document.querySelectorAll('.bento-card, .glass-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
      card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
    });
  });

  /* Scroll-Triggered Reveal Animations */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const revObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -36px 0px' }
    );
    revealEls.forEach((el) => revObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  /* Animated Stat Counters on Visibility */
  function animateCounter(el) {
    if (el.dataset.counted === '1') return;
    el.dataset.counted = '1';
    const target = parseInt(el.dataset.target || '0', 10);
    const start = performance.now();
    const duration = 1250;
    function frame(now) {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  const statNums = document.querySelectorAll('.stat-num');
  if ('IntersectionObserver' in window && statNums.length) {
    const statObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            statObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );
    statNums.forEach((el) => statObs.observe(el));
  } else {
    statNums.forEach(animateCounter);
  }

  /* Category Filters (Services / Projects / Portfolio) */
  function bindFilter(btnSel, cardSel) {
    const btns = document.querySelectorAll(btnSel);
    const cards = document.querySelectorAll(cardSel);
    if (!btns.length || !cards.length) return;
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.filter;
        btns.forEach((b) => b.classList.toggle('is-active', b === btn));
        cards.forEach((c) => {
          const cats = (c.dataset.category || '').split(/\s+/);
          const show = val === 'all' || cats.includes(val);
          c.classList.toggle('hidden', !show);
        });
      });
    });
  }
  bindFilter('.svc-filter', '.svc-card');
  bindFilter('.prj-filter', '.prj-card');
  bindFilter('.pf-filter', '.pf-card');

  /* FAQ Accordion */
  document.querySelectorAll('.faq-item').forEach((item) => {
    item.addEventListener('click', () => {
      const ans = item.querySelector('.faq-ans');
      if (!ans) return;
      const isOpen = item.classList.toggle('open');
      ans.classList.toggle('hidden', !isOpen);
    });
  });

  /* Interactive QR E-Menu Demo (Cafe vs Restaurant) */
  const menuTabs = document.querySelectorAll('[data-menu-tab]');
  const menuPanels = document.querySelectorAll('[data-menu-panel]');
  if (menuTabs.length && menuPanels.length) {
    menuTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.menuTab;
        menuTabs.forEach((btn) => {
          const active = btn === tab;
          btn.classList.toggle('bg-crimson-500', active);
          btn.classList.toggle('text-white', active);
          btn.classList.toggle('shadow-lg', active);
          btn.classList.toggle('text-slate-300', !active);
          btn.classList.toggle('bg-transparent', !active);
        });
        menuPanels.forEach((panel) => {
          panel.classList.toggle('hidden', panel.dataset.menuPanel !== target);
        });
      });
    });
  }

  /* Interactive QR Preview Modal in E-Menu Showcase */
  const openQrBtn = document.getElementById('openQrPreviewBtn');
  const qrModal = document.getElementById('qrPreviewModal');
  const closeQrBtn = document.getElementById('closeQrPreviewBtn');
  if (openQrBtn && qrModal) {
    openQrBtn.addEventListener('click', () => {
      qrModal.classList.remove('hidden');
      qrModal.classList.add('flex');
    });
    if (closeQrBtn) {
      closeQrBtn.addEventListener('click', () => {
        qrModal.classList.add('hidden');
        qrModal.classList.remove('flex');
      });
    }
    qrModal.addEventListener('click', (e) => {
      if (e.target === qrModal) {
        qrModal.classList.add('hidden');
        qrModal.classList.remove('flex');
      }
    });
  }

  /* Auto-preselect Service in Contact.html from ?service= query param */
  const reqSelect = document.getElementById('requestType');
  if (reqSelect) {
    try {
      const params = new URLSearchParams(window.location.search);
      const svc = params.get('service');
      if (svc && reqSelect.querySelector(`option[value="${svc}"]`)) {
        reqSelect.value = svc;
      }
    } catch (_) { /* ignore invalid URL */ }
  }

  /* Contact Form (Mailto + Direct WhatsApp) */
  const form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('userName').value.trim();
      const email = document.getElementById('userEmail').value.trim();
      const phone = document.getElementById('userPhone').value.trim();
      const selectEl = document.getElementById('requestType');
      const typeLabel = selectEl ? selectEl.options[selectEl.selectedIndex].text : '';
      const msg = document.getElementById('userMessage').value.trim();

      if (!name || !email || !msg) {
        window.showToast(t('contact.toast.missing', 'الرجاء تعبئة الاسم والبريد الإلكتروني والرسالة.'));
        return;
      }
      const isEn = document.documentElement.lang === 'en';
      const subject = encodeURIComponent(
        isEn ? `New Inquiry from ${name} - ${typeLabel}` : `رسالة جديدة من ${name} - ${typeLabel}`
      );
      const body = encodeURIComponent(
        isEn
          ? `Name: ${name}\nEmail: ${email}\nPhone: ${phone || 'Not provided'}\nService / Type: ${typeLabel}\nMessage:\n${msg}`
          : `الاسم: ${name}\nالبريد: ${email}\nالهاتف: ${phone || 'غير مدخل'}\nنوع الطلب: ${typeLabel}\nالرسالة:\n${msg}`
      );
      window.location.href = `mailto:adgadabdallahgad@gmail.com?subject=${subject}&body=${body}`;
      window.showToast(t('contact.toast.emailReady', 'تم تجهيز الرسالة وفتح برنامج البريد الإلكتروني.'));
    });
  }

  const waBtn = document.getElementById('sendWhatsappBtn');
  if (waBtn) {
    waBtn.addEventListener('click', () => {
      const name = (document.getElementById('userName')?.value || '').trim();
      const selectEl = document.getElementById('requestType');
      const typeLabel = selectEl ? selectEl.options[selectEl.selectedIndex].text : '';
      const msg = (document.getElementById('userMessage')?.value || '').trim();
      const isEn = document.documentElement.lang === 'en';
      const text = encodeURIComponent(
        isEn
          ? `Hello A.D.Gad, I am ${name || 'a new client'} (${typeLabel || 'Inquiry'}): ${msg || 'I would like to discuss a project.'}`
          : `مرحباً A.D.Gad، أنا ${name || 'عميل جديد'} (${typeLabel || 'استفسار'}): ${msg || 'أرغب في الاستفسار عن خدماتكم.'}`
      );
      window.open(`https://api.whatsapp.com/send/?phone=201115255682&text=${text}`, '_blank', 'noopener,noreferrer');
      window.showToast(t('contact.toast.waOpen', 'تم فتح محادثة واتساب مباشرة.'));
    });
  }

  /* Copy Email / Phone Buttons */
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const val = btn.dataset.copy || '';
      if (navigator.clipboard && val) {
        navigator.clipboard.writeText(val).then(() => {
          window.showToast(t('toast.copied', 'تم النسخ إلى الحافظة!'));
        }).catch(() => {});
      }
    });
  });
})();
