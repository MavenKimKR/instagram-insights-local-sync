# 초보용 Meta 개발자 설정 가이드

기준일: 2026-05-05

Meta 개발자 화면은 자주 바뀝니다. 버튼 이름이 조금 달라도 목표는 같습니다.

목표:

1. Meta for Developers에서 앱을 만든다.
2. Instagram API를 추가한다.
3. 내 Creator 또는 Business 인스타 계정을 연결한다.
4. 액세스 토큰을 만든다.
5. 그 토큰을 `.env.local`에 넣는다.

## 0. 먼저 알아야 할 것

### 어디에 로그인하나요?

처음 시작은 **Meta for Developers**입니다.

- 보통 Facebook/Meta 계정으로 로그인합니다.
- 인스타 계정은 나중에 "계정 연결" 또는 "Authorize" 단계에서 연결합니다.
- 인스타 앱에서 토큰을 찾는 것이 아닙니다.

### 어떤 인스타 계정이 필요한가요?

개인 계정은 안 됩니다.

필요한 계정:

- Creator 계정
- Business 계정

확인 방법:

1. 인스타그램 앱 열기
2. 프로필로 이동
3. 설정 및 개인정보
4. 계정 유형 또는 비즈니스 도구 확인
5. Creator 또는 Business로 되어 있는지 확인

### 어떤 API 흐름을 쓰나요?

초보자는 **Instagram API with Instagram Login**을 권장합니다.

이 도구는 `https://graph.instagram.com`을 사용하며, `/me`, `/me/media`, `/{media-id}/insights`를 호출합니다.

## 1. Meta for Developers 들어가기

1. 브라우저에서 https://developers.facebook.com/ 로 이동합니다.
2. 오른쪽 위에서 로그인합니다.
3. 처음이라면 개발자 계정 등록 화면이 나올 수 있습니다.
4. 약관 동의, 이메일 확인, 본인 확인이 나오면 순서대로 진행합니다.

막히는 경우:

- Facebook 계정으로 로그인해도 됩니다.
- Meta 계정 화면이 나오면 그 흐름대로 계속 진행하면 됩니다.
- 중요한 것은 Meta 개발자 대시보드에 들어가는 것입니다.

## 2. 앱 만들기

1. 상단 메뉴에서 **My Apps** 또는 **내 앱**을 누릅니다.
2. **Create App** 또는 **앱 만들기**를 누릅니다.
3. 앱 이름을 입력합니다.
   - 예: `My Instagram Insights Sync`
4. 연락 이메일을 확인합니다.
5. 앱 유형 또는 사용 사례를 고르는 화면이 나오면 Instagram API를 쓸 수 있는 유형을 고릅니다.
   - 보통 `Business` 또는 비즈니스 도구 계열을 고르면 됩니다.
6. 만들기를 완료합니다.

화면 이름이 다를 수 있습니다. 핵심은 **Instagram API 제품을 추가할 수 있는 앱**을 만드는 것입니다.

## 3. Instagram API 추가

앱 대시보드 안에서:

1. 왼쪽 메뉴 또는 제품 추가 영역을 봅니다.
2. **Add products** 또는 **제품 추가**를 찾습니다.
3. **Instagram API** 또는 **Instagram Platform**을 찾습니다.
4. 설정을 시작합니다.
5. API 유형 선택 화면이 나오면 **Instagram API with Instagram Login**을 고릅니다.

주의:

- `Instagram Basic Display API`는 예전 방식입니다. 새 프로젝트에서는 쓰지 마세요.
- `Instagram API with Facebook Login`도 가능하지만, Facebook Page 연결이 필요해서 초보자에게 더 복잡할 수 있습니다.

## 4. 권한 선택

이 도구의 기본 수집에는 아래 권한이 중요합니다.

- `instagram_business_basic`

나중에 댓글, 메시지, 게시까지 확장하려면 추가 권한이 필요할 수 있습니다.

- `instagram_business_manage_comments`
- `instagram_business_manage_messages`
- `instagram_business_content_publish`

처음에는 기본 수집부터 성공시키세요. 메시지나 게시 권한은 지금 필요하지 않습니다.

