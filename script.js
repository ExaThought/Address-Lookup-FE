// document.addEventListener('DOMContentLoaded', () => {
//     // DOM Elements
//     const form = document.getElementById('search-form');
//     const countryInput = document.getElementById('country');
//     const zipcodeInput = document.getElementById('zipcode');
//     const submitBtn = document.getElementById('submit-btn');
//     const btnText = submitBtn.querySelector('.btn-text');
//     const btnIcon = submitBtn.querySelector('.btn-icon');
//     const spinner = submitBtn.querySelector('.spinner');
    
//     const resultsContainer = document.getElementById('results-container');
//     const errorContainer = document.getElementById('error-container');
//     const errorMessage = document.getElementById('error-message');
    
//     const suggestionsDropdown = document.getElementById('suggestions-dropdown');
//     const suggestionsList = document.getElementById('suggestions-list');

//     const countrySuggestionsDropdown = document.getElementById('country-suggestions-dropdown');
//     const countrySuggestionsList = document.getElementById('country-suggestions-list');

//     // Local Storage Cache Key
//     const CACHE_KEY = 'address_lookups_v1';

//     // Retrieve cached data
//     function getCache() {
//         try {
//             const data = localStorage.getItem(CACHE_KEY);
//             return data ? JSON.parse(data) : [];
//         } catch (e) {
//             console.error('Error reading from localStorage', e);
//             return [];
//         }
//     }

//     // Save search to cache
//     function saveToCache(countryCode, zipCode, result) {
//         const cache = getCache();
//         const existingIndex = cache.findIndex(
//             item => item.countryCode === countryCode && item.zipCode.toUpperCase() === zipCode.toUpperCase()
//         );
        
//         const newEntry = {
//             countryCode,
//             zipCode,
//             timestamp: new Date().getTime(),
//             // Store just enough to show exactly what country it was
//             countryName: result.country || countryCode
//         };

//         if (existingIndex >= 0) {
//             // Move to top
//             cache.splice(existingIndex, 1);
//         }
        
//         cache.unshift(newEntry);
        
//         // Keep only top 20
//         if (cache.length > 20) {
//             cache.pop();
//         }
        
//         localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
//     }

//     // Render suggestions
//     function renderSuggestions(matches) {
//         if (matches.length === 0) {
//             suggestionsDropdown.classList.add('hidden');
//             return;
//         }

//         suggestionsList.innerHTML = '';
//         matches.forEach(item => {
//             const li = document.createElement('li');
//             li.className = 'suggest-item';
            
//             // Using Lucide history icon roughly translated to raw SVG for ease (since lucide script is on page, we can also use data-lucide)
//             li.innerHTML = `
//                 <i data-lucide="history" class="history-icon"></i>
//                 <div class="suggest-text">${item.zipCode}</div>
//                 <div class="suggest-badge">${item.countryCode}</div>
//             `;
            
//             li.addEventListener('click', () => {
//                 zipcodeInput.value = item.zipCode;
//                 suggestionsDropdown.classList.add('hidden');
//                 // Auto submit form on select
//                 form.dispatchEvent(new Event('submit'));
//             });
            
//             suggestionsList.appendChild(li);
//         });

//         // Re-init lucide icons for dynamically added elements
//         lucide.createIcons();
//         suggestionsDropdown.classList.remove('hidden');
//     }

//     // Render Country Suggestions
//     function renderCountrySuggestions(matches) {
//         if (matches.length === 0) {
//             countrySuggestionsDropdown.classList.add('hidden');
//             return;
//         }

//         countrySuggestionsList.innerHTML = '';
//         matches.forEach(item => {
//             const li = document.createElement('li');
//             li.className = 'suggest-item';
            
//             li.innerHTML = `
//                 <i data-lucide="history" class="history-icon"></i>
//                 <div class="suggest-text">${item.countryCode}</div>
//                 <div class="suggest-badge">${item.countryName || item.countryCode}</div>
//             `;
            
//             li.addEventListener('click', () => {
//                 countryInput.value = item.countryCode;
//                 countrySuggestionsDropdown.classList.add('hidden');
//                 zipcodeInput.focus(); // Move focus to zip code naturally after selecting country
//             });
            
//             countrySuggestionsList.appendChild(li);
//         });

