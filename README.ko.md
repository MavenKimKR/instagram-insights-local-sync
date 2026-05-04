# Instagram Insights Local Sync

인스타그램 Creator/Business 계정의 게시물 성과를 로컬 CSV로 모으는 작은 오픈소스 도구입니다.

초보자용 전체 설정법은 [docs/KO_BEGINNER_META_SETUP.md](docs/KO_BEGINNER_META_SETUP.md)를 먼저 읽으세요.

## 이 도구가 하는 일

- 최근 인스타 게시물을 가져옵니다.
- 게시물별 Insights 지표를 가져옵니다.
- 원본 API 응답을 `data/raw/instagram/`에 JSON으로 저장합니다.
- 24h, 48h, 72h 측정 시간이 된 게시물만 `data/content-performance.csv`에 기록합니다.
- 너무 이르거나 너무 늦은 값은 자동으로 건너뜁니다.

## 이 도구가 하지 않는 일

- 개인 계정 데이터를 가져오지 않습니다. Creator/Business 계정이 필요합니다.
- 과거에 수집하지 않은 24h/48h/72h 데이터를 복원하지 않습니다.
- 광고 성과, 유료 도달, DM 전체 백업을 수집하지 않습니다.
- 여러 사용자가 로그인하는 SaaS 인증 서버를 제공하지 않습니다.

## 준비물

- Node.js 18 이상
- Instagram Creator 또는 Business 계정
- Meta for Developers 앱
- Instagram API 액세스 토큰

## 빠른 시작

```powershell
git clone https://github.com/YOUR_NAME/instagram-insights-local-sync.git
cd instagram-insights-local-sync
copy .env.example .env.local
```

`.env.local`에 토큰을 넣습니다.

```env
INSTAGRAM_ACCESS_TOKEN=여기에_내_토큰
```

설정 확인:

```powershell
npm run check
```

라이브 API 확인:

```powershell
npm run check:live
```

최근 게시물 원본만 수집:

```powershell
npm run fetch:media
```

CSV까지 반영:

```powershell
npm run sync
```

CSV 검증:

```powershell
npm run validate
```

## 직접 명령으로 실행

```powershell
node src/sync-all.js --limit 10 --write-csv --append-new
```

옵션:

| 옵션 | 의미 |
|:---|:---|
| `--limit 10` | 최근 게시물 10개 확인 |
| `--write-csv` | CSV에 기록 |
| `--append-new` | CSV에 없는 새 게시물 행 생성 |
| `--periods 24h,48h,72h` | 확인할 측정 구간 |
| `--dry-run` | 원본만 저장하고 CSV는 변경하지 않음 |
| `--overwrite` | 기존 측정값 덮어쓰기, 복구 상황에서만 사용 |
| `--force-period` | 시간이 안 됐어도 강제 기록, 디버그용 |
| `--allow-late` | 너무 지난 값도 기록, 디버그용 |

## 정기 실행

Windows:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/register-task.ps1
```

Mac/Linux cron 예시:

```bash
0 * * * * cd /path/to/instagram-insights-local-sync && bash scripts/run-sync.sh 10
```

## 데이터 파일

공개 저장소에는 실제 데이터가 올라가지 않습니다.

- 샘플 헤더: `data/content-performance.example.csv`
- 실제 CSV: `data/content-performance.csv`
- 실제 원본 JSON: `data/raw/instagram/`

`.gitignore`가 실제 데이터와 토큰 파일을 제외합니다.

## 자세한 문서

- [초보용 Meta 설정 가이드](docs/KO_BEGINNER_META_SETUP.md)
- [초보용 사용 가이드](docs/KO_USAGE_GUIDE.md)
- [공개 저장소 출시 가이드](docs/KO_PUBLISHING_GUIDE.md)
- [English README](README.md)

## 공식 참고

- Meta Instagram API Postman 문서: https://www.postman.com/meta/instagram/documentation/6yqw8pt/instagram-api
- Instagram API with Instagram Login: https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/
- Instagram Platform 개요: https://developers.facebook.com/docs/instagram-platform/overview/
