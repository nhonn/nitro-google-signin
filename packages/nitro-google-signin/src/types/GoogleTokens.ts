import type { GoogleSignIn } from '../GoogleSignIn.nitro'

/**
 * Fresh tokens of the signed-in user.
 *
 * @see {@linkcode GoogleSignIn.getTokens}
 */
export interface GoogleTokens {
  /** The OpenID Connect ID token (JWT). */
  idToken: string
  /** An OAuth access token for the granted scopes. */
  accessToken: string
}
