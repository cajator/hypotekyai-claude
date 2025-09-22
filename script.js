// script-v2.js - HypotekyAI - Vylepšená verze s opravami
'use strict';

// ===== KONFIGURACE =====
const CONFIG = {
    VERSION: '3.0.0',
    API: {
        CHAT: '/.netlify/functions/chat-v2',
        RATES: '/.netlify/functions/rates-v2'
    },
    DEBOUNCE_DELAY: 300,
    ANIMATION_SPEED: 300,
    AUTO_CALCULATE: true
};

// ===== GLOBÁLNÍ STAV =====
const AppState = {
    currentStep: 1,
    maxSteps: 5,
    currentMode: 'calculator',
    selectedIntent: '',
    chatContext: {
        hasGreeted: false,
        messageCount: 0
    },
    formData: {
        propertyValue: 5000000,
        ownResources: 1000000,
        loanAmount: 4000000,
        loanTerm: 25,
        fixation: 5,
        monthlyIncome: 60000,
        monthlyLiabilities: 0,
        ltv: 80,
        dsti: 0,
        monthlyPayment: 0
    },
    offers: [],
    selectedBank: null,
    isLoading: false
};

// ===== INICIALIZACE =====
document.addEventListener('DOMContentLoaded', function() {
    console.log('🏡 HypotekyAI v' + CONFIG.VERSION + ' - Inicializace...');
    
    try {
        initializeApp();
        setupEventListeners();
        setupSmoothScrolling();
        loadCurrentRates();
        startLiveCounter();
        setupChatEnhancements();
        
        // Automatický výpočet při načtení
        if (CONFIG.AUTO_CALCULATE) {
            setTimeout(() => {
                calculateAndFetchRates();
            }, 100);
        }
        
        console.log('✅ Aplikace připravena');
    } catch (error) {
        console.error('❌ Chyba při inicializaci:', error);
    }
});

// ===== HLAVNÍ FUNKCE =====
function initializeApp() {
    // Reset stavu
    AppState.currentStep = 1;
    AppState.currentMode = 'calculator';
    
    // Zobrazit první krok
    showStep(1);
    updateTimeline(1);
    updateNavigationButtons();
    
    // Nastavit výchozí mód
    setMode('calculator');
    
    // Načíst uložená data nebo použít demo
    loadSavedDataOrDemo();
    
    // Aktualizovat datum
    document.getElementById('last-updated').textContent = new Date().toLocaleDateString('cs-CZ');
}

function loadSavedDataOrDemo() {
    try {
        const saved = localStorage.getItem('hypotekaData');
        if (saved) {
            const data = JSON.parse(saved);
            AppState.formData = { ...AppState.formData, ...data };
        }
    } catch (e) {
        console.log('Using demo data');
    }
    
    // Vyplnit formulářové prvky
    Object.keys(AppState.formData).forEach(key => {
        const element = document.getElementById(key);
        if (element && AppState.formData[key]) {
            element.value = AppState.formData[key];
        }
    });
}

// ===== SMOOTH SCROLLING & ANCHORS =====
function setupSmoothScrolling() {
    // Oprava kotev
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

function scrollToElement(elementId, offset = 100) {
    const element = document.getElementById(elementId);
    if (element) {
        const y = element.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top: y, behavior: 'smooth' });
    }
}

