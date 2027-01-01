# akii studio — Website

Statische Website für eine Webdesign- und Digitalagentur. Kein Build-Schritt, keine
Abhängigkeiten — `index.html` im Browser öffnen genügt.

## Lokal starten

```bash
npx -y serve akii-studio -l 4321
```

## Struktur

```
akii-studio/
├── index.html              Alle Sektionen (Hero → Footer)
├── assets/css/style.css    Design-Tokens + Komponenten
├── assets/js/main.js       Nav, Akkordeons, Reveals, Counter, Formular
└── assets/img/*.svg        Generierte Bildwelt (austauschbar)
```

## Design-System

Die Architektur stammt aus dem ORYZO-System (Referenz aus dem Briefing): vollflächige
Sektionen ohne Max-Width-Container, zweistufiger Helligkeits-Stack statt Schatten,
gestrichelte 1px-Trennlinien, Pill-Buttons, Versalien in Weight 500 — Fließtext als
einzige gemischt geschriebene Stimme.

Die Palette ist gegenüber der Referenz **invertiert**: statt Warm-Dark ist die Basis
hell und warm (Leinen/Stein/Walnuss), passend zum eingereichten Bild. Die dunklen Töne
des Ursprungssystems bleiben als Kontrastsektionen erhalten (Statement, Kontakt, Footer),
damit der zweistufige Stack funktioniert.

Alle Werte liegen als Custom Properties in `:root` (`style.css`), z. B.:

| Token | Wert | Rolle |
|---|---|---|
| `--cream` | `#F7F3ED` | Seitenhintergrund |
| `--linen` | `#EFE8DE` | Erhöhte Fläche |
| `--walnut` | `#2C2119` | Primäre Schrift |
| `--drift` | `#7C6F60` | Sekundäre Schrift |
| `--cork` | `#C7BBA9` | Haarlinien |
| `--void` | `#17100A` | Dunkle Sektionen |
| `--ember` | `#C2551F` | Akzent, sehr sparsam |

Schrift: `Helvetica Neue` mit Fallback auf Inter/System-Sans. Soll eine Lizenzschrift
(z. B. Halyard Display wie in der Referenz) zum Einsatz kommen, nur `--font` tauschen.

## Bilder

**Hero:** `aki_studio_design.jpg` — aus `aki_studio_design.png` (2,5 MB) mit
JPEG-Qualität 92 kodiert, 587 KB. Hohe Qualitätsstufe mit Absicht: Das Bild wird auf
den meisten Geräten hochskaliert, dabei würden Kompressionsartefakte mitvergrößert.
q92 gegen q78 kostet 140 KB und vermeidet das.

**Auflösung — der begrenzende Faktor.** Die Datei ist 1672×941. Für einen
formatfüllenden Hero braucht der Browser:

| Anzeige | benötigt | vorhanden | Faktor |
|---|---|---|---|
| Monitor 1440 (1×) | 1599 px | 1672 px | 0,96× ✓ |
| Full-HD (1×) | 1920 px | 1672 px | 1,15× |
| MacBook (2×) | 3198 px | 1672 px | 1,91× |
| iPad hoch (2×) | 3639 px | 1672 px | 2,18× |
| iPhone (3×) | 4328 px | 1672 px | 2,59× |
| 5K (2×) | 5120 px | 1672 px | 3,06× |

Nur auf nicht-skalierten Monitoren reicht die Datei. Auf allen Retina- und
Zoom-Szenarien wird hochgerechnet — das lässt sich durch keine Kodierung, kein Format
und keine CSS-Einstellung beheben, nur durch mehr Pixel in der Quelle.

**Empfehlung:** Export mit **3840px** Breite. Der `srcset`-Hook liegt bereits
auskommentiert in `index.html` am Hero-`<img>`; Datei als
`aki_studio_design@2x.jpg` ablegen, Zeile einkommentieren, fertig.

Nicht mehr referenziert: `akiistudio.jpg`, `akiistudio.png`.

**Team:** `akii_studio_team.jpeg` (1536×1022) im Studio-Bereich, 3:2-Slot.

**Übrige Visuals:** prozedurale SVGs in der Markenpalette (Cases).

## Leistungen

Vier Punkte, in dieser Reihenfolge:

1. **Webdesign** — Konzept, Gestaltung und Umsetzung inkl. CMS.
2. **SEO & Agentic SEO** — klassisches technisches SEO plus Sichtbarkeit in
   KI-Systemen (Generative Engine Optimization).
