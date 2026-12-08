# Retail DOOH — сайт

Статичний сайт агенції Retail DOOH: головна та 7 внутрішніх сторінок. Без фреймворку та без збирача JS — чистий HTML/CSS/ES-модулі.

Поточна версія онлайн: https://retaildooh.vercel.app

## Структура

```
index.html              головна
retail-dooh/ clients/ prices/ home-media/ pdooh/ charity/ blog/   внутрішні сторінки (index.html у кожній)
styles.css              усі стилі
main.js                 анімації, лічильники, відео, карти, форма (ES-модуль)
hands.js                3D-рука на головному екрані (three.js)
icons.js                SVG-іконки
assets/                 зображення, 3D-модель, відео-постери, логотипи
_src/v2.html            джерело контенту (секції головної)
_src/build.py           генератор усіх HTML-сторінок
```

## Як вносити зміни

**HTML-сторінки згенеровані — не редагуйте `index.html` та `*/index.html` вручну.**
Правте `_src/v2.html` (контент секцій) або `_src/build.py` (шаблони сторінок), потім:

```bash
python3 _src/build.py
```

Скрипт перезапише всі сторінки. Потрібен лише Python 3, без залежностей.

Версії для скидання кешу браузера задаються на початку `_src/build.py`:
`V = {'css': N, 'js': M}` — після зміни `styles.css` або `main.js` збільште відповідне число і перезапустіть збірку.
Якщо змінюєте `hands.js`, збільште також `./hands.js?v=…` в імпорті на початку `main.js`.

## Локальний перегляд

Будь-який статичний сервер з кореня репозиторію, наприклад:

```bash
python3 -m http.server 4184
```

і відкрити http://localhost:4184

## Зовнішні бібліотеки (CDN)

- three.js 0.160 — jsDelivr (через importmap в `<head>`)
- GSAP 3.12.5 + ScrollTrigger — cdnjs
- Lenis 1.1.13 — unpkg
- Відео — YouTube embed, карти — Google My Maps (iframe)

## Публікація та домен

Сайт статичний, підходить будь-який хостинг (Vercel, Netlify, Cloudflare Pages, nginx). Збірки на сервері не потрібно — публікується корінь репозиторію як є.

**Vercel (як зараз):**
1. Vercel → Add New Project → Import цього репозиторію. Framework Preset: *Other*, Build Command — порожньо, Output Directory — `.` (корінь).
2. Project → Settings → Domains → додати домен (напр. `retaildooh.media`).
3. У DNS домену: для кореневого домену — запис `A` на `76.76.21.21`, для `www` — `CNAME` на `cname.vercel-dns.com` (точні значення Vercel покаже на сторінці домену).

Файл `.vercelignore` виключає з публікації папку `_src` (джерела збірки).

## Форма заявки

Форма в блоці «Ми обожнюємо питання!» зараз лише показує повідомлення «Дякуємо!» на клієнті — її треба підключити до бекенду / CRM / пошти (обробник у `main.js`, елемент `#form`).
