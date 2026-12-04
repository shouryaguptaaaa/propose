
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";

import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

import { firebaseConfig } from "./firebase-config.js";

// ELEMENT SELECTOR
const $ = (id) => document.getElementById(id);

// SECTIONS
const sections = [
  "welcome",
  "memories",
  "letter",
  "proposal",
  "ending"
];

// STATES
let noClickCount = 0;
let typingInterval = null;
let responseSaved = false;

// NAVIGATION
function show(id) {
  sections.forEach((section) => {
    const element = $(section);

    if (element) {
      element.classList.toggle("hidden", section !== id);
    }
  });

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

// ELEMENTS
const openBtn = $("openBtn");
const letterBtn = $("letterBtn");
const questionBtn = $("questionBtn");
const replayBtn = $("replayBtn");

const noBtn = $("noBtn");
const yesBtn = $("yesBtn");
const reaction = $("reaction");

// FIREBASE
let db = null;

try {
  if (
    firebaseConfig?.apiKey &&
    !firebaseConfig.apiKey.startsWith("PASTE_")
  ) {
    const app = initializeApp(firebaseConfig);
    db = getFirestore(app);
    console.log("Firebase connected successfully!");
  } else {
    console.warn("Firebase configuration is incomplete.");
  }
} catch (error) {
  console.error("Firebase initialization error:", error);
}

// TOAST
function showToast(message) {
  const toast = $("toast");

  if (!toast) {
    console.warn(message);
    return;
  }

  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

// SAVE RESPONSE
async function saveResponse(answer) {
  if (!db) {
    console.error("Firebase is not connected.");
    showToast("Firebase connection error!");
    return false;
  }

  try {
    await addDoc(collection(db, "proposal_responses"), {
      recipientName: "Shashi",
      answer: answer,
      proposalId: "shashi-proposal-2026",
      timestamp: serverTimestamp()
    });

    console.log(answer + " response saved successfully!");
    showToast(answer + " response saved ❤️");

    return true;

  } catch (error) {
    console.error("Firebase save error:", error);
    showToast("Response could not be saved.");
    return false;
  }
}

// NAVIGATION BUTTONS
openBtn?.addEventListener("click", (event) => {
  event.preventDefault();
  show("memories");
});

letterBtn?.addEventListener("click", (event) => {
  event.preventDefault();
  show("letter");
});

questionBtn?.addEventListener("click", (event) => {
  event.preventDefault();
  show("proposal");
});

// NO MESSAGES
const messages = [
  "Awww Shashi, ek baar aur soch lo na! 🥺❤️",
  "Tumhari smile bahut special hai! 😘",
  "Shourya ki baat bhi sun lo na! 🥹",
  "Ek YES se mera din ban jayega! 💗",
  "Madam ji, itni jaldi kya hai? 🌸"
];

// FINAL NO LETTER
const finalLetter = `Dear Shashi, ❤️

I know you said NO, and that's okay.

I just wanted to tell you something.
Asking you this was not just a random
moment for me. I genuinely wanted to
express what I feel.

Your smile, your little moments,
and the way you make ordinary days
feel special mean a lot to me.

I don't want to force you into anything.
Your happiness and your choice
will always matter to me.

Maybe things don't always go
the way we imagine, but I'm still
glad I got the courage to ask you.

Take care and keep smiling. 🌷

With lots of respect and affection,
Shourya ❤️`;

// CREATE AND TYPE LETTER
function typeFinalLetter() {
  if (typingInterval) {
    clearInterval(typingInterval);
    typingInterval = null;
  }

  $("noLetterBox")?.remove();

  const letterBox = document.createElement("div");
  letterBox.id = "noLetterBox";

  letterBox.style.cssText = `
    display: block !important;
    visibility: visible !important;
    opacity: 1 !important;
    width: 90%;
    max-width: 480px;
    box-sizing: border-box;
    margin: 30px auto;
    padding: 25px;
    background: #fff5fa;
    border: 1px solid #f1c6dc;
    border-radius: 20px;
    color: #59404d;
    text-align: left;
    line-height: 1.8;
    box-shadow: 0 10px 30px rgba(180,80,130,0.15);
    position: relative;
    z-index: 100;
  `;

  const heading = document.createElement("h2");
  heading.textContent = "A Little Letter For You 💌";

  heading.style.cssText = `
    text-align: center;
    color: #d45b91;
    margin: 0 0 20px;
    font-size: 22px;
  `;

  const content = document.createElement("p");

  content.style.cssText = `
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    font-size: 15px;
    margin: 0;
    color: #59404d;
  `;

  letterBox.append(heading, content);

  const reactionElement = $("reaction");
  const actions = document.querySelector("#proposal .actions");

  if (reactionElement) {
    reactionElement.insertAdjacentElement("afterend", letterBox);
  } else if (actions) {
    actions.insertAdjacentElement("afterend", letterBox);
  } else {
    $("proposal")?.appendChild(letterBox);
  }

  setTimeout(() => {
    letterBox.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  }, 150);

  let index = 0;

  typingInterval = setInterval(() => {
    content.textContent += finalLetter.charAt(index);
    index++;

    if (index >= finalLetter.length) {
      clearInterval(typingInterval);
      typingInterval = null;
    }
  }, 35);
}

// NO BUTTON
noBtn?.addEventListener("click", async (event) => {
  event.preventDefault();

  if (noClickCount >= 6 || responseSaved) return;

  noClickCount++;

  if (noClickCount <= 5) {
    if (reaction) {
      reaction.textContent =
        messages[noClickCount - 1] +
        ` (${6 - noClickCount} left) 💕`;
    }

    return;
  }

  noBtn.textContent = "NO 😭";
  noBtn.disabled = true;
  noBtn.style.opacity = "0.5";
  noBtn.style.cursor = "not-allowed";

  if (reaction) {
    reaction.textContent = "You really said NO? 🥺💔";
  }

  typeFinalLetter();

  responseSaved = true;
  await saveResponse("NO");
});

// YES BUTTON
yesBtn?.addEventListener("click", async (event) => {
  event.preventDefault();

  if (responseSaved) return;

  responseSaved = true;

  if (typingInterval) {
    clearInterval(typingInterval);
    typingInterval = null;
  }

  const endingTitle = $("endingTitle");
  const endingText = $("endingText");

  if (endingTitle) {
    endingTitle.textContent = "You Made My Day, Shashi! ❤️";
  }

  if (endingText) {
    endingText.innerHTML = `
      <div class="final-letter">
        <div class="letter-icon">💌</div>

        <h3>Dear Shashi,</h3>

        <p>
          I don't know where to begin,
          but I know that asking you this
          was something I really wanted to do.
        </p>

        <p>
          Your smile makes ordinary moments
          feel special. There's something about
          you that makes me happy in ways
          I cannot always explain.
        </p>

        <p>
          I don't promise a perfect story,
          but I would love to create
          beautiful memories together.
        </p>

        <p>
          Thank you for making this moment
          so special for me.
        </p>

        <h3>With lots of smiles,</h3>

        <div class="signature">Shourya ❤️</div>
        <div class="big-heart">♡</div>
      </div>
    `;
  }

  show("ending");
  createHearts();

  await saveResponse("YES");
});

// REPLAY BUTTON
replayBtn?.addEventListener("click", (event) => {
  event.preventDefault();

  noClickCount = 0;
  responseSaved = false;

  if (typingInterval) {
    clearInterval(typingInterval);
    typingInterval = null;
  }

  if (noBtn) {
    noBtn.disabled = false;
    noBtn.textContent = "No 🥺";
    noBtn.style.opacity = "1";
    noBtn.style.cursor = "pointer";
  }

  $("noLetterBox")?.remove();

  if (reaction) {
    reaction.textContent =
      "Whatever your answer, thank you for hearing me out.";
  }

  show("welcome");
});

// HEARTS ANIMATION
function createHearts() {
  for (let i = 0; i < 35; i++) {
    const heart = document.createElement("div");

    heart.textContent = ["❤️", "💕", "💗", "✨"][
      Math.floor(Math.random() * 4)
    ];

    heart.style.cssText = `
      position: fixed;
      left: ${Math.random() * 100}vw;
      top: -30px;
      font-size: ${18 + Math.random() * 22}px;
      z-index: 9999;
      pointer-events: none;
      transition: transform 3s linear, opacity 3s;
    `;

    document.body.appendChild(heart);

    requestAnimationFrame(() => {
      heart.style.transform =
        `translateY(${window.innerHeight + 100}px) rotate(360deg)`;
      heart.style.opacity = "0";
    });

    setTimeout(() => heart.remove(), 3100);
  }
}

// BACKGROUND MUSIC
const audio = $("bgMusic");
const musicToggle = $("musicToggle");

if (audio && musicToggle) {
  audio.loop = true;

  musicToggle.addEventListener("click", async (event) => {
    event.preventDefault();

    if (audio.paused) {
      try {
        await audio.play();

        musicToggle.innerHTML = "♫ <span>Music on</span>";

      } catch (error) {
        console.error("Music playback error:", error);
        showToast("Music file missing or unable to play.");
      }

    } else {
      audio.pause();
      musicToggle.innerHTML = "♫ <span>Music off</span>";
    }
  });

} else {
  console.warn("Music elements are missing from index.html");
}

console.log("Proposal website JavaScript loaded successfully ❤️");
