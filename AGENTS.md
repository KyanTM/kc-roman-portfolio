# Portfolio van Kyan Collier: achter elke poort een project

Dit is mijn hoofdversie. Vraag ik iets over “het portfolio”, dan gaat het over de site in deze map. Vroeger heette ze version4. Lees eerst [content.md](content.md). Daar staat voor wie ik de site maak en wat erop komt.

De site is ook mijn [opdracht voor UI/UX](UI-UX-individuele-opdracht.pdf). Ik dien ze in via Canvas, ten laatste op 10 januari 2027 om 23.59 uur. Mijn ontwerpverslag is [voortgang.md](voortgang.md).

De oudere versies staan in de map `Portfolio-backup`, naast deze map. Pas daar niets aan en zet er niets van in Git of online. Lees er alleen iets na als ik ernaar vraag.

## Wat ik wil behouden

- Het portfolio is Romeins en modern tegelijk. Je opent poorten om de inhoud te zien, zoals in ons project Artrium.
- De mozaïeken zijn echt berekend, steentje per steentje. Een steentje is een pixel. Dat idee verbindt het Romeinse met de techniek. Plak er geen neon of sciencefiction bij.
- Elk project heeft een eigen gevel, een eigen mozaïek en een eigen muurkleur.
- Mijn logo is een open laptop met de letters KC op het scherm. Het staat in de kop, als mozaïek en in de ingang. Buiten het mozaïek staat er nooit een vlak achter. Op een donkere achtergrond gebruik ik [logo-donker.svg](public/logo-donker.svg). Het schildje boven de poort toont hetzelfde monogram, een K in een C, als een klein donker scherm in een lauwerkrans. Op het fries staat mijn naam. Brons en omber komen uit het logo. Daarnaast gebruik ik Pompejaans rood, oker, groen en pleister.
- Op de startpagina leer je mij kennen. Er is geen aparte pagina ‘Over mij’.
- Lopende tekst is minstens 18 px en een regel blijft kort. Gebeitelde hoofdletters (Cinzel) zijn er alleen voor opschriften en Romeinse cijfers.
- Deze stijl hou ik. Verbeter wat er staat en begin niet opnieuw. Wil je van richting veranderen, toon me dan eerst een voorstel.
- Openen is een extraatje. Elke poort is een gewone link, het menu is altijd bereikbaar en alle tekst staat in de HTML.
- Verzin niets over mij. Vraag door als iets onzeker is. Foto's met andere mensen horen niet op de site. De enige uitzondering is de muur van bezoekers: daar hangt een bezoeker zelf zijn mozaïek op.

## Hoe ik schrijf

- Een knop begint met een werkwoord of zegt wat je krijgt, zoals ‘Open de poort’.
- Een foutmelding zegt wat er misging en wat je kan doen.

Schrijf in vlot Nederlands. Gebruik ‘we’ voor wat we samen deden en ‘ik’ voor mijn bijdrage. Laat marketingtaal weg. Zet geen uitleg op de site over hoe de site gemaakt is, zoals “probeer maar” of “dit bouwde ik na”. Leg een Latijns woord meteen uit.

### Zinnen

- Zet één gedachte in een zin. De meeste zinnen tellen 10 à 12 woorden, en boven de 20 splits je ze.
- Wissel af. Na een langere zin mag een korte komen: “De Romeinen maakten beelden uit kleine blokjes kleur. Een scherm doet precies hetzelfde.”
- Begin met wie iets doet of met wanneer het gebeurt: “Ik hielp de camera en de sensoren aan de praat te krijgen.” Schrijf actief, dus “ik maakte” en niet “er werd gemaakt”.
- Zet een voorwaarde vooraan: “Als er geen beeld binnenkwam, zocht ik mee uit waar het misliep.”
- Verbind zinnen met gewone woorden zoals ‘daarom’, ‘daarna’, ‘zo’ en ‘nu’. Schrijf niet ‘bovendien’, ‘tevens’, ‘echter’ of ‘kortom’.
- Spreek de lezer aan met ‘je’. Schrijf ‘je kan’, niet ‘je kunt’ of ‘u kunt’.
- Vermijd de vorm “niet alleen X, maar ook Y” en rijtjes van drie die er alleen staan omdat het mooi klinkt.

### Leestekens

