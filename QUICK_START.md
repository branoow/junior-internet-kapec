# Rýchly štart - Pokyny krok za krokom

## ✅ Čo som už urobil za vás:

1. ✅ Vytvoril som `.env.local` s vašimi Stripe keys
2. ✅ Všetky závislosti sú nainštalované
3. ✅ Všetky súbory sú pripravené

## 🔧 Čo musíte urobiť VY (interaktívne kroky):

### Krok 1: Nastavenie Convex (5 minút)

Otvorte nový terminál v adresári projektu a spustite:

```bash
cd "C:\Users\Branislav Kapec\rpjv2\content-creator-platform"
npx convex dev
```

**Čo sa stane:**
- Convex sa spýta, či chcete vytvoriť nový projekt alebo použiť existujúci
- Vyberte **"Create a new project"**
- Zadajte názov projektu (napr. `content-creator-platform`)
- Convex vygeneruje URL, ktorá vyzerá takto: `https://xxxxx.convex.cloud`

**DÔLEŽITÉ:** Skopírujte túto URL a pridajte ju do `.env.local`:
```
NEXT_PUBLIC_CONVEX_URL=https://xxxxx.convex.cloud
```

**Nechajte tento terminál bežať** - Convex dev server musí bežať počas vývoja.

### Krok 2: Spustenie Next.js servera (v novom termináli)

Otvorte **nový terminál** (Convex nechajte bežať v prvom) a spustite:

```bash
cd "C:\Users\Branislav Kapec\rpjv2\content-creator-platform"
npm run dev
```

### Krok 3: Otvorenie aplikácie

Otvorte prehliadač na: http://localhost:3000

## 🎯 Čo môžem urobiť za vás:

Môžem spúšťať všetky **neinteraktívne** príkazy:
- ✅ npm install
- ✅ Vytváranie súborov
- ✅ Úpravy kódu
- ✅ Git operácie
- ✅ Build príkazy

**NEMÔŽEM** spúšťať:
- ❌ `npx convex dev` (vyžaduje interaktívny vstup)
- ❌ Príkazy, ktoré vyžadujú manuálny vstup

## 🔐 Bezpečnostné upozornenie

**DÔLEŽITÉ:** Poskytli ste **LIVE Stripe keys** (pk_live_ a sk_live_).

Uistite sa, že:
1. ✅ `.env.local` je v `.gitignore` (už je)
2. ✅ Nikdy necommitnite `.env.local` do gitu
3. ✅ Pre development zvážte použitie **test keys** (pk_test_ a sk_test_)

## 📝 Ďalšie kroky po nastavení:

1. **Testovanie autentifikácie:**
   - Prejdite na http://localhost:3000/signup
   - Vytvorte testovací účet
   - Skontrolujte, či funguje login

2. **Stripe Connect setup:**
   - V Stripe Dashboard → Settings → Connect
   - Aktivujte Stripe Connect
   - Nastavte Platform model
   - Získajte webhook secret pre `.env.local`

3. **Testovanie funkcionalít:**
   - Vytvorte produkt v dashboarde
   - Testujte marketplace
   - Skontrolujte, či sa produkty zobrazujú

## 🆘 Problémy?

Ak narazíte na problémy:
1. Skontrolujte, či bežia oba servery (Convex + Next.js)
2. Skontrolujte `.env.local` - či je tam Convex URL
3. Pozrite si Convex logs v termináli
4. Skontrolujte Next.js logs v termináli

---

**Pripravené na spustenie!** Stačí spustiť `npx convex dev` a potom `npm run dev` v novom termináli.
