// functions/get-rates.js
// Serverless funkce pro poskytování aktuálních úrokových sazeb

// Simulace databáze sazeb (v produkci by bylo z DB)
const BANK_RATES = {
  'bank-a': {
    id: 'bank-a',
    name: 'Přední banka A',
    anonymous: true,
    rates: {
      1: { min: 4.89, base: 5.09, max: 5.59 },
      3: { min: 4.19, base: 4.39, max: 4.89 },
      5: { min: 3.89, base: 4.09, max: 4.59 },
      7: { min: 3.99, base: 4.19, max: 4.69 },
      10: { min: 4.19, base: 4.39, max: 4.89 }
    },
    features: ['Rychlé vyřízení', 'Online proces', 'Bez poplatků'],
    requirements: {
      minLoan: 300000,
      maxLoan: 20000000,
      maxLTV: 90,
      maxDSTI: 50,
      minIncome: 25000
    }
  },
  'bank-b': {
    id: 'bank-b',
    name: 'Velká banka B',
    anonymous: true,
    rates: {
      1: { min: 4.99, base: 5.19, max: 5.69 },
      3: { min: 4.29, base: 4.49, max: 4.99 },
      5: { min: 4.09, base: 4.29, max: 4.79 },
      7: { min: 4.19, base: 4.39, max: 4.89 },
      10: { min: 4.39, base: 4.59, max: 5.09 }
    },
    features: ['100% LTV možné', 'Flexibilní splácení', 'Osobní přístup'],
    requirements: {
      minLoan: 200000,
      maxLoan: 30000000,
      maxLTV: 100,
      maxDSTI: 50,
      minIncome: 20000
    }
  },
  'bank-c': {
    id: 'bank-c',
    name: 'Online banka C',
    anonymous: true,
    rates: {
      1: { min: 5.09, base: 5.29, max: 5.79 },
      3: { min: 4.39, base: 4.59, max: 5.09 },
      5: { min: 4.19, base: 4.39, max: 4.89 },
      7: { min: 4.29, base: 4.49, max: 4.99 },
      10: { min: 4.49, base: 4.69, max: 5.19 }
    },
    features: ['100% online', 'Rychlé schválení', 'Digitální proces'],
    requirements: {
      minLoan: 500000,
      maxLoan: 15000000,
      maxLTV: 85,
      maxDSTI: 45,
      minIncome: 30000
    }
  }
};

exports.handler = async (event, context) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Content-Type': 'application/json'
  };

  // Handle preflight
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers,
      body: ''
    };
  }

  // Only accept GET
  if (event.httpMethod !== 'GET') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  try {
    // Parse query parameters
    const params = event.queryStringParameters || {};
    
    // Calculate personalized rates if parameters provided
    if (params.loanAmount && params.propertyValue) {
      const offers = calculateOffers(params);
      
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          success: true,
          offers,
          parameters: params,
          timestamp: new Date().toISOString()
        })
      };
    }
    
    // Return general rates
    const rates = Object.values(BANK_RATES).map(bank => ({
      id: bank.id,
      name: bank.name,
      rates: bank.rates,
      features: bank.features,
      requirements: bank.requirements
    }));
    
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        rates,
        lastUpdated: new Date().toISOString(),
        disclaimer: 'Všechny sazby jsou orientační a závisí na individuálním posouzení.'
      })
    };

  } catch (error) {
    console.error('Error getting rates:', error);
    
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: 'Nepodařilo se načíst sazby',
        details: error.message
      })
    };
  }
};

function calculateOffers(params) {
  const loanAmount = parseFloat(params.loanAmount) || 0;
  const propertyValue = parseFloat(params.propertyValue) || 0;
  const loanTerm = parseFloat(params.loanTerm) || 25;
  const fixation = parseFloat(params.fixation) || 5;
  const monthlyIncome = parseFloat(params.monthlyIncome) || 0;
  
  const ltv = (loanAmount / propertyValue) * 100;
  const offers = [];
  
  Object.values(BANK_RATES).forEach(bank => {
    // Check requirements
    if (loanAmount < bank.requirements.minLoan) return;
    if (loanAmount > bank.requirements.maxLoan) return;
    if (ltv > bank.requirements.maxLTV) return;
    if (monthlyIncome && monthlyIncome < bank.requirements.minIncome) return;
    
    // Get rate for fixation period
    const rateInfo = bank.rates[fixation];
    if (!rateInfo) return;
    
    // Calculate personalized rate based on LTV and other factors
    let rate = rateInfo.base;
    
    // Adjust rate based on LTV
    if (ltv <= 60) {
      rate = rateInfo.min; // Best rate for low LTV
    } else if (ltv > 80) {
      rate = Math.min(rateInfo.max, rate + 0.3); // Higher rate for high LTV
    }
    
    // Adjust based on income (if provided)
    if (monthlyIncome > 100000) {
      rate -= 0.1; // Discount for high income
    } else if (monthlyIncome < 30000 && monthlyIncome > 0) {
      rate += 0.1; // Premium for low income
    }
    
    // Ensure rate is within bounds
    rate = Math.max(rateInfo.min, Math.min(rateInfo.max, rate));
    
    // Calculate monthly payment
    const monthlyRate = rate / 100 / 12;
    const n = loanTerm * 12;
    const monthlyPayment = loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, n)) / 
                          (Math.pow(1 + monthlyRate, n) - 1);
    
    // Calculate DSTI if income provided
    const dsti = monthlyIncome ? (monthlyPayment / monthlyIncome * 100) : null;
    
    offers.push({
      bankId: bank.id,
      bankName: bank.name,
      rate: parseFloat(rate.toFixed(2)),
      monthlyPayment: Math.round(monthlyPayment),
      totalPaid: Math.round(monthlyPayment * n),
      totalInterest: Math.round(monthlyPayment * n - loanAmount),
      ltv: parseFloat(ltv.toFixed(1)),
      dsti: dsti ? parseFloat(dsti.toFixed(1)) : null,
      approved: !dsti || dsti <= bank.requirements.maxDSTI,
      features: bank.features,
      score: calculateScore(rate, ltv, dsti, bank)
    });
  });
  
  // Sort by score (best first)
  offers.sort((a, b) => b.score - a.score);
  
  // Mark best offer
  if (offers.length > 0) {
    offers[0].recommended = true;
  }
  
  return offers;
}

function calculateScore(rate, ltv, dsti, bank) {
  let score = 100;
  
  // Rate score (lower is better)
  score -= rate * 5;
  
  // LTV score (lower is better)
  if (ltv <= 60) score += 10;
  else if (ltv <= 80) score += 5;
  else score -= 5;
  
  // DSTI score (lower is better)
  if (dsti) {
    if (dsti <= 30) score += 10;
    else if (dsti <= 40) score += 5;
    else if (dsti > 45) score -= 10;
  }
  
  // Features bonus
  score += bank.features.length * 2;
  
  return score;
}
