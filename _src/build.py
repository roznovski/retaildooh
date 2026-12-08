# Builds the multi-page site (v3) from the v2 one-pager sections + new page blocks.
# Run from anywhere: python3 _src/build.py  → writes index.html and <page>/index.html at the project root.
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = {'css': 75, 'js': 72}
SRC = open(os.path.join(ROOT, '_src/v2.html'), encoding='utf-8').read()

# ── v2 sections, cut by their «<!-- ░░ NAME ░░ -->» markers ──
marks = list(re.finditer(r'<!-- ░░ (.+?) ░░ -->\n', SRC))
SEC = {}
for i, m in enumerate(marks):
    end = marks[i + 1].start() if i + 1 < len(marks) else SRC.index('</main>')
    SEC[m.group(1).split(' (')[0]] = SRC[m.end():end].strip()
CONTACT = SEC['14 CONTACT'].split('</main>')[0].strip()
HEAD = SRC[:SRC.index('<body')]
FIXED = SRC[SRC.index('<canvas id="gl"'):SRC.index('<!-- ░░ Header ░░ -->')].strip()
LOADER = SEC['Preloader']
FOOT = SRC[SRC.index('<footer class="foot">'):SRC.index('<script src="https://cdnjs')].strip()

PAGES = [  # (key, href, title in menu)
    ('home', './', 'Головна'), ('why', 'retail-dooh/', 'Чому Retail DOOH'), ('clients', 'clients/', 'Клієнти'),
    ('prices', 'prices/', 'Ціни'), ('homemedia', 'home-media/', 'Медіа біля дому'), ('pdooh', 'pdooh/', 'pDOOH'),
    ('charity', 'charity/', 'Благодійність'), ('blog', 'blog/', 'Блог'),
]


def nav(cur):
    ACT = ' class="is-active" aria-current="page"'
    a = lambda k, h, t: '<a href="%s"%s>%s</a>' % (h, ACT if k == cur else '', t)
    pill = '\n    '.join(a(*p) for p in PAGES)
    menu = ''.join(a(*p) for p in PAGES)
    return f'''<header class="nav">
  <a href="./" class="nav__logo" aria-label="Retail DOOH — на головну"><img src="assets/brand/dooh-h.svg?v=2" alt="Retail DOOH" width="230" height="56"></a>
  <nav class="nav__pill" aria-label="Розділи">
    {pill}
  </nav>
  <a href="#contact" class="btn btn--ghost nav__cta" data-cursor="Написати"><span class="live-dot"></span>Обговорити кампанію</a>
  <button class="nav__burger" aria-label="Меню" aria-expanded="false"><i></i><i></i></button>
</header>
<div class="menu" id="menu">
  {menu}<a href="#contact">Контакти</a>
  <a class="menu__tel" href="tel:+380442297777">+38 044 229 7777</a>
</div>'''


def head(title, desc):
    h = HEAD
    h = re.sub(r'<title>.*?</title>', f'<title>{title}</title>', h)
    h = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{desc}">', h)
    h = h.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<base href="/">')
    h = re.sub(r'styles\.css\?v=\d+', f'styles.css?v={V["css"]}', h)
    # repeat visits in a session skip the preloader; the page curtain takes over
    h = h.replace('</head>', '<script>try{if(sessionStorage.rd3)document.documentElement.classList.add("no-loader")}catch(e){}</script>\n</head>')
    return h


def phero(n, label, title_lines, lead, ill, extra=''):
    lines = ''.join(f'<span class="line">{l}</span>' for l in title_lines)
    return f'''<section class="phero" id="top-hero">
  <div class="phero__meta mono"><a href="./">Retail DOOH</a><i>/</i><span>{label}</span></div>
  <h1 class="phero__title" data-split>{lines}</h1>
  <div class="phero__row">
    <p class="phero__lead">{lead}</p>
    {extra}
  </div>
  <div class="phero__ill" aria-hidden="true"><img src="assets/ill/{ill}.webp" alt=""></div>
  <div class="phero__scroll" aria-hidden="true"><i></i></div>
</section>'''


