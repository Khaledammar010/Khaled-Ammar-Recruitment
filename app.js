/* ========================================================================== 
  app.js — ا/ خالد عمار لتوظيف العمال
  Professional Recruitment Landing Page — Interactions & Logic
  ========================================================================== */

document.addEventListener('DOMContentLoaded', function () {
  // تهيئة كل المكونات التفاعلية عند تحميل الصفحة
  initCountdown();          // 1. المؤقت التنازلي للندرة
  initWorkerCounter();      // 2. عداد العمال (يزيد ديناميكياً)
  initShiftCalculator();    // 3. حاسبة الرواتب والورديات
  initFaqAccordion();       // 4. الأكورديون للأسئلة الشائعة
  initFormHandler();        // 5. نموذج التقديم → واتساب
  initWhatsAppLinks();     // 6. روابط واتساب ذكية ومتعقبة
  initMobileStickyBar();   // 7. سلوك شريط الموبايل السفلي
  initSmoothScroll();      // 10. تمرير سلس للروابط الداخلية
  initOptionButtons();     // 11. مزامنة أزرار اختيار طريقة التقديم
  initStickyApply();       // 12. زر التقديم السريع في شريط الموبايل
  initHeaderScroll();      // 13. تأثير الهيدر عند التمرير
  initContentCollapsibles(); // 14. طي/فك الأقسام النصية الكثيفة
});

/* ──────────────────────────────────────────────
   1. المؤقت التنازلي للندرة (يُحفظ في localStorage)
  ────────────────────────────────────────────── */
function initCountdown() {
  const daysEl    = document.getElementById('days');
  const hoursEl   = document.getElementById('hours');
  const minutesEl = document.getElementById('minutes');
  const secondsEl = document.getElementById('seconds');

  // إذا لم تكن العناصر موجودة، نخرج فوراً لتجنب الأخطاء
  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

  const STORAGE_KEY = 'khaled_countdown_v2';
  let target = localStorage.getItem(STORAGE_KEY);

  // المدة الافتراضية: 2 يوم + 14 ساعة + 35 دقيقة + 0 ثانية
  const DEFAULT_DURATION = ((2 * 24 * 60 * 60) + (14 * 60 * 60) + (35 * 60) + 0) * 1000;

  if (!target) {
    target = Date.now() + DEFAULT_DURATION;
    localStorage.setItem(STORAGE_KEY, target.toString());
  } else {
    target = parseInt(target, 10);

    // إذا انتهى الوقت، نجدده تلقائياً
    if (target < Date.now()) {
      target = Date.now() + DEFAULT_DURATION;
      localStorage.setItem(STORAGE_KEY, target.toString());
    }
  }

  /**
   * دالة التحديث كل ثانية
   */
  function tick() {
    const now = Date.now();
    const diff = target - now;

    if (diff <= 0) {
      // انتهى الوقت → عرض أصفار
      daysEl.textContent    = '00';
      hoursEl.textContent   = '00';
      minutesEl.textContent = '00';
      secondsEl.textContent = '00';

      // إخفاء بنر الندرة بعد الانتهاء
      const banner = document.querySelector('.scarcity-banner');
      if (banner) banner.style.display = 'none';

      clearInterval(timerInterval);
      return;
    }

    daysEl.textContent    = String(Math.floor(diff / 86400000)).padStart(2, '0');
    hoursEl.textContent   = String(Math.floor((diff % 86400000) / 3600000)).padStart(2, '0');
    minutesEl.textContent = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
    secondsEl.textContent = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
  }

  // تحديث فوري أول مرة
  tick();

  // تحديث كل ثانية
  const timerInterval = setInterval(tick, 1000);
}

/* ──────────────────────────────────────────────
   2. عداد العمال — يزيد +1 كل دقيقة تلقائياً
   ─────────────────────────────────────────────── */
