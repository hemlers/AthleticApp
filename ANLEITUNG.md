# Athletik U15 online stellen

> **Die App läuft schon?** Dann auf GitHub alle Dateien aus diesem Ordner hochladen und ersetzen, nur `config.js` weglassen (deine eingetragenen Supabase-Werte bleiben so erhalten). Danach `supabase.sql` einmal im SQL Editor ausführen, das schadet nie und ergänzt fehlende Teile.
>
> Hast du unter „Einheiten“ schon etwas geändert, fehlen dort die neuen Schritte für den Fokus Koordination. Füge sie im Editor hinzu (Übung wählen, „Nur Fokus Koordination“) oder setze die Einheiten auf den Ursprungsplan zurück.

Du brauchst etwa 20 Minuten und zwei kostenlose Konten: Supabase (Datenbank) und GitHub (Webseite). Programmieren musst du nicht, nur kopieren und klicken.

## Was in diesem Ordner liegt

| Datei | Wofür |
|---|---|
| `index.html`, `app.js`, `uebungen.js` | die App selbst |
| `config.js` | hier kommen deine zwei Supabase-Werte rein |
| `supabase.sql` | legt die Datenbank an |
| `wappen.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`, `manifest.json`, `sw.js` | Wappen, App-Symbol, Offline-Betrieb |
| `athletik-workout.zip`, Ordner `skill` | der Claude-Skill für die Trainer |
| `ANLEITUNG.md` | diese Anleitung |

---

## Schritt 1: Supabase-Projekt anlegen

1. Auf **supabase.com** mit GitHub oder E-Mail registrieren.
2. **New project** klicken. Name zum Beispiel `athletik-u15`, ein Datenbank-Passwort vergeben (irgendwo notieren, die App braucht es nicht), Region **Frankfurt (eu-central-1)**.
3. Ein, zwei Minuten warten, bis das Projekt fertig ist.

## Schritt 2: Datenbank einrichten

1. Die Datei `supabase.sql` mit einem Texteditor öffnen.
2. In der Zeile mit `HIER-DEIN-TRAINER-PASSWORT` dein Trainer-Passwort eintragen (mindestens 8 Zeichen, die Anführungszeichen bleiben stehen).
3. In Supabase links auf **SQL Editor** → **New query**.
4. Den kompletten Inhalt der Datei einfügen und **Run** drücken. Unten sollte „Success“ stehen.

Das Skript kannst du später noch einmal laufen lassen, ohne dass Spielerdaten verloren gehen. Das Passwort bleibt dabei das alte, ändern geht in der App im Trainer-Bereich.

## Schritt 3: config.js ausfüllen

1. In Supabase auf **Project Settings** (Zahnrad) → **API** bzw. **API Keys**.
2. **Project URL** kopieren und in `config.js` bei `url` einsetzen.
3. Den **anon public** Key (oder den **Publishable key**, beginnt mit `sb_publishable_`) kopieren und bei `key` einsetzen.

Den **service_role** bzw. **secret** Key niemals verwenden, der gehört nicht in die App.

So sieht es danach etwa aus:

```js
window.APP_CONFIG = {
  url: "https://abcdefgh.supabase.co",
  key: "sb_publishable_xxxxxxxxxxxx"
};
```

## Schritt 4: Auf GitHub hochladen

1. Auf **github.com** einloggen, oben rechts **+** → **New repository**.
2. Name zum Beispiel `athletik-u15`, **Public** auswählen, **Create repository**.
3. Auf der leeren Seite den Link **uploading an existing file** anklicken.
4. Alle Dateien aus diesem Ordner (nicht den Ordner selbst) ins Fenster ziehen, unten **Commit changes**.

## Schritt 5: GitHub Pages einschalten

1. Im Repository auf **Settings** → links **Pages**.
2. Bei **Source**: „Deploy from a branch“, Branch **main**, Ordner **/ (root)**, **Save**.
3. Nach ein bis zwei Minuten steht oben die Adresse, etwa `https://deinname.github.io/athletik-u15/`.

Diesen Link schickst du an Spieler und Eltern. Auf dem Handy im Browser öffnen und über **Teilen → Zum Home-Bildschirm** wie eine App ablegen.

---

## So funktioniert die App

**Für Spieler:** Drei Bereiche unten. **Training**: kurzer Check (eine Frage pro Bildschirm, gilt den ganzen Tag), danach genau eine Empfehlung mit „Einheit starten“. Die Einheit läuft im Vollbild, die Knöpfe sitzen unten im Daumenbereich. **Übungen**: alle Übungen mit Suche. **Ich**: Fokus, Equipment, Logbuch, Kraft-Check, Regeln, Abmelden.

**Drei Schwerpunkte:** Kraft (Vereinsgrün), Explosiv (Vereinsrot) und ein dritter Fokus in Gold, der standardmäßig „Weiteres“ heißt. Name und Beschreibung legst du unter Mehr → „Dritter Fokus“ fest, welche Übungen dazugehören in den Einheiten (Schritt → „Nur Fokus …“). Zurzeit stecken dort Koordination und Verletzungsprophylaxe.

