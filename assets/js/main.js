// Cargo891 — site script (no dependencies)
// - loads the shared header/footer
// - mobile menu and site search
// - renders updates, gallery and review screenshots from /data/*.json
// - one shared lightbox (<dialog>)

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtDate = iso => new Date(iso + 'T00:00:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).replace(' г.', '');
const getJSON = url => fetch(url).then(r => { if (!r.ok) throw new Error(url); return r.json(); });

/* ---------- Shared components ---------- */
async function loadComponent(selector, url) {
    const el = $(selector);
    if (!el) return;
    try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`Failed to load ${url}`);
        el.innerHTML = await res.text();
    } catch (err) { console.error(err); }
}

function initHeader() {
    const header = $('#site-header');
    if (!header) return;

    // Highlight the current section in the menu
    const path = location.pathname;
    $$('.main-nav a', header).forEach(a => {
        const href = a.getAttribute('href');
        if (href !== '/' && path.startsWith(href)) a.setAttribute('aria-current', 'page');
    });

    // Mobile menu
    const navBtn = $('[data-nav-toggle]', header);
    const setNav = open => {
        header.classList.toggle('nav-open', open);
        navBtn?.setAttribute('aria-expanded', open);
        navBtn?.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
        document.body.style.overflow = open ? 'hidden' : '';
    };
    navBtn?.addEventListener('click', () => {
        const open = !header.classList.contains('nav-open');
        if (open) header.closeSearch?.();
        setNav(open);
    });
    header.closeNav = () => setNav(false);

    initSearch(header);
}

/* ---------- Site search ---------- */
const PAGES = [
    { t: 'Услуги', u: '/services/', k: 'логистика доставка хранение склад поиск товара фабрика перевод денег' },
    { t: 'Доставка из Китая', u: '/services/#shipping', k: 'авиа море ж/д железная дорога авто сроки контейнер' },
    { t: 'Хранение на складе', u: '/services/#storage', k: 'склад хранение wms охрана' },
    { t: 'Поиск и выкуп товара', u: '/services/#product-search', k: '1688 taobao tmall поставщик выкуп закупка качество' },
    { t: 'Поиск фабрики', u: '/services/#factory-finding', k: 'производство завод аудит фабрика' },
    { t: 'Перевод денег в Китай', u: '/services/#money-transfer', k: 'оплата перевод юань доллар комиссия' },
    { t: 'Логистика под ключ', u: '/services/#logistics', k: 'цепочка поставок маршрут мультимодальные' },
    { t: 'Новости', u: '/blog/', k: 'новости события статьи блог' },
    { t: 'Галерея', u: '/gallery/', k: 'фото галерея выставка производство' },
    { t: 'Отзывы клиентов', u: '/reviews/', k: 'отзывы клиенты' },
    { t: 'О компании', u: '/about/', k: 'о нас команда история ценности сотрудники' },
    { t: 'Контакты', u: '/contact/', k: 'телефон email адрес whatsapp wechat офис иу москва' },
    { t: 'Частые вопросы', u: '/contact/#faq', k: 'вопросы сроки таможня оплата договор' },
    { t: 'Политика конфиденциальности', u: '/privacy/', k: 'персональные данные 152-фз' },
    { t: 'Пользовательское соглашение', u: '/terms/', k: 'условия соглашение' },
];

const POPULAR = ['/services/#shipping', '/services/#product-search', '/blog/', '/contact/', '/contact/#faq'];

