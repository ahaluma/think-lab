# Think Lab: Die Insel des Erfinders

Ein Entdecker-Spiel für Kinder von 7 bis 12 Jahren. Auf jeder Station steht eine Maschine mit einer
versteckten Regel. Das Kind beobachtet, testet, findet die Regel, sagt voraus und wendet sie an, um
ein Rätsel zu lösen. Ziel ist kritisches Denken und Problemlösen in mehreren Schritten, ohne Rechnen.

## Stand: erster Prototyp

Ein Gebiet, das Werkstatt-Dorf, mit fünf Stationen und einer Zahnrad-Brücke:

- **Farbmaschine** (Stufe 1 und 2): ändert Farbe und/oder Form.
- **Türsteher-Frosch** (Stufe 1 und 2): lässt nur manche Dinge durch (eine Eigenschaft, dann UND).
- **Zahnrad-Brücke**: echte Physik. Zahnräder drehen andersrum, Riemen gleich.
- **Maschinen-Kette** auf der Insel: zwei Maschinen hintereinander, das Rätsel muss rückwärts gedacht werden.

An jeder Station: Beobachten → Testen → Bauplan (Regel) → Vorhersage (der Roboter Rix liegt oft falsch) →
Rätsel. Nur das Rätsel ist Pflicht. Die gefundenen Regeln landen im Forscherbuch.

## Starten

```sh
npm install
npm run dev     # Entwicklungsserver
npm test        # Unit-Tests der Logik
npm run build   # statischer Build in dist/, läuft nach dem ersten Besuch offline
```

## Aufbau

```
src/core/      reine Logik ohne Grafik: Zufall, Regel-Verfolgung (hypotheses.js),
               Forscher-Schleife (inquiry.js), Gebiet und Wege (world.js), Speicher
src/rules/     eine Datei pro Regel-Familie: property, gate, gears, chain
src/data/      Gebiete als Daten (werkstatt.js)
src/ui/        Bildschirme (app.js) und Zeichnungen in SVG (draw.js)
public/sw.js   Service Worker: das Spiel läuft nach dem ersten Besuch offline
test/          Vitest
```