function initWorkerCounter() {
  const el = document.getElementById('workerCounter');
  if (!el) return;

  // أبقَ العداد متسقاً عبر الزيارات: بداية من الرقم المطلوب وزيادة +1 كل ساعة
  const STORAGE_KEY = 'khaled_worker_base_v3';
  const START_COUNT = 2839;
  const HOUR_MS = 60 * 60 * 1000;

  let base = { count: START_COUNT, ts: Date.now() };
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) base = JSON.parse(stored);
  } catch (e) { /* ignore parse errors */ }

  const now = Date.now();
  // حساب الساعات المفقودة منذ آخر تخزين
  const elapsedHours = Math.floor((now - base.ts) / HOUR_MS);
  if (elapsedHours > 0) {
    base.count += elapsedHours;
    base.ts += elapsedHours * HOUR_MS;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(base));
  }

  function fmt(n) {
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  el.textContent = fmt(base.count);

  function animatePulse() {
    el.style.transition = 'transform 0.35s ease, color 0.35s ease';
    el.style.transform = 'scale(1.12)';
    el.style.color = 'var(--accent-orange, #ff9800)';
    setTimeout(function () {
      el.style.transform = 'scale(1)';
      el.style.color = '';
    }, 420);
  }

  // ننتظر حتى بداية الساعة التالية ثم نزيد 1 كل ساعة
  function scheduleNext() {
    const now = Date.now();
    const untilNextHour = HOUR_MS - (now % HOUR_MS);
    setTimeout(function () {
      base.count += 1;
      base.ts = Date.now();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(base));
      el.textContent = fmt(base.count);
      animatePulse();

      // بعد الزيادة الأولى، اضبط تكرار كل ساعة
      setInterval(function () {
        base.count += 1;
        base.ts = Date.now();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(base));
        el.textContent = fmt(base.count);
        animatePulse();
      }, HOUR_MS);
    }, untilNextHour);
  }

  scheduleNext();
}

/* ──────────────────────────────────────────────
   3. حاسبة الرواتب والورديات
   ────────────────────────────────────────────── */
const shiftData = {
  '16': {
    salary:    '18,500 جنيه',
    workHours: '13 ساعة عمل + 3 ساعات راحة',
    titleTag:  'الوردية الذهبية (الأكثر طلباً) ⭐',
    factories: 'مصانع أغذية رائدة وقريبة منك'
  },
  '12': {
    salary:    '13,000 جنيه',
    workHours: '10 ساعات عمل + 2 ساعة راحة',
    titleTag:  'وردية الاستقرار والراحة ',
    factories: 'مصانع تعبئة وتغليف غذائي قريبة ومريحة'
  },
  '8': {
    salary:    '9,000 جنيه',
    workHours: '7 ساعات عمل + 1 ساعة راحة',
    titleTag:  'الوردية الخفيفة (مريحة) ✓',
    factories: 'مصانع أغذية مرنة وسرعة البدء'
  }
};