function initSearch(header) {
    const panel = $('#search-panel', header);
    const btn = $('[data-search-open]', header);
    if (!panel || !btn) return;
    const form = $('form', panel);
    const input = $('input', form);
    const list = $('.search__results', form);
    const label = $('[data-search-label]', form);
    let index = PAGES.map(p => ({ ...p, s: 'Страница' }));

    getJSON('/data/updates.json').then(d => {
        index = index.concat(d.updates.map(u => ({ t: u.title, u: '/blog/', k: `${u.category} ${u.text}`, s: `Новость · ${fmtDate(u.date)}` })));
    }).catch(() => {});

    // Highlight the matched part of a title
    const mark = (text, q) => {
        const i = text.toLowerCase().indexOf(q);
        return i < 0 ? esc(text) : esc(text.slice(0, i)) + `<mark>${esc(text.slice(i, i + q.length))}</mark>` + esc(text.slice(i + q.length));
    };
    const row = (h, q = '') => `<li><a href="${h.u}"><span>${mark(h.t, q)}</span><small>${esc(h.s)}</small></a></li>`;

    const render = () => {
        const q = input.value.trim().toLowerCase();
        if (!q) {
            label.textContent = 'Популярное';
            list.innerHTML = POPULAR.map(u => index.find(p => p.u === u)).filter(Boolean).map(h => row(h)).join('');
            return;
        }
        const inTitle = p => p.t.toLowerCase().includes(q);
        const hits = index.filter(p => `${p.t} ${p.k}`.toLowerCase().includes(q))
            .sort((a, b) => inTitle(b) - inTitle(a)) // title matches first
            .slice(0, 8);
        label.textContent = hits.length ? 'Результаты' : '';
        list.innerHTML = hits.length ? hits.map(h => row(h, q)).join('') : `<li class="search__empty">Ничего не найдено. Попробуйте другое слово или <a href="/contact/">свяжитесь с нами</a>.</li>`;
    };

    const open = () => {
        header.closeNav?.();
        panel.hidden = false;
        btn.setAttribute('aria-expanded', 'true');
        render();
        input.focus();
    };
    const close = (restoreFocus = true) => {
        if (panel.hidden) return;
        panel.hidden = true;
        btn.setAttribute('aria-expanded', 'false');
        if (restoreFocus) btn.focus();
    };
    header.closeSearch = () => close(false);

    btn.addEventListener('click', () => (panel.hidden ? open() : close()));
    $('[data-search-close]', form).addEventListener('click', () => close());
    input.addEventListener('input', render);
    form.addEventListener('submit', e => {
        e.preventDefault();
        const first = $('a', list);
        if (first && input.value.trim()) location.href = first.href;
    });
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') close();
        // "/" opens search, unless the visitor is typing somewhere
        if (e.key === '/' && panel.hidden && !e.target.closest('input, textarea, select')) { e.preventDefault(); open(); }
    });
    document.addEventListener('click', e => { if (!header.contains(e.target)) close(false); });
}

/* ---------- Lightbox ---------- */
let lightbox;
function openLightbox(items, start = 0) {
    if (!lightbox) {
        lightbox = document.createElement('dialog');
        lightbox.className = 'lightbox';
        lightbox.innerHTML = `
            <img alt="">
            <p class="lightbox__caption"></p>
            <button type="button" class="lightbox__prev" aria-label="Предыдущее фото">←</button>
            <button type="button" class="lightbox__next" aria-label="Следующее фото">→</button>
            <button type="button" class="lightbox__close" aria-label="Закрыть">×</button>`;
        document.body.append(lightbox);
        lightbox.addEventListener('click', e => { if (e.target === lightbox) lightbox.close(); });
        $('.lightbox__close', lightbox).onclick = () => lightbox.close();
        $('.lightbox__prev', lightbox).onclick = () => lightbox.show_(-1);
        $('.lightbox__next', lightbox).onclick = () => lightbox.show_(1);
        lightbox.addEventListener('keydown', e => {
            if (e.key === 'ArrowLeft') lightbox.show_(-1);
            if (e.key === 'ArrowRight') lightbox.show_(1);
        });
    }
    let i = start;
    lightbox.show_ = step => {
        i = (i + step + items.length) % items.length;
        const it = items[i];
        $('img', lightbox).src = it.src;
        $('img', lightbox).alt = it.caption || '';
        $('.lightbox__caption', lightbox).textContent = it.caption || '';
    };
    $('.lightbox__prev', lightbox).hidden = $('.lightbox__next', lightbox).hidden = items.length < 2;
    lightbox.show_(0);
    lightbox.showModal();
}

