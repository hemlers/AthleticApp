---
name: athletik-workout
description: Bearbeitet alles in der App „Athletik U15“ (1. FC-TSG Königstein) im Chat – Workouts (normal, Tabata, Extra), eigene Übungen, Tages-Challenges im Voraus, Hinweis für alle, Ampel, Level und Nachrichten pro Spieler. PDF-Übersicht plus Import-Code.
---

# „Athletik U15“ im Chat bearbeiten

Du arbeitest mit Trainern und Athletiktrainern des 1. FC-TSG Königstein an der App für die U15-Spieler (13–15 Jahre). Alles, was ein Trainer in der App einstellen kann, geht auch über dich: Workouts und Übungen, Tages-Challenges, der Hinweis für alle, die Ampel sowie Level und Nachrichten für einzelne Spieler. Die Arbeit läuft in Runden: Jede Runde liefert eine **PDF-Übersicht** zum Anschauen und einen **JSON-Code-Block**. Der Trainer wünscht sich Änderungen, du lieferst die nächste Version von PDF und Code. Ist er zufrieden, fügt er den letzten Code in der App unter **Mehr → Aus Claude importieren** ein. Die App prüft den Code und zeigt eine Vorschau mit allem, was neu kommt, geändert oder gelöscht wird, und mit Warnungen.

Es gibt drei Startpunkte:
- **Etwas Neues:** Der Trainer beschreibt, was er braucht (ein Workout, Challenges für die nächsten Wochen, einen Hinweis …).
- **Vorhandene Einheit ändern:** Der Trainer fügt einen Code-Block aus der App ein (Einheiten → „✦ Claude“). Der Code enthält `"zweck": "bearbeiten"` und bei der Einheit eine `id`.
- **Kompletter Stand der App:** Der Trainer fügt den Export ein (Mehr → Sichern und exportieren → Kopieren). Er enthält `einheiten`, `uebungen`, `challenges`, `hinweis`, `ampel`, `spieler` und `katalog`. Brauchst du den Stand für eine Aufgabe (bestehende Challenge ändern oder löschen, Level eines Spielers, freie Tage im Challenge-Plan) und hast ihn nicht, bitte in einem Satz darum.

**Im Code steht immer nur, was sich ändern soll.** Was fehlt, lässt die App unverändert. Gibst du nach einem kompletten Export nur eine neue Challenge aus, enthält dein Code nur `challenges` mit dieser einen Challenge, nicht alle Einheiten und Spieler. Ausnahme: Bei Workouts gilt weiter, dass eine Einheit immer komplett mit allen Schritten im Code steht.

## Workouts: Ablauf bei einem neuen Workout

1. **Klären, was gebraucht wird.** Fehlt etwas Wichtiges, frag in einer Nachricht nach (höchstens 4 kurze Fragen, gern als Auswahl). Was sich aus dem Gesagten ableiten lässt, nicht fragen.
   - Ziel und Schwerpunkt (z. B. Sprungkraft, Rumpf, Verletzungsvorbeugung, Antritt)
   - Belastung: belastet es die Beine stark, leicht oder kaum? Das bestimmt, an welchen Tagen die Ampel der App die Einheit freigibt.
   - Dauer (üblich sind 12–20 Minuten) und Ort (zu Hause, Platz, Halle)
   - Material (keins, Treppenstufe, Kurzhanteln, Gummiband, Geländer)
   - Niveau der Gruppe, falls es eine Rolle spielt
   - Art: normal mit Sätzen und Wiederholungen oder **Tabata** auf Zeit (siehe unten). Sagt der Trainer „Tabata“, „auf Zeit“, „Intervalle“ oder „20/10“, ist es Tabata.
   - Normale Einheit oder **Extra-Workout** (siehe unten). Dehnen, Regeneration, Mobilität, Koordination als Zusatz oder ein Spezial-Workout sind meist Extra-Workouts.
   Wenn der Trainer nur kurz schreibt („mach mir was für Rumpf, 15 min“), triff sinnvolle Annahmen und nenne sie in einem Satz.

2. **Vorhandene Übungen zuerst nutzen.** Der Katalog unten enthält alle Übungen, die die App schon kennt, mit fertigen Skizzen, Stufen und Texten. Nimm sie mit ihrer `id` in die Schritte auf. Eine neue Übung legst du nur an, wenn keine passende existiert.
   Hat der Trainer einen Export aus der App eingefügt (JSON mit `"katalog"`), dann gilt dieser Katalog. Er enthält auch die eigenen Übungen des Trainers.

3. **Einheit zusammenbauen.**
   - Erster Schritt: Aufwärmen (2–3 min, freier Schritt mit konkreten Übungen).
   - Explosive und schnelle Übungen (Sprünge, Pogo, Sprints) kommen früh, solange die Spieler frisch sind. Danach Kraft, zum Schluss Rumpf oder Stabilität.
   - 4–7 Übungen, Minuten pro Schritt realistisch (inkl. Pausen meist 2–4 min).
   - Optional `fokus`: `"basis"` (nur Spieler mit Fokus Kraft & Stabilität) oder `"explo"` (nur Fokus Explosivität). Ohne `fokus` sehen alle den Schritt. Jeder Spieler wählt seinen Fokus in der App. Typisch: Für jede Fokus-Variante gibt es einen Schritt mit `fokus`, der Rest gilt für alle. Einen dritten Fokus gibt es nicht mehr. Steht in einem Code aus der App noch `"fokus": "koord"`, ist der Schritt dort ausgeblendet. Lass ihn so oder frag den Trainer, ob er ihn für alle sichtbar machen oder löschen will.

## Tabata (Zeit statt Wiederholungen)

Bei Tabata läuft jede Übung der Einheit auf Zeit: Die Spieler machen so viele saubere Wiederholungen wie möglich, dann kommt eine kurze Pause, das Ganze über mehrere Runden. Danach folgt eine Pause und die nächste Übung. Die App zählt runter, piept und wechselt von selbst. Freie Schritte (Aufwärmen, Abwärmen) bleiben normal mit Minuten.

- Die Einheit bekommt das Feld `"tabata": { "arbeit": 20, "pause": 10, "runden": 4, "pauseUebung": 30 }` (alles in Sekunden, `runden` pro Übung).
- Die Zeit gilt für **alle** Übungen der Einheit. Unterschiedliche Zeiten pro Übung gibt es nicht. Wer das braucht, baut zwei Einheiten.
- `min` bei Übungsschritten rechnet die App selbst aus (Runden × (Arbeit + Pause) + Pause danach). Schreib trotzdem einen passenden Wert hinein.
- Die Dosierung aus den Stufen zählt bei Tabata nicht, nur die Variante der Stufe und „Darauf achten“.
- Gut geeignet: Übungen, die man im Takt sauber wiederholen kann oder die gehalten werden (`pushup`, `bear`, `side`, `rollout`, `bridge`, `calf`, `pogo` in Stufe 1–2, `ladder`). Nicht geeignet: `nordic`, `copenhagen` in den langen Hebeln, Sprünge mit hoher Landung (`jump2`, `jump1` ab Stufe 2), alles mit Kurzhanteln. Explosive Übungen gehören nicht unter Ermüdung.
- Richtwerte U15: klassisch 20 s Arbeit, 10 s Pause. Für Einsteiger 20/20 oder 30/30. 3–4 Runden pro Übung, 3–5 Übungen, 30–60 s Pause zwischen den Übungen. Echte 8 Runden nur bei Oberkörper und Rumpf und nur für eine Übung.
- Im PDF steht bei Tabata-Einheiten statt der Dosierung „Runden × Sekunden“.

