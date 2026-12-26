# Portfolio van Kyan Collier

Lees eerst [content.md](content.md). Ik maak dit portfolio voor wie een stagiair of een beginnende ontwikkelaar zoekt. Die persoon moet meteen een project kunnen openen en mijn bijdrage vinden. Mijn cv en contactgegevens blijven bereikbaar via het menu.

Dit is mijn hoofdversie, vroeger version4. De oudere versies staan in `Portfolio-backup`, naast deze map. Lees daar alleen iets na als ik erom vraag. Pas er niets aan en zet er niets van in Git of online.

De site is ook mijn [opdracht voor UI/UX](UI-UX-individuele-opdracht.pdf). Ik dien ze in via Canvas, ten laatste op 10 januari 2027 om 23.59 uur. Mijn ontwerpverslag is [voortgang.md](voortgang.md).

## Wat ik wil behouden

- In Artrium open je een Romeinse poort om een museum te bezoeken. Hier zit achter elke poort een project met een eigen gevel, mozaïek en muurkleur.
- Een steentje is een pixel. Bereken de mozaïeken steentje per steentje. Hou de combinatie van Romeins en modern. Laat neon, sciencefiction, pillen met trefwoorden en rijen identieke kaartjes weg.
- Mijn logo is een open laptop met KC op het scherm. Gebruik op een donkere achtergrond [logo-donker.svg](public/logo-donker.svg). Buiten het mozaïek komt er geen vlak achter. Boven de poort staat de K in de C op een donker scherm in een lauwerkrans. Op het fries staat mijn naam.
- Op Start leer je mij kennen. Er is geen aparte pagina ‘Over mij’. Onder elke poort staan de projectnaam en één zin. Op de projectpagina komt ‘Wat ik deed’ eerst bij de feiten.
- De ingang heeft één knop, ‘Open de poort’. Het menu blijft bereikbaar. De projectpoorten zijn gewone links. Zonder JavaScript of met minder beweging zie je de inhoud meteen.
- Deze stijl hou ik. Verbeter wat er staat en begin niet opnieuw. Wil je van richting veranderen, toon me dan eerst een voorstel.
- Verzin geen gegevens, cijfers, projecten of reviews. Vraag door als iets onzeker is. Benoem testgegevens bij het beeld, zoals bij Feest op Tafel.
- Gebruik geen foto’s met andere mensen. Op de muur kan een bezoeker zelf een mozaïek ophangen van zichzelf of van iets dat bij die persoon past. Anonimiseer gegevens van klanten en testpersonen voor je ze aan AI geeft, tenzij ze toestemming gaven.
- Controleer of je andermans tekst of beeld mag gebruiken. Vermeld de bron in [content.md](content.md), ook bij beelden die met AI gemaakt zijn.

## Hoe ik schrijf

Schrijf zoals ik het aan iemand vertel. Gebruik ‘we’ voor wat we samen deden en ‘ik’ voor mijn bijdrage. Laat marketingtaal en uitleg over de bouw van de site weg. Leg een Latijns woord meteen uit.

- Vervang ‘ervaring met hardware’ door wat ik deed. “Ik hielp de camera en de sensoren aan de praat te krijgen.”
- Maak ‘probleemoplossend’ concreet. “Als er geen beeld of meting binnenkwam, zocht ik mee uit waar het misliep.”
- Een knop begint met een werkwoord of zegt wat je krijgt, zoals ‘Download mijn cv (pdf)’.
- Een foutmelding zegt wat er misging en wat je kan doen. “Dit is geen foto. Kies een jpg, png of webp.”

### Zinnen

- Zet één gedachte in een zin. Mik meestal op 10 à 12 woorden. Splits zinnen boven de 20 woorden.
- Wissel af. “De Romeinen maakten beelden uit kleine blokjes kleur. Een scherm doet precies hetzelfde.”
- Begin met wie iets doet of wanneer het gebeurt. Schrijf actief, bijvoorbeeld ‘ik maakte’.
- Zet een voorwaarde vooraan, zoals in de zin over de meting hierboven.
- Verbind zinnen met gewone woorden zoals ‘daarom’, ‘daarna’, ‘zo’ en ‘nu’. Schrijf niet ‘bovendien’, ‘tevens’, ‘echter’ of ‘kortom’.
- Spreek de lezer aan met ‘je’. Schrijf ‘je kan’, niet ‘je kunt’ of ‘u kunt’.
- Vermijd de vorm ‘niet alleen X, maar ook Y’. Maak geen rijtjes van drie om het ritme.

### Leestekens

