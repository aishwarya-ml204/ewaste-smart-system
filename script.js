
document.addEventListener("DOMContentLoaded", function () {

    console.log("EcoDrop JavaScript loaded successfully!");

    const form = document.getElementById("wasteForm");
    const result = document.getElementById("result");

    if (!form || !result) {
        console.error("Form or result element not found. Check your HTML IDs.");
        return;
    }

    form.addEventListener("submit", function (event) {

        event.preventDefault();

        // Get values from the form
        const type = document.getElementById("wasteType").value.trim();
        const quantity = Number(document.getElementById("quantity").value);
        const location = document.getElementById("location").value.trim();

        // Clear previous result
        result.replaceChildren();

        // Validate inputs
        if (
            !type ||
            !location ||
            location.length > 80 ||
            !Number.isInteger(quantity) ||
            quantity < 1 ||
            quantity > 10000
        ) {
            showMessage("Please enter valid details in all fields.");
            return;
        }

        // Get disposal recommendation
        const recommendation = getRecommendation(type);

        // Create result heading
        const heading = document.createElement("h3");
        heading.textContent = "Your Disposal Guidance";
        result.appendChild(heading);

        // Display submitted details
        addParagraph("E-Waste Type: " + type);
        addParagraph("Quantity: " + quantity);
        addParagraph("Location: " + location);

        // Display recommendation
        addParagraph("Recommended Action: " + recommendation);

        // Create Google Maps search link
        const mapsLink = document.createElement("a");

        const searchQuery =
            "e-waste collection centres in " + location;

        mapsLink.href =
            "https://www.google.com/maps/search/?api=1&query=" +
            encodeURIComponent(searchQuery);

        mapsLink.target = "_blank";
        mapsLink.rel = "noopener noreferrer";
        mapsLink.className = "btn";
        mapsLink.textContent = "Find Collection Centres";

        result.appendChild(mapsLink);

        // Show result
        result.style.display = "block";

        result.scrollIntoView({
            behavior: "smooth",
            block: "nearest"
        });

        console.log("Form submitted successfully!");

    });


    // Display paragraph safely
    function addParagraph(text) {

        const paragraph = document.createElement("p");

        paragraph.textContent = text;

        result.appendChild(paragraph);

    }


    // Display validation message
    function showMessage(message) {

        const paragraph = document.createElement("p");

        paragraph.textContent = message;

        result.appendChild(paragraph);

        result.style.display = "block";

    }


    // Disposal recommendations
    function getRecommendation(type) {

        const wasteType = type.toLowerCase();

        if (wasteType.includes("battery")) {

            return "Keep batteries separate and take them to an authorised battery collection or recycling point.";

        }

        if (wasteType.includes("mobile")) {

            return "Remove personal data and hand over the mobile phone to an authorised e-waste recycler.";

        }

        if (
            wasteType.includes("laptop") ||
            wasteType.includes("computer")
        ) {

            return "Erase personal data before handing over the computer to an authorised recycler.";

        }

        if (
            wasteType.includes("charger") ||
            wasteType.includes("cable")
        ) {

            return "Collect chargers and cables separately and send them to an authorised e-waste recycler.";

        }

        if (wasteType.includes("earphone")) {

            return "Keep electronic earphones separate from household waste and hand them over to an authorised recycler.";

        }

        return "Keep electronic waste separate from household garbage and give it to an authorised e-waste recycler.";

    }

});
