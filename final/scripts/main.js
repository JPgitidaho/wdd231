import { loadFeaturedRecipes } from "./recipes.js";


loadFeaturedRecipes();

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
