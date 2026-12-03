import type { GoogleSignIn } from '../GoogleSignIn.nitro'
import type { GoogleSignInConfiguration } from './GoogleSignInConfiguration'
import type { GoogleUser } from './GoogleUser'

/**
 * A signed-in Google account and the credentials issued for it.
 *
 * @see {@linkcode GoogleSignIn.getCurrentUser}
 */
export interface GoogleSession {
  /** The signed-in account's profile. */
  user: GoogleUser
  /**
   * The OAuth scopes granted to this app, including `openid`, `email` and `profile`.
   * Check it before calling {@linkcode GoogleSignIn.requestScopes}.
   */
  scopes: string[]
  /** The OpenID Connect ID token (JWT). Verify it on your backend. */
  idToken: string
  /**
   * A one-time OAuth code your backend exchanges for a refresh token. Present only after an interactive sign-in
   * with {@linkcode GoogleSignInConfiguration.requestOfflineAccess} enabled; never stored or restored.
   */
  serverAuthCode?: string
}
