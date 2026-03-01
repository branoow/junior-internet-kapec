# Nahratie projektu na GitHub – krok za krokom

Projekt má už inicializovaný Git a všetky súbory sú pripravené na commit. Dokončiť musíš len nastavenie identity a prepojenie s GitHubom.

---

## Krok 1: Nastav Git identitu (iba raz na tomto počítači)

V termináli spusti (nahraď skutočným menom a e-mailom, ktorý máš na GitHub):

```powershell
git config --global user.email "tvoj@email.com"
git config --global user.name "Tvoje Meno"
```

Príklad:
```powershell
git config --global user.email "branislav@example.com"
git config --global user.name "Branislav Kapec"
```

---

## Krok 2: Vytvor prvý commit

V priečinku projektu (`content-creator-platform`) spusti:

```powershell
cd "c:\Users\Branislav Kapec\rpjv2\content-creator-platform"
git commit -m "Initial commit: Content Creator Platform"
```

---

## Krok 3: Prepoj lokálny repozitár s GitHubom

Na GitHub.com si vytvoril nový repozitár. Skopíruj jeho URL – vyzerá napríklad takto:
- **HTTPS:** `https://github.com/TVOJE_USERNAME/NAZOV-REPO.git`
- **SSH:** `git@github.com:TVOJE_USERNAME/NAZOV-REPO.git`

Potom spusti (nahraď URL svojou):

```powershell
git remote add origin https://github.com/TVOJE_USERNAME/NAZOV-REPO.git
```

---

## Krok 4: Premenuj vetvu na `main` (ak GitHub očakáva main)

GitHub často očakáva vetvu `main`. Ak máš lokálne `master`, premenuj:

```powershell
git branch -M main
```

---

## Krok 5: Nahraj kód na GitHub

```powershell
git push -u origin main
```

Ak GitHub vyžaduje prihlásenie, zobrazí sa okno alebo výzva v termináli – prihlás sa svojím GitHub účtom.

---

## Zhrnutie príkazov (po nastavení mena a e-mailu)

```powershell
cd "c:\Users\Branislav Kapec\rpjv2\content-creator-platform"
git config --global user.email "tvoj@email.com"
git config --global user.name "Tvoje Meno"
git commit -m "Initial commit: Content Creator Platform"
git remote add origin https://github.com/TVOJE_USERNAME/NAZOV-REPO.git
git branch -M main
git push -u origin main
```

---

## Čo už je hotové

- Git repozitár je inicializovaný v `content-creator-platform`
- Všetky súbory sú pridané do stage (`git add -A`)
- `.gitignore` už vylučuje `node_modules`, `.env`, `.next` atď.

Stačí dokončiť Kroky 1–5 podľa svojho účtu a URL repozitára.