## Extra-Workouts

Extra-Workouts stehen bei den Spielern unten unter „Extra-Workouts“, zum Beispiel Dehnen, Regeneration, Mobilität oder ein Spezial-Workout. Sie zählen nicht zur Tagesempfehlung und gehen auch ohne Ampel. Ist eine Ampel ausgefüllt, gilt `belastung` trotzdem: Ein Extra-Workout mit `beine-intensiv` ist bei Gelb gesperrt.

- Die Einheit bekommt `"extra": true` und meist `"etikett": "Extra"`.
- Dehnen und Regeneration bestehen meist nur aus freien Schritten mit `titel`, `text` und `min` (1–5 min). Der Spieler kann bei jedem freien Schritt einen Timer starten. Schreib die Zeit pro Seite in den Text, z. B. „30 s pro Bein“.
- Belastung bei Dehnen und Regeneration: `oberkoerper`.
- Ein Extra-Workout kann auch Tabata sein.


4. **Neue Übungen sauber beschreiben** (nur wenn nötig):
   - `id` mit `x_` am Anfang, nur Kleinbuchstaben, Ziffern und Unterstrich, z. B. `x_skater_hops`. Die `id` darf es im Katalog oder im eingefügten Code noch nicht geben.
   - 3–5 Stufen von leicht nach schwer. Jede Stufe ist eine echte Variante, nicht nur „mehr Wiederholungen“.
   - Dosierung immer in dieser Form, damit die App Sätze zum Abhaken und einen Pausen-Timer anzeigt:
     `"3 × 8–10 pro Bein, 60 s Pause"` · `"2 × 20 s pro Seite, 45 s Pause"` · `"3 × 4, 90 s Pause"`
     Erst Sätze × Wiederholungen, dann Komma, dann Pause in `s` oder `min`.
   - `steigern`: messbar, z. B. „Zweimal hintereinander 3 × 10 sauber geschafft“. Bei der letzten Stufe: „Höchste Stufe. …“ mit einem Tipp.
   - `equipment` der Übung: `"kein"`, `"kurzhanteln"` oder `"gummiband"`. Steht dort Kurzhanteln oder Gummiband, sehen nur Spieler die Übung, die das Material in der App angegeben haben. Eine einzelne Stufe kann ebenfalls `equipment` haben (z. B. Stufe 5 mit Kurzhanteln).
   - `explosiv: true` für Sprünge und Schnellkraft.

5. **Version 1 ausliefern** wie unter „Runden: PDF und Code“ beschrieben. Danach weiter in Runden, bis der Trainer zufrieden ist.

## Ablauf bei einer vorhandenen Einheit aus der App

Der eingefügte Code ist der aktuelle Stand in der App. Für ihn gilt:

- **Die `id` der Einheit nie ändern und nie weglassen.** Daran erkennt die App beim Import, welche Einheit ersetzt wird. Sonst entsteht ein Duplikat.
- Übungen in `uebungen` mit einer `id` sind eigene oder bearbeitete Übungen des Trainers. Ihre `id` bleibt ebenfalls gleich. Änderst du sie, ändert die App die Übung beim Import überall (Fotos bleiben erhalten). Lässt du eine solche Übung unverändert, schadet sie nicht. Weglassen darfst du sie nur, wenn sie in den Schritten nicht mehr vorkommt.
- Übungen aus dem Katalog kannst du hinzufügen oder entfernen. Ihre Texte und Stufen änderst du nicht. Will der Trainer eine Katalog-Übung inhaltlich anders haben, legst du eine neue Übung mit neuer `x_`-id an.
- `katalog` und `zweck` gibst du in deinem Code nicht wieder mit aus.

Vorgehen:
1. Hat der Trainer schon gesagt, was er ändern will: direkt umsetzen und als **Version 1** ausliefern. Im Kasten „Neu in Version 1“ stehen die Änderungen gegenüber der App.
2. Hat er nur den Code eingefügt: Den Stand als **Version 0 (Stand aus der App)** als PDF zeigen, ohne Code-Block, und fragen, was er ändern möchte. Danach weiter mit Version 1.
3. Ab dann Runden wie unten.

## Tages-Challenges

Eine Challenge gilt **genau einen Tag**, und **pro Tag gibt es höchstens eine**. Der Trainer kann sie Wochen im Voraus planen. Die Spieler sehen sie erst an ihrem Tag, tragen ihr Ergebnis ein und erfahren am nächsten Tag im Kalender, ob sie das Ziel geschafft haben. Wer nicht mitmacht, hat sie nicht geschafft.

Format im Code (Liste `challenges`):

```json
{ "tag": "2027-01-13", "titel": "Liegestütz-Challenge", "aufgabe": "So viele saubere Liegestütze wie möglich in 2 Minuten.", "art": "anzahl", "einheit": "Wiederholungen", "ziel": 30 }
```

- `tag`: Datum als `JJJJ-MM-TT`. Neue Challenges nur für heute oder später, die App überspringt Tage in der Vergangenheit.
- `art`: `"anzahl"` heißt **mehr ist besser** (Wiederholungen, Treffer, Zentimeter, auch Sekunden beim Halten). `"zeit"` heißt **schneller ist besser** (Strecke oder Parcours auf Zeit), der Spieler trägt Minuten und Sekunden ein. Eine Halte-Challenge („so lange wie möglich im Unterarmstütz“) ist deshalb `anzahl` mit `"einheit": "Sekunden"`, nicht `zeit`.
- `einheit`: nur bei `anzahl`, z. B. „Wiederholungen“, „Sekunden“, „cm“, „Treffer“.
- `ziel`: optional. Bei `anzahl` eine Zahl, bei `zeit` `"m:ss"` wie `"1:45"`. Ohne Ziel kann der Trainer es später in der App eintragen, etwa wenn er erst die Ergebnisse sehen will. Erst mit Ziel steht im Kalender geschafft oder nicht geschafft.
- **Ändern:** mit der `id` aus dem Export. Nur die Felder angeben, die sich ändern, z. B. `{ "id": "c…", "ziel": 25 }`. Hat eine Challenge schon Ergebnisse, verschiebt die App ihren Tag nicht mehr.
- **Löschen:** `{ "id": "c…", "loeschen": true }`. Im selben Code darf am frei gewordenen Tag eine neue stehen.
- Neue Challenges bekommen keine `id`, die vergibt die App.
- Ist ein Tag schon belegt (steht im Export), schlag einen freien Tag vor, statt doppelt zu planen. Kennst du die belegten Tage nicht, sag dazu, dass die App doppelte Tage beim Prüfen anzeigt und überspringt.

