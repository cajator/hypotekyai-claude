// functions/submit-lead.js
// Serverless funkce pro zpracování lead formuláře

exports.handler = async (event, context) => {
  // CORS headers
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS'
  };

  // Handle preflight
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers,
      body: ''
    };
  }

  // Only accept POST
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  try {
    // Parse the form data
    const data = JSON.parse(event.body);
    
    // Validate required fields
    if (!data.name || !data.phone || !data.email) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Missing required fields' })
      };
    }

    // Here you would typically:
    // 1. Save to database (Airtable, Firebase, etc.)
    // 2. Send email notification
    // 3. Add to CRM
    // 4. Send to Slack
    
    // For now, just log and return success
    console.log('New lead received:', {
      name: data.name,
      phone: data.phone,
      email: data.email,
      contactTime: data['contact-time'] || 'Kdykoliv',
      note: data.note || '',
      timestamp: new Date().toISOString(),
      // Mortgage details if provided
      loanAmount: data.loanAmount,
      propertyValue: data.propertyValue,
      monthlyPayment: data.monthlyPayment,
      ltv: data.ltv,
      dsti: data.dsti
    });

    // Simulate sending to CRM/Email
    // await sendToCRM(data);
    // await sendEmailNotification(data);

    // Return success response
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        message: 'Děkujeme za váš zájem! Ozveme se vám do 24 hodin.',
        leadId: generateLeadId()
      })
    };

  } catch (error) {
    console.error('Error processing lead:', error);
    
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: 'Něco se pokazilo. Zkuste to prosím znovu.',
        details: error.message
      })
    };
  }
};

// Generate unique lead ID
function generateLeadId() {
  return 'LEAD-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
}

// Mock CRM integration
async function sendToCRM(data) {
  // Example: Send to Airtable, HubSpot, etc.
  const crmPayload = {
    fields: {
      'Name': data.name,
      'Phone': data.phone,
      'Email': data.email,
      'Contact Time': data['contact-time'],
      'Note': data.note,
      'Loan Amount': data.loanAmount,
      'Status': 'New',
      'Source': 'HypotekyAI Calculator',
      'Created': new Date().toISOString()
    }
  };
  
  // const response = await fetch(AIRTABLE_URL, {
  //   method: 'POST',
  //   headers: {
  //     'Authorization': `Bearer ${process.env.AIRTABLE_API_KEY}`,
  //     'Content-Type': 'application/json'
  //   },
  //   body: JSON.stringify(crmPayload)
  // });
  
  return true;
}

// Mock email notification
async function sendEmailNotification(data) {
  // Example: Send via SendGrid, Mailgun, etc.
  const emailContent = {
    to: 'sales@hypotekyai.cz',
    from: 'noreply@hypotekyai.cz',
    subject: `Nový lead: ${data.name}`,
    html: `
      <h2>Nový lead z HypotekyAI</h2>
      <p><strong>Jméno:</strong> ${data.name}</p>
      <p><strong>Telefon:</strong> ${data.phone}</p>
      <p><strong>Email:</strong> ${data.email}</p>
      <p><strong>Preferovaný čas:</strong> ${data['contact-time']}</p>
      <p><strong>Poznámka:</strong> ${data.note || 'Žádná'}</p>
      <hr>
      <p><strong>Výše úvěru:</strong> ${data.loanAmount} Kč</p>
      <p><strong>Měsíční splátka:</strong> ${data.monthlyPayment} Kč</p>
      <p><strong>LTV:</strong> ${data.ltv}%</p>
      <p><strong>DSTI:</strong> ${data.dsti}%</p>
    `
  };
  
  // const response = await sendGrid.send(emailContent);
  
  return true;
}