3. **Digitale Lösungen** — erst Kunde und Problem verstehen, dann gemeinsam eine
   maßgeschneiderte Lösung entwickeln.
4. **Apps & SaaS-Applikationen** — Web-Apps, Kundenportale, SaaS-Plattformen.

Die Fußzeile führt dieselben vier Punkte.

## Hero-Typografie

`digital` steht in 700, `solutions` bleibt in 400.

> Die Größe von `solutions` hängt über `em` am Titel. Als der Titel von `12.5vw` auf
> `14vw` wuchs, wäre `solutions` automatisch mitgewachsen — deshalb ist der Faktor von
> `0.185em` auf `0.165em` (÷ 1,12) korrigiert. Gemessen: unverändert 33,3px bei 1440px
> Breite. Wer den Titel weiter skaliert, muss den Faktor entsprechend nachziehen.

## Hero-Bildausschnitt

Desktop zeigt das volle Bild. Auf Telefon und Tablet wird nur der Ausschnitt verschoben
— **nicht** vergrößert.

`object-fit: cover` ist die kleinste Skalierung, die die Fläche noch füllt. Jede
Vergrößerung darüber skaliert die 1672px-Quelle weiter hoch und macht sie weicher:

| | Hochskalierung auf 2×-Telefon |
|---|---|
| frühere Variante `height: 170%` | 2,93× |
| jetzt: reines `cover` | **1,73×** |

Kleiner als `cover` geht nicht, ohne Leerraum zu lassen — 1,73× ist damit das Optimum,
das diese Bilddatei auf einem 375×812-Schirm hergibt.

Gerahmt wird nur über `object-position`:

| Breite | Wert | sichtbarer Bildausschnitt |
|---|---|---|
| ≤ 760px | `28%` | 0,21 – 0,47 |
| 761–1024px | `6%` | ~0,04 – 0,46 |

Kaffee liegt bei 0,36–0,47, das Tablet im Foto beginnt bei 0,445, sein Bildschirmtext ab
etwa 0,52. Die rechte Kante stoppt also bewusst kurz davor: Boden, Lichtbahn und Kaffee
tragen das Bild, vom Tablet ist höchstens die dunkle Ecke zu sehen, lesbarer Text nicht.

> Auf **Quer**format-Tablets wird das Fenster breiter als der gewünschte Bereich; dort
> rückt zwangsläufig mehr ins Bild — wie auf dem Desktop, wo das volle Foto gewollt ist.
> Sauber lösen ließe sich das nur mit einem größeren Export (≥2560px), der zusätzlich
> die Schärfe auf allen Geräten anhebt.

## Scrollen

`main.js` steuert das Scrollen selbst: eine Geste startet die Bewegung **sofort** und
fährt in 1150 ms mit `easeInOutCubic` in die nächste Sektion — langsamer Anlauf, ruhige
Mitte, weiches Auslaufen.

- Eine Wischbewegung = **eine** Sektion. Ein Animations-Lock plus 90 ms Nachlauf
  verhindert, dass ein Trackpad-Schwung zwei Screens überspringt.
- Maus, Touch, Tastatur (Pfeile, Bild auf/ab, Leertaste, Pos1/Ende) und Ankerlinks
  laufen alle über dieselbe Kurve.
- `scroll-behavior` steht auf `auto` — natives Smooth-Scrolling würde gegen die
  Einzelbild-Animation arbeiten.
- **Überlauf-Schutz:** Ist eine Sektion höher als das Fenster, scrollt sie zuerst normal
  bis zu ihrer Kante und rastet erst dann weiter. Auf dem Telefon betrifft das Studio
  und Kontakt — dort passt der Text nicht auf einen Schirm, und Inhalte zu verstecken
  wäre der schlechtere Tausch. Nichts wird dadurch unerreichbar.
- Bei `prefers-reduced-motion` wird der Controller gar nicht erst aktiv; dann gilt
  normales Scrollen.

Die Kopfzeile hat keine Leiste und keinen Blur mehr: Sie schwebt und dreht ihre Farbe
über `body[data-tone]` — helle Marke auf dunklen Sektionen, dunkle auf hellen.

## Navigation

Zwei Modi, ein Satz Links:

- **Ab 761px:** linke Leiste (`.rail`), vertikal zentriert, Labels über
  `writing-mode: vertical-rl` + `rotate(180deg)` von unten nach oben. Aktiver Punkt
  wird beim Scrollen markiert. Kein Burger.
- **Bis 760px:** Leiste aus, Burger oben rechts, Links im Overlay (`.drawer`).
  Beim Öffnen wird der Seiten-Scroll gesperrt und der Sektions-Controller stellt sich
  still; verdeckte Links bleiben über `visibility` aus der Tab-Reihenfolge.

`akii` steht in beiden Fällen oben links. Marke, Leiste und Burger drehen ihre Farbe
über `body[data-tone]` — `hero` (weiß über dem Foto), `dark`, `light`.

> `.nav` trägt `z-index: 120`, nicht 100. Es bildet einen eigenen Stacking-Context,
> deshalb wirkt ein höherer `z-index` am Burger **innerhalb** von `.nav` — läge `.nav`
> auf 100 wie das Overlay, verschwänden Marke und Schließen-Kreuz darunter.

## Schrift

Fließtext: `Helvetica Neue` mit Fallback auf Inter/System-Sans (`--font`).

Der Hero nutzt `--font-display`. Die Datei für die Display-Schrift fehlt noch — sobald
sie in `assets/fonts/` liegt, den `@font-face`-Block oben in `style.css` einkommentieren
(erwartet `akii-display.woff2` / `.woff`). Bis dahin fällt `--font-display` auf den
Fließtext-Stack zurück, der Hero rendert also, nur nicht in der Wunschschrift.

## Was noch angeschlossen werden muss

- **Inhalte** — Projekte, Zahlen, Adresse, Telefonnummer und E-Mail sind Platzhalter
  und müssen vor dem Livegang ersetzt werden.
- **Impressum & Datenschutz** — im Footer verlinkt, Seiten fehlen noch (in Deutschland
  Pflicht).
- **Case-Detailseiten** — die Projektkacheln verlinken derzeit auf `#kontakt`.

## SEO, GEO & Favicon

- Favicon aus `assets/akii_studio_logo_schwarz_creme.png` → `favicon.ico`, `assets/icons/*`, `site.webmanifest`
- Nav-Logo: `logo-weiss.*` über dem Hero, `logo-creme.*` über dunklen Sektionen, `logo-schwarz.*` über hellen
- `<head>`: Canonical, Open Graph (`assets/img/og-image.jpg`, 1200×630), Twitter Card, JSON-LD (ProfessionalService, WebSite, FAQPage)
- `robots.txt` (KI-Crawler erlaubt), `sitemap.xml`, `llms.txt` für KI-Suchsysteme
- Domain: `https://akiistudio.de/`

## Deployment (Netlify)

- `netlify.toml`: kein Build, Publish-Verzeichnis `.`, Header, Redirect www → ohne www
- Kontaktformular → `/api/kontakt` (Netlify Function `netlify/functions/kontakt.mjs`) → E-Mail über Resend.
  In Netlify unter *Site configuration → Environment variables* setzen: `RESEND_API_KEY`, `MAIL_TO`
  (z. B. `kontakt@akiistudio.de`), `MAIL_FROM` (z. B. `akii studio <anfrage@akiistudio.de>`, Domain in Resend verifiziert),
  optional `TURNSTILE_SECRET`. Schutz: Origin-Prüfung, Honigtopf, Zeitfalle (3 s), 5 Anfragen/IP in 10 Min., Inhaltsprüfung.
  Ohne JavaScript landet das Formular auf `danke.html`.
- Rechtliches: `impressum.html`, `datenschutz.html`

## Unterseiten

- `leistungen/<slug>/index.html` (Webdesign, SEO & GEO, Digitale Lösungen, Apps & SaaS) und `case-studies/index.html`
- Erzeugt mit `python3 tools/build_pages.py` (Inhalte stehen als Daten im Skript). Nach Änderungen im Skript neu erzeugen –
  direkte Änderungen an den HTML-Dateien werden beim nächsten Lauf überschrieben.
- Normales Scrollen, eigenes Stylesheet `assets/css/pages.css`, Animationen in `assets/js/pages.js`
- Platzhalterbilder in `assets/img/placeholder/` – durch echte Bilder gleichen Namens ersetzen (16:10 bzw. 16:9)

## Startseite: Sektionen per Anker