**Spieler** tippen ihren Vornamen ein. Damit ist das Konto angelegt, alles wird unter diesem Namen gespeichert. Das Handy merkt sich den Namen, beim nächsten Öffnen geht es direkt los. Ohne Internet läuft die App weiter, die Einträge werden hochgeladen, sobald wieder Netz da ist (Anzeige oben: grün = gespeichert, gelb = wird gespeichert, rot = offline). Gibt es einen Vornamen doppelt, hängt man den ersten Buchstaben vom Nachnamen an („Max M.“).

**Eltern** sehen die komplette App und können alles ausprobieren. Gespeichert wird nichts, nach dem Schließen ist alles weg.

**Trainer** melden sich nur mit dem Passwort an. Unten gibt es fünf Bereiche:

- **Übersicht:** Oben steht „Heute“ mit allem, was gerade wichtig ist: wer Schmerzen gemeldet hat, ob eine Tages-Challenge läuft (sonst direkt eine starten) und wie viele Einheiten sichtbar sind. Jeder Eintrag führt mit einem Tipp dorthin. Darunter folgen die Zahlen der Woche und die Spieler als Liste oder im Vergleich. Pro Spieler gibt es: persönliche Nachricht, Stufen festlegen, Logbuch, Challenges, Selbsttest, Profil löschen.
- **Einheiten:** Getrennt nach „Für Spieler sichtbar“ und „Ausgeblendet“. Mit dem Schalter blendest du eine Einheit ein oder aus. So können im Hintergrund 20 Einheiten liegen, und die Spieler sehen nur die zwei, die du gerade freigibst. Neue Einheiten starten ausgeblendet. Bearbeiten über den großen Knopf; mit Claude ändern, kopieren und verschieben über die drei Punkte.
- **Challenge:** Tages-Challenges anlegen und Ergebnisse vergleichen.
- **Übungen:** Texte, Merksätze, Stufen, Video-Link und Fotos ändern oder neue Übungen anlegen. Fotos ersetzen die Skizze. „Original“ setzt eine bearbeitete Übung zurück.
- **Mehr:** Hinweis für alle, Workouts aus Claude importieren, Claude-Skill, dritter Fokus, Sicherung, Konto und Passwort.

Unter Mehr → Konto → „Als Spieler ansehen“ siehst du die App so wie ein Spieler, ohne dass etwas gespeichert wird.

## Workouts mit Claude bauen und ändern

**Einmal einrichten (jeder Trainer für sich):** In der App unter Trainer → Mehr → „Claude-Skill für alle Trainer“ die ZIP-Datei herunterladen und nicht entpacken. In Claude unter Einstellungen → Funktionen „Code-Ausführung und Dateierstellung“ einschalten. Dann Anpassen → Fähigkeiten → **+** → „Fähigkeit erstellen“ → „Fähigkeit hochladen“ und die ZIP auswählen.

**Neues Workout:**
1. In einem neuen Claude-Chat schreiben, zum Beispiel: „Nutze den Skill athletik-workout: 15 Minuten Rumpf und Landung, zu Hause, ohne Material.“
2. Claude schickt Version 1: PDF-Übersicht und Code-Block.
3. Änderungen einfach dazuschreiben („Seitstütz raus, Copenhagen rein“). Claude schickt Version 2, 3 … jeweils mit neuer PDF und neuem Code.
4. Wenn es passt: den letzten Code-Block kopieren → App → Trainer → Mehr → „Workout aus Claude importieren“ → einfügen → Prüfen → Importieren.

**Vorhandene Einheit ändern:**
1. App → Trainer → Einheiten → bei der Einheit **„✦ Claude“**. Der Text wird kopiert (sonst „Text kopieren“ tippen).
2. In einen neuen Claude-Chat einfügen und hinten dazuschreiben, was sich ändern soll.
3. Hin und her wie oben, bis es passt.
4. Den letzten Code wie oben importieren. Die App erkennt die Einheit und **ersetzt** sie, statt eine zweite anzulegen. Ihr Platz im Plan, die Fotos der Übungen und die Logbücher der Spieler bleiben erhalten. Willst du das Original behalten, beim Import „Als Kopie anlegen“ anhaken.

## Gut zu wissen

- **Datenschutz:** Gespeichert werden nur Vorname und Trainingsdaten, keine E-Mail. Weil Spieler Schmerzen eintragen können, sind das trotzdem Gesundheitsdaten von Minderjährigen. Sprich kurz mit den Eltern darüber (Elternabend oder WhatsApp-Gruppe) und lösch Profile, wenn jemand den Verein verlässt.
- **Name = Zugang:** Wer einen Namen kennt, kann sich damit anmelden. Für ein Trainingstagebuch ist das in Ordnung, für Geheimes ist die App nicht gedacht.
- **Trainer-Passwort:** gilt für alle Trainer gemeinsam. Ändern geht im Trainer-Bereich unter „Passwort ändern“.
- **Kostenloses Supabase-Projekt:** wird pausiert, wenn eine Woche lang niemand die App benutzt. Dann in Supabase auf **Restore** klicken, die Daten sind noch da.
- **Fotos:** werden beim Hochladen automatisch verkleinert. Pro Übung gehen bis zu 6 Fotos.
- **Änderungen an der App:** Datei auf GitHub ersetzen (im Repository Datei anklicken → Stift-Symbol oder neu hochladen). In `sw.js` die Versionsnummer (gerade `v2`) um eins erhöhen, damit alle Handys die neue Version laden.

