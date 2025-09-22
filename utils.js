// utils.js - Pomocné funkce pro Hypotéka AI

'use strict';

// ===== FORMÁTOVÁNÍ =====

/**
 * Formátuje číslo jako měnu
 * @param {number} amount - Částka
 * @returns {string} Formátovaná částka
 */
function formatCurrency(amount) {
    return new Intl.NumberFormat('cs-CZ', {
        style: 'currency',
        currency: 'CZK',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
}

/**
 * Formátuje procenta
 * @param {number} value - Hodnota
 * @param {number} decimals - Počet desetinných míst
 * @returns {string} Formátované procento
 */
function formatPercent(value, decimals = 1) {
    return `${value.toFixed(decimals)}%`;
}

/**
 * Formátuje datum
 * @param {Date} date - Datum
 * @returns {string} Formátované datum
 */
function formatDate(date) {
    return new Intl.DateTimeFormat('cs-CZ', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    }).format(date);
}

// ===== VALIDACE =====

/**
 * Validuje email
 * @param {string} email - Email adresa
 * @returns {boolean} Je email validní?
 */
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

/**
 * Validuje telefon
 * @param {string} phone - Telefonní číslo
 * @returns {boolean} Je telefon validní?
 */
function validatePhone(phone) {
    const cleaned = phone.replace(/\D/g, '');
    return cleaned.length === 9 || (cleaned.length === 12 && cleaned.startsWith('420'));
}

/**
 * Validuje rodné číslo
 * @param {string} rc - Rodné číslo
 * @returns {boolean} Je rodné číslo validní?
 */
function validateRodneCislo(rc) {
    const cleaned = rc.replace(/\D/g, '');
    if (cleaned.length !== 9 && cleaned.length !== 10) return false;
    
    // Kontrola dělitelnosti 11
    if (cleaned.length === 10) {
        return parseInt(cleaned) % 11 === 0;
    }
    
    return true;
}

// ===== VÝPOČTY =====

/**
 * Vypočítá měsíční splátku
 * @param {number} principal - Jistina
 * @param {number} rate - Roční úroková sazba v %
 * @param {number} years - Počet let
 * @returns {number} Měsíční splátka
 */
function calculateMonthlyPayment(principal, rate, years) {
    if (principal <= 0 || rate < 0 || years <= 0) return 0;
    
    const monthlyRate = rate / 100 / 12;
    const n = years * 12;
    
    if (monthlyRate === 0) return principal / n;
    
    return principal * (monthlyRate * Math.pow(1 + monthlyRate, n)) / 
           (Math.pow(1 + monthlyRate, n) - 1);
}

/**
 * Vypočítá DSTI
 * @param {number} monthlyPayment - Měsíční splátka
 * @param {number} otherPayments - Ostatní měsíční splátky
 * @param {number} monthlyIncome - Měsíční příjem
 * @returns {number} DSTI v procentech
 */
function calculateDSTI(monthlyPayment, otherPayments, monthlyIncome) {
    if (monthlyIncome <= 0) return 0;
    return ((monthlyPayment + otherPayments) / monthlyIncome) * 100;
}

/**
 * Vypočítá LTV
 * @param {number} loanAmount - Výše úvěru
 * @param {number} propertyValue - Hodnota nemovitosti
 * @returns {number} LTV v procentech
 */
function calculateLTV(loanAmount, propertyValue) {
    if (propertyValue <= 0) return 0;
    return (loanAmount / propertyValue) * 100;
}

/**
 * Vypočítá celkovou zaplacenou částku
 * @param {number} monthlyPayment - Měsíční splátka
 * @param {number} years - Počet let
 * @returns {number} Celková zaplacená částka
 */
function calculateTotalPaid(monthlyPayment, years) {
    return monthlyPayment * years * 12;
}

/**
 * Vypočítá celkové úroky
 * @param {number} totalPaid - Celková zaplacená částka
 * @param {number} principal - Jistina
 * @returns {number} Celkové úroky
 */
function calculateTotalInterest(totalPaid, principal) {
    return totalPaid - principal;
}

// ===== PARSOVÁNÍ =====

/**
 * Parsuje částku ze stringu
 * @param {string} value - Hodnota
 * @param {number} reference - Referenční hodnota pro procenta
 * @returns {number} Částka
 */
function parseAmount(value, reference = 0) {
    if (!value) return 0;
    
    const str = value.toString().toLowerCase();
    
    // Handle percentage
    if (str.includes('%')) {
        const percentage = parseFloat(str.replace(/[^\d.,-]/g, '').replace(',', '.'));
        return reference * (percentage / 100);
    }
    
    // Handle millions
    if (str.includes('m') || str.includes('mil')) {
        return parseFloat(str.replace(/[^\d.,-]/g, '').replace(',', '.')) * 1000000;
    }
    
    // Handle thousands
    if (str.includes('k') || str.includes('tis')) {
        return parseFloat(str.replace(/[^\d.,-]/g, '').replace(',', '.')) * 1000;
    }
    
    // Parse normal number
    return parseFloat(str.replace(/[^\d.,-]/g, '').replace(',', '.')) || 0;
}

// ===== STORAGE =====

/**
 * Uloží data do localStorage
 * @param {string} key - Klíč
 * @param {any} data - Data
 */
function saveToStorage(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;
    } catch (e) {
        console.error('Storage error:', e);
        return false;
    }
}

