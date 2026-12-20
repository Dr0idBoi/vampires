import {
  readFileSync as read,
  writeFileSync as write,
  mkdirSync,
  existsSync,
  cpSync,
} from "node:fs";
import { references, films, credits } from "./content/credits.mjs";
import { stories, trailers } from "./content/stories.mjs";
const base = (process.env.BASE_PATH || "/").replace(/\/?$/, "/");
if (!/^\/(?:[\w.-]+\/)*$/.test(base))
  throw Error("BASE_PATH должен начинаться с /");
const media = base + "media/",
  sources = base + "sources/";
const load = (name) => read("content/" + name + ".txt", "utf8").trim();
const typeset = (t) =>
  t
    .replace(
      /(^|\s)(в|на|под|за|не|о|и|а|от|к|по|с|из|у|до|но|для|во|об|со|же|что|как|всё|это|без|или|\d{4}) (?=\S)/gi,
      "$1$2 ",
    )
    .replaceAll(" —", " —");
cpSync("public", "dist", { recursive: true });
mkdirSync("dist/fonts", { recursive: true });
let fonts = "";
for (const [family, weight] of [
  ["oswald", 700],
  ["pt-serif", 400],
  ["golos-text", 400],
  ["golos-text", 600],
]) {
  const root = "node_modules/@fontsource/" + family;
  cpSync(root + "/LICENSE", "dist/fonts/" + family + ".txt");
  for (const subset of ["cyrillic", "latin"]) {
    const file = family + "-" + subset + "-" + weight + "-normal.woff2";
    cpSync(root + "/files/" + file, "dist/fonts/" + file);
    fonts += `@font-face{font-family:${family};font-weight:${weight};font-display:swap;src:url(fonts/${file});unicode-range:${subset === "latin" ? "U+0000-024F,U+2000-206F,U+20AC,U+2116" : "U+0400-052F"}}\n`;
  }
}
write("dist/fonts.css", fonts);
const arrow =
  '<svg class="arrow" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 28 28 4M5 4H28V27"/></svg>';
const sizes = JSON.parse(read("content/sizes.json", "utf8"));
const image = (k, alt = "", fast = false) =>
  `<img width="${sizes[k][0]}" height="${sizes[k][1]}" class="${k}" src="${media + k}.webp" ${existsSync("public/media/" + k + "-sm.webp") ? `srcset="${media + k}-sm.webp ${sizes[k + "-sm"][0]}w, ${media + k}.webp ${sizes[k][0]}w" sizes="${stories.some((s) => s.thumb === k) && fast ? "220px" : "(max-width:680px) 100vw, 75vw"}"` : ""} alt="${alt}" ${fast ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
const links = stories
  .map((s) => `<a href="${base + s.slug}/">${s.name}${arrow}</a>`)
  .join("");
const shortTitle = "Монстр на экране";
const subtitle = "как поп-культура показывает наши страхи";
const project = shortTitle + ": " + subtitle;
const intro = typeset(load("intro"));
const number = (i) => String(i + 1).padStart(2, "0");
function page(slug, title, desc, body) {
  const home = !slug;
  const dir = "dist/" + slug;
  mkdirSync(dir, { recursive: true });
  write(
    dir + "/index.html",
    `<!doctype html><html lang="ru"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}${home ? "" : " — " + project}</title><meta name="description" content="${desc}">
