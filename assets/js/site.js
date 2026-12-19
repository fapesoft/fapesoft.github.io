/* ==========================================================================
   Fapesoft Indie Studio Premium Interactive JS (2026 Final)
   3D Constellation Parallax · Sparks Canvas · Full Spotlight Carousels &
   Lightbox · Dual-Level Instant UI i18n + Headless Google Translate · 60fps
   ========================================================================== */
(function () {
  "use strict";

  var prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isFinePointer =
    window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // =========================================================================
  // 1. Dual-Level Multilingual Engine (Instant UI Dict + Headless Google Translate)
  // =========================================================================
  var UI_DICT = {
    en: {
      nav_home: "Home",
      nav_apps: "Apps",
      nav_contact: "Contact",
      nav_privacy: "Privacy",
      hero_badge: "Indie App & Game Studio",
      hero_title_pre: "Playful Games & Smart Apps Crafted by",
      hero_lead:
        "Founded by Francesco Pelanda in Italy — crafting viral party games, mind-bending puzzles, AI-powered entertainment, hilarious soundboards, and fast everyday utilities for Android & iOS.",
      hero_explore: "Explore Live Apps",
      stat_apps: "Live Apps & Games",
      stat_eco: "Major Ecosystems (Android & iOS)",
      stat_free_val: "Free",
      stat_free: "Instant Play Experiences",
      spot_badge: "Featured Spotlight",
      spot_title: "Flagship Picks from the Studio",
      spot_sub:
        "Four standout experiences loved across Android and iOS — from AI roasts and daily quotes to soundboards and party quizzes.",
      btn_open_app: "Open App Page",
      btn_view_details: "View Details",
      cat_title: "Complete App & Game Catalog",
      cat_sub:
        "Automatically synced with our official Google Play developer profiles and Apple App Store catalog.",
      cat_full_btn: "Open Full Catalog →",
      filter_all: "All",
      filter_games: "Games",
      filter_ent: "Entertainment & Utilities",
      search_placeholder: "Search apps instantly...",
      empty_state:
        "No apps match your current filter or search. Try selecting All or clearing your search query.",
      about_badge: "About Fapesoft",
      about_title: "Built for fun, speed, and everyday usefulness",
      about_btn_contact: "Get in Touch",
      about_btn_privacy: "Privacy & Safety",
      detail_screenshots: "Screenshots",
      detail_hint: "Drag to scroll · Click any screenshot to zoom",
      detail_about: "About this app",
      detail_info: "App Details",
      detail_more: "More from Fapesoft",
      detail_more_sub: "Explore similar games and apps from our studio catalog.",
      btn_play: "Get it on Google Play",
      btn_ios: "Download on App Store",
      footer_explore: "Explore",
      footer_legal: "Legal & Policies",
      footer_privacy_req: "Privacy Requests",
      shots_unit: "shots",
    },
    it: {
      nav_home: "Home",
      nav_apps: "App",
      nav_contact: "Contatti",
      nav_privacy: "Privacy",
      hero_badge: "Studio Indie di App e Giochi",
      hero_title_pre: "Giochi Divertenti e App Smart Creati da",
      hero_lead:
        "Fondato da Francesco Pelanda in Italia — creiamo party game virali, puzzle stimolanti, intrattenimento con AI, soundboard esilaranti e utility quotidiane veloci per Android e iOS.",
      hero_explore: "Esplora le App Live",
      stat_apps: "App e Giochi Attivi",
      stat_eco: "Ecosistemi Principali (Android e iOS)",
      stat_free_val: "Gratis",
      stat_free: "Esperienze Immediate da Giocare",
      spot_badge: "In Evidenza",
      spot_title: "Le App di Punta dello Studio",
      spot_sub:
        "Quattro esperienze amatissime su Android e iOS — dai roast con AI e citazioni quotidiane alle soundboard e ai quiz per feste.",
      btn_open_app: "Apri Scheda App",
      btn_view_details: "Scopri di più",
      cat_title: "Catalogo Completo App e Giochi",
      cat_sub:
        "Sincronizzato automaticamente con i nostri profili ufficiali Google Play e Apple App Store.",
      cat_full_btn: "Apri Catalogo Completo →",
      filter_all: "Tutte",
      filter_games: "Giochi",
      filter_ent: "Intrattenimento & Utility",
      search_placeholder: "Cerca subito un'app...",
      empty_state:
        "Nessuna app corrisponde ai filtri attuali. Prova a selezionare Tutte o a svuotare la ricerca.",
      about_badge: "Chi è Fapesoft",
      about_title: "Create per divertimento, velocità e utilità quotidiana",
      about_btn_contact: "Contattaci",
      about_btn_privacy: "Privacy & Sicurezza",
      detail_screenshots: "Screenshot",
      detail_hint: "Trascina per scorrere · Clicca per ingrandire",
      detail_about: "Informazioni sull'app",
      detail_info: "Dettagli App",
      detail_more: "Altre app di Fapesoft",
      detail_more_sub: "Scopri altri giochi e app simili del nostro studio.",
      btn_play: "Scarica su Google Play",
      btn_ios: "Scarica su App Store",
      footer_explore: "Esplora",
      footer_legal: "Note Legali e Policy",
      footer_privacy_req: "Richieste Privacy",
      shots_unit: "foto",
    },
    es: {
      nav_home: "Inicio",
      nav_apps: "Apps",
      nav_contact: "Contacto",
      nav_privacy: "Privacidad",
      hero_badge: "Estudio Indie de Apps y Juegos",
      hero_title_pre: "Juegos Divertidos y Apps Inteligentes de",
      hero_lead:
        "Fundado por Francesco Pelanda en Italia — creamos juegos de fiesta virales, rompecabezas, entretenimiento con IA, tablas de sonidos y utilidades diarias rápidas para Android e iOS.",
      hero_explore: "Explorar Apps",
      stat_apps: "Apps y Juegos Activos",
      stat_eco: "Ecosistemas Principales (Android e iOS)",
      stat_free_val: "Gratis",
      stat_free: "Experiencias Listas para Jugar",
      spot_badge: "Destacados",
      spot_title: "Apps Estrella del Estudio",
      spot_sub:
        "Cuatro experiencias favoritas en Android e iOS — desde roasts con IA y frases diarias hasta sonidos y juegos de fiesta.",
      btn_open_app: "Ver Página",
      btn_view_details: "Ver Detalles",
      cat_title: "Catálogo Completo de Apps y Juegos",
      cat_sub:
        "Sincronizado automáticamente con nuestros perfiles oficiales de Google Play y Apple App Store.",
      cat_full_btn: "Ver Catálogo Completo →",
      filter_all: "Todas",
      filter_games: "Juegos",
      filter_ent: "Entretenimiento y Utilidades",
      search_placeholder: "Buscar apps al instante...",
      empty_state:
        "Ninguna app coincide con tu filtro o búsqueda. Prueba seleccionando Todas.",
      about_badge: "Sobre Fapesoft",
      about_title: "Hechas para diversión, velocidad y uso diario",
      about_btn_contact: "Contáctanos",
      about_btn_privacy: "Privacidad y Seguridad",
      detail_screenshots: "Capturas de pantalla",
      detail_hint: "Arrastra para desplazar · Haz clic para ampliar",
      detail_about: "Acerca de esta app",
      detail_info: "Detalles de la App",
      detail_more: "Más de Fapesoft",
      detail_more_sub: "Explora juegos y apps similares de nuestro estudio.",
      btn_play: "Disponible en Google Play",
      btn_ios: "Descargar en App Store",
      footer_explore: "Explorar",
      footer_legal: "Legal y Políticas",
      footer_privacy_req: "Solicitudes de Privacidad",
      shots_unit: "capturas",
    },
    fr: {
      nav_home: "Accueil",
      nav_apps: "Apps",
      nav_contact: "Contact",
      nav_privacy: "Confidentialité",
      hero_badge: "Studio Indé d'Apps & Jeux",
      hero_title_pre: "Jeux Amusants et Apps Utiles Créés par",
      hero_lead:
        "Fondé par Francesco Pelanda en Italie — des jeux de soirée viraux, casse-têtes, divertissements IA, boîtes à sons et utilitaires rapides pour Android et iOS.",
      hero_explore: "Explorer les Apps",
      stat_apps: "Apps & Jeux Actifs",
      stat_eco: "Écosystèmes Majeurs (Android & iOS)",
      stat_free_val: "Gratuit",
      stat_free: "Expériences Instantanées",
      spot_badge: "À la Une",
      spot_title: "Sélection Phare du Studio",
      spot_sub:
        "Quatre expériences phares sur Android et iOS — des roasts IA et citations quotidiennes aux quiz de soirée.",
      btn_open_app: "Voir la Fiche",
      btn_view_details: "Voir Détails",
      cat_title: "Catalogue Complet d'Apps & Jeux",
      cat_sub:
        "Synchronisé automatiquement avec nos profils officiels Google Play et Apple App Store.",
      cat_full_btn: "Voir Tout le Catalogue →",
      filter_all: "Toutes",
      filter_games: "Jeux",
      filter_ent: "Divertissement & Utilitaires",
      search_placeholder: "Rechercher une app...",
      empty_state:
        "Aucune app ne correspond à votre filtre. Essayez Toutes ou effacez la recherche.",
      about_badge: "À propos de Fapesoft",
      about_title: "Conçues pour le plaisir, la vitesse et le quotidien",
      about_btn_contact: "Nous Contacter",
      about_btn_privacy: "Confidentialité & Sécurité",
      detail_screenshots: "Captures d'écran",
      detail_hint: "Glissez pour défiler · Cliquez pour zoomer",
      detail_about: "À propos de cette app",
      detail_info: "Informations",
      detail_more: "Plus par Fapesoft",
      detail_more_sub: "Découvrez d'autres jeux et apps de notre studio.",
      btn_play: "Disponible sur Google Play",
      btn_ios: "Télécharger sur l'App Store",
      footer_explore: "Explorer",
      footer_legal: "Mentions Légales",
      footer_privacy_req: "Demandes de Données",
      shots_unit: "captures",
    },
    de: {
      nav_home: "Start",
      nav_apps: "Apps",
      nav_contact: "Kontakt",
      nav_privacy: "Datenschutz",
      hero_badge: "Indie App- & Spiele-Studio",
      hero_title_pre: "Spaßige Spiele & Smarte Apps von",
      hero_lead:
        "Gegründet von Francesco Pelanda in Italien — wir entwickeln virale Partyspiele, Denksport-Rätsel, KI-Unterhaltung, Soundboards und schnelle Alltags-Tools für Android & iOS.",
      hero_explore: "Apps Entdecken",
      stat_apps: "Aktive Apps & Spiele",
      stat_eco: "Große Plattformen (Android & iOS)",
      stat_free_val: "Gratis",
      stat_free: "Sofort Spielbare Erlebnisse",
      spot_badge: "Highlights",
      spot_title: "Top-Empfehlungen aus dem Studio",
      spot_sub:
        "Vier beliebte Highlights auf Android & iOS — von KI-Roasts und täglichen Sprüchen bis zu Soundboards und Party-Quizzes.",
      btn_open_app: "App-Seite Öffnen",
      btn_view_details: "Details Ansehen",
      cat_title: "Kompletter App- & Spiele-Katalog",
      cat_sub:
        "Automatisch synchronisiert mit unseren offiziellen Google Play- und Apple App Store-Profilen.",
      cat_full_btn: "Zum Gesamtkatalog →",
      filter_all: "Alle",
      filter_games: "Spiele",
      filter_ent: "Unterhaltung & Tools",
      search_placeholder: "Apps sofort suchen...",
      empty_state:
        "Keine Apps passen zum aktuellen Filter. Wähle Alle oder lösche die Suche.",
      about_badge: "Über Fapesoft",
      about_title: "Entwickelt für Spaß, Tempo und Alltagstauglichkeit",
      about_btn_contact: "Kontakt Aufnehmen",
      about_btn_privacy: "Datenschutz & Sicherheit",
      detail_screenshots: "Screenshots",
      detail_hint: "Ziehen zum Scrollen · Klicken zum Vergrößern",
      detail_about: "Über diese App",
      detail_info: "App-Details",
      detail_more: "Mehr von Fapesoft",
      detail_more_sub: "Entdecke ähnliche Spiele und Apps aus unserem Studio.",
      btn_play: "Bei Google Play laden",
      btn_ios: "Im App Store laden",
      footer_explore: "Entdecken",
      footer_legal: "Rechtliches & Richtlinien",
      footer_privacy_req: "Datenschutz-Anfragen",
      shots_unit: "Bilder",
    },
    pt: {
      nav_home: "Início",
      nav_apps: "Apps",
      nav_contact: "Contato",
      nav_privacy: "Privacidade",
      hero_badge: "Estúdio Indie de Apps e Jogos",
      hero_title_pre: "Jogos Divertidos e Apps Inteligentes da",
      hero_lead:
        "Fundado por Francesco Pelanda na Itália — criando jogos de festa virais, quebra-cabeças, entretenimento com IA, soundboards e utilitários rápidos para Android e iOS.",
      hero_explore: "Explorar Apps",
      stat_apps: "Apps e Jogos Ativos",
      stat_eco: "Ecossistemas Principais (Android e iOS)",
      stat_free_val: "Grátis",
      stat_free: "Experiências Prontas para Jogar",
      spot_badge: "Em Destaque",
      spot_title: "Destaques do Estúdio",
      spot_sub:
        "Quatro experiências favoritas no Android e iOS — de roasts com IA e frases diárias a soundboards e quizzes.",
      btn_open_app: "Abrir Página",
      btn_view_details: "Ver Detalhes",
      cat_title: "Catálogo Completo de Apps e Jogos",
      cat_sub:
        "Sincronizado automaticamente com nossos perfis oficiais do Google Play e Apple App Store.",
      cat_full_btn: "Abrir Catálogo Completo →",
      filter_all: "Todos",
      filter_games: "Jogos",
      filter_ent: "Entretenimento e Utilitários",
      search_placeholder: "Pesquisar apps...",
      empty_state:
        "Nenhum app corresponde ao filtro atual. Tente selecionar Todos.",
      about_badge: "Sobre a Fapesoft",
      about_title: "Feitos para diversão, velocidade e uso diário",
      about_btn_contact: "Fale Conosco",
      about_btn_privacy: "Privacidade e Segurança",
      detail_screenshots: "Capturas de Tela",
      detail_hint: "Arraste para rolar · Clique para ampliar",
      detail_about: "Sobre este app",
      detail_info: "Detalhes do App",
      detail_more: "Mais da Fapesoft",
      detail_more_sub: "Explore outros jogos e apps semelhantes do nosso estúdio.",
      btn_play: "Disponível no Google Play",
      btn_ios: "Baixar na App Store",
      footer_explore: "Explorar",
      footer_legal: "Legal e Políticas",
      footer_privacy_req: "Pedidos de Privacidade",
      shots_unit: "telas",
    },
  };

  var SUPPORTED_LANGS = ["en", "it", "es", "fr", "de", "pt", "ja", "ko"];
  var langSelect = document.getElementById("langSelect");
  var gtLoaded = false;

  function setGoogTransCookie(lang) {
    var domain = window.location.hostname;
    var val = lang === "en" ? "" : "/en/" + lang;
    var exp = lang === "en" ? "; expires=Thu, 01 Jan 1970 00:00:00 GMT" : "";
    document.cookie = "googtrans=" + val + "; path=/" + exp;
    if (domain && domain !== "localhost" && domain.indexOf(".") !== -1) {
      document.cookie = "googtrans=" + val + "; path=/; domain=." + domain + exp;
    }
  }

  function applyInstantUiDict(lang) {
    var dict = UI_DICT[lang] || UI_DICT.en;
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (dict[key]) {
        el.textContent = dict[key];
      }
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-placeholder");
      if (dict[key]) {
        el.setAttribute("placeholder", dict[key]);
      }
    });
    document.querySelectorAll("[data-shots-count]").forEach(function (el) {
      var count = el.getAttribute("data-shots-count");
      el.textContent = count + " " + (dict.shots_unit || "shots");
    });
  }

  function triggerGoogleTranslate(lang) {
    setGoogTransCookie(lang);
    if (lang === "en") {
      var comboReset = document.querySelector(".goog-te-combo");
      if (comboReset && comboReset.value !== "en") {
        comboReset.value = "en";
        comboReset.dispatchEvent(new Event("change"));
      }
      return;
    }

    var applyCombo = function () {
      var attempts = 0;
      var timer = setInterval(function () {
        var combo = document.querySelector(".goog-te-combo");
        attempts += 1;
        if (combo) {
          clearInterval(timer);
          if (combo.value !== lang) {
            combo.value = lang;
            combo.dispatchEvent(new Event("change"));
          }
        } else if (attempts > 30) {
          clearInterval(timer);
        }
      }, 200);
    };

    if (!gtLoaded) {
      gtLoaded = true;
      window.googleTranslateElementInit = function () {
        if (window.google && window.google.translate) {
          new window.google.translate.TranslateElement(
            {
              pageLanguage: "en",
              includedLanguages: "en,it,es,fr,de,pt,ja,ko",
              autoDisplay: false,
            },
            "google_translate_element"
          );
          applyCombo();
        }
      };
      var script = document.createElement("script");
      script.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
      script.async = true;
      document.body.appendChild(script);
    } else {
      applyCombo();
    }
  }

  function detectInitialLang() {
    var saved = null;
    try {
      saved = window.localStorage.getItem("fapesoft_lang");
    } catch (e) {}
    if (saved && SUPPORTED_LANGS.indexOf(saved) !== -1) {
      return saved;
    }
    var browserLang = (navigator.language || navigator.userLanguage || "en")
      .slice(0, 2)
      .toLowerCase();
    return SUPPORTED_LANGS.indexOf(browserLang) !== -1 ? browserLang : "en";
  }

  var initialLang = detectInitialLang();
  if (langSelect) {
    langSelect.value = initialLang;
    if (initialLang !== "en") {
      applyInstantUiDict(initialLang);
      triggerGoogleTranslate(initialLang);
    }
    langSelect.addEventListener("change", function () {
      var chosen = langSelect.value;
      try {
        window.localStorage.setItem("fapesoft_lang", chosen);
      } catch (e) {}
      applyInstantUiDict(chosen);
      if (chosen === "en") {
        setGoogTransCookie("en");
        if (gtLoaded) {
          window.location.reload();
        }
      } else {
        triggerGoogleTranslate(chosen);
      }
    });
  }

  // =========================================================================
  // 2. Mobile Navigation Toggle
  // =========================================================================
  var navToggle = document.getElementById("navToggle");
  var navMenu = document.getElementById("navMenu");
  if (navToggle && navMenu) {
    navToggle.addEventListener("click", function () {
      var isOpen = navMenu.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // =========================================================================
  // 3. Scroll Progress Bar, Compact Glass Navbar, Back-to-Top, 3D Parallax
  // =========================================================================
  var header = document.getElementById("siteHeader");
  var progressBar = document.getElementById("scrollProgress");
  var backToTop = document.getElementById("backToTop");
  var floatNodes = Array.prototype.slice.call(document.querySelectorAll(".float-node"));
  var mouseNormX = 0;
  var mouseNormY = 0;
  var parallaxRaf = null;

  function updateParallax() {
    parallaxRaf = null;
    if (prefersReducedMotion || floatNodes.length === 0) return;
    var scrollY = window.scrollY || document.documentElement.scrollTop || 0;
    for (var i = 0; i < floatNodes.length; i++) {
      var node = floatNodes[i];
      var depth = parseFloat(node.getAttribute("data-depth") || "0.2");
      var px = mouseNormX * depth * 42;
      var py = mouseNormY * depth * 34 - scrollY * depth * 0.22;
      node.style.transform = "translate3d(" + px.toFixed(1) + "px, " + py.toFixed(1) + "px, 0)";
    }
  }

  function scheduleParallax() {
    if (!parallaxRaf && !prefersReducedMotion && floatNodes.length > 0) {
      parallaxRaf = window.requestAnimationFrame(updateParallax);
    }
  }

  var onScroll = function () {
    var scrollY = window.scrollY || document.documentElement.scrollTop || 0;
    if (header) header.classList.toggle("scrolled", scrollY > 24);
    if (progressBar) {
      var docH = document.documentElement.scrollHeight - window.innerHeight;
      var pct = docH > 0 ? Math.min(100, Math.max(0, (scrollY / docH) * 100)) : 0;
      progressBar.style.width = pct.toFixed(2) + "%";
    }
    if (backToTop) backToTop.classList.toggle("visible", scrollY > 420);
    scheduleParallax();
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (backToTop) {
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }

  // Desktop Cursor Spotlight + Constellation Mouse Parallax
  var spotlight = document.getElementById("cursorSpotlight");
  if (isFinePointer && !prefersReducedMotion) {
    var spotRaf = null;
    var spotX = 0;
    var spotY = 0;
    document.addEventListener(
      "pointermove",
      function (e) {
        if (e.pointerType !== "mouse") return;
        document.body.classList.add("has-pointer");
        spotX = e.clientX;
        spotY = e.clientY;
        mouseNormX = (e.clientX / window.innerWidth - 0.5) * 2;
        mouseNormY = (e.clientY / window.innerHeight - 0.5) * 2;
        scheduleParallax();
        if (spotlight && !spotRaf) {
          spotRaf = window.requestAnimationFrame(function () {
            spotlight.style.setProperty("--spot-x", spotX + "px");
            spotlight.style.setProperty("--spot-y", spotY + "px");
            spotRaf = null;
          });
        }
      },
      { passive: true }
    );
  }

  // =========================================================================
  // 4. Cyber-Arcade Hero Sparks & Trails Canvas (60fps)
  // =========================================================================
  var heroCanvas = document.getElementById("heroCanvas");
  if (heroCanvas && !prefersReducedMotion) {
    var ctx = heroCanvas.getContext("2d");
    if (ctx) {
      var sparks = [];
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var cw = 0;
      var ch = 0;

      var resizeCanvas = function () {
        var rect = heroCanvas.getBoundingClientRect();
        cw = rect.width;
        ch = rect.height;
        heroCanvas.width = Math.max(1, Math.floor(cw * dpr));
        heroCanvas.height = Math.max(1, Math.floor(ch * dpr));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      var initSparks = function () {
        resizeCanvas();
        var count = Math.min(46, Math.max(22, Math.floor(cw / 24)));
        sparks = [];
        var colors = [
          [129, 140, 248],
          [34, 211, 238],
          [244, 114, 182],
          [192, 132, 252],
        ];
        for (var i = 0; i < count; i++) {
          var col = colors[i % colors.length];
          sparks.push({
            x: Math.random() * cw,
            y: Math.random() * ch,
            px: 0,
            py: 0,
            r: 1.2 + Math.random() * 2.4,
            vx: (Math.random() - 0.5) * 0.65,
            vy: -0.15 - Math.random() * 0.55,
            rgb: col,
            alpha: 0.4 + Math.random() * 0.5,
          });
        }
      };

      initSparks();
      window.addEventListener("resize", initSparks, { passive: true });

      var drawFrame = function () {
        if (!document.hidden) {
          ctx.clearRect(0, 0, cw, ch);
          for (var i = 0; i < sparks.length; i++) {
            var s = sparks[i];
            s.px = s.x;
            s.py = s.y;
            s.x += s.vx;
            s.y += s.vy;
            if (s.x < -10) { s.x = cw + 10; s.px = s.x; }
            if (s.x > cw + 10) { s.x = -10; s.px = s.x; }
            if (s.y < -10) { s.y = ch + 10; s.py = s.y; }
            if (s.y > ch + 10) { s.y = -10; s.py = s.y; }

            // Soft luminous trail
            ctx.beginPath();
            ctx.moveTo(s.px - s.vx * 8, s.py - s.vy * 8);
            ctx.lineTo(s.x, s.y);
            ctx.strokeStyle =
              "rgba(" + s.rgb[0] + "," + s.rgb[1] + "," + s.rgb[2] + "," + (s.alpha * 0.45).toFixed(2) + ")";
            ctx.lineWidth = s.r * 0.9;
            ctx.lineCap = "round";
            ctx.stroke();

            // Glowing spark core
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fillStyle =
              "rgba(" + s.rgb[0] + "," + s.rgb[1] + "," + s.rgb[2] + "," + s.alpha.toFixed(2) + ")";
            ctx.fill();

            // Constellation filaments
            for (var j = i + 1; j < sparks.length; j++) {
              var q = sparks[j];
              var dx = s.x - q.x;
              var dy = s.y - q.y;
              var dist = Math.sqrt(dx * dx + dy * dy);
              if (dist < 110) {
                ctx.beginPath();
                ctx.moveTo(s.x, s.y);
                ctx.lineTo(q.x, q.y);
                ctx.strokeStyle =
                  "rgba(129, 140, 248, " + (0.16 * (1 - dist / 110)).toFixed(3) + ")";
                ctx.lineWidth = 1;
                ctx.stroke();
              }
            }
          }
        }
        window.requestAnimationFrame(drawFrame);
      };
      window.requestAnimationFrame(drawFrame);
    }
  }

  // =========================================================================
  // 5. Animated Numeric Hero Counters
  // =========================================================================
  document.querySelectorAll("[data-count-to]").forEach(function (el) {
    var target = parseInt(el.getAttribute("data-count-to") || "0", 10);
    var suffix = el.getAttribute("data-count-suffix") || "";
    if (prefersReducedMotion || isNaN(target)) {
      el.textContent = target + suffix;
      return;
    }
    var duration = 900;
    var startTime = null;
    var step = function (ts) {
      if (!startTime) startTime = ts;
      var prog = Math.min(1, (ts - startTime) / duration);
      var eased = 1 - Math.pow(1 - prog, 3);
      el.textContent = Math.round(eased * target) + suffix;
      if (prog < 1) window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
  });

  // =========================================================================
  // 6. Staggered Scroll-Reveal & 3D Card Tilt + Border Glow
  // =========================================================================
  var revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length > 0) {
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach(function (el) { el.classList.add("is-visible"); });
    } else {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
      );
      revealEls.forEach(function (el, idx) {
        el.style.setProperty("--reveal-delay", Math.min((idx % 6) * 55, 275) + "ms");
        io.observe(el);
      });
    }
  }

  if (isFinePointer && !prefersReducedMotion) {
    document.querySelectorAll(".app-card, .spotlight-card").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        var rect = card.getBoundingClientRect();
        var x = e.clientX - rect.left;
        var y = e.clientY - rect.top;
        card.style.setProperty("--mx", x + "px");
        card.style.setProperty("--my", y + "px");
        // Skip 3D tilt while dragging inside a Spotlight screenshot carousel
        if (e.target && e.target.closest && e.target.closest(".spotlight-carousel-wrap")) {
          card.style.transform = "";
          return;
        }
        var rx = (y / rect.height - 0.5) * -5.5;
        var ry = (x / rect.width - 0.5) * 5.5;
        card.style.transform =
          "perspective(900px) rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg) translateY(-4px)";
      });
      card.addEventListener("mouseleave", function () {
        card.style.transform = "";
      });
    });
  }

  // =========================================================================
  // 7. Interactive App Filters & Live Instant Search
  // =========================================================================
  var filterButtons = document.querySelectorAll("[data-filter]");
  var appCards = document.querySelectorAll(".app-card[data-platforms]");
  var searchInput = document.getElementById("appSearch");
  var resultsCount = document.getElementById("resultsCount");
  var emptyState = document.getElementById("emptyState");

  if (appCards.length > 0) {
    var activeFilter = "all";
    var applyFilters = function (animate) {
      var query = searchInput ? searchInput.value.trim().toLowerCase() : "";
      var visible = 0;

      appCards.forEach(function (card) {
        var platforms = (card.getAttribute("data-platforms") || "").split(",");
        var group = card.getAttribute("data-group") || "";
        var searchHaystack = (card.getAttribute("data-search") || "").toLowerCase();

        var matchesFilter =
          activeFilter === "all" ||
          (activeFilter === "android" && platforms.indexOf("android") !== -1) ||
          (activeFilter === "ios" && platforms.indexOf("ios") !== -1) ||
          (activeFilter === "games" && group === "games") ||
          (activeFilter === "entertainment_utilities" && group === "entertainment_utilities");
        var matchesSearch = !query || searchHaystack.indexOf(query) !== -1;

        if (matchesFilter && matchesSearch) {
          var wasHidden = card.classList.contains("hidden");
          card.classList.remove("hidden");
          card.classList.add("is-visible");
          if (animate && wasHidden && !prefersReducedMotion) {
            card.classList.remove("filter-enter");
            void card.offsetWidth;
            card.classList.add("filter-enter");
          }
          visible += 1;
        } else {
          card.classList.add("hidden");
          card.classList.remove("filter-enter");
        }
      });

      if (resultsCount) {
        resultsCount.textContent = visible + (visible === 1 ? " app" : " apps");
      }
      if (emptyState) {
        emptyState.classList.toggle("visible", visible === 0);
      }
    };

    filterButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeFilter = btn.getAttribute("data-filter") || "all";
        filterButtons.forEach(function (b) {
          b.classList.toggle("active", b === btn);
          b.setAttribute("aria-pressed", String(b === btn));
        });
        applyFilters(true);
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", function () { applyFilters(true); });
    }
    applyFilters(false);
  }

  // =========================================================================
  // 8. Universal Drag-to-Scroll Carousels + Fullscreen Lightbox (Detail & Spotlight)
  // =========================================================================
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightboxImg");
  var lightboxClose = document.getElementById("lightboxClose");
  var lightboxPrev = document.getElementById("lightboxPrev");
  var lightboxNext = document.getElementById("lightboxNext");
  var lightboxTitle = document.getElementById("lightboxTitle");
  var lightboxCounter = document.getElementById("lightboxCounter");
  var activeGallery = [];
  var activeTitle = "";
  var activeIdx = 0;

  function renderLightboxSlide(index) {
    if (!activeGallery.length || !lightboxImg) return;
    activeIdx = (index + activeGallery.length) % activeGallery.length;
    lightboxImg.src = activeGallery[activeIdx].src;
    lightboxImg.alt = activeGallery[activeIdx].alt;
    if (lightboxTitle) lightboxTitle.textContent = activeTitle;
    if (lightboxCounter) {
      lightboxCounter.textContent = (activeIdx + 1) + " / " + activeGallery.length;
    }
  }

  function openLightbox(items, startIndex, title) {
    if (!lightbox || !items.length) return;
    activeGallery = items;
    activeTitle = title || "";
    renderLightboxSlide(startIndex);
    lightbox.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    if (lightboxImg) lightboxImg.src = "";
    document.body.style.overflow = "";
  }

  if (lightbox) {
    if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
    if (lightboxPrev) {
      lightboxPrev.addEventListener("click", function (e) {
        e.stopPropagation();
        renderLightboxSlide(activeIdx - 1);
      });
    }
    if (lightboxNext) {
      lightboxNext.addEventListener("click", function (e) {
        e.stopPropagation();
        renderLightboxSlide(activeIdx + 1);
      });
    }
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", function (e) {
      if (!lightbox.classList.contains("open")) return;
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") renderLightboxSlide(activeIdx - 1);
      else if (e.key === "ArrowRight") renderLightboxSlide(activeIdx + 1);
    });
  }

  function wireDragCarousel(trackEl, prevEl, nextEl, stepPx, galleryTitle) {
    if (!trackEl) return;
    var dragged = false;
    var isDown = false;
    var startX = 0;
    var scrollLeftStart = 0;

    if (prevEl) {
      prevEl.addEventListener("click", function () {
        trackEl.scrollBy({ left: -stepPx, behavior: prefersReducedMotion ? "auto" : "smooth" });
      });
    }
    if (nextEl) {
      nextEl.addEventListener("click", function () {
        trackEl.scrollBy({ left: stepPx, behavior: prefersReducedMotion ? "auto" : "smooth" });
      });
    }

    trackEl.addEventListener("mousedown", function (e) {
      isDown = true;
      dragged = false;
      trackEl.classList.add("dragging");
      startX = e.pageX - trackEl.offsetLeft;
      scrollLeftStart = trackEl.scrollLeft;
    });
    window.addEventListener("mouseup", function () {
      if (!isDown) return;
      isDown = false;
      trackEl.classList.remove("dragging");
    });
    trackEl.addEventListener("mousemove", function (e) {
      if (!isDown) return;
      e.preventDefault();
      var x = e.pageX - trackEl.offsetLeft;
      var walk = x - startX;
      if (Math.abs(walk) > 6) dragged = true;
      trackEl.scrollLeft = scrollLeftStart - walk * 1.3;
    });

    var imgs = Array.prototype.slice.call(trackEl.querySelectorAll("img"));
    var items = imgs.map(function (img) {
      return { src: img.src, alt: img.alt };
    });
    imgs.forEach(function (img, idx) {
      img.addEventListener("click", function () {
        if (dragged) {
          dragged = false;
          return;
        }
        openLightbox(items, idx, galleryTitle);
      });
    });
  }

  // Detail page gallery
  var detailTrack = document.getElementById("screenshotTrack");
  if (detailTrack) {
    wireDragCarousel(
      detailTrack,
      document.getElementById("galleryPrev"),
      document.getElementById("galleryNext"),
      320,
      detailTrack.getAttribute("data-gallery-title") || ""
    );
  }

  // Homepage Featured Spotlight full screenshot carousels
  document.querySelectorAll(".spotlight-carousel-wrap").forEach(function (wrap) {
    var track = wrap.querySelector(".spotlight-carousel");
    var prev = wrap.querySelector(".spotlight-nav-prev");
    var next = wrap.querySelector(".spotlight-nav-next");
    var title = wrap.getAttribute("data-gallery-title") || "";
    wireDragCarousel(track, prev, next, 220, title);
  });

  // =========================================================================
  // 9. Copy Email Button (Contact page)
  // =========================================================================
  var copyBtn = document.getElementById("copyEmailBtn");
  if (copyBtn && navigator.clipboard) {
    copyBtn.addEventListener("click", function () {
      var email = copyBtn.getAttribute("data-email") || "fapesoftcontact@gmail.com";
      navigator.clipboard.writeText(email).then(function () {
        var orig = copyBtn.textContent;
        copyBtn.textContent = "Email Copied!";
        setTimeout(function () { copyBtn.textContent = orig; }, 2000);
      });
    });
  }

  // =========================================================================
  // 10. Netlify Forms Elegant Post-Submit Confirmation Handler
  // =========================================================================
  document.querySelectorAll('form[data-netlify="true"]').forEach(function (form) {
    var statusBox = document.getElementById("formStatus");
    var submitBtn = form.querySelector('button[type="submit"]');

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.setAttribute("data-orig-label", submitBtn.textContent);
        submitBtn.textContent = "Sending...";
      }

      var formData = new FormData(form);
      var encoded = new URLSearchParams(formData).toString();
      var isLocal =
        window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";

      fetch(window.location.pathname || "/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: encoded,
      })
        .then(function (resp) {
          if (resp.ok) {
            showFormSuccess(
              "Request received!",
              "Thank you. Your request has been submitted securely via Netlify Forms. Our team will process it promptly and follow up if needed."
            );
            form.reset();
          } else if (isLocal && resp.status === 501) {
            showFormSuccess(
              "Local Preview Confirmation",
              "Your form is properly configured for Netlify Forms (method=POST, data-netlify=true, form-name hidden field, honeypot). Once live on Netlify, submissions are captured and emailed automatically."
            );
            form.reset();
          } else {
            showFormError(
              "Submission failed",
              "Something went wrong while sending your request. Please try again or email fapesoftcontact@gmail.com directly."
            );
          }
        })
        .catch(function () {
          showFormError(
            "Network error",
            "Unable to reach the server right now. Please try again or email fapesoftcontact@gmail.com directly."
          );
        })
        .finally(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            var orig = submitBtn.getAttribute("data-orig-label");
            if (orig) submitBtn.textContent = orig;
          }
        });
    });

    function showFormSuccess(title, msg) {
      if (!statusBox) return;
      statusBox.classList.remove("is-error");
      statusBox.classList.add("visible");
      statusBox.innerHTML = "<h3>" + title + "</h3><p>" + msg + "</p>";
      statusBox.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "nearest" });
    }

    function showFormError(title, msg) {
      if (!statusBox) return;
      statusBox.classList.add("is-error", "visible");
      statusBox.innerHTML = "<h3>" + title + "</h3><p>" + msg + "</p>";
    }
  });
})();
