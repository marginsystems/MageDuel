# MageDuel
JS13k 2020 Project

## Play

Open `game/css-dist/index.html` in a browser. A portrait phone opens the
Magik University menu. Pick **Learn to duel** for a lesson, **Practice halls**
for a computer opponent, or **Two players** to share a screen.

Tap one of the four cards at the bottom of the screen. The upper hand belongs
to the opponent. In two-player mode each player picks one card per turn.
The three smaller labels show which cards are coming next. Rotate between
turns or during an attack to change the layout. The current duel continues.
The **Menu** button on a portrait screen leaves the duel.

Landscape keeps the curved menu and side decks. Choose a card with the
mouse, or use **1 Q A Z** for Player 1 and **9 I J N** for Player 2.

## Build the web release

The editable page is `game/src/test.html`. From `game/`, run `npm ci` and
`npm run min`. The build bundles the game scripts, updates the HTML and
stylesheet in `css-dist/`, and mirrors the release to `../docs/day29/`.
When publishing a ZIP, place the three files in `css-dist/` at the archive
root.
