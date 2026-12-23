@AGENTS.md

# Portfolio de Mathys NOURRY — notes pour reprendre le projet

## Contexte
Portfolio personnel d'un développeur full-stack basé à Lyon (Mathys NOURRY), en français. Objectif : présenter ses projets et décrocher des missions freelance ou un CDI.
- **Pages** :
  - `/` : la balade, un trajet horizontal dans Lyon, plein écran, un lieu par projet ;
  - `/projets` : grille filtrable ;
  - `/projets/[slug]` : étude de cas en MDX ;
  - `/contact` : le dernier lieu de la balade en page à part : email (avec copie), GitHub, LinkedIn ;
  - pages techniques : 404 (la Part-Dieu), `sitemap.xml`, `robots.txt`, icônes `src/app/{icon.svg,favicon.ico,icon1.png,apple-icon.png}` (le logo « M chat » : un M majuscule qui est aussi une tête de chat), image de partage `public/og.jpg`.
- **Stack** : Next.js 16 App Router + Turbopack, React 19, MDX (`@next/mdx`), Tailwind CSS v4 (config CSS-first, pas de `tailwind.config`), TypeScript, pnpm, zod, `@vercel/analytics`.
- **Origine** : design « Quatre verts », choisi par Mathys en décembre 2026 sur une maquette interactive. L'ancien design (« verre trempé », aurora et verre dépoli) est gardé sur la branche `ancien-design`. Ni CV ni formulaire de contact : on le contacte par email, GitHub ou LinkedIn.
- **Contenu** : projets réels `mrveto` et `where-are-trail-ruins`. Les placeholders hérités du design ont tous été retirés. Les nouvelles fiches se génèrent avec `docs/prompt-projet-mdx.md`. Une figure sans `src` affiche un cadre rayé.

## Travailler avec Mathys
- Il écrit en français : réponds en français. Il veut un **plan** (mode plan) avant les gros changements.
- **Pas de tiret long « — »** dans ce qu'il voit (titres d'onglet, nouveaux textes) : utilise « - ». Le contenu existant en contient encore.
- Il a souvent `pnpm dev` déjà lancé sur le port 3000 : ne lance pas un second serveur (Next refuse), utilise le sien.
- Il teste sur téléphone via un tunnel Cloudflare. `*.trycloudflare.com` est autorisé dans `allowedDevOrigins` de `next.config.ts` ; sans ça, le JS ne se charge pas sur le téléphone.
- Repo GitHub `mathysn/portfolio`. Ne commite et ne pousse que s'il le demande : **un push sur `main` met le site en production**.

## Déploiement
- **Vercel**, branche `main` → production ; les autres branches donnent des URLs de prévisualisation.
- Domaine **`mnourry.dev`**, acheté chez OVH. La zone DNS OVH contient :
  - `A @ → 216.198.79.1` ;
  - `CNAME www → <id>.vercel-dns-017.com.` (avec le point final) ;
  - les enregistrements mail d'OVH (MX, SPF, DKIM, SRV), à laisser.

  `www` redirige en 308 vers l'apex.
