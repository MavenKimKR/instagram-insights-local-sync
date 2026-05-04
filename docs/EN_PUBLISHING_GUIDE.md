# Open-Source Publishing Guide

This guide explains how to publish this folder as a public GitHub repository.

## 1. Check Before Publishing

Do not publish:

- `.env.local`
- real access tokens
- `data/content-performance.csv`
- `data/raw/instagram/`
- screenshots that expose private account analytics

Check:

```bash
git status --short
```

If you see a file containing a token, remove it before publishing.

## 2. Initialize A New Repository

Use only this folder as the public repository.

```bash
cd open-source/instagram-insights-local-sync
git init
git add .
git commit -m "Initial release"
```

## 3. Create A Public GitHub Repository

On GitHub:

1. Click the `+` button.
2. Click `New repository`.
3. Repository name: `instagram-insights-local-sync`.
4. Choose Public.
5. Do not generate a README, .gitignore, or license because they already exist.
6. Create the repository.

Then run the remote commands GitHub shows you.

Example:

```bash
git remote add origin https://github.com/YOUR_NAME/instagram-insights-local-sync.git
git branch -M main
git push -u origin main
```

## 4. Using GitHub CLI

If GitHub CLI is installed and logged in:

```bash
gh repo create instagram-insights-local-sync --public --source=. --remote=origin --push
```

## 5. Suggested Repository Description

```text
Beginner-friendly local Instagram Insights collector for Creator and Business accounts. Saves raw JSON and writes 24h/48h/72h CSV snapshots.
```

## 6. First Release Checklist

- English and Korean READMEs are present.
- Meta setup guides are present.
- No `.env.local`.
- No real CSV.
- No raw JSON.
- MIT License is present.
- `npm test` passes.

## 7. After Publishing

Most users will get stuck during Meta token generation. If you create an issue template, ask for:

- Account type: Creator or Business
- API flow they selected
- `npm run check` output
- `npm run check:live` error message

Never ask users to paste their full token.
