const fallbackData = {
  lastUpdated: "2026-07-02",
  items: [
    {
      id: "mercury-2025",
      year: "2025",
      date: "2025-12-05",
      type: "科研进展",
      title: "深海微生物汞转化研究取得新进展",
      subtitle: "Genomic potential for mercury biotransformation in marine sediments",
      summary: "团队分析从陆坡到深渊带海洋沉积物中的汞生物转化潜力，揭示深海微生物在汞甲基化与去甲基化中的关键作用。",
      image: "https://ioe.sigs.tsinghua.edu.cn/_upload/article/images/93/0f/4f88c47a43098d9a42f5adf110bd/54a331a2-7ad5-4a38-b557-c207f60e1272.jpg",
      imageAlt: "研究地点地理分布图",
      source: "清华大学深圳国际研究生院海洋工程研究院",
      sourceUrl: "https://ioe.sigs.tsinghua.edu.cn/2025/1205/c4331a287561/page.htm",
      paperUrl: "https://www.nature.com/articles/s41467-025-63808-1",
      tags: ["Nature Communications", "汞循环", "深渊沉积物", "宏基因组"]
    },
    {
      id: "seasonal-2025",
      year: "2025",
      date: "2025-11-28",
      type: "科研进展",
      title: "揭示深海“土著”微生物的季节性代谢规律",
      subtitle: "Seasonal variability in community structure and metabolism of active deep-sea microorganisms",
      summary: "团队利用深海原位核酸采集系统，对南海约1000米水深微生物群落开展环境基因组和转录组学比较分析。",
      image: "https://ioe.sigs.tsinghua.edu.cn/_upload/article/images/2b/ce/cb896e9a45a287e5b519451ba67c/5deecb63-41a3-4a10-8917-a6252e963fb9.jpg",
      imageAlt: "南海深海微生物系统发育结构及季节丰度变化图",
      source: "清华大学深圳国际研究生院海洋工程研究院",
      sourceUrl: "https://ioe.sigs.tsinghua.edu.cn/2025/1128/c4331a287240/page.htm",
      paperUrl: "https://doi.org/10.1093/ismejo/wraf214",
      tags: ["The ISME Journal", "MISNAC", "原位RNA", "季节变化"]
    },
    {
      id: "sampling-2025",
      year: "2025",
      date: "2025-06-11",
      type: "科研进展",
      title: "不同采样方法下的深海微生物转录差异比较",
      subtitle: "Transcriptional Difference of Deep-Sea Microorganisms under Different Sampling Methods",
      summary: "团队研发 MISNAC 与 ISMIFF 两类深海原位采样技术，用于减少传统采样过程中的转录扰动。",
      image: "https://ioe.sigs.tsinghua.edu.cn/_upload/article/images/22/8f/67f0b6f14d1688902a5c2b2350f4/b38dd902-80c2-4815-a585-4ac82f6d5019.jpg",
      imageAlt: "MISNAC、ISMIFF、ISMIFU 与 Niskin 采样方法比较图",
      source: "清华大学深圳国际研究生院海洋工程研究院",
      sourceUrl: "https://ioe.sigs.tsinghua.edu.cn/2025/0611/c4331a272493/page.htm",
      paperUrl: "https://pubs.acs.org/doi/10.1021/acs.est.4c05624",
      tags: ["Environmental Science & Technology", "原位采样", "宏转录组", "深海装备"]
    }
  ]
};

const qs = (selector, scope = document) => scope.querySelector(selector);
const qsa = (selector, scope = document) => [...scope.querySelectorAll(selector)];

const header = qs('[data-header]');
const progress = qs('[data-progress]');
const menuBtn = qs('[data-menu-btn]');
const nav = qs('[data-nav]');
const year = qs('[data-year]');
const slidesEl = qs('[data-slides]');
const dotsEl = qs('[data-dots]');
const newsGrid = qs('[data-news-grid]');
const lastUpdated = qs('[data-last-updated]');
const heroVisual = qs('[data-hero-visual]');
const filterBar = qs('[data-filter-bar]');

let carouselIndex = 0;
let carouselItems = [];
let timer = null;
let activeFilter = '全部';

if (year) year.textContent = new Date().getFullYear();

function updateScrollUI() {
  header?.classList.toggle('scrolled', window.scrollY > 18);
  if (progress) {
    const doc = document.documentElement;
    const height = doc.scrollHeight - doc.clientHeight;
    progress.style.width = height > 0 ? `${(window.scrollY / height) * 100}%` : '0%';
  }
}

window.addEventListener('scroll', updateScrollUI, { passive: true });
updateScrollUI();

menuBtn?.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', String(isOpen));
});

qsa('a', nav).forEach((link) => {
  link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuBtn?.setAttribute('aria-expanded', 'false');
  });
});

async function loadAchievements() {
  try {
    const response = await fetch('./data/achievements.json', { cache: 'no-store' });
    if (!response.ok) throw new Error('Cannot load data file');
    return await response.json();
  } catch (error) {
    return fallbackData;
  }
}

