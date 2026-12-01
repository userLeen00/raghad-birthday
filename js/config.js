/* ============================================================
   ✏️  EDIT ME — everything personal lives in this one file.
   ============================================================ */
window.BDAY = {
  // Your friend's name (shown everywhere on the site)
  name: "Raghad",

  // Who the message is from (shown at the end of the message)
  from: "me 🫶",

  // Midnight at the start of Dec 2, 2026 in Amman (Jordan is UTC+3 all year)
  birthday: "2026-12-02T00:00:00+03:00",

  // Secret test link: add ?preview=<this key> to the URL to skip the countdown.
  //   ?preview=KEY            → unlocked right away
  //   ?preview=KEY&in=10      → countdown of 10 seconds (to test the transition)
  //   ?preview=KEY&skip=party → jump straight to the celebration
  // Change it so your friend can't guess it.
  previewKey: "sneakpeek2026",

  // How many candles on the cake
  candles: 5,

  // 📸 Photo dump — drop the files in assets/images/ with these names
  //    (or change the names here). Add as many as you like.
  photos: [
    { src: "assets/images/photo1.jpg", caption: "certified icon" },
    { src: "assets/images/photo2.jpg", caption: "main character arc" },
    { src: "assets/images/photo3.jpg", caption: "no thoughts just vibes" },
    { src: "assets/images/photo4.jpg", caption: "ate. no crumbs." }
  ],

  // 🫶 The photo of you two together (featured next to the message)
  usPhoto: "assets/images/us.jpg",

  // 💌 Your personal message — one string = one chat bubble.
  //    REPLACE these placeholder lines with your own words.
  message: [
    "ok so. happy birthday 🎂",
    "[write your first line here]",
    "[write the heartfelt part here — this is the bit she'll screenshot]",
    "[an inside joke goes here]",
    "love you, never change 🫶"
  ],

  // 🗿 Meme images that pop up during the chaos (optional).
  //    Put files in assets/memes/ and list them here. If a file is missing,
  //    a big emoji sticker is shown instead, so nothing breaks.
  memes: [
    "assets/memes/meme1.png",
    "assets/memes/meme2.png",
    "assets/memes/meme3.png",
    "assets/memes/meme4.png"
  ],

  // 🔊 Optional audio files. If a file is missing, a built-in synthesized
  //    sound is used instead (so the site always has sound).
  audio: {
    tick: "assets/audio/tick.mp3",
    song: "assets/audio/happy-birthday.mp3",
    boom: "assets/audio/boom.mp3",
    airhorn: "assets/audio/airhorn.mp3",
    pop: "assets/audio/pop.mp3"
  }
};
