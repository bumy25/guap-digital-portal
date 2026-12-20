const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');
if (menuToggle && mainNav) {
  menuToggle.addEventListener('click', () => {
    const open = mainNav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  });
  mainNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    mainNav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }));
}

const serviceSearch = document.getElementById('serviceSearch');
const serviceCards = [...document.querySelectorAll('.service-card')];
const filterButtons = [...document.querySelectorAll('.filter-button')];
const emptyState = document.getElementById('emptyState');
let currentFilter = 'all';
function filterServices() {
  const query = (serviceSearch?.value || '').trim().toLocaleLowerCase('ru');
  let visible = 0;
  serviceCards.forEach(card => {
    const audience = (card.dataset.audience || '').split(' ');
    const haystack = `${card.dataset.search || ''} ${card.innerText}`.toLocaleLowerCase('ru');
    const matchesText = !query || haystack.includes(query);
    const matchesRole = currentFilter === 'all' || audience.includes(currentFilter);
    const show = matchesText && matchesRole;
    card.classList.toggle('hidden', !show);
    if (show) visible++;
  });
  if (emptyState) emptyState.hidden = visible !== 0;
}
serviceSearch?.addEventListener('input', filterServices);
filterButtons.forEach(button => button.addEventListener('click', () => {
  currentFilter = button.dataset.filter;
  filterButtons.forEach(item => {
    const active = item === button;
    item.classList.toggle('active', active);
    item.setAttribute('aria-pressed', String(active));
  });
  filterServices();
}));

const roleContent = {
  student: {
    title: 'Студенту: от входа к учебным материалам',
    label: 'studentTab',
    hint: 'При вопросах о доступе к СДО обратитесь в профильное подразделение по адресу sdo@guap.ru.',
    steps: [
      ['Войдите в личный кабинет', 'Используйте учётную запись университета для доступа к учебной информации.', 'https://pro.guap.ru/', 'Открыть личный кабинет'],
      ['Откройте систему дистанционного обучения', 'Перейдите в LMS для работы с курсами, заданиями и учебными материалами.', 'https://lms.guap.ru/', 'Открыть LMS'],
      ['Найдите нужную дисциплину', 'Ориентируйтесь на список курсов и инструкции преподавателя.', '#knowledge', 'Перейти к базе знаний']
    ]
  },
  teacher: {
    title: 'Преподавателю: от подготовки курса к сопровождению',
    label: 'teacherTab',
    hint: 'По вопросам сопровождения онлайн-курсов и методической поддержки можно обратиться в Отдел образовательных ресурсов и анализа данных.',
    steps: [
      ['Ознакомьтесь с возможностями СДО', 'Проверьте назначение инструментов для размещения материалов и организации учебного процесса.', 'https://guap.ru/c/it/system/sdo', 'Возможности СДО'],
      ['Перейдите в LMS', 'Используйте систему дистанционного обучения для работы с электронными курсами.', 'https://lms.guap.ru/', 'Открыть LMS'],
      ['Свяжитесь с профильным отделом', 'Получите консультацию по сопровождению курса и созданию учебного видеоконтента.', 'mailto:sdo@guap.ru', 'Написать в отдел']
    ]
  }
};
function setRole(role) {
  const content = roleContent[role];
  if (!content) return;
  document.getElementById('roleTitle').textContent = content.title;
  document.getElementById('roleHint').textContent = content.hint;
  document.getElementById('rolePanel').setAttribute('aria-labelledby', content.label);
  document.getElementById('roleSteps').innerHTML = content.steps.map((step, index) => `
    <div class="step-item"><span class="step-num">0${index + 1}</span><div><b>${step[0]}</b><p>${step[1]}</p></div><a href="${step[2]}" ${step[2].startsWith('http') ? 'target="_blank" rel="noopener"' : ''} aria-label="${step[3]}">${step[2].startsWith('#') ? '↓' : '↗'}</a></div>
  `).join('');
  document.querySelectorAll('.role-tab').forEach(tab => {
    const active = tab.dataset.role === role;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-selected', String(active));
  });
}
document.querySelectorAll('.role-tab').forEach(tab => tab.addEventListener('click', () => setRole(tab.dataset.role)));

// Keep the FAQ compact: only one answer is expanded at a time.
const faqItems = [...document.querySelectorAll('.faq-item')];
faqItems.forEach(item => item.addEventListener('toggle', () => {
  if (!item.open) return;
  faqItems.forEach(other => { if (other !== item) other.open = false; });
}));

// Keyboard shortcut for the service search.
document.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    serviceSearch?.focus();
    document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' });
  }
  if (event.key === 'Escape' && mainNav?.classList.contains('open')) {
    mainNav.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
  }
});

// Highlight the current section in the desktop navigation.
const navLinks = [...document.querySelectorAll('.main-nav a')];
const observedSections = navLinks.map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean);
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
    });
  }, { rootMargin: '-35% 0px -55% 0px' });
  observedSections.forEach(section => observer.observe(section));
}