function initShiftCalculator() {
  const shiftBtns   = document.querySelectorAll('.shift-btn');
  const salaryEl    = document.getElementById('shiftSalary');
  const hoursEl     = document.getElementById('workHours');
  const tagEl       = document.getElementById('shiftTitleTag');
  const factoriesEl = document.getElementById('factoriesAvailable');
  const ctaBtn      = document.getElementById('calcCtaBtn');
  const detailsCard = document.getElementById('shiftDetails');

  // التحقق من وجود العناصر الأساسية
  if (!shiftBtns.length || !salaryEl) return;

  shiftBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      // إزالة الكلاس النشط من كل الأزرار
      shiftBtns.forEach(function (b) { b.classList.remove('active'); });

      // تفعيل الزر المحدد
      this.classList.add('active');

      const val  = this.getAttribute('data-shift');
      const data = shiftData[val];

      if (!data) return;

      // تحديث كارت التفاصيل مع أنيميشن إعادة التشغيل
      if (detailsCard) {
        detailsCard.classList.remove('shift-animate');
        void detailsCard.offsetWidth; // إعادة تشغيل الأنيميشن
        detailsCard.classList.add('shift-animate');
      }

      salaryEl.textContent    = data.salary;
      hoursEl.textContent     = data.workHours;
      tagEl.textContent       = data.titleTag;

      if (factoriesEl) {
        factoriesEl.textContent = data.factories;
      }

      // تحديث نص زر التقديم
      if (ctaBtn) {
        ctaBtn.textContent = 'تقديم على وردية الـ ' + val + ' ساعة فوراً ⚡';
      }
    });
  });

  // زر التقديم بالحاسبة → مزامنة مع الفورم + تمرير سلس
  if (ctaBtn) {
    ctaBtn.addEventListener('click', function (e) {
      e.preventDefault();

      const active = document.querySelector('.shift-btn.active');
      if (!active) return;

      const val = active.getAttribute('data-shift');
      const sel = document.getElementById('prefShift');

      // مزامنة قائمة الوردية في الفورم
      if (sel) {
        if (val === '16') {
          sel.value = '16 ساعة عمل - مرتب 18,500 جنيه (الأكثر طلباً) ⭐';
        } else if (val === '12') {
          sel.value = '12 ساعة عمل - مرتب 13,000 جنيه';
        } else {
          sel.value = '8 ساعات عمل - مرتب 9,000 جنيه';
        }
      }

      // تمرير سلس للفورم
      const form = document.getElementById('quick-apply');
      if (form) {
        form.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }
}

/* ──────────────────────────────────────────────
   4. التابات — شهادات العمال حسب المحافظات
   ─────────────────────────────────────────────── */
window.switchTestimonialTab = function (tabName) {
  // خريطة الأسماء
  const tabMap = {
    minya:    'المنيا',
    sohag:    'سوهاج',
    sharqia:  'الشرقية',
    qalyubia: 'القليوبية'
  };

  // تحديث الأزرار
  document.querySelectorAll('.tab-trigger').forEach(function (btn) {
    const label = btn.textContent.trim();
    const isTarget = label.includes(tabMap[tabName]) || label.includes('🏠');

    // إزالة الكلاس من الكل، ثم إضافته للهدف فقط
    btn.classList.remove('active');
  });

  // إضافة الكلاس النشط للزر المحدد
  const targetBtn = Array.from(document.querySelectorAll('.tab-trigger')).find(function (btn) {
    return btn.textContent.trim().includes(tabMap[tabName]);
  });
  if (targetBtn) targetBtn.classList.add('active');

  // إخفاء كل التابات وإظهار المحدد
  document.querySelectorAll('.tab-content-panel').forEach(function (p) {
    p.classList.remove('active');
  });

  const target = document.getElementById('tab-' + tabName);
  if (target) {
    target.classList.add('active');
  }
};

/* ──────────────────────────────────────────────
   5. اختيار طريقة التقديم → تمرير للفورم
   ─────────────────────────────────────────────── */
window.selectOption = function (val) {
  const sel = document.getElementById('prefOption');
  if (sel) {
    const optionMap = {
      free: 'الطريقة الأولى: تقديم مجاني بالكامل (0ج — بورق كامل)',
      quick: 'الطريقة الثانية: تقديم سريع (بـ 400ج بالبطاقة فقط وضمان سنة)',
      freeLegacy: 'الطريقة المجانية (بورق كامل - 0 جنيه)',
      quickLegacy: 'الطريقة السريعة (400ج مستردة - ببطاقة بس وضمان سنة)'
    };
    sel.value = optionMap[val] || val;
  }

  // تمرير سلس للفورم
  const form = document.getElementById('quick-apply');
  if (form) {
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
};

/**
 * نبض يتأكد إذا المتصفح جهاز مكتبي أو موبايل
 */
function isMobileDevice() {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}

/**
 * بناء رابط واتساب ديناميكي يناسب سطح المكتب والموبايل
 */
function buildWhatsAppUrl(text) {
  const base = isMobileDevice()
    ? 'https://api.whatsapp.com/send'
    : 'https://web.whatsapp.com/send';
  const phone = '201156984125';
  return `${base}?phone=${phone}&text=${encodeURIComponent(text)}`;
}

/**
 * تحديث روابط واتساب المباشرة كلها في الصفحة
 */
function initWhatsAppLinks() {
  document.querySelectorAll('a[data-wa-text]').forEach(function (link) {
    const text = link.dataset.waText || '';
    link.href = buildWhatsAppUrl(text);
  });
}

/**
 * شريط الموبايل السفلي يظهر ويختفي بناءً على تمرير الصفحة
 */
function initMobileStickyBar() {
  const bar = document.querySelector('.mobile-sticky-bottom-bar');
  if (!bar) return;

  let lastScroll = window.pageYOffset;
  let isVisible = true;

  window.addEventListener('scroll', function () {
    const current = window.pageYOffset;
    if (current > lastScroll + 20 && isVisible) {
      bar.classList.add('hide-mobile-bar');
      isVisible = false;
    } else if (current < lastScroll - 20 && !isVisible) {
      bar.classList.remove('hide-mobile-bar');
      isVisible = true;
    }
    lastScroll = current;
  }, { passive: true });

  setTimeout(function () {
    bar.classList.remove('hide-mobile-bar');
  }, 1200);
}

/* ──────────────────────────────────────────────
   6. نموذج التقديم → رسالة واتساب شاملة
   ─────────────────────────────────────────────── */
// ضع هنا رابط نشر Google Apps Script Web App الخاص بك للكتابة إلى Google Sheet.
// بعد إنشاء الـ Web App، الصق الرابط هنا بين علامات الاقتباس.
const SHEET_API_ENDPOINT = 'https://script.google.com/macros/s/AKfycbyw-pH5gm3CNegxRYAmz2F2MAZv9Oen02VJeRd8SeluA38QzlCBE19YMuhCWtORVieM/exec';
const SUBMISSIONS_STORAGE_KEY = 'khaled_recruitment_submissions_v1';

function initFormHandler() {
  const form = document.getElementById('recruitmentForm');
  const formSuccess = document.getElementById('formSuccessMessage');
  const resetBtn = document.getElementById('resetFormBtn');
  const exportBtn = document.getElementById('exportCsvBtn');

  if (!form) return;

  if (exportBtn) {
    exportBtn.addEventListener('click', function () {
      exportSubmissionsCsv();
    });
  }

  if (isAdminMode()) {
    loadSubmissionTable();
  }

  if (resetBtn && formSuccess) {
    resetBtn.addEventListener('click', function () {
      formSuccess.hidden = true;
      form.style.display = '';
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    // استخلاص القيم
    const fullName = document.getElementById('fullName').value.trim();
    const phoneNum = document.getElementById('phoneNum').value.trim();
    const gov      = document.getElementById('governorate').value;
    const shift    = document.getElementById('prefShift').value;
    const option   = document.getElementById('prefOption').value;
    const factory  = document.getElementById('prefFactory').value;
    const honeypot = document.getElementById('confirmEmail')?.value.trim();

    // فلاتر الحماية من الروبوتات
    if (honeypot) {
      showAlert('❗ اكتشفنا محاولة غير سليمة. حاول تاني بدون ملء الحقل المخفي.');
      return;
    }

    // التحقق من البيانات الأساسية
    if (!fullName || !phoneNum || !gov) {
      showAlert('❗ من فضلك اكتب اسمك الكامل ومحافظتك ورقم الواتساب الصح عشان نقدر نتواصل معاك.');
      return;
    }

    // التحقق من رقم الواتساب (11 رقم يبدأ بـ 01)
    if (phoneNum.length !== 11 || !phoneNum.startsWith('01')) {
      showAlert('❗ رقم الواتساب لازم يكون 11 رقم ويبدأ بـ 01 — مثال: 01156984125');
      return;
    }

    // تحديد نوع التقديم
    const isQuick = option.includes('400') || option.includes('سريع');
    const optionLabel = isQuick
      ? 'الطريقة السريعة (400ج مستردة في تاني شهر — ببطاقة بس وضمان سنة)'
      : 'الطريقة المجانية (بورق كامل — 0 جنيه)';

    const submissionData = {
      fullName,
      phoneNum,
      governorate: gov,
      shift,
      option: optionLabel,
      factory,
      createdAt: new Date().toLocaleString('ar-EG', { hour12: false })
    };

    addSubmissionToTable(submissionData);
    sendSubmissionToSheet(submissionData);

    const msg = `السلام عليكم يا ا/ خالد عمار 🤝

أنا: ${fullName}
من محافظة: ${gov}
عايز أقدم على شغل مصانع الأغذية دلوقتي. دي بياناتي الكاملة:

⏱️ الوردية: ${shift}
🏭 المصنع المفضل: ${factory}
🛡️ طريقة التقديم: ${optionLabel}
📱 رقم تليفوني: ${phoneNum}

شفت الصفحة وعايزك تأكدلي ميعاد الاستلام وتجهزلي مكاني في السكن. ومستعد للتحرك فوراً! شكراً ليك يا بطل.`;

    // بناء رابط واتساب ذكي
    const waUrl = buildWhatsAppUrl(msg);

    // تأثير بصري للزر أثناء المعالجة
    const btn = document.getElementById('submitFormBtn');
    const origHTML = btn ? btn.innerHTML : '✅ جاري تجهيز رسالتك...';
    if (btn) {
      btn.innerHTML = '<span class="btn-main-text">✅ جاري تجهيز رسالتك...</span>';
      btn.style.background = 'var(--accent-green, #2e7d32)';
      btn.disabled = true;
    }

    // فتح واتساب بعد تأخير قصير
    setTimeout(function () {
      window.open(waUrl, '_blank');

      if (formSuccess) {
        form.style.display = 'none';
        formSuccess.hidden = false;
      }

      // إعادة الزر لحالته الطبيعية
      setTimeout(function () {
        if (btn) {
          btn.innerHTML   = origHTML;
          btn.style.background = '';
          btn.disabled    = false;
        }
      }, 3000);
    }, 1000);
  });
}

/**
 * عرض تنبيه مخصص بتصميم مريح
 */
function showAlert(msg) {
  // إزالة أي تنبيه سابق
  const existing = document.querySelector('.custom-alert');
  if (existing) existing.remove();

  const div = document.createElement('div');
  div.className = 'custom-alert';
  div.textContent = msg;

  // قابلية الوصول: اعلام قرّاء الشاشة
  div.setAttribute('role', 'alert');
  div.setAttribute('aria-live', 'assertive');
  div.setAttribute('aria-atomic', 'true');

  // تطبيق الستايل
  Object.assign(div.style, {
    position:  'fixed',
    top:       '20px',
    right:     '20px',
    left:      '20px',
    maxWidth:  '500px',
    margin:    '0 auto',
    background: '#E53935',
    color:     '#fff',
    padding:   '16px 20px',
    borderRadius: '10px',
    fontSize:  '15px',
    fontWeight: '700',
    zIndex:    '99999',
    boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
    textAlign: 'center',
    direction: 'rtl',
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans Arabic', Arial, sans-serif",
    animation: 'slideIn 0.3s ease-out'
  });

  document.body.appendChild(div);

  // إزالة تلقائية بعد 4 ثواني
  setTimeout(function () {
    div.style.animation = 'slideOut 0.3s ease-in';
    setTimeout(function () { div.remove(); }, 300);
  }, 4000);
}

function isAdminMode() {
  return new URLSearchParams(window.location.search).get('admin') === '1';
}

function getSubmissionsFromStorage() {
  try {
    const stored = localStorage.getItem(SUBMISSIONS_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (e) {
    return [];
  }
}

function saveSubmissionsToStorage(submissions) {
  localStorage.setItem(SUBMISSIONS_STORAGE_KEY, JSON.stringify(submissions));
}

function loadSubmissionTable() {
  const submissions = getSubmissionsFromStorage();
  if (!submissions.length || !isAdminMode()) return;
  renderSubmissionTable(submissions);
  const panel = document.getElementById('submissionsPanel');
  if (panel) panel.hidden = false;
}

function renderSubmissionTable(submissions) {
  const tbody = document.getElementById('submissionsTableBody');
  if (!tbody) return;

  tbody.innerHTML = '';

  submissions.forEach(function (item, index) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${index + 1}</td>
      <td>${escapeHtml(item.fullName)}</td>
      <td>${escapeHtml(item.phoneNum)}</td>
      <td>${escapeHtml(item.governorate)}</td>
      <td>${escapeHtml(item.shift)}</td>
      <td>${escapeHtml(item.option)}</td>
      <td>${escapeHtml(item.factory)}</td>
      <td>${escapeHtml(item.createdAt)}</td>
    `;
    tbody.appendChild(tr);
  });

  const exportBtn = document.getElementById('exportCsvBtn');
  if (exportBtn) {
    exportBtn.disabled = submissions.length === 0;
  }
}

function addSubmissionToTable(submission) {
  const submissions = getSubmissionsFromStorage();
  submissions.unshift(submission);
  saveSubmissionsToStorage(submissions);

  if (!isAdminMode()) return;

  renderSubmissionTable(submissions);
  const panel = document.getElementById('submissionsPanel');
  if (panel) panel.hidden = false;
}

function escapeHtml(text) {
  if (typeof text !== 'string') return '';
  return text.replace(/[&<>"'`]/g, function (match) {
    return {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
      '`': '&#96;'
    }[match];
  });
}

function exportSubmissionsCsv() {
  const submissions = getSubmissionsFromStorage();
  if (!submissions.length) {
    showAlert('لا يوجد بيانات لتصديرها الآن.');
    return;
  }

  const headers = ['الرقم', 'الاسم', 'التليفون', 'المحافظة', 'الوردية', 'الطريقة', 'المصنع', 'وقت التسجيل'];
  const rows = submissions.map(function (item, index) {
    return [
      index + 1,
      item.fullName,
      item.phoneNum,
      item.governorate,
      item.shift,
      item.option,
      item.factory,
      item.createdAt
    ].map(escapeCsv).join(',');
  });

  const csvContent = [headers.map(escapeCsv).join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'submissions.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function escapeCsv(value) {
  if (typeof value !== 'string') value = String(value || '');
  const escaped = value.replace(/"/g, '""');
  return `"${escaped}"`;
}

function sendSubmissionToSheet(submission) {
  if (!SHEET_API_ENDPOINT) return;
  submitSubmissionToSheetViaForm(submission);
}

function submitSubmissionToSheetViaForm(submission) {
  let iframe = document.getElementById('sheetSubmitFrame');
  if (!iframe) {
    iframe = document.createElement('iframe');
    iframe.id = 'sheetSubmitFrame';
    iframe.name = 'sheetSubmitFrame';
    iframe.style.display = 'none';
    document.body.appendChild(iframe);
  }

  const debugEndpoint = SHEET_API_ENDPOINT + '?_ts=' + Date.now();
  console.info('Google Sheet submission endpoint:', debugEndpoint);

  const status = createSheetStatusMessage();
  status.textContent = 'جارٍ إرسال البيانات إلى جوجل شيت...';
  appendSheetEndpointInfo(debugEndpoint);

  let didLoad = false;
  let fallbackTimer = null;

  function finishSuccess() {
    if (didLoad) return;
    didLoad = true;
    clearTimeout(fallbackTimer);
    status.textContent = 'تم إرسال الطلب إلى جوجل شيت. راجع الجدول بعد ثوانٍ.';
  }

  function finishFailure() {
    if (didLoad) return;
    didLoad = true;
    status.textContent = 'فشل إرسال الطلب إلى جوجل شيت. تأكد من نشر الـ Web App بشكل صحيح.';
  }

  iframe.onload = finishSuccess;
  iframe.onerror = finishFailure;

  const form = document.createElement('form');
  form.style.display = 'none';
  form.method = 'POST';
  form.action = debugEndpoint;
  form.target = 'sheetSubmitFrame';
  form.acceptCharset = 'UTF-8';
  form.enctype = 'application/x-www-form-urlencoded';

  const data = {
    fullName: submission.fullName,
    phoneNum: submission.phoneNum,
    governorate: submission.governorate,
    shift: submission.shift,
    option: submission.option,
    factory: submission.factory,
    _submittedAt: new Date().toISOString(),
    _sourcePage: window.location.href
  };

  Object.keys(data).forEach(function (key) {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = key;
    input.value = data[key] || '';
    form.appendChild(input);
  });

  document.body.appendChild(form);
  form.submit();

  fallbackTimer = setTimeout(function () {
    if (!didLoad) {
      // حاول إرسال نسخة احتياطية بدون انتظار الاستجابة، لتأكيد وصول الطلب.
      submitSheetFallback(submission, status);
    }
  }, 9000);

  setTimeout(function () {
    form.remove();
  }, 30000);
}

function submitSheetFallback(submission, status) {
  const payload = new URLSearchParams();
  payload.append('fullName', submission.fullName || '');
  payload.append('phoneNum', submission.phoneNum || '');
  payload.append('governorate', submission.governorate || '');
  payload.append('shift', submission.shift || '');
  payload.append('option', submission.option || '');
  payload.append('factory', submission.factory || '');
  payload.append('_fallback', '1');
  payload.append('_submittedAt', new Date().toISOString());
  payload.append('_sourcePage', window.location.href);

  if (navigator.sendBeacon) {
    const blob = new Blob([payload.toString()], { type: 'application/x-www-form-urlencoded' });
    const beaconOk = navigator.sendBeacon(SHEET_API_ENDPOINT, blob);
    if (beaconOk) {
      status.textContent = 'تم إرسال نسخة احتياطية إلى جوجل شيت. إذا لم تظهر بياناتك فوراً، افحص رابط الـ Web App.';
      return;
    }
  }

  fetch(SHEET_API_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: payload.toString()
  }).then(function (response) {
    if (response.ok) {
      status.textContent = 'تم إرسال الطلب إلى جوجل شيت بنجاح.';
    } else {
      status.textContent = 'الطلب تم إرساله، لكن رد الخادم لم يكن ناجحاً. راجع إعدادات الـ Web App.';
    }
  }).catch(function () {
    status.textContent = 'فشل الاتصال بجوجل شيت. تحقق من رابط نشر الـ Web App وإعدادات الأذونات.';
  });
}

function createSheetStatusMessage() {
  let status = document.getElementById('sheetStatusMessage');
  if (!status) {
    status = document.createElement('div');
    status.id = 'sheetStatusMessage';
    status.style.marginTop = '14px';
    status.style.fontSize = '14px';
    status.style.color = '#0f3b57';
    status.style.fontWeight = '700';
    status.style.textAlign = 'center';
    status.style.lineHeight = '1.5';
    const formContainer = document.querySelector('.form-card-box');
    if (formContainer) {
      formContainer.appendChild(status);
    } else {
      document.body.appendChild(status);
    }
  }
  return status;
}

function appendSheetEndpointInfo(endpoint) {
  let endpointInfo = document.getElementById('sheetEndpointInfo');
  if (!endpointInfo) {
    endpointInfo = document.createElement('div');
    endpointInfo.id = 'sheetEndpointInfo';
    endpointInfo.style.marginTop = '8px';
    endpointInfo.style.fontSize = '12px';
    endpointInfo.style.color = '#555';
    endpointInfo.style.textAlign = 'center';
    endpointInfo.style.wordBreak = 'break-all';
    const formContainer = document.querySelector('.form-card-box');
    if (formContainer) {
      formContainer.appendChild(endpointInfo);
    } else {
      document.body.appendChild(endpointInfo);
    }
  }
  endpointInfo.textContent = 'رابط جوجل شيت المستخدم حالياً: ' + endpoint;
}

/* (Removed unused video player code to reduce bundle size) */

/* ──────────────────────────────────────────────
   8. الأكورديون للأسئلة الشائعة
   ─────────────────────────────────────────────── */
function initFaqAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(function (item) {
    const question = item.querySelector('.faq-question');
    const answer   = item.querySelector('.faq-answer');

    if (!question || !answer) return;

    // تعيين الـ max-height الأولية
    answer.style.maxHeight = null;

    question.addEventListener('click', function () {
      const isActive = item.classList.contains('active');

      // إغلاق كل الأسئلة المفتوحة
      faqItems.forEach(function (otherItem) {
        otherItem.classList.remove('active');
        const otherAnswer = otherItem.querySelector('.faq-answer');
        if (otherAnswer) otherAnswer.style.maxHeight = null;
      });

      // فتح السؤال الحالي إذا كان مغلقاً
      if (!isActive) {
        item.classList.add('active');
        answer.style.maxHeight = answer.scrollHeight + 30 + 'px'; // +30 للبادينج
      }
    });
  });
}

/* ──────────────────────────────────────────────
   9. تمرير سلس للروابط الداخلية
   ─────────────────────────────────────────────── */
function initSmoothScroll() {
  const header = document.querySelector('.main-header');
  const headerOffset = header ? header.offsetHeight + 12 : 88;

  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');

      // تجاهل الروابط الفارغة أو # فقط
      if (targetId === '#' || targetId === '#!') return;

      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();

        const targetTop = target.getBoundingClientRect().top + window.pageYOffset;
        window.scrollTo({ top: targetTop - headerOffset, behavior: 'smooth' });
      }
    });
  });
}

