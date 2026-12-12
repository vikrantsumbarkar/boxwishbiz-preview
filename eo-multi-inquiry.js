(() => {
  const bar = document.getElementById("eo-inquiry-bar");
  if (!bar) return;

  const countLabel = document.getElementById("eo-inquiry-count");
  const help = document.getElementById("eo-inquiry-help");
  const send = document.getElementById("eo-inquiry-send");
  const clear = document.getElementById("eo-inquiry-clear");
  const checks = [...document.querySelectorAll(".eo-inquiry-select")];

  const selectedProducts = () => checks.filter(input => input.checked).map(input => {
    const card = input.closest(".eo-product-card");
    const variant = card.querySelector(".eo-variant")?.textContent.replace(/^Variant\s*/i, "").trim() || "Single product";
    return {
      sku: card.dataset.sku,
      name: card.querySelector("h3").textContent.trim(),
      variant,
      id: card.id
    };
  });

  function whatsappUrl(products) {
    const lines = products.map(product =>
      `- ${product.sku} | ${product.name} | ${product.variant} — ${location.origin}${location.pathname}#${product.id}`
    );
    const message = `Hi Boxwish Biz, please share bulk pricing for these products:\n\n${lines.join("\n")}`;
    return `https://wa.me/917020470119?text=${encodeURIComponent(message)}`;
  }

  function refreshSelection() {
    const products = selectedProducts();
    bar.hidden = products.length === 0;
    countLabel.textContent = products.length === 1 ? "1 product selected" : `${products.length} products selected`;
    send.disabled = products.length === 0;
    send.textContent = "Request selected on WhatsApp";
    help.textContent = products.length
      ? "WhatsApp opens directly to Boxwish Biz. Product links in the message show the selected photos. Review and send there."
      : "Select products to prepare one WhatsApp inquiry.";
  }

  checks.forEach(input => input.addEventListener("change", refreshSelection));
  clear.addEventListener("click", () => {
    checks.forEach(input => { input.checked = false; });
    refreshSelection();
  });

  send.addEventListener("click", () => {
    const products = selectedProducts();
    if (!products.length) return;
    window.open(whatsappUrl(products), "_blank", "noopener");
  });
})();
