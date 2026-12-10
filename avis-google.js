/*!
 * Widget « Avis Google » — intégrable sur n'importe quel site.
 *
 * Mode recommandé — fichiers mis à jour chaque jour par Make dans GitHub (0 opération par visiteur) :
 *   <div class="avis-google"
 *        data-src="https://strategies-altera.github.io/avis-google/avis/NUMERO_FICHE.json"
 *        data-title="Ce que nos clients disent de nous"></div>
 *   <script src="https://strategies-altera.github.io/avis-google/avis-google.js" defer></script>
 *
 * Mode fichier (sans clé Google) : les avis viennent d'un fichier JSON.
 *   <div class="avis-google" data-src="avis.json"></div>
 *   Format : { "rating": 5, "count": 19, "placeId": "ChIJ… (optionnel)", "url": "lien de la fiche",
 *              "reviews": [ { "author": "…", "rating": 5, "when": "il y a 1 mois", "text": "…", "photo": "https://… (optionnel)" } ] }
 *
 * Mode automatique (API Google Places) :
 *   <div class="avis-google"
 *        data-place-id="ChIJxxxxxxxxxxxx"        (Place ID de la fiche Google)
 *        data-api-key="AIzaxxxxxxxxxxxx"         (clé Google Maps, restreinte au domaine du client)
 *        data-lang="fr"                           (optionnel, défaut : fr)
 *        data-title="Ce que nos clients disent de nous"  (optionnel)
 *        data-min-rating="4"                      (optionnel, masque les avis sous cette note)
 *        data-accent="#0866ff"                    (optionnel, couleur du bouton)
 *        data-cache-hours="12"                    (optionnel, cache navigateur, défaut 12 h)
 *        data-demo="true">                        (optionnel, données fictives pour tester)
 *   </div>
 *   <script src="https://VOTRE-DOMAINE/avis-google.js" defer></script>
 */
