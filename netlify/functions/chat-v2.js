// netlify/functions/chat-v2.js
// Vylepšená serverless funkce pro AI chat s integrovanou kalkulačkou

// Kontext pro různé situace
const CHAT_CONTEXTS = {
    GREETING_FIRST: [
        "Vítejte! Jsem váš hypoteční poradce. Jak vám mohu pomoci?",
        "Dobrý den! Pomohu vám najít nejlepší hypotéku. Co vás zajímá?",
        "Zdravím! Specializuji se na hypotéky. S čím potřebujete poradit?"
    ],
    GREETING_WITH_DATA: [
        "Vidím, že už máte nějaké údaje vyplněné. Pojďme je probrat!",
        "Skvěle! Podle vašich údajů vám mohu doporučit nejlepší řešení.",
        "Výborně, mám zde vaše parametry. Analyzujme možnosti."
    ],
    NO_DATA: [
        "Pro přesný výpočet potřebuji znát několik údajů. Mohu vás provést?",
        "Rád vám pomohu! Začněme základními informacemi o vaší situaci.",
        "Pojďme společně projít vaše možnosti. Jaká je cena nemovitosti?"
    ]
};

// Rychlá kalkulačka v chatu
function quickCalculator(propertyValue, ownResources, term = 25, rate = 4.39) {
    const loanAmount = propertyValue - ownResources;
    const monthlyRate = rate / 100 / 12;
    const n = term * 12;
    const monthlyPayment = loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, n)) / 
                          (Math.pow(1 + monthlyRate, n) - 1);
    const ltv = (loanAmount / propertyValue) * 100;
    
    return {
        loanAmount,
        monthlyPayment: Math.round(monthlyPayment),
        ltv: ltv.toFixed(1),
        rate
    };
}

// Inteligentní rozpoznání kontextu
function analyzeContext(message, userData) {
    const msg = message.toLowerCase();
    
    // Detekce záměru
    const intents = {
        calculation: msg.includes('kolik') || msg.includes('spočít') || msg.includes('vypočít'),
        rates: msg.includes('sazb') || msg.includes('úrok'),
        dsti: msg.includes('dsti') || msg.includes('bonit'),
        documents: msg.includes('dokument') || msg.includes('doklad'),
        process: msg.includes('proces') || msg.includes('dlouho'),
        consultation: msg.includes('schůzk') || msg.includes('konzultac') || msg.includes('porad'),
        refinancing: msg.includes('refinanc'),
        specific_amount: /\d{6,}/.test(msg), // Detekce částek
        greeting: msg.includes('dobr') || msg.includes('ahoj') || msg.includes('zdravím')
    };
    
    return intents;
}

// Generování personalizované odpovědi
function generateResponse(message, context, intents) {
    let response = "";
    let suggestions = [];
    let showCalculator = false;
    let showConsultation = false;
    
    // První pozdrav
    if (intents.greeting && !context.hasGreeted) {
        if (context.hasData) {
            response = CHAT_CONTEXTS.GREETING_WITH_DATA[Math.floor(Math.random() * CHAT_CONTEXTS.GREETING_WITH_DATA.length)];
        } else {
            response = CHAT_CONTEXTS.GREETING_FIRST[Math.floor(Math.random() * CHAT_CONTEXTS.GREETING_FIRST.length)];
        }
        context.hasGreeted = true;
    }
    
    // Kalkulace
    if (intents.calculation || intents.specific_amount) {
        showCalculator = true;
        
        if (context.propertyValue && context.ownResources) {
            const calc = quickCalculator(context.propertyValue, context.ownResources);
            response = `Na základě vašich údajů:
            
**Výše úvěru:** ${(calc.loanAmount / 1000000).toFixed(2)} mil. Kč
**Měsíční splátka:** ${calc.monthlyPayment.toLocaleString('cs-CZ')} Kč
**LTV:** ${calc.ltv}%

Toto je orientační výpočet. Pro přesnou nabídku doporučuji konzultaci s našim specialistou.`;
            showConsultation = true;
        } else {
            response = "Použijte rychlou kalkulačku níže, nebo mi řekněte parametry:";
        }
        
        suggestions = ["Chci konzultaci", "Změnit parametry", "Jaké jsou podmínky?"];
    }
    
    // Sazby
    else if (intents.rates) {
        response = `**Aktuální orientační sazby (leden 2025):**

📊 **Podle fixace:**
• 1 rok: od 4.89%
• 3 roky: od 4.29%
• 5 let: od 4.09% (nejoblíbenější)
• 7 let: od 4.19%
• 10 let: od 4.39%

Konkrétní sazba závisí na:
✓ Výši vlastních zdrojů (LTV)
✓ Bonitě (DSTI)
✓ Vybrané bance

Pro váš konkrétní případ získáte nabídku do 24 hodin.`;
        showConsultation = true;
        suggestions = ["Chci nabídku", "Spočítat splátku", "Co je LTV?"];
    }
    
    // DSTI
    else if (intents.dsti) {
        response = `**DSTI (Debt Service to Income)** = poměr splátek k příjmu

📈 **Limity:**
• Do 40% - výborná bonita ✅
• 40-45% - dobrá bonita ⚠️
• 45-50% - hraniční (limit ČNB)
• Nad 50% - úvěr nebude schválen ❌`;
        
        if (context.monthlyIncome && context.monthlyPayment) {
            const dsti = (context.monthlyPayment / context.monthlyIncome * 100).toFixed(1);
            response += `

**Vaše DSTI:** ${dsti}%`;
            
            if (dsti < 40) {
                response += " - Výborně! Máte skvělou bonitu.";
            } else if (dsti < 50) {
                response += " - V pořádku, splňujete podmínky.";
            } else {
                response += " - Překračuje limit! Musíte snížit úvěr nebo zvýšit příjem.";
                showConsultation = true;
            }
        }
        
        suggestions = ["Jak zlepšit DSTI?", "Kalkulačka", "Poradit se"];
    }
    
    // Dokumenty
    else if (intents.documents) {
        response = `**Potřebné dokumenty:**

📄 **Základní:**
• Občanský průkaz
• Potvrzení o příjmu (3 měsíce)
• Výpisy z účtu (3-6 měsíců)

📑 **Podle situace:**
• Pracovní smlouva
• Daňové přiznání (OSVČ)
• Kupní smlouva
• Odhad nemovitosti

Vše vám pomůžeme připravit. Získáte checklist na míru.`;
        showConsultation = true;
        suggestions = ["Objednat konzultaci", "Jsem OSVČ", "Mám vše"];
    }
    
    // Konzultace
    else if (intents.consultation) {
        response = `**Objednejte si ZDARMA nezávaznou konzultaci:**

✅ Analýza vaší situace
✅ Srovnání nabídek bank
✅ Vyřízení hypotéky
✅ Právní servis

**Jak to funguje:**
1. Vyplňte kontakt
2. Do 24h vám zavoláme
3. Připravíme nabídky
4. Vyřídíme vše za vás`;
        showConsultation = true;
        suggestions = ["Objednat hned", "Více informací", "Zavolat"];
    }
    
    // Default
    else {
        response = `Pomohu vám s hypotékou. Co vás zajímá?

**Mohu vám:**
• Spočítat splátku
• Ukázat aktuální sazby
• Vysvětlit podmínky
• Zařídit konzultaci`;
        
        suggestions = ["Kolik si můžu půjčit?", "Jaké jsou sazby?", "Chci konzultaci", "Co je DSTI?"];
    }
    
    return {
        response,
        suggestions,
        showCalculator,
        showConsultation
    };
}

