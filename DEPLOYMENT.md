# 🚀 DEPLOYMENT GUIDE - Hypotéka AI

## 📋 PŘED NASAZENÍM - Checklist

### 1. Lokální testování
- [ ] `npm install` proběhl bez chyb
- [ ] `npm start` funguje správně
- [ ] Všechny stránky se načítají
- [ ] API endpointy odpovídají
- [ ] Formuláře se odesílají
- [ ] Chat funguje

### 2. Environment Variables
- [ ] `.env` soubor obsahuje platný `GEMINI_API_KEY`
- [ ] API klíč byl otestován
- [ ] Klíč má dostatečné limity

### 3. Kód
- [ ] Žádné console.log() v produkci
- [ ] Žádné TODO komentáře
- [ ] Validní HTML/CSS/JS
- [ ] Responzivní design funguje

## 🌐 NASAZENÍ NA NETLIFY

### Metoda 1: GitHub + Netlify (DOPORUČENO)

#### Krok 1: GitHub Repository
```bash
# Inicializace git
git init

# Přidání všech souborů
git add .

# První commit
git commit -m "Initial commit - Hypotéka AI v2.0"

# Přidání remote repository
git remote add origin https://github.com/YOUR_USERNAME/hypoteka-ai.git

# Push na GitHub
git branch -M main
git push -u origin main
```

#### Krok 2: Propojení s Netlify
1. Přihlaste se na [app.netlify.com](https://app.netlify.com)
2. Klikněte na "New site from Git"
3. Vyberte GitHub
4. Autorizujte Netlify
5. Vyberte repository `hypoteka-ai`
6. Nastavte:
   - Build command: (nechte prázdné)
   - Publish directory: `.`
   - Functions directory: `netlify/functions`
7. Klikněte "Deploy site"

#### Krok 3: Environment Variables
1. V Netlify: Site settings → Environment variables
2. Přidejte:
   ```
   Key: GEMINI_API_KEY
   Value: váš_skutečný_api_klíč
   ```
3. Klikněte "Save"
4. Trigger redeploy

### Metoda 2: Netlify CLI (Rychlé)

```bash
# Instalace Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Inicializace
netlify init

# Deploy preview
netlify deploy

# Deploy production
netlify deploy --prod
```

### Metoda 3: Drag & Drop

1. Vytvořte ZIP soubor projektu (bez node_modules)
2. Jděte na [app.netlify.com](https://app.netlify.com)
3. Přetáhněte ZIP na stránku
4. Nastavte environment variables v dashboard

## 🔧 KONFIGURACE DOMÉNY

### Vlastní doména
1. V Netlify: Domain settings
2. Add custom domain
3. Zadejte vaši doménu (např. hypoteka-ai.cz)
4. Nastavte DNS:
   ```
   Type: A
   Name: @
   Value: 75.2.60.5
   
   Type: CNAME
   Name: www
   Value: YOUR-SITE.netlify.app
   ```

### SSL Certifikát
- Automaticky zdarma přes Let's Encrypt
- Aktivuje se do 24 hodin

## 📊 MONITORING

### Netlify Analytics
1. Zapněte v Site settings → Analytics
2. $9/měsíc za pokročilé statistiky

### Google Analytics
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

### Sentry Error Tracking
```bash
npm install --save @sentry/browser
```

V `script.js`:
```javascript
import * as Sentry from "@sentry/browser";

Sentry.init({
  dsn: "YOUR_SENTRY_DSN",
  environment: "production"
});
```

## 🚦 POST-DEPLOYMENT TESTY

### 1. Funkční testy
```bash
# Test hlavní stránky
curl https://your-site.netlify.app

# Test API
curl https://your-site.netlify.app/.netlify/functions/rates

# Test HTTPS
curl -I https://your-site.netlify.app
```

### 2. Rychlost
- [PageSpeed Insights](https://pagespeed.web.dev/)
- [GTmetrix](https://gtmetrix.com/)
- [WebPageTest](https://www.webpagetest.org/)

### 3. SEO
- [Google Search Console](https://search.google.com/search-console)
- Meta tagy
- Sitemap.xml

### 4. Bezpečnost
- [SSL Labs](https://www.ssllabs.com/ssltest/)
- Security headers
- Content Security Policy

## 🔄 CONTINUOUS DEPLOYMENT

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
      
      - name: Setup Node
        uses: actions/setup-node@v2
        with:
          node-version: '18'
          
      - name: Install dependencies
        run: npm ci
        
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

## 📈 OPTIMALIZACE

### 1. Rychlost
- Minifikace JS/CSS
- Lazy loading obrázků
- CDN pro statické soubory
- Compression (gzip/brotli)

### 2. SEO
- robots.txt
- sitemap.xml
- Strukturovaná data (JSON-LD)
- Open Graph meta tagy

### 3. Výkon
- Lighthouse audit > 90
- First Contentful Paint < 1s
- Time to Interactive < 3s
- Core Web Vitals optimalizace

## 🐛 TROUBLESHOOTING

### Problém: Functions nefungují
```bash
# Zkontrolujte strukturu
netlify/
└── functions/
    ├── chat.js
    └── rates.js

# Zkontrolujte logy
netlify functions:log
```

### Problém: Environment variables nefungují
1. Zkontrolujte v Netlify dashboard
2. Trigger redeploy
3. Clear cache and deploy

### Problém: Build selže
```bash
# Lokální test
netlify build

# Zkontrolujte Node verzi
node --version  # musí být >= 18
```

## 📞 SUPPORT

- **Netlify Support**: [answers.netlify.com](https://answers.netlify.com)
- **Netlify Status**: [netlifystatus.com](https://www.netlifystatus.com)
- **Community**: [community.netlify.com](https://community.netlify.com)

## ✅ LAUNCH CHECKLIST

### Před spuštěním
- [ ] Všechny testy prošly
- [ ] SSL certifikát aktivní
- [ ] DNS propagováno
- [ ] Analytics funguje
- [ ] Backup vytvořen

### Po spuštění
- [ ] Test na reálných zařízeních
- [ ] Test všech formulářů
- [ ] Test platební brány (pokud je)
- [ ] Monitoring nastaven
- [ ] Zálohy nastaveny

## 🎉 GRATULUJEME!

Vaše Hypotéka AI aplikace je online!

URL: `https://your-site.netlify.app`

---

**Tip**: Uložte si tento dokument pro budoucí reference.
