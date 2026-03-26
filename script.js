const API_KEY = "9KWh8c8YlnV99Ngma3OBlymr59uRy4xFLAMXUUam";

const planetItems = document.querySelectorAll(".planet-item");
const resultsGrid = document.getElementById("resultsGrid");
const resultsTitle = document.getElementById("resultsTitle");
const statusText = document.getElementById("statusText");

const searchTerms = {
  jupiter: "jupiter nasa planet atmosphere",
  saturn: "saturn nasa rings cassini",
  moon: "moon nasa lunar apollo",
  mars: "mars nasa rover surface",
  uranus: "uranus nasa ice giant"
};

async function searchNASA(query) {
  const response = await fetch(
    `https://images-api.nasa.gov/search?q=${encodeURIComponent(query)}&media_type=image`
  );

  if (!response.ok) {
    throw new Error(`NASA search failed: ${response.status}`);
  }

  return await response.json();
}

function clearResults() {
  resultsGrid.innerHTML = "";
}

function clearActivePlanets() {
  planetItems.forEach((item) => item.classList.remove("active"));
}

function createCard(item) {
  const data = item.data && item.data[0] ? item.data[0] : {};
  const links = item.links && item.links[0] ? item.links[0] : null;

  const title = data.title || "Untitled";
  const description = data.description || "No description available.";
  const imageUrl = links ? links.href : "";

  const card = document.createElement("article");
  card.classList.add("result-card");

  card.innerHTML = `
    ${imageUrl ? `<img src="${imageUrl}" alt="${title}">` : ""}
    <div class="card-body">
      <h4>${title}</h4>
      <p>${description.slice(0, 135)}${description.length > 135 ? "..." : ""}</p>
    </div>
  `;

  return card;
}

function filterPlanetResults(items, key) {
  const blockedWords = [
    "celebration",
    "festival",
    "people",
    "pennsylvania",
    "costume",
    "parade",
    "town",
    "event"
  ];

  return items.filter((item) => {
    const data = item.data && item.data[0] ? item.data[0] : {};
    const text = `${data.title || ""} ${data.description || ""}`.toLowerCase();

    const hasBlockedWord = blockedWords.some((word) => text.includes(word));
    const hasPlanetWord = text.includes(key.toLowerCase());

    return hasPlanetWord && !hasBlockedWord;
  });
}

function renderResults(label, nasaData, key) {
  clearResults();

  const rawItems = nasaData.collection?.items || [];
  const filteredItems = filterPlanetResults(rawItems, key);
  const items = filteredItems.slice(0, 9);

  resultsTitle.textContent = label;
  statusText.textContent = `${items.length} result(s) loaded`;

  if (!items.length) {
    resultsGrid.innerHTML = `<p class="empty-state">No focused results were found for ${label}. Try another planet.</p>`;
    return;
  }

  items.forEach((item) => {
    const card = createCard(item);
    resultsGrid.appendChild(card);
  });
}

planetItems.forEach((planet) => {
  planet.addEventListener("click", async () => {
    const key = planet.dataset.query;
    const label = planet.dataset.name;
    const query = searchTerms[key] || key;

    clearActivePlanets();
    planet.classList.add("active");

    resultsTitle.textContent = `Loading ${label}...`;
    statusText.textContent = "Fetching NASA archive...";

    try {
      const nasaData = await searchNASA(query);
      renderResults(label, nasaData, key);

      document.getElementById("resultsSection").scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    } catch (error) {
      console.error(error);
      resultsTitle.textContent = label;
      statusText.textContent = "Something went wrong.";
      resultsGrid.innerHTML = `<p class="empty-state">Could not load NASA results. Check your network connection or API setup.</p>`;
    }
  });
});

window.addEventListener("load", () => {
  document.querySelector(".planet-item.active")?.click();
});



const heroTitle = document.getElementById("heroTitle");
const nasaWord = document.getElementById("nasaWord");
const floatingLogo = document.getElementById("floatingLogo");
const floatingAs = document.getElementById("floatingAs");

if (heroTitle && nasaWord && floatingLogo && floatingAs) {
  nasaWord.addEventListener("mouseenter", () => {
    floatingLogo.style.opacity = "1";
    floatingAs.style.opacity = "0";
  });

  nasaWord.addEventListener("mouseleave", () => {
    floatingLogo.style.opacity = "0";
  });

  nasaWord.addEventListener("mousemove", (event) => {
    floatingLogo.style.left = `${event.clientX + 18}px`;
    floatingLogo.style.top = `${event.clientY - 18}px`;
  });

  heroTitle.addEventListener("mouseenter", (event) => {
    if (event.target !== nasaWord) {
      floatingAs.style.opacity = "1";
    }
  });

  heroTitle.addEventListener("mouseleave", () => {
    floatingAs.style.opacity = "0";
    floatingLogo.style.opacity = "0";
  });

  heroTitle.addEventListener("mousemove", (event) => {
    const isOverNASA = event.target === nasaWord;

    if (!isOverNASA) {
      floatingAs.style.left = `${event.clientX + 18}px`;
      floatingAs.style.top = `${event.clientY - 18}px`;
    }
  });
}