- Gebruik nooit een gedachtestreep, ook geen los streepje als pauze. Maak er twee zinnen van of gebruik een komma.
- Zet een komma tussen werkwoorden van twee zinsdelen. “De pagina die je zoekt, bestaat niet of niet meer.”
- Zet een komma na een bijzin vooraan. Schrijf er ook een voor ‘maar’, ‘want’, ‘dus’ en ‘zodat’ als een nieuwe zin volgt.
- Geen komma voor ‘en’ in een korte zin. “Ik ben Kyan en studeer aan Thomas More.” In een langere zin met een nieuw onderwerp mag het wel.
- Rijg geen zinnen aan elkaar met komma’s. Splits bij meer dan twee komma’s, behalve in een opsomming.
- Gebruik geen puntkomma of uitroepteken. Hou de dubbelepunt voor een opsomming, citaat of voorbeeld.
- Haakjes zijn zeldzaam. Is iets belangrijk, dan krijgt het een eigen zin.
- Gebruik gekrulde aanhalingstekens. Schrijf ‘zo’ voor een knop of woord en “zo” voor een hele zin.

### Opbouw en toon

- Hou heden en verleden uit elkaar. Vertel eerst hoe het bij de Romeinen was en ga daarna naar nu. Spring niet heen en weer binnen één alinea.
- Laat elke zin aansluiten op de vorige. Lees na een aanpassing de hele tekst opnieuw.
- Een Romeinse verwijzing zegt iets over mij of mijn werk. De Romeinen hielden honden als gezelschap en om het huis te bewaken. Bij ons is dat ook zo.
- Eindig een alinea zonder los grapje of versiering. Laat zinnen zoals “Die van ons liggen vooral in de zon” weg.
- Gebruik gewone woorden en concrete voorbeelden. ‘Tof’ mag in mijn verslag.
- Zeg eerlijk wat niet werkte en wat ik daarna veranderde. Maak het niet mooier dan het was.
- Gebruik het woord ‘snuiven’ niet.

## Design system

Alle kleuren, lettertypes, lettergroottes, afstanden en tijden staan in [tokens.css](src/tokens.css). Gebruik in [stijl.css](src/stijl.css) en de componenten alleen de namen. Voeg een ontbrekend token eerst toe in `tokens.css`. Verhoudingen zoals `1fr` en `50%` mogen wel rechtstreeks in de CSS. Een schermbreedte in `@media` ook, want daar werkt een variabele niet.

| Wat maak je? | Welke keuze hoort daarbij? |
| --- | --- |
| Een sectie | Kies met `data-vertrek` een kleurenset. Gebruik `pleister` voor uitleg en beelden. Kies `omber` bij mijn foto, rond de poorten, in het atelier en in de voet. Kies `rood` voor de ingang, de uitnodiging voor het atelier, de muur en contact. Gebruik `oker` bij de honden en bovenaan mijn cv. |
| Een project | Lees het vertrek uit [projecten.js](src/projecten.js). Gebruik dezelfde kleuren voor de projectkop en de muur achter de poort. |
| Een kleur | Gebruik `--ground` en `--panel` voor achtergronden, `--text` en `--text-soft` voor tekst. Kies `--line` voor lijnen en `--accent` voor nadruk. Gebruik de `--color-`-tokens alleen voor een vaste kleur zoals het brons van een lijst. |
| Een tekstblok | Gebruik `--font-text`, `--text-body` en `--measure` voor korte regels. Koppen krijgen hun grootte vanzelf. De eerste zin onder de titel krijgt `.lead`. Ga nooit kleiner dan `--text-small`. Gebruik dat alleen voor een korte opmerking. Hou `--font-carved` voor opschriften en Romeinse cijfers. |
| Een indeling | Gebruik `.vertrek` voor de marges en kolommen. Lijn de titel en de tekst uit op dezelfde linkerrand met `--space-edge`. Gebruik `--space-page` bovenaan een pagina. |
| Een groep | Hou een label dicht bij de bijbehorende waarde. Gebruik binnen een onderdeel `--space-2xs` tot `--space-m` en tussen blokken `--space-l`. Op een smal scherm blijven label en waarde samen. |
| Een actie | Groepeer knoppen met `.knoppen`. Geef per groep één hoofdactie `.knop`. Gebruik `.knop.stil` voor de andere keuze, zoals ‘Alle projecten’ naast ‘Open de poort’. |

### Onderdelen en bediening

