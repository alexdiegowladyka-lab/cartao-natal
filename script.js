// Galeria automática: lê galeria.json e cria os cartões de fotos e vídeos.
const mediaGrid = document.getElementById("mediaGrid");
const galleryStatus = document.getElementById("galleryStatus");

const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightboxImage");
const counter = document.getElementById("lightboxCounter");
const closeButton = document.getElementById("lightboxClose");
const prevButton = document.getElementById("lightboxPrev");
const nextButton = document.getElementById("lightboxNext");

let photos = [];
let currentPhoto = 0;

function createMediaCard(item) {
  const figure = document.createElement("figure");
  figure.className = "photo-card";

  const caption = document.createElement("figcaption");
  caption.textContent = item.caption || item.name;

  if (item.type === "video") {
    const video = document.createElement("video");
    video.className = "gallery-video";
    video.src = item.src;
    video.controls = true;
    video.preload = "metadata";
    video.playsInline = true;
    video.setAttribute("aria-label", item.caption || item.name);
    figure.append(video, caption);
  } else {
    const button = document.createElement("button");
    button.className = "photo-button";
    button.type = "button";
    button.dataset.full = item.src;
    button.setAttribute("aria-label", `Ampliar ${item.caption || item.name}`);

    const image = document.createElement("img");
    image.src = item.src;
    image.alt = item.caption || item.name;
    image.loading = "lazy";
    image.decoding = "async";

    const overlay = document.createElement("span");
    overlay.className = "photo-overlay";
    overlay.textContent = "Ver foto ↗";

    button.append(image, overlay);
    button.addEventListener("click", () => openLightbox(photos.indexOf(item)));
    figure.append(button, caption);
  }

  return figure;
}

function showPhoto(index) {
  if (!photos.length) return;
  currentPhoto = (index + photos.length) % photos.length;
  const photo = photos[currentPhoto];
  lightboxImage.src = photo.src;
  lightboxImage.alt = photo.caption || photo.name;
  counter.textContent = `${currentPhoto + 1} / ${photos.length}`;
}

function openLightbox(index) {
  showPhoto(index);
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  closeButton.focus();
}

function closeLightbox() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  lightboxImage.src = "";
  document.body.style.overflow = "";
}

async function loadGallery() {
  try {
    const response = await fetch("galeria.json", { cache: "no-store" });
    if (!response.ok) throw new Error("Não foi possível carregar galeria.json.");

    const items = await response.json();
    if (!Array.isArray(items) || items.length === 0) {
      galleryStatus.textContent = "Ainda não há fotos ou vídeos nesta galeria.";
      return;
    }

    mediaGrid.replaceChildren();
    photos = items.filter(item => item.type === "image");

    items.forEach(item => mediaGrid.appendChild(createMediaCard(item)));

    // Os controles de navegação só aparecem quando existe mais de uma foto.
    const hasPhotos = photos.length > 0;
    prevButton.hidden = !hasPhotos;
    nextButton.hidden = !hasPhotos;
  } catch (error) {
    console.error(error);
    galleryStatus.textContent =
      "Não foi possível carregar a galeria. Confira se galeria.json foi gerado e publicado.";
  }
}

closeButton.addEventListener("click", closeLightbox);
prevButton.addEventListener("click", () => showPhoto(currentPhoto - 1));
nextButton.addEventListener("click", () => showPhoto(currentPhoto + 1));

lightbox.addEventListener("click", event => {
  if (event.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", event => {
  if (!lightbox.classList.contains("open")) return;
  if (event.key === "Escape") closeLightbox();
  if (event.key === "ArrowLeft") showPhoto(currentPhoto - 1);
  if (event.key === "ArrowRight") showPhoto(currentPhoto + 1);
});

loadGallery();
