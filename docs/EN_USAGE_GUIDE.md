# Beginner Usage Guide

This guide explains how to collect data after your token is configured.

## 1. Open The Project Folder

In your terminal:

```bash
cd instagram-insights-local-sync
```

Check that you are in the right folder.

```bash
ls
```

You should see:

- `package.json`
- `.env.example`
- `src`
- `data`

## 2. Check Setup

```bash
npm run check
```

This does not call the live Instagram API. It only checks whether `.env.local` contains a token.

## 3. Test The Live API

```bash
npm run check:live
```

If it works, you will see your username and account type.

If it fails, the usual causes are token, account type, or permission problems.

## 4. Collect Raw Data Only

Start with a dry run so the CSV is not changed.

```bash
npm run sync:dry
```

Or:

```bash
node src/sync-all.js --limit 10
```

Raw JSON is saved in `data/raw/instagram/`.

## 5. Write To CSV

```bash
npm run sync
```

This runs:

```bash
node src/sync-all.js --limit 10 --write-csv --append-new
```

Meaning:

- Check the latest 10 media items.
- Fetch Insights.
- Add new CSV rows when needed.
- Write only due 24h/48h/72h snapshots.

## 6. Why Are Many Rows Skipped?

That can be normal.

If a post was published 4 hours ago, the 24h snapshot is not due yet.

```text
skipped: 24h not due yet
```

If a post is already 3 days old, writing a 24h snapshot now would be inaccurate. The default behavior is to skip it.

```text
skipped: 24h window passed
```

## 7. Open The CSV

CSV location:

```text
data/content-performance.csv
```

It is created automatically on the first successful sync that writes data.

Important columns:

| Column | Meaning |
|:---|:---|
| `published_at` | Instagram publish timestamp |
| `content_id` | Tool-generated content ID |
| `media_id` | Instagram media ID |
| `format` | reel, carousel, image, video |
| `24h_reach` | 24h reach snapshot |
| `24h_saved` | 24h saved count |
| `24h_save_rate` | saved / reach x 100 |
| `notes` | API notes |

## 8. Validate CSV

```bash
npm run validate
```

Validation checks:

- Header shape
- Save-rate calculations

Warnings are not always failures. Some media may not have every metric.

## 9. Schedule Sync

### Windows

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/register-task.ps1
```

Default interval is 60 minutes.

Check status:

```powershell
Get-ScheduledTask -TaskName "Instagram Insights Local Sync" | Select-Object TaskName,State
Get-ScheduledTaskInfo -TaskName "Instagram Insights Local Sync" | Select-Object LastRunTime,LastTaskResult,NextRunTime
```

### macOS/Linux

Open crontab:

```bash
crontab -e
```

Add:

```bash
0 * * * * cd /path/to/instagram-insights-local-sync && bash scripts/run-sync.sh 10
```

## 10. When Token Expires

Symptoms:

- `Invalid OAuth access token`
- `Session has expired`
- `Error validating access token`

Fix:

1. Open Meta for Developers.
2. Generate a new token.
3. Replace `INSTAGRAM_ACCESS_TOKEN` in `.env.local`.
4. Run `npm run check:live`.

## 11. Do Not Publish Real Data

Never push these files to GitHub:

- `.env.local`
- `data/content-performance.csv`
- `data/raw/instagram/`

The included `.gitignore` excludes them by default.
