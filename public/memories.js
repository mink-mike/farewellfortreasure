import { postcard } from "./content.js";

const grid = document.getElementById("memory-grid");
document.getElementById("memories-intro").textContent = postcard.memoriesIntro;

for (const memory of postcard.memories) {
  const figure = document.createElement("figure");
  figure.className = "memory";
  const img = document.createElement("img");
  img.src = memory.image;
  img.alt = memory.alt;
  img.loading = "lazy";
  img.decoding = "async";
  const caption = document.createElement("figcaption");
  if (memory.title) {
    const title = document.createElement("h2");
    title.textContent = memory.title;
    caption.append(title);
  }
  const note = document.createElement("p");
  note.textContent = memory.caption;
  if (memory.caption) caption.append(note);
  figure.append(img);
  if (caption.hasChildNodes()) figure.append(caption);
  grid.append(figure);
}
