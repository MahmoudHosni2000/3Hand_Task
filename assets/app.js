window.FE = (function () {
  const html = document.documentElement;
  let __themeBound = false;

  // ===================== THEME =====================
  function updateThemeLabels() {
    const isDark = html.classList.contains('dark');
    document.querySelectorAll('#theme-toggle, #theme-toggle-m').forEach((btn) => {
      btn?.querySelector('.theme-light')?.classList.toggle('hidden', isDark);   
      btn?.querySelector('.theme-dark')?.classList.toggle('hidden', !isDark);  
    });
  }

  function toggleTheme() {
    const isDark = html.classList.toggle('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    updateThemeLabels();
  }

  function initTheme() {
    const saved = localStorage.getItem('theme');
    const isDark = saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    html.classList.toggle('dark', isDark);
    updateThemeLabels();

    if (!__themeBound) {
      document.querySelectorAll('#theme-toggle, #theme-toggle-m')
        .forEach(el => el?.addEventListener('click', toggleTheme));
      __themeBound = true;
    }
  }

  // ===================== i18n =====================
  const dict = {
    en: { appName:"3Hand", home:"Home", users:"Users", dark:"Dark", light:"Light", footer:"Made with Tailwind & vanilla JS.", heroTitle:"Welcome to the App", heroDesc:"A tiny demo to show templating-free front-end with Tailwind styling and vanilla JS interactivity.", getStarted:"Get Started", usersTitle:"Users", add:"Add", edit:"Edit", delete:"Delete", bulkDelete:"Bulk Delete", name:"Name", email:"Email", actions:"Actions", cancel:"Cancel", save:"Save", langEn:"EN", langAr:"AR" },
    ar: { appName:"ثري هاند", home:"الرئيسية", users:"المستخدمون", dark:"داكن", light:"فاتح", footer:"تم باستخدام Tailwind وJavaScript فقط.", heroTitle:"مرحبًا بك في التطبيق", heroDesc:"عرض بسيط لواجهة بدون قوالب باستخدام Tailwind وJavaScript.", getStarted:"ابدأ الآن", usersTitle:"المستخدمون", add:"إضافة", edit:"تعديل", delete:"حذف", bulkDelete:"حذف جماعي", name:"الاسم", email:"البريد الإلكتروني", actions:"الإجراءات", cancel:"إلغاء", save:"حفظ", langEn:"إنجليزي", langAr:"عربي" }
  };

  function applyLang(lang) {
    const d = dict[lang] || dict.en;
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (d[key]) el.textContent = d[key];
    });
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    localStorage.setItem('lang', lang);
  }

  function initLang() {
    const current = localStorage.getItem('lang') || 'en';
    applyLang(current);
    document.getElementById('lang-en')?.addEventListener('click', () => applyLang('en'));
    document.getElementById('lang-ar')?.addEventListener('click', () => applyLang('ar'));
  }

  function t(key) {
    const lang = localStorage.getItem('lang') || 'en';
    return (dict[lang] && dict[lang][key]) || dict.en[key] || key;
  }

  // ===================== Shortcuts =====================
  function registerGlobalShortcuts({ onHome, onUsers }) {
    let gPressed = false;
    document.addEventListener('keydown', (e) => {
      if (e.code === 'KeyT') toggleTheme();
      if (e.code === 'KeyG') { gPressed = true; return; }
      if (gPressed && e.code === 'KeyH') { onHome?.(); gPressed = false; return; }
      if (gPressed && e.code === 'KeyU') { onUsers?.(); gPressed = false; return; }
    });
    document.addEventListener('keyup', (e) => {
      if (e.code === 'KeyG') gPressed = false;
    });
  }

  // ===================== Users Page =====================
  function initUsersPage() {
    const tbody     = document.getElementById('users-tbody');
    const checkAll  = document.getElementById('check-all');
    const btnAdd    = document.getElementById('btn-add');
    const btnEdit   = document.getElementById('btn-edit');
    const btnDelete = document.getElementById('btn-delete');
    const btnBulk   = document.getElementById('btn-bulk');

    const modal       = document.getElementById('modal');
    const modalTitle  = document.getElementById('modal-title');
    const modalForm   = document.getElementById('modal-form');
    const fName       = document.getElementById('f-name');
    const fEmail      = document.getElementById('f-email');
    const modalCancel = document.getElementById('modal-cancel');

    if (!tbody) return;

    function openModal(mode, payload = {}) {
      modal?.classList.remove('hidden'); modal?.classList.add('flex');
      modalForm.dataset.mode = mode;
      modalForm.dataset.originalEmail = payload.email || '';
      modalTitle.textContent = mode === 'add'
        ? (localStorage.getItem('lang') === 'ar' ? 'إضافة مستخدم' : 'Add User')
        : (localStorage.getItem('lang') === 'ar' ? 'تعديل مستخدم' : 'Edit User');
      fName.value = payload.name || '';
      fEmail.value = payload.email || '';
    }
    function closeModal() { modal?.classList.add('hidden'); modal?.classList.remove('flex'); }

    modalCancel?.addEventListener('click', closeModal);
    modal?.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

    modalForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const mode = modalForm.dataset.mode;
      const name = fName.value.trim();
      const email = fEmail.value.trim();
      if (!name || !email) return;

      if (mode === 'add') {
        const tr = document.createElement('tr');
        tr.className = "hover:bg-slate-50 dark:hover:bg-slate-800/50";
        tr.innerHTML = `
          <td class="px-3 py-2"><input type="checkbox" class="row-check w-4 h-4" data-email="${email}" /></td>
          <td class="px-3 py-2">${name}</td>
          <td class="px-3 py-2">${email}</td>
          <td class="px-3 py-2 flex gap-2">
            <button class="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 btn-edit-row" data-email="${email}" data-name="${name}" title="Edit">
              <i data-lucide="edit-3"></i>
            </button>
            <button class="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 btn-delete-row" data-email="${email}" title="Delete">
              <i data-lucide="trash-2"></i>
            </button>
          </td>
        `;
        tbody.appendChild(tr);
        if (window.lucide?.createIcons) window.lucide.createIcons();
      } else {
        const original = modalForm.dataset.originalEmail;
        const row = [...document.querySelectorAll('.btn-edit-row')].find(b => b.dataset.email === original)?.closest('tr');
        if (row) {
          row.querySelectorAll('td')[1].textContent = name;
          row.querySelectorAll('td')[2].textContent = email;
          row.querySelector('.btn-edit-row').dataset.email = email;
          row.querySelector('.btn-edit-row').dataset.name  = name;
          row.querySelector('.btn-delete-row').dataset.email = email;
          row.querySelector('.row-check').dataset.email = email;
        }
      }
      closeModal();
    });

    tbody.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      if (btn.classList.contains('btn-edit-row')) {
        openModal('edit', { name: btn.dataset.name, email: btn.dataset.email });
      }
      if (btn.classList.contains('btn-delete-row')) {
        btn.closest('tr')?.remove();
      }
    });

    checkAll?.addEventListener('change', (e) => {
      const on = e.target.checked;
      document.querySelectorAll('.row-check').forEach(cb => cb.checked = on);
    });

    btnAdd?.addEventListener('click', () => openModal('add'));
    btnEdit?.addEventListener('click', () => {
      const first = document.querySelector('.row-check:checked');
      if (!first) return;
      const tr = first.closest('tr');
      openModal('edit', {
        name: tr.querySelectorAll('td')[1].textContent.trim(),
        email: tr.querySelectorAll('td')[2].textContent.trim(),
      });
    });
    btnDelete?.addEventListener('click', () => {
      const first = document.querySelector('.row-check:checked');
      if (!first) return;
      first.closest('tr')?.remove();
    });
    btnBulk?.addEventListener('click', () => {
      const selected = [...document.querySelectorAll('.row-check:checked')];
      if (!selected.length) return;
      selected.forEach(cb => cb.closest('tr')?.remove());
    });
  }

  // ===================== Drawer =====================
  function initDrawer() {
    const drawer   = document.getElementById('mobile-drawer');
    const panel    = document.getElementById('drawer-panel');
    const openBtn  = document.getElementById('drawer-open');
    const closeBtn = document.getElementById('drawer-close');
    const backdrop = document.getElementById('drawer-backdrop');

    if (!drawer || !panel || !openBtn) return;

    const show = (on) => {
      drawer.classList.toggle('hidden', !on);
      panel.classList.toggle('translate-x-full', !on);
      openBtn.setAttribute('aria-expanded', on ? 'true' : 'false');
      document.body.classList.toggle('overflow-hidden', on);
    };

    openBtn.addEventListener('click', () => show(true));
    closeBtn?.addEventListener('click', () => show(false));
    backdrop?.addEventListener('click', () => show(false));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') show(false); });

    drawer.addEventListener('click', (e) => {
      const a = e.target.closest('a');
      if (a) show(false);
    });

    document.querySelectorAll('[data-set-lang]').forEach(btn => {
      btn.addEventListener('click', () => {
        const lang = btn.getAttribute('data-set-lang');
        applyLang(lang);
        show(false);
      });
    });

    document.getElementById('theme-toggle-m')?.addEventListener('click', toggleTheme);
  }

  // API
  return { initTheme, initLang, registerGlobalShortcuts, initUsersPage, initDrawer, applyLang, t, toggleTheme };
})();
