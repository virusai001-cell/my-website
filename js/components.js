/* مكونات العرض: كل دالة تستقبل بيانات وتُرجع HTML */
(function () {
  const { SITE, CONTENT } = window;

  const escapeHtml = (value) =>
    String(value).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const text = (value) => escapeHtml(value.replaceAll('{brand}', SITE.brand));
  const icon = (name, cls = 'icon') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;

  /* شريط متحرك: المجموعة مكررة، والنسخ الإضافية مخفية عن قارئ الشاشة */
  const marquee = (items, { reverse = false, seconds = 40, cls = '' } = {}) => {
    const group = (hidden) => `<div class="marquee__group"${hidden ? ' aria-hidden="true"' : ''}>${items}</div>`;
    return `<div class="marquee ${cls}"><div class="marquee__track${reverse ? ' is-reverse' : ''}" style="--time:${seconds}s">${group(false)}${group(true)}</div></div>`;
  };

  const industry = ([name, label]) => `<span class="industry">${icon(name)}${text(label)}</span>`;

  const step = ({ icon: name, title, text: body }, index, all) => `
    <article class="step reveal" style="--d:${index}">
      <div class="step__icon">${icon(name)}</div>
      <div class="step__dots" aria-hidden="true">${all.map((_, i) => `<i class="${i <= index ? 'on' : ''}"></i>`).join('')}</div>
      <h3>${text(title)}</h3>
      <p>${text(body)}</p>
    </article>`;

  const feature = ({ image, alt, title, text: body }, index) => `
    <article class="feature reveal" style="--d:${index % 3}">
      <div class="feature__img"><img src="${image}" alt="${text(alt)}" width="900" height="560" loading="lazy"></div>
      <div class="feature__body"><h3>${text(title)}</h3><p>${text(body)}</p></div>
    </article>`;

  const tool = ({ name, slug, mono, kind }) => `
    <div class="tool">
      <div class="tool__logo"><b dir="ltr">${mono}</b>${slug ? `<img src="https://cdn.simpleicons.org/${slug}" alt="" width="30" height="30" data-tool-logo>` : ''}</div>
      <div><h3 dir="ltr">${text(name)}</h3><p>${text(kind)}</p></div>
    </div>`;

  const service = ({ id, tone, icon: name, title, text: body, points, cta }, index) => `
    <article class="service service--${tone} reveal" style="--d:${index % 2}">
      <div class="service__top">
        <div><h3>${text(title)}</h3><p>${text(body)}</p></div>
        <div class="service__icon">${icon(name)}</div>
      </div>
      <div class="service__bottom">
        <ul>${points.map((p) => `<li>${icon('check-circle')}${text(p)}</li>`).join('')}</ul>
        <a class="service__btn" href="#services" data-service="${id}">${text(cta)}</a>
      </div>
    </article>`;

  const serviceLink = ({ id, title }) => `<a href="#services" data-service="${id}">${text(title)}</a>`;

  const faq = ([question, answer], id) => `
    <div class="qa">
      <h3><button type="button" aria-expanded="false" aria-controls="qa-${id}"><span>${text(question)}</span>${icon('plus')}</button></h3>
      <div class="qa__a" id="qa-${id}"><div><p>${text(answer)}</p></div></div>
    </div>`;

  const faqColumns = (items) => {
    const half = Math.ceil(items.length / 2);
    const html = items.map(faq);
    return `<div>${html.slice(0, half).join('')}</div><div>${html.slice(half).join('')}</div>`;
  };

  const socialNames = { instagram: 'إنستجرام', facebook: 'فيسبوك', behance: 'بيهانس', linkedin: 'لينكدإن', youtube: 'يوتيوب' };
  const social = ([key, url]) => url
    ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener" aria-label="${socialNames[key]}">${icon(key)}</a>`
    : `<span aria-hidden="true">${icon(key)}</span>`;

  const contact = () => {
    const rows = [];
    if (SITE.whatsapp) rows.push(`<a href="https://wa.me/${escapeHtml(SITE.whatsapp)}" target="_blank" rel="noopener"><small>واتساب</small><span dir="ltr">+${escapeHtml(SITE.whatsapp)}</span></a>`);
    if (SITE.email) rows.push(`<a href="mailto:${escapeHtml(SITE.email)}"><small>البريد الإلكتروني</small><span dir="ltr">${escapeHtml(SITE.email)}</span></a>`);
    rows.push('<a href="#contact"><small>طلب مشروع</small><span>املأ نموذج الطلب</span></a>');
    rows.push('<a href="#contact" data-need="call"><small>مكالمة تعارف</small><span>احجز موعدك</span></a>');
    return rows.join('');
  };

  const serviceDialog = ({ id, title, detail, deliverables, image }) => `
    <button class="service-dialog__close" type="button" aria-label="إغلاق" data-close>${icon('close')}</button>
    <img src="${image}" alt="" width="900" height="560">
    <div class="service-dialog__body">
      <h2 id="dialog-title">${text(title)}</h2>
      <p>${text(detail)}</p>
      <h3>ماذا تستلم؟</h3>
      <ul>${deliverables.map((d) => `<li>${icon('check-circle')}${text(d)}</li>`).join('')}</ul>
      <a class="btn btn--primary" href="#contact" data-pick="${id}">اطلب هذه الخدمة ${icon('arrow')}</a>
    </div>`;

  const C = CONTENT;
  const renderers = {
    'nav-services': () => C.services.map(serviceLink).join(''),
    'footer-services': () => C.services.map(serviceLink).join(''),
    'footer-industries': () => C.industries.flat().slice(0, 8).map(([, label]) => `<li>${text(label)}</li>`).join(''),
    industries: () => C.industries.map((row, i) => marquee(row.map(industry).join(''), { reverse: i % 2 === 1, seconds: 38 + i * 6 })).join(''),
    steps: () => C.steps.map(step).join(''),
    features: () => C.features.map(feature).join(''),
    tools: () => C.tools.map((row, i) => marquee(row.map(tool).join(''), { reverse: i % 2 === 1, seconds: 45 + i * 6, cls: 'marquee--tools' })).join(''),
    services: () => C.services.map(service).join(''),
    'studio-tabs': () => C.studio.map(({ label }, i) => `<button type="button" role="tab" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" aria-controls="studio-view">${text(label)}</button>`).join(''),
    'studio-views': () => C.studio.map(({ image, alt }, i) => `<img class="${i === 0 ? 'is-on' : ''}" src="${image}" alt="${text(alt)}" width="1400" height="900" loading="lazy">`).join(''),
    faqs: () => faqColumns(C.faqs),
    social: () => Object.entries(SITE.social).map(social).join(''),
    contact,
  };

  window.COMPONENTS = { renderers, serviceDialog };
})();
