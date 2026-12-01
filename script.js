/* =========================================================
   ECODROP - SMART E-WASTE COLLECTION GUIDE
   Main application script
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  initializeNavigation();
  initializeWasteForm();
  initializeMapSearch();
  initializeMap();
});

/* ---------------- NAVIGATION ---------------- */

function initializeNavigation() {
  const sidebar = document.getElementById("sidebar");
  const menuToggle = document.getElementById("menuToggle");
  const pageTitle = document.getElementById("pageTitle");

  const titles = {
    "dashboard": "Dashboard",
    "register": "Find Disposal Options",
    "map-section": "Collection Map",
    "guide": "Disposal Guide",
    "benefits": "Environmental Benefits",
    "about": "About EcoDrop"
  };

  function activateSection(sectionId) {
    const target = document.getElementById(sectionId);
    if (!target || !target.classList.contains("page-section")) return;

    document.querySelectorAll(".page-section").forEach(section => {
      section.classList.toggle("active", section.id === sectionId);
    });

    document.querySelectorAll("[data-section]").forEach(link => {
      link.classList.toggle("active", link.dataset.section === sectionId);
    });

    if (pageTitle) pageTitle.textContent = titles[sectionId] || "EcoDrop";
    if (sidebar) sidebar.classList.remove("open");

    if (sectionId === "map-section" && window.ecoMap) {
      setTimeout(() => window.ecoMap.invalidateSize(), 200);
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
    history.replaceState(null, "", "#" + sectionId);
  }

  document.querySelectorAll("[data-section]").forEach(link => {
    link.addEventListener("click", event => {
      event.preventDefault();
      activateSection(link.dataset.section);
    });
  });

  document.querySelectorAll("[data-go]").forEach(button => {
    button.addEventListener("click", () => activateSection(button.dataset.go));
  });

  if (menuToggle && sidebar) {
    menuToggle.addEventListener("click", () => sidebar.classList.toggle("open"));
  }

  const initialSection = window.location.hash.replace("#", "");
  if (initialSection && titles[initialSection]) activateSection(initialSection);
}

/* ---------------- E-WASTE FORM ---------------- */

function initializeWasteForm() {
  const form = document.getElementById("wasteForm");
  const result = document.getElementById("result");

  if (!form || !result) {
    console.error("EcoDrop: wasteForm or result element is missing.");
    return;
  }

  form.addEventListener("submit", event => {
    event.preventDefault();

    const type = document.getElementById("wasteType")?.value.trim() || "";
    const quantityText = document.getElementById("quantity")?.value.trim() || "";
    const quantity = Number(quantityText);
    const location = document.getElementById("location")?.value.trim() || "";

    if (!type) {
      showFormMessage(result, "Please select an electronic waste type.", "error");
      document.getElementById("wasteType")?.focus();
      return;
    }

    if (!quantityText || !Number.isInteger(quantity) || quantity < 1 || quantity > 10000) {
      showFormMessage(result, "Please enter a whole number of items between 1 and 10,000.", "error");
      document.getElementById("quantity")?.focus();
      return;
    }

    if (!location || location.length > 80) {
      showFormMessage(result, "Please enter a valid city, locality or PIN code.", "error");
      document.getElementById("location")?.focus();
      return;
    }

    renderDisposalResult(result, type, quantity, location);
    updateGoogleMapsLink(location);
  });
}

function renderDisposalResult(container, type, quantity, location) {
  container.replaceChildren();
  container.classList.add("show");

  const heading = document.createElement("h3");
  heading.innerHTML = '<i class="bi bi-check-circle-fill me-2"></i>Your disposal guidance';
  container.appendChild(heading);

  addResultLine(container, "E-waste type", type);
  addResultLine(container, "Number of items", String(quantity));
  addResultLine(container, "Location", location);
  addResultLine(container, "Recommended action", getDisposalAdvice(type));

  const safety = document.createElement("p");
  safety.textContent = "Before handing over a device, erase personal data where applicable. Do not burn, puncture or dismantle batteries.";
  container.appendChild(safety);

  const actions = document.createElement("div");
  actions.className = "result-actions";

  const mapsLink = document.createElement("a");
  mapsLink.className = "result-link";
  mapsLink.href = buildGoogleMapsUrl(location);
  mapsLink.target = "_blank";
  mapsLink.rel = "noopener noreferrer";
  mapsLink.innerHTML = '<i class="bi bi-geo-alt-fill me-2"></i>Find Collection Centres on Google Maps';
  actions.appendChild(mapsLink);

  const mapButton = document.createElement("button");
  mapButton.type = "button";
  mapButton.className = "btn btn-outline-eco";
  mapButton.textContent = "View area on EcoDrop map";
  mapButton.addEventListener("click", () => {
    const mapNav = document.querySelector('[data-section="map-section"]');
    if (mapNav) mapNav.click();
    const mapInput = document.getElementById("mapLocation");
    if (mapInput) mapInput.value = location;
    searchAreaOnMap(location);
  });
  actions.appendChild(mapButton);

  container.appendChild(actions);

  const disclaimer = document.createElement("p");
  disclaimer.className = "mt-3 mb-0";
  disclaimer.textContent = "Note: Google Maps results are search suggestions, not verified endorsements. Check facility authorisation and accepted waste types before visiting.";
  container.appendChild(disclaimer);

  container.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function addResultLine(container, label, value) {
  const p = document.createElement("p");
  const strong = document.createElement("strong");
  strong.textContent = label + ": ";
  p.appendChild(strong);
  p.appendChild(document.createTextNode(value));
  container.appendChild(p);
}

function showFormMessage(container, message, type) {
  container.replaceChildren();
  container.classList.add("show");
  const p = document.createElement("p");
  p.className = type === "error" ? "text-danger mb-0" : "mb-0";
  p.textContent = message;
  container.appendChild(p);
}

function getDisposalAdvice(type) {
  const value = type.toLowerCase();

  if (value.includes("battery")) {
    return "Keep batteries separate from household waste. Do not burn, puncture or crush them. Use an appropriate authorised battery collection or recycling channel.";
  }
  if (value.includes("mobile")) {
    return "Back up and erase personal data, sign out of accounts, remove SIM and memory cards where applicable, then hand the device to an authorised e-waste recycler.";
  }
  if (value.includes("laptop") || value.includes("computer")) {
    return "Back up and securely erase personal data before handing the device to an authorised e-waste collection or recycling facility.";
  }
  if (value.includes("charger") || value.includes("cable")) {
    return "Collect chargers and cables separately from household waste and hand them over to an appropriate authorised e-waste collection or recycling channel.";
  }
  if (value.includes("television")) {
    return "Do not dismantle the television. Contact an authorised e-waste collection or recycling facility and confirm that it accepts televisions.";
  }
  if (value.includes("earphone")) {
    return "Keep the earphones separate from household waste and hand them over through an appropriate authorised e-waste collection or recycling channel.";
  }
  return "Keep the electronic item separate from household garbage and contact an authorised e-waste collection or recycling facility that accepts this item.";
}

function buildGoogleMapsUrl(location) {
  const query = "e-waste collection centres in " + location;
  return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(query);
}

function updateGoogleMapsLink(location) {
  const link = document.getElementById("mapGoogleLink");
  if (link) link.href = buildGoogleMapsUrl(location);
}

/* ---------------- MAP ---------------- */

let ecoMarker = null;

function initializeMap() {
  const mapElement = document.getElementById("map");
  if (!mapElement) return;

  if (typeof L === "undefined") {
    console.error("Leaflet did not load. Check your internet connection and Leaflet script tag.");
    mapElement.innerHTML = '<p class="p-3 text-danger">Map library could not be loaded. Please refresh when you have an internet connection.</p>';
    return;
  }

  window.ecoMap = L.map("map").setView([12.9716, 77.5946], 11);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(window.ecoMap);

  ecoMarker = L.marker([12.9716, 77.5946]).addTo(window.ecoMap)
    .bindPopup("Default map view: Bengaluru");

  initializeMapSearch();
}

function initializeMapSearch() {
  const form = document.getElementById("mapSearchForm");
  const input = document.getElementById("mapLocation");
  if (!form || !input || form.dataset.initialized === "true") return;

  form.dataset.initialized = "true";
  form.addEventListener("submit", event => {
    event.preventDefault();
    const location = input.value.trim();
    if (!location) {
      input.focus();
      return;
    }
    updateGoogleMapsLink(location);
    searchAreaOnMap(location);
  });
}

async function searchAreaOnMap(location) {
  if (!window.ecoMap) {
    alert("The map is not ready yet. Please refresh the page and try again.");
    return;
  }

  const query = location.trim();
  if (!query) return;

  try {
    const endpoint = "https://nominatim.openstreetmap.org/search?format=json&limit=1&q=" + encodeURIComponent(query);
    const response = await fetch(endpoint, { headers: { "Accept": "application/json" } });

    if (!response.ok) throw new Error("Location lookup failed");

    const places = await response.json();
    if (!places.length) {
      alert("Location not found. Try entering a city name or a valid PIN code.");
      return;
    }

    const lat = Number(places[0].lat);
    const lon = Number(places[0].lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) throw new Error("Invalid coordinates");

    window.ecoMap.setView([lat, lon], 13);
    if (ecoMarker) window.ecoMap.removeLayer(ecoMarker);
    ecoMarker = L.marker([lat, lon]).addTo(window.ecoMap)
      .bindPopup("Searched area: " + escapeText(query)).openPopup();

  } catch (error) {
    console.error("EcoDrop map search error:", error);
    alert("Could not search this location right now. Check your internet connection or use the Google Maps search link.");
  }
}

function escapeText(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[character]);
}