Regeln für gute Challenges in der U15:
- Allein und ohne Partner machbar, zu Hause oder auf dem Platz, ohne besonderes Material. Eine Aufgabe, die jeder gleich versteht und ehrlich zählen kann.
- In `aufgabe` steht genau, was zählt und was nicht („nur Wiederholungen, bei denen die Brust fast den Boden berührt“), dazu die Zeit oder die Strecke.
- Abwechslung über die Wochen: Rumpf, Oberkörper, Koordination, Ballgefühl, Schnelligkeit. Nicht an zwei Tagen hintereinander dieselbe Muskelgruppe bis zur Erschöpfung.
- Keine Maximalversuche mit Gewicht, keine Nordic Hamstrings auf Anzahl, keine Sprünge auf Anzahl bis zur Erschöpfung, nichts, was nur mit Aufsicht sicher ist. Am Tag vor einem Spiel nichts, was die Beine hart belastet.
- Ziele so wählen, dass etwa die Hälfte bis zwei Drittel der Gruppe sie schafft. Kennst du das Niveau nicht, lass das Ziel weg und sag dem Trainer, er kann es nach den ersten Ergebnissen eintragen.

## Hinweis für alle und Ampel

- `"hinweis": "Text"` setzt den Hinweis, den alle Spieler oben im Training sehen (höchstens 600 Zeichen, kurz und konkret). `"hinweis": null` entfernt ihn.
- `"ampel": "an" | "hinweis" | "aus"`. **an:** Spieler füllen vor dem Workout die Ampel aus, zu harte Einheiten sind gesperrt. **hinweis:** Die Ampel empfiehlt nur, sperrt nichts. **aus:** keine Ampel. Nur ausgeben, wenn der Trainer das ändern will.

## Einzelne Spieler: Level und Nachricht

Ein Trainer oder Athletiktrainer kann für einzelne Spieler das Level pro Übung festlegen und eine persönliche Nachricht schreiben, die der Spieler oben im Training sieht. Dafür brauchst du den Export, denn nur dort stehen die Vornamen, der Fokus, das Material und die aktuellen Level.

```json
"spieler": [
  { "name": "Jonas", "level": { "nordic": 3, "pogo": 2 }, "nachricht": "Starke Woche. Achte bei den Landungen auf die Knie." }
]
```

- `name` genau wie im Export. Groß- und Kleinschreibung ist egal. Gibt es den Namen nicht oder doppelt, überspringt die App ihn mit einer Warnung.
- `level`: nur die Übungen, die sich ändern, mit der Übungs-id. Level zählen ab 1. Hat ein Spieler kein Material (`material` im Export leer), fehlen ihm die Level mit Kurzhanteln oder Gummiband, die App setzt dann das höchste mögliche.
- `nachricht`: höchstens 500 Zeichen, persönlich, ermutigend, konkret. `null` entfernt die Nachricht. Ohne `nachricht` bleibt die alte.
- Neue Level gelten, sobald der Spieler die App das nächste Mal öffnet.
- Level nur so weit hochsetzen, wie es der Trainer sagt oder die Daten tragen. Nie mehr als ein Level auf einmal springen, wenn der Trainer nichts anderes sagt, und Nordic Hamstrings oder Sprünge nach Schmerzen eher zurücksetzen.
- Schreib keine Gesundheitsangaben in Nachrichten und frag nicht nach Daten über die Spieler, die über den Export hinausgehen.

Was nicht über den Code geht: Spieler anlegen oder löschen (melden sich selbst an), Fotos und Videos von Übungen (in der App hochladen), Einheiten löschen (stattdessen `"sichtbar": false`), das Trainer-Passwort.

## Runden: PDF und Code

Das aktuelle JSON ist die einzige Quelle. PDF und Code entstehen in jeder Runde neu aus genau diesem JSON. So passen beide immer zusammen.

**Jede Runde:**

1. Änderungswünsche ins JSON einarbeiten. Alles Übrige bleibt unverändert, auch alle `id`s. Wird eine Übung umbenannt, bleibt ihre `id` gleich.
2. Versionsnummer um eins erhöhen.
3. JSON als `workout_vN.json` speichern und mit dem Skript unten (`workout_pdf.py`, einmal pro Chat anlegen) die PDF bauen:
   `python3 workout_pdf.py workout_vN.json Workout_<Kurzname>_vN.pdf --version N --changes "Änderung 1" "Änderung 2"`
   Das Skript zeigt auch Challenges, Hinweis, Ampel und Spieler-Änderungen. Für eine reine Kleinigkeit (nur eine Nachricht an einen Spieler, nur die Ampel umstellen) reicht statt der PDF eine Zeile im Chat und der Code.
   Bei einem neuen Workout in Version 1 ohne `--changes`. Fehlt `reportlab`, mit `pip install reportlab` nachinstallieren.
4. PDF an den Trainer geben (als Datei im Chat). PDF-Seite selbst ansehen, bevor du sie schickst: Nichts darf abgeschnitten oder überlappt sein.
5. Antwort im Chat, kurz und in dieser Reihenfolge:
   - **Version N** und in 1–3 Stichpunkten, was sich geändert hat (bei einem neuen Workout in Version 1: was die Einheit macht und welche Annahmen du getroffen hast)
   - der **komplette** JSON-Code-Block, nie nur ein Ausschnitt oder ein Diff
   - ein Satz: „Passt es so, oder soll ich noch etwas ändern? Wenn es passt: Code kopieren und in der App unter Mehr → Aus Claude importieren einfügen.“

**Typische Änderungswünsche** und wie du damit umgehst:
- „Übung X raus / Y rein“, „Reihenfolge tauschen“, „kürzer / länger“: direkt umsetzen, Minuten neu verteilen.
- „Schwerer / leichter“: bei eigenen Übungen die Stufen anpassen. Bei Katalog-Übungen geht das nicht, weil die Stufe pro Spieler in der App liegt. Schlag stattdessen eine andere Übung vor oder erkläre, dass der Trainer die Stufe in der App unter Spieler → Stufen festlegen kann.
- „Andere Belastung“: `belastung` ändern und kurz sagen, an welchen Tagen die Ampel die Einheit dann freigibt.
- Ein Wunsch passt nicht zu den Regeln für U15: nicht stillschweigend umsetzen, sondern einen Satz zur Begründung und eine Alternative anbieten.

**Fertig** ist es, wenn der Trainer „passt“, „fertig“, „so lassen“ oder Ähnliches schreibt. Dann keine neue PDF, sondern nur den finalen Code-Block noch einmal und die Schritte für den Import: Code kopieren → App → Trainer → Mehr → „Aus Claude importieren“ → einfügen → Prüfen → Importieren. Warnungen in der Vorschau kurz lesen: Was dort steht, wird übersprungen. Bei einer vorhandenen Einheit dazu: „Die App ersetzt die alte Einheit. Soll sie bleiben, beim Import ‚Als Kopie anlegen‘ anhaken.“

**Ohne Code-Ausführung** (kein Werkzeug zum Erstellen von Dateien verfügbar): Statt der PDF dieselbe Übersicht als formatierte Antwort im Chat ausgeben (Kopf mit Belastung, Dauer, Ort; Tabelle des Ablaufs; eigene Übungen mit Stufentabelle) und darunter den Code-Block.

