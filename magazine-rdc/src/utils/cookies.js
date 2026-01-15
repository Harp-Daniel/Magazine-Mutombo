/**
 * Utilitaires pour la gestion des cookies
 */

/**
 * Crée ou met à jour un cookie
 * @param {string} name - Nom du cookie
 * @param {string} value - Valeur du cookie
 * @param {number} days - Durée de vie en jours (par défaut 365)
 */
export function setCookie(name, value, days = 365) {
    const date = new Date();
    date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
    const expires = `expires=${date.toUTCString()}`;
    document.cookie = `${name}=${value};${expires};path=/;SameSite=Lax`;
}

/**
 * Récupère la valeur d'un cookie
 * @param {string} name - Nom du cookie
 * @returns {string|null} - Valeur du cookie ou null si non trouvé
 */
export function getCookie(name) {
    const nameEQ = `${name}=`;
    const cookies = document.cookie.split(';');

    for (let i = 0; i < cookies.length; i++) {
        let cookie = cookies[i].trim();
        if (cookie.indexOf(nameEQ) === 0) {
            return cookie.substring(nameEQ.length, cookie.length);
        }
    }

    return null;
}

/**
 * Supprime un cookie
 * @param {string} name - Nom du cookie à supprimer
 */
export function deleteCookie(name) {
    document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;`;
}

/**
 * Vérifie si l'utilisateur a accepté les cookies
 * @returns {boolean|null} - true si accepté, false si refusé, null si pas encore de choix
 */
export function getCookieConsent() {
    const consent = getCookie('cookie_consent');
    if (consent === null) return null;
    return consent === 'accepted';
}

/**
 * Enregistre le consentement aux cookies
 * @param {boolean} accepted - true si accepté, false si refusé
 */
export function setCookieConsent(accepted) {
    setCookie('cookie_consent', accepted ? 'accepted' : 'rejected', 365);
}
