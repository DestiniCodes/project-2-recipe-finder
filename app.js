// ============================================================
// API CONFIG
// No API key needed — TheMealDB free tier is open access
// ============================================================
const API_BASE = 'https://www.themealdb.com/api/json/v1/1';

// ============================================================
// APP STATE
// ============================================================
let currentSearchType = 'name';
let currentTab = 'search';
let favorites = JSON.parse(localStorage.getItem('ftc-favorites')) || {};

// ============================================================
// API FUNCTIONS
// Each function fetches from a different TheMealDB endpoint
// ============================================================

// Search recipes by name (e.g. "chicken")
async function searchByName(query) {
  const res = await fetch(`${API_BASE}/search.php?s=${encodeURIComponent(query)}`);
  if (!res.ok) throw new Error(`Server error: ${res.status}`);
  const data = await res.json();
  return data.meals || [];
}

// Search recipes by main ingredient (e.g. "avocado")
async function searchByIngredient(ingredient) {
  const res = await fetch(`${API_BASE}/filter.php?i=${encodeURIComponent(ingredient)}`);
  if (!res.ok) throw new Error(`Server error: ${res.status}`);
  const data = await res.json();
  return data.meals || [];
}

// Search recipes by cuisine/area (e.g. "Mexican")
async function searchByArea(area) {
  const res = await fetch(`${API_BASE}/filter.php?a=${encodeURIComponent(area)}`);
  if (!res.ok) throw new Error(`Server error: ${res.status}`);
  const data = await res.json();
  return data.meals || [];
}

// Browse recipes by category (e.g. "Chicken")
async function getByCategory(category) {
  const res = await fetch(`${API_BASE}/filter.php?c=${encodeURIComponent(category)}`);
  if (!res.ok) throw new Error(`Server error: ${res.status}`);
  const data = await res.json();
  return data.meals || [];
}

// Get full recipe details by meal ID
async function getMealById(id) {
  const res = await fetch(`${API_BASE}/lookup.php?i=${id}`);
  if (!res.ok) throw new Error(`Server error: ${res.status}`);
  const data = await res.json();
  return data.meals ? data.meals[0] : null;
}

// ============================================================
// LOADING / ERROR / EMPTY STATE HELPERS
// These control what's visible in the search results area
// ============================================================
function showLoading() {
  document.getElementById('loading').style.display = 'flex';
  document.getElementById('recipe-grid').style.display = 'none';
  document.getElementById('empty-state').style.display = 'none';
  document.getElementById('error-msg').style.display = 'none';
  document.getElementById('results-header').style.display = 'none';
}

function hideLoading() {
  document.getElementById('loading').style.display = 'none';
  document.getElementById('recipe-grid').style.display = 'grid';
}

