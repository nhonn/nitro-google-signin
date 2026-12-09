---
title: Helpers
description: signInWithGoogle, getIdToken, isSignInSuccess and getGoogleSignInErrorCode.
---

```ts
import {
  getGoogleSignInErrorCode,
  getIdToken,
  isSignInSuccess,
  signInWithGoogle,
} from 'nitro-google-signin'
```

## signInWithGoogle

```ts
function signInWithGoogle(): Promise<GoogleSession | undefined>
```

Signs the user in with one call: restores a returning user through [`signIn`](/docs/api/google-sign-in#signin), and shows [`presentExplicitSignIn`](/docs/api/google-sign-in#presentexplicitsignin) only when there is no saved credential.

Resolves the session, or `undefined` when the user cancels. Rejects like the methods it calls. Call `configure` first.

```ts
const session = await signInWithGoogle()
if (session !== undefined) await sendToBackend(session.idToken)
```

## getIdToken

```ts
function getIdToken(): Promise<string | undefined>
```

Returns an ID token of the signed-in user, valid for at least five more minutes, to send to your backend. Resolves `undefined` when no user is signed in (`SIGN_IN_REQUIRED`); rejects like [`getTokens`](/docs/api/google-sign-in#gettokens) otherwise.

```ts
const idToken = await getIdToken()
const headers = idToken === undefined ? {} : { Authorization: `Bearer ${idToken}` }
```

## isSignInSuccess

```ts
function isSignInSuccess(
  result: SignInResult,
): result is SignInResult & { type: 'success'; session: GoogleSession }
```

Narrows a [`SignInResult`](/docs/api/types#signinresult) to a successful sign-in with its session.

```ts
const result = await GoogleSignIn.presentExplicitSignIn()
if (isSignInSuccess(result)) console.log(result.session.user.email)
```

## getGoogleSignInErrorCode

```ts
function getGoogleSignInErrorCode(error: unknown): GoogleSignInErrorCode | undefined
```

Returns the [`GoogleSignInErrorCode`](/docs/api/error-codes) of an error thrown or rejected by `GoogleSignIn`, or `undefined` for any other value, including non-`Error` values and errors without a known `[CODE]` tag.

```ts
try {
  await GoogleSignIn.getTokens()
} catch (error) {
  if (getGoogleSignInErrorCode(error) === 'SIGN_IN_REQUIRED') showSignIn()
  else throw error
}
```
