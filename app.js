import { getLocationAndNews, DEFAULT_COUNTRY_CODE, TARGET_COUNTRY_CODE } from './geolocation.js'; 
const newsContainer = document.getElementById('news-container');
const regionTitle = document.getElementById('region-title');
const errorElement = document.getElementById('error-message');
const updateButton = document.getElementById('update-location-btn');
const searchInput = document.getElementById('search-input');
const themeToggle = document.getElementById('checkbox');

const NEWS_API_URL = './news.json';

let allNewsData = {}; 
let currentNews = []; 

function createNewsCardHTML(newsItem) {
    return `
        <div class="news-card">
            <img src="${newsItem.image || 'img/placeholder.jpg'}" alt="${newsItem.title}" class="news-image">
            <div class="card-content">
                <h3>${newsItem.title}</h3>
                <p>${newsItem.description}</p>
                <a href="${newsItem.link}" class="read-more-btn" target="_blank">Читать полностью</a>
            </div>
        </div>
    `;
}

function displayNews(newsData, region) {
    if (newsData && newsData.length > 0) {
        newsContainer.innerHTML = newsData.map(createNewsCardHTML).join('');
    } else {
        newsContainer.innerHTML = '<p style="text-align: center; width: 100%;">Новости не найдены</p>';
    }
    regionTitle.textContent = `Новости для [${region}]`;
    currentNews = newsData;
}

async function fetchAllNews() {
    try {
        const response = await fetch(NEWS_API_URL);
        if (!response.ok) {
             throw new Error(`Failed to load local news data. Status: ${response.status}`);
        }
        allNewsData = await response.json();
        return allNewsData;
    } catch (error) {
        console.error('Error fetching news JSON:', error);
        allNewsData = { [DEFAULT_COUNTRY_CODE]: [{ title: 'Ошибка данных', description: 'Не удалось загрузить новости.', image: 'img/error.jpg', link: '#' }] };
        return allNewsData;
    }
}

export async function loadAndFilterNews(countryCode, regionName) {
    regionTitle.textContent = 'Загрузка новостей...';
    newsContainer.innerHTML = '';
    
    if (Object.keys(allNewsData).length === 0) {
        await fetchAllNews();
    }

    let targetNews = [];

    if (countryCode.toUpperCase() === TARGET_COUNTRY_CODE && allNewsData[TARGET_COUNTRY_CODE]) {
        targetNews = [...allNewsData[TARGET_COUNTRY_CODE], ...(allNewsData[DEFAULT_COUNTRY_CODE] || [])];
        
        const baseRegionName = regionName.includes('Казахстан') || regionName.includes('Алматы') 
                               ? regionName : 'Казахстан (Алматы)'; 
        regionName = `${baseRegionName} `;
    } else {
        targetNews = allNewsData[countryCode.toUpperCase()] || allNewsData[DEFAULT_COUNTRY_CODE];
    }
    
    if (targetNews) {
        displayNews(targetNews, regionName);
    } else {
        displayNews(allNewsData[DEFAULT_COUNTRY_CODE] || [], 'Мира (Fallback)'); 
    }
}

function handleSearch() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    
    const filteredNews = currentNews.filter(item => 
        item.title.toLowerCase().includes(searchTerm) || 
        item.description.toLowerCase().includes(searchTerm)
    );

    if (searchTerm) {
        displayNews(filteredNews, regionTitle.textContent.replace(/\[|\]/g, '').replace('Новости для ', '') + ` (Поиск: "${searchTerm}")`);
    } else {
        displayNews(currentNews, regionTitle.textContent.replace(/\[|\]/g, '').replace('Новости для ', '').replace(/ \(Поиск: ".*"\)/, ''));
    }
}


function toggleTheme() {
    document.body.classList.toggle('dark-theme');
    const theme = document.body.classList.contains('dark-theme') ? 'dark' : 'light';
    localStorage.setItem('theme', theme);
}

document.addEventListener('DOMContentLoaded', () => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
        themeToggle.checked = true;
    }

    getLocationAndNews(loadAndFilterNews, errorElement);
});

updateButton.addEventListener('click', () => {
    getLocationAndNews(loadAndFilterNews, errorElement);
});

searchInput.addEventListener('input', handleSearch);
themeToggle.addEventListener('change', toggleTheme);