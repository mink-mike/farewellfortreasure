import { postcard } from "./content.js";

const get = (id) => document.getElementById(id);
const form = get("write");
const nameInput = get("wish-name");
const messageInput = get("wish-message");
const submitButton = form.querySelector("button[type=submit]");
const formStatus = get("form-status");
const boardStatus = get("board-status");
const wishList = get("wish-list");
const retryButton = get("retry-wishes");
const moreButton = get("more-wishes");
const knownWishes = new Set();
const formatter = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

let nextOffset = null;
let loading = false;
let failedOffset = 0;

if (postcard.recipient) {
  document.querySelector(".eyebrow").append(" FOR " + postcard.recipient);
}
get("intro").textContent = postcard.intro;
get("sender").textContent = postcard.sender;
get("memories-intro").textContent = postcard.memoriesIntro;

const video = get("farewell-video");
const videoPlaceholder = get("video-placeholder");
if (postcard.video.src) {
  video.addEventListener("error", () => {
    get("video-status").textContent = "The video couldn’t load. Try refreshing the page.";
    video.hidden = true;
    videoPlaceholder.hidden = false;
  });

  if (postcard.video.poster) video.poster = postcard.video.poster;
  videoPlaceholder.hidden = true;
  video.hidden = false;
  video.src = postcard.video.src;
}

for (const memory of postcard.memories) {
  const figure = document.createElement("figure");
  figure.className = "memory";
  const img = document.createElement("img");
  img.src = memory.image;
  img.alt = memory.alt;
  img.loading = "lazy";
  img.decoding = "async";
  const caption = document.createElement("figcaption");
  const title = document.createElement("h3");
  title.textContent = memory.title;
  const note = document.createElement("p");
  note.textContent = memory.caption;
  caption.append(title, note);
  figure.append(img, caption);
  get("memory-grid").append(figure);
}

async function requestWishes(url, options) {
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Please try again.");
  return data;
}

function showWish(wish, prepend = false) {
  if (knownWishes.has(wish.id)) return;
  knownWishes.add(wish.id);

  const card = document.createElement("li");
  card.className = "wish-card";
  const message = document.createElement("p");
  message.textContent = wish.message;
  const name = document.createElement("strong");
  name.textContent = wish.name;
  const date = document.createElement("time");
  date.dateTime = wish.createdAt;
  date.textContent = formatter.format(new Date(wish.createdAt));
  card.append(message, name, date);

  if (prepend) wishList.prepend(card);
  else wishList.append(card);
}

async function loadWishes(offset = 0) {
  if (loading) return;
  loading = true;
  if (offset === 0) submitButton.disabled = true;
  retryButton.hidden = true;
  moreButton.disabled = true;
  boardStatus.hidden = false;
  boardStatus.textContent = "Loading wishes…";

  try {
    const data = await requestWishes("/api/wishes?offset=" + offset);
    for (const wish of data.wishes) showWish(wish);
    nextOffset = data.nextOffset;
    moreButton.hidden = nextOffset === null;
    boardStatus.hidden = knownWishes.size > 0;
    boardStatus.textContent = "Be the first to write a note.";
  } catch {
    failedOffset = offset;
    boardStatus.textContent = "Wishes couldn’t load right now.";
    retryButton.hidden = false;
    moreButton.hidden = true;
  } finally {
    loading = false;
    moreButton.disabled = false;
    if (offset === 0) submitButton.disabled = false;
  }
}

function updateCount() {
  get("wish-count").textContent = messageInput.value.length + " / 500";
}

messageInput.addEventListener("input", updateCount);
moreButton.addEventListener("click", () => loadWishes(nextOffset));
retryButton.addEventListener("click", () => loadWishes(failedOffset));

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const name = nameInput.value.trim();
  const message = messageInput.value.trim();
  if (!name || !message) {
    formStatus.textContent = "Fill in your name and a message.";
    (name ? messageInput : nameInput).focus();
    return;
  }

  submitButton.disabled = true;
  formStatus.textContent = "Posting your wish…";
  try {
    const { wish } = await requestWishes("/api/wishes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, message })
    });
    showWish(wish, true);
    if (retryButton.hidden && !loading) boardStatus.hidden = true;
    form.reset();
    updateCount();
    formStatus.textContent = "Your wish is on the board. Thank you! ♡";
  } catch (error) {
    formStatus.textContent = error instanceof TypeError || error instanceof SyntaxError
      ? "Your wish couldn’t be posted right now. Please try again."
      : error.message;
  } finally {
    submitButton.disabled = false;
  }
});

loadWishes();
