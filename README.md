# Demon

A minimal browser version of Demon, the solitaire card game also known as Canfield. It works on phones and desktops, by touch, mouse or keyboard.

**[Play it here](https://aandnota.github.io/demon/)**

## How to play

The aim is to move all 52 cards to the four foundations.

- **Foundations** build up in one suit. The first card dealt sets the starting rank, and each suit goes round from king to ace.
- **Columns** build down in alternating colours. A king can go on an ace. You can move a whole column or any part of its run.
- **The reserve** holds 13 cards, and only the top one is in play. An empty column fills from the reserve automatically. Once the reserve is gone, you fill empty columns from the waste.
- **The stock** deals three cards at a time, with unlimited passes. You can switch to one card for an easier game.

Tap or click a card to send it to its best spot, or drag it yourself.

### Keyboard shortcuts

| Key | Action |
| --- | --- |
| D | Deal from the stock |
| U or Z | Undo |
| H | Hint |
| N | New deal |
| Tab, then Enter or Space | Choose and play a card |

## Features

- Undo, hints, and restarting the same deal
- A message when no useful moves are left
- Stats for games played, wins, win rate, streaks and most cards home
- Light and dark themes that follow the device setting

## Saved data

Stats and the game in progress are stored in the browser with `localStorage`, under the key `demon-solitaire-v1`. There are no accounts and no tracking code. Clearing the browser's site data erases the stats.

## Files

| File | Contents |
| --- | --- |
| `index.html` | Page structure, suit symbols and rules text |
| `style.css` | Colours, card design and layout |
| `game.js` | Rules, dragging, hints, stats and saving |

It is plain HTML, CSS and JavaScript, with no dependencies and no build step. The typefaces, Grenze and Grenze Gotisch, load from Google Fonts, and the game falls back to Georgia or another serif without them.

## Run it locally

Open `index.html` in a browser.

## Common changes

- **Colours:** edit the variables in `:root` at the top of `style.css`. Each `light-dark()` pair holds the light value, then the dark one.
- **Default deal size:** change `draw = 3` near the top of `game.js`. A player's saved choice takes priority.
