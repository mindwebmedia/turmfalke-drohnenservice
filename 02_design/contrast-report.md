# Kontrastbericht

Erzeugt von `scripts/check_contrast.py` aus `tokens.css`. Nicht von Hand ändern.
Maßstab: WCAG 2.2 Stufe AA. Text 4,5:1 (SC 1.4.3), Ränder, Icons und Fokusring 3:1 (SC 1.4.11). Werte werden nicht gerundet bewertet.

## Standard (hell)

| Vordergrund | Fläche | Kontrast | Soll | Ergebnis | Verwendung |
|---|---|---|---|---|---|
| ink #171234 | bg #FFFFFF | 17,91:1 | 4,5:1 | besteht | Fließtext, Überschriften |
| ink-muted #474363 | bg #FFFFFF | 9,33:1 | 4,5:1 | besteht | Nebentext |
| ink-subtle #625F7E | bg #FFFFFF | 6,07:1 | 4,5:1 | besteht | Hinweise, Beschriftungen |
| ink #171234 | surface-muted #F4F3FB | 16,26:1 | 4,5:1 | besteht | Text auf Papierviolett |
| ink-muted #474363 | surface-muted #F4F3FB | 8,47:1 | 4,5:1 | besteht | Nebentext auf Papierviolett |
| ink-subtle #625F7E | surface-muted #F4F3FB | 5,51:1 | 4,5:1 | besteht | Hinweise auf Papierviolett |
| ink #171234 | surface-strong #E8E6F5 | 14,56:1 | 4,5:1 | besteht | Tabellenkopf |
| ink-subtle #625F7E | surface-strong #E8E6F5 | 4,94:1 | 4,5:1 | besteht | gesperrter Button (freiwillig, WCAG nimmt gesperrte Elemente aus) |
| link #502FB0 | bg #FFFFFF | 8,84:1 | 4,5:1 | besteht | Link im Text |
| link #502FB0 | surface-muted #F4F3FB | 8,03:1 | 4,5:1 | besteht | Link auf Papierviolett |
| brand #502FB0 | brand-soft #F0EEFE | 7,73:1 | 4,5:1 | besteht | Text und Icon auf Markenfläche |
| ink #171234 | brand-soft #F0EEFE | 15,66:1 | 4,5:1 | besteht | Text in gewählter Kachel |
| ink-muted #474363 | brand-soft #F0EEFE | 8,16:1 | 4,5:1 | besteht | Nebentext in gewählter Kachel |
| on-brand #FFFFFF | brand #502FB0 | 8,84:1 | 4,5:1 | besteht | Vollbutton |
| on-brand #FFFFFF | brand-hover #3E1F8F | 11,68:1 | 4,5:1 | besteht | Vollbutton, Zeigen |
| on-brand #FFFFFF | brand-active #2F1273 | 14,43:1 | 4,5:1 | besteht | Vollbutton, gedrückt |
| on-action #171234 | action #FFD60F | 12,69:1 | 4,5:1 | besteht | Hauptbutton |
| on-action #171234 | action-hover #F2C50C | 10,89:1 | 4,5:1 | besteht | Hauptbutton, Zeigen |
| on-action #171234 | action-active #E6B701 | 9,50:1 | 4,5:1 | besteht | Hauptbutton, gedrückt |
| on-accent #FFFFFF | accent #7552DB | 5,27:1 | 4,5:1 | besteht | Text auf Akzent |
| accent #7552DB | bg #FFFFFF | 5,27:1 | 3,0:1 | besteht | Grafiklinien, Icons |
| accent #7552DB | surface-muted #F4F3FB | 4,78:1 | 3,0:1 | besteht | Grafiklinien auf Papierviolett |
| focus #7552DB | bg #FFFFFF | 5,27:1 | 3,0:1 | besteht | Fokusring auf Weiß |
| focus #7552DB | surface-muted #F4F3FB | 4,78:1 | 3,0:1 | besteht | Fokusring auf Papierviolett |
| focus #7552DB | brand-soft #F0EEFE | 4,61:1 | 3,0:1 | besteht | Fokusring an gewählter Kachel |
| focus #7552DB | action #FFD60F | 3,73:1 | 3,0:1 | besteht | Fokusring neben Signalgelb |
| line-strong #8582A0 | bg #FFFFFF | 3,69:1 | 3,0:1 | besteht | Rand von Eingabefeld und Kachel |
| line-strong #8582A0 | surface-muted #F4F3FB | 3,35:1 | 3,0:1 | besteht | Rand auf Papierviolett |
| ink #171234 | bg #FFFFFF | 17,91:1 | 3,0:1 | besteht | Rand des Rahmenbuttons |
| brand #502FB0 | bg #FFFFFF | 8,84:1 | 3,0:1 | besteht | Rand gewählter Kachel, Icons |
| success #036D3D | bg #FFFFFF | 6,44:1 | 4,5:1 | besteht | Erfolgstext |
| success #036D3D | success-soft #DFF8E6 | 5,74:1 | 4,5:1 | besteht | Erfolg auf heller Fläche |
| warning #974C00 | bg #FFFFFF | 6,27:1 | 4,5:1 | besteht | Hinweistext |
| warning #974C00 | warning-soft #FFEDD9 | 5,48:1 | 4,5:1 | besteht | Hinweis auf heller Fläche |
| danger #AA1E25 | bg #FFFFFF | 7,19:1 | 4,5:1 | besteht | Fehlertext |
| danger #AA1E25 | danger-soft #FFEBEA | 6,27:1 | 4,5:1 | besteht | Fehler auf heller Fläche |
| danger #AA1E25 | bg #FFFFFF | 7,19:1 | 3,0:1 | besteht | Rand des Fehlerfelds |
| info #502FB0 | info-soft #F0EEFE | 7,73:1 | 4,5:1 | besteht | Info auf heller Fläche |
| ink-muted #474363 | warning-soft #FFEDD9 | 8,16:1 | 4,5:1 | besteht | Text im Hinweiskasten |
| ink-muted #474363 | info-soft #F0EEFE | 8,16:1 | 4,5:1 | besteht | Text im Infokasten |
| on-contrast #FFFFFF | contrast #171234 | 17,91:1 | 4,5:1 | besteht | Bildkennzeichnung (Art im Plankopf) |
| on-contrast-muted #CECAE6 | contrast #171234 | 11,27:1 | 4,5:1 | besteht | Beschriftung im Plankopf |

