/* =========== CONFIG: change these, then deploy =========== */
var CONFIG = {
  herName: "",            // her name, e.g. "Anna". Leave "" to keep it generic.
  myName: "Nimsara",             // your name, e.g. "Sam"
  whatsapp: "+94740042439",        // your number with country code, digits only, e.g. "94771234567". Leave "" to hide the send button.
  christmas: "2026-12-25T00:00:00",   // unlock moment, in HER device's local time
  lock: true,             // true = hidden until the date above. false = open now.
  // To preview while locked, open your link with #preview at the end.
  // ===== THE LETTER (use {name} for her name; it becomes "you" if herName is empty) =====
  letter: [
    "I wanted to send you something warmer than a regular text this Christmas.",
    "You have a way of making ordinary days feel brighter, and I've been smiling more since you came into my life. I hope this season brings you cozy evenings, good food, people you love, and every wish you quietly made.",
    "Whatever the new year brings, I hope it brings you plenty of reasons to laugh."
  ],
  signoff: "With a warm heart",          // your name is added after it automatically
  // ===== WHAT I WISH FOR YOU: [emoji, title, line] =====
  wishes: [
    ["☕","Slow mornings","With a warm drink and nowhere you need to be."],
    ["😂","Big laughs","The kind that make your cheeks hurt."],
    ["🌟","Your dreams coming true","Especially the ones you haven't told anyone."],
    ["💌","And maybe, a little time with me","Which brings me to the next part."]
  ],
  // ===== THINGS I LIKE ABOUT YOU: [emoji, text]. Make these REAL and specific. =====
  reasons: [              // each one: [emoji, text]. Edit these to be about HER. Specific beats generic.
    ["😊","Your smile makes my whole day better"],
    ["💬","You're so easy to talk to"],
    ["✨","You make ordinary moments feel special"],
    ["😂","Your laugh is my favourite sound"],
    ["💛","You're kind in a way that's real"],
    ["🌙","You're the person I think about at night"]
  ]
};
