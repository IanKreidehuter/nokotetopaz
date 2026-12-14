# Kanji Reader 漢字

A study app for learning to **read** kanji. It rebuilds your N4 Kanji Lab and your first kanji page into one project, and adds the method from our conversation: radicals first, then picture stories, then words and stories, then a short daily review.

Languages: **Indonesian, English, Japanese**. The Japanese screen has furigana on every kanji, and you can switch it off in Settings.

## Run it

Open `index.html` in a browser. That is all: there is no build step and no server needed.
To put it online, upload the whole folder to any static host (GitHub Pages, Netlify, your own server).
The fonts come from Google Fonts, so the first load needs internet. Without it the app still works with your system fonts.

## What is inside

| Screen | What it does |
|---|---|
| Today | Cards due for review, new kanji for today, a goal, a streak, the next kanji to learn, the next story to read |
| Radicals | 47 radicals with a picture each, grouped by theme. Mark the ones you know |
| Kanji | All 377 kanji, by chapter, with search by kanji, reading or meaning |
| Review | Spaced repetition. 7 boxes: 1, 2, 4, 8, 16, 32, 64 days. Forgotten cards go back to box 1 |
| Read | 10 short stories. Words you can already read look normal, new ones are underlined. Tap any word |
| Quiz | Words, kanji, radicals, sentence blanks, or mixed. Ten questions. Wrong answers go back into review |

Every kanji has a picture story, a breakdown into pieces, or both. Tap any kanji, word or radical anywhere and a card opens with its pieces, picture story, readings, example words and look-alikes.

**"Readable" words.** A word counts as readable only when you have marked *every* kanji in it as learned. The app uses this to decide which words to add to your review and which quiz questions to ask. Learn 注 and 文 and 注文 becomes readable.

## Folders

```
index.html
css/style.css
js/        boot, core (data indexes), progress (learning + review schedule), quiz (question builder),
           ui (tabs, cards, settings), views/ (one file per screen)
i18n/      en.js  id.js  ja.js   all text on screen, one file per language
data/      the learning content (see below)
```

## The data files

| File | Content | Source |
|---|---|---|
| `vocab.js` | 611 words with reading, Indonesian meaning, chapter | your N4 Kanji Lab |
| `kanji-base.js` | 371 kanji: on, kun, Indonesian and English meaning | your N4 Kanji Lab |
| `why.js` | how each of 185 words is built from its kanji (id, en) | your N4 Kanji Lab |
| `stories.js`, `pairs.js`, `clues.js` | stories, opposite pairs, look-alike groups | your N4 Kanji Lab |
| `en-words.js` | English meaning for every word | new |
| `parts.js` | what each of 280 kanji is built from, and sound families | new |
| `pieces.js` | the 47 radicals (with pictures) and 139 smaller pieces | new |
| `mnemonics.js`, `mnemonics-more.js` | 255 picture stories in English and Indonesian | new |
| `extra.js` | the 6 kanji and 22 words from your own lessons, English text for the 8 old stories, 2 new stories, Japanese story titles | new |

To add a word, add one row to `vocab.js`: `[word, reading, Indonesian meaning, [chapters], [head kanji]]`, and add its English meaning to `en-words.js`. In a story, write `[word]` to link a word, or `[surface|reading|dictionary form]` for an inflected form such as `[住んで|すんで|住む]`.

## Your progress

Saved in this browser only (localStorage). Use **Settings → Export** to save a backup file, and **Import** to move it to another device.

## Please check these with your teacher

- **Picture stories are memory aids**, written to be easy to picture. Some match the real history of the kanji, some do not. The app says so on each card.
- **English meanings, the English and Japanese interface text, and the Japanese story titles are new.** The Indonesian meanings, readings and original stories come from your file. A teacher or native speaker should read through the new text once.
- Sound families (for example 主 gives シュ・チュウ・ジュウ) are hints, not rules.
