# Sneakershop

Een sneakerwinkel op **Magento 2.4** met een eigen **Hyvä**-thema (Tailwind CSS, Alpine.js): van homepagina tot testbetaling, in negen talen, getest met Playwright.

**[Bekijk de demovideo (42 s)](docs/demo-sneakershop.webm)**: van de opening van de homepagina tot de checkout.

[demo-sneakershop.webm](https://github.com/user-attachments/assets/3762924f-7a8b-48d4-8623-fb96f548cd27)


![De homepagina: elk paar op een eigen kleurvlak, de modelnaam groot erachter](docs/img/02-hero.png)

## Wat er in zit

- **Eigen Hyvä-thema** (`app/design/frontend/Sneakershop/clean`): één lettertype, kleurvlakken in plaats van lijnen, beweging die iets uitlegt (een openingsmoment op de homepagina, een lade voor de winkelwagen) en die uit staat voor wie minder beweging wil.
- **Checkout in dezelfde stijl** (`app/design/frontend/Sneakershop/checkout`): een kindthema op Luma, met dezelfde letters en kleuren.
- **Jouw maat:** kies één keer een maat; daarna toont het raster wat er in die maat is en staat de maat op elke productpagina al klaar.
- **Snel toevoegen** vanuit het raster, **inzoomen** onder de muis op de productpagina, en de **echte bezorgdag** (voor 22:00 besteld, morgen in huis, niet op zondag).
- **Eigen modules** (`app/code/Sneakershop`):
  - `TestPay`: een testbetaalpagina die duidelijk zegt dat het een test is, met vier uitkomsten (betaald, mislukt, geannuleerd, niet bereikbaar) die zich gedragen zoals bij een echte betaalprovider.
  - `Rtl`: Arabisch van rechts naar links, met westerse cijfers in prijzen.
  - `Catalog`: SEO (canonical, hreflang, JSON-LD), sociale previews, kleur in de paginatitel, pasvorm bij reviews.
- **Negen talen:** Nederlands, Engels, Duits, Frans, Spaans, Italiaans, Deens, Noors en Arabisch.

## Kwaliteit

| Wat | Hoe | Uitkomst |
|---|---|---|
| Werkt de winkel? | Playwright op laptop- en telefoonformaat: winkelwagen, checkout, alle betaaluitkomsten, orderbevestiging per mail | 63 tests geslaagd |
| Toegankelijk? | axe-core, WCAG 2.1 A en AA | geen fouten |
| Verandert er onbedoeld iets? | screenshotvergelijking van vijf pagina's | stabiel |
| Zijn alle pagina's in orde? | eigen crawler over alle 520 pagina's in alle talen | geen fouten in opmaak of inhoud |
| Snel en vindbaar? | Lighthouse CI | 100 voor prestaties, toegankelijkheid, best practices en SEO |

Meer over de keuzes en het proces: [docs/CASE-STUDY.md](docs/CASE-STUDY.md).

## Zelf draaien

Deze repository bevat alleen het eigen werk: de thema's, de modules, de tests en de DDEV-instellingen. Magento zelf, Hyvä en de productdata komen er bij installatie bij.

1. Installeer [DDEV](https://ddev.com) en Docker.
2. Maak een Magento 2.4-project met deze `composer.json` en zet deze mappen erin. Composer vraagt je eigen (gratis) toegangssleutels van repo.magento.com in `auth.json`; die staan bewust niet in deze repository.
3. `ddev start`, `ddev composer install` en `ddev exec bin/magento setup:install` met je eigen gegevens.
4. Activeer het thema `Sneakershop/clean` en bouw de CSS: `cd app/design/frontend/Sneakershop/clean/web/tailwind && npm ci && npm run build`.
5. Tests: zie [dev/tests/e2e/README.md](dev/tests/e2e/README.md).

## Eerlijk vermeld

- Een portfolioproject dat lokaal draait: geen echte winkel, geen echte betalingen.
- Er staan geen verzonnen reviews of klanten op de site.
- Productfoto's en merknamen zijn van hun eigenaars en worden hier alleen als voorbeeld getoond.
