# Nastavenie projektu

## Krok 1: Nastavenie Convex

1. Spustite Convex development server:
```bash
npx convex dev
```

2. Pri prvom spustení:
   - Vytvorí sa nový Convex projekt
   - Zobrazí sa URL, ktorú pridáte do `.env.local` ako `NEXT_PUBLIC_CONVEX_URL`
   - Convex automaticky vygeneruje `_generated` súbory

3. Po dokončení nastavenia Convex:
   - Všetky funkcie v `convex/functions/` budú automaticky dostupné
   - Schema v `convex/schema.ts` sa aplikuje na databázu

## Krok 2: Nastavenie environment premenných

Vytvorte `.env.local` súbor (skopírujte z `.env.local.example`):

```bash
# Convex (získate z Convex dashboardu po spustení npx convex dev)
NEXT_PUBLIC_CONVEX_URL=https://your-project.convex.cloud

# Stripe Connect
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

## Krok 3: Nastavenie Stripe Connect

1. Vytvorte Stripe účet na https://stripe.com
2. Prejdite do Stripe Dashboard → Settings → Connect
3. Aktivujte Stripe Connect
4. Vyberte "Platform" model
5. Nastavte application fee (napr. 10%)
6. Získajte API keys z Dashboard → Developers → API keys

## Krok 4: Oprava Auth integrácie

**DÔLEŽITÉ**: Convex Auth API sa môže líšiť. Skontrolujte dokumentáciu:
- https://docs.convex.dev/auth

Ak používate `@convex-dev/auth`, možno budete musieť upraviť:
- `convex/auth.ts` - auth konfigurácia
- `convex/functions/users.ts` - auth helper funkcie
- Všetky súbory používajúce `ctx.auth.getUserIdentity()`

**Alternatíva**: Použite jednoduchšiu autentifikáciu cez Convex:
```typescript
// V convex/functions/users.ts
export const getCurrent = query({
  handler: async (ctx) => {
    // Convex má built-in auth
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    // ...
  },
});
```

## Krok 5: Spustenie projektu

```bash
# Terminal 1: Convex backend
npx convex dev

# Terminal 2: Next.js frontend
npm run dev
```

## Krok 6: Testovanie

1. Otvorte http://localhost:3000
2. Vytvorte účet cez `/signup`
3. Prihláste sa cez `/login`
4. Prejdite na `/dashboard`

## Známé problémy a riešenia

### Auth nefunguje
- Skontrolujte, či je `@convex-dev/auth` správne nainštalovaný
- Overte, či `NEXT_PUBLIC_CONVEX_URL` je správne nastavené
- Skontrolujte Convex logs v termináli

### Stripe webhook nefunguje
- Použite Stripe CLI pre lokálne testovanie: `stripe listen --forward-to localhost:3000/api/stripe-webhook`
- Skontrolujte, či webhook endpoint v `convex/http.ts` je správne nastavený

### TypeScript chyby
- Spustite `npx convex dev` - vygeneruje typy
- Skontrolujte, či všetky importy sú správne

## Ďalšie kroky

1. ✅ Základná štruktúra projektu
2. ✅ Convex schema a functions
3. ✅ Autentifikačné stránky
4. ✅ Creator Dashboard
5. ⏳ Stripe Connect integrácia (potrebuje testovanie)
6. ⏳ Video upload systém
7. ⏳ Clipping marketplace
8. ⏳ Notifikácie systém

## Podpora

Pre problémy s Convex: https://docs.convex.dev
Pre problémy s Stripe: https://stripe.com/docs
