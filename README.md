# Lärarverkstaden

En statisk verktygssamling för gymnasiets undervisning. Körs direkt i webbläsaren utan konto, serverkod, analysverktyg eller betalda AI-tjänster.

- **Startsida:** [Lärarverkstaden](https://teachertoolsys.github.io/Korsordsverkstaden/verktyg/)
- **Korsord:** [Korsordsverkstaden](https://teachertoolsys.github.io/Korsordsverkstaden/)

## Gemensamma verktyg

- Korsord med text- och bildledtrådar, elevfil och separat facit.
- Begreppskort och matchning av begrepp med förklaringar.
- Diskussionskort med valfri tanketimer.
- Quiz med egna flervalsfrågor eller frågor från en begreppslista.

## Ämneslådor

| Ämne | Första aktivitet |
| --- | --- |
| Matematik | Procentlabbet: delen, procentandelen och förändringar |
| Svenska | Textverkstaden: argumenterande text |
| Engelska | Speaking studio: resonemang och samtalsstöd |
| Entreprenörskap och företagande | Idéverkstaden: idé, kund och första test |
| Psykologi | Fallverkstaden: observation, analys och alternativa förklaringar |
| Juridik | Rättsfallsverkstaden: fakta, rättsfråga, källor och tillämpning |
| Filosofi | Dilemmaverkstaden: perspektiv, skäl och invändningar |

Lärarna kan redigera starttexter och frågor. Exemplen är handskrivna startpunkter och ska anpassas till undervisningen. Skrivuppgifter har inget automatiskt facit; rättsfallsverkstaden kräver att läraren anger relevanta, aktuella rättskällor.

## Dela och spara

**Ladda ner elevfil** skapar en fristående HTML-fil med övning och stilmall. Bifoga den i exempelvis Teams. Eleven laddar ner filen och öppnar den i Edge eller Chrome. Nya verktygens elevfiler kräver inte internet; korsordets externa Läs mer-länkar kräver internet.

**Spara underlag** skapar en redigerbar JSON-fil. Öppna den i samma verktyg och ämneslåda med **Öppna underlag**. Underlag och elevfiler har olika syften.

Utkast och elevens skrivsvar lagras lokalt med `localStorage` när webbläsaren tillåter det. De synkas inte och skickas inte till läraren. Elever kan ladda ner sina skrivsvar som text eller skriva ut dem. Lokal lagring av filer kan fungera olika i olika webbläsare; nedladdning av underlag och svar är det portabla alternativet.

Facit för självrättande övningar finns i elevfilen. Verktygen är avsedda för träning, inte säkra examinationer.

## Filer och publicering

`index.html` är det befintliga korsordsverktyget. `verktyg/index.html`, `style.css`, `data.js` och `app.js` utgör samlingen. `data.js` innehåller ämnesexemplen. Inga externa typsnitt eller skript laddas.

GitHub Pages publicerar från `main` och `/ (root)`. För lokal utveckling:

```sh
python -m http.server 8765
```

Öppna sedan `http://localhost:8765/verktyg/`. För att lägga till ett ämne: komplettera `SUBJECTS` i `verktyg/data.js` med ett unikt ID, rubrik, exempel och aktivitetens typ.
