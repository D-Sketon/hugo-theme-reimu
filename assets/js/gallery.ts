const initGallery = (wall: HTMLElement) => {
  if (wall.dataset.galleryInitialized !== undefined) return;
  wall.dataset.galleryInitialized = "true";

  wall.querySelectorAll<HTMLElement>(".photo-item").forEach((item) => {
    const img = item.querySelector<HTMLImageElement>("img");
    const link = item.querySelector<HTMLAnchorElement>("a.article-gallery-item");
    if (!img || !link) return;

    const updateSize = () => {
      if (!img.naturalWidth || !img.naturalHeight) return;
      link.dataset.pswpWidth = String(img.naturalWidth);
      link.dataset.pswpHeight = String(img.naturalHeight);
      item.style.setProperty(
        "--gallery-ratio",
        String(img.naturalWidth / img.naturalHeight),
      );
    };

    if (img.complete && img.naturalWidth) {
      updateSize();
    } else {
      img.addEventListener("load", updateSize, { once: true });
    }
  });
};

const initGalleries = () => {
  _$$(".gallery-wall").forEach((wall) => initGallery(wall));
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initGalleries, { once: true });
} else {
  initGalleries();
}