## Neu in dieser Version (Ampel, Farben, Satz für Satz)

- **Ampel oben rechts:** Sie ersetzt den kurzen Check. Solange sie nicht ausgefüllt ist, zeigt sie ein rotes Ausrufezeichen. Ein Tipp öffnet die Fragen, danach leuchtet sie rot, gelb oder grün. Das Ergebnis gilt eine Stunde, dann muss sie neu ausgefüllt werden. Wer ohne Ampel auf „Start“ tippt, bekommt zuerst die Fragen.
- **Farben:** Der Fokus färbt die ganze App, auch den Hintergrund. Die Karten haben jetzt eine Glasoptik. Die Nachricht vom Trainer, der Hinweis fürs Team und die empfohlene Einheit sehen jeweils anders aus.
- **Mein Fokus:** Unter „Ich“ gibt es drei große farbige Kacheln.
- **In der Einheit:**
  - Es geht Satz für Satz („Satz 1 von 3“).
  - Nach „Satz geschafft“ startet die Pause von selbst, „Weiter zu Satz 2“ überspringt sie.
  - Der Fortschrittsbalken oben wächst mit jedem Satz.
  - „Abbrechen“ steht unten neben dem Hauptknopf und fragt vorher nach.
- Nach dem Hochladen einmal neu laden, der Zwischenspeicher steht jetzt auf v5.

## Neu: Hintergrund, 3D-Seitenwechsel, Trainer-Editor, Foto-Zuschnitt

- **Look:** Der Kopf ist weiß. Dahinter liegt ein dunkler Hintergrund in der Fokusfarbe mit Blitzen und Tempo-Linien, die Karten darüber sind aus Milchglas. Beim Training selbst treten Blitze und Linien zurück, damit nichts ablenkt.
- **3D-Seitenwechsel:** Wechselst du zwischen Training, Übungen und Ich (oder zwischen den Trainer-Bereichen), fliegt die alte Seite an dir vorbei und die neue kommt aus der Tiefe. Wer in den Handy-Einstellungen „Bewegung reduzieren“ an hat, bekommt einen normalen Wechsel.
- **Ampel:** Die Ampel ist jetzt schräg. Solange sie nicht ausgefüllt ist, steht ein rotes Ausrufezeichen daneben.
- **Trainer, Einheiten:** Jede Einheit hat „Bearbeiten“ und „Mit Claude ändern“. Verschieben und Kopieren liegen hinter •••.
- **Trainer, Editor:**
  - Unten bleiben Abbrechen und Speichern immer sichtbar.
  - Löschen steht ganz am Ende in einer eigenen Karte.
  - Jeder Schritt zeigt Nummer, Übung, Minuten und „Wer macht sie?“ getrennt beschriftet.
- **Fotos:** Bei den Spielern erscheinen Fotos immer im Format 4:3. Nach dem Auswählen öffnet sich der Zuschnitt: mit dem Finger verschieben, mit dem Regler oder zwei Fingern zoomen. Ein Tipp auf ein vorhandenes Foto ändert den Ausschnitt später.
- Der Zwischenspeicher steht jetzt auf v6. Nach dem Hochladen die App einmal neu laden.

## Neu: Tages-Challenge, Spielervergleich, Blitz-Hintergrund

- **Tages-Challenge (Trainer → Challenge):**
  - „+ Neue Challenge“ öffnet die Eingabe. Dort trägst du die Aufgabe ein, wählst „Anzahl“ oder „Zeit“ und legst das Datum fest.
  - Bei Anzahl gibst du an, was gezählt wird (z. B. Liegestütze), mehr ist besser. Bei Zeit tragen die Spieler Minuten und Sekunden ein, schneller ist besser.
  - Die Spieler sehen die Challenge nur in diesem Zeitraum oben im Training, mit rotem Ausrufezeichen und einem Punkt am Training-Symbol. Unter „Ich“ steht ihre Liste „Meine Challenges“.
  - Pro Challenge siehst du, wie viele mitgemacht haben, den Bestwert, den Schnitt, die Rangliste mit Balken und wer noch fehlt.
- **Spielervergleich (Trainer → Spieler → Vergleich):** eine Tabelle mit allen Spielern. Spalten: Einheiten diese Woche, Einheiten der letzten 4 Wochen, Challenges, durchschnittlicher Platz, zuletzt aktiv. Ein Tipp auf eine Spalte sortiert danach, ein Tipp auf einen Namen öffnet den Spieler.
- **Abmelden als Trainer:** oben rechts im Kopf.
- **Selbsttest (Kraft- und Stabi-Check):** Er stammt aus der ursprünglichen App und steht weiter unter „Ich“, jetzt mit einer Erklärung, wozu er da ist und wie er geht.
- Der Zwischenspeicher steht jetzt auf v8. Die Blitze im Hintergrund haben die Farbtöne des gewählten Fokus.

## Neu: App-Symbol, Wappen, Einheit-Steuerung, Schmerz-Notiz

