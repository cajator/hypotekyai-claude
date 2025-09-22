# ✅ RYCHLÝ CHECKLIST - HypotekyAI

## 🗑️ **1. SMAZAT STARÉ**
```bash
# Lokálně
[ ] Smazat starou složku projektu
    Windows: rmdir /s "C:\cesta\k\FinanceAI"
    Mac/Linux: rm -rf ~/projekty/FinanceAI

# GitHub  
[ ] github.com → Settings → Delete repository

# Netlify
[ ] app.netlify.com → Site settings → Delete site
```

## 📦 **2. VYTVOŘIT NOVÉ**
```bash
[ ] mkdir hypotekyai
[ ] cd hypotekyai
[ ] Rozbalit ZIP nebo zkopírovat soubory
[ ] cp .env.example .env
[ ] Upravit .env - přidat GEMINI_API_KEY
[ ] npm install
```

## 🐙 **3. GITHUB**
```bash
[ ] Vytvořit repo na github.com/new
    - Název: hypotekyai
    - BEZ README a .gitignore!
    
[ ] git init
[ ] git add .
[ ] git commit -m "Initial commit"
[ ] git remote add origin https://github.com/USERNAME/hypotekyai.git
[ ] git push -u origin main
```

## 🚀 **4. NETLIFY**
```bash
[ ] npx netlify init
    - Create new site
    - Název: hypotekyai (nebo hypotekyai-app)
    
[ ] Nastavit environment variable:
    - GEMINI_API_KEY = váš_klíč
    
[ ] npm run deploy
```

## 🌐 **5. DOMÉNA**
```
VAROVÁNÍ: Pokud hypotekyai.cz už používáte:

[ ] Použít subdoménu:
    app.hypotekyai.cz → CNAME → hypotekyai.netlify.app
    
NEBO

[ ] Použít Netlify subdoménu:
    hypotekyai.netlify.app (žádné nastavení)
```

## ✔️ **6. OVĚŘENÍ**
```bash
[ ] Lokálně: npm start → http://localhost:3000
[ ] Netlify: https://hypotekyai.netlify.app
[ ] Custom: https://app.hypotekyai.cz
```

## 🔥 **RYCHLÉ PŘÍKAZY**
```bash
# Celý proces (Mac/Linux)
mkdir hypotekyai && cd hypotekyai
unzip ~/Downloads/hypotekyai-complete.zip
cp .env.example .env
nano .env  # přidat API klíč
npm install
git init
git add .
git commit -m "Initial commit"
# Vytvořit repo na GitHubu
git remote add origin https://github.com/USERNAME/hypotekyai.git
git push -u origin main
npx netlify init
npm run deploy
```

## ⚠️ **ČASTÉ PROBLÉMY**

**"Site name taken"**
→ Použijte: hypotekyai-app, hypoteky-ai, hypoteka-ai

**"GEMINI_API_KEY not defined"**
→ Přidejte v Netlify environment variables

**"Build failed"**
→ Zkontrolujte Node verzi (musí být 18+)

**Konflikt domén**
→ Použijte subdoménu app.hypotekyai.cz

---

## 📂 **SOUBORY KE STAŽENÍ**

1. **ZIP archiv (vše v jednom):**
   - hypotekyai-complete.zip

2. **Nebo jednotlivě:**
   - index.html
   - style.css  
   - script.js
   - netlify.toml
   - package.json
   - .env.example
   - .gitignore
   - netlify/functions/chat.js
   - netlify/functions/rates.js

---

## 🎯 **HOTOVO ZA 10 MINUT!**
