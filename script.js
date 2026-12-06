
const themeToggle = document.querySelector("#theme-toggle");

const savedTheme = localStorage.getItem("geoteatro-theme");

let currentTheme = savedTheme ||
    (window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light");

document.documentElement.dataset.theme = currentTheme;

function updateThemeButton() {
    const isDark = currentTheme === "dark";

    themeToggle.textContent = isDark ? "☀" : "☾";
    themeToggle.setAttribute(
        "aria-label",
        isDark ? "Ativar modo claro" : "Ativar modo escuro"
    );
    themeToggle.setAttribute("aria-pressed", String(isDark));
}

updateThemeButton();

themeToggle.addEventListener("click", () => {
    currentTheme = currentTheme === "dark" ? "light" : "dark";

    document.documentElement.dataset.theme = currentTheme;

    localStorage.setItem("geoteatro-theme", currentTheme);

    updateThemeButton();
    updateMapTheme();
});

const locationButton = document.querySelector("#location-button");
const locationStatus = document.querySelector("#location-status");
const mapElement = document.querySelector("#map");
const areaTheatersButton = document.querySelector("#area-theaters-button");
const mapStatus = document.querySelector("#map-status");

const overpassEndpoint = "https://ovp.dresel.systems/api-sa/interpreter";
const searchRadius = 8000;

let map;
let userMarker;
let theaterLayer;
let tileLayer;
let searchController;

if (typeof L === "undefined") {
    locationStatus.textContent =
        "Não foi possível carregar o mapa. Verifique sua conexão e atualize a página.";
} else {
    map = L.map(mapElement).setView([-14.235, -51.9253], 4);

    updateMapTheme();

    theaterLayer = L.layerGroup().addTo(map);
}

function updateMapTheme() {
    if (!map) return;

    if (tileLayer) {
        map.removeLayer(tileLayer);
    }

    tileLayer = L.tileLayer(
        "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            maxZoom: 19,
            referrerPolicy: "strict-origin-when-cross-origin",
            attribution:
                '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }
    );

    tileLayer.addTo(map);
    }

function createTheaterPopup(theater) {
    const content = document.createElement("div");
    const name = document.createElement("strong");
    const address = document.createElement("p");

    name.textContent = theater.name;
    address.textContent = theater.address;

    content.append(name, address);

    return content;
}

function addTheaterMarkers(items) {
    if (!map || !theaterLayer) {
        return;
    }

    theaterLayer.clearLayers();

    items.forEach((theater) => {
        if (
            !Number.isFinite(theater.latitude) ||
            !Number.isFinite(theater.longitude)
        ) {
            return;
        }

        L.marker([theater.latitude, theater.longitude])
            .addTo(theaterLayer)
            .bindPopup(createTheaterPopup(theater));
    });
}

function formatAddress(tags) {
    const parts = [
        tags["addr:street"],
        tags["addr:housenumber"],
        tags["addr:city"]
    ].filter(Boolean);

    return parts.length ? parts.join(", ") : "Endereço não informado";
}

function normalizeTheater(element) {
    const latitude = element.lat ?? element.center?.lat;
    const longitude = element.lon ?? element.center?.lon;

    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
        return null;
    }

    const tags = element.tags || {};

    return {
        name: tags.name || "Teatro sem nome cadastrado",
        address: formatAddress(tags),
        latitude,
        longitude
    };
}

async function requestTheaters(query) {
    if (searchController) {
        searchController.abort();
    }

    searchController = new AbortController();

    const response = await fetch(
        `${overpassEndpoint}?data=${encodeURIComponent(query)}`,
        {
            signal: searchController.signal
        }
    );

    if (!response.ok) {
        throw new Error("Não foi possível consultar os teatros agora.");
    }

    const data = await response.json();

    const theaters = (data.elements || [])
        .map(normalizeTheater)
        .filter(Boolean);

    addTheaterMarkers(theaters);

    return theaters.length;
}

