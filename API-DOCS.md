# 📚 API Dokumentace - HypotekyAI Professional

## 🔗 Endpoints

### 1. **GET /api/get-rates**
Získání aktuálních úrokových sazeb bank.

#### Request
```http
GET /api/get-rates
```

#### Query Parameters (volitelné)
| Parameter | Type | Description |
|-----------|------|-------------|
| loanAmount | number | Výše úvěru v Kč |
| propertyValue | number | Cena nemovitosti v Kč |
| loanTerm | number | Doba splácení v letech |
| fixation | number | Doba fixace (1,3,5,7,10) |
| monthlyIncome | number | Měsíční příjem v Kč |

#### Response
```json
{
  "success": true,
  "offers": [
    {
      "bankId": "bank-a",
      "bankName": "Přední banka A",
      "rate": 4.09,
      "monthlyPayment": 18456,
      "totalPaid": 5536800,
      "totalInterest": 1536800,
      "ltv": 80.0,
      "dsti": 30.8,
      "approved": true,
      "features": ["Rychlé vyřízení", "Online proces"],
      "score": 85,
      "recommended": true
    }
  ],
  "parameters": {
    "loanAmount": "4000000",
    "propertyValue": "5000000",
    "loanTerm": "25",
    "fixation": "5"
  },
  "timestamp": "2025-01-23T10:00:00.000Z"
}
```

---

### 2. **POST /api/submit-lead**
Odeslání lead formuláře.

#### Request
```http
POST /api/submit-lead
Content-Type: application/json
```

#### Body
```json
{
  "name": "Jan Novák",
  "phone": "+420 777 888 999",
  "email": "jan.novak@email.cz",
  "contact-time": "Dopoledne (9-12h)",
  "note": "Zajímá mě refinancování",
  "loanAmount": 4000000,
  "propertyValue": 5000000,
  "monthlyPayment": 18456,
  "ltv": 80,
  "dsti": 31
}
```

#### Response - Success
```json
{
  "success": true,
  "message": "Děkujeme za váš zájem! Ozveme se vám do 24 hodin.",
  "leadId": "LEAD-1674469200000-abc123xyz"
}
```

#### Response - Error
```json
{
  "error": "Missing required fields"
}
```

---

## 🔒 Autentizace

V současné verzi API nevyžaduje autentizaci. V produkční verzi doporučujeme implementovat:

- API klíče
- Rate limiting
- CORS omezení
- Request signing

---

## 📊 Rate Limiting

Doporučené limity:
- **GET /api/get-rates**: 100 requests/minute
- **POST /api/submit-lead**: 10 requests/minute per IP

---

## 🚨 Error Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 400 | Bad Request - chybné parametry |
| 405 | Method Not Allowed |
| 429 | Too Many Requests |
| 500 | Internal Server Error |

---

## 💡 Příklady použití

### JavaScript (Fetch API)
```javascript
// Získat nabídky
const response = await fetch('/api/get-rates?loanAmount=4000000&propertyValue=5000000&fixation=5');
const data = await response.json();
console.log(data.offers);

// Odeslat lead
const lead = await fetch('/api/submit-lead', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    name: 'Jan Novák',
    phone: '+420 777 888 999',
    email: 'jan@email.cz'
  })
});
const result = await lead.json();
```

### cURL
```bash
# Získat sazby
curl "https://hypotekyai.netlify.app/api/get-rates?loanAmount=4000000"

# Odeslat lead
curl -X POST https://hypotekyai.netlify.app/api/submit-lead \
  -H "Content-Type: application/json" \
  -d '{"name":"Jan Novák","phone":"+420777888999","email":"jan@email.cz"}'
```

---

## 🔄 Webhooks

Pro integraci s CRM systémy můžeme nastavit webhooks:

```javascript
// Webhook po úspěšném leadu
POST https://your-crm.com/webhook
{
  "event": "lead.created",
  "data": {
    "leadId": "LEAD-xxx",
    "name": "Jan Novák",
    "timestamp": "2025-01-23T10:00:00Z"
  }
}
```

---

## 📈 Metriky

API automaticky trackuje:
- Počet requestů
- Úspěšnost konverzí
- Průměrná výše úvěru
- Nejčastější fixace

Metriky jsou dostupné v Netlify Analytics.
