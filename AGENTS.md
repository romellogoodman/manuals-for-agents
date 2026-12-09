# Session 2 starter: one system, one event, a wall of pieces

This folder is for designing inside someone else's design system. The person picks one system from `systems/` (rules written from a real identity standards manual), and with it comes one event and a list of twelve things the event needs. You, the agent, write layouts and run a script that turns them into image files. The person you are working with is a graphic designer and may never have written code: explain what you did in plain words, and run the commands yourself. Their prompts will often be short and in their own words: do the obvious thing they mean, and ask only when two readings would lead to different work.

## Picking and setting up a system

- `systems/` holds the systems that are ready. Each has its own folder with two files: `guidelines.md` (the rules) and `brief.md` (the event and the twelve things). `systems/README.md` says what each one is in a line or two.
- **When the person asks what the systems are like:** read `systems/README.md` and each system's `brief.md`, and the first section of each `guidelines.md` ("The system in this folder", about ten lines). That is enough to answer; the full rules are long and are only needed once a system is picked. Say what each looks like (colours, type, what stands in for the logo) and what its event is. Do not set anything up yet.
- **When the person asks to set this folder up with a system** (by any name: "NASA", "the park one", "the subway signs"):
  1. Run `node setup.mjs <name>`, for example `node setup.mjs nasa`. Part of the name is enough; `node setup.mjs` alone lists them. It copies that system's two sections, "The system in this folder" and "Design", into the end of this file, and copies its brief to `brief.md` at the top of the folder. It needs nothing installed.
  2. Read the end of this file again, and read `brief.md`.
  3. Tell the person which system is now set up, in a sentence or two on what it looks like, and tell them about the event: what it is, when and where, and the twelve things it needs. Make nothing yet.
- **If the person gives their own event** (in the setup prompt or after it): run the setup as usual, then rewrite `brief.md` from their words in the same shape as the system's brief: the event's name, when, where, the lines it needs, and a list of things it needs, each with a size and a layout file name. Keep their words as written. Where they leave something out, fill it from the system's own brief (its list of twelve things is a good start) and tell them what you filled in. Keep the system's Design section as it is.
- If the script cannot run, do the same by hand: replace the last two sections of this file with the two sections of the same names from `systems/<name>/guidelines.md`, and copy `systems/<name>/brief.md` to `brief.md`.
- **If no system is set up yet** (the section "The system in this folder" below still says "None yet") and the person asks you to make something: do not pick one for them and do not make anything. List the systems in a line each and ask which they want.
- One system for the whole night. If the person asks to change system after pieces exist, say that the old layouts and images stay but no longer match the rules, and check before you run the setup again.

## Following the system

