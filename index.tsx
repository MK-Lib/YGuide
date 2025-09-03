/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { GoogleGenAI } from '@google/genai';

// --- CONFIG & CONSTANTS ---
const GUIDE_LIBRARY_KEY = 'food-guide-library';
const TOP_GUIDES = [
  { title: "Classic Paris Bistros", city: "Paris", dish: "Bistro" },
  { title: "Tokyo's Best Ramen", city: "Tokyo", dish: "Ramen" },
  { title: "New York Pizza Tour", city: "New York City", dish: "Pizza" },
  { title: "London's Historic Pubs", city: "London", dish: "Pub food" },
];

// --- DOM ELEMENTS ---
const siteTitle = document.getElementById('site-title') as HTMLHeadingElement;
const form = document.getElementById('city-form') as HTMLFormElement;
const cityInput = document.getElementById('city-input') as HTMLInputElement;
const dishInput = document.getElementById('dish-input') as HTMLInputElement;
const useLocationButton = document.getElementById('use-location-button') as HTMLButtonElement;
const analyzeButton = document.getElementById('analyze-button') as HTMLButtonElement;
const loader = document.getElementById('loader') as HTMLDivElement;
const loaderText = loader.querySelector('p') as HTMLParagraphElement;
const resultsHeader = document.getElementById('results-header') as HTMLDivElement;
const resultsCityName = document.getElementById('results-city-name') as HTMLHeadingElement;
const refreshGuideButton = document.getElementById('refresh-guide-button') as HTMLButtonElement;
const resultsContainer = document.getElementById('results-container') as HTMLDivElement;
const findMoreContainer = document.getElementById('find-more-container') as HTMLDivElement;
const findMoreButton = document.getElementById('find-more-button') as HTMLButtonElement;

// Filter Elements
const vibeFilterGroup = document.getElementById('vibe-filter-group') as HTMLFieldSetElement;
const vibeCheckboxes = vibeFilterGroup.querySelectorAll<HTMLInputElement>('input[name="vibe"]');

// View & Navigation Elements
const navHomeButton = document.getElementById('nav-home') as HTMLButtonElement;
const navSearchButton = document.getElementById('nav-search') as HTMLButtonElement;
const navLibraryButton = document.getElementById('nav-library') as HTMLButtonElement;
const navFaqButton = document.getElementById('nav-faq') as HTMLButtonElement;
const navRegisterButton = document.getElementById('nav-register') as HTMLButtonElement;
const navButtons = [navHomeButton, navSearchButton, navLibraryButton, navFaqButton, navRegisterButton];

const homeView = document.getElementById('home-view') as HTMLElement;
const searchView = document.getElementById('search-view') as HTMLElement;
const libraryView = document.getElementById('library-view') as HTMLElement;
const faqView = document.getElementById('faq-view') as HTMLElement;
const registerView = document.getElementById('register-view') as HTMLElement;
const views: Record<string, HTMLElement> = { home: homeView, search: searchView, library: libraryView, faq: faqView, register: registerView };

const libraryGridContainer = document.getElementById('library-grid-container') as HTMLElement;
const topGuidesContainer = document.getElementById('top-guides-container') as HTMLElement;


// --- APP STATE ---
let currentCity = '';
let currentFilters: AppliedFilters | null = null;
let displayedRestaurants: Restaurant[] = [];
type View = 'home' | 'search' | 'library' | 'faq' | 'register';
let currentView: View = 'home';
let loaderInterval: number | null = null;

// --- GEMINI API SETUP ---
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const baseSystemInstruction = `You are an AI assistant creating a JSON food guide for a city.
Goal: Return a JSON array of 15 places in the specified city, split into three categories.
Categories & Rules:
1. "Local Favorites" (6 places): Authentic spots popular with locals.
2. "Fine Dining" (3 places): High-end, acclaimed restaurants.
3. "Our Selection" (6 places): Best Burger, Best Pizza, Food Market, Best Sushi, Asian Fusion, Coffee Shop.

For each place, provide: name, cuisine, description, price_range, atmosphere, recommended_dishes (as a string array), special_experience.
The "category" field MUST be one of the three category names.
Your response MUST be ONLY the raw JSON array. Do not add any other text or markdown formatting.`;

