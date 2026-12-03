import type { SignInResult } from './SignInResult'

/**
 * The outcome of a sign-in flow.
 *
 * - `success`: the user signed in; {@linkcode SignInResult.session} is set.
 * - `cancelled`: the user dismissed the sign-in UI.
 * - `noSavedCredential`: no account has authorized this app yet, or no previous sign-in can be restored.
 *
 * @see {@linkcode SignInResult.type}
 */
export type SignInResultType = 'success' | 'cancelled' | 'noSavedCredential'
