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
    showError("E-pasta formats nav pareizs!");
  } else {
    showSuccess("Forma veiksmigi iesniegta!");
    form.reset();
  }
});

function showError(msg) {
  formMessage.textContent = msg;
  formMessage.style.color = "red";
  formMessage.style.opacity = "1";
  formMessage.classList.add("shake");
  setTimeout(() => formMessage.classList.remove("shake"), 500);
}

function showSuccess(msg) {
  formMessage.textContent = msg;
  formMessage.style.color = "green";
  formMessage.style.opacity = "1";
}

const searchInput = document.getElementById("searchInput");
const cards = document.querySelectorAll(".card");

searchInput.addEventListener("input", () => {
  const query = searchInput.value.toLowerCase();

  cards.forEach(card => {
    const title = card.querySelector("h3").textContent.toLowerCase();
    const text = card.querySelector("p").textContent.toLowerCase();

    if (title.includes(query) || text.includes(query)) {
      card.style.display = "flex";
    } else {
      card.style.display = "none";
    }
  });
});
