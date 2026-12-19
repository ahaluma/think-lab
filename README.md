# Yantra

Ein Rätselspiel für Kinder von 7 bis 12 Jahren, für das Handy gebaut, im Browser, auch offline.
Auf einer Insel stehen die Maschinen eines verschwundenen Erfinders still. Das Kind findet selbst
heraus, wie Zahnräder, Riemen und Übersetzungen funktionieren, plant eine Maschine, sagt voraus,
was passiert, kurbelt, und sucht den Fehler, wenn es nicht klappt. Ziel: kritisches Denken und
Problemlösen in mehreren Schritten. Rechnen kommt vor, wo die Situation es braucht.

## Inseln

Das Spiel besteht aus Inseln, eine nach der anderen und jede etwas schwerer. Die nächste Insel
taucht auf, wenn auf der vorherigen alle Maschinen laufen (`src/data/world.js`).

| Insel | Schwierigkeit | Stationen |
| --- | --- | --- |
| 1. Zahnrad-Bucht | leicht | 4 Zahnrad-Rätsel, 4 Geheimnis-Maschinen (Farbe oder Form, Frosch mit einer Regel) |
| 2. Uhrturm-Insel | mittel | 6 Zahnrad-Rätsel (Übersetzung, Fehlersuche, Beweis, Detektiv, Finale), 3 Geheimnis-Maschinen (Farbe und Form, Frosch mit UND, zwei Maschinen hintereinander) |
| 3. Hebel-Hügel, 4. Wasserwerk, 5. Sternwarte | | kommen noch |

Die Geheimnis-Maschinen kommen aus dem Think Lab (`src/riddle/`): beobachten, testen, Bauplan
schreiben, vorhersagen, Rätsel lösen. Jede Maschine wird beim Öffnen neu ausgewürfelt; die Tests
prüfen für viele Zufallswerte, dass sich die Regel immer finden und das Rätsel immer lösen lässt.

## Die Zahnrad-Rätsel

Zehn Rätsel, nur auf Deutsch:

| # | Rätsel | Art | Was das Kind herausfindet |
| --- | --- | --- | --- |
| 1 | Pip im Wasser | Bauen | Zahnräder, die sich berühren, drehen sich mit |
| 2 | Mos Netz | Bauen | Der Nachbar dreht andersrum (Notizbuch) |
| 3 | Zwei Schätze | Bauen | Eine Kurbel, zwei Richtungen: vorher durchdenken |
| 4 | Gundula in Not | Bauen | Ein Riemen dreht gleich herum (Notizbuch) |
| 5 | Schnell aufs Schiff | Bauen | Kleines Rad am Ende dreht schneller (Notizbuch) |
| 6 | Die Mittagsglocke | Rückwärts | 24 Zähne treiben 8 Zähne: 3×. Räder in der Mitte ändern das Tempo nicht (Notizbuch) |
| 7 | Die müde Glocke | Fehlersuche | Nur ein Teil darf getauscht werden |
| 8 | Rix irrt sich | Beweis | Eine Behauptung mit einem Versuch widerlegen |
| 9 | Die verschlossene Kiste | Detektiv | Aus Beobachtungen erschließen, was verborgen ist |
| 10 | Das große Finale | Bauen | Zwei Kräne, Richtung und Tempo, Riemen und Räder |

Jedes Rätsel ist eine kleine Geschichte im Hafen: Papagei Pip ist ins Wasser gefallen, die Ziege
Gundula sitzt im Boot fest, die Mittagsglocke soll dreimal läuten. Über dem Spielfeld zeigt eine
Bühne, was die Maschine wirklich tut: Der Kran hebt die Ladung bis zur Fahne, dreht er falsch herum,
macht es Platsch. Die Glocke läutet hörbar, das Kind zählt mit. Für jedes Rätsel gibt es bis zu drei
Sterne (gelöst, richtig vorhergesagt, beim ersten Kurbeln). Die Karte ist eine gezeichnete Insel,
gelöste Maschinen drehen sich. Alle Geräusche entstehen im Browser (Web Audio), ohne Dateien.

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
src/riddle/    die Geheimnis-Maschinen aus dem Think Lab: Regeln, Hypothesen, Forscher-Schleife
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
