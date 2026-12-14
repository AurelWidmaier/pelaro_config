# Komplettbike-Bilder

Fertige Bilder eines ganzen Bikes. Sie werden im Konfigurator nur angezeigt,
wenn die Auswahl exakt zum Dateinamen passt:

    <rahmen>_<laufräder>_<schaltgruppe>.<png|jpg|jpeg|webp>

Beispiel: `spcycleR088_ent2_er7.png`

Die Kurznamen stehen als `imageKey` in `src/config/parts.ts`:

| Teil | imageKey |
|---|---|
| BXT Pro-145 Aero | `bxtPro145` |
| Spcycle R088 | `spcycleR088` |
| BXT Gravel 135 | `bxtGravel135` |
| BXT Triathlon-219 | `bxtTt219` |
| Velobuild VB-R-268 | `vbR268` |
| Velobuild VB-R-368 Pro AeroTrace | `vbR368ProAerotrace` |
| Velobuild VB-R-177 | `vbR177` |
| Velobuild VB-R-066 | `vbR066` |
| Velobuild GF-003 | `vbGf003` |
| Velobuild Impulse (GF006) | `vbImpulse` |
| Velobuild VB-TT-023 | `vbTt023` |
| Elitewheels ENT 2.0 | `ent2` |
| Elitewheels SLR Gravel | `slr` |
| RUJIXU RD300 Alu | `rujix` |
| Elitewheels AERO TT | `aerott` |
| LTWOO ER7 2x12 | `er7` |
| LTWOO GRT12 1x12 | `grt12` |
| LTWOO R9 2x11 | `r9` |
| Shimano 105 R7100 2x12 | `r7100` |
| LTWOO eR9 TT 2x12 | `er9tt` |
| Velobuild VB-M-097 (MTB) | `vbM097` |
| Elitewheels 29er Carbon MTB | `slrmtb` |
| Duroc Alu-Laufräder Boost | `duroc` |
| LTWOO AX12 1x12 (MTB) | `ax12` |
| Shimano Deore M5100 1x11 | `deore` |

## Unterordner

- `jpg/` – derselbe Build als Foto mit Hintergrund, gleicher Dateiname wie das
  PNG (z. B. `jpg/spcycleR088_ent2_er7.jpg`). Im Konfigurator per Klick oder
  Wischen das zweite Bild; es füllt die ganze Bildfläche.
- `real/<rahmen>/` – echte Fotos, nur nach Rahmen sortiert (siehe `real/README.md`).

Groß-/Kleinschreibung ist egal. Neue Bilder einfach hier ablegen und pushen:
Das Upload-Skript (scripts/upload-r2.mjs) erzeugt daraus automatisch `manifest.json`, die App
kennt das Bild danach ohne Codeänderung. Für neue Teile einen `imageKey`
in `parts.ts` ergänzen.

## Wo die Bilder im Konfigurator erscheinen

- **Schritt 1 (Bike-Typ):** je Typ ein festes Komplettbike, eingetragen in
  `src/config/parts.ts` (`previewRennrad`, `previewGravel`, `previewTimetrial`).
  Dateiname dort exakt wie hier im Ordner schreiben – GitHub Pages unterscheidet
  Groß-/Kleinschreibung (die Suche über `manifest.json` nicht).
- **Schritt Rahmen/Schaltung/Laufräder:** die Einzelteile aus `cdn/parts/`.
- **Ergebnis:** das Bild `<rahmen>_<laufräder>_<schaltgruppe>` aus diesem Ordner,
  per Klick/Wischen das Foto aus `jpg/`. Fehlt es, setzt die Seite das Bike aus
  den Einzelteilen zusammen.

Jede wählbare Kombination braucht beide Dateien. Wählbar sind nur Teile mit
Händler-Link; Platzhalter-Teile (ohne Link) erscheinen nur, solange es für den
Bike-Typ kein echtes Produkt gibt (zurzeit bei keinem Bike-Typ).

## Neues Komplettbike mit Gemini erzeugen

Rohmaterial:

- Einzelteile freigestellt: `cdn/parts/frame/`, `cdn/parts/wheels/`, `cdn/parts/groupset/`
- Vorlage mit Hintergrund: ein vorhandenes Bild aus `jpg/` mit **denselben
  Laufrädern und derselben Schaltgruppe** (nur der Rahmen wird getauscht)
- Format wie die Vorlagen: 1200 × 896 px, Bike seitlich, Kurbel rechts

Ablauf je Kombination:

1. In Gemini zwei Bilder hochladen: zuerst die Vorlage (JPG), dann den neuen Rahmen (PNG).
2. Prompt unten einfügen, Ergebnis als `jpg/<rahmen>_<laufräder>_<schaltgruppe>.jpg` speichern.
3. Freistellen (rembg mit Modell `birefnet-general`; `isnet` verliert Speichen)
   und als PNG mit gleichem Namen hier ablegen.
4. Pushen – der Pages-Workflow aktualisiert `manifest.json`.

Prompt:

```
Image 1 is a photo of a complete road bike. Image 2 is a bare carbon road bike frame set (frame, fork, aero seatpost and integrated one-piece handlebar/stem cockpit).

Replace ONLY the frame, fork, seatpost and handlebar/stem in image 1 with the ones from image 2. The new frame must match image 2 exactly: its tube shapes, seat stays, down tube, integrated cockpit, finish, and no visible brand logos.

Keep EVERYTHING else from image 1 exactly the same and in the same position: the wheels (including rim graphics and spokes), tires, the complete drivetrain (crankset, chainrings, chain, cassette, rear derailleur, front derailleur), the brake calipers and rotors, the shift/brake levers, the saddle and the black bar tape. Same camera angle (pure side view, drivetrain facing the viewer), same scale, same lighting, same background and same image size (1200 x 896).

Photorealistic product photo, sharp, no added text, no watermark, no pedals, no rider.
```

Wenn Gemini Laufräder oder Antrieb verändert:

```
The wheels and drivetrain changed. Keep them pixel-identical to image 1 and only swap the frame, fork, seatpost and cockpit.
```

Wenn der Rahmen nicht stimmt (Rahmenbild nochmal hochladen):

```
The frame does not match. Use the exact frame geometry and integrated cockpit from this image.
```

Kontrolle: Kurbel und Schaltwerk rechts, Kette sauber über Blatt und Kassette,
Bremsscheiben vorne und hinten, keine Schrift oder Wasserzeichen.

**Echte Fotos (`real/`) nie mit KI erzeugen** – die Seite zeigt sie als „in echt“.

## Lokal testen

`npm run dev:local` startet die App mit den Bildern direkt aus `cdn/` – auch
solchen, die noch nicht gepusht sind. Der Dev-Server erzeugt die
`manifest.json`-Dateien dabei selbst. (`npm run dev` nimmt die Bilder von
GitHub Pages.)