- **App-Symbol:** Ein heller Blitz auf Vereinsrot. Es erscheint, wenn man die App über „Zum Home-Bildschirm“ ablegt. Wer sie schon abgelegt hat, muss sie einmal entfernen und neu ablegen, damit das neue Symbol kommt.
- **Wappen oben:** Es wird jetzt im richtigen Seitenverhältnis gezeigt, vorher war es in einen Kreis gequetscht.
- **In der Einheit:**
  - Die Stufe tippt man direkt oben bei der Übung an (1, 2, 3, 4).
  - Unter dem Hauptknopf gibt es „‹ Zurück“ (macht auch den letzten Satz rückgängig), „☰ Alle Schritte“ und „✕ Abbrechen“.
- **Schmerzen:** Wer am Ende „ja“ wählt, kann freiwillig dazuschreiben, was weh tut. Der Trainer sieht den Text in der Spielerliste und im Logbuch.
- **Daten löschen:** Spieler können ihre Daten nicht mehr selbst löschen.
- **Challenges** haben jetzt zusätzlich einen Namen, z. B. „Liegestütz-Challenge“.
- Der Zwischenspeicher steht jetzt auf v9.

## Neu: Beat während der Einheit, neues App-Symbol

- **Beat:** Während der Übungen läuft ein Beat mit 116 Schlägen pro Minute. Er wird direkt im Browser erzeugt, es braucht keine Sounddatei.
  - In der Pause ist er still. Die letzten 3 Sekunden zählen mit kurzen Tönen runter, dann kommt das Signal. Am Ende der Einheit gibt es einen kurzen Abschluss-Klang.
  - Oben rechts in der Einheit gibt es einen Lautsprecher-Knopf zum Ein- und Ausschalten. Die Einstellung bleibt gespeichert.
  - iPhone: Ab iOS 17 ist der Beat auch bei eingeschaltetem Lautlos-Schalter zu hören. Bei älteren Versionen nur, wenn das Handy nicht auf lautlos steht.
  - Läuft die App im Hintergrund oder ist der Bildschirm aus, pausiert der Beat. Das liegt am Browser.
- **App-Symbol:** inzwischen ersetzt, siehe unten. Zum Übernehmen die App vom Home-Bildschirm entfernen und neu ablegen.
- Der Zwischenspeicher steht jetzt auf v11.

## Neu: Rap-Beat, App-Symbol „ATHLETIC“

- **Beat:** Jetzt ein dunkler Rap-Beat (Trap, halbes Tempo) mit 140 Schlägen pro Minute in c-Moll.
  - Harte Kick und Clap, verzerrter 808-Bass mit Rutschern, Hi-Hat-Wirbel und eine düstere Glockenmelodie mit Echo.
  - Er hat einen Ablauf wie ein Song: Strophe, ein Teil ohne Bass, Aufbau mit Rauschen und Snare-Wirbel, Drop mit tiefem Boom, harter Teil, Stotter-Teil, zweiter Aufbau.
  - In der Pause läuft die Musik leise und dumpf weiter. Geht es weiter, baut sie sich zwei Takte lang auf und kracht dann in den Drop.
  - Er läuft ohne Ende, solange man übt.
- **Eigene Musik (freiwillig):** Eine MP3 neben die `index.html` legen, z. B. `beat.mp3`, und in `config.js` bei `beat` den Dateinamen eintragen. Dann läuft dieses Stück in Dauerschleife statt des Beats der App. Vorher bitte prüfen, ob die Lizenz des Stücks die Nutzung in einer App erlaubt.
- **App-Symbol:** Vereinsrot, in der Mitte groß „ATHLETIC“, darüber ein kleiner Blitz.
- Der Zwischenspeicher steht jetzt auf v14.

## Neu: Challenge-Eingabe und Feinschliff fürs Handy

- **Challenge eintragen:** Die Zahl steht jetzt groß in der Mitte, daneben gibt es „−“ und „+“, darunter einen breiten Knopf „Eintragen“. Auch fünfstellige Zahlen passen auf jedes Handy. Bei Zeit stehen Minuten und Sekunden groß nebeneinander.
- **Prüfung auf allen Handygrößen:** Kleinste iPhones (320 Punkte breit), normale Größen und große Handys, hell und dunkel. Geprüft wurde auf abgeschnittene Texte, zu kleine Knöpfe, schlechten Kontrast und seitliches Verrutschen.
- **Trainer-Editor:** Lange Felder (Name, Ort, Stufen-Texte) wachsen jetzt mit dem Text mit, statt ihn abzuschneiden.
- **Ruhigere Darstellung:** Wer im Handy „Transparenz reduzieren“ eingeschaltet hat, bekommt deckende statt durchscheinender Karten. Das ist auch auf älteren Geräten flüssiger.
- Der Zwischenspeicher steht jetzt auf v15.

## Neu: Zurück-Taste, Kopfzeile, Rangliste

- **Zurück-Taste (Android) und Zurück-Wischen:**
  - Die Zurück-Taste schließt jetzt immer zuerst das, was gerade offen ist: Fenster von unten, Spieler-Details, Editor, Challenge-Eingabe.
  - Während einer Einheit fragt sie, ob man abbrechen will.
  - Zwischen Training, Übungen und Ich geht sie zum vorherigen Bereich zurück.
  - Ganz am Anfang kommt erst der Hinweis „Zum Schließen noch einmal zurück“, die App schließt sich also nicht mehr aus Versehen.
