/* ============================================================
   مؤسسة جودة النظافة الفائقة - جافاسكريبت الموقع
   ============================================================ */

document.addEventListener('DOMContentLoaded', function () {

  /* ---------------- رقم الواتساب الأساسي ---------------- */
  const WHATSAPP_NUMBER = '966562704748'; // بدون + وبدون صفر في البداية

  /* ---------------- تفعيل الناف بار عند التمرير ---------------- */
  const mainNav = document.querySelector('.main-nav');
  const backToTop = document.querySelector('.back-to-top');

  window.addEventListener('scroll', function () {
    if (window.scrollY > 60) {
      mainNav.classList.add('scrolled');
      mainNav.style.boxShadow = '0 4px 25px rgba(0,0,0,.1)';
    } else {
      mainNav.style.boxShadow = '0 2px 20px rgba(0,0,0,.05)';
    }
    if (backToTop) {
      window.scrollY > 500 ? backToTop.classList.add('show') : backToTop.classList.remove('show');
    }
  });

  if (backToTop) {
    backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* ---------------- إغلاق قائمة الموبايل عند اختيار رابط ---------------- */
  document.querySelectorAll('.main-nav .nav-link').forEach(link => {
    link.addEventListener('click', () => {
      const navCollapse = document.querySelector('.navbar-collapse');
      if (navCollapse && navCollapse.classList.contains('show')) {
        bootstrap.Collapse.getOrCreateInstance(navCollapse).hide();
      }
    });
  });

  /* ============================================================
     أنيميشن الظهور عند التمرير (Intersection Observer)
     ============================================================ */
  const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('show');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach(el => revealObserver.observe(el));

  /* ============================================================
     عداد الإحصائيات المتحرك
     ============================================================ */
  const counters = document.querySelectorAll('.stat-box .num');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = +el.getAttribute('data-count');
        let current = 0;
        const increment = target / 60;
        const suffix = el.getAttribute('data-suffix') || '';
        const step = () => {
          current += increment;
          if (current < target) {
            el.textContent = Math.ceil(current) + suffix;
            requestAnimationFrame(step);
          } else {
            el.textContent = target + suffix;
          }
        };
        step();
        counterObserver.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(c => counterObserver.observe(c));

  /* ============================================================
     فلتر معرض الأعمال (صور / فيديوهات / الكل)
     ============================================================ */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', function () {
      filterBtns.forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      const filter = this.getAttribute('data-filter');

      galleryItems.forEach(item => {
        const type = item.getAttribute('data-type');
        if (filter === 'all' || filter === type) {
          item.classList.remove('hide');
          item.style.animation = 'none';
          void item.offsetWidth; /* إعادة تشغيل الأنيميشن */
          item.style.animation = 'popIn .5s forwards';
        } else {
          item.classList.add('hide');
        }
      });
    });
  });

  /* ============================================================
     مودال تكبير الصور والفيديوهات (لايت بوكس مخصص)
     ============================================================ */
  const modal = document.getElementById('mediaModal');
  const modalInner = modal.querySelector('.modal-inner');
  const modalClose = modal.querySelector('.modal-close');
  const modalNext = modal.querySelector('.modal-nav.next');
  const modalPrev = modal.querySelector('.modal-nav.prev');

  let currentList = [];
  let currentIndex = 0;

  function getVisibleGalleryArray() {
    return Array.from(galleryItems).filter(item => !item.classList.contains('hide'));
  }

  function openModal(index, list) {
    currentList = list;
    currentIndex = index;
    renderModal();
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function renderModal() {
    const item = currentList[currentIndex];
    const type = item.getAttribute('data-type');
    const src = item.getAttribute('data-src');
    modalInner.querySelectorAll('img, video').forEach(el => el.remove());

    let mediaEl;
    if (type === 'video') {
      mediaEl = document.createElement('video');
      mediaEl.src = src;
      mediaEl.controls = true;
      mediaEl.autoplay = true;
      mediaEl.setAttribute('playsinline', '');
    } else {
      mediaEl = document.createElement('img');
      mediaEl.src = src;
      mediaEl.alt = 'صورة من أعمال مؤسسة جودة النظافة الفائقة';
    }
    mediaEl.classList.add('media-placeholder');
    modalInner.insertBefore(mediaEl, modalClose.nextSibling ? modalClose : null);
    modalInner.appendChild(mediaEl);
    modalInner.appendChild(modalClose);
    modalInner.appendChild(modalPrev);
    modalInner.appendChild(modalNext);
  }

  function closeModal() {
    modal.classList.remove('active');
    document.body.style.overflow = '';
    /* إيقاف أي فيديو مشغل */
    modalInner.querySelectorAll('video').forEach(v => v.pause());
  }

  galleryItems.forEach((item) => {
    item.addEventListener('click', function () {
      const visibleList = getVisibleGalleryArray();
      const idx = visibleList.indexOf(this);
      openModal(idx, visibleList);
    });
  });

  modalClose.addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) {
    if (e.target === modal) closeModal();
  });

  modalNext.addEventListener('click', function () {
    currentIndex = (currentIndex + 1) % currentList.length;
    renderModal();
  });
  modalPrev.addEventListener('click', function () {
    currentIndex = (currentIndex - 1 + currentList.length) % currentList.length;
    renderModal();
  });

  document.addEventListener('keydown', function (e) {
    if (!modal.classList.contains('active')) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowLeft') modalNext.click(); /* RTL: يسار = التالي */
    if (e.key === 'ArrowRight') modalPrev.click();
  });

  /* ============================================================
     سلايدر قبل / بعد (Before & After) - سحب أو تمرير الفأرة
     ============================================================ */
  document.querySelectorAll('.ba-card').forEach(card => {
    const beforeWrap = card.querySelector('.ba-before-wrap');
    const handle = card.querySelector('.ba-handle');
    let dragging = false;

    function setPosition(percentFromRight) {
      /* percentFromRight: 0 -> يمين الصورة بالكامل بعد , 100 -> قبل بالكامل */
      const clamped = Math.max(5, Math.min(95, percentFromRight));
      beforeWrap.style.width = clamped + '%';
      handle.style.right = clamped + '%';
      const cardWidth = card.offsetWidth;
      beforeWrap.querySelector('img').style.setProperty('--wrap-width', (cardWidth / (clamped / 100)) + 'px');
      beforeWrap.querySelector('img').style.width = (100 / (clamped / 100)) + '%';
    }

    function updateFromClientX(clientX) {
      const rect = card.getBoundingClientRect();
      const xFromRight = rect.right - clientX;
      const percent = (xFromRight / rect.width) * 100;
      setPosition(percent);
    }

    card.addEventListener('mousemove', function (e) {
      if (dragging) return;
      updateFromClientX(e.clientX);
    });
    card.addEventListener('mousedown', () => dragging = true);
    window.addEventListener('mouseup', () => dragging = false);
    window.addEventListener('mousemove', function (e) {
      if (dragging) updateFromClientX(e.clientX);
    });

    /* دعم اللمس للموبايل */
    card.addEventListener('touchmove', function (e) {
      const touch = e.touches[0];
      updateFromClientX(touch.clientX);
    }, { passive: true });

    setPosition(50);
  });

  /* ============================================================
     نموذج طلب الخدمة -> إرسال عبر واتساب
     ============================================================ */
  const requestForm = document.getElementById('serviceRequestForm');
  if (requestForm) {
    requestForm.addEventListener('submit', function (e) {
      e.preventDefault();

      const name = document.getElementById('reqName').value.trim();
      const phone = document.getElementById('reqPhone').value.trim();
      const area = document.getElementById('reqArea').value;
      const service = document.getElementById('reqService').value;
      const date = document.getElementById('reqDate').value;
      const notes = document.getElementById('reqNotes').value.trim();

      if (!name || !phone || !area || !service) {
        showFormAlert('من فضلك عبّي كل الحقول المطلوبة أول ما نقدر نتواصل معاك 🙏', 'danger');
        return;
      }

      let message = `مرحباً، أنا *${name}*%0A`;
      message += `أرغب في طلب خدمة: *${service}*%0A`;
      message += `المنطقة: *${area}*%0A`;
      message += `رقم التواصل: ${phone}%0A`;
      if (date) message += `التاريخ المفضل: ${date}%0A`;
      if (notes) message += `ملاحظات: ${notes}%0A`;
      message += `%0Aتم الإرسال من موقع مؤسسة جودة النظافة الفائقة`;

      const waLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;
      showFormAlert('تمام! جاري تحويلك للواتساب لإتمام الطلب ✅', 'success');
      setTimeout(() => window.open(waLink, '_blank'), 900);
      requestForm.reset();
    });
  }

  function showFormAlert(msg, type) {
    let alertBox = document.getElementById('formAlertBox');
    if (!alertBox) {
      alertBox = document.createElement('div');
      alertBox.id = 'formAlertBox';
      requestForm.prepend(alertBox);
    }
    alertBox.className = `alert alert-${type} rounded-3`;
    alertBox.textContent = msg;
    alertBox.style.animation = 'popIn .4s forwards';
  }

  /* ============================================================
     أزرار "اطلب الخدمة" السريعة من كروت الخدمات -> تعبئة الفورم
     ============================================================ */
  document.querySelectorAll('[data-service-request]').forEach(btn => {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      const serviceName = this.getAttribute('data-service-request');
      const reqServiceSelect = document.getElementById('reqService');
      if (reqServiceSelect) {
        [...reqServiceSelect.options].forEach(opt => {
          if (opt.text.trim() === serviceName.trim()) reqServiceSelect.value = opt.value;
        });
      }
      document.querySelector('#contact-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  /* ============================================================
     الأكورديون: تحريك السهم عند الفتح مدمج مع بوتستراب افتراضياً
     ============================================================ */

  /* ============================================================
     تعيين السنة الحالية في الفوتر
     ============================================================ */
  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

});