/* ---------- Updates (latest activities) ---------- */
function updateMedia(u, cls = '') {
    const n = u.images.length;
    return `<button type="button" class="update__media ${cls}" data-photos aria-label="Открыть фото: ${esc(u.title)}">
        <img src="${esc(u.images[0])}" alt="${esc(u.title)}" loading="lazy">
        ${n > 1 ? `<span class="update__count">${n} фото</span>` : ''}
    </button>`;
}
const updateMeta = u => `<p class="meta"><time datetime="${u.date}">${fmtDate(u.date)}</time> · <strong>${esc(u.category)}</strong></p>`;

function bindPhotos(root, list) {
    $$('[data-photos]', root).forEach((btn, i) => {
        const u = list[i];
        btn.addEventListener('click', () => openLightbox(u.images.map(src => ({ src, caption: u.title }))));
    });
}

async function renderUpdates(el) {
    try {
        const { updates } = await getJSON('/data/updates.json');
        const sorted = [...updates].sort((a, b) => b.date.localeCompare(a.date));

        if (el.dataset.updates === 'timeline') {
            el.innerHTML = sorted.map(u => `
                <li>
                    <div><time datetime="${u.date}">${fmtDate(u.date)}</time><span class="tag">${esc(u.category)}</span></div>
                    ${updateMedia(u)}
                    <div><h3>${esc(u.title)}</h3><p>${esc(u.text)}</p></div>
                </li>`).join('');
            bindPhotos(el, sorted);
            return;
        }

        // Home: one featured story + the next few as a compact list
        const featured = sorted.find(u => u.featured) || sorted[0];
        const rest = sorted.filter(u => u !== featured).slice(0, Number(el.dataset.limit || 4));
        el.innerHTML = `
            <article class="update update--featured">
                ${updateMedia(featured)}
                <div class="update__body">${updateMeta(featured)}<h3>${esc(featured.title)}</h3><p>${esc(featured.text)}</p></div>
            </article>
            <div class="updates__list">
                ${rest.map(u => `
                    <article class="update">
                        ${updateMedia(u)}
                        <div>${updateMeta(u)}<h3>${esc(u.title)}</h3><p>${esc(u.text)}</p></div>
                    </article>`).join('')}
                <div class="updates__more">
                    <a class="link-arrow" href="/blog/">Все новости</a>
                    <a class="link-arrow" href="/gallery/">Галерея</a>
                </div>
            </div>`;
        bindPhotos(el, [featured, ...rest]);
    } catch (err) { console.error(err); }
}

/* ---------- Photo grids (gallery + review screenshots) ---------- */
const SOURCES = {
    gallery: { url: '/data/gallery.json', path: n => `/assets/images/gallery/${n}.jpg`, caption: 'Фото Cargo891' },
    reviews: { url: '/data/reviews.json', path: n => `/assets/images/reviews/${n}.jpg`, caption: 'Отзыв клиента' },
};

async function renderPhotos(el) {
    const src = SOURCES[el.dataset.photoGrid];
    try {
        const { images } = await getJSON(src.url);
        const limit = Number(el.dataset.limit || 0);
        const sortSel = el.dataset.sort ? $(el.dataset.sort) : null;
        const cls = el.dataset.itemClass || '';

        const draw = () => {
            const order = sortSel && sortSel.value === 'old' ? [...images] : [...images].reverse(); // newest first
            const list = limit ? order.slice(0, limit) : order;
            const items = list.map(n => ({ src: src.path(n), caption: src.caption }));
            el.innerHTML = items.map((it, i) =>
                `<button type="button" class="${cls}" data-i="${i}" aria-label="Открыть фото"><img src="${it.src}" alt="${it.caption}" loading="lazy"></button>`).join('');
            $$('button', el).forEach(b => b.addEventListener('click', () => openLightbox(items, Number(b.dataset.i))));
        };
        sortSel?.addEventListener('change', draw);
        draw();
    } catch (err) { console.error(err); }
}

/* ---------- Boot ---------- */
document.addEventListener('DOMContentLoaded', () => {
    loadComponent('#site-header', '/components/header.html').then(initHeader);
    loadComponent('#site-footer', '/components/footer.html').then(() => {
        $$('[data-year]').forEach(n => (n.textContent = new Date().getFullYear()));
    });
    $$('[data-updates]').forEach(renderUpdates);
    $$('[data-photo-grid]').forEach(renderPhotos);
});
