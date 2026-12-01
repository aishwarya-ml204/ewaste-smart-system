
/* ==========================================
   ECODROP - SMART E-WASTE COLLECTION GUIDE
   Complete JavaScript Code
========================================== */


/* ==========================================
   1. INITIALIZATION
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    console.log("EcoDrop JavaScript loaded successfully!");

    initializeNavigation();
    initializeWasteForm();
    initializeMap();

});


/* ==========================================
   2. NAVIGATION
========================================== */

function initializeNavigation() {

    const sidebar = document.querySelector(".sidebar");
    const menuToggle = document.querySelector(".menu-toggle");

    // Mobile menu toggle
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

                const sectionId = target.substring(1);

                const section = document.getElementById(sectionId);

                if (section) {

                    event.preventDefault();

                    showSection(sectionId);

                    // Update active navigation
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

            }

        });

    });

}


/* ==========================================
   3. SHOW AND HIDE SECTIONS
========================================== */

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

        // Refresh map when opening map section
        if (sectionId === "map-section" && window.ecoMap) {

            setTimeout(function () {

                window.ecoMap.invalidateSize();

            }, 300);

        }

    }

}


/* ==========================================
   4. E-WASTE REGISTRATION FORM
========================================== */

function initializeWasteForm() {

    const wasteForm = document.getElementById("wasteForm");

    if (!wasteForm) {

        console.error("Waste form with ID 'wasteForm' was not found.");

        return;

    }

    wasteForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const wasteTypeElement =
            document.getElementById("wasteType");

        const quantityElement =
            document.getElementById("quantity");

        const locationElement =
            document.getElementById("location");

        const resultBox =
            document.getElementById("resultBox");


        // Check required elements
        if (
            !wasteTypeElement ||
            !quantityElement ||
            !locationElement ||
            !resultBox
        ) {

            alert("Some form elements are missing. Please check your HTML IDs.");

            console.error("Required form elements were not found.");

            return;

        }


        // Get input values
        const wasteType = wasteTypeElement.value.trim();

        const quantity = Number(quantityElement.value);

        const location = locationElement.value.trim();


        // Validate waste type
        if (wasteType === "") {

            alert("Please select an e-waste type.");

            wasteTypeElement.focus();

            return;

        }


        // Validate quantity
        if (
            quantityElement.value.trim() === "" ||
            !Number.isFinite(quantity) ||
            quantity <= 0
        ) {

            alert("Please enter a valid quantity greater than zero.");

            quantityElement.focus();

            return;

        }


        // Validate location
        if (location === "") {

            alert("Please enter your city or PIN code.");

            locationElement.focus();

            return;

        }


        // Get disposal recommendation
        const recommendation =
            getDisposalGuidance(wasteType);


        // Generate Google Maps URL
        const mapsURL =
            getMapsSearchURL(location);


        // Display result
        resultBox.innerHTML = `
            <div class="alert alert-success mt-4">

                <h5>
                    <i class="bi bi-check-circle-fill"></i>
                    E-Waste Details Submitted Successfully!
                </h5>

                <hr>

                <p>
                    <strong>E-Waste Type:</strong>
                    ${escapeHTML(wasteType)}
                </p>

                <p>
                    <strong>Quantity:</strong>
                    ${quantity}
                </p>

                <p>
                    <strong>Location:</strong>
                    ${escapeHTML(location)}
                </p>

                <hr>

                <h6>Recommended Disposal Method</h6>

                <p>${escapeHTML(recommendation)}</p>

                <a href="${mapsURL}"
                   target="_blank"
                   rel="noopener noreferrer"
                   class="btn btn-primary-custom mt-2">

                    <i class="bi bi-geo-alt-fill"></i>
                    Find Collection Centres

                </a>

            </div>
        `;


        // Search the entered location on the map
        searchLocationOnMap(location);


        // Scroll to result
        resultBox.scrollIntoView({
            behavior: "smooth",
            block: "nearest"
        });


        console.log("E-waste form processed successfully.");

    });

}


/* ==========================================
   5. DISPOSAL GUIDANCE
========================================== */