/* ──────────────────────────────────────────────
   14. طي/فك الأقسام النصية الكثيفة (يحفظ الحالة في localStorage)
  ────────────────────────────────────────────── */
function initContentCollapsibles() {
  const buttons = document.querySelectorAll('.collapsible-toggle');
  if (!buttons.length) return;

  buttons.forEach(function (btn) {
    const selector = btn.dataset.target;
    if (!selector) return;
    const target = document.querySelector(selector);
    if (!target) return;

    const storageKey = 'collapsible_state_' + selector;
    // restore state (default: expanded)
    let expanded = true;
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved !== null) expanded = saved === '1';
    } catch (e) { /* ignore */ }

    function applyState(exp) {
      if (exp) {
        btn.setAttribute('aria-expanded', 'true');
        target.classList.remove('collapsed');
        target.classList.add('expanded');
        // let maxHeight grow naturally
        target.style.maxHeight = target.scrollHeight + 'px';
      } else {
        btn.setAttribute('aria-expanded', 'false');
        target.style.maxHeight = target.scrollHeight + 'px';
        // force reflow then collapse
        void target.offsetWidth;
        target.classList.add('collapsed');
        target.classList.remove('expanded');
        target.style.maxHeight = '0px';
      }
    }

    // initial
    applyState(expanded);

    btn.addEventListener('click', function () {
      expanded = btn.getAttribute('aria-expanded') !== 'true';
      applyState(expanded);
      try { localStorage.setItem(storageKey, expanded ? '1' : '0'); } catch (e) {}
      // update button label for clarity
      btn.textContent = expanded ? 'إخفاء التفاصيل' : 'إظهار التفاصيل';
    });
  });
}
function initOptionButtons() {
  document.querySelectorAll('a[data-option]').forEach(function (button) {
    button.addEventListener('click', function () {
      const optionKey = this.dataset.option;
      const optionMap = {
        free: 'الطريقة الأولى: تقديم مجاني بالكامل (0ج — بورق كامل)',
        quick: 'الطريقة الثانية: تقديم سريع (بـ 400ج بالبطاقة فقط وضمان سنة)'
      };
      const sel = document.getElementById('prefOption');
      if (sel && optionMap[optionKey]) {
        sel.value = optionMap[optionKey];
      }
    });
  });
}
/* ──────────────────────────────────────────────
   10. تأثير الهيدر عند التمرير
   ─────────────────────────────────────────────── */
