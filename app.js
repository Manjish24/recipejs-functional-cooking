// Wrap the app in an IIFE to encapsulate state and provide a small public API
(function () {
	console.log('RecipeApp initializing...');

	// Recipe data with ingredients and steps (including nested substeps for some)
	const recipes = [
		{
			id: 1,
			title: "Classic Spaghetti Carbonara",
			time: 25,
			difficulty: "easy",
			description: "A creamy Italian pasta dish made with eggs, cheese, pancetta, and black pepper.",
			category: "pasta",
			ingredients: ["Spaghetti", "Eggs", "Pancetta", "Parmesan cheese", "Black pepper"],
			steps: [
				"Boil water and cook spaghetti until al dente",
				"Fry pancetta until crisp",
				{
					text: "Prepare sauce",
					substeps: [
						"Whisk eggs and grated Parmesan together",
						"Temper eggs with a bit of hot pasta water"
					]
				},
				"Combine pasta with pancetta and sauce off the heat",
				"Serve immediately with extra cheese"
			]
		},
		{
			id: 2,
			title: "Chicken Tikka Masala",
			time: 45,
			difficulty: "medium",
			description: "Tender chicken pieces in a creamy, spiced tomato sauce.",
			category: "curry",
			ingredients: ["Chicken", "Yogurt", "Tomato puree", "Garam masala", "Garlic", "Ginger"],
			steps: [
				"Marinate chicken in yogurt and spices",
				"Grill or sear the chicken",
				{
					text: "Make masala sauce",
					substeps: [
						"Saute onions until soft",
						"Add garlic, ginger and spices",
						"Add tomato puree and simmer"
					]
				},
				"Combine chicken with sauce and simmer until cooked"
			]
		},
		{
			id: 3,
			title: "Homemade Croissants",
			time: 180,
			difficulty: "hard",
			description: "Buttery, flaky French pastries that require patience but deliver amazing results.",
			category: "baking",
			ingredients: ["Flour", "Butter", "Yeast", "Milk", "Sugar", "Salt"],
			steps: [
				"Make the dough and let it rise",
				{
					text: "Laminate with butter",
					substeps: [
						"Roll out dough",
						"Add butter block",
						{
							text: "Perform folds",
							substeps: ["Fold 1", "Fold 2", "Fold 3"]
						},
						"Chill between folds"
					]
				},
				"Shape croissants and proof",
				"Bake until golden"
			]
		},
		{
			id: 4,
			title: "Greek Salad",
			time: 15,
			difficulty: "easy",
			description: "Fresh vegetables, feta cheese, and olives tossed in olive oil and herbs.",
			category: "salad",
			ingredients: ["Cucumber", "Tomatoes", "Feta", "Olives", "Olive oil", "Oregano"],
			steps: [
				"Chop vegetables",
				"Crumble feta",
				"Toss with olive oil and oregano",
				"Serve chilled"
			]
		},
		{
			id: 5,
			title: "Beef Wellington",
			time: 120,
			difficulty: "hard",
			description: "Tender beef fillet coated with mushroom duxelles and wrapped in puff pastry.",
			category: "meat",
			ingredients: ["Beef fillet", "Puff pastry", "Mushrooms", "Prosciutto", "Mustard"],
			steps: [
				"Sear the beef and cool",
				"Make mushroom duxelles",
				"Wrap with prosciutto and pastry",
				"Chill then bake to desired doneness"
			]
		},
		{
			id: 6,
			title: "Vegetable Stir Fry",
			time: 20,
			difficulty: "easy",
			description: "Colorful mixed vegetables cooked quickly in a savory sauce.",
			category: "vegetarian",
			ingredients: ["Broccoli", "Carrot", "Bell pepper", "Soy sauce", "Garlic", "Sesame oil"],
			steps: [
				"Prep and slice vegetables",
				"Heat wok on high",
				"Stir fry vegetables with sauce until crisp-tender",
				"Serve with rice or noodles"
			]
		},
		{
			id: 7,
			title: "Pad Thai",
			time: 30,
			difficulty: "medium",
			description: "Thai stir-fried rice noodles with shrimp, peanuts, and tangy tamarind sauce.",
			category: "noodles",
			ingredients: ["Rice noodles", "Shrimp", "Tofu", "Peanuts", "Tamarind paste", "Bean sprouts"],
			steps: [
				"Soak rice noodles",
				"Prepare sauce and proteins",
				"Stir-fry noodles with sauce and add peanuts and sprouts",
				"Serve with lime"
			]
		},
		{
			id: 8,
			title: "Margherita Pizza",
			time: 60,
			difficulty: "medium",
			description: "Classic Italian pizza with fresh mozzarella, tomatoes, and basil.",
			category: "pizza",
			ingredients: ["Pizza dough", "Tomato sauce", "Mozzarella", "Basil", "Olive oil"],
			steps: [
				"Stretch dough",
				"Add sauce and toppings",
				"Bake in a hot oven until crust is charred and cheese melted"
			]
		}
	];

	// DOM refs and state
	const recipeContainer = document.querySelector('#recipe-container');
	const searchInput = document.querySelector('#search-input');
	const clearSearchBtn = document.querySelector('#clear-search');
	const counterEl = document.querySelector('#recipe-counter');
	let currentFilter = 'all';
	let currentSort = 'none';
	const filterButtons = document.querySelectorAll('[data-filter]');
	const sortButtons = document.querySelectorAll('[data-sort]');
	let searchQuery = '';
	let debounceTimer = null;

	// Track expanded state so visibility persists across re-renders
	const expandedState = {}; // { [id]: { steps: bool, ingredients: bool } }

	// Favorites (persistent via localStorage)
	const loadFavorites = () => {
		try {
			const raw = localStorage.getItem('recipeFavorites');
			return raw ? JSON.parse(raw) : [];
		} catch (e) {
			return [];
		}
	};
	const saveFavorites = (arr) => {
		try { localStorage.setItem('recipeFavorites', JSON.stringify(arr)); } catch (e) { /* ignore */ }
	};
	const favoritesSet = new Set(loadFavorites());

	// --- Pure Filter / Sort functions (same as Part 2) ---
	const filterByDifficulty = (recipesArr, level) => recipesArr.filter(r => r.difficulty === level);
	const filterByTime = (recipesArr, maxMinutes) => recipesArr.filter(r => r.time <= maxMinutes);
	const applyFilter = (recipesArr, filterType) => {
		switch (filterType) {
			case 'easy': return filterByDifficulty(recipesArr, 'easy');
			case 'medium': return filterByDifficulty(recipesArr, 'medium');
			case 'hard': return filterByDifficulty(recipesArr, 'hard');
			case 'quick': return filterByTime(recipesArr, 30);
			case 'favorites': return recipesArr.filter(r => favoritesSet.has(r.id));
			case 'all':
			default: return recipesArr.slice();
		}
	};
	const sortByName = (recipesArr) => [...recipesArr].sort((a, b) => a.title.localeCompare(b.title));
	const sortByTime = (recipesArr) => [...recipesArr].sort((a, b) => a.time - b.time);
	const applySort = (recipesArr, sortType) => {
		switch (sortType) {
			case 'name': return sortByName(recipesArr);
			case 'time': return sortByTime(recipesArr);
			case 'none':
			default: return recipesArr.slice();
		}
	};

	// Recursive renderer for steps (handles strings and nested objects)
	const renderSteps = (steps, level = 0) => {
		if (!Array.isArray(steps)) return '';
		return steps.map(step => {
			if (typeof step === 'string') {
				return `<li>${step}</li>`;
			}
			// object with text and substeps
			const sub = step.substeps ? `<ol class="steps-list nested-level-${level+1}">${renderSteps(step.substeps, level+1)}</ol>` : '';
			return `<li>${step.text}${sub}</li>`;
		}).join('');
	};

	const createStepsHTML = (recipe) => {
		if (!recipe.steps || recipe.steps.length === 0) return '<p>No steps available.</p>';
		return `<ol class="steps-list">${renderSteps(recipe.steps)}</ol>`;
	};

	const createIngredientsHTML = (recipe) => {
		if (!recipe.ingredients || recipe.ingredients.length === 0) return '<p>No ingredients listed.</p>';
		return `<ul class="ingredients-list">${recipe.ingredients.map(i => `<li>${i}</li>`).join('')}</ul>`;
	};

	// Create recipe card HTML including toggle buttons and containers
	const createRecipeCard = (recipe) => {
		const state = expandedState[recipe.id] || { steps: false, ingredients: false };
		const stepsVisible = state.steps ? 'visible' : '';
		const ingrVisible = state.ingredients ? 'visible' : '';
		const stepsBtnText = state.steps ? 'Hide Steps' : 'Show Steps';
		const ingrBtnText = state.ingredients ? 'Hide Ingredients' : 'Show Ingredients';
		const isFav = favoritesSet.has(recipe.id);
		const favClass = isFav ? 'favorited' : '';
		const favSymbol = isFav ? '♥' : '♡';

		return `
			<div class="recipe-card" data-id="${recipe.id}">
				<h3>${recipe.title}</h3>
				<div class="recipe-meta">
					<span>⏱️ ${recipe.time} min</span>
					<span class="difficulty ${recipe.difficulty}">${recipe.difficulty}</span>
				</div>
				<p>${recipe.description}</p>
				<div class="card-controls">
					<button class="favorite-btn ${favClass}" data-recipe-id="${recipe.id}" aria-pressed="${isFav}">${favSymbol}</button>
					<button class="toggle-btn" data-toggle="steps" data-id="${recipe.id}">${stepsBtnText}</button>
					<button class="toggle-btn" data-toggle="ingredients" data-id="${recipe.id}">${ingrBtnText}</button>
				</div>
				<div class="steps-container ${stepsVisible}" data-id="${recipe.id}">${createStepsHTML(recipe)}</div>
				<div class="ingredients-container ${ingrVisible}" data-id="${recipe.id}">${createIngredientsHTML(recipe)}</div>
			</div>
		`;
	};

	// Render recipes to DOM
	const renderRecipes = (recipesToRender) => {
		const allCardsHTML = recipesToRender.map(createRecipeCard).join('');
		recipeContainer.innerHTML = allCardsHTML;
		console.log('Rendering complete! Total recipes:', recipesToRender.length);
	};

	// Update active classes for filter/sort buttons
	const updateActiveButtons = () => {
		filterButtons.forEach(btn => btn.classList.toggle('active', btn.dataset.filter === currentFilter));
		sortButtons.forEach(btn => btn.classList.toggle('active', btn.dataset.sort === currentSort));
	};

	// Search helper
	const applySearch = (recipesArr, query) => {
		if (!query) return recipesArr.slice();
		const q = query.toLowerCase();
		return recipesArr.filter(r => {
			const titleMatch = r.title.toLowerCase().includes(q);
			const descMatch = (r.description || '').toLowerCase().includes(q);
			const ingrMatch = Array.isArray(r.ingredients) && r.ingredients.some(i => i.toLowerCase().includes(q));
			return titleMatch || descMatch || ingrMatch;
		});
	};

	// Update counter
	const updateCounter = (visible, total) => {
		if (counterEl) counterEl.textContent = `Showing ${visible} of ${total} recipes`;
	};

	// Apply search -> filter -> sort -> render
	const updateDisplay = () => {
		let result = recipes.slice();
		result = applySearch(result, searchQuery);
		result = applyFilter(result, currentFilter);
		result = applySort(result, currentSort);
		renderRecipes(result);
		updateCounter(result.length, recipes.length);
		console.log(`Displaying ${result.length} recipes (Filter: ${currentFilter}, Sort: ${currentSort}, Search: "${searchQuery}")`);
		updateActiveButtons();
	};

	// Event handlers
	const handleFilterClick = (event) => {
		const btn = event.target.closest('[data-filter]');
		if (!btn) return;
		currentFilter = btn.dataset.filter;
		updateDisplay();
	};

	const handleSortClick = (event) => {
		const btn = event.target.closest('[data-sort]');
		if (!btn) return;
		currentSort = btn.dataset.sort;
		updateDisplay();
	};

	// Toggle handler via event delegation for recipe toggles and favorite toggles
	const handleToggleClick = (event) => {
		// Favorite button (data-recipe-id)
		const favBtn = event.target.closest('[data-recipe-id]');
		if (favBtn) {
			const id = Number(favBtn.dataset.recipeId);
			toggleFavorite(id);
			return;
		}

		const btn = event.target.closest('[data-toggle]');
		if (!btn) return;
		const toggleType = btn.dataset.toggle; // 'steps' or 'ingredients'
		const id = Number(btn.dataset.id);
		expandedState[id] = expandedState[id] || { steps: false, ingredients: false };
		expandedState[id][toggleType] = !expandedState[id][toggleType];
		// Re-render so that visibility and button text update and persist
		updateDisplay();
	};

	// Favorites management
	const toggleFavorite = (id) => {
		if (favoritesSet.has(id)) {
			favoritesSet.delete(id);
		} else {
			favoritesSet.add(id);
		}
		saveFavorites(Array.from(favoritesSet));
		updateDisplay();
	};

	const setupEventListeners = () => {
		filterButtons.forEach(btn => btn.addEventListener('click', handleFilterClick));
		sortButtons.forEach(btn => btn.addEventListener('click', handleSortClick));
		recipeContainer.addEventListener('click', handleToggleClick);

		if (searchInput) {
			searchInput.addEventListener('input', (e) => {
				const value = e.target.value || '';
				clearTimeout(debounceTimer);
				debounceTimer = setTimeout(() => {
					searchQuery = value.trim();
					updateDisplay();
					if (clearSearchBtn) clearSearchBtn.hidden = !searchQuery;
				}, 300);
			});
		}
		if (clearSearchBtn) {
			clearSearchBtn.addEventListener('click', () => {
				if (searchInput) searchInput.value = '';
				searchQuery = '';
				clearSearchBtn.hidden = true;
				updateDisplay();
			});
		}

		console.log('Event listeners attached!');
	};

	// Public init
	const init = () => {
		updateDisplay();
		setupEventListeners();
		console.log('RecipeApp ready!');
	};

	// Expose a small public API for debugging/testing
	window.RecipeApp = {
		init,
		updateDisplay
	};

	// Auto-init
	init();
})();