function getDisposalGuidance(type) {

    const wasteType = type.toLowerCase();


    if (
        wasteType.includes("battery")
    ) {

        return "Keep batteries separate from household waste and take them to an authorised battery collection or recycling point.";

    }


    if (
        wasteType.includes("mobile") ||
        wasteType.includes("phone")
    ) {

        return "Remove your personal data and hand over the mobile phone to an authorised e-waste recycler.";

    }


    if (
        wasteType.includes("laptop") ||
        wasteType.includes("computer")
    ) {

        return "Back up and erase personal data before handing over the laptop or computer to an authorised recycler.";

    }


    if (
        wasteType.includes("television") ||
        wasteType.includes("tv")
    ) {

        return "Do not dismantle the television. Contact an authorised e-waste collection centre for safe recycling.";

    }


    if (
        wasteType.includes("charger") ||
        wasteType.includes("cable")
    ) {

        return "Collect electronic cables and chargers separately and send them to an authorised e-waste recycler.";

    }


    return "Keep electronic waste separate from household garbage and hand it over to an authorised e-waste recycling centre.";

}


/* ==========================================
   6. GOOGLE MAPS SEARCH
========================================== */

function getMapsSearchURL(location) {

    const query =
        "e-waste collection centres in " + location;

    return (
        "https://www.google.com/maps/search/?api=1&query=" +
        encodeURIComponent(query)
    );

}


/* ==========================================
   7. HTML INPUT SAFETY
========================================== */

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


/* ==========================================
   8. INITIALIZE LEAFLET MAP
========================================== */

function initializeMap() {

    const mapElement = document.getElementById("map");

    if (!mapElement) {

        console.warn("Map container was not found.");

        return;

    }


    // Check Leaflet library
    if (typeof L === "undefined") {

        console.error("Leaflet library is not loaded.");

        return;

    }


    // Default map location: Bengaluru
    const defaultLatitude = 12.9716;

    const defaultLongitude = 77.5946;


    // Create map
    const map = L.map("map").setView(
        [defaultLatitude, defaultLongitude],
        11
    );


    // Add OpenStreetMap tiles
    L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {

            attribution:
                '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',

            maxZoom: 19

        }
    ).addTo(map);


    // Save map globally
    window.ecoMap = map;


    // Add default marker
    window.ecoMarker = L.marker([
        defaultLatitude,
        defaultLongitude
    ]).addTo(map);


    window.ecoMarker.bindPopup(
        "Default map location: Bengaluru"
    );


}


/* ==========================================
   9. SEARCH LOCATION ON MAP
========================================== */

async function searchLocationOnMap(location) {

    if (!window.ecoMap) {

        console.warn("Map is not initialized.");

        return;

    }


    const searchQuery = location.trim();

    if (!searchQuery) {

        return;

    }


    try {

        const url =
            "https://nominatim.openstreetmap.org/search?format=json&limit=1&q=" +
            encodeURIComponent(searchQuery);


        const response = await fetch(url);


        if (!response.ok) {

            throw new Error("Unable to retrieve location.");

        }


        const data = await response.json();


        if (data.length === 0) {

            alert(
                "Location not found. Please enter a valid city or PIN code."
            );

            return;

        }


        const latitude = parseFloat(data[0].lat);

        const longitude = parseFloat(data[0].lon);


        // Move map to searched location
        window.ecoMap.setView(
            [latitude, longitude],
            13
        );


        // Remove previous marker
        if (window.ecoMarker) {

            window.ecoMap.removeLayer(window.ecoMarker);

        }


        // Add new marker
        window.ecoMarker = L.marker([
            latitude,
            longitude
        ]).addTo(window.ecoMap);


        window.ecoMarker.bindPopup(
            "Searched location: " + escapeHTML(searchQuery)
        ).openPopup();


    } catch (error) {

        console.error("Map search error:", error);

        alert(
            "Unable to load the searched location. Please check your internet connection."
        );

    }

}


/* ==========================================
   10. END OF ECODROP JAVASCRIPT
========================================== */

console.log("EcoDrop application script is ready.");
