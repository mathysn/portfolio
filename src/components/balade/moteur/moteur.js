/* Les deux façons d'afficher Lyon : la balade complète (accueil) et la scène d'un seul lieu (études de cas, contact, 404).
   Chacune renvoie une fonction qui arrête tout. */
import {
  H,
  K,
  N,
  P,
  QY,
  SC,
  W,
  cur,
  cv,
  enRoute,
  fd,
  kc,
  poserLieux,
  poserToiles,
  regler,
  still,
  stages,
  str_,
  vv,
  vx,
} from "./etat";
import { ST, win, wins } from "./decor";
import { arreterCaptures, paintStage, programmerCaptures } from "./captures";
import { appelerRetardataire } from "./gare";
import { cat, leChat } from "./chat";
import { clicScene } from "./scenes";
import { construire, fond, rideau, vif } from "./rendu";
import { trajet } from "./trajet";

const { abs, ceil, floor, max, min, round } = Math;
const HAUT = 56; // hauteur de la barre du haut, en pixels CSS

const densite = () => min(2, devicePixelRatio || 1);
const moinsDeMouvement = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Donne au dessin la taille de la zone et place le sol et l'eau. */
function dimensionner(largeur, hauteur, pixel, sol) {
  const p = pixel,
    w = ceil(largeur / p),
    h = ceil(hauteur / p),
    mob = largeur <= 860,
    qy = sol(h, p, mob);
  regler({ W: w, H: h, P: p, K: ceil(p * densite()), mob, QY: qy, RY: qy + (mob ? 10 : 14) });
  cv.width = W;
  cv.height = H;
  fd.imageSmoothingEnabled = false;
  vv.width = W * K;
  vv.height = H * K;
  vx.imageSmoothingEnabled = false;
}

/* Boucle d'animation : personnages à chaque image, décor à 30 images par seconde quand rien ne défile. */
function boucle({ avancer, position, bouge, apres }) {
  let id = 0,
    decor = 0,
    avant = 0;
  const image = (n) => {
    id = requestAnimationFrame(image);
    const dt = n - avant,
      mouvement = bouge();
    if (dt < (mouvement ? 7 : 12)) return;
    avant = n;
    avancer(min(0.05, dt / 1000));
    const pr = position();
    regler({ cx: round(pr * W) });
    if (mouvement || n - decor >= 30) {
      fond(n, pr, min(3, (n - decor) / 33));
      decor = n;
    }
    vif(n, pr);
    apres?.(n, pr, min(3, dt / 33));
  };
  return {
    lancer: () => (id ||= requestAnimationFrame(image)),
    arreter() {
      cancelAnimationFrame(id);
      id = 0;
    },
  };
}

/* Un clic dans le décor : une petite scène démarre, une fenêtre s'allume ou s'éteint. */
function toucher(x, y) {
  if (SC[cur].k == "partdieu" && y > QY && y < QY + 28) appelerRetardataire();
  clicScene(x, y);
  const w = wins.find((w) => x > w.x - 3 && x < w.x + 8 && y > w.y - 2 && y < w.y + 11);
  if (!w) return;
  w.on = !w.on;
  win(str_, w.x, w.y, w.n, w.on, w.wall);
}

/* ---------- un seul lieu ---------- */

/** Anime un lieu dans `zone` (deux canvas : [data-decor] et [data-personnages]). */
export function monterScene(zone, lieu) {
  const fin = new AbortController(),
    { signal } = fin;
  // Entre chien et loup se lit mal derrière un titre : ici c'est le jour ou la nuit.
  poserLieux([{ ...lieu, nuit: lieu.nuit > 0.5 ? 1 : 0 }]);
  poserToiles(zone.querySelector("[data-decor]"), zone.querySelector("[data-personnages]"));
  regler({ cur: 0, cx: 0, still: moinsDeMouvement(), enRoute: false });
  rideau(lieu.nuit > 0.5 ? 0 : 2);

  const dessiner = (n) => {
    fond(n, 0);
    vif(n, 0);
  };
  const placer = () => {
    const { width, height } = zone.getBoundingClientRect();
    dimensionner(width, height, width < 600 ? 3 : width >= 1800 ? 5 : 4, (h, p, mob) => h - (mob ? 30 : 36));
    construire();
    if (still) dessiner(1000);
  };
  placer();

  let taille = 0;
  const { lancer, arreter } = boucle({ avancer: () => {}, position: () => 0, bouge: () => false });
  const vue = new IntersectionObserver(([e]) => (e.isIntersecting && !still ? lancer() : arreter()));
  vue.observe(zone);
  let premiere = true;
  const mesure = new ResizeObserver(() => {
    if (premiere) return void (premiere = false);
    clearTimeout(taille);
    taille = setTimeout(placer, 120);
  });
  mesure.observe(zone);
  zone.addEventListener(
    "pointerdown",
    (e) => {
      if (e.target.closest("a, button, input, [data-panneau]")) return;
      const r = zone.getBoundingClientRect();
      toucher((e.clientX - r.left) / P, (e.clientY - r.top) / P);
    },
    { signal },
  );

  return () => {
    fin.abort();
    arreter();
    vue.disconnect();
    mesure.disconnect();
    clearTimeout(taille);
  };
}

