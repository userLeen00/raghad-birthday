# 🎁 Birthday Chaos

An interactive birthday surprise: a live countdown with an UNLOCK button that runs away from you,
then a meme takeover, then a full party (cake you can blow out with your mic, poppable balloons,
an aura meter, a birthday receipt, a photo dump and a personal message).

Plain HTML/CSS/JS. No build step, no backend, and it works on GitHub Pages.

## ✏️ Personalize it (one file)
Open **`js/config.js`**. Everything personal is there: name, date, message, photos, memes, sounds.

## 📸 Add photos
Drop them in `assets/images/` with these names (or change the names in `config.js`):

| file | where it shows |
|---|---|
| `photo1.jpg` … `photo4.jpg` | the photo dump (add more entries in `config.js` for more) |
| `us.jpg` | the big photo next to the message |

Missing photos show a colorful placeholder, so nothing breaks.

## 🔊 Sounds (optional)
Every sound is synthesized in the browser, so the site works with zero audio files.
To use your own, drop files in `assets/audio/` with these names: `tick.mp3`, `happy-birthday.mp3`,
`boom.mp3`, `airhorn.mp3`, `pop.mp3`. Only use audio you have the rights to.

## 🗿 Memes (optional)
Put images in `assets/memes/` as `meme1.png` … `meme4.png` (or edit the list in `config.js`).
If they're missing, big emoji stickers are shown instead.

## 🧪 Test before the big day
Add `?preview=<previewKey>` to the URL (the key is in `config.js`):
- `?preview=KEY` → unlocked right away
- `?preview=KEY&in=10` → a 10-second countdown so you can watch the transition
- `?preview=KEY&skip=party` → straight to the celebration

Change `previewKey` so your friend can't guess it.

## 🚀 Publish updates
```bash
git add -A && git commit -m "add photos" && git push
```
GitHub Pages rebuilds in about a minute.

> Note: the lock runs in the browser, so someone who reads the source code could peek. Don't tell her that 🤫