- **Handy-Rand und Statusleiste:**
  - Die Statusleiste oben passt farblich zum weißen Kopf.
  - Ziehen am oberen Rand lädt die Seite nicht mehr versehentlich neu.
  - Doppeltippen zoomt nicht mehr.
- **Kopf am PC:** Er geht jetzt über die ganze Breite. Der Schatten darunter erscheint erst beim Scrollen, oben geht der Kopf weich in den Hintergrund über.
- **Rangliste der Challenge:** Sie zeigt den vollen Namen, nur die Zahl (ohne „Liegestütze“), den Platz und darunter den Abstand zum Ersten.
- Der Zwischenspeicher steht jetzt auf v16.

## Neu: Symbole sitzen mittig

- Alle Symbole in Knöpfen sind jetzt gezeichnete Symbole statt Schriftzeichen. Dazu gehören Zurück-Pfeil, drei Punkte, Pfeile hoch und runter, Kreuz, Plus und Minus, Haken und die Pfeile in Listen. Sie sitzen dadurch auf jedem Handy exakt mittig, unabhängig von der Schrift des Geräts.
- Der Zwischenspeicher steht jetzt auf v17.

## Neu: Einheiten ein- und ausblenden, klarere Abläufe

- **Einheiten ein- und ausblenden:** siehe oben unter „Einheiten“.
- **Trainer:**
  - Der erste Bereich heißt jetzt „Übersicht“ und beginnt mit „Heute“.
  - „Team“ heißt jetzt „Mehr“.
- **Spieler, Training:** Die Reihenfolge folgt dem Ablauf: Ampel, dann Tages-Challenge, dann die Einheiten. Die Challenge ist kompakt, das Eingabefeld öffnet sich erst mit „Ergebnis eintragen“.
- **Spieler, Ich:** Die Reihenfolge ist „Mein Fokus“, „Mein Equipment“, „Mein Fortschritt“ (Logbuch und Challenges), „Mehr“ (Selbsttest, Regeln).
- **Logbuch bleibt über Monate kurz:**
  - Oben stehen die Einheiten dieser Woche und ein kleines Balkendiagramm der letzten 8 Wochen.
  - Darunter steht jede frühere Woche als eine Zeile, zum Beispiel „23.11. – 29.11. · 2 Einheiten · 1× Beine“. Ein Tipp klappt die Woche auf.
  - Gezeigt werden die letzten 4 Wochen, ältere über „Alle früheren Wochen anzeigen“.
  - Beim Trainer sieht das Logbuch eines Spielers genauso aus.
  - Bei „Meine Challenges“ stehen die letzten drei, der Rest liegt hinter „Alle anzeigen“.
- Der Zwischenspeicher steht jetzt auf v19.

## Neu: schneller, Einheit im Vollbild, neue Startseite

- **Tempo:**
  - Der Wechsel zwischen den Bereichen ist jetzt eine kurze, leichte Einblendung. Vorher hat die App für jeden Wechsel ein Bild der ganzen Seite gemacht, das war auf Handys langsam.
  - Die Karten zeichnen den Hintergrund nicht mehr weich. Das sieht fast gleich aus, braucht aber viel weniger Rechenleistung.
- **Einheit:**
  - Der Kopf der Einheit (Name, Schritt, Fortschritt) sitzt bündig direkt unter dem App-Kopf und bleibt beim Scrollen dort.
  - In den Sätzen flackert der Bildschirmrand in den Farben des gewählten Fokus, in der Pause atmet er ruhig hell.
  - Wer „Bewegung reduzieren“ eingeschaltet hat, sieht den Rand ohne Flackern.
- **Startseite:** Oben stehen App-Name und Wappen, darunter „Willkommen!“ mit einem Satz zur App und drei große Karten: „Ich bin Spieler“, „Ich bin Trainer“, „Ich bin Elternteil“, jeweils mit einer kurzen Erklärung. Nach dem Tippen kommt eine eigene Seite mit Überschrift, Erklärung und dem Eingabefeld ganz oben, damit die Tastatur es nicht verdeckt.
- Der Zwischenspeicher steht jetzt auf v22.

## Neu: Startseite mit einem Knopf, Einheit auf heller Bühne

- **Startseite:**
  - Ein großer weißer Knopf „Ich bin ein Spieler“. Darunter ein zweiter, zurückhaltender Knopf „Ich bin ein Elternteil und möchte mir die App anschauen“.
  - Trainer melden sich über das kleine Schloss oben rechts an.
  - Die Eingabe für Namen und Passwort steht ganz oben auf einer eigenen Seite. Auf Android passt sich die Seite der Tastatur an, auf dem iPhone bleibt das Feld durch die Position oben sichtbar.
- **Laufende Einheit:**
  - Der Hintergrund wird hell, mit denselben Blitzen in zarten Tönen. Im Dunkelmodus ist er schwarz mit dunklen Blitzen.
  - Der Kopf der Einheit hat die Feuerfarbe des Fokus, also kräftig im hellen und leuchtend im dunklen Modus. Der flackernde Rand hat genau dieselbe Farbe.
  - Der normale App-Kopf bleibt weiß, im Dunkelmodus dunkel.
- Der Zwischenspeicher steht jetzt auf v23.

## Neu: ohne Musik, Header blendet sich aus, Tabata, Extra-Workouts

