# Yantra

Ein Rätselspiel für Kinder von 7 bis 12 Jahren, für das Handy gebaut, im Browser, auch offline.
Auf einer Insel stehen die Maschinen eines verschwundenen Erfinders still. Das Kind findet selbst
heraus, wie Zahnräder, Riemen und Übersetzungen funktionieren, plant eine Maschine, sagt voraus,
was passiert, kurbelt, und sucht den Fehler, wenn es nicht klappt. Ziel: kritisches Denken und
Problemlösen in mehreren Schritten. Rechnen kommt vor, wo die Situation es braucht.

## Stand: die Zahnrad-Bucht

Zehn Rätsel, nur auf Deutsch:

| # | Rätsel | Art | Was das Kind herausfindet |
| --- | --- | --- | --- |
| 1 | Die Lücke | Bauen | Zahnräder, die sich berühren, drehen sich mit |
| 2 | Haken hoch | Bauen | Der Nachbar dreht andersrum (Notizbuch) |
| 3 | Zwei Kräne | Bauen | Eine Kurbel, zwei Richtungen: vorher durchdenken |
| 4 | Der lange Riemen | Bauen | Ein Riemen dreht gleich herum (Notizbuch) |
| 5 | Schneller Kran | Bauen | Kleines Rad am Ende dreht schneller (Notizbuch) |
| 6 | Die Hafenuhr | Rückwärts | 24 Zähne treiben 8 Zähne: 3×. Räder in der Mitte ändern das Tempo nicht (Notizbuch) |
| 7 | Was ist kaputt? | Fehlersuche | Nur ein Teil darf getauscht werden |
| 8 | Rix irrt sich | Beweis | Eine Behauptung mit einem Versuch widerlegen |
| 9 | Die verschlossene Kiste | Detektiv | Aus Beobachtungen erschließen, was verborgen ist |
| 10 | Die Meisterprüfung | Bauen | Zwei Kräne, Richtung und Tempo, Riemen und Räder |

Vor jedem Start sagt das Kind voraus, was passiert. Klappt es nicht, markiert das Spiel die Kette
bis zur Stelle, die vom Ziel abweicht. Das Notizbuch hält die Vermutungen des Kindes fest: Bleistift,
bis ein gelöstes Rätsel sie bestätigt (Tinte) oder widerlegt (rot, zum Ändern). Die Versuchsecke
ist ein freies Spielfeld ohne Ziel.

## Starten

```sh
npm install
npm run dev     # Entwicklungsserver
npm test        # Tests: Simulation, Regeln des Spielfelds, jedes Rätsel mit seiner Lösung
npm run build   # statischer Build in dist/, läuft nach dem ersten Besuch offline
```

## Aufbau

```
src/sim/       die Zahnrad-Simulation: exakte Brüche, Drehrichtung, Übersetzung, Klemmen
src/game/      was das Kind auf dem Spielfeld darf (board.js) und das Notizbuch
src/data/      die Rätsel der Zahnrad-Bucht als Daten, jedes mit einer Referenzlösung
src/i18n/      alle Texte; de.js jetzt, en.js und ne.js später mit denselben Schlüsseln
src/ui/        Bildschirme (app.js), Spielfeld als SVG (boardsvg.js), Speicher
public/sw.js   Service Worker für den Offline-Betrieb
test/          Vitest
```

Die Simulation läuft in festen Schritten und rechnet mit Brüchen: gleiche Maschine, gleiches
Ergebnis. Nur so kann ein Kind fair vorhersagen.
