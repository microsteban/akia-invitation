/* ==========================================================================
   🎀  INVITATION SETTINGS — edit this file to personalise everything.
   You never need to touch the HTML, CSS or other JavaScript files.
   ========================================================================== */
window.INVITE_CONFIG = {
  /* ---- The birthday star ---------------------------------------------- */
  celebrant: {
    name: "Akia",                 // shown big on the invitation
    fullName: "Akia",             // used in the details section
    turning: "ONE",               // e.g. "ONE"
  },

  /* ---- Headlines & messages --------------------------------------------- */
  headline: "You're Invited!",
  tagline: "My First Birthday!",
  subTagline: "Celebrating One Sweet Year",
  invitationMessage:
    "One whole year of giggles, cuddles and sweet little milestones! " +
    "Please join us for cake, games and lots of love as we celebrate our little sunshine's very first birthday.",
  hosts: "Mommy & Daddy",

  /* ---- When ------------------------------------------------------------- *
   * Use the format YYYY-MM-DDTHH:MM:SS (24-hour clock).
   * Optional: add your UTC offset (e.g. "2027-01-16T14:00:00+08:00") and set
   * timeZone (e.g. "Asia/Manila") so guests abroad see the correct local time
   * and countdown.                                                          */
  event: {
    start: "2027-01-16T14:00:00",
    end: "2027-01-16T17:00:00",
    timeZone: "",                  // optional IANA zone, e.g. "Asia/Manila"
    rsvpDeadline: "2027-01-05",    // shown as "Kindly RSVP by …" (leave "" to hide)
  },

  /* ---- Where ------------------------------------------------------------ */
  venue: {
    name: "The Garden Pavilion",
    address: "123 Blossom Lane, Rosewood Village, Sunnyvale",
    // What to search on the map. Leave "" to use name + address.
    mapQuery: "",
    notes: "Free parking is available at the main lot beside the pavilion.",
  },

  /* ---- Dress code & reminders ------------------------------------------ */
  dressCode: {
    title: "Pastel Pink & Cream",
    description: "Think soft pinks, creams and whites. Tutus, bows and little bow ties are very welcome!",
  },
  reminders: [
    "Kindly confirm your attendance by the RSVP date so we can prepare enough treats for everyone.",
    "Games for the little ones start at 2:30 PM, so come a bit early to join the fun!",
    "Your presence is the sweetest gift. If you'd like to bring something, a storybook for Akia's little library would be loved.",
    "The party is kid-friendly, and a cozy nursing and changing corner will be available.",
  ],

  /* ---- Photo gallery ---------------------------------------------------- *
   * Put photos in docs/images/ and list them here. Missing photos show a
   * cute placeholder. Remove all entries to hide the gallery entirely.     */
  photos: [
    { src: "images/photo-1.jpg", caption: "Hello, world!" },
    { src: "images/photo-2.jpg", caption: "First smile" },
    { src: "images/photo-3.jpg", caption: "Sitting up all by myself" },
    { src: "images/photo-4.jpg", caption: "Bath time giggles" },
    { src: "images/photo-5.jpg", caption: "First steps" },
    { src: "images/photo-6.jpg", caption: "Almost one!" },
  ],

  /* ---- Birthday message section ---------------------------------------- */
  letter: {
    title: "A Little Note for Our Akia",
    body:
      "A year ago, you made our hearts bigger than we ever knew they could be. " +
      "Every coo, every tiny step and every sleepy cuddle has been a gift.\n\n" +
      "Thank you to all our family and friends who showered Akia with love this first year. " +
      "We can't wait to celebrate this sweet milestone with you!",
    signature: "With all our love, Mommy & Daddy",
  },

  /* ---- RSVP ------------------------------------------------------------- */
  rsvp: {
    maxGuestsPerReply: 6,          // most people one reply can include (keep ≤ 10)
    /* Paste your Google Apps Script web-app URL here (ends in /exec).
     * See google-apps-script/Code.gs for the 5-minute setup.
     * While this is empty, the site runs in preview mode: replies are kept
     * only in the visitor's browser and a notice is shown above the form. */
    googleScriptUrl: "https://script.google.com/macros/s/AKfycbzuISBodbu-Ncs8xcXqc-lNfJDWaK19x_7TxGr0mh6M9c8pM6dB2rtUEJ03SwhRP9flKA/exec",
  },

  /* ---- Background music (always off until the guest presses play) ------- *
   * Leave src "" for the built-in music-box "Happy Birthday" melody, or put an
   * MP3 in docs/audio/ and set src: "audio/song.mp3".                    */
  music: {
    enabled: true,
    src: "",
  },

  /* ---- Colours (any CSS colour) ----------------------------------------- */
  theme: {
    rose: "#e899a8",       // main pink
    roseDeep: "#d26f86",   // buttons & headings
    blush: "#f4c6cf",
    babyPink: "#fbe3e8",
    cream: "#fff6ef",
    ivory: "#fffdf8",
    gold: "#cfa75e",
    ink: "#6e4553",        // body text
  },

  locale: "en-US",         // date formatting, e.g. "en-PH", "en-GB"
};