/**
 * Načte data z localStorage
 * @param {string} key - Klíč
 * @param {any} defaultValue - Výchozí hodnota
 * @returns {any} Data
 */
function loadFromStorage(key, defaultValue = null) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : defaultValue;
    } catch (e) {
        console.error('Storage error:', e);
        return defaultValue;
    }
}

/**
 * Smaže data z localStorage
 * @param {string} key - Klíč
 */
function removeFromStorage(key) {
    try {
        localStorage.removeItem(key);
        return true;
    } catch (e) {
        console.error('Storage error:', e);
        return false;
    }
}

// ===== COOKIES =====

/**
 * Nastaví cookie
 * @param {string} name - Název
 * @param {string} value - Hodnota
 * @param {number} days - Počet dní
 */
function setCookie(name, value, days = 30) {
    const date = new Date();
    date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
    const expires = `expires=${date.toUTCString()}`;
    document.cookie = `${name}=${value};${expires};path=/;SameSite=Strict`;
}

/**
 * Získá cookie
 * @param {string} name - Název
 * @returns {string} Hodnota
 */
function getCookie(name) {
    const nameEQ = name + "=";
    const ca = document.cookie.split(';');
    for (let i = 0; i < ca.length; i++) {
        let c = ca[i];
        while (c.charAt(0) === ' ') c = c.substring(1, c.length);
        if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
    }
    return null;
}

// ===== UI HELPERS =====

/**
 * Zobrazí notifikaci
 * @param {string} message - Zpráva
 * @param {string} type - Typ (success, error, warning, info)
 * @param {number} duration - Doba zobrazení v ms
 */
function showNotification(message, type = 'info', duration = 3000) {
    const notification = document.createElement('div');
    
    const colors = {
        success: 'bg-green-500',
        error: 'bg-red-500',
        warning: 'bg-yellow-500',
        info: 'bg-blue-500'
    };
    
    notification.className = `fixed top-4 right-4 px-6 py-4 text-white rounded-lg shadow-lg z-50 ${colors[type]} animate-slideIn`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.opacity = '0';
        setTimeout(() => notification.remove(), 300);
    }, duration);
}

/**
 * Zobrazí loading overlay
 * @param {boolean} show - Zobrazit/skrýt
 * @param {string} message - Zpráva
 */
function showLoading(show = true, message = 'Načítání...') {
    let overlay = document.getElementById('loading-overlay');
    
    if (show) {
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'loading-overlay';
            overlay.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
            overlay.innerHTML = `
                <div class="bg-white p-6 rounded-lg shadow-xl">
                    <div class="flex items-center gap-4">
                        <div class="loading-spinner"></div>
                        <span>${message}</span>
                    </div>
                </div>
            `;
            document.body.appendChild(overlay);
        }
    } else {
        if (overlay) {
            overlay.remove();
        }
    }
}

/**
 * Debounce funkce
 * @param {Function} func - Funkce
 * @param {number} wait - Doba čekání v ms
 * @returns {Function} Debounced funkce
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Throttle funkce
 * @param {Function} func - Funkce
 * @param {number} limit - Limit v ms
 * @returns {Function} Throttled funkce
 */
function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// ===== ANALYTICS =====

/**
 * Trackuje event v Google Analytics
 * @param {string} action - Akce
 * @param {string} category - Kategorie
 * @param {string} label - Label
 * @param {number} value - Hodnota
 */
function trackEvent(action, category = 'Hypotéka', label = null, value = null) {
    if (typeof gtag !== 'undefined') {
        gtag('event', action, {
            'event_category': category,
            'event_label': label,
            'value': value
        });
    }
}

// ===== EXPORT =====
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        formatCurrency,
        formatPercent,
        formatDate,
        validateEmail,
        validatePhone,
        validateRodneCislo,
        calculateMonthlyPayment,
        calculateDSTI,
        calculateLTV,
        calculateTotalPaid,
        calculateTotalInterest,
        parseAmount,
        saveToStorage,
        loadFromStorage,
        removeFromStorage,
        setCookie,
        getCookie,
        showNotification,
        showLoading,
        debounce,
        throttle,
        trackEvent
    };
}
