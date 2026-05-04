# 오픈소스 공개 가이드

이 문서는 이 폴더를 GitHub 공개 저장소로 올리는 방법입니다.

## 1. 공개 전 확인

아래 파일이 있으면 공개하면 안 됩니다.

- `.env.local`
- 실제 액세스 토큰
- `data/content-performance.csv`
- `data/raw/instagram/`
- 실제 계정 성과 캡처

확인:

```powershell
git status --short
```

토큰이 들어간 파일이 보이면 제거하세요.

## 2. 새 저장소로 분리

현재 폴더만 새 저장소로 쓰는 것을 권장합니다.

```powershell
cd open-source/instagram-insights-local-sync
git init
git add .
git commit -m "Initial release"
```

## 3. GitHub에서 공개 저장소 만들기

GitHub 웹사이트에서:

1. 오른쪽 위 `+` 버튼
2. `New repository`
3. Repository name: `instagram-insights-local-sync`
4. Public 선택
5. README, .gitignore, license는 이미 있으므로 추가 생성하지 않음
6. Create repository

그 다음 GitHub가 보여주는 remote 명령을 실행합니다.

예:

```powershell
git remote add origin https://github.com/YOUR_NAME/instagram-insights-local-sync.git
git branch -M main
git push -u origin main
```

## 4. GitHub CLI를 쓰는 경우

GitHub CLI가 로그인되어 있다면:

```powershell
gh repo create instagram-insights-local-sync --public --source=. --remote=origin --push
```

## 5. 공개 설명 문구 예시

```text
Instagram Insights Local Sync is a beginner-friendly local tool that helps Creator and Business accounts collect Instagram media insights into CSV. It saves raw JSON, writes 24h/48h/72h snapshots, and avoids committing tokens or private account data.
```

## 6. 첫 릴리스 체크리스트

- README 영어/한국어 확인
- Meta 설정 가이드 확인
- `.env.local` 없음
- 실제 CSV 없음
- 실제 raw JSON 없음
- MIT License 있음
- `npm test` 통과

## 7. 공개 후 주의

사용자가 가장 많이 막히는 곳은 Meta 토큰 발급입니다. Issue 템플릿을 만든다면 아래 정보를 요청하세요.

- 계정 유형: Creator/Business 여부
- 어떤 API 흐름을 골랐는지
- `npm run check` 결과
- `npm run check:live` 오류 메시지

토큰 원문은 절대 요청하지 마세요.
