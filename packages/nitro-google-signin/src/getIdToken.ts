import { getGoogleSignInErrorCode } from './getGoogleSignInErrorCode'
import { GoogleSignIn } from './GoogleSignIn.nitro'

/**
 * Returns an ID token of the signed-in user, valid for at least five more minutes, to send to your backend.
 * Resolves `undefined` when no user is signed in; rejects like {@linkcode GoogleSignIn.getTokens} otherwise.
 */
export async function getIdToken(): Promise<string | undefined> {
  try {
    const { idToken } = await GoogleSignIn.getTokens()
    return idToken
  } catch (error) {
    if (getGoogleSignInErrorCode(error) === 'SIGN_IN_REQUIRED') return undefined
    throw error
  }
}
