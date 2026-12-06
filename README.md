# Berlin & IFA 2027 – Geburtstags-Reisewebsite & QR-Karte

Dieses Projekt enthält eine mobile-optimierte Reise-Website für euren Geburtstagstrip nach Berlin (03.–05. September 2027) sowie eine druckfertige Geburtstagskarte mit integriertem QR-Code-Generator.

## Enthaltene Dateien

- `index.html` – Die Haupt-Website (Reise-Übersicht, Countdown, An-/Abreise, IFA 2027 Eckdaten, 4 Unterkunftsoptionen, Wochenend-Plan, Tipps, Checkliste & Wunsch-Zusammenfassung)
- `karte.html` – Druckfertige Geburtstagskarte & QR-Code-Generator (Postkarte A6 oder Klappkarte A5 → A6)
- `css/style.css` – Design-System inklusive Drucklayout (`@media print`)
- `js/app.js` – Countdown, Favoriten-Auswahl (`localStorage`), Checkliste, WhatsApp-/Kopier-Funktion & Konfetti
- `js/karte.js` – Live-Vorschau, QR-Code-Erzeugung (SVG) & PNG-Download (1000×1000 px)

---

## So geht’s in 3 Schritten

### 1. Website lokal ansehen
Öffne die Datei `index.html` einfach per Doppelklick in deinem Browser, um alles vorab zu prüfen.

### 2. In 60 Sekunden kostenlos online stellen
Damit der QR-Code auf der Geburtstagskarte später von jedem Smartphone aus funktioniert, muss die Seite unter einer öffentlichen `https://`-Adresse erreichbar sein. Zwei kostenlose und schnelle Wege:

- **Option A – Netlify Drop (am schnellsten, ohne Code-Tools):**
  1. Öffne [https://app.netlify.com/drop](https://app.netlify.com/drop) im Browser.
  2. Ziehe den gesamten Ordner `berlin-ifa-2027` per Drag & Drop in das Upload-Feld.
  3. Nach wenigen Sekunden erhältst du deine fertige `https://...netlify.app`-Adresse (optional kannst du unter *Site settings* einen schöneren Namen vergeben).

- **Option B – GitHub Pages:**
  1. Lade den Inhalt dieses Ordners in ein neues GitHub-Repository hoch.
  2. Aktiviere unter **Settings → Pages** den Branch `main` (Root `/`).
  3. Nach ca. 1 Minute ist die Seite unter `https://<dein-name>.github.io/<repo-name>/` erreichbar.

### 3. Geburtstagskarte mit QR-Code drucken
1. Öffne `karte.html` (entweder lokal oder direkt über deine neue Online-URL `.../karte.html`).
2. Trage im Feld **„Website-URL für den QR-Code“** deine Live-Adresse ein (wenn du `karte.html` direkt online öffnest, wird die URL automatisch vorausgefüllt).
3. Passe Anrede, persönlichen Text, Absender und Kartenformat (**Postkarte A6** oder **Klappkarte A5 → A6**) an.
4. Klicke auf **„Karte drucken / als PDF speichern“** (oder lade mit **„QR-Code als PNG herunterladen“** nur die QR-Grafik für ein eigenes Designprogramm herunter).
5. Scanne den gedruckten QR-Code einmal kurz mit deiner eigenen Handy-Kamera, um zu prüfen, dass er direkt auf deine Seite führt. Viel Spaß beim Verschenken! 🎉
