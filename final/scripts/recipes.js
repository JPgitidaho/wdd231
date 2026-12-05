
const API = "https://www.themealdb.com/api/json/v1/1/";
const CATEGORIES = ["Chicken", "Beef", "Pork", "Pasta", "Vegetarian", "Dessert"];

async function getMeals(endpoint) {
    const response = await fetch(`${API}${endpoint}`);

    if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
    }

    const data = await response.json();
    return data.meals || [];
}

function createCard(recipe) {
    const card = document.createElement("article");
    const link = document.createElement("a");
    const image = document.createElement("img");
    const title = document.createElement("h3");
    const category = document.createElement("p");
    const reference = document.createElement("p");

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
    reference.textContent = `Recipe ID: ${recipe.idMeal}`;

    link.append(image);
    card.append(link, title, category, reference);

    return card;
}

export async function loadFeaturedRecipes() {
    const container = document.querySelector("#featured-recipes");

    if (!container) return;

    try {
        const meals = await getMeals("search.php?s=chicken");

        if (!meals.length) {
            throw new Error("No recipes found");
        }

        container.replaceChildren(
            ...meals.slice(0, 3).map(createCard)
        );
    } catch (error) {
        console.error(error);
        container.textContent = "Recipes are currently unavailable.";
    }
}

export async function loadRecipesPage() {
    const grid = document.querySelector("#recipes-grid");

    if (!grid) return;

    const search = document.querySelector("#recipe-search");
    const filter = document.querySelector("#category-filter");
    const status = document.querySelector("#recipes-status");
    const dialog = document.querySelector("#recipe-dialog");
    const details = document.querySelector("#recipe-details");
    const dialogTitle = document.querySelector("#recipe-dialog-title");

    document.querySelector("#close-dialog").addEventListener("click", () => {
        dialog.close();
    });

    async function showRecipe(id) {
        try {
            const meals = await getMeals(
                `lookup.php?i=${encodeURIComponent(id)}`
            );

            if (!meals.length) {
                throw new Error("Recipe not found");
            }

            const recipe = meals[0];
            const image = document.createElement("img");
            const category = document.createElement("p");
            const ingredientsTitle = document.createElement("h3");
            const ingredients = document.createElement("ul");
            const instructionsTitle = document.createElement("h3");
            const instructions = document.createElement("p");

            dialogTitle.textContent = recipe.strMeal;
            image.src = recipe.strMealThumb;
            image.alt = recipe.strMeal;
            image.width = 400;
            image.height = 400;

            category.textContent =
                `${recipe.strCategory} · ${recipe.strArea || "Not specified"}`;

            ingredientsTitle.textContent = "Ingredients";
            instructionsTitle.textContent = "Instructions";
            instructions.textContent =
                recipe.strInstructions || "Instructions unavailable.";

            for (let i = 1; i <= 20; i++) {
                const ingredient = recipe[`strIngredient${i}`]?.trim();

                if (!ingredient) continue;

                const measure = recipe[`strMeasure${i}`]?.trim() || "";
                const item = document.createElement("li");

                item.textContent = `${measure} ${ingredient}`.trim();
                ingredients.append(item);
            }

            details.replaceChildren(
                image,
                category,
                ingredientsTitle,
                ingredients,
                instructionsTitle,
                instructions
            );

            dialog.showModal();
        } catch (error) {
            console.error(error);
            status.textContent = "Could not load recipe details.";
        }
    }

    const id = new URLSearchParams(window.location.search).get("id");

    if (id) {
        showRecipe(id);
    }

    try {
        const groups = await Promise.all(
            CATEGORIES.map(async (category) => {
                const meals = await getMeals(
                    `filter.php?c=${encodeURIComponent(category)}`
                );

                return {
                    category,
                    meals: meals.map((recipe) => ({
                        ...recipe,
                        strCategory: category
                    }))
                };
            })
        );

        if (groups.every((group) => group.meals.length === 0)) {
            throw new Error("No recipes available");
        }

        CATEGORIES.forEach((category) => {
            filter.add(new Option(category, category));
        });

        function renderRecipes() {
            const term = search.value.trim().toLowerCase();
            const selectedCategory = filter.value;

            const matchingGroups = groups.filter((group) =>
                selectedCategory === "all" ||
                group.category === selectedCategory
            );

            let recipes;

            if (!term && selectedCategory === "all") {
                recipes = matchingGroups.flatMap((group) =>
                    group.meals.slice(0, 3)
                );
            } else {
                recipes = matchingGroups.flatMap((group) =>
                    group.meals.filter((recipe) =>
                        recipe.strMeal.toLowerCase().includes(term)
                    )
                ).slice(0, 30);
            }

            grid.replaceChildren(...recipes.map(createCard));

            status.textContent = recipes.length
                ? `Showing ${recipes.length} recipes.`
                : "No recipes found.";
        }

        search.addEventListener("input", renderRecipes);
        filter.addEventListener("change", renderRecipes);

        renderRecipes();
    } catch (error) {
        console.error(error);
        status.textContent = "Recipes are currently unavailable.";
    }
}