const topTenSystemInstruction = `You are an AI assistant creating a "Top 10" list for a specific food or cuisine in a city.
Goal: Return a JSON array of the 10 best places for the requested item.
For each place, provide: name, cuisine, description, price_range, atmosphere, recommended_dishes (as a string array), special_experience.
Every object in the array MUST have a "category" field with the exact value "Top 10".
Your response MUST be ONLY the raw JSON array. Do not add any other text or markdown formatting.`;

const findMoreSystemInstruction = `You are an AI assistant finding 5 more restaurants in a city.
Goal: Return a JSON array of 5 new places, excluding a provided list of names.
For each place, provide: category (e.g., "Hidden Gem"), name, cuisine, description, price_range, atmosphere, recommended_dishes (as a string array), special_experience.
Your response MUST be ONLY the raw JSON array. Do not add any other text or markdown formatting.`;


interface Restaurant {
  name: string;
  category: string;
  cuisine: string;
  description: string;
  price_range: string;
  atmosphere: string;
  recommended_dishes: string[] | string; // Allow string for resilience
  special_experience: string;
}

interface AppliedFilters {
  dish: string;
  audience: string;
  price: string;
  vibes: string[];
}

interface GuideData {
    title: string;
    city: string;
    restaurants: Restaurant[];
    filters: AppliedFilters;
}

type GuideLibrary = Record<string, GuideData>;

// --- LIBRARY, FILTER, & CACHING FUNCTIONS ---

/**
 * Generates a unique, consistent cache key from a city and filters.
 * @param city The city name.
 * @param filters The applied filters.
 * @returns A unique string key.
 */
function generateCacheKey(city: string, filters: AppliedFilters): string {
    const cityKey = city.trim().toLowerCase();
    const dishKey = filters.dish.trim().toLowerCase() || 'none';
    const audienceKey = filters.audience || 'any';
    const priceKey = filters.price || 'any';
    const vibeKey = filters.vibes.sort().join(',');
    return `${cityKey}|d:${dishKey}|a:${audienceKey}|p:${priceKey}|v:${vibeKey}`;
}

/**
 * Retrieves the entire guide library from local storage.
 * @returns The guide library object.
 */
function getGuideLibrary(): GuideLibrary {
  const library = localStorage.getItem(GUIDE_LIBRARY_KEY);
  try {
    return library ? JSON.parse(library) : {};
  } catch {
    return {};
  }
}

/**
 * Saves a guide to the library in local storage.
 * @param key The unique cache key.
 * @param data The guide data to save.
 */
function saveGuideToLibrary(key: string, data: GuideData) {
  const library = getGuideLibrary();
  library[key] = data;
  localStorage.setItem(GUIDE_LIBRARY_KEY, JSON.stringify(library));
  renderLibraryPage(); // Refresh the library view whenever it's updated
}

/**
 * Gets the currently selected filters from the form.
 * @returns An object with the applied filters.
 */
function getAppliedFilters(): AppliedFilters {
    const dish = dishInput.value.trim();
    const audience = (form.querySelector('input[name="audience"]:checked') as HTMLInputElement)?.value || 'any';
    const price = (form.querySelector('input[name="price"]:checked') as HTMLInputElement)?.value || 'any';
    const vibes = Array.from(vibeCheckboxes)
        .filter(cb => cb.checked && cb.value !== 'any')
        .map(cb => cb.value);
    return { dish, audience, price, vibes };
}

/**
 * Resets all filter controls to their default state.
 */
function resetFilters() {
    dishInput.value = '';
    (document.querySelector('input[name="audience"][value="any"]') as HTMLInputElement).checked = true;
    (document.querySelector('input[name="price"][value="any"]') as HTMLInputElement).checked = true;
    vibeCheckboxes.forEach(cb => {
      cb.checked = cb.value === 'any';
    });
}

/**
 * Builds the final system instruction string based on applied filters.
 * @param baseInstruction The base prompt template.
 * @param filters The applied filter object.
 * @returns A string with the complete system instruction.
 */
function buildSystemInstruction(baseInstruction: string, filters: AppliedFilters): string {
    // Dish search is a separate mode and doesn't use this function.
    if (!filters || (filters.audience === 'any' && filters.price === 'any' && filters.vibes.length === 0)) {
        return baseInstruction;
    }

    let filterInstruction = "\n\nAdditional Rules: Customize your search based on these user preferences. Adhere strictly to the filters.\n";

    if (filters.audience && filters.audience !== 'any') {
        filterInstruction += `*   Audience: Prioritize restaurants for '${filters.audience}' cuisine.\n`;
    }
    if (filters.price && filters.price !== 'any') {
        filterInstruction += `*   Price: ONLY include restaurants with a price of: "${filters.price}".\n`;
    }
    if (filters.vibes.length > 0) {
        filterInstruction += `*   Vibe: Prioritize restaurants with this vibe: ${JSON.stringify(filters.vibes)}.\n`;
    }

    return baseInstruction + filterInstruction;
}


