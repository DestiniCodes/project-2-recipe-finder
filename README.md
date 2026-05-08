# Feast — Recipe Finder

A responsive recipe discovery app built with vanilla JavaScript and the TheMealDB API. Search thousands of real recipes by name, ingredient, or cuisine, save your favorites, and browse curated categories — all without a framework or API key.

---

## Live Demo

> Open with VS Code Live Server (right-click `index.html` → Open with Live Server)

---

## Features

- **Search by name, ingredient, or cuisine** — three search modes with a tabbed toggle
- **Category chips** — quick-browse Chicken, Beef, Seafood, Lamb, Vegetarian, Vegan
- **Featured recipes on load** — page opens with 12 random recipes fetched using `Promise.all()`
- **Recipe modal** — full ingredients list, step-by-step instructions, and YouTube link when available
- **Save favorites** — heart any recipe; favorites persist across sessions via `localStorage`
- **Favorites tab** — dedicated view for saved recipes
- **Responsive design** — mobile-first layout built with custom CSS variables

---

## Tech Stack

| Layer | Technology |
|---|---|
| Markup | HTML5 (semantic elements) |
| Styling | CSS3 with custom properties (`:root` variables) |
| Logic | Vanilla JavaScript (ES6+) |
| Data | [TheMealDB API](https://www.themealdb.com/api.php) — free, no key needed |
| Storage | `localStorage` for favorites persistence |
| Icons | Font Awesome 6.5 |
| Fonts | Google Fonts — Fraunces + Inter |

---

## JavaScript Concepts Used

- **`async/await`** — all API calls are asynchronous; errors are caught with `try/catch`
- **`Promise.all()`** — featured recipes load three categories in parallel on page init
- **`fetch` API** — no third-party library; raw `fetch` handles all HTTP requests
- **Event delegation** — one `document.addEventListener('click', ...)` handles cards and buttons anywhere on the page, including dynamically created elements
- **`localStorage`** — `JSON.stringify` / `JSON.parse` for reading and writing favorites
- **Template literals** — dynamic HTML is built with backtick strings
- **Array destructuring** — `const [chicken, seafood, vegetarian] = await Promise.all([...])`

---

## Project Structure

```
project-2-recipe-finder/
├── index.html        # App shell — search, modal, favorites UI
├── style.css         # All styles using CSS custom properties
├── app.js            # All JavaScript — API, state, events, render
└── README.md         # This file
```

---

## API Reference

Base URL: `https://www.themealdb.com/api/json/v1/1`

| Endpoint | Used For |
|---|---|
| `/search.php?s={name}` | Search by recipe name |
| `/filter.php?i={ingredient}` | Search by main ingredient |
| `/filter.php?a={area}` | Filter by cuisine/area |
| `/filter.php?c={category}` | Browse by category |
| `/lookup.php?i={id}` | Get full recipe details by ID |

---

## How to Run

1. Clone or download this folder
2. Open in VS Code
3. Right-click `index.html` → **Open with Live Server**
4. Search for any recipe, ingredient, or cuisine

> **Note:** Opening `index.html` by double-clicking (file:// protocol) will block API calls due to browser CORS rules. Always use Live Server or a local server.

---

Built by **Destini Harkins** 