// ===== EVENT LISTENERS =====
function setupEventListeners() {
    // Intent buttons
    document.querySelectorAll('.intent-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            selectIntent(this.dataset.intent);
        });
    });
    
    // Mode switcher
    document.querySelectorAll('[data-mode]').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            setMode(this.dataset.mode);
            scrollToElement('form-container');
        });
    });
    
    // Timeline steps
    document.querySelectorAll('.timeline-step').forEach((step, index) => {
        step.addEventListener('click', function(e) {
            e.preventDefault();
            const stepNum = index + 1;
            if (stepNum <= AppState.currentStep || stepNum === AppState.currentStep + 1) {
                goToStep(stepNum);
                scrollToElement('form-container');
            }
        });
    });
    
    // Navigation buttons
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    
    if (prevBtn) {
        prevBtn.addEventListener('click', (e) => {
            e.preventDefault();
            navigateStep(-1);
        });
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', (e) => {
            e.preventDefault();
            navigateStep(1);
        });
    }
    
    // Form inputs s okamžitým výpočtem
    const calculateInputs = ['propertyValue', 'ownResources', 'loanTerm', 'fixation', 'monthlyIncome', 'monthlyLiabilities'];
    calculateInputs.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            // Okamžitý výpočet při změně
            element.addEventListener('input', () => {
                calculateAndFetchRates();
            });
            
            // Formátování při opuštění pole
            element.addEventListener('blur', () => {
                if (id === 'propertyValue' || id === 'ownResources' || id === 'monthlyIncome') {
                    formatInputValue(element);
                }
            });
        }
    });
    
    // Consultation buttons
    document.querySelectorAll('.consultation-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            goToStep(5);
            scrollToElement('section-5');
        });
    });
    
    // Chat enhancements
    setupChatEventListeners();
    
    // Lead form
    const leadForm = document.getElementById('lead-form');
    if (leadForm) {
        leadForm.addEventListener('submit', handleFormSubmit);
    }
}

// ===== CHAT ENHANCEMENTS =====
function setupChatEnhancements() {
    // Přidat mini kalkulačku do chatu
    const chatWindow = document.getElementById('chat-window');
    if (!chatWindow) return;
    
    // Vytvořit mini kalkulačku
    const miniCalc = document.createElement('div');
    miniCalc.id = 'mini-calculator';
    miniCalc.className = 'hidden p-4 bg-blue-50 rounded-lg mb-4';
    miniCalc.innerHTML = `
        <h4 class="font-bold text-gray-800 mb-3">🧮 Rychlá kalkulačka</h4>
        <div class="grid grid-cols-2 gap-3">
            <div>
                <label class="text-xs text-gray-600">Cena nemovitosti</label>
                <input type="text" id="mini-price" class="w-full px-2 py-1 border rounded text-sm" placeholder="5000000">
            </div>
            <div>
                <label class="text-xs text-gray-600">Vlastní zdroje</label>
                <input type="text" id="mini-own" class="w-full px-2 py-1 border rounded text-sm" placeholder="1000000">
            </div>
        </div>
        <button id="mini-calc-btn" class="mt-3 w-full bg-blue-500 text-white py-2 rounded text-sm hover:bg-blue-600">
            Spočítat splátku
        </button>
        <div id="mini-result" class="mt-3 p-3 bg-white rounded text-sm hidden"></div>
    `;
    
    const chatSuggestions = document.getElementById('chat-suggestions');
    if (chatSuggestions) {
        chatSuggestions.parentNode.insertBefore(miniCalc, chatSuggestions);
    }
    
    // Event listener pro mini kalkulačku
    const miniCalcBtn = document.getElementById('mini-calc-btn');
    if (miniCalcBtn) {
        miniCalcBtn.addEventListener('click', calculateMiniCalc);
    }
}

function calculateMiniCalc() {
    const price = parseAmount(document.getElementById('mini-price').value) || 5000000;
    const own = parseAmount(document.getElementById('mini-own').value) || 1000000;
    const loan = price - own;
    const rate = 4.39;
    const term = 25;
    
    const monthlyRate = rate / 100 / 12;
    const n = term * 12;
    const payment = loan * (monthlyRate * Math.pow(1 + monthlyRate, n)) / 
                   (Math.pow(1 + monthlyRate, n) - 1);
    
    const resultDiv = document.getElementById('mini-result');
    if (resultDiv) {
        resultDiv.innerHTML = `
            <strong>Výsledek:</strong><br>
            Úvěr: ${formatCurrency(loan)} Kč<br>
            Splátka: <strong class="text-blue-600">${formatCurrency(Math.round(payment))} Kč/měs</strong><br>
            LTV: ${((loan/price)*100).toFixed(0)}%
        `;
        resultDiv.classList.remove('hidden');
    }
    
    // Přidat zprávu do chatu
    addChatMessage(`Spočítal jsem orientační splátku: **${formatCurrency(Math.round(payment))} Kč měsíčně** pro úvěr ${formatCurrency(loan)} Kč. Pro přesnou nabídku od bank doporučuji konzultaci.`, 'ai');
}

