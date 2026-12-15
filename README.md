# Bunn Roasters

Small-batch coffee from Jabal Al-Weibdeh, roasted this week and delivered across Amman.

**Live demo:** [English](https://naderdweik.github.io/bunn-roasters/) · [العربية](https://naderdweik.github.io/bunn-roasters/ar/)

> **Concept project.** Bunn Roasters is a fictional business, not a real client. This site was designed and built as a portfolio piece by Nibnee.

![Bunn Roasters, English version](screenshots/en.webp)

<details>
<summary>Arabic version</summary>

![Bunn Roasters, Arabic version](screenshots/ar.webp)

</details>

## The brief (fictional)

Bunn sold its beans through Instagram DMs. Customers asked for prices and roast dates every day, orders and addresses got lost between messages, and cash on delivery was tracked in a paper notebook.

## The solution

A warm, bilingual online store: filter coffees by origin, roast and brew method, pick weight and grind with live prices, see exactly when each bag was roasted, and check out with Amman delivery zones, pickup, card, CliQ or cash on delivery — or subscribe and save 10%.

## Features

- Shop with origin, roast & brew filters and sorting
- Weight and grind options with live pricing
- Roast dates and freshness window on every coffee
- Saved cart drawer that survives a refresh
- Checkout with Amman delivery zones, pickup, card, CliQ or cash
- Subscriptions every 2 or 4 weeks at 10% off
- Promo codes in the cart and at checkout (try BUNN10)
- Brew ratio calculator with a timer for each method

## Pages

Home · Shop · Subscriptions · Story & visit · Checkout

## Built with

- [Astro](https://astro.build) and TypeScript
- [GSAP](https://gsap.com) for animation
- English (`/`) and right-to-left Arabic (`/ar`)

## Run it locally

Needs Node 22.12 or newer.

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # static build in dist/
```

## Code layout

- `src/site/`: the website itself: page sections, content in both languages, and artwork
- `src/layouts/Shell.astro`: HTML shell, photo credits and language switch
- `src/pages/`: the English and Arabic routes

Photos are from [Unsplash](https://unsplash.com), loaded from its CDN, with photographers credited in the site footer.