//         lucide.createIcons();
//         countrySuggestionsDropdown.classList.remove('hidden');
//     }

//     // Input Event Listener for Country Suggestions
//     countryInput.addEventListener('input', (e) => {
//         const val = e.target.value.trim().toUpperCase();
        
//         if (val.length === 0) {
//             countrySuggestionsDropdown.classList.add('hidden');
//             return;
//         }

//         const cache = getCache();
//         const matches = [];
//         const seen = new Set();
        
//         for (const item of cache) {
//             if (item.countryCode.toUpperCase().startsWith(val) && !seen.has(item.countryCode)) {
//                 seen.add(item.countryCode);
//                 matches.push(item);
//             }
//         }

//         renderCountrySuggestions(matches);
//     });

//     // Input Event Listener for ZIP Suggestions
//     zipcodeInput.addEventListener('input', (e) => {
//         const val = e.target.value.trim().toUpperCase();
//         const country = countryInput.value.trim().toUpperCase();
        
//         if (val.length === 0) {
//             suggestionsDropdown.classList.add('hidden');
//             return;
//         }

//         // Find matches in cache
//         const cache = getCache();
//         const matches = cache.filter(item => 
//             item.countryCode === country && 
//             item.zipCode.toUpperCase().startsWith(val)
//         );

//         renderSuggestions(matches);
//     });

//     // Hide suggestions when clicking outside
//     document.addEventListener('click', (e) => {
//         if (!e.target.closest('.suggest-container')) {
//             suggestionsDropdown.classList.add('hidden');
//             if (countrySuggestionsDropdown) {
//                 countrySuggestionsDropdown.classList.add('hidden');
//             }
//         }
//     });

//     // Render Results
//     function renderResults(data) {
//         let placesHtml = '';
        
//         if (data.places && data.places.length > 0) {
//             placesHtml = data.places.map(place => `
//                 <div class="place-card">
//                     <div class="place-city">${place.city}</div>
//                     <div class="place-state">${place.state}</div>
//                     <div class="place-coords">
//                         <i data-lucide="map"></i>
//                         ${place.latitude}, ${place.longitude}
//                     </div>
//                 </div>
//             `).join('');
//         } else {
//             placesHtml = `<div class="place-card"><div class="place-city">No specific places returned</div></div>`;
//         }

//         resultsContainer.innerHTML = `
//             <div class="result-location">
//                 <div class="flag-badge">${data.countryCode}</div>
//                 <div>
//                     <div class="result-country">${data.country}</div>
//                     <div class="result-zip">Zip: ${data.zipCode}</div>
//                 </div>
//             </div>
//             <div class="places-list">
//                 ${placesHtml}
//             </div>
//         `;

//         lucide.createIcons();
//         resultsContainer.classList.remove('hidden');
//     }

//     // Set loading state
//     function setLoading(isLoading) {
//         submitBtn.disabled = isLoading;
//         if (isLoading) {
//             btnText.classList.add('hidden');
//             btnIcon.classList.add('hidden');
//             spinner.classList.remove('hidden');
            
//             resultsContainer.classList.add('hidden');
//             errorContainer.classList.add('hidden');
//             suggestionsDropdown.classList.add('hidden');
//             if (countrySuggestionsDropdown) {
//                 countrySuggestionsDropdown.classList.add('hidden');
//             }
//         } else {
//             btnText.classList.remove('hidden');
//             btnIcon.classList.remove('hidden');
//             spinner.classList.add('hidden');
//         }
//     }

//     // Form Submit
//     form.addEventListener('submit', async (e) => {
//         e.preventDefault();
        
//         const zipCode = zipcodeInput.value.trim();
//         const countryCode = countryInput.value.trim().toUpperCase();

//         if (!zipCode || !countryCode) return;

//         setLoading(true);

//         try {
//             const url = `/api/v1/address/lookup?zipCode=${encodeURIComponent(zipCode)}&countryCode=${encodeURIComponent(countryCode)}`;
//             const response = await fetch(url, {
//                 headers: {
//                     'Accept-Language': 'en'
//                 }
//             });

//             const data = await response.json();

//             if (!response.ok) {
//                 // Handle different error statuses
//                 throw new Error(data.message || 'Error fetching address');
//             }

//             // Success
//             renderResults(data);
//             saveToCache(countryCode, zipCode, data);

