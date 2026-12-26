/* Shared interactions for the three public pages. */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  const nav = $('#navigation'), toggle = $('#nav-toggle'), market = $('#market');
  function menu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  }
  toggle.addEventListener('click', () => menu(!nav.classList.contains('open')));
  document.addEventListener('click', e => { if (!toggle.contains(e.target)) menu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); toggle.focus(); }
  });
  document.addEventListener('focusin', e => { if (!e.target.closest('.mast')) menu(false); });

  const choice = $('#example'), message = $('#message'), drafts = new Map();
  const template = id => $('[data-edit="' + id + '"]').previousElementSibling;
  function loadMessage() {
    const s = template(choice.value);
    message.value = drafts.get(choice.value) ?? s.textContent.slice(s.querySelector('strong').textContent.length).trim();
    $('#copy-status').textContent = drafts.has(choice.value) ? 'مسودتك المعدّلة' : 'تعديلاتك تبقى في هذه الصفحة.';
  }
  if (choice) {
    message.addEventListener('input', () => {
      drafts.set(choice.value, message.value);
      $('#copy-status').textContent = 'مسودتك المعدّلة';
    });
    choice.addEventListener('change', loadMessage);
    $('#restore').onclick = () => { drafts.delete(choice.value); loadMessage(); };
    all('[data-edit]').forEach(button => button.onclick = () => {
      choice.value = button.dataset.edit;
      loadMessage();
      message.focus({preventScroll:true});
      $('.workbench').scrollIntoView({block:'center'});
    });
    $('#copy').onclick = async () => {
      if (!message.value.trim()) {
        $('#copy-status').textContent = 'اكتب رسالتك أولاً.';
        message.focus(); return;
      }
      try {
        await navigator.clipboard.writeText(message.value);
        $('#copy-status').textContent = 'تم نسخ الرسالة.';
      } catch {
        message.focus(); message.select();
        $('#copy-status').textContent = 'حدّدنا النص لك. اختر «نسخ» من جهازك.';
      }
    };
  }
  const calc = $('.calculator');
  if (calc) {
    const fields = ['leads','forms','booked'].map(name => $('#' + name));
    function calculate() {
      fields.forEach((field,i) => {
        if (i) {
          field.max = fields[i-1].value;
          field.value = Math.min(+field.value, +field.max);
        }
        $('#' + field.id + '-value').value = field.value;
        
      });
      const [total, , booked] = fields.map(field => +field.value);
      const value = Math.round(booked * 1000 / total) / 10;
      $('#rate').textContent = value + '%';
      $('.gauge').style.setProperty('--pct',value + '%');
      $('#rate-text').textContent = 'الحجوزات المؤكدة ' + booked + ' من أصل ' + total;
    }
    fields.forEach(f => f.oninput = calculate);
    $('#reset-calc').onclick = () => {
      fields.forEach((f,i) => { if (i) f.max = fields[i-1].value; f.value = f.defaultValue; });
      calculate();
    };
    calculate();
  }

  const phone = $('.handset');
  function updateOrder() {
    const size = $('input[name="size"]:checked').value;
    const city = market.selectedOptions[0].dataset.city;
    const item = 'عود المساء · ' + size + ' مل';
    const preview = $('#choose').hidden;
    $('#receipt').textContent = item;
    $('#receipt-title').textContent = preview ? 'الطلب جاهز' : 'ملخّص الطلب';
    $('#order-text').textContent = item + '، التوصيل إلى ' + city + '.';
    $('#preview span').textContent = preview ? 'تعديل الطلب' : 'عاين الطلب';
    $('#preview').setAttribute('aria-expanded',String(preview));
    phone.classList.toggle('confirmed', preview);
  }
  if (phone) {
    all('input[name="size"]').forEach(r => r.onchange = updateOrder);
    $('#preview').onclick = () => {
      $('#order-summary').hidden = !$('#order-summary').hidden;
      $('#choose').hidden = !$('#order-summary').hidden;
      updateOrder();
    };
  }

  const replies = {
    institutes: [['عندكم دورة مسائية للمبتدئين؟','حيّاك! اختر الفترة المسائية وحدّد مستواك من رابط التسجيل، وفريق المعهد يتواصل معك بالمواعيد المتاحة.'],
      ['في دورة مسائية للمبتدئين؟','أهلاً فيك! فيك تختار الفترة المسائية وتحدّد مستواك من رابط التسجيل. فريق المعهد بيتواصل معك ليخبرك بالمواعيد المتاحة.']],
    stores: [['وش الأحجام المتوفرة؟','يا هلا! تلقى الأحجام المتوفرة في رابط الطلب. اختر الحجم والكمية عشان نراجع طلبك ونؤكّد التوصيل.'],
      ['شو الأحجام المتوفرة؟','أهلاً فيك! فيك تشوف الأحجام المتوفرة برابط الطلب. اختار الحجم والكمية ومنتواصل معك لتأكيد التوصيل.']],
    clinics: [['ممكن أحجز بعد الدوام؟','حيّاك! اختر الفترة المسائية في رابط طلب الموعد. فريق الاستقبال يتواصل معك لتأكيد الوقت المناسب.'],
      ['فيني احجز بعد الدوام؟','أهلاً فيك! اختار الفترة المسائية برابط الموعد، وفريق الاستقبال بيتواصل معك لتأكيد الوقت.']]
  };
  function reply(kind) {
    const [q,a] = replies[kind][market.value === 'sy' ? 1 : 0];
    $('#question').textContent = q;
    $('#answer').textContent = a;
    $('#reply-demo').href = '/#'+kind;
    all('[data-kind]').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.kind === kind)));
  }
  all('[data-kind]').forEach(b => b.onclick = () => reply(b.dataset.kind));
  function localize() {
    const option = market.selectedOptions[0];
    all('[data-place]').forEach(e => e.textContent = option.textContent);
    all('[data-city]:not(option)').forEach(e => e.textContent = option.dataset.city);
    if (phone) {
      $('#inquiry').textContent = market.value === 'sy' ? 'في توصيل لدمشق؟' : 'فيه توصيل إلى '+option.dataset.city+'؟';
      updateOrder();
    }
    if (choice) loadMessage();
    if (calc) {
      reply($('[data-kind][aria-pressed=true]').dataset.kind);
      const number = window.REVO_CONFIG?.whatsappNumber;
      if (number) all('[data-agency]').forEach(a => {
        a.href = 'https://wa.me/'+number+'?text='+encodeURIComponent('مرحباً ريفو، أرغب بمناقشة أتمتة الردود باسم وكالتنا. السوق: '+option.textContent+'.');
      });
    }
    window.dispatchEvent(new Event('revo:market'));
  }
  function syncMarket() {
    try {
      const saved = sessionStorage.getItem('revo-market');
      if (Array.from(market.options).some(o=>o.value === saved)) market.value = saved;
    } catch {}
    localize();
  }
  market.onchange = () => {
    try { sessionStorage.setItem('revo-market',market.value); } catch {}
    localize();
  };
  window.addEventListener('pageshow',syncMarket);
  syncMarket();
})();