- **Musik:** Der Beat ist komplett raus. Es gibt nur noch kurze Töne, wenn eine Pause endet oder bei Tabata eine Runde wechselt. Die Einstellung `beat` in `config.js` wird nicht mehr gebraucht. Wenn sie in deiner `config.js` noch steht, stört sie nicht.
- **Header:** Beim Runterscrollen verschwindet der Kopf der App, beim Hochscrollen kommt er sofort zurück. Während einer Einheit ist er ganz weg, dann steht oben nur die Leiste der Einheit.
- **Laufende Einheit:**
  - Oben links das X zum Beenden, in der Mitte Name und Schritt, rechts die Liste aller Schritte, darunter der Fortschritt.
  - In der Mitte groß, was zu tun ist: Name der Übung, Bild, die Wiederholungen in großer Schrift und Punkte für die Sätze.
  - Unten ein großer Knopf für den nächsten Schritt, darunter nur „Zurück“ und, wenn es passt, eine zweite Möglichkeit wie „Überspringen“.
  - Freie Schritte wie Aufwärmen oder Dehnen haben einen Timer, der auf Wunsch runterzählt.
- **Tabata (Zeit statt Wiederholungen):**
  - Im Editor einer Einheit unter „Art“ auf „Tabata (Zeit)“ tippen. Dann legst du fest: Sekunden Übung, Sekunden Pause, Runden pro Übung und die Pause vor der nächsten Übung.
  - Die Spieler tippen auf „Start“. Die App zählt 5 Sekunden runter, dann wechseln Übung und Pause von selbst, mit Piepton und Vibration. Mit „Pause“ hält man die Uhr an.
  - Als Beispiel liegt das ausgeblendete Extra-Workout „Tabata Rumpf-Power“ bereit (4 × 20 s, 10 s Pause).
  - Auch Claude kann mit dem Skill Tabata-Workouts bauen.
- **Extra-Workouts statt Fokus „Weiteres“:**
  - Spieler wählen nur noch zwischen Kraft und Explosiv.
  - Unter Einheiten gibt es den Knopf „Extra-Workout“. Diese Workouts stehen bei den Spielern unten unter „Extra-Workouts“, gehen auch ohne Ampel und zählen nicht zur Empfehlung.
  - Fertig angelegt sind „Koordination und Stabilität“ (die Übungen vom alten Fokus „Weiteres“), „Dehnen“ und „Regeneration“. Du kannst sie bearbeiten, ausblenden oder löschen.
  - Schritte, die bisher „Nur Fokus Weiteres“ hatten, sind in den normalen Einheiten ausgeblendet. Im Editor stehen sie als „Ausgeblendet (alter Fokus „Weiteres“)“. Du kannst sie dort auf „Alle“ stellen oder löschen.
- Der Zwischenspeicher steht jetzt auf v28.

## Neu: Ampel-Schalter, Ampel als Ablauf, Trainingsdauer, Videos, Challenge-Ziel

**Einmal in Supabase ausführen:** Für die Videos musst du `supabase-update-video.sql` einmal im SQL Editor ausführen (Inhalt kopieren, einfügen, Run). Das ändert nur eine Funktion, deine Daten bleiben, wie sie sind. Ohne dieses Update klappt alles andere, nur das Hochladen von Videos meldet einen Fehler.

- **Ampel-Schalter (Trainer → Mehr):**
  - **An:** wie bisher. Die Spieler füllen die Ampel aus, Einheiten, die heute zu viel wären, sind gesperrt.
  - **Nur Hinweis:** Die Ampel empfiehlt weiter die passende Einheit, sperrt aber nichts.
  - **Aus:** Die Ampel ist für alle ausgeblendet, zum Beispiel in der Sommerpause.
  - Steht die Ampel nicht auf „An“, zeigt die Übersicht unter „Heute“ einen Hinweis.
- **Ampel für die Spieler:** Beim ersten Mal erklärt eine Seite, worum es geht: Belastung und Erholung, Grün, Gelb und Rot. Dann kommt eine Frage pro Bildschirm mit kurzer Begründung. Jede Antwort hat einen farbigen Punkt, der zeigt, wie sie wirkt. Am Ende steht die Kette der Antworten mit dem Ergebnis darunter und was heute möglich ist.
- **Trainingsdauer (nur Trainer):** Im Logbuch eines Spielers steht bei jeder neuen Einheit, wie viele Minuten sie wirklich offen war, wie lange sie geplant war, wie oft Pausen übersprungen wurden und wann sie gestartet wurde. Unter 45 % der geplanten Zeit steht „sehr schnell“ in Rot. Die Spieler sehen das nicht. Gezählt wird nur die Zeit, in der die App offen ist.
- **Trainingsansicht in zwei Teilen:**
  1. **Erklären:** Stufe aus einer Liste mit Namen und Dosierung wählen („letztes Mal“ ist markiert), dann „So geht’s“ in nummerierten Schritten mit Merksätzen, dann „Deine Aufgabe“ in drei Kacheln (Sätze, pro Satz, Pause). Knopf: „Verstanden, los geht’s“.
  2. **Machen:** Satz für Satz, groß und knapp. Die Stufe lässt sich über „Stufe 2: … ändern“ wechseln. „So geht’s“ öffnet die Erklärung noch einmal.
