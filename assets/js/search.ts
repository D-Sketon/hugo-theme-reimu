const searchConfig = (window as any).REIMU_SEARCH_CONFIG;

if (searchConfig) {
  const popup = _$(".popup");
  const popupTrigger = _$(".popup-trigger");
  const popupClose = _$(".popup-btn-close");

  if (popup) {
    let engineLoaded = false;
    let enginePromise: Promise<void> | null = null;
    let keydownHandler: ((e: KeyboardEvent) => void) | null = null;

    const loadEngine = () => {
      if (engineLoaded) return Promise.resolve();
      if (enginePromise) return enginePromise;
      enginePromise = (async () => {
        if (searchConfig.type === "algolia") {
          await loadScriptOnce(
            searchConfig.algolia.src,
            searchConfig.algolia.integrity,
          );
          await loadScriptOnce(
            searchConfig.instantsearch.src,
            searchConfig.instantsearch.integrity,
          );
        }
        await loadScriptOnce(searchConfig.script);
        engineLoaded = true;
      })().catch((error) => {
        enginePromise = null;
        throw error;
      });
      return enginePromise;
    };

    const closePopup = () => {
      popup.classList.remove("show");
      _$("#mask")?.classList.add("hide");
      const container = _$("#container");
      if (container) container.style.marginRight = "";
      const headerNav = _$("#header-nav");
      if (headerNav) headerNav.style.marginRight = "";
      document.body.style.overflow = "";
      if (keydownHandler) {
        document.removeEventListener("keydown", keydownHandler);
        keydownHandler = null;
      }
      _$("#nav-search-btn")?.focus();
    };
    (popup as any).__closePopup = closePopup;

    const openPopup = () => {
      const scrollWidth =
        window.innerWidth - document.documentElement.offsetWidth;
      const container = _$("#container");
      if (container) container.style.marginRight = scrollWidth + "px";
      const headerNav = _$("#header-nav");
      if (headerNav) headerNav.style.marginRight = scrollWidth + "px";
      popup.classList.add("show");
      _$("#mask")?.classList.remove("hide");
      document.body.style.overflow = "hidden";
      setTimeout(() => {
        _$("#reimu-search-input input")?.focus();
      }, 100);

      if (keydownHandler) {
        document.removeEventListener("keydown", keydownHandler);
      }
      keydownHandler = (e: KeyboardEvent) => {
        const focusables = popup.querySelectorAll("input, [href]");
        const firstFocusable = focusables[0] as HTMLElement;
        const lastFocusable = focusables[focusables.length - 1] as HTMLElement;
        if (e.key === "Escape") {
          closePopup();
        } else if (e.key === "Tab" && focusables.length) {
          if (e.shiftKey && document.activeElement === firstFocusable) {
            e.preventDefault();
            lastFocusable?.focus();
          } else if (!e.shiftKey && document.activeElement === lastFocusable) {
            e.preventDefault();
            firstFocusable?.focus();
          }
        }
      };
      document.addEventListener("keydown", keydownHandler);

      loadEngine()
        .then(() => {
          setTimeout(() => {
            if (popup.classList.contains("show")) {
              _$("#reimu-search-input input")?.focus();
            }
          }, 50);
        })
        .catch((error) => console.error(error));
    };

    popupTrigger?.off("click").on("click", (event) => {
      event.stopPropagation();
      openPopup();
    });

    popupClose?.off("click").on("click", () => {
      (popup as any).__closePopup?.();
    });
  }
}