function setupChatEventListeners() {
    const chatSend = document.getElementById('chat-send');
    const chatInput = document.getElementById('chat-input');
    
    if (chatSend) {
        chatSend.addEventListener('click', sendChatMessage);
    }
    
    if (chatInput) {
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendChatMessage();
            }
        });
    }
}

// ===== NAVIGACE =====
function selectIntent(intent) {
    AppState.selectedIntent = intent;
    AppState.formData.intent = intent;
    
    // Update UI
    document.querySelectorAll('.intent-btn').forEach(btn => {
        const isSelected = btn.dataset.intent === intent;
        btn.classList.toggle('selected', isSelected);
        btn.classList.toggle('border-blue-500', isSelected);
        btn.classList.toggle('bg-blue-50', isSelected);
    });
    
    // Auto navigate to next step
    setTimeout(() => {
        navigateStep(1);
    }, 300);
}

function navigateStep(direction) {
    const newStep = AppState.currentStep + direction;
    
    if (newStep < 1 || newStep > AppState.maxSteps) {
        return;
    }
    
    // Validace před přechodem na další krok
    if (direction > 0 && !validateStep(AppState.currentStep)) {
        return;
    }
    
    goToStep(newStep);
}

function goToStep(step) {
    if (step < 1 || step > AppState.maxSteps) return;
    
    AppState.currentStep = step;
    
    showStep(step);
    updateTimeline(step);
    updateNavigationButtons();
    
    // Scroll to form with offset for header
    setTimeout(() => {
        scrollToElement(`section-${step}`, 80);
    }, 100);
    
    // Load offers when reaching step 4
    if (step === 4) {
        // Always recalculate when entering step 4
        calculateAndFetchRates().then(() => {
            if (AppState.offers && AppState.offers.length > 0) {
                displayOffers(AppState.offers);
            } else {
                createMockOffers();
            }
        });
    }
}

// ===== KALKULACE =====
async function calculateAndFetchRates() {
    // Parse values
    const propertyValue = parseAmount(document.getElementById('propertyValue')?.value) || AppState.formData.propertyValue;
    const ownResources = parseAmount(document.getElementById('ownResources')?.value) || AppState.formData.ownResources;
    const loanTerm = parseInt(document.getElementById('loanTerm')?.value) || AppState.formData.loanTerm;
    const fixation = parseInt(document.getElementById('fixation')?.value) || AppState.formData.fixation;
    const monthlyIncome = parseAmount(document.getElementById('monthlyIncome')?.value) || AppState.formData.monthlyIncome;
    const monthlyLiabilities = parseAmount(document.getElementById('monthlyLiabilities')?.value) || 0;
    
    // Update state
    AppState.formData = {
        ...AppState.formData,
        propertyValue,
        ownResources,
        loanTerm,
        fixation,
        monthlyIncome,
        monthlyLiabilities
    };
    
    if (!propertyValue) return;
    
    const loanAmount = Math.max(0, propertyValue - ownResources);
    const ltv = propertyValue > 0 ? (loanAmount / propertyValue * 100) : 0;
    
    AppState.formData.loanAmount = loanAmount;
    AppState.formData.ltv = ltv;
    
    // Update displays
    updateDisplay('loan-amount-display', formatCurrency(loanAmount) + ' Kč');
    updateDisplay('ltv-display', ltv.toFixed(0) + '%');
    
    // Quick calculation for immediate feedback
    const quickRate = getQuickRate(ltv, fixation);
    const quickPayment = calculateMonthlyPayment(loanAmount, quickRate, loanTerm);
    
    AppState.formData.monthlyPayment = quickPayment;
    updateDisplay('monthly-payment-display', formatCurrency(quickPayment) + ' Kč');
    
    // DSTI calculation
    if (monthlyIncome > 0) {
        const dsti = ((quickPayment + monthlyLiabilities) / monthlyIncome * 100);
        AppState.formData.dsti = dsti;
        updateDisplay('dsti-display', dsti.toFixed(0) + '%');
        updateDSTIIndicator(dsti);
    }
    
    // Try to fetch real offers
    try {
        const response = await fetch(`${CONFIG.API.RATES}?endpoint=calculate&amount=${loanAmount}&value=${propertyValue}&term=${loanTerm}&fixation=${fixation}&income=${monthlyIncome}`);
        
        if (response.ok) {
            const data = await response.json();
            if (data.offers && data.offers.length > 0) {
                AppState.offers = data.offers;
                
                if (AppState.currentStep === 4) {
                    displayOffers(data.offers);
                }
            }
        }
    } catch (error) {
        console.log('Using mock data');
        createMockOffers();
    }
    
    // Save data
    saveData();
}

