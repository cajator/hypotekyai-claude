# 🚀 KOMPLETNÍ NÁVOD - Nový projekt HypotekyAI

## 📥 **STAŽENÍ PROJEKTU**

### **Možnost 1: ZIP archiv (DOPORUČENO)**
[**⬇️ Stáhnout hypotekyai-complete.zip**](computer:///mnt/user-data/outputs/complete-project/hypotekyai-complete.zip)

### **Možnost 2: Jednotlivé soubory**
- [index.html](computer:///mnt/user-data/outputs/complete-project/index.html)
- [style.css](computer:///mnt/user-data/outputs/complete-project/style.css)
- [script.js](computer:///mnt/user-data/outputs/complete-project/script.js)
- [netlify/functions/chat.js](computer:///mnt/user-data/outputs/complete-project/netlify/functions/chat.js)
- [netlify/functions/rates.js](computer:///mnt/user-data/outputs/complete-project/netlify/functions/rates.js)
- [netlify.toml](computer:///mnt/user-data/outputs/complete-project/netlify.toml)
- [package.json](computer:///mnt/user-data/outputs/complete-project/package.json)

---

## 🗑️ **KROK 1: SMAZÁNÍ STARÉHO PROJEKTU**

### **A) Lokálně:**
```bash
# Windows
rmdir /s "C:\cesta\k\projektu\FinanceAI"

# Mac/Linux
rm -rf ~/projekty/FinanceAI
```

### **B) GitHub:**
1. Jděte na: `github.com/[váš-username]/[starý-repozitář]`
2. **Settings** → Scroll dolů → **Danger Zone**
3. **Delete this repository**
4. Napište název repozitáře pro potvrzení

### **C) Netlify:**
1. Přihlaste se: `app.netlify.com`
2. Klikněte na starý projekt
3. **Site settings** → **General** → **Danger zone**
4. **Delete this site**

---

## 📦 **KROK 2: VYTVOŘENÍ NOVÉHO PROJEKTU**

### **A) Lokální setup:**
```bash
# 1. Vytvořte novou složku
mkdir hypotekyai
cd hypotekyai

# 2. Rozbalte ZIP nebo zkopírujte soubory
unzip hypotekyai-complete.zip

# 3. Vytvořte .env soubor
cp .env.example .env
# Upravte .env a přidejte váš GEMINI_API_KEY

# 4. Instalace závislostí
npm install
```

---

## 🐙 **KROK 3: GITHUB**

### **A) Vytvořte nový repozitář:**
1. Jděte na: `github.com/new`
2. **Repository name:** `hypotekyai`
3. **Description:** "HypotekyAI - Chytrá hypoteční kalkulačka"
4. **Private/Public:** Podle preference
5. ❌ **NEZAŠKRTÁVEJTE** "Add README" ani ".gitignore"
6. **Create repository**

### **B) Propojte lokální projekt:**
```bash
# V složce hypotekyai
git init
git add .
git commit -m "Initial commit - HypotekyAI"

# Nahraďte [username] vaším GitHub jménem
git remote add origin https://github.com/[username]/hypotekyai.git
git branch -M main
git push -u origin main
```

---

## 🚀 **KROK 4: NETLIFY**

### **A) Vytvoření nového site:**

#### **Možnost 1: Přes CLI (DOPORUČENO)**
```bash
# V projektu hypotekyai
npx netlify init

# Odpovězte:
# ? What would you like to do? → Create & configure a new site
# ? Team: → Váš tým
# ? Site name: → hypotekyai
```

#### **Možnost 2: Přes web**
1. Jděte na: `app.netlify.com`
2. **Add new site** → **Import an existing project**
3. **Connect to GitHub**
4. Vyberte repozitář `hypotekyai`
5. **Deploy site**

### **B) Nastavení environment variables:**
1. V Netlify: **Site settings** → **Environment variables**
2. **Add variable:**
   - Key: `GEMINI_API_KEY`
   - Value: `váš-skutečný-api-klíč`
3. **Save**

### **C) Deploy:**
```bash
# První deploy
npm run deploy:preview

# Pokud vše funguje
npm run deploy
```

---

## 🌐 **KROK 5: DOMÉNA**

### **⚠️ DŮLEŽITÉ - Řešení konfliktu domén:**

Pokud máte `hypotekyai.cz` už použitou jinde, máte několik možností:

### **Možnost A: Subdoména (DOPORUČENO)**
```
app.hypotekyai.cz     → Nová aplikace
www.hypotekyai.cz     → Stávající web
```

**Nastavení:**
1. Netlify → **Domain settings**
2. **Add custom domain** → `app.hypotekyai.cz`
3. Ve správě domény přidejte CNAME záznam:
   ```
   app.hypotekyai.cz → hypotekyai.netlify.app
   ```

### **Možnost B: Různé cesty**
```
hypotekyai.cz/        → Stávající web
hypotekyai.cz/app/    → Nová aplikace
```

**Nastavení pomocí redirects v netlify.toml:**
```toml
[[redirects]]
  from = "/app/*"
  to = "/:splat"
  status = 200
```

### **Možnost C: Netlify subdoména**
```
hypotekyai.netlify.app → Vaše aplikace
```
Žádné další nastavení není potřeba.

---

## ✅ **KROK 6: OVĚŘENÍ**

### **Lokálně:**
```bash
npm start
# Otevře se http://localhost:3000
```

### **Na Netlify:**
```
https://hypotekyai.netlify.app
# nebo vaše custom doména
```

---

## 📁 **FINÁLNÍ STRUKTURA:**

```
hypotekyai/
├── .env                 # Váš API klíč (není v gitu)
├── .env.example         # Šablona pro .env
├── .git/               # Git repozitář
├── .gitignore          # Git ignore pravidla
├── index.html          # Hlavní HTML
├── netlify.toml        # Netlify konfigurace
├── package.json        # NPM konfigurace
├── script.js           # Hlavní JS
├── style.css           # Styly
├── netlify/
│   └── functions/
│       ├── chat.js     # AI chat endpoint
│       └── rates.js    # Sazby endpoint
└── README.md           # Dokumentace

```

---

## 🔧 **TROUBLESHOOTING:**

### **Problém: "Site name already taken"**
- Řešení: Použijte `hypotekyai-app` nebo `hypoteky-ai`

### **Problém: "GEMINI_API_KEY not defined"**
- Řešení: Přidejte proměnnou v Netlify settings

### **Problém: Konflikt domén**
- Řešení: Použijte subdoménu `app.hypotekyai.cz`

### **Problém: Build failed**
- Řešení: Zkontrolujte Node verzi (musí být 18+)

---

## 📝 **CHECKLIST:**

- [ ] Smazán starý projekt lokálně
- [ ] Smazán starý GitHub repozitář
- [ ] Smazán starý Netlify site
- [ ] Vytvořena složka `hypotekyai`
- [ ] Zkopírovány všechny soubory
- [ ] Vytvořen `.env` s API klíčem
- [ ] Spuštěno `npm install`
- [ ] Vytvořen GitHub repozitář
- [ ] Pushnutý kód na GitHub
- [ ] Vytvořen Netlify site
- [ ] Nastaveny environment variables
- [ ] Deployed na Netlify
- [ ] Vyřešena doména (subdoména)
- [ ] Otestováno

---

## 🎉 **HOTOVO!**

Váš nový projekt **HypotekyAI** je připraven na:
- GitHub: `github.com/[username]/hypotekyai`
- Netlify: `hypotekyai.netlify.app`
- Custom: `app.hypotekyai.cz` (subdoména)

---

## 📞 **POTŘEBUJETE POMOC?**

Pokud něco nefunguje, zkontrolujte:
1. Console v prohlížeči (F12)
2. Netlify Functions log
3. Environment variables
4. DNS záznamy (pokud custom doména)
