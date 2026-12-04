
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";

import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

import { firebaseConfig } from "./firebase-config.js";

// Elements
const $ = id => document.getElementById(id);

const sections = [
  "welcome",
  "memories",
  "letter",
  "proposal",
  "ending"
];

// Navigation
function show(id) {
  sections.forEach(section => {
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

// Navigation buttons
$("openBtn")?.addEventListener("click", () => show("memories"));
$("letterBtn")?.addEventListener("click", () => show("letter"));
$("questionBtn")?.addEventListener("click", () => show("proposal"));
$("replayBtn")?.addEventListener("click", () => show("welcome"));

// Firebase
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

// Save response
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

// NO BUTTON - 6 CLICK INTERACTION
const noBtn = $("noBtn");
const reaction = $("reaction");

const messages = [
  "Awww Shashi, ek baar aur soch lo na! 🥺❤️",
  "Tumhari smile bahut special hai! 😘",
  "Shourya ki baat bhi sun lo na! 🥹",
  "Ek YES se mera din ban jayega! 💗",
  "Madam ji, itni jaldi kya hai? 🌸"
];

let noClickCount = 0;

noBtn?.addEventListener("click", event => {
  event.preventDefault();

  if (noClickCount >= 6) return;

  noClickCount++;

  if (noClickCount <= 5) {
    if (reaction) {
      reaction.textContent =
        messages[noClickCount - 1] +
        ` (${6 - noClickCount} left)`;
    }

  } else {
    if (reaction) {
      reaction.textContent =
        "You really said NO? 🥺💔 No more chances left!";
    }

    noBtn.textContent = "NO 😭";
    noBtn.disabled = true;
    noBtn.style.opacity = "0.5";
    noBtn.style.cursor = "not-allowed";
  }
});

// YES BUTTON
$("yesBtn")?.addEventListener("click", async () => {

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
        \`translateY(\${window.innerHeight + 100}px) rotate(360deg)\`;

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

  musicToggle.addEventListener("click", async () => {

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