- Seule variable d'environnement sur Vercel : `NEXT_PUBLIC_SITE_URL=https://mnourry.dev`, à créer en type **Config** et pas Secret (un préfixe `NEXT_PUBLIC_` est refusé en Secret). Elle est figée au build : après un changement, il faut un Redeploy.
- **Web Analytics** : composant `<Analytics />` de `@vercel/analytics/next` dans `layout.tsx`. Il n'envoie rien en local ; en production, il faut que l'onglet Analytics soit activé sur le projet Vercel, sinon `/_vercel/insights/script.js` renvoie une 404.
- **Tenir ce fichier à jour** : après chaque changement important (nouvelle page ou section, nouveau composant ou hook, changement d'identité visuelle, de structure, de convention ou de schéma du frontmatter, nouveau piège découvert), mets à jour la section concernée de ce CLAUDE.md dans la même tâche, sans attendre qu'on le demande. Retire ce qui n'est plus vrai.

## Identité visuelle (« Quatre verts »)
Lyon en pixels et en quatre couleurs, des chats qui y vivent. Simple, vert, un peu 8-bit, sans ressembler à Minecraft (demande de Mathys).

- **Quatre couleurs, pas une de plus** (tokens dans `globals.css`, les couleurs Tailwind par défaut sont désactivées) : `nuit #10271d`, `mousse #37754a`, `pousse #93bf5b`, `clair #dceda4`. Les seules autres couleurs du site sont celles des captures de projets.
- **Rôles** : `fond`, `encre`, `relief`, `doux`. Ils s'inversent sous `[data-nuit]`. Dans les pages, utiliser les rôles et pas les couleurs, pour que tout marche de jour comme de nuit. Le texte est toujours en `encre` ; `doux` et `relief` servent aux aplats et aux grands traits (contraste trop faible pour du texte).
- **Typo** (`layout.tsx`) : `font-titre` = Jersey 25, `font-chapeau` = Jersey 15 (sous-titres, chiffres), `font-bouton` = Jersey 10 (boutons, menus), `font-sans` et `font-mono` = DotGothic16 (texte, code). Ce sont des polices en pixels : pas de gras ni d'italique (`strong` est surligné). Les tailles en multiples de la grille de la police sont les plus nettes.
- **Formes** : pas d'arrondi, pas d'ombre douce, pas de flou, pas de dégradé (le passage d'un vert à l'autre se fait en tramage de Bayer 4x4). Utilitaires : `cadre` (bord de 4px aux coins entaillés, dessiné en ombre : prévoir 4px autour), `btn`, `btn-clair`, `lien`, `fleche` (petit triangle devant le choix actif d'un menu).
- **Texte sur un décor** : seuls les grands titres se posent directement sur le ciel. Le petit texte va dans un panneau `cadre bg-fond` marqué `data-panneau`.
- **Mouvement** : transitions par paliers (`ease-pas`), jamais de rebond. Exigences de Mathys pour les scènes : rien de saccadé, rien de caché par un panneau, aucun chat qui se téléporte, et un trajet lent. Tout est figé sous `prefers-reduced-motion`.
- **Contour de focus** : seulement à la touche Tab (`data-sans-contour` sur `<html>`, posé par `SiteHeader`). Mathys ne veut pas le voir au clic ni aux flèches ; dans un menu, le triangle suffit.
- **Barre de défilement** : masquée partout (Mathys la déteste). Sur une fiche, le chat du bas montre l'avancée.
- **Icônes** : `ui/Picto.tsx`, dessinées en pixels. Pas de bibliothèque d'icônes.
- **Ton éditorial** : français, première personne, phrases courtes et factuelles, ni superlatifs ni emoji.

## Commandes et vérification
`pnpm dev` · `pnpm build` · `pnpm lint` · `npx tsc --noEmit` (si `PageProps`/`LayoutProps` sont introuvables : `npx next typegen`).
- Vérifier : tsc + lint + build, puis le rendu réel.
- Captures : Chrome headless (`/c/Program Files/Google/Chrome/Application/chrome.exe --headless=new --screenshot`).
- Vrai viewport mobile : piloter Chrome via CDP (`Emulation.setDeviceMetricsOverride`). La fenêtre headless ne descend pas sous ~500px, et les captures en iframe faussent parfois le rendu.

## Données et contenu
- `src/lib/site.ts` : identité, `brand` de la nav (« mnourry.dev »), email, ville, liens GitHub/LinkedIn, `navLinks`.
- `content/projets/<slug>.mdx` : un projet par fichier, frontmatter validé par zod dans `src/lib/projects.ts` (le build échoue si invalide).
  - Champs : `title`, `summary`, `category`, `kind` (web|api|mobile|oss, pour le filtre), `featured` (ne sert plus qu'au tri), `year`, `role`, `period`, `team?`, `stack`, `cover?`, `demo?`, `demoLabel?`, `repo?`, `balade?`.
  - `balade` est le panneau du projet sur l'accueil, tout y est facultatif : `lieu` (clé de `src/lib/lieux.ts`), `texte` (à défaut `summary`), `contexte`, `chiffres` (3 au plus), `captures` (à défaut `cover`).
- `src/lib/lieux.ts` : les 14 lieux dans l'ordre du trajet, 12 peuvent accueillir un projet. Le lieu d'un projet donne aussi le décor et la lumière (jour ou nuit) de son étude de cas. Sans `lieu`, un projet prend le premier libre ; deux projets avec le même `lieu` font échouer le build ; au-delà de 12, les plus anciens restent sur `/projets` seulement. Les lieux `reserve` n'apparaissent que s'ils ont un projet.
- Dans `src/lib/projects.ts` :
  - `getAllProjects()` donne l'ordre du site : année décroissante, projets phares d'abord à année égale.
  - `getHeadings()` doit produire les mêmes ids que `rehype-slug` (même github-slugger).
- `docs/prompt-projet-mdx.md` : prompt à donner dans un autre repo pour générer la fiche MDX d'un projet.
- Images : `public/projets/<slug>/…`, référencées en `/projets/<slug>/fichier.avif`. Formats : couverture 2400×1200, captures et figures 1600×1000 (16:10).
  - **Toutes en AVIF** (demande de Mathys). Conversion avec `sharp`, déjà présent dans le store pnpm : `quality 65`, `effort 6`, `chromaSubsampling "4:4:4"` pour garder le texte des captures net. `next.config.ts` sert de l'AVIF (`images.formats`), avec repli WebP puis JPEG.
  - **Seules exceptions** : `og.jpg` et `apple-icon.png`. Les réseaux sociaux n'affichent pas d'aperçu en AVIF, et `apple-icon` n'accepte que PNG ou JPG.
  - `cover` : affichée en 2:1 dès `md`, recadrée en 16:10 sur mobile.
  - `balade.captures` : 16:10. Elles sont tramées en quatre verts dans le navigateur, donc une capture simple et contrastée se lit mieux. La première sert aussi d'image de carte sur `/projets`.

## Référencement
But : une recherche « Mathys Nourry » doit faire remonter le site, le LinkedIn et le GitHub.
- `src/lib/seo.ts` :
  - `pageMetadata({ title?, description, path, type? })` donne le titre, la description, la canonique et un `openGraph`/`twitter` **complet**. **Toute nouvelle page doit passer par lui** : Next remplace `openGraph` en entier à chaque segment, donc une page sans lui hérite de la carte de partage de l'accueil ;
  - `personJsonLd()` produit le JSON-LD `WebSite` + `Person` de l'accueil (`sameAs` = GitHub et LinkedIn de `site.links`), injecté dans `src/app/page.tsx`.
- `layout.tsx` : `metadataBase`, `authors`, `robots.googleBot` (aperçus larges), et les valeurs de partage par défaut. Pas de canonique ni d'`index` explicite, qui fuiraient sur la 404.
- `public/og.jpg` (1200×630, 246 Ko) est statique : le décor des quais, le nom, le métier et le logo. En JPG car WhatsApp ignore les images de plus de ~600 Ko et les réseaux n'affichent pas l'AVIF. À refaire si le nom, le métier ou le domaine change. Les fiches projet l'utilisent aussi.
- Hors code (à faire par Mathys) : Search Console (domaine vérifié par TXT chez OVH, sitemap envoyé), Bing Webmaster Tools, liens vers `mnourry.dev` depuis LinkedIn et GitHub.

## Architecture
- `src/app/layout.tsx` : polices, métadonnées (titres `%s - Mathys NOURRY`), viewport, lien d'évitement, et ce qui **persiste** entre les pages : `SiteHeader` et `Analytics`. Chaque `page.tsx` enveloppe son contenu dans `<PageTransition>` (React `<ViewTransition>`).
- `src/app/projets/[slug]/page.tsx` : importe `@content/projets/${slug}.mdx` (alias `@content/*` dans tsconfig), `generateStaticParams`, `dynamicParams = false`. Pose `data-nuit` sur la page si le lieu du projet est de nuit.
- `src/mdx-components.tsx` (dans `src/`, requis par `@next/mdx`) : mapping Markdown, blocs ``` (`rehype-pretty-code`, thème `src/lib/shiki-theme.json`, en quatre verts) → `CodeFrame`, composants MDX globaux.
- `src/app/globals.css` : tokens, rôles jour/nuit, utilitaires, prose `.prose-verte`, blocs de code, changement de page. `src/components/balade/balade.css` : la balade et les scènes.
- Variables d'environnement (`.env.example`) : seulement `NEXT_PUBLIC_SITE_URL`. Elle est figée au build : la changer sur Vercel demande un redéploiement.

### Le moteur des scènes (`src/components/balade/moteur/`)
Du canvas 2D sans bibliothèque, en JavaScript (exclu des règles TypeScript dans `eslint.config.mjs`).
- **Deux calques** : `fond()` = décor, en pixels entiers, 30 images/s ; `vif()` = personnages, 60 images/s, par-dessus les panneaux. Au téléphone comme sur ordinateur, viser 60 images/s.
- `moteur.js` : `monterBalade(racine, etapes)` et `monterScene(zone, lieu)`, qui renvoient chacune leur fonction de nettoyage. `Balade.tsx` écrit le HTML (lisible sans JavaScript et par les moteurs de recherche) et le moteur s'y accroche par des attributs `data-*`.
- `etat.js` : l'état partagé (dimensions, position, lieux). Il ne se modifie que par `regler`, `calque`, `poserToiles` et `poserLieux`.
- `decor.js` : bâtiments et collines. `scenes.js` : la petite histoire de chaque lieu (`SCENES`), les clics cachés (`CLICS`) et les événements rares (`lance`). `gare.js` : le TGV et ses voyageurs. `vie.js` : roue, fontaines, bateaux. `chat.js` : le chat qui accompagne la visite. `trajet.js` : la vitesse, qui se prolonge si on reclique. `captures.js` : le tramage des captures.
- `N > 1` = la balade, `N == 1` = une scène seule derrière un titre (`<Scene>`) : certains décors se décalent alors vers la droite pour laisser la place au texte.
- Un personnage entre et sort par un bord ou une porte. Ce qu'un clic peut interrompre garde sa position et avance avec le temps écoulé.

## Composants (`src/components/`)
- **balade/** : `Balade` (l'accueil : arrêts, panneaux, barre du bas, plan en `popover` natif), `Scene` (un lieu animé derrière un titre, **une seule par page**).
- **layout/** : `SiteHeader` (barre du haut ; sur l'accueil, « Projets » ouvre le plan et « Contact » va au dernier arrêt), `SiteFooter`, `PageTransition`.
- **projects/** : `ProjectsExplorer` (filtre + grille), `ProjectCard`, `ProjectPager`.
- **contact/** : `ContactMenu` (menu façon jeu : email, copier l'adresse, GitHub, LinkedIn), partagé par l'accueil et `/contact`.
- **mdx/** : `ProjectHero` (en-tête d'une fiche, depuis le frontmatter), `Toc`, `ChatLecteur` (le chat qui avance en bas de l'écran avec la lecture), `CodeBlock`/`CodeFrame`/`CopyButton`, et `MdxBlocks` : `Callout`, `Figure`, `Stats`, `TechStack`, `Steps`/`Step`, `Quote`, `LinkCard`, `Accordion`/`AccordionItem`.
- **ui/** : `Logo`, `Picto`, `ImageTramee` (image en quatre verts qui passe en couleur à l'écran ou au survol), `Zoomable` (image entière dans un `<dialog>`).
- **Utils** (`src/lib/`) : `utils.ts` (`cn`, `gutter`, `isExternal`), `trame.ts` (tramage de Bayer).

## Conventions UI
- Colonne de page : `gutter` (gouttières 20 → 32 → 48 → 64 → 120px + `max-w-[1440px]`). Paliers Tailwind standards.
- Cibles tactiles ≥ 44px. Survols sous `@media (hover: hover)`.
- Balade : flèches, clavier, molette (un cran = un arrêt), glissement au doigt, points de la barre et plan. Sur ordinateur, deux grands boutons (`.bord`) sont aussi centrés sur les côtés, dans la marge de 6vw ; pas sur mobile. L'adresse suit l'arrêt (`/#mrveto`), et « Retour » d'une fiche ramène au bon lieu.
- Titre d'une fiche (`ProjectHero`) : dès `lg`, sur **une seule ligne**. Sa taille baisse selon le nombre de caractères (`--chars`, unités `cqi`).
- Prose des fiches : **sans** césure (Mathys ne veut pas de mots coupés par un tiret).

## Pièges déjà rencontrés (ne pas les réintroduire)
- **Changement de page** : la barre du haut garde un `view-transition-name` fixe en CSS. Avec `<ViewTransition default="none">`, React ne lui en donnait pas : elle était prise dans le fondu et clignotait. L'ancienne page reste opaque sous la nouvelle, pour ne pas voir le fond entre les deux.
- **Pas de long calcul au montage d'une page** : le navigateur fige l'image jusqu'à la fin du rendu. Charger le moteur avec `apresAffichage()` (`src/lib/affichage.ts`), et ne dessiner ciels et collines qu'à la demande (`rendu.js`).
- **Au doigt, le dessin suit le défilement avec un temps de retard.** Ce qui doit coller à un élément HTML (le cadre d'une capture) se fait en CSS sur cet élément, pas dans le canvas.
- **Ne jamais importer `balade/moteur/*` de façon statique dans un composant** : les modules créent des canvas dès l'import et feraient échouer le rendu serveur. Toujours `import("./moteur/moteur")` dans un `useEffect`.
- Le moteur garde un seul état partagé : deux scènes montées en même temps se marcheraient dessus. Toujours appeler la fonction de nettoyage au démontage.
- La police DotGothic16 est en local (`src/app/fonts/`, latin seulement) : la version de `next/font/google` ajoute des milliers de caractères japonais.
- `prefers-reduced-motion` et l'absence de JavaScript (`@media (scripting: none)`) doivent laisser tout le contenu lisible.
- Scanner Tailwind : la classe arbitraire `@max-[320px]:` n'a pas été générée. Préférer les tailles nommées (`@max-xs:`) ou un `@custom-variant`.
- Les règles CSS globales hors `@layer` écrasent les utilitaires Tailwind : mettre les styles globaux dans `@layer base`.
- Plugins MDX dans `next.config.ts` : en chaînes de caractères avec des options sérialisables (exigence Turbopack). Le thème Shiki est lu en JSON via `fs`.
- En local, `/_vercel/insights/script.js` renvoie une 404 : c'est normal, le script n'existe que sur Vercel.
- MDX : échapper `<` et `{` dans le texte. Pas d'`import` dans les fiches (les composants sont globaux).
- Favicon dans Google : un `icon.svg` seul ne suffit pas, Google affichait le globe par défaut. Garder `favicon.ico` et un PNG carré multiple de 48px (`icon1.png`). Pour voir ce que Google a en cache : `https://www.google.com/s2/favicons?domain=mnourry.dev&sz=64`.
- Images d'un projet : dans `public/projets/<slug>/`, jamais à côté du `.mdx` dans `content/projets/<slug>/`. Next ne sert que `public/`, donc une image rangée dans `content/` donne une 404 et un cadre vide, sans erreur au build.
- En `pnpm dev` seulement, l'onglet affiche l'URL pendant environ 0,5 s à chaque navigation. Le `<title>` arrive en streaming après la page, et React ne l'insère qu'à la fin de la view transition `page-in`. En prod (`pnpm build && pnpm start`), les pages préchargées arrivent d'un bloc et le titre change sans trou. Ne rien corriger : `htmlLimitedBots: /.*/` a été essayé et ne change rien en dev.
