
import { loadFeaturedRecipes, loadRecipesPage } from "./recipes.js";

const menuButton = document.querySelector("#menu-button");
const navigation = document.querySelector("#site-navigation");

menuButton.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("open");

    menuButton.setAttribute("aria-expanded", isOpen);
    menuButton.setAttribute(
        "aria-label",
        isOpen ? "Close navigation" : "Open navigation"
    );

    menuButton.textContent = isOpen ? "✕" : "☰";
});

document.querySelector("#currentyear").textContent =
    new Date().getFullYear();

const lastModified = new Date(document.lastModified);

document.querySelector("#lastModified").textContent =
    `Last modified: ${lastModified.toLocaleDateString("en-US")}`;

async function loadCookingTips() {
    const container = document.querySelector(".tips-list");

    if (!container) return;

    try {
        const response = await fetch("data/tips.json");

        if (!response.ok) {
            throw new Error("Could not load cooking tips");
        }

        const data = await response.json();
        const tips = [...data.tips];

        if (tips.length < 3) {
            throw new Error("Not enough cooking tips");
        }

        const selected = [];

        for (let i = 0; i < 3; i++) {
            const randomIndex = Math.floor(Math.random() * tips.length);
            selected.push(tips.splice(randomIndex, 1)[0]);
        }

        const cards = selected.map((tip, index) => {
            const item = document.createElement("li");
            const number = document.createElement("span");
            const content = document.createElement("div");
            const title = document.createElement("h3");
            const description = document.createElement("p");

            number.className = "tip-number";
            number.textContent = String(index + 1).padStart(2, "0");

            title.textContent = tip.title;
            description.textContent = tip.description;

            content.append(title, description);
            item.append(number, content);

            return item;
        });

        container.replaceChildren(...cards);

    } catch (error) {
        console.error("Could not load cooking tips:", error);
    }
}

loadFeaturedRecipes();
loadRecipesPage();
loadCookingTips();