- Gebruik nooit een em-dash (—), ook geen los streepje als pauze. Maak er twee zinnen van of gebruik een komma.
- Zet een komma tussen twee werkwoorden die bij een ander deel van de zin horen: “De pagina die je zoekt, bestaat niet of niet meer.”
- Zet een komma na een bijzin vooraan, en voor ‘maar’, ‘want’, ‘dus’ en ‘zodat’ als er een nieuwe zin volgt.
- Zet geen komma voor ‘en’ als de zin kort is: “Ik ben Kyan en studeer aan Thomas More.” In een langere zin met een nieuw onderwerp mag het wel.
- Rijg geen zinnen aan elkaar met komma's. Heb je er meer dan twee nodig, dan zijn het waarschijnlijk twee zinnen. Een opsomming mag wel.
- Gebruik geen puntkomma en geen uitroepteken. Een dubbelepunt staat voor een opsomming, een citaat of een voorbeeld, zelden midden in een gewone zin.
- Haakjes zijn zeldzaam. Is iets belangrijk, dan krijgt het een eigen zin.
- Aanhalingstekens zijn gekruld: ‘zo’ voor een woord of knop, “zo” voor een hele zin.

### Opbouw en toon

- Hou heden en verleden uit elkaar. Vertel eerst hoe het bij de Romeinen was en ga daarna naar nu. Spring niet heen en weer binnen één alinea.
- Elke zin sluit aan op de vorige. Lees een tekst na een aanpassing opnieuw in zijn geheel, niet alleen de nieuwe zin.
- Een Romeinse verwijzing zegt iets over mij of mijn werk. Vergelijk dus echt: de Romeinen hielden honden als gezelschap en om het huis te bewaken, en bij ons is dat ook zo.
- Sluit een alinea niet af met een grapje of een losse mooie zin, zoals “Die van ons liggen vooral in de zon”.
- Schrijf zoals ik het aan iemand zou vertellen, met gewone woorden en concrete voorbeelden. ‘Tof’ mag in mijn verslag.
- Zeg eerlijk wat niet werkte en wat ik daarna veranderde. Maak het niet mooier dan het was.
- Gebruik het woord ‘snuiven’ niet.

## Waar staat wat?

- [tokens.css](src/tokens.css) bevat alle kleuren, lettertypes, lettergroottes, afstanden en tijden. `data-vertrek` op een sectie kiest een kleurenset. [stijl.css](src/stijl.css) bevat de vormgeving en gebruikt alleen tokens. Verhoudingen zoals `1fr` of `50%` mogen er wel staan. Een schermbreedte in `@media` ook, want daar werkt een variabele niet.
- [routes](src/routes/) bevat de pagina's. Ze zitten in de map `{-$taal}`, zodat elke pagina in drie talen bestaat. Alle teksten staan in [src/taal](src/taal/), met een bestand per taal: `nl.js`, `en.js` en `fr.js`. Een component haalt ze op met `useTekst()`. [projecten.js](src/projecten.js) bevat wat voor elke taal gelijk is, zoals de gevel en het mozaïek. [adres.js](src/adres.js) geeft elke pagina een canonieke link met een schuine streep op het einde. Na `npm run build` schrijft [sitemap.mjs](scripts/sitemap.mjs) de sitemap, en [robots.txt](public/robots.txt) wijst ernaar. Een nieuwe pagina komt ook in die sitemap.
- [tempel.js](src/tempel.js) is de 3D-ingang en leest haar kleuren uit de tokens, [Ingang.jsx](src/Ingang.jsx) zet die op de pagina. Zonder WebGL blijft een vast beeld staan. [uur.js](src/uur.js) kiest met de klok van de bezoeker ochtend, middag of avond. Elk moment heeft eigen lichttokens en een eigen vast beeld. Na ‘Open de poort’ vlieg je door een zuilengang. [scherven.js](src/scherven.js) laat het laatste beeld daarvan als mozaïek uiteenvallen, met de startpagina erachter.
- [Gevel.jsx](src/Gevel.jsx) is een poort die opengaat. [doorgang.js](src/doorgang.js) berekent de stap tot in de kamer op basis van de deuropening. [bouwers.js](src/bouwers.js) laat twee dragers het mozaïek naar zijn plaats op de pagina brengen. De pijlen bovenaan wisselen meteen van project. [Stukken.jsx](src/Stukken.jsx) bevat wat je op een projectpagina kan bedienen.
- [mozaiek.js](src/mozaiek.js) legt de steentjes, zowel voor de vaste mozaïeken als in het atelier. De kleuren van de steentjes staan daar ook, omdat die code ook zonder browser draait. [Tableau.jsx](src/Tableau.jsx) toont ze.
- [Opgraving.jsx](src/Opgraving.jsx) legt as over het hondenmozaïek op de startpagina, met een bezem en een bordje dat in Romeinse cijfers telt. [vesuvius.js](src/vesuvius.js) berekent en tekent de as, het puimsteen en het water. In de HTML ligt het mozaïek gewoon bloot.
- [Muur.jsx](src/Muur.jsx) toont de muur van bezoekers onder het atelier en [Ophangen.jsx](src/Ophangen.jsx) is het venster om er iets op te hangen. [muurkern.mjs](scripts/muurkern.mjs) bevat de regels van de muur. Op mijn computer bewaart [muur.mjs](scripts/muur.mjs) de steentjes in de map `muur`, die niet in Git staat. Online doet [netlify/muur.mjs](netlify/muur.mjs) dat in Netlify Blobs. Dat zijn twee aparte muren.
- De map [bron](bron/) bevat de scripts voor de beelden. [uitknippen.py](bron/uitknippen.py) knipt de foto's uit, [poorten.py](bron/poorten.py) maakt de gevels in Blender, [muur.py](bron/muur.py) schildert de muur en [omzetten.py](bron/omzetten.py) zet alles om voor de site.