`#start`, `#haltung`, `#arbeiten`, `#leistungen`, `#ansatz`, `#studio`, `#faq`, `#kontakt` –
jede Sektion hat eine Überschrift (h1/h2). Direktaufruf wie `/#kontakt` öffnet die Sektion, beim Scrollen
folgt die Adresszeile der aktuellen Sektion.

## Unsere Projekte (Laufband)

Die Sektion `#arbeiten` („Unsere Projekte") zeigt auf allen Geräten ein Laufband: drei leicht geneigte Reihen mit 18 verschiedenen Screens (jeder nur in einer Reihe)
aus 7 Projekten, die gegenläufig durchgleiten, ohne Text und ohne Links. Beim Erscheinen zoomen die Kacheln nacheinander herein.

- Bilder: `assets/img/mosaic/<projekt>-<ausschnitt>.webp` (1000×625) und `-500.webp` fürs Handy
- Reihen in `index.html`: jede Reihe enthält ihre 6 Screens zweimal; jede Kachel trägt ihren Abstand als `margin-right`,
  dadurch ist die Verschiebung um -50 % genau eine Runde – die Schleife hat keinen sichtbaren Sprung
- Ränder: Farbverlauf-Flächen (`.marquee::before/::after`) statt CSS-Maske – eine Maske lässt das bewegte Band ständig neu zeichnen (Flackern auf Handys)
- Neigung: `.marquee__wall { transform: rotate(-4deg) … }` in `style.css` (für gerade: `transform: none`)

## Ratgeber, Über uns, 404

- `wissen/` (Übersicht) und `wissen/<slug>/` (Artikel) – Inhalte in `tools/content_wissen.py`, Layout in `tools/build_pages.py`.
  Neuen Artikel als Eintrag in `ARTICLES` ergänzen, dann `python3 tools/build_pages.py` und `sitemap.xml` / `llms.txt` erweitern.
- `ueber-uns/` – Über-uns-Seite mit Person- und AboutPage-Schema (E-E-A-T)
- `404.html` – Netlify liefert sie automatisch für unbekannte URLs aus

## Animierte Produkt-Demos (stageshow)

Die vier Leistungsseiten zeigen im Kopfbereich animierte Produkt-Szenen statt Platzhalterbildern.

- Quellen: `stageshow/demos/akii-*` (React + stageshow-Kit unter `stageshow/kit`, MIT-Lizenz in `stageshow/LICENSE-stageshow`)
- Fertiges Bundle (wird committet, Netlify braucht keinen Build): `assets/stageshow/demos.js` + `demos.css`
- Neu bauen nach Änderungen: `cd stageshow && npm install && npm run build`
- Einbindung: `<div data-stageshow="webdesign">` (bzw. `seo-geo`, `digitale-loesungen`, `apps-saas`) – erzeugt durch `tools/build_pages.py`
- Prüfprotokoll: `stageshow/REHEARSAL.md`

## Haltung: Slot-Walze (Remotion)

Die Sektion `#haltung` nach dem Hero zeigt eine Remotion-Animation: Begriffe rollen wie auf einer Spielautomaten-Walze
(Gutes Design · Zuhören · Verstehen · Maßgeschneidert · Wirkung), alle 2 Sekunden ein neuer Begriff; jede Runde zeigt alle fünf Begriffe einmal in gemischter Folge (nie ein sichtbarer Nachbar; 3-Minuten-Schleife).

- Quelle: `motion/src/Reel.tsx` (Komposition), `motion/src/main.tsx` (Einbindung per `@remotion/player`)
- Bundle (wird committet): `assets/motion/haltung.js` – nur auf der Startseite
- Neu bauen: `cd motion && npm install && npm run build`
- Begriffe ändern: Liste `TERMS` in `Reel.tsx` (die Schleife passt sich an)
- Ohne JavaScript bzw. bis das Skript geladen ist, steht der Text statisch da
- Remotion-Lizenz: für Einzelpersonen und Firmen bis 3 Mitarbeitende kostenlos

## Statistik (Umami Cloud) und Google Search Console

- Umami-Skript im `<head>` aller Seiten (auch im Generator `tools/build_pages.py`): ohne Cookies, zählt nur auf
  `akiistudio.de` (`data-domains`), respektiert „Do Not Track“. Auswertung unter cloud.umami.is.
- Google Search Console: Verifizierung per DNS-TXT-Eintrag bei Namecheap (kein Code auf der Seite nötig),
  Sitemap `https://akiistudio.de/sitemap.xml` einreichen.
