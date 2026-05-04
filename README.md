# Instagram Insights Local Sync

A small open-source tool that collects Instagram Insights for Creator and Business accounts into local CSV files.

If you are new to Meta Developer tools, start with [docs/EN_BEGINNER_META_SETUP.md](docs/EN_BEGINNER_META_SETUP.md).

## What It Does

- Fetches your recent Instagram media.
- Fetches media-level Insights.
- Saves raw API responses as JSON in `data/raw/instagram/`.
- Writes due 24h, 48h, and 72h snapshots into `data/content-performance.csv`.
- Skips snapshots that are too early or too late by default.

## What It Does Not Do

- It does not support personal Instagram accounts. You need a Creator or Business account.
- It does not recover 24h/48h/72h snapshots that were never collected.
- It does not collect ads, paid reach, or a full DM archive.
- It is not a multi-user SaaS OAuth server.

## Requirements

- Node.js 18 or newer
- Instagram Creator or Business account
- Meta for Developers app
- Instagram API access token

## Quick Start

```bash
git clone https://github.com/YOUR_NAME/instagram-insights-local-sync.git
cd instagram-insights-local-sync
cp .env.example .env.local
```

Paste your token into `.env.local`.

```env
INSTAGRAM_ACCESS_TOKEN=your_token_here
```

Check local setup:

```bash
npm run check
```

Test the live API:

```bash
npm run check:live
```

Fetch recent media only:

```bash
npm run fetch:media
```

Fetch Insights and update CSV:

```bash
npm run sync
```

Validate CSV:

```bash
npm run validate
```

## Direct Command

```bash
node src/sync-all.js --limit 10 --write-csv --append-new
```

Options:

| Option | Meaning |
|:---|:---|
| `--limit 10` | Check the latest 10 media items |
| `--write-csv` | Write to CSV |
| `--append-new` | Add rows for new media not yet in the CSV |
| `--periods 24h,48h,72h` | Measurement windows to check |
| `--dry-run` | Save raw JSON but do not change CSV |
| `--overwrite` | Overwrite existing metrics, for recovery only |
| `--force-period` | Write even if the window is not due, for debugging |
| `--allow-late` | Write late cumulative values, for debugging |

## Scheduling

Windows:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/register-task.ps1
```

macOS/Linux cron example:

```bash
0 * * * * cd /path/to/instagram-insights-local-sync && bash scripts/run-sync.sh 10
```

## Data Files

Do not commit real data.

- Example header: `data/content-performance.example.csv`
- Real CSV: `data/content-performance.csv`
- Raw JSON: `data/raw/instagram/`

`.gitignore` excludes tokens and real data by default.

## Documentation

- [Beginner Meta setup guide](docs/EN_BEGINNER_META_SETUP.md)
- [Beginner usage guide](docs/EN_USAGE_GUIDE.md)
- [Open-source publishing guide](docs/EN_PUBLISHING_GUIDE.md)
- [Korean README](README.ko.md)

## Official References

- Meta Instagram API Postman documentation: https://www.postman.com/meta/instagram/documentation/6yqw8pt/instagram-api
- Instagram API with Instagram Login: https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/
- Instagram Platform overview: https://developers.facebook.com/docs/instagram-platform/overview/
