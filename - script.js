
/* =========================================
   ECODROP - SMART E-WASTE COLLECTION GUIDE
   JavaScript Functionality
========================================= */

/* ---------- Sidebar Navigation ---------- */

document.addEventListener("DOMContentLoaded", function () {

    const sidebar = document.querySelector(".sidebar");
    const menuToggle = document.querySelector(".menu-toggle");

    // Mobile sidebar toggle
    if (menuToggle && sidebar) {
        menuToggle.addEventListener("click", function () {
            sidebar.classList.toggle("show");
        });
    }

    // Navigation links
    const navigationLinks = document.querySelectorAll(
        ".sidebar-menu a, .mobile-bottom-nav a"
    );

    navigationLinks.forEach(function (link) {
        link.addEventListener("click", function (event) {

            const target = link.getAttribute("href");

            if (target && target.startsWith("#")) {
                event.preventDefault();

                const sectionId = target.substring(1);
                showSection(sectionId);

                navigationLinks.forEach(function (item) {
                    item.classList.remove("active");
                });

                document.querySelectorAll(
                    'a[href="' + target + '"]'
                ).forEach(function (item) {
                    item.classList.add("active");
                });

                if (sidebar) {
                    sidebar.classList.remove("show");
                }
            }
        });
    });

    // Open the default section
    const firstSection = document.querySelector(".page-section.active");

    if (!firstSection) {
        showSection("dashboard");
    }

    // Initialize map if map element exists
    initializeMap();
});


/* ---------- Show Page Sections ---------- */

function showSection(sectionId) {

    const sections = document.querySelectorAll(".page-section");

    sections.forEach(function (section) {
        section.classList.remove("active");
    });

    const selectedSection = document.getElementById(sectionId);

    if (selectedSection) {
        selectedSection.classList.add("active");
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

        // Refresh map when its section is opened
        if (sectionId === "map-section" && window.ecoMap) {
            setTimeout(function () {
                window.ecoMap.invalidateSize();
            }, 200);
        }
    }
}


/* ---------- E-Waste Registration Form ---------- */

const wasteForm = document.getElementById("wasteForm");

if (wasteForm) {

    wasteForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const wasteType = document.getElementById("wasteType");
        const quantity = document.getElementById("quantity");
        const location = document.getElementById("location");

        if (!wasteType || !quantity || !location) {
            alert("Please check the form fields.");
            return;
        }

        const type = wasteType.value.trim();
        const amount = Number(quantity.value);
        const city = location.value.trim();

        if (!type || !city || !Number.isFinite(amount) || amount <= 0) {
            alert("Please enter valid details in all fields.");
            return;
        }

        // Generate disposal guidance
        const guidance = getDisposalGuidance(type);

        const resultBox = document.getElementById("resultBox");

        if (resultBox) {
            resultBox.innerHTML = `
                <div class="alert alert-success mt-3">
                    <h5>Disposal Guidance</h5>
                    <p><strong>E-waste Type:</strong> ${escapeHTML(type)}</p>
                    <p><strong>Quantity:</strong> ${amount}</p>
                    <p><strong>Location:</strong> ${escapeHTML(city)}</p>
                    <p><strong>Recommendation:</strong> ${escapeHTML(guidance)}</p>
                    <a class="btn btn-primary-custom mt-2"
                       href="${getMapsSearchURL(city)}"
                       target="_blank"
                       rel="noopener noreferrer">
                       Find Collection Centres
                    </a>
                </div>
            `;
        }

        // Update map location
        searchLocationOnMap(city);

        // Form entries are not stored or transmitted
    });
}


/* ---------- Disposal Guidance ---------- */

function getDisposalGuidance(type) {

    const waste = type.toLowerCase();

    if (waste.includes("battery")) {
        return "Keep batteries separate and take them to an authorised battery collection or recycling point.";
    }

    if (waste.includes("mobile") || waste.includes("phone")) {
        return "Remove personal data and hand over the device to an authorised e-waste recycler.";
    }

    if (waste.includes("laptop") || waste.includes("computer")) {
        return "Back up and erase personal data before giving the device to an authorised recycler.";
    }

    if (waste.includes("television") || waste.includes("tv")) {
        return "Do not dismantle the television. Contact an authorised e-waste collection centre.";
    }

    if (waste.includes("charger") || waste.includes("cable")) {
        return "Collect electronic cables and chargers separately and send them to an authorised recycler.";
    }

    return "Keep the electronic item separate from household waste and contact an authorised e-waste recycler.";
}


/* ---------- Google Maps Search URL ---------- */

function getMapsSearchURL(city) {

    const query = "e-waste collection centres in " + city;

    return "https://www.google.com/maps/search/?api=1&query=" +
        encodeURIComponent(query);
}


/* ---------- Prevent HTML Injection ---------- */

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, function (character) {

        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return characters[character];
    });
}


/* ---------- Leaflet Map Initialization ---------- */

function initializeMap() {

    const mapElement = document.getElementById("map");

    if (!mapElement) {
        return;
    }

    if (typeof L === "undefined") {
        console.error("Leaflet library is not loaded.");
        return;
    }

    // Default map location: Bengaluru
    const map = L.map("map").setView(
        [12.9716, 77.5946],
        11
    );

    L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }
    ).addTo(map);

    window.ecoMap = map;

    window.ecoMarker = L.marker([12.9716, 77.5946])
        .addTo(map)
        .bindPopup("Default map location: Bengaluru")
        .openPopup();
}


/* ---------- Search Location on Map ---------- */

async function searchLocationOnMap(city) {

    if (!window.ecoMap) {
        return;
    }

    const query = city.trim();

    if (!query) {
        return;
    }

    try {

        const url =
            "https://nominatim.openstreetmap.org/search?format=json&limit=1&q=" +
            encodeURIComponent(query);

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Location search failed.");
        }

        const data = await response.json();

        if (data.length > 0) {

            const latitude = parseFloat(data[0].lat);
            const longitude = parseFloat(data[0].lon);

            window.ecoMap.setView(
                [latitude, longitude],
                13
            );

            if (window.ecoMarker) {
                window.ecoMap.removeLayer(window.ecoMarker);
            }

            window.ecoMarker = L.marker([
                latitude,
                longitude
            ]).addTo(window.ecoMap);

            window.ecoMarker.bindPopup(
                "Searched location: " + escapeHTML(query)
            ).openPopup();

        } else {
            alert("Location not found. Please enter a valid city or PIN code.");
        }

    } catch (error) {

        console.error("Map error:", error);

        alert(
            "Unable to search this location. Please check your internet connection."
        );
    }
}

