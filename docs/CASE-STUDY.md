# Sneakershop: een Magento 2 sneakerwinkel met Hyvä

Een complete webwinkel voor sneakers, van homepagina tot betaalpagina, gebouwd op Magento 2.4 met een eigen Hyvä-thema (Tailwind CSS). Lokaal ontwikkeld in DDEV, getest met Playwright.

![De homepagina opent: het kleurvlak gaat open van een afgeronde kaart naar de volle breedte](img/01-hero-opening.png)

## Het idee

De schoen is het product, dus de schoen staat centraal: elk paar op een eigen kleurvlak, de modelnaam groot erachter, en een winkel die rustig blijft zodat de producten spreken. Geen banners, geen pop-ups, geen kaarten met schaduwen.

![De openingsfoto met de modelnaam erachter en vier paren om uit te kiezen](img/02-hero.png)

## Wat er gebouwd is

**Thema en ontwerp**
- Eigen Hyvä-thema (`Sneakershop/clean`) met één lettertype (Satoshi), een vaste reeks tekstgroottes en kleurvlakken in plaats van lijnen.
- Eigen kindthema op Luma voor de checkout (`Sneakershop/checkout`), met dezelfde letters en kleuren als de winkel.
- Beweging volgens de principes van Emil Kowalski: alleen `transform`, `opacity` en `clip-path`, één eigen animatiecurve, hover-effecten alleen voor een muis, en alles uit voor wie minder beweging wil.

**Winkelfuncties**
- Snel toevoegen vanuit het raster: maatkeuze op de kaart, zonder naar de productpagina te hoeven.
- "Jouw maat": één keer een maat kiezen op de homepagina, in een categorie of op een productpagina; daarna laat het raster zien wat er in die maat is en staat de maat op elke productpagina al klaar.
- Productpagina met inzoomen onder de muis, een koopkolom die meescrolt, voorraad per maat en de werkelijke bezorgdag (voor 22:00 besteld, morgen in huis, niet op zondag).
- Winkelwagen als lade die openschuift met het nieuwe paar, zonder dat de pagina herlaadt.
- Een testbetaalpagina (eigen module `Sneakershop_TestPay`) die duidelijk zegt dat het een test is, met vier uitkomsten: betaald, mislukt, geannuleerd en niet bereikbaar.

**Negen talen**, waaronder Arabisch dat van rechts naar links loopt (eigen module `Sneakershop_Rtl`).

![Categoriepagina: het raster met een brede foto erin en de filters](img/03-categorie.png)

![Productpagina: inzoomen onder de muis, de maat staat al klaar](img/04-product-zoom.png)

## Kwaliteit, gemeten

| Wat | Hoe | Uitkomst |
|---|---|---|
| Werkt de winkel? | Playwright, op laptop- en telefoonformaat | 63 tests geslaagd |
| Toegankelijk? | axe-core, WCAG 2.1 A en AA, op alle hoofdpagina's | geen fouten |
| Verandert er onbedoeld iets? | screenshotvergelijking van vijf pagina's | stabiel |
| Zijn alle pagina's in orde? | eigen crawler over alle 520 pagina's in alle talen: fouten in de console, kapotte afbeeldingen, koppen, alt-teksten, Engelse tekst op een niet-Engelse pagina, horizontaal scrollen op de telefoon | geen fouten in opmaak of inhoud |
| Snel en vindbaar? | Lighthouse CI | 100 voor prestaties, toegankelijkheid, best practices en SEO |

De zoekpagina krijgt bewust 63 voor SEO: zoekresultaten horen niet in Google.

![De lade met het nieuwe paar](img/05-winkelwagen-lade.png)

![De checkout in de huisstijl van de winkel](img/06-checkout.png)

## Keuzes die het verschil maken

- **De openingsfoto opent als één moment.** Het kleurvlak gaat open van een afgeronde kaart naar de volle breedte en de schoen landt op zijn hiel. De letters van de modelnaam komen één voor één omhoog. De schoen is vanaf het eerste beeld zichtbaar, zodat de laadsnelheid niet lijdt.
- **Een toets met een reden.** Elke animatie heeft een doel: laten zien dat er iets gebeurt, of waar iets vandaan komt. Wat vaak gebeurt, zoals hover, is kort en klein.
- **Toegankelijkheid zit in het ontwerp, niet erachteraan.** Contrast is per kleur nagemeten (de grijze tekst is donkerder gemaakt tot boven 4,5:1), knoppen hebben een naam die overeenkomt met de zichtbare tekst, focus is overal zichtbaar, en bewegende onderdelen hebben een pauzeknop.
- **Licht voor de laptop.** De tests draaien één browser tegelijk, en de ontwikkelomgeving is beperkt tot 4 GB.

## Techniek

Magento 2.4 · Hyvä (Tailwind CSS, Alpine.js) · Luma-kindthema voor de checkout · PHP · DDEV in WSL · Playwright · axe-core · Lighthouse CI · Mailpit

## Eerlijk vermeld

- Dit is een portfolioproject dat lokaal draait; er is geen echte winkel en er worden geen echte betalingen gedaan.
- Er staan geen verzonnen reviews of klanten op de site.
