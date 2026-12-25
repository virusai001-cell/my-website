/* تشغيل الصفحة: عرض المكونات ثم ربط التفاعلات */
(function () {
  const { SITE, CONTENT, COMPONENTS } = window;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  function renderPage() {
    $$('[data-render]').forEach((el) => { el.innerHTML = COMPONENTS.renderers[el.dataset.render](); });
    $$('[data-brand]').forEach((el) => { el.textContent = SITE.brand; });
    $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
    document.title = `${SITE.brand} | وكالة إبداعية للتصميم والفيديو والبرمجة`;
    CONTENT.services.forEach(({ id, title }) => {
      const option = new Option(title, title);
      option.dataset.id = id;
      $('#f-service').add(option);
    });
    // لو تعذر تحميل شعار الأداة تظهر الحروف البديلة تحته
    $$('[data-tool-logo]').forEach((img) => {
      const markLoaded = () => img.parentElement.classList.add('has-logo');
      if (img.complete && img.naturalWidth) markLoaded();
      img.addEventListener('load', markLoaded);
      img.addEventListener('error', () => img.remove());
    });
  }

  function initHeader() {
    const header = $('#header');
    const button = $('.menu-btn');
    const items = $$('.nav__item');
    const desktop = matchMedia('(min-width: 1140px)');

    const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 20);
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });

    const setItem = (item, open) => {
      item.classList.toggle('is-open', open);
      $('.nav__link', item).setAttribute('aria-expanded', open);
    };
    const closeItems = (except) => items.forEach((item) => item !== except && setItem(item, false));
    const setMenu = (open) => {
      document.body.classList.toggle('menu-open', open);
      button.setAttribute('aria-expanded', open);
      button.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
      if (!open) closeItems();
    };

    button.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
    items.forEach((item) => {
      $('.nav__link', item).addEventListener('click', (event) => {
        // على الكمبيوتر الفأرة تفتح القائمة بالمرور، فلا نغلقها بالضغطة نفسها
        const byMouse = desktop.matches && event.detail > 0 && matchMedia('(hover: hover)').matches;
        closeItems(item);
        setItem(item, byMouse || !item.classList.contains('is-open'));
      });
      item.addEventListener('pointerenter', (e) => { if (desktop.matches && e.pointerType === 'mouse') { closeItems(item); setItem(item, true); } });
      item.addEventListener('pointerleave', (e) => { if (desktop.matches && e.pointerType === 'mouse') setItem(item, false); });
    });
    $('#menu').addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('click', (e) => { if (!e.target.closest('.nav__item')) closeItems(); });
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const openItem = items.find((item) => item.classList.contains('is-open'));
      if (openItem) { setItem(openItem, false); $('.nav__link', openItem).focus(); }
      else if (document.body.classList.contains('menu-open')) { setMenu(false); button.focus(); }
    });
    desktop.addEventListener('change', () => setMenu(false));
  }

  function initReveal() {
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      observer.unobserve(entry.target);
    }), { threshold: 0.12 });
    $$('.reveal').forEach((el) => observer.observe(el));
  }

  function initFaq() {
    const rows = $$('.qa');
    const all = $('.faq__all');
    const setRow = (row, open) => {
      row.classList.toggle('is-open', open);
      $('button', row).setAttribute('aria-expanded', open);
    };
    const syncAll = () => {
      const open = rows.every((row) => row.classList.contains('is-open'));
      all.setAttribute('aria-pressed', open);
      all.textContent = open ? 'إخفاء الكل' : 'عرض الكل';
    };
    rows.forEach((row) => $('button', row).addEventListener('click', () => {
      setRow(row, !row.classList.contains('is-open'));
      syncAll();
    }));
    all.addEventListener('click', () => {
      const open = all.getAttribute('aria-pressed') !== 'true';
      rows.forEach((row) => setRow(row, open));
      syncAll();
    });
  }

  function initStudio() {
    const tabs = $$('.window__tabs button');
    const views = $$('.window__view img');
    const select = (index) => {
      tabs.forEach((tab, i) => { tab.setAttribute('aria-selected', i === index); tab.tabIndex = i === index ? 0 : -1; });
      views.forEach((view, i) => view.classList.toggle('is-on', i === index));
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(i));
      tab.addEventListener('keydown', (e) => {
        const move = { ArrowLeft: 1, ArrowRight: -1 }[e.key];
        if (!move) return;
        const next = (i + move + tabs.length) % tabs.length;
        select(next);
        tabs[next].focus();
      });
    });
  }

  function initServiceDialog() {
    const dialog = $('#service-dialog');
    document.addEventListener('click', (event) => {
      const link = event.target.closest('[data-service]');
      if (!link) return;
      event.preventDefault();
      dialog.innerHTML = COMPONENTS.serviceDialog(CONTENT.services.find((s) => s.id === link.dataset.service));
      dialog.showModal();
      dialog.scrollTop = 0;
    });
    dialog.addEventListener('click', (event) => {
      const pick = event.target.closest('[data-pick]');
      if (pick) $(`#f-service option[data-id="${pick.dataset.pick}"]`).selected = true;
      if (pick || event.target === dialog || event.target.closest('[data-close]')) dialog.close();
    });
  }

  function initForm() {
    const form = $('#lead-form');
    const status = $('.form-status');
    const needs = { call: 'حجز مكالمة', quote: 'طلب عرض سعر' };

    document.addEventListener('click', (event) => {
      const link = event.target.closest('[data-need]');
      if (link) $(`[name="need"][value="${needs[link.dataset.need]}"]`).checked = true;
    });

    const setStatus = (message, kind) => { status.textContent = message; status.dataset.kind = kind; };
    const mark = (field) => {
      field.closest('.field')?.classList.toggle('is-invalid', !field.checkValidity());
      field.setAttribute('aria-invalid', !field.checkValidity());
    };
    form.addEventListener('input', (e) => { if (e.target.closest('.is-invalid')) mark(e.target); });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const fields = $$('input:not([type=radio]), select', form);
      fields.forEach(mark);
      const firstInvalid = fields.find((field) => !field.checkValidity());
      if (firstInvalid) {
        setStatus('راجع الحقول المحددة بالأحمر.', 'error');
        firstInvalid.focus();
        return;
      }
      const data = Object.fromEntries(new FormData(form));
      const message = [
        `طلب جديد من موقع ${SITE.brand}`,
        `الاسم: ${data.name}`, `النشاط: ${data.company}`, `البريد: ${data.email}`,
        `الجوال: ${data.code} ${data.phone}`, `الخدمة: ${data.service}`,
        `موعد البدء: ${data.start}`, `نوع الطلب: ${data.need}`,
      ].join('\n');

      if (SITE.whatsapp) {
        open(`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
        setStatus('فتحنا واتساب برسالة جاهزة. اضغط إرسال هناك لإتمام الطلب.', 'ok');
      } else if (SITE.email) {
        location.href = `mailto:${SITE.email}?subject=${encodeURIComponent('طلب مشروع جديد')}&body=${encodeURIComponent(message)}`;
        setStatus('فتحنا بريدك برسالة جاهزة. اضغط إرسال هناك لإتمام الطلب.', 'ok');
      } else {
        setStatus('البيانات مكتملة، لكنها لم تُرسل: أضف رقم واتساب أو بريدًا في js/config.js لتفعيل الإرسال.', 'error');
      }
    });
  }

  function initFloatingChat() {
    if (!SITE.whatsapp) return;
    const link = $('.float-chat');
    link.href = `https://wa.me/${SITE.whatsapp}`;
    link.target = '_blank';
    link.rel = 'noopener';
  }

  renderPage();
  initHeader();
  initReveal();
  initFaq();
  initStudio();
  initServiceDialog();
  initForm();
  initFloatingChat();
})();
