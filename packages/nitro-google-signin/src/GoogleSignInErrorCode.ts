/**
 * Every code that `GoogleSignIn` writes into the `[CODE]` tag of its error messages.
 *
 * @see {@linkcode GoogleSignInErrorCode}
 */
export const googleSignInErrorCodes = [
  'NOT_CONFIGURED',
  'NO_PRESENTER',
  'IN_PROGRESS',
  'SIGN_IN_REQUIRED',
  'SIGN_IN_CANCELLED',
  'SIGN_IN_FAILED',
  'DEVELOPER_ERROR',
  'PLAY_SERVICES_NOT_AVAILABLE',
  'SIGN_OUT_FAILED',
  'REVOKE_ACCESS_FAILED',
] as const

/**
 * Classifies a `GoogleSignIn` failure.
 *
 * - `NOT_CONFIGURED`: `configure` was not called, or a client ID could not be resolved.
 * - `NO_PRESENTER`: no foreground Activity or view controller can present the sign-in or consent UI.
 * - `IN_PROGRESS`: another sign-in, `requestScopes` or consent flow is already running.
 * - `SIGN_IN_REQUIRED`: the call needs a signed-in user.
 * - `SIGN_IN_CANCELLED`: the user declined a consent screen, or dismissed the account sheet of an Android ID token refresh.
 * - `SIGN_IN_FAILED`: Google could not complete the sign-in or authorization.
 * - `DEVELOPER_ERROR`: the OAuth clients are misconfigured, such as a missing SHA-1 fingerprint or URL scheme.
 * - `PLAY_SERVICES_NOT_AVAILABLE`: Google Play services are missing, disabled or outdated (Android).
 * - `SIGN_OUT_FAILED`: the stored credential state could not be cleared.
 * - `REVOKE_ACCESS_FAILED`: Google could not revoke the grant.
 */
export type GoogleSignInErrorCode = (typeof googleSignInErrorCodes)[number]
