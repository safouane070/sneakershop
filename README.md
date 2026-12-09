# Sneakershop — Magento 2 + Hyvä

Een sneakerwinkel als oefenproject in Magento 2.4.9, met een eigen Hyvä-thema en drie eigen modules.
Negen winkels (talen), waaronder Arabisch van rechts naar links. Lokaal gebouwd met DDEV.

![Home](docs/home.png)

| Product | Categorie met filters |
|---|---|
| ![Product](docs/product.png) | ![Categorie](docs/category.png) |

| Arabisch (rtl) | Mobiel |
|---|---|
| ![Arabisch](docs/home-arabic-rtl.png) | <img src="docs/product-mobile.png" width="260" alt="Product op mobiel"> |

## Stack

- Magento Open Source 2.4.9, PHP 8.3, MariaDB 11.4, OpenSearch
- Hyvä default theme 1.5 (Tailwind CSS v4, Alpine.js) en Hyvä Luma-checkout
- DDEV (nginx-fpm) in WSL2

## Wat ik zelf heb gebouwd

**Thema `Sneakershop/clean`** (child van `Hyva/default`)
- Eigen home, categoriepagina's met hero, productpagina met kleur- en maatkeuze, cart drawer en quick add
- Gelaagde navigatie (prijs, maat), zoekresultaten, taalwisselaar met vlaggen
- Vertalingen voor 9 talen (`i18n/`)

**Module `Sneakershop_Catalog`**
- Elke kleur van een model is een eigen product; een plugin zet de kleur in de paginatitel
- Reviews met een pasvorm-vraag (valt klein / normaal / groot), opgeslagen in een eigen tabel via `db_schema.xml`
- SEO-tags die Magento mist: hreflang tussen de negen winkels, canonical op home en contentpagina's, schema.org Product
- Open Graph-tags, zodat een gedeelde link titel, foto en prijs toont

**Module `Sneakershop_Rtl`**
- Zet `dir="rtl"` op Arabische pagina's, zodat de layout en Tailwind's `rtl:`-varianten omdraaien
- Prijzen in westerse cijfers, net als de rest van de getallen op de pagina

**Module `Sneakershop_TestPay`**
- Een **testbetaalmethode** (er wordt niets echt betaald): de bestelling wacht op betaling, en een testpagina
  speelt na wat een betaalprovider terugstuurt — betaald (factuur, bedankpagina) of mislukt (bestelling
  geannuleerd, winkelwagen hersteld)

## Wat er in deze repo staat

Alleen mijn eigen code: `app/code/Sneakershop`, `app/design/frontend/Sneakershop`, `composer.json` / `composer.lock`
en de DDEV-config. Magento zelf, `vendor/`, `env.php` en de productdata staan er niet in. De productfoto's zijn ook
weggelaten, omdat ze niet van mij zijn.

## Lokaal draaien (globaal)

```bash
ddev start
ddev composer install
ddev magento setup:install ...   # standaard Magento-installatie
ddev magento setup:upgrade
cd app/design/frontend/Sneakershop/clean/web/tailwind && npm ci && npm run build
```
