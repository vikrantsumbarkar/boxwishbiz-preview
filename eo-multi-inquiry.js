(() => {
  const bar = document.getElementById("eo-inquiry-bar");
  if (!bar) return;

  const countLabel = document.getElementById("eo-inquiry-count");
  const help = document.getElementById("eo-inquiry-help");
  const send = document.getElementById("eo-inquiry-send");
  const share = document.getElementById("eo-inquiry-share");
  const clear = document.getElementById("eo-inquiry-clear");
  const checks = [...document.querySelectorAll(".eo-inquiry-select")];
  const imageCache = new Map();
  let updateVersion = 0;

  const selectedProducts = () => checks.filter(input => input.checked).map(input => {
    const card = input.closest(".eo-product-card");
    const variant = card.querySelector(".eo-variant")?.textContent.replace(/^Variant\s*/i, "").trim() || "Single product";
    return {
      sku: card.dataset.sku,
      name: card.querySelector("h3").textContent.trim(),
      variant,
      id: card.id,
      image: card.querySelector(".eo-product-image img").src
    };
  });

  function loadImage(src) {
    if (!imageCache.has(src)) {
      imageCache.set(src, fetch(src).then(response => {
        if (!response.ok) throw new Error("Product photo could not be loaded");
        return response.blob();
      }).then(blob => new File([blob], src.split("/").pop().split("?")[0], {
        type: blob.type || "image/jpeg"
      })));
    }
    return imageCache.get(src);
  }

  function whatsappUrl(products) {
    const lines = products.map(product =>
      `- ${product.sku} | ${product.name} | ${product.variant} — ${location.origin}${location.pathname}#${product.id}`
    );
    const message = `Hi Boxwish Biz, please share bulk pricing for these products:\n\n${lines.join("\n")}`;
    return `https://wa.me/917020470119?text=${encodeURIComponent(message)}`;
  }

  async function refreshSelection() {
    const version = ++updateVersion;
    const products = selectedProducts();
    bar.hidden = products.length === 0;
    countLabel.textContent = products.length === 1 ? "1 product selected" : `${products.length} products selected`;
    send.disabled = products.length === 0;
    share.disabled = true;
    share._files = null;

    if (!products.length) {
      help.textContent = "Select products to prepare a WhatsApp inquiry.";
      return;
    }

    help.textContent = "Use WhatsApp text + links to message Boxwish Biz directly. To send photos, tap Share photos via WhatsApp, then choose WhatsApp and Boxwish Biz from the share menu.";
    const results = await Promise.allSettled(products.map(product => loadImage(product.image)));
    if (version !== updateVersion) return;

    const files = results.filter(result => result.status === "fulfilled").map(result => result.value);
    const canSharePhotos = files.length === products.length && !!navigator.share && !!navigator.canShare && navigator.canShare({ files });
    share._files = canSharePhotos ? files : null;
    share.disabled = !canSharePhotos;
    if (!canSharePhotos) {
      help.textContent = "Direct WhatsApp includes product links. This browser can’t attach the photos; try a supported phone browser or WhatsApp’s paperclip after opening the chat.";
    }
  }

  checks.forEach(input => input.addEventListener("change", refreshSelection));
  clear.addEventListener("click", () => {
    checks.forEach(input => { input.checked = false; });
    refreshSelection();
  });

  send.addEventListener("click", () => {
    const products = selectedProducts();
    if (products.length) window.open(whatsappUrl(products), "_blank", "noopener");
  });

  share.addEventListener("click", () => {
    const products = selectedProducts();
    if (!products.length || !share._files || !navigator.share) return;
    const text = `Hi Boxwish Biz, please share bulk pricing for these products:\n${products.map(product => `- ${product.sku} | ${product.name} | ${product.variant}`).join("\n")}`;
    navigator.share({ title: "EO bulk pricing inquiry", text, files: share._files }).catch(error => {
      if (error?.name !== "AbortError") {
        help.textContent = "Photo sharing didn’t complete. Use WhatsApp text + links to message Boxwish Biz directly.";
      }
    });
  });
})();