## Wanneer gebruik je wat?

De waarden staan in [tokens.css](src/tokens.css) en schrijf je nergens over. Hier staat wanneer je welke kiest.

**Kleuren**

- Zet op elke sectie een `data-vertrek`. Elk project heeft een eigen vertrek, dat in [projecten.js](src/projecten.js) staat.
- `pleister` is voor lange tekst en beelden. `omber` is de rustige achtergrond rond de poorten, mijn foto en het atelier. Een pagina eindigt ook in `omber`.
- `rood` staat waar je iemand uitnodigt: de ingang, het stuk over het atelier, de muur en contact. `oker` staat bij de honden en bovenaan mijn cv.
- Gebruik in een sectie de namen die zeggen waarvoor ze dienen: `--ground`, `--panel`, `--text`, `--text-soft`, `--line` en `--accent`. Een `--color-` neem je alleen voor iets dat in elk vertrek dezelfde kleur houdt. Denk aan de kop of een gouden lijst.

**Letters**

- `--font-text` is voor alles wat je leest. `--font-carved` is alleen voor opschriften en Romeinse cijfers.
- Een h1, h2 of h3 krijgt zijn grootte vanzelf. `.lead` is de eerste zin onder een titel. `--text-small` is voor een korte opmerking en nooit voor een hele uitleg.

**Afstanden**

- Geef een sectie de klasse `.vertrek`, dan kloppen de marges vanzelf. `--space-page` is de ruimte bovenaan een pagina.
- Binnen een onderdeel gebruik je `--space-2xs` tot `--space-m`. Tussen twee blokken gebruik je `--space-l`.
- Alles waar je op klikt, is minstens `--size-hit` hoog.

**Onderdelen**

- `.knop` is voor wat iemand daar vooral moet doen. In een groep knoppen staat er hoogstens één. `.knop.stil` is de tweede keuze ernaast, of een actie die je zelden nodig hebt, zoals ‘Haal weg’.
- `Gevel` is de link naar een project en `Mozaiek` toont een mozaïek dat zichzelf legt. `Kijker` is voor beelden die je kan vergroten. `Dicht` toont dat de muur van bezoekers even niet bereikbaar is.

## De muur van bezoekers

- Een foto verlaat de browser nooit. Alleen de steentjes en de naam worden verstuurd, en pas na een vinkje.
- Een mozaïek hangt er meteen, zonder goedkeuring. `npm run muur` toont mijn geheime beheerlinks, voor online en voor mijn computer. Verandert `muur/sleutel.txt`, pas dan ook de afdruk in [netlify/muur.mjs](netlify/muur.mjs) aan. Daarmee krijgt elk mozaïek een knop ‘Haal weg’. Zet die link nooit in Git of in een verslag.
- Hang er nooit verzonnen bezoekers op, ook niet als voorbeeld.

## Drie talen

- Nederlands staat op `/`, Engels op `/en/` en Frans op `/fr/`. De Nederlandse woorden in het adres blijven in elke taal gelijk, zoals `/en/projecten/`.
- Zet geen tekst rechtstreeks in een component. Een nieuwe of aangepaste tekst komt in de drie taalbestanden. [talen.mjs](scripts/talen.mjs) stopt de build als er een vertaling ontbreekt.
- Een link maak je met `t.naar('/cv')`, zodat de bezoeker in zijn taal blijft.
- Het Nederlands is de bron. Het Frans spreekt de lezer aan met ‘vous’ en krijgt een vaste spatie voor een dubbelepunt, een vraagteken en binnen « ».
- De site kiest nooit zelf een taal en gebruikt geen vlaggen. Elke taal heeft een eigen cv als pdf in `public`. Verandert er iets aan mijn cv, pas dan de drie versies in Canva aan.

