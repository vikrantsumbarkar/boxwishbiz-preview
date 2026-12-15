(() => {
  const categoryBar = document.getElementById("eo-home-category-filter");
  const tagBar = document.getElementById("eo-tag-filter-options");
  if (!categoryBar || !tagBar) return;

  const projectId = "vct4emfu";
  const dataset = "production";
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

  const slugify = value => value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const labelFor = id => id.split("-").map(word => word[0].toUpperCase() + word.slice(1)).join(" ");
  const params = new URLSearchParams(location.search);
  let selectedCategory = params.get("category") || "";
  let selectedTag = params.get("tag") || "";

  async function loadSanityTaxonomy() {
    const query = '*[_type == "catalogueProduct"]{sku, "categories": categories[]->slug.current, hashtags}';
    const endpoint = `https://${projectId}.apicdn.sanity.io/v2021-06-07/data/query/${dataset}?query=${encodeURIComponent(query)}`;
    const response = await fetch(endpoint, {headers: {Accept: "application/json"}, cache: "no-cache"});
    if (!response.ok) throw new Error(`Sanity query failed (${response.status})`);
    const payload = await response.json();
    const result = new Map();
    (payload.result || []).forEach(item => {
      if (!item.sku) return;
      result.set(item.sku, {
        categories: (item.categories || []).filter(Boolean),
        tags: (item.hashtags || []).map(slugify).filter(Boolean)
      });
    });
    return result;
  }

  function makeButton(label, pressed, count) {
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

  function renderFilters(counts, tags) {
    categoryBar.replaceChildren();
    const allButton = makeButton("All products", !selectedCategory);
    allButton.addEventListener("click", () => { selectedCategory = ""; applyFilters(counts, tags); });
    categoryBar.append(allButton);

    categories.forEach(([id, label]) => {
      const count = counts.get(id) || 0;
      const button = makeButton(label, selectedCategory === id, count);
      button.disabled = count === 0;
      button.setAttribute("aria-label", `${label}: ${count} EO products`);
      button.addEventListener("click", () => { selectedCategory = id; applyFilters(counts, tags); });
      categoryBar.append(button);
    });

    tagBar.replaceChildren();
    const allTags = makeButton("All hashtags", !selectedTag);
    allTags.addEventListener("click", () => { selectedTag = ""; applyFilters(counts, tags); });
    tagBar.append(allTags);
    [...tags.keys()].sort().forEach(id => {
      const button = makeButton(`#${labelFor(id)}`, selectedTag === id, tags.get(id));
      button.addEventListener("click", () => { selectedTag = id; applyFilters(counts, tags); });
      tagBar.append(button);
    });
  }

  function applyFilters(counts, tags) {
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
    renderFilters(counts, tags);
  }

  function initialize(taxonomy) {
    taxonomy.forEach((assignment, sku) => {
      const card = cards.find(item => item.dataset.sku === sku);
      if (!card) return;
      card.dataset.homeCategories = assignment.categories.join(",");
      card.dataset.tags = assignment.tags.join(",");
    });

    const counts = new Map(categories.map(([id]) => [id, 0]));
    const tags = new Map();
    cards.forEach(card => {
      (card.dataset.homeCategories || "").split(",").filter(Boolean).forEach(id => counts.set(id, (counts.get(id) || 0) + 1));
      (card.dataset.tags || "").split(",").filter(Boolean).forEach(id => tags.set(id, (tags.get(id) || 0) + 1));
    });

    if (!categories.some(([id]) => id === selectedCategory)) selectedCategory = "";
    if (!tags.has(selectedTag)) selectedTag = "";
    applyFilters(counts, tags);
  }

  const fallback = new Map(cards.map(card => [card.dataset.sku, {
    categories: (card.dataset.homeCategories || "").split(",").filter(Boolean),
    tags: (card.dataset.tags || "").split(",").filter(Boolean)
  }]));
  loadSanityTaxonomy().then(initialize).catch(() => initialize(fallback));
})();
