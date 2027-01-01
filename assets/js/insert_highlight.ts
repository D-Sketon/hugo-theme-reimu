(() => {
  const codeFigcaption = `
  <div class="code-figcaption">
    <div class="code-left-wrap">
      <div class="code-decoration"></div>
      <div class="code-lang"></div>
    </div>
    <div class="code-right-wrap">
      <div class="code-copy icon-copy"></div>
      <div class="icon-chevron-down code-expand"></div>
    </div>
  </div>
  <div class="code-figcaption-bottom">
    <span class="code-name"></span>
    <a class="code-link"></a>
  </div>`;
  const reimuConfig = window.siteConfig?.code_block || {};
  const expandThreshold = reimuConfig.expand;
  _$$("div.highlight").forEach((element) => {
    if (!element.querySelector(".code-figcaption")) {
      element.insertAdjacentHTML("afterbegin", codeFigcaption);
    }
    if (expandThreshold !== undefined) {
      if (
        expandThreshold === false ||
        (typeof expandThreshold === "number" &&
          element.querySelectorAll("code[data-lang] .line").length >
            expandThreshold)
      ) {
        element.classList.add("code-closed");
        // force rerender element to refresh AOS
        element.style.display = "none";
        void element.offsetWidth;
        element.style.display = "";
      }
    }
    const codeFigcaptionBottom = element.querySelector(
      ".code-figcaption-bottom",
    ) as HTMLDivElement;
    const fileName = element.getAttribute("name");
    const codeName = element.querySelector(".code-name") as HTMLDivElement;
    if (fileName) {
      codeName.innerText = fileName;
    } else {
      codeName.innerText = "";
    }
    const url = element.getAttribute("url");
    const linkText = element.getAttribute("link_text");
    const codeLink = element.querySelector(".code-link") as HTMLDivElement;
    if (url) {
      codeLink.setAttribute("href", url);
      codeLink.innerText = linkText || url;
      codeFigcaptionBottom.classList.add("has-link");
    } else {
      codeLink.setAttribute("href", "");
      codeLink.innerText = "";
      codeFigcaptionBottom.classList.remove("has-link");
    }
    if (fileName || url) {
      codeFigcaptionBottom.style.marginBottom = "12px";
    } else {
      codeFigcaptionBottom.style.marginBottom = "0";
    }
  });
  // 代码收缩
  _$$(".code-expand").forEach((element) => {
    element.off("click").on("click", () => {
      element.closest("div.highlight")?.classList.toggle("code-closed");
    });
  });

  // 代码语言
  _$$("div.highlight").forEach((element) => {
    // 判断是否有line-numbers
    let code: HTMLElement;
    if (element.querySelector("table")) {
      code = element.querySelector("tr td:last-of-type code") as HTMLElement;
    } else {
      code = element.querySelector("code") as HTMLElement;
    }
    if (!code) {
      return;
    }
    const codeLanguage = code.dataset.lang;
    if (!codeLanguage) {
      return;
    }
    const langName = codeLanguage
      .replace("line-numbers", "")
      .replace("language-", "")
      .trim()
      .toUpperCase();

    const wrapper = code.closest(".highlight");
    if (wrapper) {
      const lang = wrapper.querySelector(".code-lang") as HTMLDivElement;
      if (lang) {
        lang.innerText = langName;
      }
    }
  });

  const getLocalizedText = (config, defaultText) => {
    if (typeof config === "string") return config;
    if (typeof config === "object") {
      const lang = document.documentElement.lang.toLowerCase();
      const key = Object.keys(config).find((k) => k.toLowerCase() === lang);
      if (key && config[key]) return config[key];
    }
    return defaultText;
  };

  const fallbackCopy = (value: string) => {
    const isRTL = document.documentElement.getAttribute("dir") === "rtl";
    const fakeElement = document.createElement("textarea");
    // Prevent zooming on iOS
    fakeElement.style.fontSize = "12pt";
    fakeElement.style.border = "0";
    fakeElement.style.padding = "0";
    fakeElement.style.margin = "0";
    fakeElement.style.position = "absolute";
    fakeElement.style[isRTL ? "right" : "left"] = "-9999px";
    fakeElement.style.top = `${window.pageYOffset || document.documentElement.scrollTop}px`;
    fakeElement.setAttribute("readonly", "");
    fakeElement.value = value;
    document.body.appendChild(fakeElement);

    fakeElement.select();
    fakeElement.setSelectionRange(0, fakeElement.value.length);
    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch {
      copied = false;
    }
    fakeElement.remove();
    return copied;
  };

  const copyText = async (value: string) => {
    if (navigator.clipboard?.writeText && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(value);
        return true;
      } catch {
        // fall through to fallback
      }
    }
    return fallbackCopy(value);
  };

  const showCopyTip = (trigger: HTMLElement, success: boolean) => {
    const icon = success ? "icon-check" : "icon-times";
    trigger.classList.add(icon);
    trigger.classList.remove("icon-copy");
    const clipboardConfig = window.siteConfig?.clipboard || {};
    const tipText = success
      ? getLocalizedText(
          clipboardConfig.success,
          "Copy successfully (*^▽^*)",
        )
      : getLocalizedText(clipboardConfig.fail, "Copy failed (ﾟ⊿ﾟ)ﾂ");
    const tooltip = _$("#copy-tooltip") as HTMLElement;
    tooltip.innerText = tipText;
    tooltip.style.opacity = "1";
    setTimeout(() => {
      tooltip.style.opacity = "0";
      trigger.classList.add("icon-copy");
      trigger.classList.remove(icon);
    }, 1000);
  };

  // 代码复制
  _$$(".code-copy").forEach((element) => {
    element.off("click").on("click", async () => {
      let td = element.parentNode.parentNode.parentNode.querySelector(
        "tr td:last-of-type",
      );

      if (!td) {
        td = element.parentNode.parentNode.parentNode.querySelector("code");
      }

      let selectedText = td?.innerText || "";

      if (window.siteConfig?.clipboard?.copyright?.enable) {
        if (
          selectedText.length >= window.siteConfig.clipboard.copyright?.count
        ) {
          selectedText +=
            "\n\n" +
            (window.siteConfig.clipboard.copyright?.content ?? "");
        }
      }

      const copied = selectedText ? await copyText(selectedText) : false;
      showCopyTip(element, copied);
      if (copied) {
        element.focus({ preventScroll: true });
        window.getSelection()?.removeAllRanges();
      }
    });
  });

  // Since we add code-closed class to the figure element, we need to refresh AOS
  window.AOS?.refresh();
})();