//         } catch (error) {
//             console.error('Lookup failed', error);
//             errorMessage.textContent = error.message || 'Failed to connect to server.';
//             errorContainer.classList.remove('hidden');
//         } finally {
//             setLoading(false);
//         }
//     });
// });



document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const form = document.getElementById('search-form');
    const countryInput = document.getElementById('country');
    const zipcodeInput = document.getElementById('zipcode');
    const submitBtn = document.getElementById('submit-btn');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnIcon = submitBtn.querySelector('.btn-icon');
    const spinner = submitBtn.querySelector('.spinner');
    
    const resultsContainer = document.getElementById('results-container');
    const errorContainer = document.getElementById('error-container');
    const errorMessage = document.getElementById('error-message');
    
    const suggestionsDropdown = document.getElementById('suggestions-dropdown');
    const suggestionsList = document.getElementById('suggestions-list');

    const countrySuggestionsDropdown = document.getElementById('country-suggestions-dropdown');
    const countrySuggestionsList = document.getElementById('country-suggestions-list');

    // Local Storage Cache Key
    const CACHE_KEY = 'address_lookups_v1';

    // Retrieve cached data
    function getCache() {
        try {
            const data = localStorage.getItem(CACHE_KEY);
            return data ? JSON.parse(data) : [];
        } catch (e) {
            console.error('Error reading from localStorage', e);
            return [];
        }
    }

    // Save search to cache
    function saveToCache(countryCode, zipCode, result) {
        const cache = getCache();
        const existingIndex = cache.findIndex(
            item => item.countryCode === countryCode && item.zipCode.toUpperCase() === zipCode.toUpperCase()
        );
        
        const newEntry = {
            countryCode,
            zipCode,
            timestamp: new Date().getTime(),
            // Store just enough to show exactly what country it was
            countryName: result.country || countryCode
        };

        if (existingIndex >= 0) {
            // Move to top
            cache.splice(existingIndex, 1);
        }
        
        cache.unshift(newEntry);
        
        // Keep only top 20
        if (cache.length > 20) {
            cache.pop();
        }
        
        localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
    }

    // Render suggestions
    function renderSuggestions(matches) {
        if (matches.length === 0) {
            suggestionsDropdown.classList.add('hidden');
            return;
        }

        suggestionsList.innerHTML = '';
        matches.forEach(item => {
            const li = document.createElement('li');
            li.className = 'suggest-item';
            
            li.innerHTML = `
                <i data-lucide="map-pin" class="history-icon" style="width: 16px; height: 16px;"></i>
                <div class="suggest-text" style="display: flex; gap: 6px; align-items: center;">
                    <strong style="color: var(--text-main);">${item.zipCode}</strong> 
                    <span style="color: var(--text-muted); font-size: 13px;">${item.city}${item.state ? ', ' + item.state : ''}</span>
                </div>
            `;
            
            li.addEventListener('click', () => {
                zipcodeInput.value = item.zipCode;
                suggestionsDropdown.classList.add('hidden');
                // Auto submit form on select
                form.dispatchEvent(new Event('submit'));
            });
            
            suggestionsList.appendChild(li);
        });

        // Re-init lucide icons for dynamically added elements
        lucide.createIcons();
        suggestionsDropdown.classList.remove('hidden');
    }

    // Render Country Suggestions
    function renderCountrySuggestions(matches) {
        if (matches.length === 0) {
            countrySuggestionsDropdown.classList.add('hidden');
            return;
        }

        countrySuggestionsList.innerHTML = '';
        matches.forEach(item => {
            const li = document.createElement('li');
            li.className = 'suggest-item';
            
            li.innerHTML = `
                <i data-lucide="history" class="history-icon"></i>
                <div class="suggest-text">${item.countryCode}</div>
                <div class="suggest-badge">${item.countryName || item.countryCode}</div>
            `;
            
            li.addEventListener('click', () => {
                countryInput.value = item.countryCode;
                countrySuggestionsDropdown.classList.add('hidden');
                zipcodeInput.focus(); // Move focus to zip code naturally after selecting country
            });
            
            countrySuggestionsList.appendChild(li);
        });

        lucide.createIcons();
        countrySuggestionsDropdown.classList.remove('hidden');
    }

    // Input Event Listener for Country Suggestions
    countryInput.addEventListener('input', (e) => {
        const val = e.target.value.trim().toUpperCase();
        
        if (val.length === 0) {
            countrySuggestionsDropdown.classList.add('hidden');
            return;
        }

        const cache = getCache();
        const matches = [];
        const seen = new Set();
        
        for (const item of cache) {
            if (item.countryCode.toUpperCase().startsWith(val) && !seen.has(item.countryCode)) {
                seen.add(item.countryCode);
                matches.push(item);
            }
        }

        renderCountrySuggestions(matches);
    });

    // Utility for debouncing fast inputs
    function debounce(func, wait) {
        let timeout;
        return function(...args) {
            clearTimeout(timeout);
            timeout = setTimeout(() => func(...args), wait);
        };
    }

    // Input Event Listener for ZIP Suggestions (Live API via Debounce)
    zipcodeInput.addEventListener('input', debounce(async (e) => {
        const val = e.target.value.trim();
        const country = countryInput.value.trim().toUpperCase();
        
        if (val.length < 1 || !country) {
            suggestionsDropdown.classList.add('hidden');
            return;
        }

        try {
            const url = `/api/v1/address/autocomplete?countryCode=${encodeURIComponent(country)}&query=${encodeURIComponent(val)}`;
            const response = await fetch(url);
            if (response.ok) {
                const matches = await response.json();
                renderSuggestions(matches);
            }
        } catch (error) {
            console.error("Failed to fetch autocomplete suggestions", error);
        }
    }, 250));

    // Hide suggestions when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.suggest-container')) {
            suggestionsDropdown.classList.add('hidden');
            if (countrySuggestionsDropdown) {
                countrySuggestionsDropdown.classList.add('hidden');
            }
        }
    });

    // Render Results
    function renderResults(data) {
        let placesHtml = '';
        
        if (data.places && data.places.length > 0) {
            placesHtml = data.places.map(place => `
                <div class="place-card">
                    <div class="place-city">${place.city}</div>
                    <div class="place-state">${place.state}</div>
                    <div class="place-coords">
                        <i data-lucide="map"></i>
                        ${place.latitude}, ${place.longitude}
                    </div>
                </div>
            `).join('');
        } else {
            placesHtml = `<div class="place-card"><div class="place-city">No specific places returned</div></div>`;
        }

        resultsContainer.innerHTML = `
            <div class="result-location">
                <div class="flag-badge">${data.countryCode}</div>
                <div>
                    <div class="result-country">${data.country}</div>
                    <div class="result-zip">Zip: ${data.zipCode}</div>
                </div>
            </div>
            <div class="places-list">
                ${placesHtml}
            </div>
        `;

        lucide.createIcons();
        resultsContainer.classList.remove('hidden');
    }

    // Set loading state
    function setLoading(isLoading) {
        submitBtn.disabled = isLoading;
        if (isLoading) {
            btnText.classList.add('hidden');
            btnIcon.classList.add('hidden');
            spinner.classList.remove('hidden');
            
            resultsContainer.classList.add('hidden');
            errorContainer.classList.add('hidden');
            suggestionsDropdown.classList.add('hidden');
            if (countrySuggestionsDropdown) {
                countrySuggestionsDropdown.classList.add('hidden');
            }
        } else {
            btnText.classList.remove('hidden');
            btnIcon.classList.remove('hidden');
            spinner.classList.add('hidden');
        }
    }

    // Form Submit
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const zipCode = zipcodeInput.value.trim();
        const countryCode = countryInput.value.trim().toUpperCase();

        if (!zipCode || !countryCode) return;

        setLoading(true);

        try {
            const url = `/api/v1/address/lookup?zipCode=${encodeURIComponent(zipCode)}&countryCode=${encodeURIComponent(countryCode)}`;
            const response = await fetch(url, {
                headers: {
                    'Accept-Language': 'en'
                }
            });

            const data = await response.json();

            if (!response.ok) {
                // Handle different error statuses
                throw new Error(data.message || 'Error fetching address');
            }

            // Success
            renderResults(data);
            saveToCache(countryCode, zipCode, data);

        } catch (error) {
            console.error('Lookup failed', error);
            errorMessage.textContent = error.message || 'Failed to connect to server.';
            errorContainer.classList.remove('hidden');
        } finally {
            setLoading(false);
        }
    });
});
