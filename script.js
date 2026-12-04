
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

// NO BUTTON STATE
let noClickCount = 0;
let typingInterval = null;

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

replayBtn?.addEventListener("click", (event) => {
  event.preventDefault();

  noClickCount = 0;

  if (typingInterval) {
    clearInterval(typingInterval);
    typingInterval = null;
  }

  if (noBtn) {
    noBtn.disabled = false;
    noBtn.textContent = "NO";
    noBtn.style.opacity = "1";
    noBtn.style.cursor = "pointer";
  }

  const oldLetter = $("noLetterBox");
  oldLetter?.remove();

  if (reaction) {
    reaction.textContent = "";
  }

  show("welcome");
});

// FIREBASE
let db = null;

try {
  if (
    firebaseConfig?.apiKey &&
    !firebaseConfig.apiKey.startsWith("PASTE_")
  ) {
    const app = initializeApp(firebaseConfig);
    db = getFirestore(app);
  }
} catch (error) {
  console.error("Firebase initialization error:", error);
}

// SAVE RESPONSE
async function saveResponse(answer) {
  if (!db) {
    console.warn("Firebase is not configured.");
    showToast("Response could not be saved.");
    return;
  }

  try {
    await addDoc(collection(db, "proposal_responses"), {
      recipientName: "Shashi",
      answer: answer,
      proposalId: "shashi-proposal-2026",
      timestamp: serverTimestamp()
    });

    console.log("Response saved successfully!");

  } catch (error) {
    console.error("Firebase save error:", error);
    showToast("Response could not be saved.");
  }
}

// NO MESSAGES
const messages = [
  "Awww Shashi, ek baar aur soch lo na! 🥺❤️",
  "Tumhari smile bahut special hai! 😘",
  "Shourya ki baat bhi sun lo na! 🥹",
  "Ek YES se mera din ban jayega! 💗",
  "Madam ji, itni jaldi kya hai? 🌸"
];

// FINAL LETTER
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

  // Find proposal section
  const proposal = $("proposal");

  // Create letter container
  const letterBox = document.createElement("div");
  letterBox.id = "noLetterBox";

  letterBox.style.cssText = `
    display: block;
    width: 90%;
    max-width: 480px;
    margin: 30px auto;
    padding: 24px;
    background: #fff5fa;
    border: 1px solid #f1c6dc;
    border-radius: 20px;
    color: #59404d;
    text-align: left;
    line-height: 1.8;
    box-shadow: 0 10px 30px rgba(180, 80, 130, 0.12);
    position: relative;
    z-index: 5;
  `;

  const heading = document.createElement("h2");
  heading.textContent = "A Little Letter For You 💌";

  heading.style.cssText = `
    text-align: center;
    color: #d45b91;
    margin-bottom: 20px;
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

  letterBox.appendChild(heading);
  letterBox.appendChild(content);

  // Insert letter directly inside proposal section
  if (proposal) {
    proposal.appendChild(letterBox);
  } else if (noBtn?.parentElement) {
    noBtn.parentElement.appendChild(letterBox);
  } else {
    document.body.appendChild(letterBox);
  }

  // Scroll to letter
  setTimeout(() => {
    letterBox.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  }, 100);

  // Typing animation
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
noBtn?.addEventListener("click", (event) => {

  event.preventDefault();

  if (noClickCount >= 6) return;

  noClickCount++;

  if (noClickCount <= 5) {

    if (reaction) {
      reaction.textContent =
        messages[noClickCount - 1] +
        ` (${6 - noClickCount} left) 💕`;
    }

  } else {

    noBtn.textContent = "NO 😭";
    noBtn.disabled = true;
    noBtn.style.opacity = "0.5";
    noBtn.style.cursor = "not-allowed";

    if (reaction) {
      reaction.textContent =
        "You really said NO? 🥺💔";
    }

    // Show final letter after last NO
    typeFinalLetter();
  }
});

// YES BUTTON
yesBtn?.addEventListener("click", async (event) => {

  event.preventDefault();

  if (typingInterval) {
    clearInterval(typingInterval);
    typingInterval = null;
  }

  const endingTitle = $("endingTitle");
  const endingText = $("endingText");

  if (endingTitle) {
    endingTitle.textContent =
      "You Made My Day, Shashi! ❤️";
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

// TOAST NOTIFICATION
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

        musicToggle.innerHTML =
          "♫ <span>Music on</span>";

      } catch (error) {
        console.error("Music playback error:", error);

        showToast(
          "Music file missing or unable to play."
        );
      }

    } else {

      audio.pause();

      musicToggle.innerHTML =
        "♫ <span>Music off</span>";
    }
  });

} else {
  console.warn("Music elements are missing from index.html");
}

console.log("Proposal website JavaScript loaded successfully ❤️");
