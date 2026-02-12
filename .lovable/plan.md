

# Fix Password Recovery Flow and Build Errors

## Problem
1. The "Forgot password?" link on the login page goes to `/forgot-password`, which doesn't exist (404).
2. There's no page to handle the password reset after clicking the email link.
3. Several pre-existing build errors are blocking the app from compiling.

## Plan

### 1. Create Forgot Password Page (`src/pages/ForgotPassword.tsx`)
- Simple form with email input
- Calls `supabase.auth.resetPasswordForEmail(email, { redirectTo: origin + '/reset-password' })`
- Shows success message after sending

### 2. Create Reset Password Page (`src/pages/ResetPassword.tsx`)
- Form with new password and confirm password fields
- Calls `supabase.auth.updateUser({ password })` to set the new password
- Redirects to login on success

### 3. Add Routes in `App.tsx`
- Add `/forgot-password` route pointing to `ForgotPassword`
- Add `/reset-password` route pointing to `ResetPassword`

### 4. Fix Build Errors
- **`src/components/ai/AIChat.tsx`**: Fix `sender` type to use `"user" | "assistant"` literal instead of `string`
- **`src/integrations/sentry.ts`**: Update deprecated Sentry imports (`@sentry/tracing`, `reactRouterV6Instrumentation`, `Replay`)
- **`src/lib/companyConfig.ts`**: Fix `"lowercase"` value to a valid option
- **`src/lib/socialAuth.ts`**: Fix type errors accessing `user`/`session` on OAuth response
- **`src/pages/AuthCallback.tsx`**: Remove reference to non-existent `refreshUser` method

## Technical Details

- Password reset uses the built-in authentication `resetPasswordForEmail` method which sends an email with a magic link
- The reset link redirects to `/reset-password` where the user sets a new password using `updateUser`
- The auth session is automatically established when the user clicks the email link, so `updateUser` works without re-authentication