## Block muted (Papierviolett)

| Vordergrund | Fläche | Kontrast | Soll | Ergebnis | Verwendung |
|---|---|---|---|---|---|
| ink #171234 | bg #F4F3FB | 16,26:1 | 4,5:1 | besteht | Text im Block muted |
| ink-muted #474363 | bg #F4F3FB | 8,47:1 | 4,5:1 | besteht | Nebentext |
| ink-subtle #625F7E | bg #F4F3FB | 5,51:1 | 4,5:1 | besteht | Hinweise |
| link #502FB0 | bg #F4F3FB | 8,03:1 | 4,5:1 | besteht | Link |
| ink #171234 | surface-strong #DEDBEE | 13,20:1 | 4,5:1 | besteht | Tabellenkopf im Block muted |
| ink-subtle #625F7E | surface-strong #DEDBEE | 4,48:1 | 3,0:1 | besteht | gesperrter Button (freiwillig) |
| line-strong #8582A0 | bg #F4F3FB | 3,35:1 | 3,0:1 | besteht | Rand von Eingabefeld |
| focus #7552DB | bg #F4F3FB | 4,78:1 | 3,0:1 | besteht | Fokusring |
| on-action #171234 | action #FFD60F | 12,69:1 | 4,5:1 | besteht | Hauptbutton |

## Block contrast (Nachtviolett)

