import { postcard } from "./content.js";

const get = (id) => document.getElementById(id);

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