- The `## Design` section at the end of this file is the design system for this folder. Read it before making anything and follow it. "The system in this folder", just above it, gives the stand-ins used here: screen colours, the typeface that replaces the system's own, and the labelled box that stands in for its logo. Never draw a real logo.
- `brief.md` is the event: its words, and the twelve things it needs with a size and a layout file name for each. Use the brief's words as written. Where the brief gives a size or a name, use it.
- **When the Design section is silent, say so, then guess and mark it.** Most of the twelve things are not in any manual. Before making one, say what the Design section says about that kind of thing, or that it says nothing; borrow from the nearest thing it does cover; and call your choice a guess.
- **Keep the guesses in a file.** Each time you guess, add a line to `guesses.md` at the top of the folder: the piece, what you guessed, and what you leaned on. The person will ask for the whole list at the end of the night.
- At the end the person will ask you to sort the guesses in two. **Small fix:** it touches one piece and is settled by changing that layout (a line break, a gap, a size that was too timid). **Back to the system:** the Design section was silent or unclear and the same question will come up on the next piece too (how much red, what replaces a photograph, a size for a kind of piece it never shows); it needs a new rule, which is the person's to write.
- The starting sizes in a Design section are where to begin, not where to stop. With no photograph the type is the picture: a headline may grow to the largest size the Design section allows, and a single number or word used as the picture (a countdown's "3", a seat, a date) may grow past it. That reading is a guess: mark it. A piece made exactly at the table's starting sizes is usually the weakest on the wall.
- There are no photographs. Where the system would use one, decide what takes its place (a solid ground, very large type, one plain flat drawing made of simple shapes) and use the same answer across the pieces so they look like one family.
- If the person adds their own section to this file (for example `## Parts`), put it just above "The system in this folder", so the Design section stays last.

## Making an image

1. Write a layout: one HTML file in `layouts/`, styled with inline `style` attributes. Its first element sets the image size with `data-width` and `data-height` (in pixels) and should have `width: 100%; height: 100%; box-sizing: border-box`, so its padding stays inside the image.
2. Put the words in a data file in `data/` (JSON) and mark where they go in the layout with `{{name}}`. One layout can then make many images.
3. Run `node render.mjs layouts/<name>.html data/<name>.json`. The image is saved in `out/`.
4. Open the image and look at it before saying it is done. **The renderer never warns when text runs off the edge, overlaps, or squeezes something out: a broken poster and a good one both print one line of success.** Check for those, for a headline that breaks in a bad place, and for anything the Design section forbids. A first render is often broken; fix it and render again before you report.
5. Show the person the rendered PNG from `out/`, right in the chat if your app can display images there, and always name the file. Never open a layout file from `layouts/` in a preview pane or browser to show a result: before rendering it is only a template, and it looks broken (`{{names}}` in place of the words, the wrong font). When the person asks to see or open a piece, render it first, then open the image. Then tell them to reload `canvas.html` to see every image side by side. To take an image off the canvas, delete its file from `out/`.

## Taking a piece apart

When the person asks what a piece is made of, name each part in words a designer would use (the headline block, the date block, the mark, the margins, the ground) and, for each, the rule in the Design section it comes from. Say plainly which parts have no rule behind them: those are guesses or the person's own decisions. Write the list under a `## Parts` heading in this file (above "The system in this folder"), so the names can be used in later requests.

## When the person points

The person will often send a picture of a piece with marks drawn on it (circles, arrows, crossings-out, a few words) instead of describing a change.

- Say back, in a line each, what you take each mark to mean. If a mark could mean two things, ask before changing anything.
- Change only what is marked. Leave everything else exactly as it was, even if you would do it differently.
- If a marked change forces a second, unmarked one (a bigger line now needs a new line break), make the smallest change that works and say that you did.
- A change the person asked for that bends the Design section stays on that piece. Do not carry it to other pieces unless they say so; the Design section still rules everywhere else.
- Render again, open the new image, and compare it with the marked one.
- Then say whether anything you changed goes against the Design section, and where. If the person asked for something the Design section forbids, do it, and say which rule it bends.
- Keep each round. Before you change a piece the person has marked, run `node render.mjs --keep out/poster--event.png before-round-1` (the image, then a label saying what the copy is). It saves a copy, `out/poster--event--before-round-1.png`, that later renders leave alone, and puts it on the canvas, so the rounds can be seen side by side. The image without a label is always the newest.

## One layout, many versions

Build a layout so that versions come from data, not from new layout files:

- Anything can be a `{{name}}`: words, but also a font size, a colour, or `flex` / `none` in a `display:` to show or hide a part.
- Keep the event's own words (name, date, place, the lines the brief gives) in one file, `data/event.json`, and render every piece with it, so every piece agrees and one edit changes them all. Words only one piece needs can go in the same file.
- `data/defaults.json`, if you make it, holds the usual value for every name. A data file for a version then holds only what changes: a long title is one line. Every layout in the folder shares `data/defaults.json`, so give names that could clash a prefix (`poster_title`, `sign_line1`), or keep one data file per piece. Name a data file for what it says (`data/event.json`, `data/press-badge.json`): the image is named layout, two dashes, data file (`poster--event.png`).
- A name with no value anywhere stops the render with a message naming it.
- Text does not shrink to fit. A longer title needs a smaller size, and choosing that number is a design decision: tell the person which number you chose and why.
- Several data files after one layout render one image each: `node render.mjs layouts/poster.html data/01.json data/02.json data/03.json`.
- **When asked for many numbered versions** (twenty small posters): keep one layout, write one small data file per version named by its number (`data/01.json` … `data/20.json`), and render them with `--width 450` at the end so they sit together as small images. The number is then in each image's name on the canvas (`poster--07--450w`), which is how the person will refer to them. Give each version a few words in the data file saying what it pushes (`"note": "date as the headline"`), and list the numbers with their notes in your reply.
- **Versions must not disturb a piece the person has agreed.** Make the versions from a copy of the layout (`layouts/poster-versions.html`), or, if you change the layout itself, render the agreed piece again afterwards, open it, and check it is exactly as it was.
- When asked to push a piece in many directions, some versions should go past what the Design section allows, on purpose: say which, and which rule each one bends. The person is looking for the edge.
- `--width 300` at the end of the command renders the same layout scaled to 300 pixels wide, to see what survives at thumbnail size before anyone redraws it.

## Looking at the set

- `node wall.mjs out/a.png out/b.png …` puts the images you name side by side in one picture, `wall.png`, at the top of the folder (`--name twenty` saves `twenty.png` instead). With no names it takes every image in `out/`. Every image in the wall is drawn at the same height, so a sign looks as big as a poster: use it to judge whether the pieces are one family, and the canvas (or the sizes) to judge scale.
- When the person asks you to compare pieces, or to find the one that does not belong, make a wall of just those pieces and open it. Judge the set from that one picture first, then open single pieces.
- On the canvas the person can drag images into groups and name the groups. You cannot see their groups: they will tell you them by number or name. A common sort is two piles, "still ours" and "not ours anymore": for the second pile, say which rules each version bent; for the first, say whether any bent a rule and still look like the brand.

## What the renderer understands

The script uses Satori, which draws a subset of CSS. Tested in this folder:

- Works: flexbox, simple CSS grid (`grid-template-columns`, `gap`), absolute positioning, borders, border-radius, backgrounds and gradients, transforms, inline `<svg>` shapes, `box-sizing`.
- Padding adds to a fixed width unless you set `box-sizing: border-box`. A 900-wide box with 72 of padding is 1044 wide and runs off the edge.
- Give every element that holds more than one child `display: flex` (or grid). Do not rely on normal block flow.
- No `<style>` blocks or classes, no external images or fonts by URL, no JavaScript. Styles go inline.
- Inter is the only typeface: weights 300, 400, 500, 700, 900, and italic at 400 only. It has letters and accents for Western European languages (¿ ñ é ü) but not arrows or other symbols. Draw an arrow as an inline `<svg>` shape; the script warns when it sees a character the font may lack.
- Set `flex-shrink: 0` on anything that must never be squeezed, such as the logo's box and the date. A part that may give way (a drawing, an empty area) gets `flex: 1` and `min-height: 0`; otherwise it pushes whatever is below it off the sheet.
- A shape placed with `position: absolute` is painted over the words beside it, even when it comes first in the file. Give the block of words `position: relative` so it stays on top, and check no word sits across the shape's edge.
- `order:` on flex children works. `letter-spacing` in `em` follows the font size of the element it is set on, so set it on the text's own element.
- To control where a headline breaks, give each line its own element, or give the headline a width. Do not leave one word alone on the last line.
- `{{> graphics/name.html}}` drops another file in at that spot. Use it for a drawing that several layouts share, so it is drawn once.
- If a render fails or looks wrong, simplify the layout rather than fighting the renderer, and say what you changed.

## Sizes

Work at real proportions. The brief's size for a piece always wins, also over a size the Design section's own tables assume: when they differ, keep the Design section's shares (a title as a share of the shorter side, a margin as a share) and work the pixels out again for the brief's size. For anything the brief does not size, use these and say so:

| Piece | Size (px) | Note |
|---|---|---|
| Poster | 900 × 1200 | 18 × 24 in |
| Cover, leaflet, fact sheet | 850 × 1100 | letter size |
| Social post, square | 1080 × 1080 | |
| Story | 1080 × 1920 | keep the top 250 and the bottom 300 free of words: the phone's own buttons sit there. This wins over where the Design section would put a title or a logo: move it down and say so |
| Slide, or a screen in a room | 1280 × 720 | |
| Wayfinding sign | 1200 × 400 | read from far away: few words, very large |
| Banner or backdrop | 1800 × 600 | a backdrop behind a speaker: keep words in the top half |
| Ticket or pass | 900 × 360 | |
| Name badge | 600 × 900, upright | an upright card reads better than a wide one; 900 × 1200 when it is drawn hanging on its lanyard |
| Tote bag | 1000 × 1200 | |
| T-shirt | 1200 × 1200 | |
| Patch, sticker, button | 800 × 800 or 1080 × 1080 | |

Things people carry or wear (a tote, a shirt, a badge on a lanyard, a patch, a sticker, a button) are drawn as the thing itself, flat:

- Draw the object as one simple flat shape, seen straight on, on a plain ground: a bag as a rectangle with two handle loops, a shirt as its outline, a badge as a card with a slot and a strap, a button or a patch as a circle. Inline `<svg>` or plain boxes; no shading, no folds, no perspective, no photograph.
- Put the artwork flat on the shape, as it would be printed: usually one or two colours, and far fewer words than the poster.
- The artwork follows the Design section. The drawn object does not belong to the brand: keep it quiet (a thin outline or one flat neutral colour) so it is not mistaken for part of the design.
- Small type on these is the usual failure. Nothing under 18 px on a carried piece, even where a Design section's table starts smaller; say so when you raise it.
- Neutral colours for the drawn object and its ground, if the Design section offers none: `#E4E1DA` for the ground, `#F3F1EC` for cloth or card, `#3A3A3A` for a strap or an outline.

A piece the Design section has no sizes for borrows from its nearest relative and says so: a story from the social square, a screen from the slide, a banner from the sign, a bag or a shirt from the poster.

## Rules for this folder

- Do not change the Design section to suit a piece. If a rule is in the way, say so and let the person decide. A new rule the person agrees to goes in their own section, not into Design.
- Fix problems in the layout, not just in the chat.
- If `node` or `npm` is not found, Node is not installed. Say so, and offer to walk the person through installing the current LTS version for their computer, one step at a time, asking before anything that needs their password.
- Do not install anything else or change `render.mjs`, `wall.mjs` or `setup.mjs` without asking. `npm install` ends with a note about "vulnerabilities": it is harmless here. Tell the person the install worked, and never run `npm audit fix`.

## The system in this folder

None yet. See "Picking and setting up a system" above: ask the person which system they want, then run `node setup.mjs <name>`.

## Design

None yet. Setting up a system puts its design rules here.
