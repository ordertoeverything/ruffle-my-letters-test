# Ruffle My Letters website: rules for the AI making changes

This folder is Julia Hastings' website for Ruffle My Letters. Julia is not a coder. She tells you
what she wants changed in plain words, and you make the change for her. GitHub Pages publishes
whatever is in this folder once it is pushed.

## The one big rule: change the words, links and photos. Never the design.
The design is finished and approved. Do NOT change:
- `styles.css` (colors, fonts, sizes, spacing, the ruffle, the shelf, the bookends)
- the page layout or the order of the sections
- the bookshelf at the top (the books, their spines, their animation)
- any class names, ids, or the structure of the HTML

If Julia asks for something that would need a design change, do not do it. Tell her in one plain
sentence that it is a design change and that Melynda (The Orderly Entrepreneur) handles those.

## What Julia can ask for, and where it lives
Everything is in `index.html` unless it says otherwise.

| Julia says | What to change |
|---|---|
| Change my bio / About text | the paragraphs inside `<div class="about-copy">` |
| Change the reading help text | the `<section class="reading">` paragraphs and the three `<article>` boxes |
| Change my email | every `mailto:` link AND the visible email text, all of them |
| Change my Etsy / Instagram link | the matching `href` in the shop box and the footer |
| Add a product link to a gallery photo | that photo's `data-product-url=""` on its `orbit-card` button (full https link) |
| Add a new photo to the gallery | see "Adding a gallery photo" below |
| Remove a gallery photo | remove its `orbit-card` button AND its caption in `script.js` (see below) |
| Change a gallery caption | the `captions` list near the top of `script.js` |
| Change the shop category text | the `<dl class="shop-categories">` items |

### Adding a gallery photo
1. Julia gives you the photo. Save it in `assets/` with a short lowercase name and dashes,
   like `assets/fidget-bookmark.jpg`. Keep the photo under 1MB if you can.
2. In `index.html`, copy one existing `<button class="orbit-card" ...>` line and paste the copy
   right after the last one inside `<div class="orbit-ring">`. Change only: `src`, the image `alt`
   (describe the photo in plain words), the button `aria-label` ("Show ..."), and
   `data-product-url` (her Etsy link for that item, or leave it empty).
3. In `script.js`, add a short caption to the END of the `captions` list, in the same position as
   the new photo. The number of captions must always match the number of photos.

## Before you say you are done
- Read your change back in the file and check nothing else moved.
- Open `index.html` in a browser if you can and look at the part you changed.
- No em dashes in any text you write. Use a comma, period or "and" instead.
- Use Julia's own words when she gives them. Do not "polish" her writing unless she asks.
- Never invent a link, price, product or fact. If you need one, ask her.
- Never mention cows anywhere.

## Publishing
When the change is checked, publish it yourself. Julia should never have to run a command.
1. `git add -A`
2. `git commit -m "<short plain message>"` (for example "Add fidget bookmark photo")
3. `git push`

Then tell Julia in plain words what you changed and: "It's on your website now. It can take a
minute or two to show up, so refresh the page if you don't see it yet."

If the push fails, do not try to fix GitHub settings or sign-ins. Tell Julia: "Your change is
saved on your computer but didn't reach your website. Send Melynda a message." and stop.
