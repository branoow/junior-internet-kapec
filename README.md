# Content Creator Platform

Komplexná webová aplikácia pre tvorcov obsahu s integrovaným clipping systémom.

## Technologický Stack

- **Frontend**: Next.js 14+ (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Convex (real-time database + backend functions)
- **Autentifikácia**: Convex Auth
- **Platobný systém**: Stripe Connect
- **State Management**: Zustand
- **Formuláre**: React Hook Form + Zod

## Inštalácia

1. **Nainštalujte závislosti:**
```bash
npm install
```

2. **Nastavte Convex:**
```bash
npx convex dev
```
Toto vytvorí nový Convex projekt a vygeneruje potrebné súbory.

3. **Vytvorte `.env.local` súbor:**
```bash
cp .env.local.example .env.local
```

4. **Vyplňte environment premenné:**
- `NEXT_PUBLIC_CONVEX_URL` - URL z Convex dashboardu
- `STRIPE_SECRET_KEY` - Stripe secret key
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` - Stripe publishable key
- `STRIPE_WEBHOOK_SECRET` - Stripe webhook secret

5. **Spustite development server:**
```bash
npm run dev
```

## Štruktúra projektu

```
/app
  /(auth) - Autentifikačné stránky
  /(dashboard) - Dashboard pre tvorcov
  /(public) - Verejné stránky (marketplace)
/convex
  /functions - Convex backend functions
  schema.ts - Databázová schéma
/components
  /ui - shadcn/ui komponenty
/lib - Utility funkcie a konfigurácie
```

## Funkcionality

### Pre tvorcov obsahu:
- ✅ Vytváranie a správa produktov
- ✅ Dashboard s prehľadom príjmov
- ✅ Clip request systém
- ✅ Stripe Connect integrácia

### Pre zákazníkov:
- ✅ Marketplace pre prehľadávanie produktov
- ✅ Nákup produktov
- ✅ Správa objednávok

### Pre clipperov:
- ✅ Prehľad dostupných clip requests
- ✅ Upload dokončených clipov
- ✅ Feedback systém

## Ďalšie kroky

1. Implementovať Stripe Connect onboarding flow
2. Pridať video upload a processing
3. Implementovať messaging systém
4. Pridať notifikácie
5. Vytvoriť admin panel

## Licencia

MIT