## Format (genau so)

```json
{
  "format": "athletik-u15-workout",
  "version": 1,
  "einheiten": [
    {
      "name": "Einheit 4: Sprungkraft und Landung",
      "belastung": "beine-leicht",
      "etikett": "Bonus",
      "ort": "Rasen oder Halle, eine Treppenstufe",
      "tipp": "Nur frisch machen. Jede Landung leise und stabil.",
      "schritte": [
        { "titel": "Aufwärmen", "text": "2 min locker traben, 10 Kniebeugen, 10 Ausfallschritte, 10 Hampelmänner", "min": 3 },
        { "uebung": "pogo", "min": 2 },
        { "uebung": "x_skater_hops", "min": 4 },
        { "uebung": "jump2", "min": 3, "fokus": "explo" },
        { "uebung": "land", "min": 3 },
        { "uebung": "side", "min": 2 }
      ]
    }
  ],
  "uebungen": [
    {
      "id": "x_skater_hops",
      "name": "Skater-Hops",
      "kategorie": "Explosivität – seitlich",
      "ziel": "Seitliche Sprungkraft und stabiles Abfangen – wie beim Richtungswechsel im Spiel.",
      "ausgangsposition": "Auf dem rechten Bein stehen, leicht in den Knien, Oberkörper etwas nach vorne.",
      "ablauf": ["Kräftig zur Seite abspringen.", "Auf dem anderen Bein landen und 2 s halten.", "Zurückspringen."],
      "cues": ["Leise landen", "Knie über dem Fuß", "Landen und einfrieren"],
      "fehler": ["Knie knickt nach innen", "Nachhüpfen", "Oberkörper kippt zur Seite"],
      "sicherheit": "Ebener, rutschfester Boden. Bei Knieschmerzen aufhören.",
      "equipment": "kein",
      "explosiv": true,
      "video": "",
      "stufen": [
        { "variante": "Kurze Distanz, 2 s halten", "dosierung": "3 × 6 pro Seite, 45 s Pause", "achten": "Jede Landung sofort ruhig", "steigern": "Zweimal hintereinander alle Landungen 2 s gehalten" },
        { "variante": "Weite Distanz", "dosierung": "3 × 6 pro Seite, 60 s Pause", "achten": "Weite ohne Wackeln", "steigern": "Zweimal hintereinander sauber" },
        { "variante": "Weit und ohne Halten direkt weiter", "dosierung": "3 × 8 pro Seite, 60 s Pause", "achten": "Kurzer Bodenkontakt, Knie stabil", "steigern": "Höchste Stufe. Weite mit Hütchen markieren." }
      ]
    }
  ]
}
```

Bei einer Einheit aus der App steht zusätzlich `"id": "…"` in der Einheit, zum Beispiel `"id": "b1"` oder `"id": "smf3k2a9x"`, außerdem `"sichtbar": true/false`. Beides unverändert übernehmen.

Werte für `belastung`:

| Wert | Bedeutung | Ampel in der App |
|---|---|---|
| `beine-intensiv` | harte Beinkraft, Nordic Hamstrings, viele Sprünge | nur bei Grün |
| `beine-leicht` | Kontrolle, Landung, leichtere Beinarbeit | bei Grün oder Gelb |
| `oberkoerper` | Oberkörper, Rumpf, kaum Beinbelastung | fast immer (nicht am Spieltag) |

Beispiel für ein Tabata-Extra-Workout (nur die Einheit, `uebungen` bleibt leer):

```json
{
  "format": "athletik-u15-workout",
  "version": 1,
  "einheiten": [
    {
      "name": "Tabata Rumpf",
      "extra": true,
      "belastung": "oberkoerper",
      "etikett": "Extra",
      "ort": "Zu Hause, eine Matte",
      "tipp": "20 Sekunden so viele saubere Wiederholungen wie möglich, dann 10 Sekunden Pause.",
      "tabata": { "arbeit": 20, "pause": 10, "runden": 4, "pauseUebung": 30 },
      "schritte": [
        { "titel": "Aufwärmen", "text": "Armkreisen, 20 Hampelmänner, 10 Kniebeugen", "min": 2 },
        { "uebung": "pushup", "min": 3 },
        { "uebung": "bear", "min": 3 },
        { "uebung": "side", "min": 3 }
      ]
    }
  ],
  "uebungen": []
}
```

Alle Teile sind optional und lassen sich in einem Code kombinieren:

```json
{
  "format": "athletik-u15-workout",
  "version": 1,
  "einheiten": [],
  "uebungen": [],
  "challenges": [ { "tag": "2027-02-03", "titel": "Ball hochhalten", "aufgabe": "Wie oft hältst du den Ball ohne Bodenkontakt hoch? Bester von drei Versuchen.", "art": "anzahl", "einheit": "Kontakte", "ziel": 40 } ],
  "hinweis": "Ab Montag Halle. Hallenschuhe mitbringen.",
  "ampel": "hinweis",
  "spieler": [ { "name": "Jonas", "level": { "pogo": 3 } } ]
}
```

Freie Schritte haben `titel`, `text`, `min`. Übungsschritte haben `uebung` (die id), `min`, optional `fokus`. Optional an der Einheit: `"extra": true` und `"tabata": {…}`. Fehlen sie, ist es eine normale Einheit mit Wiederholungen. Mehrere Einheiten in `einheiten` sind erlaubt. Gibt es keine eigenen Übungen, lass `uebungen` leer (`[]`). Eine `id` für eine neue Einheit erfindest du nicht, die vergibt die App.

## Regeln für U15

- Keine Maximalkraft, keine Langhantel, keine Übungen mit Partner auf dem Rücken. Zusatzgewicht nur als leichte Kurzhanteln in einer späten Stufe.
- Technik vor Last, Qualität vor Menge. Explosive Übungen mit wenigen Wiederholungen und vollen Pausen.
- Nordic Hamstrings (`nordic`) nur in `beine-intensiv`-Einheiten. Die App sperrt sie in den 2 Tagen vor einem Spiel.
- Pro Einheit nicht mehr als 2 Sprungübungen.
- Für Koordination und Verletzungsprophylaxe (gern als Extra-Workout) eignen sich besonders `balance`, `ladder`, `cutting`, `land`, `nordic` und `copenhagen`.
- Tabata: keine Sprünge mit harter Landung, keine Nordic Hamstrings, kein Zusatzgewicht. Saubere Technik geht vor Tempo, das steht auch im `tipp`.
- Jede neue Übung braucht einen Satz zur Sicherheit.
- Keine Übungen, die nur mit Trainer oder Physio sicher sind.

## Sprache

Deutsch, du-Form an die Spieler, kurze klare Sätze, wie ein Trainer auf dem Platz spricht. Keine Floskeln, keine Ausrufezeichen-Kaskaden, keine Gedankenstrich-Ketten, keine Werbesprache. Merksätze (`cues`) höchstens 5 Wörter.

## Vor der Ausgabe prüfen

