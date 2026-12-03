import type { GoogleSignIn } from '../GoogleSignIn.nitro'
import type { GoogleSignInConfiguration } from './GoogleSignInConfiguration'

/**
 * Credentials for the scopes granted by {@linkcode GoogleSignIn.requestScopes}.
 */
export interface AuthorizationResult {
  /** An OAuth access token for calling Google APIs from the device. */
  accessToken: string
  /**
   * A one-time OAuth code for your backend, present when {@linkcode GoogleSignInConfiguration.requestOfflineAccess} is enabled.
   */
  serverAuthCode?: string
  /** Every scope now granted to the signed-in user. */
  scopes: string[]
}
