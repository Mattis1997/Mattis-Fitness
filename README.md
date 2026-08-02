# Mattis Fitness

Persönliche Ernährungs-, Sport- und Fitness-Tracking-App mit Diagrammen und einer
morgendlichen Erinnerung an Tagesplan und To-Dos. React + TypeScript + Vite,
als installierbare PWA. Alle Daten werden ausschließlich lokal im Browser
(IndexedDB) gespeichert, es gibt kein Backend.

## Funktionen

- **Übersicht**: Tagesplan, To-Dos und die wichtigsten Trends auf einen Blick
- **Ernährung**: Mahlzeiten mit Kalorien/Makros protokollieren, Verlauf als Diagramm
- **Sport**: Trainingseinheiten erfassen, Wochenvolumen als Diagramm
- **Körper**: Gewicht, Körperfett, Ruhepuls, Taillenumfang im Verlauf
- **Tagesplan & To-Dos**: Termine planen, To-Dos abhaken, wiederkehrende To-Dos
  nach Wochentag
- **Einstellungen**: Morgendliche Push-Erinnerung an Tagesplan/To-Dos aktivieren

### Hinweis zur Erinnerung

Da bewusst kein Server eingesetzt wird, gibt es keine Garantie für eine Zustellung
zur exakten Uhrzeit bei geschlossener App. Auf Chrome/Edge als installierte App
wird "Periodic Background Sync" genutzt; ansonsten erscheint die Erinnerung, sobald
die App das nächste Mal geöffnet wird.

## Entwicklung

```bash
npm install
npm run dev      # Entwicklungsserver
npm run build    # Produktions-Build (inkl. Service Worker)
npm run lint     # Oxlint
```
