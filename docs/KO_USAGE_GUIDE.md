# 초보용 사용 가이드

이 문서는 토큰 설정이 끝난 뒤 실제로 데이터를 모으는 방법을 설명합니다.

## 1. 폴더 열기

터미널에서 프로젝트 폴더로 이동합니다.

```powershell
cd instagram-insights-local-sync
```

현재 폴더가 맞는지 확인합니다.

```powershell
dir
```

아래 파일들이 보이면 맞습니다.

- `package.json`
- `.env.example`
- `src`
- `data`

## 2. 설정 확인

```powershell
npm run check
```

이 명령은 인터넷 API를 부르지 않습니다. `.env.local`에 토큰이 있는지만 확인합니다.

## 3. 실제 인스타 API 확인

```powershell
npm run check:live
```

성공하면 계정 이름과 계정 유형이 나옵니다.

실패하면 대부분 토큰, 계정 유형, 권한 문제입니다.

## 4. 원본만 수집하기

처음에는 CSV를 바꾸지 말고 원본만 수집해보세요.

```powershell
npm run sync:dry
```

또는:

```powershell
node src/sync-all.js --limit 10
```

결과는 `data/raw/instagram/`에 JSON으로 저장됩니다.

## 5. CSV까지 기록하기

```powershell
npm run sync
```

이 명령은 내부적으로 아래와 같습니다.

```powershell
node src/sync-all.js --limit 10 --write-csv --append-new
```

의미:

- 최근 게시물 10개 확인
- Insights 수집
- 새 게시물이면 CSV 행 생성
- 24h/48h/72h 중 기록 가능한 시점만 저장

## 6. 왜 skipped가 많이 나오나요?

정상일 수 있습니다.

예를 들어 게시물이 4시간 전에 올라왔다면 24h 값은 아직 기록하면 안 됩니다.

```text
skipped: 24h not due yet
```

반대로 3일이 지난 게시물에 24h 값을 지금 넣으면 정확한 24h 값이 아닙니다. 그래서 기본값은 건너뜁니다.

```text
skipped: 24h window passed
```

## 7. CSV 열기

CSV 위치:

```text
data/content-performance.csv
```

처음 성공한 동기화 때 자동으로 만들어집니다.

주요 컬럼:

| 컬럼 | 의미 |
|:---|:---|
| `published_at` | 인스타 게시 시각 |
| `content_id` | 도구가 만든 콘텐츠 ID |
| `media_id` | 인스타 미디어 ID |
| `format` | reel, carousel, image, video |
| `24h_reach` | 24시간 측정 도달 |
| `24h_saved` | 24시간 측정 저장 |
| `24h_save_rate` | 저장수 / 도달 x 100 |
| `notes` | API 기록 메모 |

## 8. CSV 검증

```powershell
npm run validate
```

검증은 두 가지를 봅니다.

- 헤더가 맞는지
- 저장률 계산이 맞는지

경고가 나와도 무조건 실패는 아닙니다. 일부 지표가 없는 게시물은 빈 값이 있을 수 있습니다.

## 9. 정기 실행

### Windows

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/register-task.ps1
```

기본값은 60분마다 실행입니다.

상태 확인:

```powershell
Get-ScheduledTask -TaskName "Instagram Insights Local Sync" | Select-Object TaskName,State
Get-ScheduledTaskInfo -TaskName "Instagram Insights Local Sync" | Select-Object LastRunTime,LastTaskResult,NextRunTime
```

### Mac/Linux

cron에 등록합니다.

```bash
crontab -e
```

아래 줄을 추가합니다.

```bash
0 * * * * cd /path/to/instagram-insights-local-sync && bash scripts/run-sync.sh 10
```

## 10. 토큰 만료 시

증상:

- `Invalid OAuth access token`
- `Session has expired`
- `Error validating access token`

해결:

1. Meta 개발자 대시보드로 갑니다.
2. 새 토큰을 생성합니다.
3. `.env.local`의 `INSTAGRAM_ACCESS_TOKEN`을 새 토큰으로 바꿉니다.
4. `npm run check:live`를 실행합니다.

## 11. 실제 데이터 공개 금지

GitHub에 올리면 안 되는 파일:

- `.env.local`
- `data/content-performance.csv`
- `data/raw/instagram/`

이 저장소의 `.gitignore`는 기본적으로 이 파일들을 제외합니다.
