# ✅ Čo je už hotové

## Automaticky spustené príkazy:

1. ✅ Vytvorený `.env.local` s vašimi Stripe keys
2. ✅ Všetky npm balíčky sú nainštalované
3. ✅ Všetky súbory sú vytvorené a pripravené

## 📋 Čo musíte urobiť VY (len 2 kroky):

### Krok 1: Spustite Convex (interaktívny krok)

```bash
cd "C:\Users\Branislav Kapec\rpjv2\content-creator-platform"
npx convex dev
```

**Čo sa stane:**
- Convex sa spýta, či chcete vytvoriť nový projekt → vyberte **"Create new"**
- Zadajte názov projektu
- Convex vygeneruje URL typu: `https://xxxxx.convex.cloud`
- **Skopírujte túto URL** a pridajte ju do `.env.local` na riadok:
  ```
  NEXT_PUBLIC_CONVEX_URL=https://xxxxx.convex.cloud
  ```
- **Nechajte tento terminál bežať** (Convex dev server)

### Krok 2: Spustite Next.js (v novom termináli)

Otvorte **nový terminál** a spustite:

```bash
cd "C:\Users\Branislav Kapec\rpjv2\content-creator-platform"
npm run dev
```

Potom otvorte: http://localhost:3000

---

## 🎯 Čo môžem urobiť za vás:

**Môžem automaticky:**
- ✅ Všetky npm príkazy
- ✅ Vytváranie/úpravy súborov
- ✅ Git operácie
- ✅ Build a test príkazy
- ✅ Kontrola nastavenia (spustite: `node scripts/check-setup.js`)

**NEMÔŽEM automaticky:**
- ❌ `npx convex dev` (vyžaduje interaktívny vstup)
- ❌ Príkazy, ktoré potrebujú manuálny vstup

---

## 🔍 Kontrola nastavenia:

Spustite tento príkaz pre kontrolu:

```bash
node scripts/check-setup.js
```

---

## ⚠️ Dôležité upozornenie:

Použili ste **LIVE Stripe keys** (pk_live_ a sk_live_). 

**Uistite sa, že:**
- ✅ `.env.local` je v `.gitignore` (už je)
- ✅ Nikdy necommitnite `.env.local` do gitu
- ✅ Pre testovanie zvážte použitie test keys

---

## 📝 Po nastavení:

1. Testujte registráciu: http://localhost:3000/signup
2. Testujte login: http://localhost:3000/login  
3. Prejdite na dashboard: http://localhost:3000/dashboard
4. Vytvorte produkt: http://localhost:3000/products/new

**Všetko je pripravené!** Stačí spustiť tie 2 príkazy vyššie. 🚀