- **Fehler behoben:** Beim Wechsel der Stufe wurden die geschafften Sätze auf null gesetzt, deshalb mussten manche Spieler 4 oder 5 Sätze machen. Jetzt bleiben geschaffte Sätze gezählt. Ein schneller Doppeltipp zählt nicht mehr als zweiter Satz.
- **Videos (5 Sekunden):** Im Übungs-Editor unter „Video“ ein Video vom Handy wählen, mit dem Regler die besten 5 Sekunden suchen, „Diese 5 Sekunden nehmen“. Die App verkleinert das Video auf ca. 100 bis 400 KB, ohne Ton, und lädt es hoch. Bei den Spielern läuft es in Schleife über der Skizze. Auf den Handys wird es einmal geladen und dann gespeichert. Höchstens 80 Videos.
- **Challenge mit Ziel:** Beim Anlegen trägst du ein Ziel ein, zum Beispiel 40 Liegestütze oder 2:30 min. Das geht auch später direkt auf der Karte der Challenge. Die Spieler sehen ab dem nächsten Tag oben im Training „Geschafft“ oder „Diesmal nicht geschafft“. Eine Rangliste gibt es nicht mehr. Du siehst, wer mitgemacht hat und wer das Ziel erreicht hat.
- **Schrift:** Die Schalter „Extra-Workout“ und „Sichtbar für Spieler“ im Einheiten-Editor haben sich überlagert. Das ist behoben. Alle Seiten wurden auf 320 und 375 Pixel Breite automatisch auf überlappende oder abgeschnittene Schrift geprüft.
- Zwischenspeicher: v29.

## Neu: Level statt Stufe, weniger Zwischenschritte, schlanke Ampel

- **Level:** Überall heißt es jetzt „Level“ statt „Stufe“.
- **Workout ohne Zwischenschritte:** Kein Erklär-Bildschirm und keine Übersicht mehr. Das Aufwärmen startet seinen Timer sofort. Bei jeder Übung steht von oben nach unten: Übung, Aufgabe (z. B. „Satz 1 von 3 · 10 Wdh.“), Bild oder Video, die Schritte, „Achte auf“ und ganz unten der **Level-Regler** mit − und +. Das Level lässt sich jederzeit ändern, geschaffte Sätze bleiben gezählt. Am Ende kommt nur noch die Frage nach Schmerzen, ohne Liste.
- **Ampel:** Ohne Einführungstext und ohne Zusammenfassung. Eine Frage pro Bildschirm, die Antworten haben einen farbigen Rand (grün, gelb, rot). Nach der letzten Antwort schließt sich die Ampel, oben steht die Farbe und die passende Einheit ist empfohlen. Wer vorher schon auf „Start“ getippt hat, landet danach direkt im Workout, wenn es zur Ampel passt.
- **Empfehlung immer da:** Auch bevor die Ampel ausgefüllt ist, schlägt die App eine Einheit vor.
- **Challenge (Trainer):** Alle Ergebnisse stehen wieder mit Zahl oder Zeit in Reihenfolge, dazu ein Haken für „Ziel geschafft“. Die Spieler sehen weiterhin nur „geschafft“ oder „nicht geschafft“.
- Zwischenspeicher: v31.
- **Fehler behoben:** Der Doppeltipp-Schutz hat Tipps auf „Weiter“, „Satz geschafft“ und „Pause überspringen“ verschluckt, wenn man zügig getippt hat. Jetzt zählen nur noch zwei Tipps innerhalb von 0,22 s als einer.
- **Workout-Leisten fest:** Während einer Einheit bewegt sich die Seite selbst nicht mehr. Oben steht die Leiste mit X und Fortschritt, unten die Knöpfe, beide fest. Nur der Bereich dazwischen scrollt. Vorher konnten die Leisten auf dem iPhone verrutschen. Zwischenspeicher: v32.

## Neu: Glas-Fußleiste (Liquid Glass) und Fußleisten-Fix

- Neue Dateien: `liquid-glass.css` und `liquid-glass.js`. Beide müssen mit hochgeladen werden.
- Die Fußleiste von Spielern und Trainer ist jetzt eine schwebende Glas-Kapsel im Stil von iOS 26. Der aktive Reiter hat eine Pille in der Fokusfarbe. Beim Wechseln fliegt sie als Tropfen zum neuen Reiter, beim Wischen über die Leiste folgt sie dem Finger.
- Jeder Tipp auf einen Reiter kommt an, auch beim schnellen Wechseln und während die App im Hintergrund Daten lädt.
- iOS-Fix: Nach Bildschirmzeit-Sperre, Anruf, Tastatur oder App-Wechsel sitzt die Leiste wieder unten.
- Flüssiger: Es sind nur noch die zwei Weichzeichner der Leiste aktiv. Der Ampel-Zeitgeber ruht, wenn die App im Hintergrund ist.
- Während eines Workouts ist die Leiste ausgeblendet wie bisher.
- Zwischenspeicher: v33.

## Neu: Challenge-Knopf, Videos wie GIF, Zurück-Taste, Workout endet beim Verlassen

