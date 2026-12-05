
export async function loadFeaturedRecipes() {
    const container = document.querySelector("#featured-recipes");

    if (!container) return;

    try {
        const response = await fetch(
            new URL("../data/recipes.json", import.meta.url)
        );

        if (!response.ok) {
            throw new Error("Failed to load recipes");
        }

        const recipes = await response.json();
        const featured = recipes.slice(0, 3);

        container.innerHTML = featured.map(recipe => `
            <article>
                <h3>${recipe.name}</h3>
                <p><strong>Category:</strong> ${recipe.category}</p>
                <p><strong>Time:</strong> ${recipe.time} minutes</p>
                <p><strong>Difficulty:</strong> ${recipe.difficulty}</p>
                <p>${recipe.description}</p>
            </article>
        `).join("");

    } catch (error) {
        console.error("Error loading recipes:", error);
        container.textContent = "Recipes are currently unavailable.";
    }
}