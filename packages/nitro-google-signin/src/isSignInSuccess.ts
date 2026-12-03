import type { GoogleSession } from './types/GoogleSession'
import type { SignInResult } from './types/SignInResult'

/**
 * Narrows a {@linkcode SignInResult} to a successful sign-in with its {@linkcode GoogleSession}.
 */
export function isSignInSuccess(
  result: SignInResult,
): result is SignInResult & { type: 'success'; session: GoogleSession } {
  return result.type === 'success' && result.session !== undefined
}