function getQuickRate(ltv, fixation) {
    const baseRates = {
        1: 5.09,
        3: 4.39,
        5: 4.19,
        7: 4.29,
        10: 4.49
    };
    
    let rate = baseRates[fixation] || 4.39;
    
    // LTV adjustments
    if (ltv > 90) rate += 0.5;
    else if (ltv > 80) rate += 0.2;
    else if (ltv < 70) rate -= 0.1;
    
    return rate;
}

// ===== MOCK DATA =====
function createMockOffers() {
    const loanAmount = AppState.formData.loanAmount;
    const loanTerm = AppState.formData.loanTerm;
    const ltv = AppState.formData.ltv;
    const monthlyIncome = AppState.formData.monthlyIncome;
    
    const baseRate = getQuickRate(ltv, AppState.formData.fixation);
    
    const mockOffers = [
        {
            bankId: 'bank-a',
            bankName: 'Přední banka A',
            bankLogo: '🏦',
            rate: baseRate - 0.2,
            monthlyPayment: calculateMonthlyPayment(loanAmount, baseRate - 0.2, loanTerm),
            totalPaid: calculateMonthlyPayment(loanAmount, baseRate - 0.2, loanTerm) * loanTerm * 12,
            totalInterest: (calculateMonthlyPayment(loanAmount, baseRate - 0.2, loanTerm) * loanTerm * 12) - loanAmount,
            ltv: ltv.toFixed(1),
            dsti: monthlyIncome ? ((calculateMonthlyPayment(loanAmount, baseRate - 0.2, loanTerm) / monthlyIncome) * 100).toFixed(1) : null,
            bestFor: 'Nejnižší sazba',
            features: ['Rychlé vyřízení', 'Online proces', 'Bez poplatků']
        },
        {
            bankId: 'bank-b',
            bankName: 'Velká banka B',
            bankLogo: '🏛️',
            rate: baseRate,
            monthlyPayment: calculateMonthlyPayment(loanAmount, baseRate, loanTerm),
            totalPaid: calculateMonthlyPayment(loanAmount, baseRate, loanTerm) * loanTerm * 12,
            totalInterest: (calculateMonthlyPayment(loanAmount, baseRate, loanTerm) * loanTerm * 12) - loanAmount,
            ltv: ltv.toFixed(1),
            dsti: monthlyIncome ? ((calculateMonthlyPayment(loanAmount, baseRate, loanTerm) / monthlyIncome) * 100).toFixed(1) : null,
            bestFor: 'Rychlé schválení',
            features: ['100% LTV možné', 'Flexibilní splácení', 'Osobní přístup']
        },
        {
            bankId: 'bank-c',
            bankName: 'Online banka C',
            bankLogo: '💻',
            rate: baseRate + 0.1,
            monthlyPayment: calculateMonthlyPayment(loanAmount, baseRate + 0.1, loanTerm),
            totalPaid: calculateMonthlyPayment(loanAmount, baseRate + 0.1, loanTerm) * loanTerm * 12,
            totalInterest: (calculateMonthlyPayment(loanAmount, baseRate + 0.1, loanTerm) * loanTerm * 12) - loanAmount,
            ltv: ltv.toFixed(1),
            dsti: monthlyIncome ? ((calculateMonthlyPayment(loanAmount, baseRate + 0.1, loanTerm) / monthlyIncome) * 100).toFixed(1) : null,
            bestFor: '100% online',
            features: ['Digitální proces', 'Bez papírování', 'Rychlá odpověď']
        }
    ];
    
    AppState.offers = mockOffers;
    
    if (AppState.currentStep === 4) {
        displayOffers(mockOffers);
    }
}