/* ---------- la balade ---------- */

/** Anime l'accueil. `etapes` : les arrêts, dans l'ordre des <section> rendues par Balade.tsx. */
export function monterBalade(racine, etapes) {
  const $ = (s) => racine.querySelector(s),
    $$ = (s) => [...racine.querySelectorAll(s)],
    fin = new AbortController(),
    { signal } = fin,
    ecouter = (cible, type, f, options) => cible.addEventListener(type, f, { signal, ...options });
  const m = $("main"),
    sections = $$("main > section"),
    boites = sections.map((s) => s.querySelector("[data-panneau]")),
    points = $$("[data-point]"),
    precedents = $$("[data-precedent]"), // dans la barre du bas et sur le bord de l'écran
    suivants = $$("[data-suivant]"),
    nomDuLieu = $("[data-nom]"),
    entete = document.querySelector("[data-entete]");
  const ids = etapes.map((e) => e.id);
  const arrets = etapes.flatMap((e, i) => (e.projet || i == 0 || i == etapes.length - 1 ? [i] : [])); // les autres lieux défilent entre deux

  poserLieux(etapes.map(({ cle, projet, ...e }) => ({ ...e, k: cle, p: projet })));
  poserToiles($("[data-decor]"), $("[data-personnages]"), $("[data-chat]"));
  regler({
    cur: max(0, ids.indexOf(decodeURIComponent(location.hash.slice(1)))),
    still: moinsDeMouvement(),
    enRoute: false,
  });
  rideau(2);

  const position = () => m.scrollLeft / (m.clientWidth || 1);
  const dessiner = (n) => {
    const pr = position();
    regler({ cx: round(pr * W) });
    fond(n, pr);
    vif(n, pr);
    leChat(n / 1000, 1, pr, boites);
    nommer(pr);
  };
  let affiche = "";
  const nommer = (pr) => {
    const nom = SC[max(0, min(N - 1, round(pr)))].nom;
    if (nom != affiche) nomDuLieu.textContent = affiche = nom;
  };

  /* Captures des projets */
  regler({
    stages: etapes.flatMap((e, sc) => {
      if (!e.projet) return [];
      const el = sections[sc].querySelector("[data-capture]");
      return [
        {
          s: SC[sc],
          sc,
          el,
          cv: el.querySelector("canvas"),
          tip: el.nextElementSibling,
          sources: e.projet.captures,
          k: 0,
          q: 0,
          col: 0,
          want: 0,
          t: 0,
          dith: [],
        },
      ];
    }),
  });
  for (const s of stages)
    ecouter(s.el, "click", () => {
      s.want = 1 - s.want;
      s.tip.textContent = s.want ? "Revenir en quatre verts" : "Voir en couleur";
      s.el.setAttribute("aria-pressed", String(!!s.want));
      if (still) {
        s.col = s.want * 16;
        s.key = "";
        paintStage(s, 0);
      }
    });

  /* Mise en page */
  const mesurer = () => {
    const barre = $("[data-barre]").getBoundingClientRect();
    regler({
      NV: { x: barre.left / P, y: barre.top / P },
      // Ce qui couvre le décor. `masque` : hauteur à garder intacte ; un panneau qui s'arrête au-dessus du sol laisse passer les têtes devant son bord.
      OB: sections.map((e, i) => {
        const gauche = e.getBoundingClientRect().left,
          capture = ST[stages.findIndex((o) => o.sc == i)],
          liste = [];
        if (capture)
          liste.push({ x: capture.x - i * W, y: capture.y, w: capture.w, h: capture.h, masque: capture.h - 4 });
        if (boites[i]) {
          const r = boites[i].getBoundingClientRect(),
            y = r.top / P,
            h = r.height / P;
          liste.push({ x: (r.left - gauche) / P, y, w: r.width / P, h, masque: y + h <= QY + 2 ? h - 12 : h + 1 });
        }
        return liste;
      }),
    });
  };
  const placer = () => {
    const { width: vw, height: vh } = racine.getBoundingClientRect(),
      pixel = vw <= 860 ? (vw < 600 ? 3 : 4) : max(2, min(vw >= 1800 ? 5 : 4, floor(vh / 205)));
    dimensionner(vw, vh, pixel, (h, p, mob) => (mob ? min(round(h * 0.8), h - round(112 / p)) : round(h * 0.8)));
    kc.width = 34;
    kc.height = 26;
    kc.style.width = 34 * P + "px";
    kc.style.height = 26 * P + "px";
    racine.style.setProperty("--p", P + "px");
    construire();

    stages.forEach((s, i) => {
      const r = ST[i],
        gauche = (r.x - s.sc * W) * P + "px",
        bas = (r.y + r.h) * P - HAUT;
      Object.assign(s.el.style, {
        left: gauche,
        top: r.y * P - HAUT + "px",
        width: r.w * P + "px",
        height: r.h * P + "px",
      });
      Object.assign(s.tip.style, { left: gauche, top: bas - 32 + "px" });
      racine.style.setProperty("--bas-capture", bas + "px");
      const d = densite();
      s.cv.width = r.w * P * d;
      s.cv.height = r.h * P * d;
      Object.assign(s, { d, r, dith: [], key: "", prep: 0 });
    });
    m.scrollLeft = cur * m.clientWidth;
    mesurer();
    racine.dataset.pret = "";
    programmerCaptures(900);
  };

  /* Déplacement */
  let pos = 0,
    vit = 0,
    acc = 0,
    courbe = null;
  const arriver = () => {
    regler({ enRoute: false });
    vit = acc = 0;
    pos = cur;
    m.scrollLeft = cur * m.clientWidth;
    m.classList.remove("en-route");
    noterAdresse();
  };
  const avancer = (dt) => {
    if (!enRoute) return;
    courbe.t += dt;
    if (courbe.t >= courbe.T) return arriver();
    [pos, vit, acc] = courbe.at(courbe.t);
    m.scrollLeft = (round(pos * W) / W) * m.clientWidth; // calé sur les pixels du décor, pour que page et dessin bougent ensemble
  };
  // L'adresse suit l'arrêt : le retour depuis une étude de cas ramène au bon endroit.
  const noterAdresse = () => {
    const hash = cur == 0 ? "" : "#" + ids[cur];
    if (location.pathname == "/" && decodeURIComponent(location.hash) != hash)
      history.replaceState(null, "", "/" + hash);
  };
  const marquer = () => {
    for (const b of precedents) b.disabled = cur == 0;
    for (const b of suivants) b.disabled = cur == N - 1;
    points.forEach((b, i) => (i == cur ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current")));
    sections.forEach((s, i) => (s.inert = i != cur));
    entete?.querySelector("[data-lien=contact]")?.toggleAttribute("data-actif", cur == N - 1);
    entete?.querySelector("[data-lien=projets]")?.toggleAttribute("data-actif", !!SC[cur].p);
    if (cur == N - 1) parler();
  };
  /* loin : l'arrêt est choisi sur le plan ; s'il est à l'autre bout, le rideau remplace un trajet trop long. */
  const aller = (i, loin) => {
    i = max(0, min(N - 1, i));
    if (!enRoute) {
      pos = position();
      vit = acc = 0;
    }
    const d = abs(i - pos),
      deja = enRoute && i == cur;
    regler({ cur: i });
    marquer();
    if (deja) return;
    if (still || d < 0.002) {
      arriver();
      if (still) dessiner(1000);
      return;
    }
    if (loin && d > 4.5) {
      arriver();
      cat.x = i * W + W * 0.3;
      rideau(3);
      return;
    }
    courbe = trajet(pos, vit, acc, i);
    regler({ enRoute: true });
    m.classList.add("en-route");
  };
  const pas = (sens) =>
    aller(sens > 0 ? (arrets.find((b) => b > cur) ?? N - 1) : (arrets.findLast((b) => b < cur) ?? 0));

  for (const b of precedents) ecouter(b, "click", () => pas(-1));
  for (const b of suivants) ecouter(b, "click", () => pas(1));
  points.forEach((b, i) => ecouter(b, "click", () => aller(i, true)));
  ecouter(kc, "click", () => (cat.hop = 1));
  // Liens internes (#mrveto, #contact), y compris ceux de la barre du haut et du plan.
  ecouter(
    document,
    "click",
    (e) => {
      const lien = e.target.closest?.("a[href^='#'], a[href^='/#']");
      const i = lien ? ids.indexOf(decodeURIComponent(lien.hash.slice(1))) : -1;
      if (i < 0) return;
      e.preventDefault();
      lien.closest("[popover]")?.hidePopover();
      aller(i, true);
    },
    { capture: true },
  );
  ecouter(window, "hashchange", () => {
    const i = ids.indexOf(decodeURIComponent(location.hash.slice(1)));
    if (i >= 0 && i != cur) aller(i, true);
  });
  ecouter(window, "keydown", (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || document.querySelector("[popover]:popover-open"))
      return;
    const sens = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key];
    if (sens) {
      e.preventDefault();
      pas(sens);
    } else if (cur == N - 1 && (e.key == "ArrowDown" || e.key == "ArrowUp")) {
      e.preventDefault();
      const l = [...boites[cur].querySelectorAll("a, button")],
        k = l.indexOf(document.activeElement);
      l[(e.key == "ArrowDown" ? k + 1 : (k < 0 ? 0 : k) + l.length - 1) % l.length].focus();
    }
  });
  // Molette : un cran = une étape, l'inertie du pavé tactile est ignorée.
  let dernierPas = 0,
    dernierCran = 0,
    force = 0;
  ecouter(
    m,
    "wheel",
    (e) => {
      const b = e.target.closest("[data-panneau]");
      if (b && b.scrollHeight > b.clientHeight + 2) return;
      const d = abs(e.deltaY);
      if (d < abs(e.deltaX)) return;
      e.preventDefault();
      const n = performance.now(),
        pause = n - dernierCran > 100,
        relance = d > force * 1.5,
        egal = d >= force;
      dernierCran = n;
      force = d;
      if (d < 8) return;
      if (((pause || relance) && n - dernierPas > 200) || (egal && n - dernierPas > 700)) {
        dernierPas = n;
        pas(e.deltaY);
      }
    },
    { passive: false },
  );
  // Défilement au doigt : on note l'arrêt une fois le mouvement fini.
  let glisse = 0;
  ecouter(m, "scroll", () => {
    if (still) dessiner(1000);
    if (enRoute) return;
    clearTimeout(glisse);
    glisse = setTimeout(() => {
      const i = round(position());
      if (i == cur || enRoute) return;
      regler({ cur: i });
      marquer();
      noterAdresse();
    }, 90);
  });
  ecouter(m, "pointerdown", (e) => {
    if (e.target.closest("a, button, [data-panneau]")) return;
    const r = racine.getBoundingClientRect();
    toucher((e.clientX - r.left) / P + round(position() * W), (e.clientY - r.top) / P);
  });

  /* La phrase du contact s'écrit lettre par lettre à la première visite. */
  const lettres = $$("[data-lettre]");
  let dit = false,
    pause = 0,
    frappe = 0;
  const toutDire = () => {
    clearInterval(frappe);
    lettres.forEach((l) => l.classList.add("dite"));
  };
  const parler = () => {
    if (dit) return;
    dit = true;
    if (still) return toutDire();
    let i = 0;
    pause = setTimeout(() => {
      frappe = setInterval(() => {
        lettres[i++]?.classList.add("dite");
        if (i >= lettres.length) clearInterval(frappe);
      }, 26);
    }, 1100);
  };
  if (lettres[0]) ecouter(lettres[0].parentElement, "click", toutDire);

  /* C'est parti */
  placer();
  cat.x = cur * W + W * 0.4;
  cat.y = null;
  marquer();
  let retaille = 0;
  ecouter(window, "resize", () => {
    clearTimeout(retaille);
    retaille = setTimeout(() => {
      placer();
      if (still) dessiner(1000);
    }, 120);
  });
  document.fonts?.ready.then(() => signal.aborted || mesurer());

  let vu = -1;
  const animation = boucle({
    avancer,
    position,
    bouge() {
      const x = m.scrollLeft,
        r = enRoute || x != vu;
      vu = x;
      return r;
    },
    apres(n, pr, f) {
      leChat(n / 1000, f, pr, boites);
      nommer(pr);
    },
  });
  if (still) dessiner(1000);
  else animation.lancer();

  return () => {
    fin.abort();
    animation.arreter();
    arreterCaptures();
    for (const t of [retaille, glisse, pause]) clearTimeout(t);
    clearInterval(frappe);
    regler({ stages: [], enRoute: false });
  };
}
