import { GoogleSignIn } from './GoogleSignIn.nitro'
import { isSignInSuccess } from './isSignInSuccess'
import type { GoogleSession } from './types/GoogleSession'

/**
 * Signs the user in with one call: restores a returning user through {@linkcode GoogleSignIn.signIn}, and shows
 * {@linkcode GoogleSignIn.presentExplicitSignIn} only when there is no saved credential.
 *
 * Resolves the session, or `undefined` when the user cancels. Rejects like the methods it calls; call
 * {@linkcode GoogleSignIn.configure} first.
 */
export async function signInWithGoogle(): Promise<GoogleSession | undefined> {
  const returning = await GoogleSignIn.signIn()
  if (isSignInSuccess(returning)) return returning.session
  if (returning.type === 'cancelled') return undefined
  const explicit = await GoogleSignIn.presentExplicitSignIn()
  return isSignInSuccess(explicit) ? explicit.session : undefined
}
