
const API = "https://www.themealdb.com/api/json/v1/1/";
const CATEGORIES = ["Chicken", "Beef", "Pork", "Pasta", "Vegetarian", "Dessert"];
const FAVORITES_KEY = "gourmet-favorites";

async function getMeals(endpoint) {
    const response = await fetch(`${API}${endpoint}`);

    if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
    }

    const data = await response.json();
    return Array.isArray(data.meals) ? data.meals : [];
}

function getFavorites() {
    try {
        const saved = JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]");
        return Array.isArray(saved) ? saved : [];
    } catch (error) {
        console.error(error);
        return [];
    }
}

function updateFavoriteButton(button, isFavorite, name) {
    button.textContent = isFavorite ? "♥ Saved" : "♡ Save";
    button.setAttribute("aria-pressed", String(isFavorite));
    button.setAttribute(
        "aria-label",
        isFavorite
            ? `Remove ${name} from favorites`
            : `Save ${name} to favorites`
    );
}

function toggleFavorite(id, name) {
    const favorites = getFavorites();
    const isFavorite = favorites.includes(id);

    const updated = isFavorite
        ? favorites.filter((favorite) => favorite !== id)
        : [...favorites, id];

    try {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));

        document.querySelectorAll(".favorite-button").forEach((button) => {
            if (button.dataset.recipeId === id) {
                updateFavoriteButton(button, !isFavorite, name);
            }
        });
    } catch (error) {
        console.error("Could not save favorites:", error);
    }
}

function createCard(recipe) {
    const card = document.createElement("article");
    const link = document.createElement("a");
    const image = document.createElement("img");
    const title = document.createElement("h3");
    const category = document.createElement("p");
    const actions = document.createElement("div");
    const viewLink = document.createElement("a");
    const favoriteButton = document.createElement("button");

    const id = String(recipe.idMeal);
    const recipeUrl = `recipes.html?id=${id}`;

    link.href = recipeUrl;
    link.setAttribute("aria-label", `View ${recipe.strMeal} recipe`);

    image.src = recipe.strMealThumb;
    image.alt = recipe.strMeal;
    image.width = 300;
    image.height = 300;
    image.loading = "lazy";
    image.decoding = "async";

    title.textContent = recipe.strMeal;
    category.textContent = `Category: ${recipe.strCategory}`;

    actions.className = "recipe-actions";

    viewLink.href = recipeUrl;
    viewLink.className = "recipe-view-link";
    viewLink.textContent = "View Recipe";

    favoriteButton.type = "button";
    favoriteButton.className = "favorite-button";
    favoriteButton.dataset.recipeId = id;

    updateFavoriteButton(
        favoriteButton,
        getFavorites().includes(id),
        recipe.strMeal
    );

    favoriteButton.addEventListener("click", () => {
        toggleFavorite(id, recipe.strMeal);
    });

    link.append(image, title);
    actions.append(viewLink, favoriteButton);
    card.append(link, category, actions);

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

        container.replaceChildren(...meals.slice(0, 3).map(createCard));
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
    const closeButton = document.querySelector("#close-dialog");

    closeButton.addEventListener("click", () => dialog.close());

    dialog.addEventListener("close", () => {
        if (new URLSearchParams(window.location.search).has("id")) {
            window.history.replaceState(null, "", window.location.pathname);
        }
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
            const banner = document.createElement("div");
            const bannerText = document.createElement("div");
            const category = document.createElement("p");
            const introduction = document.createElement("p");
            const image = document.createElement("img");
            const columns = document.createElement("div");
            const ingredientsSection = document.createElement("section");
            const ingredientsTitle = document.createElement("h3");
            const ingredients = document.createElement("ul");
            const preparationSection = document.createElement("section");
            const title = document.createElement("h2");
            const preparationTitle = document.createElement("h3");

            banner.className = "recipe-banner";
            bannerText.className = "recipe-banner-text";
            columns.className = "recipe-detail-columns";
            ingredientsSection.className = "recipe-ingredients";
            ingredients.className = "recipe-ingredient-list";
            preparationSection.className = "recipe-preparation";

            category.textContent =
                `${recipe.strCategory} · ${recipe.strArea || "Not specified"}`;

            introduction.textContent =
                `Learn how to prepare ${recipe.strMeal} step by step.`;

            image.src = recipe.strMealThumb;
            image.alt = recipe.strMeal;
            image.width = 400;
            image.height = 400;
            image.decoding = "async";

            title.id = "recipe-dialog-title";
            title.textContent = recipe.strMeal;
            ingredientsTitle.textContent = "Ingredients";
            preparationTitle.textContent = "Preparation";

            for (let i = 1; i <= 20; i++) {
                const ingredient = recipe[`strIngredient${i}`]?.trim();

                if (!ingredient) continue;

                const measure = recipe[`strMeasure${i}`]?.trim() || "";
                const item = document.createElement("li");
                const name = document.createElement("span");
                const quantity = document.createElement("span");

                name.textContent = ingredient;
                quantity.textContent = measure;

                item.append(name, quantity);
                ingredients.append(item);
            }

            const instructions = (
                recipe.strInstructions || "Instructions unavailable."
            )
                .split(/\r?\n+/)
                .map((step) => step.trim())
                .filter(Boolean);

            preparationSection.append(title, preparationTitle);

            instructions.forEach((step) => {
                const paragraph = document.createElement("p");
                paragraph.textContent = step;
                preparationSection.append(paragraph);
            });

            bannerText.append(category, introduction);
            banner.append(bannerText, image);
            ingredientsSection.append(ingredientsTitle, ingredients);
            columns.append(ingredientsSection, preparationSection);

            details.replaceChildren(banner, columns);

            dialog.showModal();
            dialog.scrollTop = 0;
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
            CATEGORIES.map(async (categoryName) => {
                const meals = await getMeals(
                    `filter.php?c=${encodeURIComponent(categoryName)}`
                );

                return {
                    category: categoryName,
                    meals: meals.map((recipe) => ({
                        ...recipe,
                        strCategory: categoryName
                    }))
                };
            })
        );

        if (groups.every((group) => group.meals.length === 0)) {
            throw new Error("No recipes available");
        }

        CATEGORIES.forEach((categoryName) => {
            filter.add(new Option(categoryName, categoryName));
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
