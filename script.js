// عدّل بيانات المشاريع هنا لتتحدّث البطاقات ونافذة التفاصيل معاً.
const projects = [
  {
    name: 'أبراج الشهباء', city: 'حلب', type: 'سكني', area: '12,400',
    status: 'قيد التنفيذ', image: 'building',
    description: 'ثلاثة أبراج سكنية تشترك في مرآب تحت الأرض. ينفّذ فريقنا أعمال الحفر والأساسات والهيكل الخرساني، مع فحص التسليح قبل صبّ كل طابق.'
  },
  {
    name: 'مساكن الياسمين', city: 'دمشق', type: 'سكني', area: '8,200',
    status: 'اكتمل عام 2025', image: 'homes',
    description: 'مجمّع سكني من أربعة مبانٍ تحيط بها ممرات مشجّرة. شملت أعمالنا تنفيذ الهيكل وعزل الأسطح وتركيب الواجهات الحجرية وإكساء المداخل والشقق.'
  },
  {
    name: 'مركز الأفق', city: 'حمص', type: 'تجاري', area: '5,600',
    status: 'اكتمل عام 2024', image: 'offices',
    description: 'مبنى مكاتب بواجهة زجاجية ومدخل من الحجر الطبيعي. تولّينا بناء الهيكل وتنسيق شبكات التكييف والإنارة وتركيب الواجهات ومظلّات الشمس.'
  },
  {
    name: 'فيلا الروضة', city: 'اللاذقية', type: 'إكساء', area: '470',
    status: 'اكتمل عام 2026', image: 'villa',
    description: 'إكساء داخلي لفيلا من طابقين. جمعنا الحجر الفاتح مع الأسقف الخشبية، ودمجنا الإنارة المخفية وفتحات التكييف ضمن تفاصيل السقف.'
  }
];

const find = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// قائمة الهاتف وتحديد القسم الظاهر عند التمرير
const header = find('#header');
const menu = find('.menu');
const navLinks = all('nav a');

function toggleMenu(open) {
  header.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
  menu.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
}
menu.onclick = () => toggleMenu(!header.classList.contains('open'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
function updateNav() {
  header.classList.toggle('solid', window.scrollY > 38);
  let current = navLinks[0];
  for (const link of navLinks) {
    if (find(link.hash).getBoundingClientRect().top <= 145) current = link;
  }
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3) {
    current = navLinks.at(-1);
  }
  navLinks.forEach(link => {
    link.classList.toggle('current', link === current);
    if (link === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', updateNav, { passive: true });
window.addEventListener('resize', updateNav);
updateNav();

// معرض الغلاف، مع دعم السحب باللمس
const scenes = all('.scene');
const place = find('.place');
let slide = 0;
function changeSlide(step) {
  scenes[slide].classList.remove('active');
  slide = (slide + step + scenes.length) % scenes.length;
  scenes[slide].classList.add('active');
  const item = projects[slide];
  find('.place span').textContent = item.name + '، ' + item.city;
  place.setAttribute('aria-label', 'تفاصيل مشروع ' + item.name);
  find('#number').textContent = String(slide + 1).padStart(2, '0');
  find('.track div').style.width = (slide + 1) / scenes.length * 100 + '%';
}
find('#next').onclick = () => changeSlide(1);
find('#prev').onclick = () => changeSlide(-1);
place.onclick = () => showProject(projects[slide]);

let startTouch;
find('.hero').addEventListener('touchstart', event => {
  startTouch = event.touches[0];
}, { passive: true });
find('.hero').addEventListener('touchend', event => {
  if (!startTouch) return;
  const dx = event.changedTouches[0].clientX - startTouch.clientX;
  const dy = event.changedTouches[0].clientY - startTouch.clientY;
  if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.6) {
    changeSlide(dx < 0 ? 1 : -1);
  }
  startTouch = null;
});

// تحريك الأرقام وظهور الأقسام مرة واحدة
function countUp(element) {
  const target = Number(element.textContent);
  const start = performance.now();
  function tick(now) {
    const progress = Math.min(1, Math.max(0, (now - start) / 1100));
    element.textContent = Math.round(target * (1 - (1 - progress) ** 3));
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      if (entry.target.id === 'numbers') all('.stat strong span').forEach(countUp);
      else entry.target.classList.remove('pending');
      observer.unobserve(entry.target);
    });
  }, {threshold: 0.06});
  all('.reveal').forEach(section => {
    section.classList.add('pending');
    observer.observe(section);
  });
  observer.observe(find('#numbers'));
}

// بناء بطاقات المشاريع وتصفية النتائج
const gallery = find('.gallery');
const filters = all('.filters button');
function drawProjects(category) {
  gallery.replaceChildren();
  projects.filter(item => category === 'الكل' || item.type === category)
    .forEach(item => {
      const card = document.createElement('button');
      card.className = 'card';
      card.innerHTML = '<img loading="lazy" alt=""><span class="card-info"><span></span><b></b></span>';
      card.querySelector('img').src = 'assets/' + item.image + '.webp';
      card.querySelector('.card-info span').textContent = item.type + ' · ' + item.city;
      card.querySelector('b').textContent = item.name;
      card.onclick = () => showProject(item);
      gallery.append(card);
    });
}
filters.forEach(button => {
  button.onclick = () => {
    filters.forEach(option => option.setAttribute('aria-pressed', option === button));
    drawProjects(button.textContent);
  };
});
drawProjects('الكل');

// النوافذ المنبثقة
const project = find('#project');
const quote = find('#quote');
const form = find('form');
const draft = find('#draft');
function showProject(item) {
  find('.cover').src = 'assets/' + item.image + '.webp';
  find('#project-name').textContent = item.name + '، ' + item.city;
  find('#project-type').textContent = item.type + ' · ' + item.area + ' م² · ' + item.status;
  find('#description').textContent = item.description;
  form.elements.type.value = item.type;
  project.showModal();
  project.scrollTop = 0;
}
all('dialog').forEach(dialog => {
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.onclick = event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  };
});

// يعمل النموذج داخل المتصفح من دون خادم أو إرسال بيانات.
function editRequest() {
  form.hidden = false;
  draft.hidden = true;
  quote.scrollTop = 0;
}
all('[data-quote]').forEach(button => {
  button.onclick = () => {
    if (project.open) project.close();
    editRequest();
    quote.showModal();
  };
});
form.elements.work.oninput = () => form.elements.work.setCustomValidity('');
form.onsubmit = event => {
  event.preventDefault();
  const values = new FormData(form);
  if (!values.get('work').trim()) {
    form.elements.work.setCustomValidity('أدخل وصفاً للأعمال المطلوبة');
    form.elements.work.reportValidity();
    return;
  }
  find('#draft pre').textContent = [
    'طلب عرض سعر لدى رواسخ للمقاولات العامة',
    'نوع المشروع — ' + values.get('type'),
    'الموقع — ' + values.get('city').trim(),
    'المساحة — ' + values.get('area') + ' م²',
    'الأعمال المطلوبة',
    values.get('work').trim()
  ].join('\n');
  form.hidden = true;
  draft.hidden = false;
  quote.scrollTop = 0;
  find('#save').focus();
};
find('#edit').onclick = () => {
  editRequest();
  form.elements.type.focus();
};
find('#save').onclick = () => {
  const file = new Blob(['\uFEFF', find('#draft pre').textContent], { type: 'text/plain;charset=utf-8' });
  const link = document.createElement('a');
  link.download = 'Rawasekh-Request.txt';
  link.href = URL.createObjectURL(file);
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
};
