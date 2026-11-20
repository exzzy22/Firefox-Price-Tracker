# AMO listing assets

Store images for https://addons.mozilla.org/firefox/addon/firefox-price-tracker/
— 1280×800, upload in this order. Every product, shop and price shown is
fictional demo content ("Harbor & Pine"). The images are rendered from the
built extension pages (`dist/`) with demo data; the Android frame uses the
same pages at phone size with touch input, which switches them to their
Firefox for Android layout.

| File | Caption |
|------|---------|
| `01-track-in-one-click.png` | Track any product in one click: the price and its currency are detected for you |
| `02-price-alerts.png` | Set a target price and get notified when the price drops to it, or rises past a limit you set |
| `03-dashboard.png` | Every tracked price at a glance: changes, lowest and highest price, alerts and trends |
| `04-history.png` | Full price history for each product, in light or dark mode |
| `05-pick-any-price.png` | Pick the price yourself on shops without product markup |
| `06-android.png` | Also on Firefox for Android: track, pick prices and set alerts from the Firefox menu |

## Listing summary (0.6.0, max 250 characters)

```
Get notified when a product price drops, changes or reaches your target price. Detects prices automatically on Amazon, Shopify, WooCommerce and most shops, keeps a price history, and works on Firefox for Android. No account, no tracking.
```

## Listing description (0.6.0)

```
Price Tracker watches product prices in the background and sends you a
Firefox notification when a price changes.

Features:
• One-click tracking — open the popup on a product page; the price and its
  currency are detected automatically
• Works with Amazon, Target, Newegg, MediaMarkt, Shopify, WooCommerce,
  Magento, PrestaShop and any shop using standard product markup (JSON-LD,
  Open Graph, Schema.org microdata)
• Manual price picker for shops the detector doesn't cover, with a live
  preview
• Price alerts — set a target price on any product and get notified only
  when the price drops to it, rises above a limit you set, or either
• No false alarms: a new price is only reported after a second check
  confirms it
• Notify on every change or only on price drops
• Dashboard with price history charts, lowest/highest price, search and
  sorting
• Checks every 15 minutes to 24 hours (default: hourly)
• Export/import a backup of your tracked items

Opening Price Tracker:
• Desktop — click the Price Tracker icon in the toolbar.
• Firefox for Android — open a web page, tap ⋮ → Extensions → Price
  Tracker. The expand icon in the popup opens the full dashboard. To get
  price notifications on Android, allow notifications for Firefox in
  Android's settings.

Privacy: no accounts, no remote servers, no analytics. All data stays in
your browser's local storage. Prices are checked by loading the product
pages you chose to track, the same way your browser does when you visit
them.
```
