#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🔍 Kontrola nastavenia projektu...\n');

const checks = [
  {
    name: 'Súbor .env.local existuje',
    check: () => fs.existsSync(path.join(__dirname, '..', '.env.local')),
    fix: 'Vytvorte .env.local súbor (už je vytvorený)',
  },
  {
    name: 'Convex URL je nastavené',
    check: () => {
      const env = fs.readFileSync(path.join(__dirname, '..', '.env.local'), 'utf8');
      return env.includes('NEXT_PUBLIC_CONVEX_URL=') && 
             !env.includes('NEXT_PUBLIC_CONVEX_URL=\n') &&
             !env.includes('NEXT_PUBLIC_CONVEX_URL=\r\n');
    },
    fix: 'Spustite: npx convex dev a pridajte URL do .env.local',
  },
  {
    name: 'Stripe keys sú nastavené',
    check: () => {
      const env = fs.readFileSync(path.join(__dirname, '..', '.env.local'), 'utf8');
      return env.includes('STRIPE_SECRET_KEY=sk_') && 
             env.includes('NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_');
    },
    fix: 'Pridajte Stripe keys do .env.local (už sú pridané)',
  },
  {
    name: 'node_modules existujú',
    check: () => fs.existsSync(path.join(__dirname, '..', 'node_modules')),
    fix: 'Spustite: npm install',
  },
  {
    name: 'Convex schema existuje',
    check: () => fs.existsSync(path.join(__dirname, '..', 'convex', 'schema.ts')),
    fix: 'Vytvorte convex/schema.ts (už je vytvorený)',
  },
];

let allPassed = true;

checks.forEach(({ name, check, fix }) => {
  const passed = check();
  const icon = passed ? '✅' : '❌';
  console.log(`${icon} ${name}`);
  if (!passed) {
    console.log(`   💡 ${fix}\n`);
    allPassed = false;
  }
});

console.log('\n' + '='.repeat(50));

if (allPassed) {
  console.log('✅ Všetko je pripravené! Môžete spustiť:');
  console.log('   1. npx convex dev (v jednom termináli)');
  console.log('   2. npm run dev (v druhom termináli)');
} else {
  console.log('⚠️  Niektoré kontroly zlyhali. Skontrolujte vyššie.');
}

console.log('='.repeat(50));