function escapeHTML(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function normalizeDate(date) {
  if (!date) return '';
  return date.replaceAll('-', '.');
}

function renderCarousel(items) {
  carouselItems = items;
  carouselIndex = 0;

  slidesEl.innerHTML = items.map((item) => `
    <article class="slide">
      <div class="slide-media">
        <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.imageAlt || item.title)}" loading="lazy">
        <div class="caption">图源 Source: ${escapeHTML(item.source || '公开报道')} · ${escapeHTML(item.imageAlt || '')}</div>
      </div>
      <div class="slide-copy">
        <div class="result-meta">
          <time>${escapeHTML(item.year)} · ${escapeHTML(item.type)}</time>
          <span>${escapeHTML(normalizeDate(item.date))}</span>
        </div>
        <div class="bilingual-result-title">
          <h3 class="result-title-cn">${escapeHTML(item.title)}</h3>
          ${item.subtitle ? `<p class="result-title-en">${escapeHTML(item.subtitle)}</p>` : ``}
        </div>
        <p class="result-summary">${escapeHTML(item.summary)}</p>
        <div class="slide-tags">
          ${(item.tags || []).map((tag) => `<span>${escapeHTML(tag)}</span>`).join('')}
        </div>
        <div class="slide-links">
          <a href="${escapeHTML(item.sourceUrl)}" target="_blank" rel="noopener">查看公开报道 · Source</a>
          ${item.paperUrl ? `<a class="secondary" href="${escapeHTML(item.paperUrl)}" target="_blank" rel="noopener">论文链接 · Paper</a>` : ''}
        </div>
      </div>
    </article>
  `).join('');

  dotsEl.innerHTML = items.map((_, index) => `
    <button type="button" aria-label="切换到第 ${index + 1} 项 / Go to slide ${index + 1}" data-dot="${index}"></button>
  `).join('');

  qsa('[data-dot]', dotsEl).forEach((dot) => {
    dot.addEventListener('click', () => {
      goToSlide(Number(dot.dataset.dot));
      restartAutoPlay();
    });
  });

  qs('[data-prev]')?.addEventListener('click', () => {
    goToSlide(carouselIndex - 1);
    restartAutoPlay();
  });

  qs('[data-next]')?.addEventListener('click', () => {
    goToSlide(carouselIndex + 1);
    restartAutoPlay();
  });

  goToSlide(0);
  startAutoPlay();
}

function goToSlide(index) {
  if (!carouselItems.length) return;
  carouselIndex = (index + carouselItems.length) % carouselItems.length;
  slidesEl.style.transform = `translateX(-${carouselIndex * 100}%)`;

  qsa('[data-dot]', dotsEl).forEach((dot, i) => {
    dot.classList.toggle('active', i === carouselIndex);
  });

  if (heroVisual && carouselItems[carouselIndex]?.image) {
    heroVisual.innerHTML = `<img src="${escapeHTML(carouselItems[carouselIndex].image)}" alt="${escapeHTML(carouselItems[carouselIndex].imageAlt || carouselItems[carouselIndex].title)}">`;
  }
}

function startAutoPlay() {
  stopAutoPlay();
  timer = window.setInterval(() => goToSlide(carouselIndex + 1), 5200);
}

function stopAutoPlay() {
  if (timer) window.clearInterval(timer);
  timer = null;
}

function restartAutoPlay() {
  startAutoPlay();
}

function renderNews(items) {
  const filtered = activeFilter === '全部'
    ? items
    : items.filter((item) => item.type === activeFilter);

  newsGrid.innerHTML = filtered.map((item) => `
    <article class="news-card">
      <div class="news-card-image">
        <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.imageAlt || item.title)}" loading="lazy">
      </div>
      <div class="news-card-body">
        <div class="news-meta">
          <span>${escapeHTML(normalizeDate(item.date))}</span>
          <span>${escapeHTML(item.type)}</span>
        </div>
        <div class="bilingual-result-title compact">
          <h3 class="result-title-cn">${escapeHTML(item.title)}</h3>
          ${item.subtitle ? `<p class="result-title-en">${escapeHTML(item.subtitle)}</p>` : ``}
        </div>
        <p class="result-summary">${escapeHTML(item.summary)}</p>
        <a href="${escapeHTML(item.sourceUrl)}" target="_blank" rel="noopener">查看来源 · Source ↗</a>
      </div>
    </article>
  `).join('');
}

function setupFilters(items) {
  qsa('button', filterBar).forEach((button) => {
    button.addEventListener('click', () => {
      activeFilter = button.dataset.filter;
      qsa('button', filterBar).forEach((btn) => btn.classList.toggle('active', btn === button));
      renderNews(items);
    });
  });
}

function setupReveal() {
  const targets = qsa('.metrics article, .text-card, .theme-grid article, .carousel, .news-card, .platform-card, .image-card, .join-card, .contact > div');
  targets.forEach((target) => target.classList.add('reveal'));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });

  targets.forEach((target) => observer.observe(target));
}


function createParticles() {
  const layer = qs('[data-particle-layer]');
  if (!layer) return;

  const count = window.matchMedia('(max-width: 720px)').matches ? 18 : 34;
  layer.innerHTML = Array.from({ length: count }).map((_, index) => {
    const left = Math.round(Math.random() * 100);
    const top = Math.round(Math.random() * 100);
    const delay = (Math.random() * 8).toFixed(2);
    const duration = (8 + Math.random() * 12).toFixed(2);
    const size = (3 + Math.random() * 5).toFixed(1);
    return `<span style="--x:${left}%;--y:${top}%;--d:${delay}s;--t:${duration}s;--s:${size}px"></span>`;
  }).join('');
}

createParticles();
window.addEventListener('resize', () => {
  window.clearTimeout(window.__particleTimer);
  window.__particleTimer = window.setTimeout(createParticles, 300);
});

loadAchievements().then((data) => {
  const items = [...(data.items || [])].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  if (lastUpdated) lastUpdated.textContent = `Updated ${data.lastUpdated || 'local'}`;

  renderCarousel(items);
  renderNews(items);
  setupFilters(items);
  setupReveal();
});
