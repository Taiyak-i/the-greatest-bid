# The Greatest Bid

An auction-house guessing game. The curtain opens on a dark stage, a spotlight hits the item on the pedestal, and you pick the price it really sold for.

![A lot on the pedestal with four prices to choose from](docs/screenshot.png)

- 616 lots from the 1850s, 1900s, 1950s, 2000s and 2020s, plus a mode that mixes all eras
- Curtain reveal, spotlight, and music and sound effects made live in the browser
- 10 lots, 25 lots or a whole era per sale, with an optional clock
- Plain HTML, CSS and JavaScript: no build step, no dependencies, works offline

## Play

Download the repository and open `index.html` in a modern browser.

**Controls:** click a paddle or press `1` to `4` to bid, then `Enter` for the next lot.

## Put it online with GitHub Pages

1. Push this folder to a GitHub repository.
2. Open **Settings > Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, then `main` and `/ (root)`.

The game will be at `https://YOUR-NAME.github.io/YOUR-REPO/` a minute or two later.

## What is where

| Path | What it holds |
|---|---|
| `index.html` | The three screens: home, auction and results |
| `css/style.css` | All styles |
| `js/settings.js` | Helpers, saved settings and best scores |
| `js/prices.js` | Price formatting, wrong answers and the inflation estimate |
| `js/sound.js` | Synthesized music and sound effects |
| `js/stage.js` | The 2D stage, drawn on a canvas |
| `js/game.js` | Rounds, scoring and screens |
| `data/lots.js` | Every lot |
| `data/icons.js` | The item artwork |
| `tests/check.js` | Checks the data |

## Add or change a lot

Edit `data/lots.js`. Each line is one lot:

```js
{"id": "1950s-1", "era": "1950s", "year": 1959, "price": 3, "about": false, "icon": "dress", "mat": "k", "name": "The first Barbie doll...", "desc": "Shown before the player answers.", "note": "Shown after the player answers."}
```

- `price` is in US dollars, so five cents is `0.05`.
- `about` is `true` for rounded, converted or typical prices.
- `icon` is a name from `data/icons.js`. To add one, copy the path from an SVG at [game-icons.net](https://game-icons.net).
- `mat` is a color code from the top of `js/stage.js`.
- Give new lots a new `id`. Players' browsers use it to remember what they have seen.

Then run `node tests/check.js`.

## About the prices

Prices come from auction results, catalogs, news reports and general historical knowledge. They have not all been checked against a primary source, so verify any that matter to you. Corrections are welcome. "In 2026 money" figures are rough consumer price comparisons.

## Credits

- Item artwork adapted from [game-icons.net](https://game-icons.net) by Lorc, Delapouite and contributors, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)
- Fonts: Rozha One and Instrument Sans, SIL Open Font License (see `fonts/`)

The game is a fan project. Product, brand and personal names belong to their owners, who are not connected with it.

## License

Code: [MIT](LICENSE). The artwork and fonts keep their own licenses, listed above.
