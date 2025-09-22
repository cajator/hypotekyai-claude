# 🚀 Deployment Guide - HypotekyAI Professional

## 📋 Prerequisites

- [ ] GitHub účet
- [ ] Netlify účet (zdarma)
- [ ] Moderní prohlížeč
- [ ] Textový editor (volitelné)

---

## 🎯 Rychlé nasazení (5 minut)

### Varianta A: Drag & Drop (nejrychlejší)

1. **Stáhněte projekt**
   ```bash
   unzip HYPOTEKYAI-PROFESSIONAL.zip
   ```

2. **Jděte na Netlify**
   - Otevřete [app.netlify.com](https://app.netlify.com)
   - Přihlaste se (GitHub/Email)

3. **Drag & Drop**
   - Přetáhněte složku `PROFESSIONAL` na Netlify
   - Počkejte 30 sekund
   - ✅ Hotovo! Máte live URL

### Varianta B: Git Deploy (doporučeno)

1. **Fork & Clone**
   ```bash
   git clone https://github.com/yourusername/hypotekyai-pro
   cd hypotekyai-pro
   ```

2. **Push na GitHub**
   ```bash
   git add .
   git commit -m "Initial deployment"
   git push origin main
   ```

3. **Propojte s Netlify**
   - New site from Git
   - Vyberte repozitář
   - Deploy site
   - ✅ Automatické deploye při každém push!

---

## ⚙️ Konfigurace

### 1. Environment Variables

Vytvořte `.env` soubor (lokálně):
```env
# Email služba (volitelné)
SENDGRID_API_KEY=your_key_here
EMAIL_TO=sales@yourdomain.cz
EMAIL_FROM=noreply@yourdomain.cz

# CRM integrace (volitelné)
AIRTABLE_API_KEY=your_key_here
AIRTABLE_BASE_ID=your_base_id
HUBSPOT_API_KEY=your_key_here

# Analytics (volitelné)
GOOGLE_ANALYTICS_ID=G-XXXXXXXXXX
HOTJAR_ID=1234567
```

### 2. Netlify Environment Variables

1. Jděte na Netlify Dashboard
2. Site settings → Environment variables
3. Přidejte stejné proměnné jako v `.env`

### 3. Custom Domain

1. Site settings → Domain management
2. Add custom domain
3. Následujte instrukce pro DNS

Doporučené DNS nastavení:
```
A record: 75.2.60.5
CNAME: [your-site].netlify.app
```

---

## 📊 Analytics & Tracking

### Google Analytics 4

Přidejte do `index.html` před `</head>`:
```html
<!-- Google Analytics -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX');
</script>
```

### Facebook Pixel

```html
<!-- Facebook Pixel -->
<script>
  !function(f,b,e,v,n,t,s)
  {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};
  if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
  n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];
  s.parentNode.insertBefore(t,s)}(window, document,'script',
  'https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', 'YOUR_PIXEL_ID');
  fbq('track', 'PageView');
</script>
```

### Hotjar

```html
<!-- Hotjar -->
<script>
  (function(h,o,t,j,a,r){
    h.hj=h.hj||function(){(h.hj.q=h.hj.q||[]).push(arguments)};
    h._hjSettings={hjid:YOUR_ID,hjsv:6};
    a=o.getElementsByTagName('head')[0];
    r=o.createElement('script');r.async=1;
    r.src=t+h._hjSettings.hjid+j+h._hjSettings.hjsv;
    a.appendChild(r);
  })(window,document,'https://static.hotjar.com/c/hotjar-','.js?sv=');
</script>
```

---

## 🔒 Security Checklist

- [ ] HTTPS povoleno (Netlify automaticky)
- [ ] Headers nastaveny (viz netlify.toml)
- [ ] Environment variables zabezpečeny
- [ ] Rate limiting aktivní
- [ ] CORS správně nakonfigurován
- [ ] Input validace implementována
- [ ] XSS ochrana aktivní
- [ ] SQL Injection není možná (no SQL)

---

## 📧 Email Integration

### SendGrid Setup

1. Vytvořte SendGrid účet
2. Získejte API key
3. Upravte `functions/submit-lead.js`:

```javascript
const sgMail = require('@sendgrid/mail');
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const msg = {
  to: process.env.EMAIL_TO,
  from: process.env.EMAIL_FROM,
  subject: 'Nový lead z HypotekyAI',
  html: `<strong>Nový lead!</strong>`,
};

await sgMail.send(msg);
```

---

## 📱 CRM Integration

### Airtable

```javascript
const Airtable = require('airtable');
const base = new Airtable({apiKey: process.env.AIRTABLE_API_KEY})
  .base(process.env.AIRTABLE_BASE_ID);

base('Leads').create([
  {
    "fields": {
      "Name": data.name,
      "Phone": data.phone,
      "Email": data.email,
      "Status": "New"
    }
  }
]);
```

### HubSpot

```javascript
const hubspot = require('@hubspot/api-client');
const hubspotClient = new hubspot.Client({
  apiKey: process.env.HUBSPOT_API_KEY
});

await hubspotClient.crm.contacts.basicApi.create({
  properties: {
    firstname: data.name.split(' ')[0],
    lastname: data.name.split(' ')[1],
    email: data.email,
    phone: data.phone
  }
});
```

---

## 🚦 Testing

### Lokální testování

```bash
# Nainstalujte Netlify CLI
npm install -g netlify-cli

# Spusťte lokálně
netlify dev

# Otevřete http://localhost:8888
```

### E2E Testing

```javascript
// cypress/integration/mortgage_spec.js
describe('Mortgage Calculator', () => {
  it('calculates correctly', () => {
    cy.visit('/');
    cy.get('#propertyValue').type('5000000');
    cy.get('#ownResources').type('1000000');
    cy.get('#monthly-display').should('contain', '18');
  });
});
```

---

## 🔄 CI/CD Pipeline

### GitHub Actions

Vytvořte `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Netlify

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v2
    
    - name: Deploy to Netlify
      uses: nwtgck/actions-netlify@v1.2
      with:
        publish-dir: '.'
        production-branch: main
        github-token: ${{ secrets.GITHUB_TOKEN }}
        deploy-message: "Deploy from GitHub Actions"
      env:
        NETLIFY_AUTH_TOKEN: ${{ secrets.NETLIFY_AUTH_TOKEN }}
        NETLIFY_SITE_ID: ${{ secrets.NETLIFY_SITE_ID }}
```

---

## 📈 Performance Optimization

### 1. Lazy Loading

```javascript
// Lazy load Chart.js
if ('IntersectionObserver' in window) {
  const chartObserver = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      import('https://cdn.jsdelivr.net/npm/chart.js')
        .then(() => createChart());
    }
  });
  chartObserver.observe(document.getElementById('loanChart'));
}
```

### 2. Service Worker

```javascript
// sw.js
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open('v1').then((cache) => {
      return cache.addAll([
        '/',
        '/index.html',
        '/style.css'
      ]);
    })
  );
});
```

### 3. Image Optimization

- Použijte WebP formát
- Lazy loading pro obrázky
- Správné velikosti pro různá zařízení

---

## 🐛 Troubleshooting

### Problém: Formulář se neodesílá
✅ Řešení: Zkontrolujte Netlify Functions logs

### Problém: Graf se nezobrazuje
✅ Řešení: Zkontrolujte konzoli, Chart.js CDN

### Problém: Špatné formátování
✅ Řešení: Hard refresh (Ctrl+F5), vyčistěte cache

---

## 📞 Support

- **Netlify Status**: [status.netlify.com](https://status.netlify.com)
- **Dokumentace**: [docs.netlify.com](https://docs.netlify.com)
- **Community**: [community.netlify.com](https://community.netlify.com)

---

## ✅ Launch Checklist

- [ ] Domain nakonfigurována
- [ ] SSL certifikát aktivní
- [ ] Analytics připojeny
- [ ] Email notifikace fungují
- [ ] CRM integrace otestována
- [ ] Formuláře fungují
- [ ] Mobile responsive ověřeno
- [ ] Page speed > 90
- [ ] SEO meta tagy přidány
- [ ] Social media preview nastaven
- [ ] 404 stránka vytvořena
- [ ] Právní texty přidány (GDPR)
- [ ] Backup vytvořen
- [ ] Monitoring nastaven
- [ ] 🚀 Ready to launch!

---

**Gratulujeme! Vaše HypotekyAI je připravena! 🎉**