- Gebruik een link voor een bestemming en een `button` voor een handeling. Geef invoervelden een label. Geef informatieve beelden een alt-tekst en decoratieve beelden `alt=""`.
- Maak alles bereikbaar met het toetsenbord. Geef hover en `:focus-visible` een eigen stijl. Verstop geen informatie achter hover. Na een paginawissel krijgt de nieuwe titel focus. Sluit een venster met Escape en geef de focus terug.
- Voorzie in beide richtingen minstens `--size-hit` voor de klikzone. De [opgave](UI-UX-individuele-opdracht.pdf) vraagt minstens 44 bij 44 px en een tekstcontrast van 4,5 op 1. Controleer tekst over een foto ook op het lichtste deel.
- Toon een uitgeschakelde actie met `disabled`. Leg een fout uit in tekst bij het veld. Kijk bij `Prijs` in [Stukken.jsx](src/Stukken.jsx) hoe `aria-describedby` de melding aan het veld koppelt. De laatste geldige prijs blijft zichtbaar.
- Volg bij laden en fouten het [atelier](src/routes/%7B-$taal%7D/atelier.jsx). Zonder foto kan je er een kiezen. Tijdens het leggen telt de site de steentjes. Pas daarna kan je bewaren of ophangen. Bij een fout kan je een andere foto kiezen.
- Meld het resultaat van een actie. Op [Contact](src/routes/%7B-$taal%7D/contact.jsx) bevestigt een statusbericht dat het kopiëren gelukt is. Bij een fout blijft het adres geselecteerd.

## Waar staat wat?

- [De routes](src/routes/%7B-$taal%7D/) bevatten de pagina’s. [`__root.jsx`](src/routes/__root.jsx) bevat de kop, de taalkeuze, de voet en de melding bij een verkeerd adres.
- [Ingang.jsx](src/Ingang.jsx) toont de 3D-ingang uit [tempel.js](src/tempel.js). [uur.js](src/uur.js) kiest ochtend, middag of avond. Elk moment heeft eigen lichttokens en een vast beeld voor als WebGL ontbreekt. [scherven.js](src/scherven.js) laat het laatste beeld van de zuilengang uiteenvallen.
- [Gevel](src/Gevel.jsx) is de link naar een project. Gebruik een h3 op Start en een h2 in het projectoverzicht. [doorgang.js](src/doorgang.js) berekent de stap door de deur. [bouwers.js](src/bouwers.js) laat twee dragers het mozaïek ophangen. De pijlen bovenaan wisselen meteen van project.
- [Stukken.jsx](src/Stukken.jsx) bevat `Kijker` om beelden te vergroten, `Ticketpoort` voor Artrium, `Prijs` voor Feest op Tafel en `Datamodel` voor KVV Rauw.
- [Mozaiek](src/Tableau.jsx) toont een vast mozaïek dat zichzelf legt. [mozaiek.js](src/mozaiek.js) berekent de steentjes en hun kleuren, ook buiten de browser. [Opgraving.jsx](src/Opgraving.jsx) legt as over de hond. [vesuvius.js](src/vesuvius.js) tekent de as, het puimsteen en het water.
- In [bron](bron/) maakt [poorten.py](bron/poorten.py) de gevels in Blender. [muur.py](bron/muur.py) schildert de muur. [omzetten.py](bron/omzetten.py) maakt de beelden klaar voor de site.

## De muur van bezoekers

- [Muur.jsx](src/Muur.jsx) toont de mozaïeken. Bij een storing toont [Dicht.jsx](src/Dicht.jsx) de gesloten poort en uitleg. Een eigen mozaïek bewaren blijft mogelijk.
- Laat de bezoeker zelf een naam, rol en reden voor het bezoek invullen. Elk veld mag leeg blijven. Toon de tekst onder het mozaïek. Gebruik de grenzen uit [muurvelden.js](src/muurvelden.js) in het formulier en op de server.
- De foto blijft in de browser. [Ophangen.jsx](src/Ophangen.jsx) verstuurt de steentjes, de ingevulde tekst en het akkoord pas na het vinkje en ‘Hang op’. [muurdata.js](src/muurdata.js) bewaart de verwijdercode in die browser.
- [muurkern.mjs](scripts/muurkern.mjs) bevat de regels. [muur.mjs](scripts/muur.mjs) bewaart lokaal in `muur`, buiten Git. [netlify/muur.mjs](netlify/muur.mjs) gebruikt online Netlify Blobs. Hou de twee muren gescheiden.
- Een mozaïek hangt er meteen, zonder goedkeuring. `npm run muur` toont mijn geheime beheerlinks, voor online en voor mijn computer. Verandert `muur/sleutel.txt`, pas dan ook de afdruk in [netlify/muur.mjs](netlify/muur.mjs) aan. Daarmee krijgt elk mozaïek een knop ‘Haal weg’. Zet die link nooit in Git of in een verslag.
- Hang er nooit verzonnen bezoekers op, ook niet als voorbeeld.

## Drie talen