<link rel="icon" href="${base}eye.svg"><link rel="preload" as="font" href="${base}fonts/oswald-cyrillic-700-normal.woff2" crossorigin>
<link rel="stylesheet" href="${base}fonts.css"><link rel="stylesheet" href="${base}style.css"><script defer src="${base}main.js"></script></head>
<body class="${slug || "home"}"><header><a class="brand" href="${base}" aria-label="${shortTitle}, главная"><img src="${base}eye.svg" width="56" height="38" alt=""><span>${home ? "Мультимедийный<br>спецпроект" : shortTitle}</span></a>
<nav>${home ? '<button data-open="about">О проекте</button>' : '<button data-open="menu"><i></i>Главы</button>'}<a href="${sources}">Источники${arrow}</a></nav></header>
<main>${body}</main>
<dialog id="about" aria-label="О проекте"><button class="close" aria-label="Закрыть">×</button><h2>О проекте</h2><p>«${project}» — мультимедийный журналистский проект о монстрах массовой культуры. На примере вампиров, Годзиллы и зомби мы исследуем, как исторические события и общественные тревоги меняли образы чудовищ в фольклоре, литературе и кино.</p><p>В каждой главе авторский текст сопровождают архивные фотографии, иллюстрации и фрагменты фильмов.</p><nav>${links}</nav></dialog>
<dialog id="zoom"><button class="close" aria-label="Закрыть">×</button></dialog>
<dialog id="menu" aria-label="Главы"><button class="close" aria-label="Закрыть">×</button><nav>${links}<a href="${base}">На главную</a></nav></dialog>
</body></html>`,
  );
}
const legends = [
  [
    "bigfoot",
    "Бигфут",
    "Орегон",
    "В лесах Орегона у бигфута есть одна примета, которую замечают даже те, кто его не видел. Это огромные следы. Как отпечаток ноги стал убедительнее портрета?",
    "https://www.oregonencyclopedia.org/articles/bigfoot_sasquatch_legend/",
    "Энциклопедия Орегона",
  ],
  [
    "mummy",
    "Мумия",
    "Египет",
    "В «Мумии» 1932 года Борис Карлофф сыграл древнеегипетского жреца Имхотепа. Почему в кино открытие гробницы так часто оборачивается расплатой за любопытство?",
    "https://www.universalpicturesathome.com/movies/the-mummy-1932",
    "Universal Pictures",
  ],
  [
    "kong",
    "Кинг-Конг",
    "Нью-Йорк",
    "В финале фильма 1933 года Кинг-Конг взбирается на Эмпайр-стейт-билдинг. Почему в этот момент мы начинаем переживать за чудовище, которое ещё недавно наводило ужас на весь город?",
    "https://www.esbnyc.com/about/history",
    "История Эмпайр-стейт-билдинг",
  ],
];
const atlas = `<section id="atlas" aria-labelledby="map-title">
<h2 id="map-title">Карта монстров</h2>
<p>Красные силуэты открывают главы, серые — анонсы.</p>
<div class="land">
<svg viewBox="0 0 360 150" aria-hidden="true"><g stroke="currentColor" stroke-width=".6"><path class="desktop-lines" d="M108 66L80 95 M186 39L141 18 M205 39L226 15 M320 49L327 12 M58 41L36 12 M211 58L223 108 M106 44L141 95"/><path class="mobile-lines" d="M108 66L61 126 M186 39L130 0 M205 39L230 0 M320 49L328 0 M58 41L36 0 M211 58L274 137 M106 44L173 137"/></g><g fill="#c22b1e"><circle cx="108" cy="66" r="2"/><circle cx="186" cy="39" r="2"/><circle cx="205" cy="39" r="2"/><circle cx="320" cy="49" r="2"/><circle cx="58" cy="41" r="2"/><circle cx="211" cy="58" r="2"/><circle cx="106" cy="44" r="2"/></g></svg>
<a class="pin vamp" href="${base}vampires/"><i></i>Вампиры<small>Трансильвания</small></a>
<a class="pin god" href="${base}godzilla/"><i></i>Годзилла<small>Токио</small></a>
<a class="pin dead" href="${base}zombies/"><i></i>Зомби<small>Гаити</small></a>
<button class="pin frank" data-open="future"><i></i>Франкенштейн<small>Женева</small></button>
${legends.map(([id, name, region]) => `<button class="pin ${id}" data-open="${id}"><i></i>${name}<small>${region}</small></button>`).join("")}</div>
${legends.map(([id, name, , text, url, source]) => `<dialog id="${id}" aria-label="${name}"><button class="close" aria-label="Закрыть">×</button><h2>${name}</h2><p>Глава в разработке</p><p>${text}</p><a href="${url}">${source} ↗</a></dialog>`).join("")}
<dialog id="future" aria-label="Франкенштейн"><button class="close" aria-label="Закрыть">×</button><h2>Франкенштейн</h2><p>Глава в разработке</p><p>Летом 1816 года на берегу Женевского озера Мэри Шелли придумала историю учёного, который сумел оживить своё создание.</p><a href="https://www.unige.ch/formcont/promotions/geneve-interrogations/frankenstein-genevois">Женевский университет ↗</a></dialog>
</section>`;
const desc =
  "Как человечество создавало чудовищ и почему они менялись вместе с нами";
page(
  "",
  project,
  desc,
  `<div class="jacket"><div class="bill"><div class="portrait">${image("cover", "Иллюстрация. Вампир на фоне красной луны", true)}</div><div class="headline"><h1>Монстр <br>на экране: <span>${typeset(subtitle)}</span></h1><p class="lead">${intro}</p><a class="to-map" href="#atlas">Карта монстров ↓</a></div></div>