function showError(message) {
  document.getElementById('loading').style.display = 'none';
  document.getElementById('recipe-grid').style.display = 'none';
  document.getElementById('empty-state').style.display = 'none';
  const el = document.getElementById('error-msg');
  el.style.display = 'flex';
  el.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${message}`;
}

function showEmptyState() {
  document.getElementById('loading').style.display = 'none';
  document.getElementById('recipe-grid').style.display = 'none';
  document.getElementById('results-header').style.display = 'none';
  document.getElementById('empty-state').style.display = 'flex';
}

// ============================================================
// FAVORITES (localStorage)
// Favorites are saved as { id, name, thumb } objects
// ============================================================
function saveFavorites() {
  localStorage.setItem('ftc-favorites', JSON.stringify(favorites));
  updateFavCount();
}

function updateFavCount() {
  const count = Object.keys(favorites).length;
  const badge = document.getElementById('fav-count');
  badge.textContent = count;
  badge.style.display = count > 0 ? 'inline-flex' : 'none';
}

function isFavorite(id) {
  return !!favorites[id];
}

function toggleFavorite(id, name, thumb) {
  if (favorites[id]) {
    delete favorites[id];
  } else {
    favorites[id] = { id, name, thumb };
  }
  saveFavorites();

  // Update all heart buttons for this meal (could appear on card + in modal)
  document.querySelectorAll(`.fav-btn[data-id="${id}"]`).forEach(btn => {
    const saved = !!favorites[id];
    btn.classList.toggle('active', saved);
    if (btn.classList.contains('modal-fav')) {
      btn.innerHTML = `<i class="${saved ? 'fas' : 'far'} fa-heart"></i> ${saved ? 'Saved' : 'Save Recipe'}`;
    } else {
      btn.innerHTML = `<i class="${saved ? 'fas' : 'far'} fa-heart"></i>`;
    }
  });

  // If viewing favorites tab, refresh the list
  if (currentTab === 'favorites') renderFavorites();
}

// ============================================================
// CARD BUILDER
// Creates one recipe card element from a meal object
// ============================================================
function createCard(meal) {
  const saved = isFavorite(meal.idMeal);
  const card = document.createElement('div');
  card.className = 'recipe-card';
  card.innerHTML = `
    <div class="card-img-wrap">
      <img src="${meal.strMealThumb || ''}" alt="${meal.strMeal}" loading="lazy" />
      <button class="fav-btn ${saved ? 'active' : ''}"
        data-id="${meal.idMeal}"
        data-name="${meal.strMeal}"
        data-thumb="${meal.strMealThumb || ''}">
        <i class="${saved ? 'fas' : 'far'} fa-heart"></i>
      </button>
    </div>
    <div class="card-body">
      ${meal.strArea ? `<span class="card-tag">${meal.strArea}</span>` : ''}
      ${meal.strCategory ? `<span class="card-tag tag-lime">${meal.strCategory}</span>` : ''}
      <h3 class="card-title">${meal.strMeal}</h3>
      <button class="view-btn" data-id="${meal.idMeal}">
        View Recipe <i class="fas fa-arrow-right"></i>
      </button>
    </div>
  `;
  return card;
}

// ============================================================
// RENDER FUNCTIONS
// ============================================================
function renderCards(meals, gridId = 'recipe-grid') {
  const grid = document.getElementById(gridId);
  grid.innerHTML = '';
  if (!meals.length) {
    if (gridId === 'recipe-grid') showEmptyState();
    return;
  }
  meals.forEach(meal => grid.appendChild(createCard(meal)));
}

function renderFavorites() {
  const favList = Object.values(favorites);
  const grid = document.getElementById('favorites-grid');
  const noFav = document.getElementById('no-favorites');

  if (!favList.length) {
    grid.innerHTML = '';
    noFav.style.display = 'flex';
    return;
  }

  noFav.style.display = 'none';
  grid.innerHTML = '';

  // Favorites only store id/name/thumb — build minimal cards
  favList.forEach(({ id, name, thumb }) => {
    const card = document.createElement('div');
    card.className = 'recipe-card';
    card.innerHTML = `
      <div class="card-img-wrap">
        <img src="${thumb}" alt="${name}" loading="lazy" />
        <button class="fav-btn active" data-id="${id}" data-name="${name}" data-thumb="${thumb}">
          <i class="fas fa-heart"></i>
        </button>
      </div>
      <div class="card-body">
        <h3 class="card-title">${name}</h3>
        <button class="view-btn" data-id="${id}">
          View Recipe <i class="fas fa-arrow-right"></i>
        </button>
      </div>
    `;
    grid.appendChild(card);
  });
}

// ============================================================
// MODAL — opens with full recipe details
// ============================================================
async function openModal(id) {
  const overlay = document.getElementById('modal-overlay');
  const content = document.getElementById('modal-content');

  overlay.style.display = 'flex';
  document.body.style.overflow = 'hidden';
  content.innerHTML = `
    <div class="modal-loading">
      <div class="spinner"></div>
      <p>Loading recipe...</p>
    </div>
  `;

  try {
    const meal = await getMealById(id);
    if (!meal) throw new Error('Recipe not found.');

    // TheMealDB stores ingredients as strIngredient1–20 and measures as strMeasure1–20
    const ingredients = [];
    for (let i = 1; i <= 20; i++) {
      const ing = meal[`strIngredient${i}`];
      const measure = meal[`strMeasure${i}`];
      if (ing && ing.trim()) {
        ingredients.push(`${measure ? measure.trim() : ''} ${ing.trim()}`.trim());
      }
    }

    const saved = isFavorite(id);

    content.innerHTML = `
      <div class="modal-hero" style="background-image: url('${meal.strMealThumb}')">
        <div class="modal-hero-overlay">
          <div class="modal-meta">
            ${meal.strArea ? `<span class="card-tag">${meal.strArea}</span>` : ''}
            ${meal.strCategory ? `<span class="card-tag tag-lime">${meal.strCategory}</span>` : ''}
          </div>
          <h2 class="modal-title">${meal.strMeal}</h2>
          <button class="fav-btn modal-fav ${saved ? 'active' : ''}"
            data-id="${id}"
            data-name="${meal.strMeal}"
            data-thumb="${meal.strMealThumb}">
            <i class="${saved ? 'fas' : 'far'} fa-heart"></i>
            ${saved ? 'Saved' : 'Save Recipe'}
          </button>
        </div>
      </div>

      <div class="modal-body">
        <div class="modal-grid">
          <div class="modal-section">
            <h3><i class="fas fa-list"></i> Ingredients</h3>
            <ul class="ingredient-list">
              ${ingredients.map(i => `<li>${i}</li>`).join('')}
            </ul>
          </div>
          <div class="modal-section">
            <h3><i class="fas fa-leaf"></i> Nutritional Info</h3>
            <div class="nutrition-notice">
              <i class="fas fa-leaf"></i>
              <p>Nutritional data isn't provided by TheMealDB. For macros, check
                <a href="https://www.cronometer.com" target="_blank">Cronometer</a>
                or <a href="https://www.nutritionix.com" target="_blank">Nutritionix</a>.
              </p>
            </div>
          </div>
        </div>

        <div class="modal-section instructions-section">
          <h3><i class="fas fa-fire"></i> Instructions</h3>
          <div class="instructions">
            ${meal.strInstructions
              ? meal.strInstructions.replace(/\r\n|\n/g, '<br/>')
              : 'No instructions available for this recipe.'}
          </div>
        </div>

        ${meal.strYoutube ? `
          <a href="${meal.strYoutube}" target="_blank" class="youtube-btn">
            <i class="fab fa-youtube"></i> Watch Video Tutorial
          </a>
        ` : ''}
      </div>
    `;
  } catch (err) {
    content.innerHTML = `
      <div class="modal-loading">
        <i class="fas fa-exclamation-circle" style="font-size:2rem; color:#D4622A;"></i>
        <p>${err.message} Please try again.</p>
      </div>
    `;
  }
}

function closeModal() {
  document.getElementById('modal-overlay').style.display = 'none';
  document.body.style.overflow = '';
}

// ============================================================
// SEARCH HANDLER
// Runs when the user clicks Search or presses Enter
// ============================================================
async function handleSearch() {
  const query = document.getElementById('search-input').value.trim();
  if (!query) return;

  showLoading();

  try {
    let meals = [];

    if (currentSearchType === 'name') {
      meals = await searchByName(query);
    } else if (currentSearchType === 'ingredient') {
      meals = await searchByIngredient(query);
    } else if (currentSearchType === 'cuisine') {
      meals = await searchByArea(query);
    }

    hideLoading();

    const header = document.getElementById('results-header');
    const title = document.getElementById('results-title');
    const count = document.getElementById('results-count');
    header.style.display = 'flex';
    title.textContent = `Results for "${query}"`;
    count.textContent = `${meals.length} recipe${meals.length !== 1 ? 's' : ''} found`;

    if (!meals.length) {
      showError(`No recipes found for "<strong>${query}</strong>". Try a different search term.`);
      return;
    }

    renderCards(meals);
  } catch (err) {
    showError(`Something went wrong: ${err.message}. Check your connection and try again.`);
  }
}

// ============================================================
// EVENT LISTENERS
// ============================================================

// Search button click
document.getElementById('search-btn').addEventListener('click', handleSearch);

// Enter key in search input
document.getElementById('search-input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') handleSearch();
});

// Search type tabs (By Name / By Ingredient / By Cuisine)
document.querySelectorAll('.search-type').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.search-type').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentSearchType = btn.dataset.type;

    const placeholders = {
      name: 'e.g. chicken tikka...',
      ingredient: 'e.g. avocado...',
      cuisine: 'e.g. Mexican...'
    };
    document.getElementById('search-input').placeholder = placeholders[currentSearchType];
  });
});

// Category chip buttons
document.querySelectorAll('.chip').forEach(chip => {
  chip.addEventListener('click', async () => {
    const category = chip.dataset.category;
    showLoading();
    try {
      const meals = await getByCategory(category);
      hideLoading();
      document.getElementById('results-header').style.display = 'flex';
      document.getElementById('results-title').textContent = `${category} Recipes`;
      document.getElementById('results-count').textContent =
        `${meals.length} recipe${meals.length !== 1 ? 's' : ''} found`;
      renderCards(meals);
    } catch (err) {
      showError(`Could not load ${category} recipes. Check your connection and try again.`);
    }
  });
});

// Nav tabs (Discover / Favorites)
document.querySelectorAll('.nav-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    currentTab = tab.dataset.tab;

    if (currentTab === 'search') {
      document.getElementById('search-view').style.display = 'block';
      document.getElementById('favorites-view').style.display = 'none';
    } else {
      document.getElementById('search-view').style.display = 'none';
      document.getElementById('favorites-view').style.display = 'block';
      renderFavorites();
    }
  });
});

// Event delegation — handles View Recipe + heart buttons anywhere on the page
document.addEventListener('click', (e) => {
  const viewBtn = e.target.closest('.view-btn');
  if (viewBtn) {
    openModal(viewBtn.dataset.id);
    return;
  }

  const favBtn = e.target.closest('.fav-btn');
  if (favBtn) {
    toggleFavorite(favBtn.dataset.id, favBtn.dataset.name, favBtn.dataset.thumb);
    return;
  }

  // Click outside modal to close
  if (e.target === document.getElementById('modal-overlay')) {
    closeModal();
  }
});

// Modal close button
document.getElementById('modal-close').addEventListener('click', closeModal);

// Escape key closes modal
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

// ============================================================
// INIT — runs on page load
// ============================================================
updateFavCount();

// Load a mix of featured recipes on page load using Promise.all()
// Promise.all() fires ALL requests at the same time (parallel), instead
// of waiting for each one to finish before starting the next.
async function loadFeaturedRecipes() {
  showLoading();
  try {
    // Fire three category fetches simultaneously
    const [chicken, seafood, vegetarian] = await Promise.all([
      getByCategory('Chicken'),
      getByCategory('Seafood'),
      getByCategory('Vegetarian')
    ]);

    // Pick up to 4 random meals from each category
    function pickRandom(arr, count) {
      const shuffled = [...arr].sort(() => Math.random() - 0.5);
      return shuffled.slice(0, count);
    }

    const featured = [
      ...pickRandom(chicken, 4),
      ...pickRandom(seafood, 4),
      ...pickRandom(vegetarian, 4)
    ];

    hideLoading();

    // Show a "Featured" header above the grid
    const header = document.getElementById('results-header');
    const title = document.getElementById('results-title');
    const count = document.getElementById('results-count');
    header.style.display = 'flex';
    title.textContent = 'Featured Recipes';
    count.textContent = `${featured.length} recipes to explore`;

    renderCards(featured);
  } catch (err) {
    // Silently hide loading — user can still search manually
    document.getElementById('loading').style.display = 'none';
    document.getElementById('recipe-grid').style.display = 'grid';
  }
}

loadFeaturedRecipes();