// --- UI, VIEW, & RENDERING FUNCTIONS ---

/**
 * Switches the main view of the application.
 * @param view The view to switch to.
 */
function setView(view: View) {
    currentView = view;
    
    // Hide all views
    Object.values(views).forEach(v => v.classList.add('hidden'));
    
    // Deactivate all nav buttons
    navButtons.forEach(b => b.classList.remove('active'));

    // Show the selected view
    if (views[view]) {
        views[view].classList.remove('hidden');
    }

    // Activate the corresponding nav button
    const activeButton = document.getElementById(`nav-${view}`);
    if (activeButton) {
        activeButton.classList.add('active');
    }
    
    window.scrollTo(0, 0);
}

/**
 * Renders the top guide cards on the home page.
 */
function renderHomePage() {
    topGuidesContainer.innerHTML = '';
    TOP_GUIDES.forEach(guide => {
        const card = document.createElement('article');
        card.className = 'top-guide-card';
        card.textContent = guide.title;
        card.dataset.city = guide.city;
        card.dataset.dish = guide.dish;
        card.addEventListener('click', () => {
            cityInput.value = guide.city;
            dishInput.value = guide.dish;
            const filters = getAppliedFilters();
            analyzeCity(guide.city, filters, false);
        });
        topGuidesContainer.appendChild(card);
    });
}

/**
 * Renders the Guide Library page with cards for each saved guide.
 */
function renderLibraryPage() {
  if (!libraryGridContainer) return;
  libraryGridContainer.innerHTML = '';

  const library = getGuideLibrary();
  const guides = Object.entries(library);

  if (guides.length === 0) {
    const emptyMessage = document.createElement('p');
    emptyMessage.className = 'empty-library-message';
    emptyMessage.textContent = 'No guides saved yet. Search for a city to create one!';
    libraryGridContainer.appendChild(emptyMessage);
    return;
  }
  
  // Sort guides by city name, then by title for consistent order
  guides.sort(([, a], [, b]) => {
      if (a.city.toLowerCase() < b.city.toLowerCase()) return -1;
      if (a.city.toLowerCase() > b.city.toLowerCase()) return 1;
      return a.title.localeCompare(b.title);
  });

  guides.forEach(([key, guideData]) => {
      const card = document.createElement('article');
      card.className = 'guide-card';
      
      const isDishSearch = guideData.filters.dish && guideData.filters.dish.length > 0;
      
      const filterParts: string[] = [];
      if (!isDishSearch) {
        if (guideData.filters.audience !== 'any') filterParts.push(`Audience: ${guideData.filters.audience}`);
        if (guideData.filters.price !== 'any') filterParts.push(`Price: ${guideData.filters.price}`);
        if (guideData.filters.vibes.length > 0) filterParts.push(`Vibe: ${guideData.filters.vibes.join(', ')}`);
      }

      const filtersHtml = filterParts.length > 0 ? `<p class="guide-card-filters">${filterParts.join(' | ')}</p>` : '';

      card.innerHTML = `
          <div class="guide-card-content">
              <h3 class="guide-card-title">${guideData.title}</h3>
              ${filtersHtml}
          </div>
          <div class="guide-card-footer">
              <button class="guide-card-button" data-key="${key}">View Guide</button>
          </div>
      `;

      card.querySelector('button')?.addEventListener('click', () => {
          console.log(`Loading guide from library with key: ${key}`);
          const loadedGuide = getGuideLibrary()[key];
          if (loadedGuide) {
            currentCity = loadedGuide.city;
            displayedRestaurants = loadedGuide.restaurants;
            currentFilters = loadedGuide.filters;
            
            renderResults(displayedRestaurants, currentCity, currentFilters);
            resultsCityName.textContent = loadedGuide.title;
            resultsHeader.classList.remove('hidden');

            const isDishSearch = currentFilters.dish && currentFilters.dish.length > 0;
            if (isDishSearch) {
                findMoreContainer.classList.add('hidden');
            } else {
                findMoreContainer.classList.remove('hidden');
            }
            
            setView('search');
          }
      });

      libraryGridContainer.appendChild(card);
  });
}