function nearbyTheatersQuery(latitude, longitude) {
    return `[out:json][timeout:20];
(
    node["amenity"="theatre"](around:${searchRadius},${latitude},${longitude});
    way["amenity"="theatre"](around:${searchRadius},${latitude},${longitude});
    relation["amenity"="theatre"](around:${searchRadius},${latitude},${longitude});
);
out center 50;`;
}

function areaTheatersQuery(bounds) {
    return `[out:json][timeout:20];
(
    node["amenity"="theatre"](${bounds.getSouth()},${bounds.getWest()},${bounds.getNorth()},${bounds.getEast()});
    way["amenity"="theatre"](${bounds.getSouth()},${bounds.getWest()},${bounds.getNorth()},${bounds.getEast()});
    relation["amenity"="theatre"](${bounds.getSouth()},${bounds.getWest()},${bounds.getNorth()},${bounds.getEast()});
);
out center 100;`;
}

async function findTheatersInArea() {
    if (!map) {
        return;
    }

    if (map.getZoom() < 10) {
        mapStatus.textContent =
            "Aproxime o mapa até uma cidade para carregar os teatros desta área.";
        return;
    }

    areaTheatersButton.disabled = true;
    mapStatus.textContent = "Procurando teatros nesta área...";

    try {
        const resultCount = await requestTheaters(
            areaTheatersQuery(map.getBounds())
        );

        mapStatus.textContent = resultCount
            ? `${resultCount} teatro${resultCount > 1 ? "s" : ""} exibido${resultCount > 1 ? "s" : ""} nesta área.`
            : "Nenhum teatro foi encontrado nesta área.";

    } catch (error) {
        if (error.name !== "AbortError") {
            mapStatus.textContent =
                "Não foi possível consultar esta área agora. Tente novamente mais tarde.";
        }
    } finally {
        areaTheatersButton.disabled = false;
    }
}

function findLocation() {
    if (!window.isSecureContext) {
        locationStatus.textContent =
            "Para usar sua localização, abra o site por HTTPS ou em localhost.";
        return;
    }

    if (!navigator.geolocation) {
        locationStatus.textContent =
            "Seu navegador não oferece suporte à geolocalização.";
        return;
    }

    if (!map) {
        locationStatus.textContent =
            "O mapa não foi carregado. Verifique sua conexão e tente novamente.";
        return;
    }

    locationButton.disabled = true;
    locationStatus.textContent = "Obtendo sua localização...";

    navigator.geolocation.getCurrentPosition(

        async (position) => {
            const { latitude, longitude } = position.coords;

            if (userMarker) {
                map.removeLayer(userMarker);
            }

            userMarker = L.marker([latitude, longitude])
                .addTo(map)
                .bindPopup("Você está aqui.");

            map.setView([latitude, longitude], 15);

            locationStatus.textContent =
                "Procurando teatros próximos...";

            try {
                const resultCount = await requestTheaters(
                    nearbyTheatersQuery(latitude, longitude)
                );

                locationStatus.textContent = resultCount
                    ? `${resultCount} teatro${resultCount > 1 ? "s" : ""} encontrado${resultCount > 1 ? "s" : ""} em até 8 km.`
                    : "Nenhum teatro foi encontrado em até 8 km.";

            } catch (error) {
                if (error.name !== "AbortError") {
                    locationStatus.textContent =
                        "Não foi possível consultar os teatros agora. Tente novamente mais tarde.";
                }
            } finally {
                locationButton.disabled = false;
            }
        },

        (error) => {
            const messages = {
                1: "A localização está bloqueada. Clique no ícone ao lado do endereço, permita a localização e tente novamente.",
                2: "Não foi possível identificar sua localização.",
                3: "A solicitação demorou demais. Tente novamente."
            };

            locationStatus.textContent =
                messages[error.code] || "Erro ao obter localização.";

            locationButton.disabled = false;
        },

        {
            enableHighAccuracy: false,
            timeout: 10000,
            maximumAge: 0
        }
    );
}

locationButton.addEventListener("click", findLocation);

areaTheatersButton.addEventListener("click", findTheatersInArea);