- Haal teksten in een component op met `useTekst()`. Pas [nl.js](src/taal/nl.js), [en.js](src/taal/en.js) en [fr.js](src/taal/fr.js) samen aan, ook voor foutmeldingen en alt-teksten. [talen.mjs](scripts/talen.mjs) stopt de build als een vertaling ontbreekt.
- Nederlands staat op `/`, Engels op `/en/` en Frans op `/fr/`. De Nederlandse woorden in het adres blijven in elke taal gelijk, zoals `/en/projecten/`.
- Een link maak je met `t.naar('/cv')`, zodat de bezoeker in zijn taal blijft.
- Het Nederlands is de bron. Spreek de lezer in het Frans aan met ‘vous’. Plaats een vaste spatie voor een dubbelepunt of vraagteken en binnen « ».
- De site kiest nooit zelf een taal en gebruikt geen vlaggen. Elke taal heeft een eigen cv als pdf in `public`. Verandert er iets aan mijn cv, pas dan de drie versies in Canva aan.

## Iets nieuws toevoegen

- Voeg een project met gevel, deuren, opening, mozaïek en vertrek toe aan [projecten.js](src/projecten.js). Zet de feiten en het verhaal in de drie taalbestanden. Koppel het verhaal in `VERHAAL` in [projecten.$id.jsx](src/routes/%7B-$taal%7D/projecten.$id.jsx).
- Zet de foto in [bron/fotos](bron/fotos/). Voeg ze toe in [uitknippen.py](bron/uitknippen.py) en [mozaieken.mjs](scripts/mozaieken.mjs). Voorzie voor een project ook de kleine versie voor de deur. Met `npm run mozaieken` leg je de vaste mozaïeken opnieuw.
- Bij een nieuwe pagina werk je de testpaden in [controle.py](bron/controle.py) bij. Pas bij een structuurwijziging [content.md](content.md) aan. Zet belangrijke keuzes met beelden voor en na in [voortgang.md](voortgang.md). Bewaar de screenshots in [verslag](verslag/).

## HTML en zoekmachines

- TanStack Start bouwt de pagina’s vooraf als HTML. Zet titels, projectteksten, links en alt-teksten in die HTML. Zonder JavaScript blijft de inhoud leesbaar. Het atelier berekent een eigen mozaïek in de browser en haalt daar de mozaïeken van bezoekers op.
- Geef elke inhoudspagina één h1, een eigen titel en een beschrijving. Gebruik `hoofd` uit [adres.js](src/adres.js) voor de canonieke link en de taalversies. Interne paginalinks eindigen op een schuine streep.
- [sitemap.mjs](scripts/sitemap.mjs) neemt projecten automatisch op. Voeg andere inhoudspagina’s toe aan `paden`. [robots.txt](public/robots.txt) verwijst naar de sitemap. De [foutpagina](src/routes/%7B-$taal%7D/404.jsx) heeft een eigen titel en `noindex` en blijft buiten de sitemap.
- Netlify stuurt de HTML uit `dist/client` zoals ze is. Behoud dat bij een andere host. Met `curl https://kyancollier.be/cv/` zie je wat een crawler krijgt.

## Git

Commits staan alleen op mijn naam, zonder vermelding van een AI. De gebruikte AI-tools staan onderaan in voortgang.md. Commit, push of publiceer alleen als ik het vraag.

## Bouwen en nakijken

- `npm run dev` start de site op poort 5284. `npm run build` schrijft elke pagina als HTML in `dist/client`. De site staat op https://kyancollier.be, bij Netlify. `npm run online` bouwt de site en zet ze daar live. Doe dat alleen als ik het vraag. Een push naar GitHub zet niets online.
- Draai na elke aanpassing `npm run build` en daarna `npm test`. De controle zoekt losse waarden in [stijl.css](src/stijl.css). Ze bekijkt de drie talen op zes schermmaten van 320 tot 1920 px. Ze meet contrast en klikzones en zoekt tekst buiten beeld. Ze test ook een projectpoort met het toetsenbord, het atelier, pagina’s zonder JavaScript en minder beweging.
- Met `python bron/controle.py gedrag muur` draai je alleen die stukken. Ze staan in `STUKKEN` in [controle.py](bron/controle.py). Losse stukken kunnen naast elkaar draaien, maar niet meer dan een viertal tegelijk.
- Pas je de ingang aan, draai dan ook `python bron/controle.py ingang`. Dat maakt de vaste beelden opnieuw.
- Bekijk de pagina’s daarna zelf. Volg met het toetsenbord de weg van ‘Projecten’ via Artrium naar de cv-download. Controleer ook een lange titel, een ontbrekend beeld en de leesbaarheid bij 200% zoom.