/**
 * Displays an error message in the results container.
 * @param message The error message to display.
 */
function displayError(message: string) {
  resultsHeader.classList.add('hidden');
  findMoreContainer.classList.add('hidden');
  resultsContainer.innerHTML = `<div class="error-message">${message}</div>`;
}

/**
 * Creates a single restaurant card element.
 * @param restaurant A restaurant object.
 * @param city The city the restaurant is in.
 * @returns An HTMLElement representing the card.
 */
function createRestaurantCard(restaurant: Restaurant, city: string): HTMLElement {
  const card = document.createElement('article');
  card.className = 'restaurant-card';
  card.setAttribute('aria-label', `Recommendation for ${restaurant.name}`);

  let dishes: string[] = [];
  if (Array.isArray(restaurant.recommended_dishes)) {
    dishes = restaurant.recommended_dishes;
  } else if (typeof restaurant.recommended_dishes === 'string' && restaurant.recommended_dishes) {
    const cleanedString = restaurant.recommended_dishes.replace(/\[[\d, ]+\]$/, '').trim();
    dishes = cleanedString.split(/, |; /).map(dish => dish.trim());
  }

  const dishesHtml =
    dishes.length > 0
      ? `<ul>${dishes.map((dish) => `<li>${dish}</li>`).join('')}</ul>`
      : '<p>Not specified.</p>';

  const experienceHtml =
    restaurant.special_experience &&
    restaurant.special_experience.toLowerCase() !== 'none'
      ? `<h3>Special Experience</h3><p>${restaurant.special_experience}</p>`
      : '';

  const searchQuery = encodeURIComponent(`${restaurant.name}, ${city}`);
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${searchQuery}`;

  const viewOnGoogleHtml = `
    <div class="card-footer">
      <a href="${mapsUrl}" target="_blank" rel="noopener noreferrer" class="map-link-button">
        View on Google Maps
      </a>
    </div>`;

  card.innerHTML = `
    <div class="card-content">
      <h2>${restaurant.name}</h2>
      <div class="tags">
        <span class="tag cuisine">${restaurant.cuisine}</span>
        <span class="tag price-${restaurant.price_range.toLowerCase().replace(/ /g, '-')}">${restaurant.price_range}</span>
        <span class="tag atmosphere">${restaurant.atmosphere}</span>
      </div>
      <p>${restaurant.description.replace(/\\n/g, '<br>')}</p>
      <h3>Recommended Dishes</h3>
      ${dishesHtml}
      ${experienceHtml}
    </div>
    ${viewOnGoogleHtml}
  `;

  return card;
}


/**
 * Renders a list of restaurants.
 * @param restaurants An array of restaurant objects.
 * @param city The city name.
 * @param filters The filters used for the search.
 */
function renderResults(restaurants: Restaurant[], city: string, filters: AppliedFilters) {
    if (!restaurants || restaurants.length === 0) {
      displayError('No recommendations found for this city or the selected filters. Try a broader search!');
      return;
    }
    resultsContainer.innerHTML = ''; // Clear previous results

    const isDishSearch = filters.dish && filters.dish.length > 0;

    if (isDishSearch) {
        // Render a single "Top 10" list
        const categoryTitle = document.createElement('h3');
        categoryTitle.className = 'results-category-title';
        const formattedDish = filters.dish.replace(/\b\w/g, l => l.toUpperCase());
        categoryTitle.textContent = `Top 10 ${formattedDish}`;
        resultsContainer.appendChild(categoryTitle);

        const grid = document.createElement('div');
        grid.className = 'restaurant-grid';
        restaurants.forEach(restaurant => {
            const card = createRestaurantCard(restaurant, city);
            grid.appendChild(card);
        });
        resultsContainer.appendChild(grid);
    } else {
        // Render results grouped by category
        const groupedByCat: Record<string, Restaurant[]> = restaurants.reduce((acc, restaurant) => {
            const category = restaurant.category || 'Uncategorized';
            (acc[category] = acc[category] || []).push(restaurant);
            return acc;
        }, {} as Record<string, Restaurant[]>);

        const categoryOrder = ["Local Favorites", "Fine Dining", "Our Selection", "More Restaurants"];

        categoryOrder.forEach(category => {
          const categoryRestaurants = groupedByCat[category];
          if (categoryRestaurants && categoryRestaurants.length > 0) {
              const categoryTitle = document.createElement('h3');
              categoryTitle.className = 'results-category-title';
              categoryTitle.textContent = category;
              resultsContainer.appendChild(categoryTitle);

              const grid = document.createElement('div');
              grid.className = 'restaurant-grid';
              if (category === 'More Restaurants') {
                grid.id = 'more-results-grid';
              }
              
              categoryRestaurants.forEach(restaurant => {
                  const card = createRestaurantCard(restaurant, city);
                  grid.appendChild(card);
              });
              resultsContainer.appendChild(grid);
          }
        });
    }
}

const loadingMessages = [
    'Conducting web search...',
    'Analyzing top-rated eateries...',
    'Checking recent press releases...',
    'Consulting local food blogs...',
    'Reviewing best restaurant guides...',
    'Cross-referencing reviews...',
    'Curating your personalized guide...'
];

/**
 * Toggles the loading state of the UI.
 * @param isLoading True to show loader, false to hide.
 * @param staticMessage An optional message to display instead of the animation.
 */
function setLoading(isLoading: boolean, staticMessage?: string) {
  if (loaderInterval) {
    clearInterval(loaderInterval);
    loaderInterval = null;
  }

  if (isLoading) {
    loader.classList.remove('hidden');
    loader.setAttribute('aria-hidden', 'false');
    analyzeButton.disabled = true;
    findMoreButton.disabled = true;
    useLocationButton.disabled = true;

    if (staticMessage) {
      loaderText.textContent = staticMessage;
    } else {
      let messageIndex = 0;
      loaderText.textContent = loadingMessages[messageIndex];
      loaderInterval = window.setInterval(() => {
        messageIndex = (messageIndex + 1) % loadingMessages.length;
        loaderText.textContent = loadingMessages[messageIndex];
      }, 1800);
    }
  } else {
    loader.classList.add('hidden');
    loader.setAttribute('aria-hidden', 'true');
    analyzeButton.disabled = false;
    findMoreButton.disabled = false;
    useLocationButton.disabled = false;
  }
}

// --- CORE APPLICATION LOGIC ---

/**
 * Uses the Gemini API to perform reverse geocoding.
 * @param lat Latitude
 * @param lon Longitude
 * @returns The city name as a string, or null if not found.
 */
async function getCityFromCoords(lat: number, lon: number): Promise<string | null> {
    console.log(`Reverse geocoding for: ${lat}, ${lon}`);
    const prompt = `What is the primary city and country for the geographic coordinates: latitude ${lat}, longitude ${lon}? Respond with only the city name and country (e.g., "Paris, France"). Do not add any other explanatory text.`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
              tools: [{ googleSearch: {} }],
            },
        });
        const cityName = response.text.trim();
        return cityName.length > 2 ? cityName : null;
    } catch (error) {
        console.error("Reverse geocoding API call failed:", error);
        return null;
    }
}


/**
 * Fetches, renders, and caches a restaurant guide for a city.
 * @param city The city to analyze.
 * @param filters The filters to apply to the search.
 * @param forceRefresh If true, fetches new data even if a guide exists in the cache.
 */
async function analyzeCity(city: string, filters: AppliedFilters, forceRefresh = false) {
  currentCity = city;
  currentFilters = filters;
  
  // Ensure we are on the search page to show results
  setView('search');

  resultsContainer.innerHTML = '';
  resultsHeader.classList.add('hidden');
  
  const isDishSearch = filters.dish && filters.dish.length > 0;
  if(isDishSearch) {
      findMoreContainer.classList.add('hidden');
  }

  setLoading(true);
  
  const cacheKey = generateCacheKey(city, filters);
  const library = getGuideLibrary();

  if (library[cacheKey] && !forceRefresh) {
    console.log(`Serving guide for "${city}" from library with key: ${cacheKey}.`);
    const cachedGuide = library[cacheKey];
    displayedRestaurants = cachedGuide.restaurants;
    renderResults(displayedRestaurants, city, filters);
    resultsCityName.textContent = cachedGuide.title;
    resultsHeader.classList.remove('hidden');
    if (!isDishSearch) {
        findMoreContainer.classList.remove('hidden');
    }
    setLoading(false);
    return;
  }

  console.log(`Fetching new guide for "${city}" from API. Key: ${cacheKey}`);

  try {
    const userPrompt = isDishSearch 
        ? `Find the top 10 places for ${filters.dish} in ${city}`
        : `Find a 15-place restaurant guide for: ${city}`;

    const systemInstruction = isDishSearch 
        ? topTenSystemInstruction
        : buildSystemInstruction(baseSystemInstruction, filters);
        
    const fullPrompt = `${systemInstruction}\n\n**User Request:**\n${userPrompt}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: fullPrompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    let jsonString = response.text;
    const startIndex = jsonString.indexOf('[');
    const lastIndex = jsonString.lastIndexOf(']');
    if (startIndex !== -1 && lastIndex !== -1) {
      jsonString = jsonString.substring(startIndex, lastIndex + 1);
    } else {
      // If we can't find the JSON array, the response is likely invalid.
      throw new Error("Malformed response from AI: JSON array not found.");
    }

    try {
      const newRestaurants = JSON.parse(jsonString) as Restaurant[];
      if (newRestaurants && newRestaurants.length > 0) {
        displayedRestaurants = newRestaurants;
        
        const formattedCity = city.replace(/\b\w/g, l => l.toUpperCase());
        let title = formattedCity;
        if (isDishSearch) {
            const formattedDish = filters.dish.replace(/\b\w/g, l => l.toUpperCase());
            title = `Top 10 ${formattedDish} in ${formattedCity}`;
        } else {
            const isFiltered = filters.audience !== 'any' || filters.price !== 'any' || filters.vibes.length > 0;
            if (isFiltered) {
                title = `${formattedCity} (Custom)`;
            }
        }
        
        const guideData: GuideData = {
            title: title,
            city: city,
            restaurants: newRestaurants,
            filters: filters
        };
        saveGuideToLibrary(cacheKey, guideData);

        renderResults(newRestaurants, city, filters);
        resultsCityName.textContent = title;
        resultsHeader.classList.remove('hidden');
        if (!isDishSearch) {
            findMoreContainer.classList.remove('hidden');
        }
      } else {
        displayError('No recommendations were found for this city with the selected filters.');
      }
    } catch (e) {
      console.error('Failed to parse JSON response:', e, 'Raw response text:', response.text);
      displayError('Invalid format received from the AI. Could not display results.');
    }
  } catch (error) {
    console.error(error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    displayError(`Sorry, an error occurred while researching. Please try again. (${errorMessage})`);
  } finally {
    setLoading(false);
  }
}

