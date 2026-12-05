
export async function loadFeaturedRecipes() {
    const container = document.querySelector("#featured-recipes");

    if (!container) return;

    try {
        const response = await fetch(
            "https://www.themealdb.com/api/json/v1/1/search.php?s=chicken"
        );

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        const data = await response.json();

        if (!Array.isArray(data.meals) || data.meals.length === 0) {
            throw new Error("No recipes found");
        }

        container.replaceChildren();

        data.meals.slice(0, 3).forEach((recipe) => {
            const card = document.createElement("article");
            const link = document.createElement("a");
            const image = document.createElement("img");
            const title = document.createElement("h3");
            const category = document.createElement("p");
            const cuisine = document.createElement("p");

            link.href = `recipes.html?id=${recipe.idMeal}`;
            link.setAttribute("aria-label", `View ${recipe.strMeal} recipe`);

            image.src = recipe.strMealThumb;
            image.alt = recipe.strMeal;
            image.width = 300;
            image.height = 300;
            image.loading = "lazy";
            image.decoding = "async";

            title.textContent = recipe.strMeal;
            category.textContent = `Category: ${recipe.strCategory}`;
            cuisine.textContent = `Cuisine: ${recipe.strArea || "Not specified"}`;

            link.append(image);
            card.append(link, title, category, cuisine);
            container.append(card);
        });

    } catch (error) {
        console.error("Error loading recipes:", error);
        container.textContent = "Recipes are currently unavailable.";
    }
}