// Hlavní handler
export default async (request, context) => {
    const headers = {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS'
    };

    // Handle preflight
    if (request.method === 'OPTIONS') {
        return new Response(null, { status: 200, headers });
    }

    // Only POST allowed
    if (request.method !== 'POST') {
        return new Response(JSON.stringify({ 
            error: 'Method not allowed' 
        }), { 
            status: 405, 
            headers 
        });
    }

    try {
        const { message, context: userContext } = await request.json();

        if (!message) {
            return new Response(JSON.stringify({ 
                error: 'Message is required' 
            }), { 
                status: 400, 
                headers 
            });
        }

        // Analyzovat kontext
        const intents = analyzeContext(message, userContext);
        
        // Připravit kontext dat
        const contextData = {
            hasData: userContext && (userContext.propertyValue || userContext.loanAmount),
            hasGreeted: userContext?.hasGreeted || false,
            ...userContext
        };
        
        // Generovat odpověď
        const result = generateResponse(message, contextData, intents);
        
        // Pokud je API klíč, zkusit Gemini
        const apiKey = process.env.GEMINI_API_KEY;
        
        if (apiKey && !result.response) {
            try {
                const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
                
                const systemPrompt = `Jsi profesionální hypoteční poradce. 
                Odpovídej stručně (max 5 vět), přátelsky a konkrétně.
                Vždy nabídni konzultaci když je to relevantní.
                Kontext: ${JSON.stringify(contextData)}`;
                
                const payload = {
                    contents: [{
                        parts: [{
                            text: `${systemPrompt}\n\nKlient: ${message}\n\nOdpověz:`
                        }]
                    }],
                    generationConfig: {
                        temperature: 0.7,
                        maxOutputTokens: 512,
                    }
                };

                const apiResponse = await fetch(apiUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                if (apiResponse.ok) {
                    const data = await apiResponse.json();
                    const aiResponse = data?.candidates?.[0]?.content?.parts?.[0]?.text;
                    if (aiResponse) {
                        result.response = aiResponse;
                    }
                }
            } catch (error) {
                console.error('Gemini API error:', error);
            }
        }
        
        // Vrátit odpověď
        return new Response(JSON.stringify({ 
            response: result.response,
            suggestions: result.suggestions,
            showCalculator: result.showCalculator,
            showConsultation: result.showConsultation,
            context: {
                ...contextData,
                hasGreeted: true
            },
            success: true 
        }), { 
            status: 200, 
            headers 
        });

    } catch (error) {
        console.error('Chat API error:', error);
        
        return new Response(JSON.stringify({
            response: "Omlouvám se, došlo k chybě. Zkuste to prosím znovu.",
            suggestions: ["Zkusit znovu", "Zavolat na podporu"],
            error: error.message,
            success: false
        }), { 
            status: 200, 
            headers 
        });
    }
};