// ===== DISPLAY FUNKCE =====
function displayOffers(offers) {
    const container = document.getElementById('bank-offers');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (!offers || offers.length === 0) {
        container.innerHTML = '<div class="col-span-3 text-center text-gray-600 py-8">Načítám nabídky bank...</div>';
        setTimeout(() => createMockOffers(), 1000);
        return;
    }
    
    offers.slice(0, 3).forEach((offer, index) => {
        const card = document.createElement('div');
        card.className = 'bank-offer-card p-6 bg-white rounded-xl text-center transition-all hover:shadow-xl border-2';
        
        if (index === 0) {
            card.className += ' border-green-500 shadow-lg transform scale-105';
        } else {
            card.className += ' border-gray-200';
        }
        
        card.innerHTML = `
            <div class="text-4xl mb-3">${offer.bankLogo || '🏦'}</div>
            <h3 class="text-xl font-bold text-gray-800 mb-3">${offer.bankName}</h3>
            <div class="mb-4">
                <p class="text-3xl font-bold text-blue-600">${offer.rate.toFixed(2)}%</p>
                <p class="text-sm text-gray-600">úroková sazba</p>
            </div>
            <div class="mb-4">
                <p class="text-2xl font-bold text-gray-800">${formatCurrency(offer.monthlyPayment)} Kč</p>
                <p class="text-sm text-gray-600">měsíční splátka</p>
            </div>
            <div class="border-t pt-4 mb-4">
                <div class="text-sm text-gray-600">
                    <p>Celkem zaplatíte: <span class="font-semibold">${formatCurrency(offer.totalPaid)} Kč</span></p>
                    <p>Přeplatek: <span class="font-semibold">${formatCurrency(offer.totalInterest)} Kč</span></p>
                </div>
            </div>
            ${offer.features ? `
                <div class="mb-4 space-y-1">
                    ${offer.features.map(f => `<div class="text-xs text-gray-500">✓ ${f}</div>`).join('')}
                </div>
            ` : ''}
            ${index === 0 ? '<div class="mb-3"><span class="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-bold">✓ DOPORUČUJEME</span></div>' : ''}
            <button onclick="selectBankAndConsult('${offer.bankId}')" class="consultation-btn w-full px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition font-semibold">
                Chci tuto nabídku
            </button>
        `;
        
        container.appendChild(card);
    });
    
    // Update summary
    updateSummary(offers[0]);
    
    // Create chart
    if (offers[0]) {
        setTimeout(() => {
            createChart(AppState.formData.loanAmount, AppState.formData.loanTerm, offers[0].rate);
        }, 100);
    }
}

function updateSummary(offer) {
    if (!offer) return;
    
    updateDisplay('summary-loan', formatCurrency(AppState.formData.loanAmount) + ' Kč');
    updateDisplay('summary-payment', formatCurrency(offer.monthlyPayment) + ' Kč');
    updateDisplay('summary-interest', formatCurrency(offer.totalInterest) + ' Kč');
}

// ===== CHAT FUNKCE =====
async function sendChatMessage() {
    const input = document.getElementById('chat-input');
    const message = input?.value.trim();
    
    if (!message) return;
    
    // Clear input
    input.value = '';
    
    // Add user message
    addChatMessage(message, 'user');
    
    // Show typing indicator
    showTypingIndicator();
    
    // Připravit kontext
    const context = {
        ...AppState.formData,
        ...AppState.chatContext,
        messageCount: AppState.chatContext.messageCount + 1
    };
    
    try {
        const response = await fetch(CONFIG.API.CHAT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                message: message,
                context: context
            })
        });
        
        const data = await response.json();
        hideTypingIndicator();
        
        // Update context
        if (data.context) {
            AppState.chatContext = { ...AppState.chatContext, ...data.context };
        }
        
        // Add AI response
        addChatMessage(data.response || 'Zkuste to prosím znovu.', 'ai');
        
        // Show mini calculator if needed
        if (data.showCalculator) {
            document.getElementById('mini-calculator')?.classList.remove('hidden');
        }
        
        // Update suggestions
        if (data.suggestions) {
            updateChatSuggestions(data.suggestions);
        }
        
        // Show consultation CTA if needed
        if (data.showConsultation) {
            addConsultationCTA();
        }
        
    } catch (error) {
        console.error('Chat error:', error);
        hideTypingIndicator();
        
        // Fallback response
        const fallbackResponse = getLocalChatResponse(message);
        addChatMessage(fallbackResponse, 'ai');
        
        // Always show consultation option
        addConsultationCTA();
    }
    
    AppState.chatContext.messageCount++;
}