## 5. 인스타 계정 연결

대시보드에서 Instagram API 설정 화면을 찾습니다.

보통 아래와 비슷한 버튼이 있습니다.

- Add account
- Connect account
- Generate access token
- Set up Instagram Login
- Add Instagram tester

진행 순서:

1. 인스타 계정 연결 버튼을 누릅니다.
2. 인스타그램 로그인 화면이 뜨면 Creator/Business 계정으로 로그인합니다.
3. 권한 요청 화면이 나오면 허용합니다.
4. 연결이 완료되면 대시보드로 돌아옵니다.

## 6. 액세스 토큰 만들기

Instagram API 설정 화면에서:

1. **Generate access token** 또는 **액세스 토큰 생성**을 누릅니다.
2. 연결된 인스타 계정을 선택합니다.
3. 권한을 확인합니다.
4. 토큰이 생성되면 복사합니다.

중요:

- 토큰은 비밀번호처럼 다뤄야 합니다.
- 토큰을 GitHub, 블로그, 스크린샷, 채팅에 올리지 마세요.
- 이 도구는 토큰 전체를 출력하지 않습니다.

## 7. `.env.local`에 토큰 넣기

프로젝트 폴더에서:

```powershell
copy .env.example .env.local
```

Mac/Linux:

```bash
cp .env.example .env.local
```

`.env.local`을 열고 아래 줄을 바꿉니다.

```env
INSTAGRAM_ACCESS_TOKEN=여기에_내_토큰
```

선택으로 `INSTAGRAM_USER_ID`를 넣을 수 있지만 필수는 아닙니다. 이 도구는 `/me`를 호출해서 계정을 확인합니다.

## 8. 로컬 설정 확인

```powershell
npm run check
```

정상 예시:

```text
Instagram Insights Local Sync setup check
- access token: found
- local setup: ready
```

## 9. 라이브 API 확인

```powershell
npm run check:live
```

정상이라면 이런 정보가 나옵니다.

```text
Live API test: ok
- username: your_username
- account_type: MEDIA_CREATOR
- media_count: 12
```

여기까지 되면 토큰 연결은 성공입니다.

## 10. 자주 막히는 상황

### "사용할 수 있는 구성 없음" 또는 "No configurations available"

가능한 원인:

- Instagram API 제품 설정이 끝나지 않았습니다.
- Instagram Login 설정을 만들지 않았습니다.
- 인스타 계정을 아직 연결하지 않았습니다.
- 앱 안에서 Instagram API가 아닌 다른 제품 화면에 있습니다.

해결:

1. 앱 대시보드로 돌아갑니다.
2. Instagram API 제품이 추가되어 있는지 확인합니다.
3. Instagram API with Instagram Login 설정을 완료합니다.
4. Creator/Business 인스타 계정을 연결합니다.
5. 다시 토큰 생성을 시도합니다.

### 개인 계정이라서 안 되는 경우

개인 인스타 계정은 공식 API 접근이 제한됩니다.

해결:

1. 인스타 앱에서 Creator 또는 Business 계정으로 전환합니다.
2. Meta 대시보드에서 계정 연결을 다시 진행합니다.

### 토큰 오류

오류 예:

- Invalid OAuth access token
- Error validating access token
- Session has expired

해결:

1. Meta 대시보드에서 새 토큰을 만듭니다.
2. `.env.local`의 `INSTAGRAM_ACCESS_TOKEN`을 새 값으로 바꿉니다.
3. `npm run check:live`를 다시 실행합니다.

### Insights 지표 일부가 비는 경우

게시물 유형이나 API 권한에 따라 일부 지표가 없을 수 있습니다.

이 도구는 가능한 지표만 기록하고, 없는 지표는 비워둡니다. 없는 값을 추정하지 않습니다.

## 11. 공식 참고

- Meta Instagram API Postman 문서: https://www.postman.com/meta/instagram/documentation/6yqw8pt/instagram-api
- Instagram API with Instagram Login: https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/
- Instagram Platform 개요: https://developers.facebook.com/docs/instagram-platform/overview/
- Graph API Explorer: https://developers.facebook.com/tools/explorer/