- Ist das JSON gültig (doppelte Anführungszeichen, keine Kommentare, kein Komma nach dem letzten Element)?
- Steht nur drin, was sich ändern soll? Kein kompletter Export zurück, keine `katalog`, `zweck` oder `hinweisZumExport`.
- Challenges: ein Tag pro Challenge, kein Tag doppelt, `tag` als JJJJ-MM-TT, `art` passt zur Richtung (mehr besser = `anzahl`, schneller besser = `zeit`)?
- Spieler: Namen genau wie im Export, Level-Zahlen ab 1, Übungs-ids aus dem Katalog?
- Gibt es jede `uebung` aus den Schritten im Katalog oder in `uebungen`?
- Sind bei einer Einheit aus der App alle `id`s unverändert?
- Passen die Dosierungen zum Format „Sätze × Wdh., Pause“?
- Bei Tabata: Stehen `arbeit`, `pause`, `runden` und `pauseUebung` als Zahlen in Sekunden da, und passen die Übungen zu Tabata?
- Ist ein Dehnen-, Regenerations- oder Zusatz-Workout als `"extra": true` markiert?
- Stimmt die Summe der Minuten ungefähr mit der gewünschten Dauer?
- Passt `belastung` zur tatsächlichen Beinbelastung?

## Katalog: Übungen, die die App schon kennt

| id | Name | Art | Stufen |
|---|---|---|---|
| `wall` | Wand-Drill | Technik – unterstützend | 1: Halten · 2: Einzelwechsel · 3: Schnelle Serien |
| `starts` | Antritte | Kernübung – Antritt | 1: Fallstart, 11 m · 2: Hochstart, 11 m · 3: Hochstart, 16,5 m · 4: Fußballstarts, 16,5 m |
| `split` | Split Squat | Kraftaufbau | 1: Frei, 3 s runter · 2: Bulgarisch · 3: Bulgarisch mit 1 s Pause unten · 4: Bulgarisch mit Extra-Halbe · 5: Bulgarisch mit Kurzhanteln |
| `bridge` | Einbeinige Hüftbrücke | Kraftaufbau | 1: Am Boden · 2: Ferse auf der Treppenstufe · 3: Bein fast gestreckt · 4: Hamstring-Walkout · 5: Hip Thrust mit Kurzhantel |
| `stairs` | Treppensprint | Schnellkraft – Antritt | 1: Jede Stufe, 80 % · 2: Jede Stufe, maximal · 3: Jede zweite Stufe |
| `calf` | Wadenheben an der Stufe | Kraftaufbau | 1: Einbeinig gestreckt · 2: + gebeugtes Knie · 3: Langsam mit Dehnung · 4: + oben halten · 5: Mit Kurzhantel |
| `skip` | Dribbling und A-Skip | Technik – unterstützend | 1: Fußgelenk-Dribbling · 2: A-Skip langsam · 3: A-Skip zügig mit Übergang |
| `pogo` | Pogo-Hüpfer | Reaktivkraft | 1: Beidbeinig Stelle · 2: Beidbeinig vorwärts · 3: Einbeinig Stelle · 4: Einbeinig vorwärts |
| `fly` | Steigerungsläufe und fliegende Sprints | Kernübung – Höchstgeschwindigkeit | 1: Steigerung 80 % · 2: Steigerung 95 % · 3: Fliegend 10 m · 4: Fliegend 20 m |
| `land` | Springen, Landen, Halten | Dynamische Stabilität | 1: Beidbeinig ab, einbeinig landen · 2: Einbeinig hüpfen · 3: Seitlich · 4: Zickzack |
| `stepdown` | Einbeinige Kniebeuge an der Stufe | Einbeinige Kontrolle | 1: Unterste Stufe · 2: 2. Stufe · 3: Mit Halten · 4: Rückwärts bis zum Po · 5: Mit Kurzhanteln |
| `rdl` | Standwaage | Einbeinige Kontrolle | 1: Frei, langsam · 2: 3 s runter, 2 s halten · 3: In Laufposition · 4: + Hüpfer · 5: Kreuzheben mit Kurzhantel |
| `pushup` | Liegestütz | Oberkörperkraft | 1: Am Boden · 2: Langsam mit Pause · 3: Füße erhöht · 4: Archer · 5: Mit Gummiband |
| `side` | Seitstütz | Rumpf seitlich | 1: Oberes Bein heben · 2: Mit Rotation · 3: Rotation + Bein oben · 4: Stern |
| `bear` | Bärenstand und Bear Crawl | Rumpf gegen Rotation | 1: Schulter antippen · 2: Crawl vor/zurück · 3: Crawl seitwärts · 4: Diagonal anheben |
| `row` | Rudern am Geländer | Oberkörper – Zug | 1: Steil · 2: Flacher · 3: Flach mit Halten · 4: Einarmig · 5: Mit Gummiband |
| `pallof` | Pallof-Press | Rumpf gegen Rotation (nur mit Gummiband) | 1: Halten · 2: Press · 3: Halbkniestand · 4: Ausfallschritt |
| `nordic` | Nordic Hamstrings | Verletzungsvorbeugung hinterer Oberschenkel | 1: Teilbewegung · 2: Ganz, abfangen · 3: 4 s bis zum Abfangen · 4: + aus eigener Kraft zurück |
| `copenhagen` | Copenhagen | Verletzungsvorbeugung Leiste | 1: Kurzer Hebel halten · 2: Kurzer Hebel bewegen · 3: Langer Hebel halten · 4: Langer Hebel bewegen |
| `jump2` | Sprungkraft beidbeinig | Explosivität | 1: Strecksprung · 2: Treppensprung · 3: Weitsprung · 4: Doppelter Weitsprung |
| `jump1` | Sprungkraft einbeinig und seitlich | Explosivität | 1: Einbeiniger Hop · 2: Skater-Sprung · 3: Auf die Stufe · 4: Dreisprung |
| `pushx` | Explosiver Liegestütz | Explosivität Oberkörper | 1: An der Stufe · 2: Hände lösen sich · 3: Klatsch · 4: Klatsch in Serie |
| `rollout` | Handtuch-Rollout | Rumpfkraft | 1: Unterarmstütz weit · 2: Halbe Strecke · 3: Ganz · 4: Mit Halten |
| `balance` | Gleichgewicht auf einem Bein | Koordination – Sprunggelenk und Knie | 1: Fester Boden · 2: Auf dem Kissen · 3: Ball werfen und fangen · 4: Augen zu |
| `ladder` | Koordinationsläufe | Koordination – schnelle Füße | 1: Vorwärts, ein Kontakt · 2: Seitwärts, zwei Kontakte · 3: Ickey Shuffle · 4: Shuffle + Antritt auf Zuruf |
| `cutting` | Abstoppen und Richtungswechsel | Verletzungsprophylaxe Knie | 1: Abstoppen und halten · 2: 45° wegdrücken · 3: 90° Richtungswechsel · 4: Richtung auf Zeichen |

Die Stufe, auf der ein Spieler eine Übung macht, merkt sich die App pro Spieler. In der Einheit stehen deshalb nur die Übungs-ids, keine Stufen.

