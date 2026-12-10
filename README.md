# Numbrix

Ein Zahlenpfad-Puzzle für den Browser. Die Zahlen liegen schon auf dem Feld.
Du verbindest sie der Reihe nach. Am Ende muss jedes Feld gefüllt sein.

Es gibt zwei Spielmodi:

- **Klassisch:** ein flaches Feld mit 12 Leveln.
- **Würfel:** sechs Flächen auf einem drehbaren Würfel. Der Pfad läuft über die
  Würfelkanten von Fläche zu Fläche. Auch hier baut der Bot neue Level.

**Live spielen:** https://midnightsky14.github.io/numbrix/

![Tab-Icon: Feld mit der Zahl 1](public/favicon.svg)

## Regeln

- Starte auf der **1** und ziehe weiter: 2, 3, 4 … bis zur höchsten Zahl.
- Du gehst nur waagerecht und senkrecht. Keine Diagonale.
- **Barrikaden** liegen zwischen zwei Feldern. Du kannst sie nicht überqueren.
- Jedes Feld muss gefüllt sein. Kein Quadrat bleibt offen.
- Die höchste Zahl muss am Ende des Pfades liegen.
- Du gewinnst, wenn der Pfad auf der letzten Zahl endet und alle Felder voll sind.

Jedes Level ist mit einem echten Hamilton-Pfad gebaut. Darum ist jedes Level lösbar.

Im Würfel-Modus gelten dieselben Regeln. Zwei Felder sind auch dann Nachbarn,
wenn sie über eine Würfelkante aneinander liegen. An den Ecken des Würfels
treffen drei Flächen zusammen. Dort sind die drei Eckfelder paarweise Nachbarn.

## Funktionen

- **12 feste Level**, von 6×6 bis 8×8. Die Barrikaden werden von Level zu Level mehr.
- **Würfel-Modus:** ein drehbarer Würfel mit sechs Flächen (3×3 oder 4×4 je Fläche).
  Der Joystick dreht den Würfel, Ziehen neben dem Würfel auch. Über die Kacheln
  ziehst du den Pfad mit dem Finger oder der Maus.
  Der Pfad erscheint als violette „Schlange“ über die Flächen, ohne Zahlen.
- **Bot:** Der Knopf `✦ Bot` baut immer neue, lösbare Level – im Feld und auf dem Würfel.
- **Stoppuhr:** Sie startet beim ersten Zug und stoppt beim Sieg. Die Zeit steht im Sieg-Fenster.
- **Tipp:** Violette Felder zeigen Züge, die den Rest nicht verbauen. Auf dem
  Würfel folgt der Tipp dem eingebauten Lösungspfad.
- **Undo und Leeren:** Nimm Züge zurück oder starte das Level neu.
- **Status:** Das Spiel zeigt „Lösung möglich" oder „Festgefahren".
- **Tastatur:** Die Pfeiltasten setzen die nächste Zahl.
- **4 Sprachen:** Deutsch, English, Français, Русский.
- **Gespeichert:** Sprache und gelöste Level liegen im `localStorage`.

## Starten

```bash
npm ci
npm run dev
```

Der Dev-Server läuft dann auf http://localhost:5173.

## Befehle

| Befehl | Wirkung |
| --- | --- |
| `npm run dev` | Dev-Server starten |
| `npm run build` | Typprüfung und Produktions-Build nach `dist/` |
| `npm run preview` | Build lokal ansehen |
| `npm run gen:levels` | Die 12 Level neu bauen und prüfen |
| `npm run build:pages` | Build für GitHub Pages (Basispfad `/numbrix/`) |

## Level-Erzeugung

`scripts/gen-levels.mjs` beschreibt die 12 Level: Größe, Anzahl der Barrikaden
und Anzahl der vorgegebenen Zahlen. Der Generator in `src/game/generator.js`
baut zuerst einen Hamilton-Pfad. Dann setzt er die Zahlen als Wegpunkte auf
diesen Pfad und sperrt einige Kanten als Barrikaden.

`src/game/hamiltonian.js` enthält den Solver. Er prüft jedes Level: Es muss
lösbar sein. Die Ergebnisse liegen in `src/data/levels.json`.

Der Bot im Spiel nutzt denselben Generator mit Zufallswerten. Darum ist jedes
Bot-Level lösbar.

## Projektstruktur

```text
src/
  App.tsx            Bildschirmwechsel, Modus, Sprache, gelöste Level, Bot
  Home.tsx           Startbildschirm mit Modus-Auswahl
  Game.tsx           Spielfeld, Züge, Stoppuhr, Sieg-Fenster
  CubeBoard.tsx      Drehbarer Würfel mit sechs Flächen
  i18n.ts            Texte in vier Sprachen
  levels.ts          Lädt die Level aus src/data/levels.json
  styles.css         Dunkles Violett/Magenta-Theme
  data/levels.json   Die 12 festen Level
  game/generator.js  Level-Generator (gemeinsam mit dem Bot)
  game/cube.js       Würfel-Geometrie und Würfel-Level
  game/hamiltonian.js Solver und Prüfung
scripts/
  gen-levels.mjs     Baut und prüft die Level
  verify-levels.mjs  Prüft die Level in src/data/levels.json
public/
  favicon.svg        Tab-Icon: Feld mit der Zahl 1
```

## Veröffentlichen

Die Seite liegt auf GitHub Pages und wird aus dem Branch `gh-pages` geladen.

```bash
npm run build:pages
```

Dann den Inhalt von `dist/` in den Branch `gh-pages` legen und pushen.
Die Datei `.nojekyll` muss dabei sein.

## Technik

- React 18 und TypeScript
- Vite 5
- Keine weiteren Laufzeit-Abhängigkeiten