## Iets nieuws toevoegen

- Een nieuw project komt in [projecten.js](src/projecten.js), met een gevel, deuren, een mozaïek en een `data-vertrek`. De feiten en het verhaal komen in de drie taalbestanden. [projecten.$id.jsx](src/routes/%7B-$taal%7D/projecten.$id.jsx) zet ze op de pagina.
- Een nieuwe foto voor een mozaïek komt in [bron/fotos](bron/fotos/). Voeg ze toe in [uitknippen.py](bron/uitknippen.py) en in [mozaieken.mjs](scripts/mozaieken.mjs).
- Gebruik voor een kleur, letter, afstand of tijd altijd een token. Bestaat die nog niet, maak ze dan eerst in [tokens.css](src/tokens.css) met een naam die zegt waarvoor ze dient.
- Gebruik de bestaande knop (`.knop` en `.knop.stil`). Elk onderdeel heeft een stijl voor hover en een zichtbare focus. Kan je het even niet gebruiken, geef het dan ook een uitgeschakelde stijl. Laadt er iets of kan er iets mislukken, voorzie dan ook een lege, laad- en foutstatus zoals in [het atelier](src/routes/%7B-$taal%7D/atelier.jsx).
- Verandert er iets aan de structuur, pas dan content.md aan. Zet belangrijke keuzes met een voor en na in voortgang.md, met de screenshots in [verslag](verslag/).

## Zoekmachines en crawlers

De opdracht vraagt dat de inhoud al in de HTML staat die de server stuurt. Zoekmachines en AI-crawlers voeren vaak geen JavaScript uit. Ze moeten mijn site even goed kunnen lezen als een bezoeker.

- Elke pagina wordt bij `npm run build` als volledige HTML gebouwd (TanStack Start met prerender). Tekst, titels, links en alt-teksten staan in die HTML. JavaScript maakt de pagina alleen levend: de poort, het 3D-model, het atelier en de muur. Laat nooit inhoud pas in de browser verschijnen.
- Een intro, animatie of 3D-scène mag de tekst niet verbergen. Zonder JavaScript zie je meteen de inhoud.
- Elke pagina heeft een eigen `title`, `description`, precies één `h1` en een canonieke link via [adres.js](src/adres.js). Een nieuwe pagina komt ook in [sitemap.mjs](scripts/sitemap.mjs).
- Links zijn gewone `<a href>` naar het adres met een schuine streep op het einde, zodat er geen doorverwijzing nodig is.
- Netlify stuurt de bestanden uit `dist/client` door zoals ze zijn, met [robots.txt](public/robots.txt) en `sitemap.xml`. Komt er ooit andere hosting, dan moet die ook gewoon die statische HTML sturen.
- `npm test` kijkt dit na zonder JavaScript. Na `npm run online` zie je met `curl https://kyancollier.be/cv/` wat een crawler krijgt.

## Git

Commits staan alleen op mijn naam, zonder vermelding van een AI. De gebruikte AI-tools staan onderaan in voortgang.md. Commit, push of publiceer alleen als ik het vraag.

## Bouwen en nakijken

- `npm run dev` start de site op poort 5284. `npm run build` schrijft elke pagina als HTML in `dist/client`. De site staat op https://kyancollier.be, bij Netlify. `npm run online` bouwt de site en zet ze daar live. Doe dat alleen als ik het vraag. Een push naar GitHub zet niets online.
- `npm run mozaieken` legt de vaste mozaïeken opnieuw.
- Draai `npm run build` en daarna `npm test` na elke aanpassing. De controle bekijkt alle pagina's in drie talen op zes schermmaten, van 320 tot 1920 px. Ze zoekt eerst naar losse waarden in stijl.css. Daarna let ze op contrast, klikzones en tekst die buiten beeld valt. Tot slot opent ze een poort met het toetsenbord, probeert ze het atelier en test ze de site zonder JavaScript en met minder beweging.
- Met `python bron/controle.py gedrag muur` draai je alleen die stukken. Ze staan in `STUKKEN` in [controle.py](bron/controle.py). Losse stukken kunnen naast elkaar draaien, maar niet meer dan een viertal tegelijk.
- Pas je de ingang aan, draai dan ook `python bron/controle.py ingang`. Dat maakt de vaste beelden opnieuw.
- Bekijk de pagina's daarna zelf.