PT_MARK = '<svg class="pt__mark" viewBox="0 0 52 52" fill="none" xmlns="http://www.w3.org/2000/svg"><g class="pt__g"><path d="M26 15C29.4942 15 32.6079 16.6292 34.6228 19.1695C35.6413 18.8584 36.6926 18.6104 37.7752 18.4242C35.2834 14.5592 30.9406 12 26 12C18.268 12 12 18.268 12 26C12 30.9415 14.5601 35.285 18.4263 37.7766C18.6636 36.6625 18.922 35.6289 19.2142 34.6582C16.6484 32.6444 15 29.5147 15 26C15 19.9249 19.9249 15 26 15Z" fill="#5D67FB"/></g><g class="pt__g"><path d="M52 26C52 40.3594 40.3594 52 26 52C11.6406 52 0 40.3594 0 26C0 11.6406 11.6406 0 26 0C40.3594 0 52 11.6406 52 26ZM49 26C49 38.7025 38.7025 49 26 49C13.2975 49 3 38.7025 3 26C3 13.2975 13.2975 3 26 3C38.7025 3 49 13.2975 49 26Z" fill-rule="evenodd" clip-rule="evenodd" fill="#5D67FB"/></g><g class="pt__g"><path d="M26 6C34.2122 6 41.2683 10.9495 44.3481 18.0282C43.2177 17.9833 42.1121 17.9919 41.0329 18.0547C38.1805 12.6691 32.5188 9 26 9C16.6112 9 9 16.6112 9 26C9 32.5051 12.6538 38.1569 18.021 41.015C17.9577 42.3002 18.0357 43.4469 18.2774 44.4545C11.0659 41.4332 6 34.3082 6 26C6 14.9543 14.9543 6 26 6Z" fill="#76C048"/></g><g class="pt__g"><path d="M26 19C27.7935 19 29.4294 19.6745 30.668 20.7837C29.7126 21.2828 28.7948 21.8505 27.9164 22.4881C27.3474 22.1769 26.6943 22 26 22C23.7909 22 22 23.7909 22 26C22 26.6972 22.1784 27.3528 22.492 27.9235C21.8701 28.7702 21.313 29.6586 20.8147 30.6255L20.7895 30.6745C19.6769 29.4352 19 27.7966 19 26C19 22.134 22.134 19 26 19Z" fill="#76C048"/></g><g class="pt__g"><path d="M44.782 21.0525C37.456 20.643 31.5755 22.6273 27.2374 27.0171C23.9909 30.2995 22.4482 33.1232 21.2944 38.7165C20.1627 45.5534 22.576 45.9725 23.7633 45.9945C30.5094 46.1193 35.9661 44.1201 40.0546 39.9833C44.3927 35.5935 46.3523 29.644 45.9482 22.2311C45.9121 21.5952 45.4111 21.0875 44.782 21.0525ZM38.3068 38.2154C35.0643 41.4965 30.8264 43.2528 25.534 43.4758L33.0374 35.8832C33.5203 35.3955 33.5203 34.6031 33.0374 34.1153C32.5544 33.6276 31.7726 33.6276 31.2896 34.1153L23.7863 41.7079C24.0064 36.3526 25.7426 32.0644 28.9851 28.7833C32.5807 25.146 37.4001 23.3814 43.5237 23.5046C43.6453 29.7006 41.9025 34.5781 38.3068 38.2154Z" fill-rule="evenodd" clip-rule="evenodd" fill="#76C048"/></g></svg>'
PT_MARK = PT_MARK.replace('</svg>', '<circle class="pt__spin" cx="26" cy="26" r="24.5"/></svg>')

