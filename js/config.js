/* ============================================================
   ✏️  EDIT ME — everything personal lives in this one file.
   ============================================================ */
window.BDAY = {
  // Your friend's name (shown everywhere on the site)
  name: "Raghad",

  // Who the message is from (shown at the end of the message)
  from: "the group chat 💬",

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

  // 📸 Photo dump — two sliding rows. Photos alternate: 1st → top row, 2nd → bottom row, ...
  //    The first 5 are the priority ones, so they show up first.
  //    Add { src: "...", caption: "..." } if you ever want a caption on one.
  photos: [
    { src: "assets/images/photo17.jpg" },
    { src: "assets/images/photo14.jpg" },
    { src: "assets/images/us.jpg" },
    { src: "assets/images/photo19.jpg" },
    { src: "assets/images/photo5.jpg" },
    { src: "assets/images/photo16.jpg" },
    { src: "assets/images/photo21.jpg" },
    { src: "assets/images/photo2.jpg" },
    { src: "assets/images/photo9.jpg" },
    { src: "assets/images/photo1.jpg" },
    { src: "assets/images/photo6.jpg" },
    { src: "assets/images/photo20.jpg" },
    { src: "assets/images/photo4.jpg" },
    { src: "assets/images/photo13.jpg" },
    { src: "assets/images/photo8.jpg" },
    { src: "assets/images/photo12.jpg" },
    { src: "assets/images/photo10.jpg" },
    { src: "assets/images/photo3.jpg" },
    { src: "assets/images/photo15.jpg" },
    { src: "assets/images/photo11.jpg" }
  ],


  // 👑 Big profile picture shown in the birthday greeting right after the chaos
  pfpPhoto: "assets/images/pfp.jpg",

  // 🎬 Videos
  videos: {
    call: "assets/video/guest.mp4",        // plays as an "incoming video call" after the chaos
    dancer: "assets/video/dancer.gif",    // dancing meme on top of the party (transparent)
    present: "assets/video/present.mp4"    // plays when she unwraps the present
  },

  // 💌 Your personal message — one string = one chat bubble.
  //    REPLACE these placeholder lines with your own words.
  message: [
    "we are wishing you a happy, happy, happy, HAPPY birthday 🎂🎉",
    "another year of you being the funniest, prettiest, most iconic person we know (no cap)",
    "thank you for every laugh, every عصير ليمون from دكانة and every random photoshoot 📸",
    "you make literally everything more fun and we're so lucky to have you 🫶",
    "we hope this year gives you everything you deserve and more ✨",
    "we love you so much 💖"
  ],

  // 🗿 Meme images that pop up during the chaos (optional).
  //    Put files in assets/memes/ and list them here. If a file is missing,
  //    a big emoji sticker is shown instead, so nothing breaks.
  memes: [
    // "assets/memes/meme1.png"
  ],

  // 🔊 Optional audio files. If a file is missing, a built-in synthesized
  //    sound is used instead (so the site always has sound).
  audio: {
    // tick: "assets/audio/tick.mp3",
    // song: "assets/audio/happy-birthday.mp3",
    // boom: "assets/audio/boom.mp3",
    // airhorn: "assets/audio/airhorn.mp3",
    // pop: "assets/audio/pop.mp3"
  }
};
