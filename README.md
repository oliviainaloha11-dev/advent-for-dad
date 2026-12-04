# 24 Days for Dad

An online advent calendar made as a Christmas gift for Dad. It's the loud, silly sibling of [24 Days for 엄마](https://oliviainaloha11-dev.github.io/advent-for-mom/).

A bright red candy-striped house holds 24 colorful drawers. Santa, a red-nosed reindeer and a snowman hang out on the roof. From December 1 to 24, a new drawer unlocks each day. Opening it pulls the drawer out, pops some confetti, and a card jumps out with a Christmas meme (a few of them are dog memes, because it's a pet-loving house). Day 24 is a long present-wrapped drawer at the bottom that holds a letter from Olivia.

**Live site:** https://oliviainaloha11-dev.github.io/advent-for-dad/

**Preview (all drawers unlocked):** https://oliviainaloha11-dev.github.io/advent-for-dad/?preview=true

## How it works

- **Unlocking:** a drawer opens on or after its day in December, using the visitor's own device date. Everything stays open through January. Tapping a locked drawer shakes it and shows a cheeky "nice try 😏 come back on December N".
- **Remembering opened drawers:** opened drawers stay pulled out on later visits. This uses `localStorage` and fails quietly if storage is unavailable.
- **Preview mode:** `?preview=true` unlocks every drawer and saves nothing, so it's safe for testing.
- **The roof crew:** tap Santa, the reindeer or the snowman and they say something (and the snowman's hat does a flip). They also work with the keyboard (Tab, then Enter).
- **Snow:** snowfall with an on/off toggle. Snow, confetti and all the animations turn off if the device asks for reduced motion.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | Page structure, the roof and its characters (inline SVG), link-preview tags |
| `style.css` | All styling: colors, house, drawers, roof animations, card, layouts for different screen sizes |
| `script.js` | Date and unlock logic, drawer animation, confetti, card pop-up, roof crew, snowfall |
| `days.js` | **All the content.** One entry per day |
| `memes/day01.jpg` … `day23.jpg` | The 23 meme pictures (resized to at most 900 px wide) |
| `og-image.png` | 1200×630 image shown when the link is shared |
| `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png` | Browser tab and home-screen icons |
| `dev/` | Local-only (not published): `review.html` (every meme on one page, plus spare dog memes in `dog-bank/`), Snoopy originals in `snoopy-originals/`, the original downloads, phone-width test pages, and the source for `og-image.png` |

Plain HTML, CSS and JavaScript. No frameworks and no build step. Fonts are Luckiest Guy and Fredoka from Google Fonts (Jua is loaded too, only for a letter written in Korean).

## Editing the content

Everything in the cards lives in `days.js`.

A meme day looks like this:

```js
{
  day: 5,
  title: "“Dad, what do you want for Christmas?”",
  image: "memes/day05.jpg",
  alt: "What the meme says and shows, for screen readers",
  via: "Daily Dot"   // where the meme was found; leave "" to hide
}
```

Day 24 is a letter:

```js
{
  day: 24,
  title: "To Dad",
  letter: `Line one
Line two`,
  lang: "en"   // "en" uses Fredoka; "ko" would use the Korean font Jua
}
```

- Line breaks inside the backticks are kept exactly as typed.
- **Day 24 is still a placeholder** until the letter is written.
- To swap a meme, replace the picture in `memes/` (keep the same file name, or update `image`) and update `title`, `alt` and `via`.
- To see every meme at once, serve the folder (see below) and open http://localhost:8000/dev/review.html. Spare dog memes ready to swap in are in `dev/dog-bank/`.

## About the memes

The 23 memes are popular internet Christmas memes collected from roundups on Bored Panda ([Christmas memes](https://www.boredpanda.com/funny-hilarious-christmas-memes/), [pets](https://www.boredpanda.com/funny-christmas-pets/), [dogs ruining Christmas photos](https://www.boredpanda.com/dogs-ruined-christmas-photos/)) and [Daily Dot](https://www.dailydot.com/memes/christmas-memes/). Days 3 and 15 are dog memes and days 7, 8, 14 and 18 are Snoopy memes (from [Imgflip](https://imgflip.com/tag/snoopy) and [Know Your Meme](https://knowyourmeme.com/memes/subcultures/peanuts)); they replaced memes that leaned on references Dad might not know. Their original creators are unknown. Each card says which roundup it came from. They were picked to be dad-friendly: nothing crude, political or about drugs.

## Updating the live site

The site is served by GitHub Pages from the `main` branch, root folder. To publish a change:

```sh
git add .
git commit -m "Describe the change"
git push
```

The live site updates about a minute after the push.

## Checking it locally

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000/?preview=true. For phone widths, open http://localhost:8000/dev/phones.html, which shows the page at 360, 412 and 768 px side by side.

It was checked at 360, 412, 768, 1280 and 1440 px wide.

---

made by olivia
