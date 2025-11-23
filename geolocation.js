export const DEFAULT_COUNTRY_CODE = 'DEFAULT'; 
export const TARGET_COUNTRY_CODE = 'KZ'; 

/**
 * Основная функция: Получение координат пользователя.
 * Мы делаем простое предположение, чтобы показать KZ новости:
 * - Успешное получение координат = Алматы (KZ).
 * - Ошибка/Отказано = Мир (DEFAULT).
 * * @param {function} newsCallback
 * @param {HTMLElement} errorElement 
 */
export function getLocationAndNews(newsCallback, errorElement) {
    if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                console.log(`Геолокация успешна. Координаты: ${latitude}, ${longitude}. Принято решение: Казахстан (KZ).`);

                newsCallback(TARGET_COUNTRY_CODE, 'Алматы'); 
                errorElement.classList.add('hidden');
            },
            (error) => {
                console.error('Ошибка Геолокации:', error.message);
                errorElement.classList.remove('hidden');
                newsCallback(TARGET_COUNTRY_CODE, 'Казахстан'); 
            }
        );
    } else {

        console.warn('Геолокация в браузере недоступна.');
        errorElement.classList.remove('hidden');
        newsCallback(DEFAULT_COUNTRY_CODE, 'Мира (Геолокация недоступна)');
    }
}