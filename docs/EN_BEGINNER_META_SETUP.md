# Beginner Meta Developer Setup Guide

Last updated: 2026-05-05

Meta changes the developer dashboard often. Button names may differ, but the goal is stable.

Goal:

1. Create a Meta for Developers app.
2. Add Instagram API.
3. Connect your Instagram Creator or Business account.
4. Generate an access token.
5. Paste that token into `.env.local`.

## 0. What You Need To Know First

### Where Do I Log In?

Start at **Meta for Developers**.

- You usually log in with a Facebook/Meta account.
- Your Instagram account is connected later during the account authorization step.
- You do not find the token inside the Instagram mobile app.

### Which Instagram Account Type Do I Need?

Personal accounts are not supported.

You need one of these:

- Creator account
- Business account

To check:

1. Open the Instagram app.
2. Go to your profile.
3. Open Settings and privacy.
4. Check account type or professional tools.
5. Confirm that it says Creator or Business.

### Which API Flow Should I Use?

For beginners, use **Instagram API with Instagram Login**.

This tool calls `https://graph.instagram.com` and uses `/me`, `/me/media`, and `/{media-id}/insights`.

## 1. Open Meta for Developers

1. Go to https://developers.facebook.com/.
2. Log in from the top-right menu.
3. If this is your first time, Meta may ask you to register as a developer.
4. Accept the terms, confirm email, and complete any identity checks shown.

If you are unsure:

- Logging in with Facebook is fine.
- A Meta account flow is also fine.
- The important goal is reaching the Meta developer dashboard.

## 2. Create An App

1. Click **My Apps**.
2. Click **Create App**.
3. Enter an app name.
   - Example: `My Instagram Insights Sync`
4. Confirm the contact email.
5. If Meta asks for an app type or use case, choose one that supports Instagram API.
   - `Business` or a business-tools use case is usually the right direction.
6. Finish app creation.

The exact screen may change. The key is creating an app where you can add the Instagram API product.

## 3. Add Instagram API

Inside your app dashboard:

1. Find **Add products**.
2. Look for **Instagram API** or **Instagram Platform**.
3. Start setup.
4. If Meta asks which API setup you want, choose **Instagram API with Instagram Login**.

Notes:

- Do not start with `Instagram Basic Display API`. It is the old path and should not be used for new projects.
- `Instagram API with Facebook Login` can work, but it requires Facebook Page linking and is more complex for beginners.

## 4. Choose Permissions

For this collector, the important basic permission is:

- `instagram_business_basic`

If you later expand into comments, messages, or publishing, you may need:

- `instagram_business_manage_comments`
- `instagram_business_manage_messages`
- `instagram_business_content_publish`

Start with data collection first. You do not need messaging or publishing permissions for the basic sync.

## 5. Connect Your Instagram Account

In the Instagram API setup area, look for a button similar to:

- Add account
- Connect account
- Generate access token
- Set up Instagram Login
- Add Instagram tester

Steps:

1. Click the account connection button.
2. When Instagram opens, log in with your Creator or Business account.
3. Approve the permission request.
4. Return to the Meta dashboard.

## 6. Generate An Access Token

In the Instagram API setup area:

1. Click **Generate access token**.
2. Select the connected Instagram account.
3. Confirm the requested permissions.
4. Copy the generated token.

Important:

- Treat the token like a password.
- Do not put it in GitHub, blog posts, screenshots, or chat messages.
- This tool masks token values in console output.

## 7. Put The Token In `.env.local`

From the project folder:

Windows:

```powershell
copy .env.example .env.local
```

macOS/Linux:

```bash
cp .env.example .env.local
```

Open `.env.local` and replace this line:

```env
INSTAGRAM_ACCESS_TOKEN=your_token_here
```

`INSTAGRAM_USER_ID` is optional. The tool calls `/me` to verify the connected account.

## 8. Check Local Setup

```bash
npm run check
```

Expected output:

```text
Instagram Insights Local Sync setup check
- access token: found
- local setup: ready
```

## 9. Test The Live API

```bash
npm run check:live
```

If it works, you will see something like:

```text
Live API test: ok
- username: your_username
- account_type: MEDIA_CREATOR
- media_count: 12
```

At this point your token is working.

## 10. Common Problems

### "No configurations available"

Possible causes:

- Instagram API product setup is not complete.
- Instagram Login configuration has not been created.
- Your Instagram account is not connected yet.
- You are in the wrong product area inside the app dashboard.

Fix:

1. Return to the app dashboard.
2. Confirm that Instagram API is added.
3. Complete Instagram API with Instagram Login setup.
4. Connect your Creator or Business Instagram account.
5. Try token generation again.

### Personal Account Not Supported

Personal Instagram accounts cannot be used for this API workflow.

Fix:

1. Switch the Instagram account to Creator or Business in the Instagram app.
2. Reconnect the account inside Meta for Developers.

### Token Error

Examples:

- Invalid OAuth access token
- Error validating access token
- Session has expired

Fix:

1. Generate a new token in the Meta dashboard.
2. Replace `INSTAGRAM_ACCESS_TOKEN` in `.env.local`.
3. Run `npm run check:live` again.

### Some Insight Metrics Are Empty

Some metrics may not be available for every media type or token permission.

This tool writes available metrics and leaves unavailable metrics blank. It does not invent missing numbers.

## 11. Official References

- Meta Instagram API Postman documentation: https://www.postman.com/meta/instagram/documentation/6yqw8pt/instagram-api
- Instagram API with Instagram Login: https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/
- Instagram Platform overview: https://developers.facebook.com/docs/instagram-platform/overview/
- Graph API Explorer: https://developers.facebook.com/tools/explorer/