/**
 * Finds more restaurants for the current city, excluding existing ones.
 */
async function findMoreRestaurants() {
  if (!currentCity || !currentFilters) return;

  setLoading(true);
  findMoreButton.disabled = true;

  console.log(`Finding more restaurants for "${currentCity}".`);

  try {
    const excludedNames = displayedRestaurants.map(r => `"${r.name}"`).join(', ');
    const userPrompt = `Find 5 more restaurants in: ${currentCity}\n\n**IMPORTANT EXCLUSION LIST:** Do not include any of these restaurants in your response: ${excludedNames}`;
    
    const systemInstruction = buildSystemInstruction(findMoreSystemInstruction, currentFilters);
    
    const fullPrompt = `${systemInstruction}\n\n**User Request:**\n${userPrompt}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: fullPrompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    let jsonString = response.text.trim();
    const startIndex = jsonString.indexOf('[');
    const lastIndex = jsonString.lastIndexOf(']');
    if (startIndex !== -1 && lastIndex !== -1) {
      jsonString = jsonString.substring(startIndex, lastIndex + 1);
    } else {
       throw new Error("Malformed response from AI: JSON array not found.");
    }


    try {
      const newRestaurants = JSON.parse(jsonString) as Restaurant[];
      if (newRestaurants && newRestaurants.length > 0) {
        let moreResultsGrid = document.getElementById('more-results-grid');
        if (!moreResultsGrid) {
            const categoryTitle = document.createElement('h3');
            categoryTitle.className = 'results-category-title';
            categoryTitle.textContent = 'More Restaurants';
            resultsContainer.appendChild(categoryTitle);

            moreResultsGrid = document.createElement('div');
            moreResultsGrid.className = 'restaurant-grid';
            moreResultsGrid.id = 'more-results-grid';
            resultsContainer.appendChild(moreResultsGrid);
        }

        newRestaurants.forEach(restaurant => {
            const card = createRestaurantCard(restaurant, currentCity);
            (moreResultsGrid as HTMLElement).appendChild(card);
            restaurant.category = 'More Restaurants';
        });

        displayedRestaurants.push(...newRestaurants);
        
        // Update the cached guide with the new additions
        const cacheKey = generateCacheKey(currentCity, currentFilters);
        const library = getGuideLibrary();
        if (library[cacheKey]) {
            library[cacheKey].restaurants = displayedRestaurants;
            saveGuideToLibrary(cacheKey, library[cacheKey]);
        }
      } else {
        alert("Couldn't find any more unique restaurants with these criteria.");
      }
    } catch (e) {
      console.error('Failed to parse additional results:', e, 'Raw response text:', response.text);
      alert("An error occurred parsing the new results.");
    }
  } catch (error) {
    console.error(error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    alert(`An error occurred: ${errorMessage}`);
  } finally {
    setLoading(false);
    findMoreButton.disabled = false; 
  }
}

// --- EVENT LISTENERS ---

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const city = cityInput.value.trim();
  if (!city) {
    displayError('Please enter a city name.');
    return;
  }
  const filters = getAppliedFilters();
  await analyzeCity(city, filters, true);
});

refreshGuideButton.addEventListener('click', async () => {
  if (!currentCity) return;
  // Refresh performs a fresh, unfiltered search for the current guide's city
  resetFilters();
  const filters = getAppliedFilters(); // This will be the "any" filters
  await analyzeCity(currentCity, filters, true);
});

findMoreButton.addEventListener('click', findMoreRestaurants);

async function handleUseLocationClick() {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }

    setView('search');
    setLoading(true, 'Getting your current location...');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const cityName = await getCityFromCoords(latitude, longitude);
          if (cityName) {
            cityInput.value = cityName;
            const filters = getAppliedFilters();
            await analyzeCity(cityName, filters, true);
          } else {
            displayError("Could not determine the city from your location. Please enter it manually.");
            setLoading(false);
          }
        } catch (error) {
          console.error("Error during reverse geocoding:", error);
          displayError("Failed to identify city from location. Please try entering it manually.");
          setLoading(false);
        }
      },
      (error) => {
        console.error(`Geolocation error: ${error.message}`);
        let message = "Could not get your location. ";
        switch (error.code) {
          case error.PERMISSION_DENIED:
            message += "Please enable location permissions in your browser settings.";
            break;
          case error.POSITION_UNAVAILABLE:
            message += "Location information is unavailable.";
            break;
          case error.TIMEOUT:
            message += "The request to get user location timed out.";
            break;
          default:
            message += "An unknown error occurred.";
            break;
        }
        alert(message);
        setLoading(false);
      }
    );
}

useLocationButton.addEventListener('click', handleUseLocationClick);

function setupVibeFilterLogic() {
  const anyVibeCheckbox = vibeFilterGroup.querySelector<HTMLInputElement>('input[value="any"]');
  if (!anyVibeCheckbox) return;

  vibeCheckboxes.forEach(checkbox => {
    checkbox.addEventListener('change', () => {
      if (checkbox.value === 'any' && checkbox.checked) {
        vibeCheckboxes.forEach(cb => {
          if (cb.value !== 'any') cb.checked = false;
        });
      } else if (checkbox.value !== 'any' && checkbox.checked) {
        anyVibeCheckbox.checked = false;
      }
      const anySpecificVibeChecked = Array.from(vibeCheckboxes).some(cb => cb.value !== 'any' && cb.checked);
      if (!anySpecificVibeChecked) {
        anyVibeCheckbox.checked = true;
      }
    });
  });
}

// --- INITIALIZATION ---
function init() {
  siteTitle.addEventListener('click', () => setView('home'));
  navHomeButton.addEventListener('click', () => setView('home'));
  navSearchButton.addEventListener('click', () => setView('search'));
  navLibraryButton.addEventListener('click', () => setView('library'));
  navFaqButton.addEventListener('click', () => setView('faq'));
  navRegisterButton.addEventListener('click', () => setView('register'));

  const registerForm = document.getElementById('register-form') as HTMLFormElement;
  registerForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    alert('Thank you for registering! (This is a demo feature)');
    registerForm.reset();
  });
  
  renderHomePage();
  renderLibraryPage();
  setupVibeFilterLogic();
  setView('home'); // Start on the home view
}

init();
