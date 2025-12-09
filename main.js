function saveSearchHistory(query) {
  if (!query) return;

  let history = JSON.parse(localStorage.getItem("searchHistory")) || [];
  history = [query, ...history.filter(item => item !== query)];
  history = history.slice(0, 5);

  localStorage.setItem("searchHistory", JSON.stringify(history));
  renderSearchHistory();
}

function renderSearchHistory() {
  const box = document.getElementById("searchHistory");
  const history = JSON.parse(localStorage.getItem("searchHistory")) || [];

  box.innerHTML = "";
  history.forEach(item => {
    const li = document.createElement("li");
    li.textContent = item;
    li.classList.add("history-item");
    li.addEventListener("click", () => {
      document.getElementById("searchInput").value = item;
      fetchNews(item);
    });
    box.appendChild(li);
  });
}

renderSearchHistory();

document.getElementById("clearHistoryBtn").addEventListener("click", () => {
  localStorage.removeItem("searchHistory");
  renderSearchHistory();
});

async function fetchNews(query) {
  const container = document.querySelector(".card-container");

  if (!query) {
    query = document.getElementById("searchInput").value.trim();
  }

  if (!query) return;

  saveSearchHistory(query);
  container.innerHTML = "<p style='font-size:20px;'>Notiek ielāde...</p>";

  try {
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=lv&format=json`;
    const geoResponse = await fetch(geoUrl);

    if (!geoResponse.ok) {
      throw new Error("Neizdevās atrast pilsētu");
    }

    const geoData = await geoResponse.json();

    if (!geoData.results || geoData.results.length === 0) {
      container.innerHTML = "<h3>Dati nav pieejami (pilsēta nav atrasta)</h3>";
      return;
    }

    const place = geoData.results[0];
    const lat = place.latitude;
    const lon = place.longitude;

    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&timezone=auto`;
    const weatherResponse = await fetch(weatherUrl);

    if (!weatherResponse.ok) {
      throw new Error("Neizdevās ielādēt laikapstākļus");
    }

    const weatherData = await weatherResponse.json();

    if (!weatherData.current_weather) {
      container.innerHTML = "<h3>Dati nav pieejami</h3>";
      return;
    }

    displayCards(place, weatherData.current_weather);

  } catch (err) {
    console.error(err);
    container.innerHTML = "<h3>Kļūda: Dati nav pieejami</h3>";
  }
}

function displayCards(place, weather) {
  const container = document.querySelector(".card-container");
  container.innerHTML = "";

  const div = document.createElement("div");
  div.classList.add("card", "fade-in");

  div.innerHTML = `
    <img src="https://www.shutterstock.com/image-vector/default-ui-image-placeholder-wireframes-600nw-1037719192.jpg" alt="Laikapstākļi">
    <div class="card-content">
      <h3>${place.name}, ${place.country || ""}</h3>
      <p>Pašreizējā temperatūra: ${weather.temperature}°C</p>
      <p>Vēja ātrums: ${weather.windspeed} km/h</p>
      <p>Laiks atjaunots: ${weather.time}</p>
      <button class="learnMoreBtn">Learn More</button>
    </div>
  `;

  container.appendChild(div);
}

const searchInput = document.getElementById("searchInput");

searchInput.addEventListener("keydown", e => {
  if (e.key === "Enter") {
    fetchNews(searchInput.value.trim());
  }
});

const form = document.getElementById("contactForm");
const formMessage = document.getElementById("formMessage");

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const message = document.getElementById("message").value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!name || !email || !message) {
    showError("Lūdzu, aizpildi visus laukus!");
  } else if (!emailPattern.test(email)) {
    showError("E-pasta formāts nav pareizs!");
  } else {
    showSuccess("Forma veiksmīgi iesniegta!");
    form.reset();
  }
});

function showError(msg) {
  formMessage.textContent = msg;
  formMessage.style.color = "red";
  formMessage.classList.add("shake");
  setTimeout(() => formMessage.classList.remove("shake"), 500);
}

function showSuccess(msg) {
  formMessage.textContent = msg;
  formMessage.style.color = "green";
}

document.querySelector(".hamburger").addEventListener("click", () => {
  document.querySelector(".nav-links").classList.toggle("active");
});

document.getElementById("darkModeBtn").addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
});

document.addEventListener("click", e => {
  if (e.target.classList.contains("learnMoreBtn")) {
    const card = e.target.closest(".card");
    const title = card.querySelector("h3").textContent;
    const text = card.querySelector("p").textContent;
    const img = card.querySelector("img").src;

    document.getElementById("modalTitle").textContent = title;
    document.getElementById("modalText").textContent = text;
    document.getElementById("modalImg").src = img;

    const link = card.querySelector("a")?.href || "#";
    document.getElementById("modalLink").href = link;

    document.getElementById("modal").style.display = "flex";
  }
});

document.getElementById("modalClose").onclick = () => {
  document.getElementById("modal").style.display = "none";
};
