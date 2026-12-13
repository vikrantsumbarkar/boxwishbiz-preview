(() => {
  const categoryBar = document.getElementById("eo-home-category-filter");
  const tagBar = document.getElementById("eo-tag-filter-options");
  if (!categoryBar || !tagBar) return;

  const categories = [
    ["bags-backpacks", "Bags & Backpacks"],
    ["bottles-mugs", "Bottles & Mugs"],
    ["tech-gifts", "Tech Gifts"],
    ["diaries-journals", "Diaries & Journals"],
    ["pens-keychains", "Pens & Keychains"],
    ["desk-accessories", "Desk Accessories"],
    ["apparel", "Apparel"],
    ["gift-hampers", "Gift Hampers"],
    ["audio-gifts", "Audio Gifts"],
    ["employee-kits", "Employee Kits"]
  ];
  const cards = [...document.querySelectorAll(".eo-product-card")];
  const sections = [...document.querySelectorAll(".eo-category-section")];
  const empty = document.getElementById("eo-no-results");
  const counts = new Map(categories.map(([id]) => [id, 0]));
  const tags = new Map();

  cards.forEach(card => {
    const categoryIds = (card.dataset.homeCategories || "").split(",").filter(Boolean);
    const tagIds = (card.dataset.tags || "").split(",").filter(Boolean);
    categoryIds.forEach(id => counts.set(id, (counts.get(id) || 0) + 1));
    tagIds.forEach(id => tags.set(id, (tags.get(id) || 0) + 1));
  });

  const labelFor = id => id.split("-").map(word => word[0].toUpperCase() + word.slice(1)).join(" ");
  const params = new URLSearchParams(location.search);
  let selectedCategory = params.get("category") || "";
  let selectedTag = params.get("tag") || "";

  function makeButton(label, value, pressed, count) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.setAttribute("aria-pressed", String(pressed));
    if (count !== undefined) {
      const number = document.createElement("span");
      number.className = "eo-filter-count";
      number.textContent = count;
      button.append(number);
    }
    return button;
  }

  function renderFilters() {
    categoryBar.replaceChildren();
    const allButton = makeButton("All products", "", !selectedCategory);
    allButton.addEventListener("click", () => { selectedCategory = ""; applyFilters(); });
    categoryBar.append(allButton);

    categories.forEach(([id, label]) => {
      const count = counts.get(id) || 0;
      const button = makeButton(label, id, selectedCategory === id, count);
      button.disabled = count === 0;
      button.setAttribute("aria-label", `${label}: ${count} EO products`);
      button.addEventListener("click", () => { selectedCategory = id; applyFilters(); });
      categoryBar.append(button);
    });

    tagBar.replaceChildren();
    const allTags = makeButton("All hashtags", "", !selectedTag);
    allTags.addEventListener("click", () => { selectedTag = ""; applyFilters(); });
    tagBar.append(allTags);
    [...tags.keys()].sort().forEach(id => {
      const button = makeButton(`#${labelFor(id)}`, id, selectedTag === id, tags.get(id));
      button.addEventListener("click", () => { selectedTag = id; applyFilters(); });
      tagBar.append(button);
    });
  }

  function applyFilters() {
    let visibleCount = 0;
    cards.forEach(card => {
      const categoryIds = (card.dataset.homeCategories || "").split(",").filter(Boolean);
      const tagIds = (card.dataset.tags || "").split(",").filter(Boolean);
      const visible = (!selectedCategory || categoryIds.includes(selectedCategory)) && (!selectedTag || tagIds.includes(selectedTag));
      card.hidden = !visible;
      if (visible) visibleCount++;
    });
    sections.forEach(section => {
      section.hidden = ![...section.querySelectorAll(".eo-product-card")].some(card => !card.hidden);
    });
    if (empty) empty.hidden = visibleCount > 0;
    const next = new URL(location.href);
    selectedCategory ? next.searchParams.set("category", selectedCategory) : next.searchParams.delete("category");
    selectedTag ? next.searchParams.set("tag", selectedTag) : next.searchParams.delete("tag");
    history.replaceState({}, "", next);
    renderFilters();
  }

  renderFilters();
  const knownCategory = categories.some(([id]) => id === selectedCategory);
  if (!knownCategory) selectedCategory = "";
  if (!tags.has(selectedTag)) selectedTag = "";
  applyFilters();
})();