def page(key, path, title, desc, body, loader=False):
    html = head(title, desc) + f'<body class="is-loading" data-page="{key}">\n'
    html += '<div class="pt" aria-hidden="true"><div class="pt__in">' + PT_MARK + '</div></div>\n'
    if loader: html += '\n' + LOADER + '\n'
    html += '\n' + FIXED.replace('href="#top"', 'href="#top"') + '\n\n' + nav(key) + '\n\n<main id="top">\n\n' + body + '\n\n' + CONTACT + '\n</main>\n\n' + FOOT + '\n\n'
    html += SRC[SRC.index('<div class="vmodal"'):SRC.index('<script src="https://cdnjs')]
    html += SRC[SRC.index('<script src="https://cdnjs'):]
    html = re.sub(r'main\.js\?v=\d+', f'main.js?v={V["js"]}', html)
    out = os.path.join(ROOT, path, 'index.html')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, 'w', encoding='utf-8').write(html)
    print('→', os.path.relpath(out, ROOT), len(html) // 1024, 'KB')


# ══════════════ shared blocks ══════════════
CHART = '''<section class="offline" id="offline">
  <div class="offline__grid">
    <div>
      <div class="label mono">Ринок</div>
      <h2 class="h2" data-split><span class="line">Офлайн ритейл</span><span class="line"><em>домінує</em></span></h2>
      <p class="lead">Попри зростання e-commerce, левова частка роздрібних продажів і надалі відбувається у фізичних магазинах. Саме там, біля полиці, каси й паливної колонки, ухвалюється рішення про покупку.</p>
    </div>
    <figure class="chart" id="offChart" aria-label="Частка офлайн-продажів у роздрібній торгівлі, 2021–2027">
      <div class="chart__bars">
        <div style="--v:82"><b>82%</b><i></i><span>2021</span></div>
        <div style="--v:82"><b>82%</b><i></i><span>2022</span></div>
        <div style="--v:81"><b>81%</b><i></i><span>2023</span></div>
        <div style="--v:80"><b>80%</b><i></i><span>2024</span></div>
        <div style="--v:79"><b>79%</b><i></i><span>2025</span></div>
        <div style="--v:78" class="is-f"><b>78%</b><i></i><span>2026</span></div>
        <div style="--v:77" class="is-f"><b>77%</b><i></i><span>2027</span></div>
      </div>
      <figcaption class="mono"><span><i class="dot dot--green"></i>Офлайн</span><span><i class="dot"></i>Онлайн</span><span>Insider Intelligence, Jan 2025 · 2026–2027 — прогноз</span></figcaption>
    </figure>
  </div>
</section>'''

KINETIC = '<section class="kinetic" aria-label="Місія">' + SEC['09 GO GREEN'].split('aria-label="Місія">', 1)[1]

def teaser(href, n, title, text, ill, k=''):
    return f'''<a class="teaser{k}" href="{href}" data-cursor="Відкрити">
      <span class="teaser__n mono">{n}</span>
      <span class="teaser__ill"><img src="assets/ill/{ill}.webp" alt="" loading="lazy"></span>
      <span class="teaser__body"><b>{title}</b><span>{text}</span></span>
      <span class="teaser__go"><i class="hi" data-i="arrowUR"></i></span>
    </a>'''

TEASERS = f'''<section class="teasers" id="sections">
  <div class="teasers__head">
    <div class="label mono">Розділи</div>
    <h2 class="h2" data-split><span class="line">Детальніше</span><span class="line">про <em>наші медіа</em></span></h2>
  </div>
  <div class="teasers__grid">
    {teaser('retail-dooh/', '02', 'Чому Retail DOOH', '8 причин бути біля полиці: таргетинг, No Adblock, всепогодність, психологія покупця.', 'w8', ' teaser--wide')}
    {teaser('prices/', '04', 'Ціни та географія', '11 мереж, прайси, презентації й карти охоплення по всій Україні.', 't-prices')}
    {teaser('home-media/', '05', 'Медіа біля дому', 'Радіо + TV-дисплеї у магазинах біля дому: формула, переваги, мапа.', 'c-message')}
    {teaser('pdooh/', '06', 'pDOOH', 'Екран, що реагує на час, погоду, затори й соцмережі. 9 тригерів.', 't-pdooh')}
    {teaser('clients/', '03', 'Клієнти', 'Відеовідгуки Porsche, ICTV, OTP Bank, Maserati та 57+ брендів.', 'c-audience')}
    {teaser('charity/', '07', 'Благодійність', 'Dobro.ua, сили оборони, кіберполіція: медіа, що допомагає.', 't-charity')}
    {teaser('blog/', '08', 'Блог та дослідження', 'Eye-tracking, Touchpoll, інтерв’ю та колонки CEO.', 't-blog')}
  </div>
</section>'''

# ══════════════ HOME ══════════════
hero = SEC['00 HERO'].replace('href="#networks" class="btn btn--green"', 'href="prices/" class="btn btn--green"')
REACH = '''<section class="reach" id="reach">
  <div class="reach__head">
    <div class="label mono">Наша мережа</div>
    <h2 class="h2" data-split><span class="line">Охоплення</span><span class="line"><em>щодня</em></span></h2>
  </div>
  <div class="reach__grid">
    <div class="rcell"><b><span data-count="1000">0</span></b><span>локацій</span><i></i></div>
    <div class="rcell"><b><span data-count="870" data-k>0</span><small> 000</small></b><span>споживачів</span><i></i></div>
    <div class="rcell"><b><span data-count="300">0</span></b><span>населених пунктів</span><i></i></div>
    <div class="rcell"><b><span data-count="520" data-k>0</span><small> 000</small></b><span>слухачів радіо</span><i></i></div>
    <div class="rcell"><b><span data-count="2100">0</span></b><span>екранів та дисплеїв</span><i></i></div>
    <div class="rcell"><b><span data-count="570" data-k>0</span><small> 000</small></b><span>активних водіїв</span><i></i></div>
  </div>
  <p class="source mono">Ми постійно зростаємо. Точні цифри — у розділі <a href="prices/">Ціни ↗</a></p>
</section>'''

TRIAD = '''<section class="triad" id="triad">
  <div class="triad__head">
    <div class="label mono">Формула</div>
    <h2 class="h2" data-split><span class="line">Три складові</span><span class="line"><em>ефективності</em></span></h2>
    <p class="lead">Правильна локація, правильна аудиторія і правильний меседж — разом вони перетворюють рекламний носій на джерело корисної інформації.</p>
  </div>
  <div class="triad__cards">
    <a class="tri" href="#ch-location" data-cursor="Далі"><span class="tri__n mono">01</span><span class="tri__ill"><img src="assets/ill/c-location.webp" alt=""></span><b>Локація</b><span>Усі ключові ритейл-формати країни</span></a>
    <span class="tri__op" aria-hidden="true">+</span>
    <a class="tri" href="#ch-audience" data-cursor="Далі"><span class="tri__n mono">02</span><span class="tri__ill"><img src="assets/ill/c-audience.webp" alt=""></span><b>Аудиторія</b><span>Платоспроможна, економічно активна</span></a>
    <span class="tri__op" aria-hidden="true">+</span>
    <a class="tri" href="#ch-message" data-cursor="Далі"><span class="tri__n mono">03</span><span class="tri__ill"><img src="assets/ill/c-message.webp" alt=""></span><b>Меседж</b><span>Комунікація під кожного партнера</span></a>
  </div>
</section>'''

def chapter(cid, n, label, title, text, ill, body='', media=''):
    # media (e.g. a film) takes the illustration's place on the right
    return f'''<section class="chap" id="{cid}">
  <div class="chap__head">
    <div class="chap__tag mono"><span>{n}</span>{label}</div>
    {('<div class="chap__media">' + media + '</div>') if media else ('<div class="chap__ill" aria-hidden="true"><img src="assets/ill/' + ill + '.webp" alt=""></div>')}
    <h2 class="h2" data-split>{title}</h2>
    <div class="chap__text lead">{text}</div>
  </div>
  {body}
</section>'''

AUD4 = '''<div class="aud4">
    <div class="acell"><div class="ring" style="--p:90"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52"/><circle cx="60" cy="60" r="52" class="ring__v"/></svg><div class="ring__n"><span data-count="90">0</span>%</div></div><p>аудиторія 21+</p></div>
    <div class="acell"><div class="ring ring--indigo" style="--p:58"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52"/><circle cx="60" cy="60" r="52" class="ring__v"/></svg><div class="ring__n"><span data-count="58">0</span>%</div></div><p>відвідувачі — чоловіки</p></div>
    <div class="acell"><div class="ring ring--pink" style="--p:42"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52"/><circle cx="60" cy="60" r="52" class="ring__v"/></svg><div class="ring__n"><span data-count="42">0</span>%</div></div><p>відвідувачі — жінки</p></div>
    <div class="acell"><div class="ring ring--sky" style="--p:65"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52"/><circle cx="60" cy="60" r="52" class="ring__v"/></svg><div class="ring__n"><span data-count="65">0</span>%</div></div><p>приїхали на авто</p></div>
  </div>
  <p class="chap__note">Це постійні споживачі з високими щоденними витратами: на ремонт і облаштування житла, декор, автотовари та паливо, техніку, одяг, продукти та інші товари для повсякденного комфорту.</p>'''


EYE_FILM = """<button type="button" class="vfilm" data-video="zM3MxViGCC4" data-cursor="Play" aria-label="Дивитись відео дослідження eye-tracking">
    <span class="vfilm__img"><img src="assets/video/eye.webp" alt="Чотири камери eye-tracking: погляд покупців у ТЦ та на АЗК" loading="lazy"></span>
    <span class="vfilm__shade"></span>
    <span class="vfilm__play"><i class="hi" data-i="play"></i></span>
    <span class="vfilm__cap"><span class="mono"><span class="rec"></span> Відео дослідження · грудень 2019–2020</span><b>Eye-tracking у ТЦ «Епіцентр К» та на АЗК WOG і OKKO</b></span>
  </button>"""

CINE = """<section class="cine cine--touch" id="cine">
  <div class="cine__stage" aria-hidden="true">
    <div class="cine__screen" id="cineScreen" data-cursor="Ефір">
      <div class="cine__in">
        <span class="cine__live mono"><i></i>Ефір</span>
        <span class="cine__brand">Ваш бренд<br><em>тут</em></span>
        <span class="cine__bar"><i></i></span>
      </div>
    </div>
    <div class="cine__beam"></div>
    <div class="cine__shelf"></div>
  </div>
  <div class="cine__ui">
    <div class="label mono">Retail DOOH · у русі</div>
    <h2 class="h2" data-split><span class="line">Світло, що веде</span><span class="line"><em>до полиці</em></span></h2>
    <p class="lead">Екрани, радіо та програматик там, де щодня ухвалюють рішення про покупку: від ТРЦ і гіпермаркетів до АЗК і магазинів біля дому.</p>
    <a class="btn btn--green" href="prices/" data-cursor="Ціни">Обрати мережі <i class="hi" data-i="arrowR"></i></a>
  </div>
</section>"""

numbers = SEC['02 NUMBERS'].replace('<div class="label mono">Аудиторія в цифрах</div>', '<div class="label mono">Автовласники та увага</div>')
eye = SEC['04 EYE TRACKING']
eye = eye.replace('<button class="btn btn--ghost" data-video="zM3MxViGCC4" data-cursor="Play"><span class="play"><i class="hi" data-i="play"></i></span> Відео дослідження</button>\n        ', '')
assert 'zM3MxViGCC4' not in eye
eye = eye.rstrip()
assert eye.endswith('</section>')
EYE_LIVE = '<div class="vfilm vfilm--live"><div class="vfilm__yt" data-yt="zM3MxViGCC4" style="background-image:url(assets/video/eye.webp)"></div><span class="vfilm__shade"></span><span class="vfilm__cap"><span class="mono"><span class="rec"></span> Eye-tracking · запис дослідження</span><b>ТЦ «Епіцентр К» та АЗК WOG і OKKO</b></span></div>'
# the research film now lives in «Правильний меседж» (chapter media), as on retaildooh.media
# …and the same film runs large across the grid right after the three research rings
_m = '  </div>\n</section>\n\n<section class="role3"'
assert eye.count(_m) == 1
eye = eye.replace(_m, '  </div>\n  <div class="eye__film">' + EYE_LIVE + '</div>\n</section>\n\n<section class="role3"')

home = '\n\n'.join([
    hero, SEC['01 MANIFESTO'], SEC['SHOWREEL'], REACH, TRIAD,
    chapter('ch-location', '01', 'Локація', '<span class="line">Правильна</span><span class="line"><em>локація</em></span>',
            '<p>Ми представлені у <b>всіх ключових ритейл-форматах</b> країни: від великих ТРЦ до магазинів біля дому, від гіпермаркетів до сучасних АЗК, від фарм-ритейлу до найбільшого бізнес-парку України. Це місця, де щодня витрачають гроші та зустрічають тисячі брендів.</p><p>Довгострокова стратегія розвитку та тісна технічна інтеграція з партнерами створюють потужну синергію.</p><a class="btn btn--ghost" href="prices/" data-cursor="Ціни">Мережі й ціни <i class="hi" data-i="arrowR"></i></a>',
            'c-location', CHART.replace('<section class="offline" id="offline">', '<div class="offline offline--in">').replace('</section>', '</div>').replace('<div class="label mono">Ринок</div>', '').replace('<h2 class="h2" data-split><span class="line">Офлайн ритейл</span><span class="line"><em>домінує</em></span></h2>', '<h3 class="h3">Офлайн ритейл домінує</h3>')),
    chapter('ch-audience', '02', 'Аудиторія', '<span class="line">Правильна</span><span class="line"><em>аудиторія</em></span>',
            '<p>Наш головний медіаактив — <b>платоспроможна та економічно активна аудиторія.</b></p>', 'c-audience', AUD4),
    numbers,
    chapter('ch-message', '03', 'Меседж', '<span class="line">Правильний</span><span class="line"><em>меседж</em></span>',
            '<p>Ми ретельно вивчаємо поведінку та уподобання аудиторії кожного партнера, аналізуючи маркетингову стратегію й корпоративну айдентику. Такий підхід дає змогу побудувати ефективну комунікацію бренду з відвідувачами і покращити їх досвід покупок.</p><p class="chap__quote"><b>Стратегічна задача</b> — трансформувати рекламний носій в джерело корисної і необхідної інформації.</p>', 'c-message', media=EYE_LIVE),
    eye, CINE, TEASERS, SEC['11 TEAM'], SEC['12 GROUP'],
])
page('home', '', 'Retail DOOH — найближче медіа до покупця', 'Медійна агенція з продажу цифрового інвентаря лідерів українського ритейлу. Екрани, радіо та програматик у точках продажу.', home, loader=True)

# ══════════════ ЧОМУ RETAIL DOOH ══════════════
WHY_FULL = [
    ('Найближче до споживача', 'Переважна більшість (70–90 %) споживчих витрат у світі припадає на офлайн-ритейл. Тому брендам необхідно донести своє рекламне повідомлення якнайближче до потенційних покупців. Retail DOOH — це єдиний цифровий канал у фізичному просторі ритейлу, що скорочує відстань між товаром і клієнтом.'),
    ('Інтернет-медіа та омніканальність', 'Retail DOOH — сучасне цифрове медіа, яке керується через інтернет, використовує хмарні обчислення та алгоритми і легко інтегрується з будь-якою онлайн-рекламою. Схожість цих медіа покращує активацію пам’яті та дає додатковий ROI вашій рекламній кампанії. Можливості нашого софту — у розділі <a href="pdooh/">pDOOH</a>.'),
    ('Таргетинг', 'Ритейл, маючи детальний портрет свого клієнта, надає унікальну можливість адресно націлювати бренд-комунікацію на конкретну аудиторію. На відміну від мас-маркетингу, Retail DOOH розміщує ваше повідомлення безпосередньо біля полиці з товаром або, у паливному ритейлі, звертається саме до власників авто та водіїв.'),
    ('No Adblock, No Bot', 'Внутрішнє радіо неможливо перемкнути або вимкнути, відеодисплеї встановлені в місцях очікування з максимальним трафіком і гарантовано монетизують увагу реальних споживачів у «режимі покупки». Більше про поведінковий аналіз і помітність — у <a href="blog/">Блозі</a>.'),
    ('Медіа без негативу', 'Retail DOOH інформує та розважає, знижує невдоволення під час очікування, не зловживає політичною рекламою, не перериває улюблений фільм і не перекриває пів екрану смартфона. У наших медіапроєктах показник дратівливості рекламою — менше ніж 3 %.'),
    ('Всепогодність', 'Ефективність вуличних Out of Home-форматів залежить від сезонів, опадів і погоди. Retail DOOH набагато менш вибагливе медіа щодо пори року: сніг, дощ, сонце або вітер — ніщо не зіпсує ваш меседж.'),
    ('Зручність, екологічність та ефективність', 'Рекламу більше не треба друкувати, возити й міняти вручну, утилізувати папір, картон або пластик. Контент змінюється миттєво, в реальному часі, слідом за маркетинговою стратегією. Retail DOOH — без заперечень медіа майбутнього.'),
    ('Психологія', 'Людині важливо бувати в групах зі спільними інтересами, відчувати речі на дотик і бачити всі відтінки кольорів — тому шопінг у фізичному просторі лишається важливою частиною життя. Динамічна картинка привертає увагу в рази сильніше за статичну й подовжує зоровий контакт із рекламою.'),
]
cols = ['green', 'indigo', 'pink', 'sky', 'yellow', 'sky', 'green', 'indigo']
cards = ''.join(f'<article class="wcard" style="--c:var(--{cols[i]})"><div class="wcard__n">{i + 1:02d}</div><div class="wcard__ill"><img src="assets/ill/w{i + 1}.webp" alt="" loading="lazy"></div><h3>{t}</h3><p>{d}</p></article>' for i, (t, d) in enumerate(WHY_FULL))
why = re.sub(r'<div class="why__track" id="whyTrack">.*?<article class="wcard wcard--end">', f'<div class="why__track" id="whyTrack">{cards}<article class="wcard wcard--end">', SEC['03 WHY'], flags=re.S)
why = why.replace('<div class="label mono">Чому Retail DOOH</div>', '<div class="label mono">Переваги медіа</div>')
page('why', 'retail-dooh', 'Чому Retail DOOH — Retail DOOH', 'Retail DOOH поєднує ритейл із цифровою рекламою поза домом. 8 причин бути біля полиці.', '\n\n'.join([
    phero(2, 'Чому Retail DOOH', ['Чому', '<em>Retail DOOH</em>'], 'Цей термін поєднує ритейл із цифровою рекламою поза домом (Digital Out of Home). Щоб глибше зрозуміти специфіку нашого медіа, ознайомтеся з його перевагами.', 'w8'),
    CHART, why, KINETIC]))

# ══════════════ КЛІЄНТИ ══════════════
clients = SEC['08 CLIENTS'].replace('<div class="label mono">Success stories</div>\n  <h2 class="h2" data-split><span class="line">Що може бути кращим</span><span class="line">за <em>відгуки клієнтів?</em></span></h2>', '<div class="label mono">Відеовідгуки</div>')
THANKS = '''<section class="thanks">
  <img src="assets/brand/dooh-mark.svg" alt="" class="thanks__mark">
  <p class="thanks__t" data-scrub>Шановні клієнти та партнери, щиро вдячні за довіру і співпрацю! Це надихає нас розвиватись та ставати кращими!</p>
  <a class="btn btn--green" href="#contact" data-cursor="Написати">Стати клієнтом <i class="hi" data-i="arrowR"></i></a>
</section>'''
page('clients', 'clients', 'Клієнти — Retail DOOH', 'Success stories: відгуки Porsche Ukraine, ICTV, OTP Bank, Maserati, Globex, ТРЦ «Караван». Бренди та агенції, що нам довіряють.', '\n\n'.join([
    phero(3, 'Клієнти', ['Success', '<em>Stories</em>'], 'Що може бути кращим, ніж отримувати позитивні відгуки наших клієнтів? Шість історій від брендів, що обрали Retail DOOH.', 'c-audience'),
    clients, THANKS]))

# ══════════════ ЦІНИ ══════════════
nets = re.sub(r'<div class="networks__head">.*?</div>\n  <div class="networks__map"', '<div class="networks__map"', SEC['05 NETWORKS'], flags=re.S)
page('prices', 'prices', 'Ціни та географічне охоплення — Retail DOOH', 'Прайси, презентації та карти охоплення 11 медіамереж Retail DOOH по всій Україні.', '\n\n'.join([
    phero(4, 'Ціни', ['Ціни та', '<em>географія</em>'], 'Ми дотримуємося принципів чесної конкуренції та абсолютної прозорості в ціноутворенні. Вартість розміщення формується на детальному вивченні альтернатив та всього Out of Home.', 't-prices',
          '<a class="btn btn--green" href="#networks" data-cursor="Дивитись">Усі мережі <i class="hi" data-i="arrowR"></i></a>'),
    nets, SEC['05b COVERAGE']]))

# ══════════════ МЕДІА БІЛЯ ДОМУ ══════════════
hm = SEC['06 HOME MEDIA']
hm = re.sub(r'<div class="label mono">Інновації українського ритейлу</div>\s*<div class="home__intro">.*?</div>', '''<div class="home__intro">
    <h2 class="h2" data-split><span class="line">Інновації</span><span class="line"><em>українського ритейлу</em></span></h2>
    <p class="lead">Наша команда розробила аудіовізуальне медіа для посилення бренд-комунікації зі споживачами, максимально наближено до їхніх домівок. Велика відвідуваність і розташування в спальних районах — якісне доповнення до геотаргетингу в інтернеті.</p>
  </div>''', hm, count=1, flags=re.S)
hm = re.sub(r'<ul class="home__benefits">.*?</ul>', '''<ul class="home__benefits">
      <li><span class="mono">01</span><div><h4>Найближче медіа до полиць з вашими товарами</h4><p>Максимальне наближення до товару дозволяє вплинути на рішення купити тут і зараз, а також інформувати про акції та знижки.</p></div></li>
      <li><span class="mono">02</span><div><h4>Локалізація для бізнесу поруч</h4><p>Якщо ваш бізнес недалеко від наших маркетів — це ідеальна можливість залучити додаткових клієнтів.</p></div></li>
      <li><span class="mono">03</span><div><h4>Стабільна аудиторія цілий рік</h4><p>Постійний потік відвідувачів на регулярній основі: щодня, кілька разів на тиждень.</p></div></li>
      <li><span class="mono">04</span><div><h4>Всепогодність</h4><p>Формати не залежать від пори року й погоди, на відміну від вуличної Out of Home реклами.</p></div></li>
      <li><span class="mono">05</span><div><h4>Адекватні ціни та гнучкі умови</h4><p>Унікальні пакетні пропозиції з розміщенням від 1 до 12 місяців.</p></div></li>
      <li><span class="mono">06</span><div><h4>Велика частота медіапроявів</h4><p>Контент виходить кілька разів на годину — покупець неодноразово чує й бачить вашу рекламу.</p></div></li>
      <li><span class="mono">07</span><div><h4>Синергія аудіо та відео</h4><p>Одночасне використання аудіо й відео підвищує якість сприйняття та засвоєння інформації.</p></div></li>
    </ul>''', hm, flags=re.S)
hm = hm.replace('<div class="formula">', '<div class="formula__head"><div class="label mono">Як це працює</div><h3 class="h2" data-split><span class="line">Формула</span><span class="line"><em>«Медіа біля дому»</em></span></h3></div>\n  <div class="formula">', 1)
HM_MAP = '''<section class="cover" id="coverage">
  <div class="cover__head">
    <div class="label mono">Географія</div>
    <h2 class="h2" data-split><span class="line">Мапа</span><span class="line"><em>охоплення</em></span></h2>
  </div>
  <div class="cover__map" id="coverMap" data-mid="1lyPWzz3F35SP-J5yLG3jXE0pH1DR8e4"><div class="cover__load mono">Завантажуємо карту…</div></div>
  <div class="pdf">
    <p>Ми зібрали все головне в одній презентації — <b>заберіть PDF із собою!</b></p>
    <button type="button" class="btn btn--green" data-doc="1zB1ay22HUNcw66YHkxbczUhlz7DHY_9z" data-title="Медіа біля дому — Презентація" data-cursor="Відкрити"><i class="hi" data-i="dashboard"></i> Презентація PDF</button>
    <a class="link" id="coverOpen" href="#" target="_blank" rel="noopener">Мапа на весь екран ↗</a>
  </div>
</section>'''
page('homemedia', 'home-media', 'Медіа біля дому — Retail DOOH', 'Радіо + TV-дисплеї у форматі магазинів біля дому: найближче DOOH-медіа до вашого клієнта.', '\n\n'.join([
    phero(5, 'Медіа біля дому', ['Медіа', '<em>біля дому</em>'], 'Радіо + TV-дисплеї — найближче DOOH Media до вашого клієнта. Унікальний формат «магазинів біля дому», де поєднані продукти, господарські та автотовари, кулінарія та фастфуд на замовлення, зона посадки та центр видачі інтернет-замовлень.', 'c-message'),
    hm, HM_MAP]))

# ══════════════ pDOOH ══════════════
pd = SEC['07 pDOOH']
PARTNER = '''<section class="partner">
  <div class="partner__grid">
    <div>
      <div class="label mono">Партнер</div>
      <h2 class="h2" data-split><span class="line">Admixer</span><span class="line"><em>Advertising</em></span></h2>
    </div>
    <div class="partner__text">
      <p class="lead">Провідна компанія в галузі digital-маркетингу, медіапредставник глобальних паблішерів і платформ з доступом до локальних сайтів, додатків і технологій.</p>
      <p>За допомогою власних AdTech-продуктів Admixer об’єднує в єдиному середовищі рекламні агентства, рекламодавців, сайти, медіахолдинги, видавничі доми, DOOH-операторів та ОТТ-сервіси. Завдяки рішенням <a href="https://ii-softlab.com/" target="_blank" rel="noopener">SOFTLAB by Identity Invest</a> наші локації підключені до рекламних кабінетів Admixer — мультиплатформна кампанія запускається на локаціях кількома кліками зі свого кабінету.</p>
      <div class="partner__links"><a class="btn btn--ghost" href="http://www.ua.admixeradvertising.com/" target="_blank" rel="noopener" data-cursor="Admixer">Admixer <i class="hi" data-i="arrowUR"></i></a><a class="btn btn--ghost" href="https://ii-softlab.com/" target="_blank" rel="noopener" data-cursor="Softlab">SOFTLAB <i class="hi" data-i="arrowUR"></i></a></div>
    </div>
  </div>
</section>'''
page('pdooh', 'pdooh', 'pDOOH — програматик Retail DOOH', 'Програматик pDOOH: SOFTLAB × Admixer. Контент на екранах реагує на час, погоду, затори, температуру та соцмережі.', '\n\n'.join([
    phero(6, 'pDOOH', ['Програматик', '<em>pDOOH</em>'], 'Retail DOOH як агенція та SOFTLAB як розробник інтелектуальних систем керування контентом дбаємо, щоб креатив ваших кампаній був на високому технологічному рівні. Наш власний програмний продукт завантажує контент алгоритмічно, в реальному часі.', 't-pdooh'),
    pd, PARTNER]))

# ══════════════ БЛАГОДІЙНІСТЬ ══════════════
def cg(n, title, items):
    lis = ''.join(f'<li><b>{a}</b>{" — " + b if b else ""}</li>' for a, b in items)
    return f'<article class="cgroup"><span class="cgroup__n mono">{n}</span><h3>{title}</h3><ul>{lis}</ul></article>'
CHARITY = f'''<section class="charity2" id="charity">
  <div class="charity2__intro">
    <div class="label mono">Dobro.ua · ексклюзивний партнер</div>
    <h2 class="h2" data-split><span class="line">Добро</span><span class="line"><em>об’єднує</em></span></h2>
    <p class="lead">Разом із платформою Dobro.ua ми реалізовуємо соціальні ініціативи, що змінюють життя. Сучасні технології можуть бути інструментом добра — і наша медіамережа доносить ці історії до мільйонів українців.</p>
  </div>
  <div class="cgroups">
    {cg('01', 'Серця для життя', [('Кардіологічне обладнання', 'збір для порятунку дитячих сердець. Завдяки нашій мережі тисячі українців дізналися про ініціативу й долучилися.')])}
    {cg('02', 'Допомога важкохворим дітям', [('Збори на лікування', 'кампанії поширюють інформацію про дітей, які потребують невідкладної допомоги. Разом ми можемо більше!')])}
  </div>
  <div class="charity2__intro charity2__intro--def">
    <div class="label mono">З 24.02.2022 · сили оборони</div>
    <h2 class="h2" data-split><span class="line">Допомога</span><span class="line"><em>військовим</em></span></h2>
    <p class="lead">З початком повномасштабного вторгнення ми підтримуємо військові підрозділи в медійних завданнях. Співпрацюємо з ЗСУ, СБУ, ССО, Нацгвардією, Кіберполіцією, Об’єднаною штурмовою бригадою «Лють» та іншими структурами.</p>
  </div>
  <div class="cgroups cgroups--4">
    {cg('01', 'Рух підтримки військових', [('Голос волонтерів', 'наші екрани допомагають українським захисникам, зокрема батальйону «Лють» і закарпатським військовим.')])}
    {cg('02', 'Кібербезпека та інформаційна боротьба', [('Кампанія Brama', 'сюжети про роботу Кіберполіції України'), ('НБУ: як створити надійний пароль', 'кампанія про кібербезпеку'), ('Mriya_ciberpolice', 'боротьба кіберполіції з ворожими атаками')])}
    {cg('03', 'Підтримка спеціальних підрозділів', [('«Хартія»', 'медійна підтримка загону Нацгвардії: «Хартія Харків», «Калина», «Біт», «Мирний», «Корнет»'), ('ЦСО «А» СБУ, ССО ЗСУ, 73-й морський центр ССО', 'медійна підтримка та рекрутинг')])}
    {cg('04', 'Кампанії МВС', [('Зима на передовій', 'збори «ICE» (зимове спорядження), «Nighttime» (нічне обладнання), «Mines» (розмінування)'), ('10 років Нацгвардії України', 'сюжет про історію та досягнення НГУ'), ('Winner × БФ Сергія Притули', 'спільний проєкт на підтримку військових')])}
  </div>
</section>'''
page('charity', 'charity', 'Благодійність — Retail DOOH', 'Соціальна відповідальність Retail DOOH: Dobro.ua, підтримка ЗСУ, СБУ, ССО, Нацгвардії та Кіберполіції.', '\n\n'.join([
    phero(7, 'Благодійність', ['Технології,', 'що <em>допомагають</em>'], 'Наша компанія дотримується принципів соціальної відповідальності, регулярно долучаючись до ініціатив на підтримку ЗСУ та благодійних проєктів. Бізнес має бути рушієм позитивних змін.', 't-charity'),
    CHARITY, KINETIC]))

# ══════════════ БЛОГ ══════════════
POSTS = [
    ('21.09.2026', 'Не лише охоплення — як HEALTH POINT у прикасовій зоні аптек впливає на продажі', 'Дослідження', 'https://retaildooh.media/blog-ua/ne-lishe-ohoplennya-yak-health-point-u-prikasovij-zoni-aptek-vplivaye-na-prodazhi'),
    ('06.02.2026', 'Шопінг не за списком — як магазин стає місцем формування вибору: дані Tesco Media', 'Дослідження', 'https://retaildooh.media/blog-ua/-tesco-media'),
    ('12.12.2025', 'Світовий ринок ритейл медіа стрімко зростає завдяки цифровізації', 'rau.ua', 'https://retaildooh.media/blog-ua/interview-dmytro-smolanov'),
    ('10.03.2023', 'Реклама в ЕПІЦЕНТРІ: нові виклики — нові рішення', 'marketer.ua', 'https://marketer.ua/ua/reclama-in-the-epicenter-new-challenges-new-solutions/'),
    ('07.02.2023', 'Реклама на АЗК: ефективний контакт зі споживачем', 'marketer.ua', 'https://marketer.ua/ua/reclama-at-gas-stations-effective-contact-with-the-consumer/'),
    ('23.03.2021', 'У візових центрах в Україні з’явиться інтерактивна реклама', 'delo.ua', 'https://delo.ua/business/v-vizovyh-centrah-rabotajuschih-v-ukraine-pojavi-379855/'),
    ('19.02.2020', 'Чи є альтернатива великим бюджетам у зовнішній рекламі? Дослідження ТЦ «Епіцентр К». Частина 2', 'sostav.ua', 'https://retaildooh.media/blog-ua/chi-ye-alternativa-velicheznim-byudzhetam-u-zovnishnij-reklami-doslidzhennya-zagalnonacionalnoyi-rozdribnoyi-torgivli-ta-digital-indoor-torgovij-centr-epicentr-k-chastina-2'),
    ('12.02.2020', 'Чи є альтернатива великим бюджетам у зовнішній рекламі? Дослідження ТЦ «Епіцентр К». Частина 1', 'sostav.ua', 'https://retaildooh.media/blog-ua/chi-ye-alternativa-velicheznim-byudzhetam-u-zovnishnij-reklami-doslidzhennya-zagalnonacionalnoyi-rozdribnoyi-torgivli-ta-digital-indoor-torgovij-centr-epicentr-k-chastina-1'),
    ('02.2019', 'Помітність рекламних носіїв в ТЦ Епіцентр', 'Touchpoll', 'https://drive.google.com/file/d/16GUbxxoMyK0NuvZ1CSQAcr82iBybQQyI/view?usp=sharing'),
    ('01.2019', 'Автоімпортерам на замітку. Чи є альтернатива величезним медіабюджетам у зовнішній рекламі?', 'autoconsulting.ua', 'http://www.autoconsulting.com.ua/article.php?sid=45547'),
    ('09.2019', 'Медіа поза домом та таргетинг. Маркетологи не бачать, агентства не говорять, а ТОПи не виникають', 'sostav.ua', 'https://retaildooh.media/blog-ua/media-poza-domom-ta-targeting'),
    ('11.2018', 'Медіа без негативу та AdBlock, або продати за 7 секунд', 'MMR', 'https://mmr.ua/show/media_bez_negativa_i_adblock_ili_prodaty_za_7_sekund'),
    ('09.2018', 'Сприйняття рекламних відеоекранів WOG TV відвідувачами АЗК WOG', 'Touchpoll', 'https://drive.google.com/file/d/1fDVHT3djvW0VCbWJ_WrVBn1l0BEXpLmG/view'),
    ('05.2018', 'Генетичний код міста', 'sostav.ua', 'https://retaildooh.media/blog-ua/genetichnij-kod-mista'),
    ('PwC', 'Digital out-of-home (DOOH) advertising is a key component for industry growth, while traditional OOH remains steady', 'pwc.com', 'https://www.pwc.com/gx/en/industries/tmt/media/outlook/segment-findings.html'),
    ('10.2017', 'Автоімпортери. «Ноу-хау» українського медіапланування', 'autoconsulting.ua', 'http://www.autoconsulting.ua/article.php?sid=39803'),
]
def plist(ps):
    return ''.join(f'<li><a href="{u}" target="_blank" rel="noopener" data-cursor="Читати"><span class="mono">{d}</span><span class="posts__t">{t}</span><span class="mono posts__s">{s}</span></a></li>' for d, t, s, u in ps)
FEAT = ''.join(f'''<a class="fpost" href="{u}" target="_blank" rel="noopener" data-cursor="Читати"><span class="fpost__ill"><img src="assets/ill/{ill}.webp" alt="" loading="lazy"></span><span class="mono">{d} · {s}</span><b>{t}</b></a>''' for (d, t, s, u), ill in zip(POSTS[:3], ['t-blog', 'w1', 'w2']))
BLOG = f'''<section class="blog" id="blog">
  <div class="blog__film">
    <div class="blog__filmtext"><div class="label mono">Відео</div><h2 class="h3">Дослідження eye-tracking</h2><p>Камери фіксують погляд відвідувачів ТЦ «Епіцентр К» та АЗК WOG і OKKO: куди дивиться покупець і скільки триває контакт з екраном. Поведінковий аналіз Touchpoll (Research&amp;Branding).</p></div>
    <div class="vfilm vfilm--live"><div class="vfilm__yt" data-yt="zM3MxViGCC4" style="background-image:url(assets/video/eye.webp)"></div><span class="vfilm__shade"></span><span class="vfilm__cap"><span class="mono"><span class="rec"></span> Eye-tracking · запис дослідження</span><b>ТЦ «Епіцентр К» та АЗК WOG і OKKO</b></span></div>
  </div>
  <div class="fposts">{FEAT}</div>
  <div class="blog__head"><div class="label mono">Архів публікацій</div></div>
  <ul class="posts">{plist(POSTS[3:])}</ul>
</section>'''
page('blog', 'blog', 'Блог — Retail DOOH', 'Дослідження eye-tracking і Touchpoll, інтерв’ю та колонки про Retail DOOH, ритейл-медіа та Out of Home.', '\n\n'.join([
    phero(8, 'Блог', ['Блог та', '<em>дослідження</em>'], 'Дослідження поведінки покупців, eye-tracking, інтерв’ю та колонки CEO Identity Invest про ритейл-медіа й Out of Home.', 't-blog'),
    BLOG]))