| Vordergrund | Fläche | Kontrast | Soll | Ergebnis | Verwendung |
|---|---|---|---|---|---|
| ink #FFFFFF | bg #171234 | 17,91:1 | 4,5:1 | besteht | Text auf Nachtviolett |
| ink-muted #CECAE6 | bg #171234 | 11,27:1 | 4,5:1 | besteht | Nebentext |
| ink-subtle #ABA6C8 | bg #171234 | 7,69:1 | 4,5:1 | besteht | Hinweise |
| ink #FFFFFF | surface #241D47 | 15,65:1 | 4,5:1 | besteht | Text auf dunkler Karte |
| ink-muted #CECAE6 | surface #241D47 | 9,85:1 | 4,5:1 | besteht | Nebentext auf dunkler Karte |
| ink-subtle #ABA6C8 | surface #241D47 | 6,72:1 | 4,5:1 | besteht | Hinweise auf dunkler Karte |
| ink #FFFFFF | surface-strong #332D5E | 12,52:1 | 4,5:1 | besteht | Tabellenkopf dunkel |
| link #FFFFFF | bg #171234 | 17,91:1 | 4,5:1 | besteht | Link |
| on-brand #171234 | brand #D4C9FB | 11,55:1 | 4,5:1 | besteht | Vollbutton auf Dunkel |
| on-brand #171234 | brand-hover #FFFFFF | 17,91:1 | 4,5:1 | besteht | Vollbutton, Zeigen |
| on-brand #171234 | brand-active #C1B3F2 | 9,38:1 | 4,5:1 | besteht | Vollbutton, gedrückt |
| brand #D4C9FB | bg #171234 | 11,55:1 | 4,5:1 | besteht | Icons und Auszeichnung |
| accent #AD99FB | bg #171234 | 7,44:1 | 3,0:1 | besteht | Grafiklinien |
| on-accent #171234 | accent #AD99FB | 7,44:1 | 4,5:1 | besteht | Text auf Akzent |
| on-action #171234 | action #FFD60F | 12,69:1 | 4,5:1 | besteht | Hauptbutton |
| action #FFD60F | bg #171234 | 12,69:1 | 3,0:1 | besteht | Hauptbutton gegen die Fläche |
| focus #D4C9FB | bg #171234 | 11,55:1 | 3,0:1 | besteht | Fokusring |
| line-strong #8B889A | bg #171234 | 5,21:1 | 3,0:1 | besteht | Rand von Eingabefeld |
| line-strong #928EA3 | surface #241D47 | 4,93:1 | 3,0:1 | besteht | Rand auf dunkler Karte |
| ink #FFFFFF | bg #171234 | 17,91:1 | 3,0:1 | besteht | Rand des Rahmenbuttons |
| success #7FE4A5 | bg #171234 | 11,55:1 | 4,5:1 | besteht | Erfolgstext |
| warning #FFB079 | bg #171234 | 10,01:1 | 4,5:1 | besteht | Hinweistext |
| danger #FF9F9F | bg #171234 | 9,14:1 | 4,5:1 | besteht | Fehlertext |
| success #7FE4A5 | success-soft #262F44 | 8,59:1 | 4,5:1 | besteht | Erfolg auf getönter Fläche |
| warning #FFB079 | warning-soft #37283E | 7,63:1 | 4,5:1 | besteht | Hinweis auf getönter Fläche |
| danger #FF9F9F | danger-soft #372643 | 7,05:1 | 4,5:1 | besteht | Fehler auf getönter Fläche |

## Wärmebild Skala

| Stufe | Farbe | OKLab Helligkeit L | Schritt |
|---|---|---|---|
| thermal-1 | #171234 | 0,211 |  |
| thermal-2 | #5A2391 | 0,399 | +0,189 |
| thermal-3 | #D0357D | 0,585 | +0,186 |
| thermal-4 | #FF9340 | 0,765 | +0,180 |
| thermal-5 | #FFEBD3 | 0,950 | +0,185 |

- Helligkeit steigt streng an (81 Stützstellen, in OKLab gemischt): ja
- Reihenfolge bleibt lesbar bei Protanopie (Simulation nach Machado 2009): ja (#021835, #004194, #55617F, #B39F35, #F3EBD2)
- Reihenfolge bleibt lesbar bei Deuteranopie (Simulation nach Machado 2009): ja (#021633, #00418F, #807E79, #CCB83F, #F7F0D4)
- Reihenfolge bleibt lesbar bei Tritanopie (Simulation nach Machado 2009): ja (#0D1A20, #4E3F58, #E11F55, #FF7C82, #FFE6E4)

## Signalgelb bleibt einzig

Abstand im OKLab Farbraum zwischen Signalgelb #FFD60F und jeder anderen Farbe. Ab etwa 0,02 ist ein Unterschied gerade sichtbar. Verlangt wird mindestens 0,1.

| Nächste Farbe | Ton | Wert | Abstand |
|---|---|---|---|
| warning | contrast | #FFB079 | 0,133 |
| thermal-5 | contrast | #FFEBD3 | 0,159 |
| thermal-5 | default | #FFEBD3 | 0,159 |
| thermal-5 | muted | #FFEBD3 | 0,159 |
| warning-soft | default | #FFEDD9 | 0,166 |
| warning-soft | muted | #FFEDD9 | 0,166 |
| Wärmebild Skala, nächste Stelle | Daten | #FFC596 | 0,120 |

- Mindestabstand eingehalten: ja
- Abstand zur Skala bei Protanopie: 0,109 (Signalgelb erscheint als #EFD200)
- Abstand zur Skala bei Deuteranopie: 0,094 (Signalgelb erscheint als #F9DE28)
- Abstand zur Skala bei Tritanopie: 0,016. Diese seltene Form lässt Gelb und Glutweiß verschmelzen. Deshalb trägt der Hauptbutton immer seine Beschriftung und nie nur Farbe.

Geprüfte Paare: 77. Verstöße: 0.
