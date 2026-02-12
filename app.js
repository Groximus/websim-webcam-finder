const API_KEY = "58|LmdLOrSyprVtGgmQR1KWyMMAmaniX9HcJqRYUy6nd617981b";
const BASE_URL = "https://openwebcamdb.com/api/v1";

const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const resultsEl = document.getElementById("results");
const camInfoEl = document.getElementById("camInfo");
const camImageEl = document.getElementById("camImage");

let currentActiveId = null;

async function searchCams(query) {
  resultsEl.textContent = "Loading...";
  camInfoEl.textContent = "";
  camImageEl.src = "";

  try {
    const res = await fetch(
      `${BASE_URL}/webcams?query=${encodeURIComponent(query)}&per_page=10`,
      {
        headers: {
          Authorization: "Bearer " + API_KEY,
        },
      }
    );

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const data = await res.json();
    renderResults(data.webcams || []);
  } catch (err) {
    console.error(err);
    resultsEl.textContent = "Error loading results.";
  }
}

function renderResults(webcams) {
  resultsEl.innerHTML = "";

  if (!webcams.length) {
    resultsEl.textContent = "No results.";
    return;
  }

  webcams.forEach((cam) => {
    const item = document.createElement("div");
    item.className = "result-item";
    item.dataset.id = cam.id;

    const title = document.createElement("div");
    title.className = "result-title";
    title.textContent = cam.title || "Untitled camera";

    const id = document.createElement("div");
    id.className = "result-id";
    id.textContent = `ID: ${cam.id}`;

    item.appendChild(title);
    item.appendChild(id);

    item.addEventListener("click", () => {
      selectResult(cam);
    });

    resultsEl.appendChild(item);
  });
}

async function selectResult(cam) {
  currentActiveId = cam.id;

  Array.from(document.getElementsByClassName("result-item")).forEach((el) => {
    el.classList.toggle("active", el.dataset.id === String(cam.id));
  });

  camInfoEl.textContent = `Loading ${cam.title || "camera"}...`;
  camImageEl.src = "";

  try {
    const res = await fetch(`${BASE_URL}/webcams/${cam.id}`, {
      headers: {
        Authorization: "Bearer " + API_KEY,
      },
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const data = await res.json();
    const imageUrl = data?.webcam?.image?.current?.url;

    if (!imageUrl) {
      camInfoEl.textContent = "No image available.";
      return;
    }

    camInfoEl.textContent = cam.title
      ? `${cam.title} (ID: ${cam.id})`
      : `Camera ID: ${cam.id}`;
    camImageEl.src = imageUrl;
  } catch (err) {
    console.error(err);
    camInfoEl.textContent = "Error loading camera.";
  }
}

// Events

searchBtn.addEventListener("click", () => {
  const q = searchInput.value.trim();
  if (!q) return;
  searchCams(q);
});

searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    const q = searchInput.value.trim();
    if (!q) return;
    searchCams(q);
  }
});

// Initial search example
searchInput.value = "levi";
searchCams("levi");