</div>
${atlas}
<nav class="contents" aria-label="Выберите главу">${stories.map((s, i) => `<a href="${base + s.slug}/">${image(s.thumb, "", true)}<small>${number(i)}</small><b>${s.name}</b>${arrow}</a>`).join("")}</nav>`,
);
function scene(line) {
  const [spec, caption] = line.split("|");
  const [type, ...keys] = spec.split(" ");
  const k = keys[0];
  if (type === "title") return "<h2>" + typeset(keys.join(" ")) + "</h2>";
  if (type === "online") {
    const [id, name, credit] = trailers[k];
    return `<figure class="online" data-id="${id}"><a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener"><img width="480" height="360" src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy"><span>Официальный трейлер<br><strong>${name}</strong><br>${credit} · YouTube</span>${arrow}</a></figure>`;
  }
  const visual =
    type === "film"
      ? `<video muted controls playsinline preload="none" poster="${media + k}.webp" aria-label="${caption}" src="${media + k}.mp4"></video>`
      : keys
          .map((key) => image(key, credits[key]?.split("|")[0] || caption))
          .join("");
  return `<figure class="${type}"><div>${visual}</div><figcaption>${type === "film" ? "Фрагмент без звука. " : ""}${typeset(caption)} <a href="${sources}#${k}" aria-label="Источник иллюстрации">${arrow}</a></figcaption></figure>`;
}
for (const [i, s] of stories.entries()) {
  const next = stories[(i + 1) % stories.length];
  const body = load(s.slug)
    .split(/\r?\n\s*\n/)
    .map((text, j) => {
      const ref = s.refs[j];
      return (
        "<p>" +
        typeset(text) +
        (ref === undefined
          ? ""
          : `<sup><a href="${sources}#r${ref}" aria-label="Источник ${ref + 1}">[${ref + 1}]</a></sup>`) +
        "</p>" +
        (s.scenes[j] || []).map(scene).join("")
      );
    })
    .join("");
  page(
    s.slug,
    s.name,
    s.description,
    `<article><div class="opening">${image(s.image, credits[{ face: "z" }[s.image] || s.image].split(" · ")[0], true)}<div><small>Глава ${number(i)}</small><h1>${s.name}</h1><p>${typeset(s.description)}</p></div></div><div class="story">${body}</div></article>
 <footer><a href="${sources}#${s.slug}">Источники и фильмография ${arrow}</a><a class="next" href="${base + next.slug}/">${image(next.thumb)}<span>Следующая глава<b>${next.name} ${arrow}</b></span></a></footer>`,
  );
}

const urls = JSON.parse(read("content/reading.json", "utf8"));
const origins = JSON.parse(read("content/links.json", "utf8"));
function credit(key) {
  const [title, license] = credits[key].split("|");
  const rights = license
    ? `<a href="https://creativecommons.org/licenses/${license}/">CC ${license.replace("/", " ").toUpperCase()}</a>`
    : "Общественное достояние в США";
  return `<li id="${key}"><a href="${origins[key]}">${title} ${arrow}</a><small>${rights}</small></li>`;
}
const bibliography = stories
  .map((s, i) => {
    const refs = [...new Set(Object.values(s.refs))].sort((a, b) => a - b);
    const keys = [
      ...new Set(
        [
          s.image,
          s.thumb,
          ...Object.values(s.scenes)
            .flat()
            .flatMap((line) => {
              const [type, ...keys] = line.split("|")[0].split(" ");
              return ["title", "online"].includes(type) ? [] : keys;
            }),
        ].map((k) => ({ face: "z", look: "d", roar: "g" })[k] || k),
      ),
    ];

    return `<section id="${s.slug}"><h2><a href="${base + s.slug}/">${s.name} ${arrow}</a></h2>
 <h3>Тексты и исследования</h3><ul>${refs.map((j) => `<li id="r${j}"><a href="${urls[j]}">[${j + 1}]  ${references[j]} ${arrow}</a></li>`).join("")}</ul>
 <h3>Фильмография</h3><ul>${films[i].map((t) => "<li>" + t + "</li>").join("")}</ul>
 <h3>Изображения и фрагменты</h3><ul>${keys.map(credit).join("")}</ul>
 </section>`;
  })
  .join("");
page(
  "sources",
  "Источники",
  "Библиография, фильмография, авторство и права на материалы спецпроекта «Монстр на экране: как поп-культура показывает наши страхи».",
  `<div class="index"><h1>Источники</h1>
<p>В основе проекта лежат авторские тексты «Вампиры» и «Годзилла», предоставленные для этой публикации. Вступление взято из первого материала. Редактура, глава «Зомби» и подбор иллюстраций выполнены с помощью ИИ. Портрет вампира и шесть силуэтов на карте созданы с помощью OpenAI ImageGen в 2026 году. Силуэты трёх опубликованных глав основаны на кадрах с Орлоком, Годзиллой и мертвецами Ромеро. Значок Кинг-Конга — <a href="https://github.com/hfg-gmuend/openmoji/blob/master/color/svg/1F98D.svg">Gorilla, OpenMoji</a>, показан как силуэт по лицензии <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. Контуры суши взяты из открытого набора <a href="https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/">Natural Earth</a>.</p>
<nav>${stories.map((s) => `<a href="#${s.slug}">${s.name}</a>`).join("")}</nav>
<p>Ссылки на Wikimedia Commons ведут к описаниям оригиналов и сведениям о правах. Статус общественного достояния указан по данным архива для США и может отличаться в других странах. Изображения уменьшены, переведены в WebP и местами кадрированы. Для материалов Creative Commons сохранены исходные лицензии. Видео смонтированы без звука.</p>
${bibliography}<h3>Официальные трейлеры на YouTube</h3><ul>${Object.values(
    trailers,
  )
    .map(
      ([id, name, credit]) =>
        `<li><a href="https://www.youtube.com/watch?v=${id}">${name} · ${credit} ${arrow}</a></li>`,
    )
    .join("")}</ul>
<p>Трейлеры и их превью предоставляются через YouTube. Права остаются у правообладателей. Для воспроизведения требуется интернет.</p><a href="${base}">Вернуться на главную ${arrow}</a></div>`,
);