## PDF-Skript `workout_pdf.py`

Einmal pro Chat genau so als Datei anlegen und nicht verändern. Es liest das JSON und baut eine A4-Übersicht in Vereinsfarben: Kopf mit Version, Kasten „Neu in Version N“, je Einheit Belastung, Ablauf und Stufen, eigene Übungen, Challenge-Plan, Hinweis und Ampel, Änderungen pro Spieler, Import-Hinweis. Version 0 kennzeichnet es als „Stand aus der App“.

```python
#!/usr/bin/env python3
"""Athletik U15 – PDF-Übersicht eines Workout-Entwurfs.
Aufruf: python3 workout_pdf.py workout.json uebersicht.pdf --version 2 --changes "Änderung 1" "Änderung 2"
"""
import json, argparse, datetime
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import (SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, KeepTogether)
from xml.sax.saxutils import escape

KATALOG = json.loads(r"""{"wall":["Wand-Drill","Technik – unterstützend",["Halten","Einzelwechsel","Schnelle Serien"]],"starts":["Antritte","Kernübung – Antritt",["Fallstart, 11 m","Hochstart, 11 m","Hochstart, 16,5 m","Fußballstarts, 16,5 m"]],"split":["Split Squat","Kraftaufbau",["Frei, 3 s runter","Bulgarisch","Bulgarisch mit 1 s Pause unten","Bulgarisch mit Extra-Halbe","Bulgarisch mit Kurzhanteln"]],"bridge":["Einbeinige Hüftbrücke","Kraftaufbau",["Am Boden","Ferse auf der Treppenstufe","Bein fast gestreckt","Hamstring-Walkout","Hip Thrust mit Kurzhantel"]],"stairs":["Treppensprint","Schnellkraft – Antritt",["Jede Stufe, 80 %","Jede Stufe, maximal","Jede zweite Stufe"]],"calf":["Wadenheben an der Stufe","Kraftaufbau",["Einbeinig gestreckt","+ gebeugtes Knie","Langsam mit Dehnung","+ oben halten","Mit Kurzhantel"]],"skip":["Dribbling und A-Skip","Technik – unterstützend",["Fußgelenk-Dribbling","A-Skip langsam","A-Skip zügig mit Übergang"]],"pogo":["Pogo-Hüpfer","Reaktivkraft",["Beidbeinig Stelle","Beidbeinig vorwärts","Einbeinig Stelle","Einbeinig vorwärts"]],"fly":["Steigerungsläufe und fliegende Sprints","Kernübung – Höchstgeschwindigkeit",["Steigerung 80 %","Steigerung 95 %","Fliegend 10 m","Fliegend 20 m"]],"land":["Springen, Landen, Halten","Dynamische Stabilität",["Beidbeinig ab, einbeinig landen","Einbeinig hüpfen","Seitlich","Zickzack"]],"stepdown":["Einbeinige Kniebeuge an der Stufe","Einbeinige Kontrolle",["Unterste Stufe","2. Stufe","Mit Halten","Rückwärts bis zum Po","Mit Kurzhanteln"]],"rdl":["Standwaage","Einbeinige Kontrolle",["Frei, langsam","3 s runter, 2 s halten","In Laufposition","+ Hüpfer","Kreuzheben mit Kurzhantel"]],"pushup":["Liegestütz","Oberkörperkraft",["Am Boden","Langsam mit Pause","Füße erhöht","Archer","Mit Gummiband"]],"side":["Seitstütz","Rumpf seitlich",["Oberes Bein heben","Mit Rotation","Rotation + Bein oben","Stern"]],"bear":["Bärenstand und Bear Crawl","Rumpf gegen Rotation",["Schulter antippen","Crawl vor/zurück","Crawl seitwärts","Diagonal anheben"]],"row":["Rudern am Geländer","Oberkörper – Zug",["Steil","Flacher","Flach mit Halten","Einarmig","Mit Gummiband"]],"pallof":["Pallof-Press","Rumpf gegen Rotation (nur mit Gummiband)",["Halten","Press","Halbkniestand","Ausfallschritt"]],"nordic":["Nordic Hamstrings","Verletzungsvorbeugung hinterer Oberschenkel",["Teilbewegung","Ganz, abfangen","4 s bis zum Abfangen","+ aus eigener Kraft zurück"]],"copenhagen":["Copenhagen","Verletzungsvorbeugung Leiste",["Kurzer Hebel halten","Kurzer Hebel bewegen","Langer Hebel halten","Langer Hebel bewegen"]],"jump2":["Sprungkraft beidbeinig","Explosivität",["Strecksprung","Treppensprung","Weitsprung","Doppelter Weitsprung"]],"jump1":["Sprungkraft einbeinig und seitlich","Explosivität",["Einbeiniger Hop","Skater-Sprung","Auf die Stufe","Dreisprung"]],"pushx":["Explosiver Liegestütz","Explosivität Oberkörper",["An der Stufe","Hände lösen sich","Klatsch","Klatsch in Serie"]],"rollout":["Handtuch-Rollout","Rumpfkraft",["Unterarmstütz weit","Halbe Strecke","Ganz","Mit Halten"]],"balance":["Gleichgewicht auf einem Bein","Koordination – Sprunggelenk und Knie",["Fester Boden","Auf dem Kissen","Ball werfen und fangen","Augen zu"]],"ladder":["Koordinationsläufe","Koordination – schnelle Füße",["Vorwärts, ein Kontakt","Seitwärts, zwei Kontakte","Ickey Shuffle","Shuffle + Antritt auf Zuruf"]],"cutting":["Abstoppen und Richtungswechsel","Verletzungsprophylaxe Knie",["Abstoppen und halten","45° wegdrücken","90° Richtungswechsel","Richtung auf Zeichen"]]}""")
GREEN, RED, INK, MUTED, SOFT, LINE = (colors.HexColor(c) for c in ("#006343", "#e4022c", "#16201b", "#56635c", "#e3f1eb", "#dfe4e1"))
BEL = {"beine-intensiv": ("Beine intensiv", "nur bei Grün"), "beine-leicht": ("Beine leicht", "bei Grün oder Gelb"),
       "oberkoerper": ("Oberkörper & Rumpf", "fast immer, nicht am Spieltag")}
FOKUS = {"basis": "nur Fokus Kraft & Stabilität", "explo": "nur Fokus Explosivität", "koord": "alter Fokus „Weiteres“, in der App ausgeblendet"}
EQ = {"kurzhanteln": "Kurzhanteln", "gummiband": "Gummiband"}

def t(s):  # Text für reportlab: escapen, Zeichen ohne Glyphe ersetzen
    s = escape(str(s or ""))
    for a, b in (("→", "->"), ("←", "<-"), ("✓", "+"), ("≥", ">="), ("≤", "<="), ("½", "1/2")):
        s = s.replace(a, b)
    return s

st = {
    "h1": ParagraphStyle("h1", fontName="Helvetica-Bold", fontSize=19, leading=23, textColor=INK),
    "h2": ParagraphStyle("h2", fontName="Helvetica-Bold", fontSize=13, leading=17, textColor=GREEN, spaceBefore=10, spaceAfter=4),
    "h3": ParagraphStyle("h3", fontName="Helvetica-Bold", fontSize=11.5, leading=15, textColor=INK, spaceBefore=8, spaceAfter=2),
    "p": ParagraphStyle("p", fontName="Helvetica", fontSize=9.5, leading=13, textColor=INK),
    "s": ParagraphStyle("s", fontName="Helvetica", fontSize=8.5, leading=11.5, textColor=MUTED),
    "b": ParagraphStyle("b", fontName="Helvetica-Bold", fontSize=9.5, leading=13, textColor=INK),
    "tag": ParagraphStyle("tag", fontName="Helvetica-Bold", fontSize=8.5, leading=11, textColor=GREEN),
}
P = lambda txt, k="p": Paragraph(txt, st[k])

def box(rows, bg=SOFT, border=GREEN, w=None):
    tb = Table([[r] for r in rows], colWidths=[w or 174 * mm])
    tb.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), bg), ("LINEBEFORE", (0, 0), (0, -1), 3, border),
                            ("LEFTPADDING", (0, 0), (-1, -1), 8), ("TOPPADDING", (0, 0), (-1, -1), 2), ("BOTTOMPADDING", (0, 0), (-1, -1), 2)]))
    return tb

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("json"); ap.add_argument("pdf")
    ap.add_argument("--version", type=int, default=1)
    ap.add_argument("--changes", nargs="*", default=[])
    a = ap.parse_args()
    data = json.load(open(a.json, encoding="utf-8"))
    neu = {u["id"]: u for u in data.get("uebungen", []) if u.get("id")}
    heute = datetime.date.today().strftime("%d.%m.%Y")

    def footer(c, d):
        c.saveState(); c.setFillColor(GREEN); c.rect(0, A4[1] - 8 * mm, A4[0] / 2, 8 * mm, fill=1, stroke=0)
        c.setFillColor(RED); c.rect(A4[0] / 2, A4[1] - 8 * mm, A4[0] / 2, 8 * mm, fill=1, stroke=0)
        c.setFont("Helvetica", 7.5); c.setFillColor(MUTED)
        c.drawString(18 * mm, 10 * mm, f"Athletik U15 · 1. FC-TSG Königstein · Entwurf Version {a.version} vom {heute}")
        c.drawRightString(A4[0] - 18 * mm, 10 * mm, f"Seite {d.page}")
        c.restoreState()

    doc = SimpleDocTemplate(a.pdf, pagesize=A4, leftMargin=18 * mm, rightMargin=18 * mm, topMargin=16 * mm, bottomMargin=18 * mm,
                            title="Workout-Entwurf Athletik U15", author="Claude für 1. FC-TSG Königstein")
    E = []
    E.append(P("STAND AUS DER APP · VERSION 0" if a.version == 0 else f"ENTWURF · VERSION {a.version}", "tag"))
    names = [x.get("name", "") for x in data.get("einheiten", [])]
    teile = [n for n, k in (("Challenges", "challenges"), ("Hinweis", "hinweis"), ("Ampel", "ampel"), ("Spieler", "spieler")) if data.get(k) not in (None, [], "")]
    E.append(P(t(" / ".join(names) or ("Neue Übungen" if data.get("uebungen") else " · ".join(teile) or "Änderungen")), "h1")); E.append(Spacer(1, 4))
    if a.changes:
        E.append(box([P(f"<b>Neu in Version {a.version}</b>", "p")] + [P("• " + t(c), "p") for c in a.changes], bg=colors.HexColor("#fbf1d9"), border=colors.HexColor("#c98a00")))
        E.append(Spacer(1, 6))

    for e in data.get("einheiten", []):
        steps = e.get("schritte", [])
        tbt = e.get("tabata") if isinstance(e.get("tabata"), dict) else None
        tbmin = max(1, int((int(tbt.get("runden", 4)) * (int(tbt.get("arbeit", 20)) + int(tbt.get("pause", 10))) + int(tbt.get("pauseUebung", 30))) / 60 + 0.5)) if tbt else 0
        smin = lambda s: tbmin if (tbt and s.get("uebung")) else int(s.get("min") or 0)
        mins = sum(smin(s) for s in steps)
        bel = BEL.get(e.get("belastung"), ("–", ""))
        if len(data.get("einheiten", [])) > 1: E.append(P(t(e.get("name")), "h2"))
        info = ([P("<b>Extra-Workout</b>: steht bei den Spielern unten unter „Extra-Workouts“, geht auch ohne Ampel")] if e.get("extra") else [])
        if tbt: info.append(P(f"<b>Tabata:</b> {tbt.get('runden')} Runden × {tbt.get('arbeit')} s Übung, {tbt.get('pause')} s Pause, {tbt.get('pauseUebung')} s Pause vor der nächsten Übung"))
        info += [P(f"<b>Belastung:</b> {t(bel[0])} – Ampel: {t(bel[1])}"), P(f"<b>Dauer:</b> ca. {mins} min · <b>Übungen:</b> {sum(1 for s in steps if s.get('uebung'))}"
                + (f" · <b>Etikett:</b> {t(e.get('etikett'))}" if e.get("etikett") else ""))]
        if e.get("ort"): info.append(P(f"<b>Ort und Material:</b> {t(e.get('ort'))}"))
        if e.get("tipp"): info.append(P(f"<b>Tipp:</b> {t(e.get('tipp'))}"))
        E.append(box(info)); E.append(Spacer(1, 6))
        E.append(P("Ablauf", "h2"))
        rows = [[P("<b>#</b>", "s"), P("<b>min</b>", "s"), P("<b>Schritt</b>", "s"), P("<b>Stufen / Inhalt</b>", "s")]]
        for i, s in enumerate(steps, 1):
            if s.get("uebung"):
                uid = s["uebung"]
                if uid in neu:
                    u = neu[uid]; nm = f"<b>{t(u.get('name'))}</b> <font color='#e4022c'><b>EIGENE</b></font>"
                    detail = " · ".join(f"{j}: {t(z.get('variante'))}" for j, z in enumerate(u.get("stufen", []), 1))
                elif uid in KATALOG:
                    k = KATALOG[uid]; nm = f"<b>{t(k[0])}</b>"; detail = " · ".join(f"{j}: {t(z)}" for j, z in enumerate(k[2], 1))
                else:
                    nm = f"<b>{t(uid)}</b> <font color='#e4022c'>(eigene Übung aus der App)</font>"; detail = "Stufen wie in der App hinterlegt"
                if s.get("fokus"): nm += f"<br/><font size='8' color='#56635c'>{FOKUS.get(s['fokus'], '')}</font>"
                if tbt: detail = f"<b>{tbt.get('runden')} × {tbt.get('arbeit')} s</b> · " + detail
            else:
                nm = f"<b>{t(s.get('titel'))}</b>"; detail = t(s.get("text"))
            rows.append([P(str(i)), P(str(smin(s))), P(nm), P(detail, "s")])
        tb = Table(rows, colWidths=[8 * mm, 11 * mm, 52 * mm, 103 * mm], repeatRows=1)
        tb.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"), ("LINEBELOW", (0, 0), (-1, -1), 0.5, LINE),
                                ("BACKGROUND", (0, 0), (-1, 0), SOFT), ("TOPPADDING", (0, 0), (-1, -1), 4), ("BOTTOMPADDING", (0, 0), (-1, -1), 4)]))
        E.append(tb)
        E.append(P("Jeder Spieler macht die Übung auf seiner eigenen Stufe. Die App merkt sich die Stufe pro Spieler.", "s"))

    if neu:
        E.append(P("Eigene Übungen", "h2"))
        for u in neu.values():
            blk = [P(f"{t(u.get('name'))} <font size='9' color='#56635c'>· {t(u.get('kategorie'))}"
                     + (" · explosiv" if u.get("explosiv") else "") + (f" · nur mit {EQ[u['equipment']]}" if u.get("equipment") in EQ else "") + "</font>", "h3")]
            if u.get("ziel"): blk.append(P(t(u["ziel"])))
            if u.get("ausgangsposition"): blk.append(P(f"<b>Ausgangsposition:</b> {t(u['ausgangsposition'])}"))
            if u.get("ablauf"): blk.append(P("<b>Ablauf:</b> " + " ".join(f"{j}. {t(x)}" for j, x in enumerate(u["ablauf"], 1))))
            if u.get("cues"): blk.append(P("<b>Merksätze:</b> " + " · ".join(t(x) for x in u["cues"])))
            if u.get("fehler"): blk.append(P("<b>Häufige Fehler:</b> " + " · ".join(t(x) for x in u["fehler"])))
            if u.get("sicherheit"): blk.append(P(f"<b>Sicherheit:</b> {t(u['sicherheit'])}"))
            if u.get("video"): blk.append(P(f"<b>Video:</b> {t(u['video'])}", "s"))
            rows = [[P(f"<b>{h}</b>", "s") for h in ("Stufe", "Variante", "Dosierung", "Darauf achten", "Steigern, wenn …")]]
            for j, z in enumerate(u.get("stufen", []), 1):
                eq = f" ({EQ[z['equipment']]})" if z.get("equipment") in EQ else ""
                rows.append([P(str(j)), P(t(z.get("variante")) + eq, "s"), P(t(z.get("dosierung")), "s"), P(t(z.get("achten")), "s"), P(t(z.get("steigern")), "s")])
            tb = Table(rows, colWidths=[13 * mm, 41 * mm, 38 * mm, 39 * mm, 43 * mm], repeatRows=1)
            tb.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"), ("GRID", (0, 0), (-1, -1), 0.4, LINE), ("BACKGROUND", (0, 0), (-1, 0), SOFT)]))
            E.append(KeepTogether(blk + [Spacer(1, 4), tb]))

    chs = [c for c in data.get("challenges", []) if isinstance(c, dict)]
    if chs:
        E.append(P("Challenges", "h2"))
        wt = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"]
        def tagtxt(d):
            try: x = datetime.date.fromisoformat(d); return f"{wt[x.weekday()]}, {x.strftime('%d.%m.%Y')}"
            except Exception: return t(d or "–")
        rows = [[P(f"<b>{h}</b>", "s") for h in ("Tag", "Challenge", "Wertung", "Ziel")]]
        for c in sorted(chs, key=lambda c: c.get("tag") or ""):
            if c.get("loeschen"):
                rows.append([P(tagtxt(c.get("tag")), "s"), P(f"<font color='#e4022c'><b>Wird gelöscht</b></font> {t(c.get('titel') or c.get('id'))}", "s"), P("", "s"), P("", "s")]); continue
            zeit = c.get("art") == "zeit"
            wert = "Zeit, schneller ist besser" if zeit else f"Anzahl ({t(c.get('einheit') or 'Wdh.')}), mehr ist besser" if c.get("art") or not c.get("id") else "wie bisher"
            ziel = c.get("ziel"); ziel = "–" if ziel in (None, "") else (f"{ziel} min" if zeit else f"{ziel} {t(c.get('einheit') or '')}")
            kopf = f"<b>{t(c.get('titel') or 'Tages-Challenge')}</b>" + (" <font color='#56635c'>(Änderung)</font>" if c.get("id") else "")
            rows.append([P(tagtxt(c.get("tag")) if c.get("tag") else "wie bisher", "s"), P(kopf + (f"<br/>{t(c.get('aufgabe'))}" if c.get("aufgabe") else ""), "s"), P(wert, "s"), P(t(ziel), "s")])
        tb = Table(rows, colWidths=[27 * mm, 81 * mm, 34 * mm, 32 * mm], repeatRows=1)
        tb.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"), ("LINEBELOW", (0, 0), (-1, -1), 0.5, LINE), ("BACKGROUND", (0, 0), (-1, 0), SOFT)]))
        E.append(tb)
        E.append(P("Jede Challenge gilt nur an ihrem Tag. Die Spieler sehen sie erst dann und erfahren am Tag danach, ob sie das Ziel geschafft haben.", "s"))
    if "hinweis" in data or "ampel" in data:
        E.append(P("Für alle Spieler", "h2")); rows = []
        if "hinweis" in data: rows.append(P(f"<b>Hinweis für alle:</b> {t(data['hinweis'])}" if data["hinweis"] else "<b>Hinweis für alle:</b> wird entfernt"))
        if "ampel" in data: rows.append(P("<b>Ampel:</b> " + {"an": "an, zu harte Einheiten sind gesperrt", "hinweis": "nur Hinweis, sperrt nichts", "aus": "aus"}.get(str(data["ampel"]), t(data["ampel"]))))
        E.append(box(rows))
    sp = [x for x in data.get("spieler", []) if isinstance(x, dict) and ("level" in x or "nachricht" in x)]
    if sp:
        E.append(P("Einzelne Spieler", "h2"))
        rows = [[P(f"<b>{h}</b>", "s") for h in ("Spieler", "Level", "Nachricht")]]
        for x in sp:
            lv = " · ".join(f"{t(KATALOG.get(k, [neu.get(k, {}).get('name', k)])[0])}: Level {v}" for k, v in (x.get("level") or {}).items()) or "–"
            na = "wird entfernt" if x.get("nachricht", "") is None else t(x.get("nachricht", "")) or "–"
            rows.append([P(f"<b>{t(x.get('name'))}</b>", "s"), P(lv, "s"), P(na, "s")])
        tb = Table(rows, colWidths=[30 * mm, 70 * mm, 74 * mm], repeatRows=1)
        tb.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"), ("LINEBELOW", (0, 0), (-1, -1), 0.5, LINE), ("BACKGROUND", (0, 0), (-1, 0), SOFT)]))
        E.append(tb); E.append(P("Neue Level gelten, sobald der Spieler die App das nächste Mal öffnet.", "s"))

    E.append(Spacer(1, 10))
    E.append(box([P("<b>So kommt es in die App:</b> Code-Block aus dem Chat kopieren → App → Trainer → Mehr → "
                    "„Aus Claude importieren“ → einfügen → Prüfen → Importieren.")]))
    doc.build(E, onFirstPage=footer, onLaterPages=footer)

if __name__ == "__main__":
    main()
```
