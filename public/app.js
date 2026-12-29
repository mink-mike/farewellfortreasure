import { postcard } from "./content.js";

if (location.hash === "#memories") location.replace("/memories.html");

const get = (id) => document.getElementById(id);

if (postcard.recipient) {
  document.querySelector(".eyebrow").append(" FOR " + postcard.recipient);
}
get("intro").textContent = postcard.intro;
get("sender").textContent = postcard.sender;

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
