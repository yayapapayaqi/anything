# anything

building an app that solves the problem when you ask others what they want to eat and say "anything"

A phone-first web app for people who answer "anything" when asked what to eat. Plain HTML, CSS and JavaScript with no build step.

| File | What it holds |
| --- | --- |
| `core.js` | The rules: taste learning, picking, group votes, bill maths. No screen code. |
| `data.js` | 61 real Singapore restaurants, each with the page its details came from and the date. Also example mystery bags from made-up shops. |
| `photos.js`, `food/` | The restaurants' own photos, each with the page it came from, and photos for the made-up shops. Small copies are in `food/s/`. |
| `store.js` | Saves to the claude.ai database when available, and to the browser otherwise. |
| `app.js`, `app.css` | The screens. |
| `test/` | Tests for the rules. Run `node --test`. |

To run it locally, serve this folder, for example with `npx http-server`, and open the address it prints.

## How it should look and sound

- **Photos carry the colour.** Everything else is white (or near black), ink and one warm red for the main action on a screen.
- **Lettering:** Wix Madefor, regular and semibold. Nothing heavier.
- **Decide:** one photo, one name, two buttons. Cards come from places with a photo while at least eight of those fit; the rest are in Search and Discover.
- **No photo:** the place shows three dishes from its menu with prices.
- **Words:** plain and short.
- **Motion:** the answer eases in once. Nothing else is animated for show.

## Where the photos come from

Each restaurant's photo comes from its own website, or from the site of the group that runs it, on 25 December 2026. `photos.js` names the page. **The restaurants own these photos.** Get each one's permission before you share or launch the app.

This repo leaves those 31 photos out for that reason, and Git ignores them. Without them the app shows part of each menu instead, and nothing else changes. Only the example shops' photos are here.

Places with no photo on a site of their own have no row in `photos.js`, and the app shows part of their menu instead. Instagram does not allow automated copying, so photos there have to come from the restaurant. To add one, save it as `food/<id>.jpg` (up to 1,000 pixels) and `food/s/<id>.jpg` (176 pixels square), and add a row.

The four made-up shops use Flickr photos under CC BY 2.0, which asks for the photographer's name, so keep the Photo credits screen.

## Location

"Near me" uses the browser's own location, once the person allows it. The position stays in memory and is never saved or sent. Only the choice to use it is remembered. It needs an https page, so it works on GitHub Pages, but claude.ai does not let pages read location, so there the app offers a list of stations instead. Distances are in a straight line.

## Where the restaurant details come from

Each row in `data.js` names its source page, mostly Eatbook guides, read on the date in `CHECKED`. Coordinates come from Singapore postal codes. Instagram and TikTok links were found by web search and open in a new tab. Re-check hours, prices and halal notes before relying on them, and never add a rating, review or deal that the source does not show.

To use live Google Maps data instead, a small server has to call the Places API with your own key and return rows in the same shape. A page on claude.ai cannot call it directly.

Not done by the app: booking, ordering, delivery and payment. It writes the message and opens the restaurant's own page. Examples only: mystery bags. Real: learning, voting, splitting, posts and saving.

## Licence

The code is under the MIT licence in `LICENSE`. That does not cover the photos, which stay under their photographers' CC BY 2.0 licences.