(function () {
  "use strict";

  var TXT = {
    fr: { reviews: "Avis", rate: "Évaluez-nous sur Google", more: "Lire la suite", less: "Réduire", prev: "Précédent", next: "Suivant", error: "Les avis ne peuvent pas être chargés pour le moment." },
    en: { reviews: "Reviews", rate: "Review us on Google", more: "Read more", less: "Show less", prev: "Previous", next: "Next", error: "Reviews could not be loaded right now." }
  };

  var DEMO = {
    rating: 5, count: 19, url: "https://maps.google.com", placeId: "",
    reviews: [
      { author: "Institut FPP", rating: 5, when: "il y a 1 mois", text: "Cela fait plusieurs années que je fais affaire avec l'agence et je suis extrêmement satisfait des résultats obtenus. Une équipe à l'écoute, rigoureuse et créative. Je recommande sans hésiter!" },
      { author: "Tommy Alfred", rating: 5, when: "il y a 7 mois", text: "Très professionnel, excellent service et travail de qualité. Je recommande fortement!" },
      { author: "Anto Duss", rating: 5, when: "il y a 7 mois", text: "Service exceptionnel du début à la fin! L'équipe est professionnelle, à l'écoute et livre des résultats concrets. Merci pour tout." },
      { author: "Mathieu Parizeau", rating: 5, when: "il y a 7 mois", text: "Très bon service! Je recommande" },
      { author: "Julie Tremblay", rating: 5, when: "il y a 8 mois", text: "Accompagnement impeccable pour notre nouveau site web. Les délais ont été respectés et le résultat dépasse nos attentes." }
    ]
  };

  var CSS = '\
:host{all:initial;display:block;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:#202124;--accent:#0866ff}\
*{box-sizing:border-box}\
.title{font-size:clamp(24px,3.4vw,38px);font-weight:800;text-align:center;letter-spacing:-.02em;margin:0 0 28px}\
.head{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;background:#f1f2f4;border-radius:12px;padding:20px 24px;margin-bottom:20px}\
.brand{display:flex;align-items:center;gap:6px;font-size:18px;font-weight:600}\
.brand svg{height:22px;width:auto}\
.score{display:flex;align-items:center;gap:8px;margin-top:6px}\
.score b{font-size:20px}\
.score small{color:#70757a;font-size:12px}\
.btn{background:var(--accent);color:#fff;text-decoration:none;font-weight:600;font-size:14px;padding:11px 22px;border-radius:999px;white-space:nowrap;transition:filter .15s}\
.btn:hover{filter:brightness(1.1)}\
.wrap{position:relative}\
.track{display:flex;gap:20px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-behavior:smooth;scrollbar-width:none;padding:2px}\
.track::-webkit-scrollbar{display:none}\
.card{flex:0 0 calc((100% - 60px)/4);scroll-snap-align:start;background:#f1f2f4;border-radius:12px;padding:22px 24px;min-width:0}\
@media(max-width:1000px){.card{flex-basis:calc((100% - 20px)/2)}}\
@media(max-width:600px){.card{flex-basis:88%}.head{padding:16px}}\
.who{display:flex;align-items:center;gap:10px;margin-bottom:14px}\
.av{position:relative;width:40px;height:40px;flex:none}\
.av img,.av span{width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;object-fit:cover;color:#fff;font-size:18px}\
.av i{position:absolute;right:-4px;bottom:-4px;width:18px;height:18px;background:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center}\
.av i svg{width:12px;height:12px}\
.name{font-weight:600;font-size:15px;display:flex;align-items:center;gap:5px;color:inherit;text-decoration:none;overflow:hidden}\
.name em{font-style:normal;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\
.name svg{flex:none;width:14px;height:14px}\
.when{font-size:12px;color:#70757a;margin-top:2px}\
.stars{display:flex;gap:1px}\
.stars svg{width:18px;height:18px}\
.text{font-size:16px;line-height:1.5;margin:8px 0 0;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;white-space:pre-line}\
.card.open .text{-webkit-line-clamp:unset;display:block}\
.more{background:none;border:0;padding:0;margin-top:4px;color:#1a73e8;font:inherit;font-size:16px;cursor:pointer}\
.more:hover{text-decoration:underline}\
.nav{position:absolute;top:50%;transform:translateY(-50%);width:36px;height:36px;border-radius:50%;border:0;background:rgba(95,99,104,.85);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,.25)}\
.nav[hidden]{display:none}\
.nav svg{width:18px;height:18px}\
.prev{left:-14px}.next{right:-14px}\
.dots{display:flex;justify-content:center;gap:6px;margin-top:16px}\
.dots button{width:6px;height:6px;border-radius:50%;border:0;padding:0;background:#c4c7cc;cursor:pointer}\
.dots button.on{background:#202124;width:7px;height:7px}\
.err{color:#70757a;text-align:center;padding:20px}';

  var G_LOGO = '<svg viewBox="0 0 74 24" aria-label="Google"><path fill="#4285F4" d="M9.24 8.19v2.46h5.88c-.18 1.38-.64 2.39-1.34 3.1-.86.86-2.2 1.8-4.54 1.8-3.62 0-6.45-2.92-6.45-6.54s2.83-6.54 6.45-6.54c1.95 0 3.38.77 4.43 1.76L15.4 2.5C13.94 1.08 11.98 0 9.24 0 4.28 0 .11 4.04.11 9s4.17 9 9.13 9c2.68 0 4.7-.88 6.28-2.52 1.62-1.62 2.13-3.91 2.13-5.75 0-.57-.04-1.1-.13-1.54H9.24z"/><path fill="#EA4335" d="M25 6.19c-3.21 0-5.83 2.44-5.83 5.81 0 3.34 2.62 5.81 5.83 5.81s5.83-2.46 5.83-5.81c0-3.37-2.62-5.81-5.83-5.81zm0 9.33c-1.76 0-3.28-1.45-3.28-3.52 0-2.09 1.52-3.52 3.28-3.52s3.28 1.43 3.28 3.52c0 2.07-1.52 3.52-3.28 3.52z"/><path fill="#4285F4" d="M53.58 7.49h-.09c-.57-.68-1.67-1.3-3.06-1.3C47.53 6.19 45 8.72 45 12c0 3.26 2.53 5.81 5.43 5.81 1.39 0 2.49-.62 3.06-1.32h.09v.81c0 2.22-1.19 3.41-3.1 3.41-1.56 0-2.53-1.12-2.93-2.07l-2.22.92c.64 1.54 2.33 3.43 5.15 3.43 2.99 0 5.52-1.76 5.52-6.05V6.49h-2.42v1zm-2.93 8.03c-1.76 0-3.1-1.5-3.1-3.52 0-2.05 1.34-3.52 3.1-3.52 1.74 0 3.1 1.5 3.1 3.54.01 2.03-1.36 3.5-3.1 3.5z"/><path fill="#FBBC05" d="M38 6.19c-3.21 0-5.83 2.44-5.83 5.81 0 3.34 2.62 5.81 5.83 5.81s5.83-2.46 5.83-5.81c0-3.37-2.62-5.81-5.83-5.81zm0 9.33c-1.76 0-3.28-1.45-3.28-3.52 0-2.09 1.52-3.52 3.28-3.52s3.28 1.43 3.28 3.52c0 2.07-1.52 3.52-3.28 3.52z"/><path fill="#34A853" d="M58 .24h2.51v17.57H58z"/><path fill="#EA4335" d="M68.26 15.52c-1.3 0-2.22-.59-2.82-1.76l7.77-3.21-.26-.66c-.48-1.3-1.96-3.7-4.97-3.7-2.99 0-5.48 2.35-5.48 5.81 0 3.26 2.46 5.81 5.76 5.81 2.66 0 4.2-1.63 4.84-2.57l-1.98-1.32c-.66.96-1.56 1.6-2.86 1.6zm-.18-7.15c1.03 0 1.91.53 2.2 1.28l-5.25 2.17c0-2.44 1.73-3.45 3.05-3.45z"/></svg>';
  var G_ICON = '<svg viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
  var CHECK = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#1a73e8"/><path d="M7 12.5l3.2 3.2L17 9" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ARROW_L = '<svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ARROW_R = '<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var AV_COLORS = ["#1e6b3a", "#8d6e63", "#f4511e", "#5e35b1", "#00897b", "#c0ca33", "#3949ab", "#d81b60"];

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function safeUrl(u) { return /^https:\/\//i.test(u || "") ? u : ""; }

  function stars(n) {
    var out = "";
    for (var i = 1; i <= 5; i++) {
      var fill = n >= i ? 1 : n > i - 1 ? n - (i - 1) : 0;
      var id = "s" + Math.random().toString(36).slice(2, 8);
      out += '<svg viewBox="0 0 24 24"><defs><linearGradient id="' + id + '"><stop offset="' + fill * 100 + '%" stop-color="#fbbc04"/><stop offset="' + fill * 100 + '%" stop-color="#dadce0"/></linearGradient></defs><path fill="url(#' + id + ')" d="M12 2.5l2.94 6.1 6.56.8-4.85 4.6 1.24 6.6L12 17.4l-5.89 3.2 1.24-6.6L2.5 9.4l6.56-.8z"/></svg>';
    }
    return '<span class="stars">' + out + "</span>";
  }

  // ---- Chargement Google Maps JS + Places ----
  var mapsPromise;
  function loadMaps(key, lang) {
    if (window.google && google.maps && google.maps.importLibrary) return Promise.resolve();
    if (mapsPromise) return mapsPromise;
    mapsPromise = new Promise(function (resolve, reject) {
      var cb = "__avisGoogleReady";
      window[cb] = function () { resolve(); };
      var s = document.createElement("script");
      s.src = "https://maps.googleapis.com/maps/api/js?key=" + encodeURIComponent(key) +
        "&v=weekly&loading=async&language=" + encodeURIComponent(lang) + "&callback=" + cb;
      s.async = true;
      s.onerror = reject;
      document.head.appendChild(s);
    });
    return mapsPromise;
  }

  function fetchPlace(placeId, key, lang, cacheHours) {
    var cacheKey = "avisGoogle:" + placeId + ":" + lang;
    try {
      var hit = JSON.parse(localStorage.getItem(cacheKey) || "null");
      if (hit && Date.now() - hit.t < cacheHours * 3600e3) return Promise.resolve(hit.d);
    } catch (e) {}

    return loadMaps(key, lang)
      .then(function () { return google.maps.importLibrary("places"); })
      .then(function (lib) {
        var place = new lib.Place({ id: placeId, requestedLanguage: lang });
        return place.fetchFields({ fields: ["rating", "userRatingCount", "reviews", "googleMapsURI"] })
          .then(function () { return place; });
      })
      .then(function (p) {
        var data = {
          rating: p.rating, count: p.userRatingCount, url: p.googleMapsURI, placeId: placeId,
          reviews: (p.reviews || []).map(function (r) {
            var a = r.authorAttribution || {};
            return { author: a.displayName, photo: a.photoURI, authorUrl: a.uri, rating: r.rating, text: r.text, when: r.relativePublishTimeDescription };
          })
        };
        try { localStorage.setItem(cacheKey, JSON.stringify({ t: Date.now(), d: data })); } catch (e) {}
        return data;
      });
  }

  // ---- Source JSON (fichier ou scénario Make) ----
  function fetchSrc(src, opt) {
    var cacheKey = "avisGoogle:src:" + src;
    try {
      var hit = JSON.parse(localStorage.getItem(cacheKey) || "null");
      if (hit && Date.now() - hit.t < opt.cacheHours * 3600e3) return Promise.resolve(hit.d);
    } catch (e) {}
    return fetch(src).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    }).then(function (j) {
      try { localStorage.setItem(cacheKey, JSON.stringify({ t: Date.now(), d: j })); } catch (e) {}
      return j;
    });
  }

  var STARS = { ONE: 1, TWO: 2, THREE: 3, FOUR: 4, FIVE: 5 };
  function relTime(iso, lang) {
    var s = (Date.now() - new Date(iso).getTime()) / 1000;
    if (!isFinite(s)) return "";
    var units = [["year", 31536000], ["month", 2592000], ["week", 604800], ["day", 86400], ["hour", 3600], ["minute", 60]];
    try {
      var f = new Intl.RelativeTimeFormat(lang, { numeric: "auto" });
      for (var i = 0; i < units.length; i++) if (s >= units[i][1]) return f.format(-Math.floor(s / units[i][1]), units[i][0]);
      return f.format(0, "minute");
    } catch (e) { return ""; }
  }
  // Retire la traduction automatique ajoutée par Google : garde le texte original.
  function cleanComment(c) {
    c = c || "";
    var orig = c.indexOf("(Original)\n");
    if (orig !== -1) return c.slice(orig + 11).trim();
    return c.split(/\n\n\((Translated by Google|Traduit par Google)\)/)[0].trim();
  }
  // Accepte notre format simple OU la réponse brute de l'API Google Business Profile.
  function normalize(j, lang) {
    j = j || {};
    var gbp = j.reviews && j.reviews[0] && j.reviews[0].starRating !== undefined;
    if (!gbp && (j.averageRating !== undefined || j.totalReviewCount !== undefined) && !j.reviews) gbp = true;
    if (!gbp) { j.reviews = j.reviews || []; return j; }
    return {
      rating: parseFloat(j.averageRating) || 0,
      count: parseInt(j.totalReviewCount, 10) || 0,
      url: j.newReviewUri || j.mapsUri || "",
      reviews: (j.reviews || []).map(function (r) {
        var who = r.reviewer || {};
        return {
          author: who.isAnonymous ? (lang === "fr" ? "Utilisateur Google" : "Google user") : who.displayName,
          photo: who.profilePhotoUrl, rating: STARS[r.starRating] || 0,
          text: cleanComment(r.comment), when: relTime(r.createTime, lang)
        };
      })
    };
  }

  // ---- Rendu ----
  function render(root, data, opt) {
    var t = TXT[opt.lang] || TXT.fr;
    var reviews = data.reviews.filter(function (r) {
      return (r.rating || 0) >= opt.minRating && (opt.showEmpty || String(r.text || "").trim());
    });
    var writeUrl = data.placeId
      ? "https://search.google.com/local/writereview?placeid=" + encodeURIComponent(data.placeId)
      : safeUrl(data.url) || "#";

    var cards = reviews.map(function (r, i) {
      var initial = esc((r.author || "?").trim().charAt(0).toUpperCase());
      var avatar = safeUrl(r.photo)
        ? '<img src="' + esc(r.photo) + '" alt="" loading="lazy" referrerpolicy="no-referrer">'
        : '<span style="background:' + AV_COLORS[i % AV_COLORS.length] + '">' + initial + "</span>";
      var nameTag = safeUrl(r.authorUrl) ? "a" : "div";
      var nameAttr = safeUrl(r.authorUrl) ? ' href="' + esc(r.authorUrl) + '" target="_blank" rel="noopener"' : "";
      return '<article class="card">' +
        '<div class="who"><div class="av">' + avatar + "<i>" + G_ICON + "</i></div>" +
        "<div style=\"min-width:0\"><" + nameTag + ' class="name"' + nameAttr + "><em>" + esc(r.author) + "</em>" + CHECK + "</" + nameTag + ">" +
        '<div class="when">' + esc(r.when) + "</div></div></div>" +
        stars(r.rating || 0) +
        '<p class="text">' + esc(r.text) + "</p>" +
        '<button class="more" type="button" hidden>' + t.more + "</button>" +
        "</article>";
    }).join("");

    root.innerHTML =
      (opt.title ? '<h2 class="title">' + esc(opt.title) + "</h2>" : "") +
      '<div class="head"><div>' +
        '<div class="brand">' + G_LOGO + "<span>" + t.reviews + "</span></div>" +
        '<div class="score"><b>' + (data.rating || 0).toFixed(1).replace(".", opt.lang === "fr" ? "," : ".") + "</b>" +
        stars(data.rating || 0) + "<small>(" + (data.count || 0) + ")</small></div>" +
      "</div>" +
      '<a class="btn" href="' + esc(writeUrl) + '" target="_blank" rel="noopener">' + t.rate + "</a></div>" +
      '<div class="wrap"><div class="track">' + cards + "</div>" +
      '<button class="nav prev" type="button" aria-label="' + t.prev + '">' + ARROW_L + "</button>" +
      '<button class="nav next" type="button" aria-label="' + t.next + '">' + ARROW_R + "</button></div>" +
      '<div class="dots"></div>';

    var track = root.querySelector(".track");
    var prev = root.querySelector(".prev");
    var next = root.querySelector(".next");
    var dots = root.querySelector(".dots");

    // « Lire la suite » seulement si le texte dépasse
    root.querySelectorAll(".card").forEach(function (card) {
      var p = card.querySelector(".text"), btn = card.querySelector(".more");
      requestAnimationFrame(function () {
        if (p.scrollHeight > p.clientHeight + 2) btn.hidden = false;
      });
      btn.addEventListener("click", function () {
        var open = card.classList.toggle("open");
        btn.textContent = open ? t.less : t.more;
      });
    });

    function pages() { return Math.max(1, Math.ceil(track.scrollWidth / track.clientWidth - 0.05)); }
    function update() {
      var n = pages(), max = track.scrollWidth - track.clientWidth;
      var cur = max <= 0 ? 0 : Math.round((track.scrollLeft / max) * (n - 1));
      prev.hidden = track.scrollLeft <= 4;
      next.hidden = track.scrollLeft >= max - 4;
      if (dots.children.length !== n) {
        dots.innerHTML = n > 1 ? Array.apply(null, Array(n)).map(function (_, i) {
          return '<button type="button" aria-label="' + (i + 1) + '"></button>';
        }).join("") : "";
        Array.prototype.forEach.call(dots.children, function (d, i) {
          d.addEventListener("click", function () { track.scrollLeft = (max / (n - 1)) * i; });
        });
      }
      Array.prototype.forEach.call(dots.children, function (d, i) { d.classList.toggle("on", i === cur); });
    }
    prev.addEventListener("click", function () { track.scrollBy({ left: -track.clientWidth, behavior: "smooth" }); });
    next.addEventListener("click", function () { track.scrollBy({ left: track.clientWidth, behavior: "smooth" }); });
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  // Style du titre : data-title-font ("site" = police du site, sinon nom d'une police Google),
  // data-title-weight (400-900), data-title-color (#hex), data-title-size (px).
  function titleStyle(el, d) {
    var css = "";
    var font = (d.titleFont || "").trim();
    if (font === "site") {
      css += "font-family:" + getComputedStyle(el.parentElement || document.body).fontFamily + ";";
    } else if (/^[A-Za-z0-9 ]{2,60}$/.test(font)) {
      var href = "https://fonts.googleapis.com/css2?family=" + font.replace(/ /g, "+") + ":wght@400;500;600;700;800;900&display=swap";
      if (!document.querySelector('link[href="' + href + '"]')) {
        var l = document.createElement("link");
        l.rel = "stylesheet"; l.href = href;
        document.head.appendChild(l);
      }
      css += "font-family:'" + font + "',system-ui,sans-serif;";
    }
    if (/^[1-9]00$/.test(d.titleWeight || "")) css += "font-weight:" + d.titleWeight + ";";
    if (/^#[0-9a-fA-F]{3,8}$/.test(d.titleColor || "")) css += "color:" + d.titleColor + ";";
    if (/^\d{2,3}$/.test(d.titleSize || "")) css += "font-size:" + d.titleSize + "px;";
    if (/^(left|center|right)$/.test(d.titleAlign || "")) css += "text-align:" + d.titleAlign + ";";
    return css ? "\n.title{" + css + "}" : "";
  }

  function init(el) {
    if (el.__avisGoogle) return;
    el.__avisGoogle = true;
    var d = el.dataset;
    var opt = {
      lang: (d.lang || "fr").slice(0, 2),
      title: d.title || "",
      minRating: parseFloat(d.minRating || "0") || 0,
      showEmpty: d.showEmpty === "true",
      cacheHours: parseFloat(d.cacheHours || "12")
    };
    var shadow = el.attachShadow({ mode: "open" });
    var style = document.createElement("style");
    style.textContent = CSS + titleStyle(el, d);
    var root = document.createElement("div");
    shadow.appendChild(style);
    shadow.appendChild(root);
    if (d.accent) el.style.setProperty("--accent", d.accent);

    var t = TXT[opt.lang] || TXT.fr;
    var job = d.demo === "true"
      ? Promise.resolve(DEMO)
      : d.src
        ? fetchSrc(d.src, opt).then(function (j) {
            j = normalize(j, opt.lang);
            if (d.placeId) j.placeId = d.placeId;
            if (d.url) j.url = d.url;
            return j;
          })
      : (d.placeId && d.apiKey)
        ? fetchPlace(d.placeId, d.apiKey, opt.lang, opt.cacheHours)
        : Promise.reject(new Error("data-place-id et data-api-key sont requis"));

    job.then(function (data) { render(root, data, opt); })
      .catch(function (err) {
        console.error("[avis-google]", err);
        root.innerHTML = '<div class="err">' + t.error + "</div>";
      });
  }

  function boot() { document.querySelectorAll(".avis-google").forEach(init); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  window.AvisGoogle = { init: init, refresh: boot };
})();