function addChatMessage(text, sender) {
    const chatWindow = document.getElementById('chat-window');
    if (!chatWindow) return;
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-message p-4 rounded-lg mb-4 ${
        sender === 'user' 
            ? 'bg-blue-500 text-white ml-auto max-w-xs' 
            : 'bg-gray-100 text-gray-800 mr-auto max-w-md'
    }`;
    
    if (sender === 'ai') {
        // Parse markdown
        text = text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\n/g, '<br>');
        
        messageDiv.innerHTML = `
            <div class="flex items-start gap-3">
                <span class="text-2xl flex-shrink-0">🤖</span>
                <div>${text}</div>
            </div>
        `;
    } else {
        messageDiv.textContent = text;
    }
    
    chatWindow.appendChild(messageDiv);
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

function addConsultationCTA() {
    const chatWindow = document.getElementById('chat-window');
    if (!chatWindow || document.getElementById('chat-consultation-cta')) return;
    
    const ctaDiv = document.createElement('div');
    ctaDiv.id = 'chat-consultation-cta';
    ctaDiv.className = 'p-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg mb-4';
    ctaDiv.innerHTML = `
        <h4 class="font-bold mb-2">💡 Získejte osobní nabídku</h4>
        <p class="text-sm mb-3">Nechte si připravit nabídky na míru od našich specialistů</p>
        <button onclick="goToStep(5); scrollToElement('section-5');" class="w-full bg-white text-blue-600 font-bold py-2 rounded hover:bg-gray-100 transition">
            Chci nezávaznou konzultaci →
        </button>
    `;
    
    chatWindow.appendChild(ctaDiv);
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

function updateChatSuggestions(suggestions) {
    const container = document.getElementById('chat-suggestions');
    if (!container) return;
    
    container.innerHTML = '';
    suggestions.forEach(suggestion => {
        const btn = document.createElement('button');
        btn.className = 'px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-blue-50 hover:border-blue-500 transition text-sm';
        btn.textContent = suggestion;
        btn.onclick = () => {
            document.getElementById('chat-input').value = suggestion;
            sendChatMessage();
        };
        container.appendChild(btn);
    });
}

function getLocalChatResponse(message) {
    const msg = message.toLowerCase();
    
    // Inteligentní odpovědi podle kontextu
    if (AppState.formData.propertyValue && AppState.formData.monthlyPayment) {
        return `Na základě vašich údajů (úvěr ${formatCurrency(AppState.formData.loanAmount)} Kč) bude měsíční splátka přibližně **${formatCurrency(AppState.formData.monthlyPayment)} Kč**. Pro přesnou nabídku od konkrétních bank doporučuji konzultaci s naším specialistou.`;
    }
    
    if (msg.includes('sazb') || msg.includes('úrok')) {
        return 'Aktuální sazby se pohybují od **4.09%** (5letá fixace). Konkrétní sazba závisí na vaší bonitě a výši vlastních zdrojů. Chcete spočítat vaši splátku?';
    }
    
    return 'Rád vám pomohu s hypotékou. Můžete mi říct cenu nemovitosti a kolik máte vlastních zdrojů? Nebo rovnou využijte naši kalkulačku výše.';
}

// ===== HELPER FUNKCE =====
function calculateMonthlyPayment(principal, annualRate, years) {
    if (principal <= 0) return 0;
    
    const monthlyRate = annualRate / 100 / 12;
    const n = years * 12;
    
    if (monthlyRate === 0) return principal / n;
    
    return principal * (monthlyRate * Math.pow(1 + monthlyRate, n)) / 
           (Math.pow(1 + monthlyRate, n) - 1);
}

function parseAmount(value) {
    if (!value) return 0;
    
    value = value.toString().toLowerCase().replace(/\s/g, '');
    
    // Handle percentage
    if (value.includes('%')) {
        const percentage = parseFloat(value.replace('%', ''));
        const propertyValue = AppState.formData.propertyValue;
        return propertyValue * (percentage / 100);
    }
    
    // Handle shortcuts
    if (value.includes('m')) {
        return parseFloat(value.replace(/[^\d.]/g, '')) * 1000000;
    }
    if (value.includes('k')) {
        return parseFloat(value.replace(/[^\d.]/g, '')) * 1000;
    }
    
    // Parse normal number
    return parseInt(value.replace(/\D/g, '')) || 0;
}

function formatCurrency(amount) {
    return Math.round(amount).toLocaleString('cs-CZ');
}

function formatInputValue(input) {
    const value = parseAmount(input.value);
    if (value > 0) {
        input.value = formatCurrency(value);
    }
}

function updateDisplay(id, value) {
    const element = document.getElementById(id);
    if (element) {
        element.textContent = value;
    }
}

function updateDSTIIndicator(dsti) {
    const dstiResult = document.getElementById('dsti-result');
    const dstiTip = document.getElementById('dsti-tip');
    
    if (dstiResult) {
        dstiResult.classList.remove('hidden');
    }
    
    if (dstiTip) {
        if (dsti < 40) {
            dstiTip.textContent = 'Výborná bonita! Získáte nejlepší podmínky.';
            dstiTip.className = 'text-sm mt-2 text-green-600';
        } else if (dsti < 45) {
            dstiTip.textContent = 'Dobrá bonita. Splňujete podmínky většiny bank.';
            dstiTip.className = 'text-sm mt-2 text-blue-600';
        } else if (dsti < 50) {
            dstiTip.textContent = 'Hraniční hodnota. Doporučujeme konzultaci.';
            dstiTip.className = 'text-sm mt-2 text-yellow-600';
        } else {
            dstiTip.textContent = 'Překračuje limit ČNB! Nutná optimalizace.';
            dstiTip.className = 'text-sm mt-2 text-red-600';
        }
    }
}

function showTypingIndicator() {
    const chatWindow = document.getElementById('chat-window');
    if (!chatWindow) return;
    
    const indicator = document.createElement('div');
    indicator.id = 'typing-indicator';
    indicator.className = 'bg-gray-100 p-3 rounded-lg max-w-xs mr-auto mb-4';
    indicator.innerHTML = '🤖 Přemýšlím...';
    
    chatWindow.appendChild(indicator);
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

function hideTypingIndicator() {
    document.getElementById('typing-indicator')?.remove();
}

function showAlert(message) {
    const alert = document.createElement('div');
    alert.className = 'fixed top-4 right-4 px-6 py-4 bg-red-500 text-white rounded-lg shadow-lg z-50';
    alert.textContent = message;
    
    document.body.appendChild(alert);
    
    setTimeout(() => {
        alert.style.opacity = '0';
        setTimeout(() => alert.remove(), 300);
    }, 3000);
}

function saveData() {
    try {
        localStorage.setItem('hypotekaData', JSON.stringify(AppState.formData));
    } catch (e) {
        console.error('Cannot save data:', e);
    }
}

// ===== MODE SWITCHING =====
function setMode(mode) {
    AppState.currentMode = mode;
    
    // Update buttons
    document.querySelectorAll('[data-mode]').forEach(btn => {
        const isActive = btn.dataset.mode === mode;
        
        if (btn.dataset.mode === 'calculator') {
            btn.classList.toggle('border-blue-500', isActive);
            btn.classList.toggle('text-blue-600', isActive);
            btn.classList.toggle('border-transparent', !isActive);
            btn.classList.toggle('text-gray-500', !isActive);
        } else {
            btn.classList.toggle('border-green-500', isActive);
            btn.classList.toggle('text-green-600', isActive);
            btn.classList.toggle('border-transparent', !isActive);
            btn.classList.toggle('text-gray-500', !isActive);
        }
    });
    
    // Update content
    document.getElementById('calculator-mode')?.classList.toggle('hidden', mode !== 'calculator');
    document.getElementById('ai-mode')?.classList.toggle('hidden', mode !== 'ai');
    
    // Initialize chat if switching to AI mode
    if (mode === 'ai') {
        initializeChat();
    }
}

function initializeChat() {
    const chatWindow = document.getElementById('chat-window');
    if (!chatWindow || chatWindow.querySelector('.chat-message')) return;
    
    // Welcome message based on context
    let welcomeMessage = '';
    if (AppState.formData.propertyValue && AppState.formData.monthlyPayment) {
        welcomeMessage = `Vidím, že už máte vypočítanou hypotéku na ${formatCurrency(AppState.formData.loanAmount)} Kč se splátkou ${formatCurrency(AppState.formData.monthlyPayment)} Kč. Jak vám mohu dále pomoci?`;
    } else {
        welcomeMessage = 'Vítejte! Jsem váš hypoteční poradce. Pomohu vám najít nejlepší hypotéku. Co vás zajímá?';
    }
    
    addChatMessage(welcomeMessage, 'ai');
    
    // Add initial suggestions
    updateChatSuggestions([
        'Chci nejlepší nabídku',
        'Kolik si můžu půjčit?',
        'Jaké jsou sazby?',
        'Potřebuji konzultaci'
    ]);
}

// ===== VALIDATION =====
function validateStep(step) {
    switch(step) {
        case 1:
            if (!AppState.selectedIntent) {
                showAlert('Prosím vyberte, co plánujete');
                return false;
            }
            break;
            
        case 2:
            if (!AppState.formData.propertyValue || AppState.formData.propertyValue <= 0) {
                showAlert('Prosím vyplňte cenu nemovitosti');
                document.getElementById('propertyValue')?.focus();
                return false;
            }
            if (AppState.formData.loanAmount <= 0) {
                showAlert('Výše úvěru musí být větší než 0');
                document.getElementById('ownResources')?.focus();
                return false;
            }
            break;
            
        case 3:
            if (!AppState.formData.monthlyIncome || AppState.formData.monthlyIncome <= 0) {
                showAlert('Prosím vyplňte váš měsíční příjem');
                document.getElementById('monthlyIncome')?.focus();
                return false;
            }
            break;
    }
    
    return true;
}

// ===== FORM HANDLING =====
async function handleFormSubmit(e) {
    e.preventDefault();
    
    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    
    // Show loading state
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="loading-spinner"></span> Odesílám...';
    }
    
    // Simulate submission
    setTimeout(() => {
        form.classList.add('hidden');
        const success = document.getElementById('form-success');
        if (success) {
            success.classList.remove('hidden');
        }
    }, 1500);
}

// ===== CHART =====
function createChart(loanAmount, loanTerm, interestRate) {
    const canvas = document.getElementById('loanChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    // Destroy existing chart
    if (window.loanChart && typeof window.loanChart.destroy === 'function') {
        window.loanChart.destroy();
    }
    
    // Calculate data
    const labels = [];
    const remainingData = [];
    const monthlyPayment = calculateMonthlyPayment(loanAmount, interestRate, loanTerm);
    let balance = loanAmount;
    const monthlyRate = interestRate / 100 / 12;
    
    for (let year = 0; year <= Math.min(loanTerm, 30); year++) {
        labels.push(year === 0 ? 'Start' : `${year}. rok`);
        remainingData.push(Math.round(balance));
        
        if (year > 0) {
            for (let month = 1; month <= 12; month++) {
                if (balance > 0) {
                    const interestPayment = balance * monthlyRate;
                    const principalPayment = Math.min(monthlyPayment - interestPayment, balance);
                    balance -= principalPayment;
                }
            }
        }
    }
    
    // Create chart
    window.loanChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Zůstatek úvěru',
                data: remainingData,
                borderColor: '#2563eb',
                backgroundColor: 'rgba(37, 99, 235, 0.1)',
                borderWidth: 2,
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            if (value >= 1000000) {
                                return (value / 1000000).toFixed(1) + ' mil. Kč';
                            }
                            return formatCurrency(value) + ' Kč';
                        }
                    }
                }
            }
        }
    });
}

// ===== LIVE COUNTER =====
function startLiveCounter() {
    const counter = document.getElementById('live-counter');
    if (!counter) return;
    
    const updateCounter = () => {
        const count = 12 + Math.floor(Math.random() * 8);
        counter.innerHTML = `${count} lidí právě počítá`;
    };
    
    updateCounter();
    setInterval(updateCounter, 5000);
}

// ===== PUBLIC API =====
window.selectBankAndConsult = function(bankId) {
    AppState.selectedBank = bankId;
    goToStep(5);
    scrollToElement('section-5');
};

window.goToStep = goToStep;
window.scrollToElement = scrollToElement;
