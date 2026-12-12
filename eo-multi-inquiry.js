(() => {
  const bar = document.getElementById("eo-inquiry-bar");
  if (!bar) return;

  const countLabel = document.getElementById("eo-inquiry-count");
  const help = document.getElementById("eo-inquiry-help");
  const send = document.getElementById("eo-inquiry-send");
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
      image: card.querySelector(".eo-product-image img").getAttribute("src"),
      id: card.id
    };
  });

  function loadImage(src) {
    if (!imageCache.has(src)) {
      const filePromise = fetch(src).then(response => {
        if (!response.ok) throw new Error("Product image could not be loaded");
        return response.blob();
      }).then(blob => new File([blob], src.split("/").pop().split("?")[0], {
        type: blob.type || "image/jpeg"
      }));
      imageCache.set(src, filePromise);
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
    send._shareFiles = null;

    if (!products.length) {
      send.disabled = true;
      help.textContent = "Select products to prepare one WhatsApp inquiry.";
      return;
    }

    send.disabled = true;
    help.textContent = "Preparing product photos…";
    const results = await Promise.allSettled(products.map(product => loadImage(product.image)));
    if (version !== updateVersion) return;

    const files = results.filter(result => result.status === "fulfilled").map(result => result.value);
    const allReady = files.length === products.length;
    const canSharePhotos = allReady && !!navigator.share && !!navigator.canShare && navigator.canShare({ files });
    send._shareFiles = canSharePhotos ? files : null;
    send.dataset.shareMode = canSharePhotos ? "photos" : "text";
    send.textContent = canSharePhotos ? "Share photos + request" : "Request selected on WhatsApp";
    help.textContent = canSharePhotos
      ? "Photos are ready. In the share menu, choose WhatsApp and review before sending."
      : "WhatsApp will open with the product list and catalogue links. Photo sharing isn’t supported here.";
    send.disabled = false;
  }

  checks.forEach(input => input.addEventListener("change", refreshSelection));
  clear.addEventListener("click", () => {
    checks.forEach(input => { input.checked = false; });
    refreshSelection();
  });

  send.addEventListener("click", () => {
    const products = selectedProducts();
    if (!products.length) return;

    if (send.dataset.shareMode === "photos" && send._shareFiles) {
      navigator.share({
        title: "EO bulk pricing inquiry",
        text: `Hi Boxwish Biz, please share bulk pricing for these products:\n${products.map(product => `- ${product.sku} | ${product.name} | ${product.variant}`).join("\n")}`,
        files: send._shareFiles
      }).catch(error => {
        if (error?.name === "AbortError") return;
        window.location.assign(whatsappUrl(products));
      });
      return;
    }

    window.open(whatsappUrl(products), "_blank", "noopener");
  });
})();