function initStickyApply() {
  const btn = document.getElementById('mobileStickyApply');
  const form = document.getElementById('quick-apply');
  const header = document.querySelector('.main-header');
  const headerOffset = header ? header.offsetHeight + 12 : 88;

  if (!btn || !form) return;

  btn.addEventListener('click', function () {
    const targetTop = form.getBoundingClientRect().top + window.pageYOffset;
    window.scrollTo({ top: targetTop - headerOffset, behavior: 'smooth' });
  });
}

function initHeaderScroll() {
  const header = document.querySelector('.main-header');
  if (!header) return;

  let lastScroll = 0;

  window.addEventListener('scroll', function () {
    const currentScroll = window.pageYOffset;

    // إذا تجاوزنا 50 بكسل، نضيف ظل أقوى
    if (currentScroll > 50) {
      header.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.1)';
    } else {
      header.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.05)';
    }

    lastScroll = currentScroll;
  }, { passive: true });
}

/* (Removed optional tracking hooks to avoid loading external trackers by default) */

/* ──────────────────────────────────────────────
   12. أنيميشن إضافي للتنبيهات
   ─────────────────────────────────────────────── */
// إضافة أنيميشن slideIn / slideOut ديناميكياً
(function () {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slideIn {
      from { transform: translateY(-20px); opacity: 0; }
      to   { transform: translateY(0); opacity: 1; }
    }
    @keyframes slideOut {
      from { transform: translateY(0); opacity: 1; }
      to   { transform: translateY(-20px); opacity: 0; }
    }
  `;
  document.head.appendChild(style);
})();

/* ──────────────────────────────────────────────
   نهاية الملف — جميع الوظائف مُهَيَّأة
   ─────────────────────────────────────────────── */