- **Challenge-Knopf:** Ist eine Challenge offen, schwebt unten rechts ein orangener Knopf mit Blitz. Der Blitz schaut oben heraus und hüpft ab und zu, beim Erscheinen fährt kurz „Challenge!“ heraus. Bei mehreren offenen Challenges steht die Anzahl dran. Ein Tipp öffnet die Challenge im Fenster. Nach dem Eintragen verschwindet der Knopf, und die Challenge steht wie bisher über den Workouts.
- **Videos:** Laufen wie ein GIF, stumm und in Schleife, ohne Bedienelemente. Bis das Video da ist, steht die Skizze, dann blendet das Video weich darüber. Beim nächsten Satz läuft es ohne Neustart weiter. Beim Start eines Workouts werden die Videos aller Übungen vorab geladen. Videos außerhalb des Bildschirms pausieren, das spart Akku.
- **Workout endet beim Verlassen:** Wer die App verlässt (andere App, Home-Taste, Sperre, App schließen), beendet das Workout, gespeichert wird nichts. Beim Zurückkommen steht kurz „Workout beendet, weil die App verlassen wurde“.
- **Zurück-Taste (Android):** Geht jetzt innerhalb der App zurück: Fenster zu, Editor zu, Trainer-Reiter zurück zur Übersicht, bei Spielern zum vorigen Bereich. Erst ganz am Anfang kommt „Zum Schließen noch einmal zurück“.
- **Fußleiste:** deutlich weniger durchsichtig, besser lesbar.
- Zwischenspeicher: v34.

## Neu: Challenge-Kalender, neuer Blitz, Fußleiste wie Hinge

- **Blitz-Knopf:** volle orange Scheibe mit dünnem hellem Kreis, der kantige weiße Blitz ragt oben und unten heraus. Ist eine Challenge offen, leuchtet der Ring, Wellen laufen nach außen und der Blitz hüpft ab und zu. Ist alles erledigt, bleibt der Knopf ruhig und etwas blasser stehen.
- **Challenge-Fenster:** oben die heutige Challenge (Eingabe oder „Eingetragen“ mit „Ändern“), darunter ein Monatskalender wie bei chess.com: Haken = geschafft, Kreuz = nicht geschafft oder verpasst, oranger Punkt = eingetragen, Ergebnis kommt morgen. Tage ohne Challenge zeigen nur die Zahl. Mit den Pfeilen geht es in frühere Monate, ein Tipp auf einen Tag zeigt die Challenge und dein Ergebnis.
- **Fußleiste:** wie bei Hinge fast deckend hell, nur eine haarfeine Kante statt des dicken Glasrands, aktiver Reiter mit dezenter grauer Pille, Symbole schwarz. Die Glaslinse erscheint nur beim Wischen.
- Zwischenspeicher: v36.
- **Kalender wie bei chess.com (v37):** Im Challenge-Fenster stehen die Monate untereinander, jeder Tag ist ein Kästchen mit der Zahl darunter. Grün mit Haken = geschafft, rot mit Kreuz = nicht geschafft oder verpasst, grau = keine Challenge, heute = orange umrandet. Ein Tipp auf einen Tag zeigt darunter die Challenge dieses Tages, heute mit Eingabe. Oben steht, wie viele Challenges du in Folge geschafft hast.
- **Blitz-Knopf erledigt:** grau und ohne Puls, lässt sich aber weiter antippen.
- **Welche Dateien hochladen:** `liquid-glass.css` und `liquid-glass.js` gehören zur App, die `index.html` lädt sie. Sie müssen online liegen wie alle anderen.

## Neu: Liquid Glass eingebaut, nicht mitgemacht = nicht geschafft (v38)

- `liquid-glass.css` steckt jetzt in der `index.html`, `liquid-glass.js` am Ende der `app.js`. Die beiden Einzeldateien braucht die App nicht mehr. Falls sie schon auf GitHub liegen, kannst du sie dort löschen, sie stören aber auch nicht.
- Wer bei einer Challenge nicht mitmacht, hat sie nicht geschafft. Im Kalender ist der Tag rot durchgekreuzt, die Serie „in Folge“ reißt ab. In der Trainer-Ansicht zählen nach dem Ende alle, die nicht mitgemacht haben, zu „nicht geschafft“. Unter „Alle Ergebnisse“ stehen sie mit Namen.
- Zwischenspeicher: v38.

## Neu in v39: Challenges im Voraus planen

- Eine Challenge gilt immer genau einen Tag, und pro Tag gibt es nur eine. Im Editor steht deshalb nur noch ein Feld „Tag“. Neue Challenges schlagen automatisch den nächsten freien Tag vor.
- Du kannst Challenges schon Wochen vorher anlegen. Die Spieler sehen sie erst an diesem Tag.
- Die Trainer-Liste ist sortiert nach Heute, Geplant und Vorbei. Über „…“ kannst du eine Challenge für einen anderen Tag kopieren.
- Spieler: Der Blitz-Knopf öffnet einen Kalender (3 Monate zurück bis 3 Monate voraus), der immer beim heutigen Tag startet. Heute ist dick orange umrandet und pulsiert, solange die Challenge offen ist. Grün mit Haken heißt geschafft, rot mit X nicht geschafft, die Sanduhr heißt eingetragen, Ergebnis kommt morgen.
- Antippen zeigt unten eine Kurzinfo. Bei heute geht es mit „Los geht’s“ in die ganze Challenge mit Erklärung und Eingabe.
