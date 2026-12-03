import type { GoogleSignIn } from '../GoogleSignIn.nitro'

/**
 * Configures the OAuth clients and the sign-in request of {@linkcode GoogleSignIn}.
 *
 * @see {@linkcode GoogleSignIn.configure}
 */
export interface GoogleSignInConfiguration {
  /**
   * The Web application OAuth client ID (`*.apps.googleusercontent.com`) of your backend.
   * ID tokens are issued for this audience, and server auth codes are exchanged with it.
   *
   * Defaults to the native configuration: `GIDServerClientID` in the iOS `Info.plist`, and the Android
   * `default_web_client_id` string resource, which the Google Services Gradle plugin generates from `google-services.json`.
   */
  webClientId?: string
  /**
   * The iOS OAuth client ID. Defaults to `GIDClientID` in `Info.plist`, then to `CLIENT_ID` in `GoogleService-Info.plist`.
   * Its reversed form must be registered as a URL scheme in `Info.plist`.
   * Ignored on Android.
   */
  iosClientId?: string
  /**
   * Requests a one-time `serverAuthCode` for your backend from interactive sign-in and {@linkcode GoogleSignIn.requestScopes}.
   * Defaults to `false`.
   */
  requestOfflineAccess?: boolean
  /**
   * Restricts sign-in to accounts of this Google Workspace domain, such as `example.com`.
   * Validate the `hd` claim of the ID token on your backend as well.
   */
  hostedDomain?: string
  /**
   * The nonce embedded in the ID token. A random nonce is generated for each request when omitted.
   */
  nonce?: string
  /**
   * Full OAuth scope URLs requested at sign-in in addition to `openid`, `email` and `profile`,
   * such as `https://www.googleapis.com/auth/drive.file`.
   */
  scopes?: string[]
  /**
   * Lets {@linkcode GoogleSignIn.signIn} finish without showing UI when exactly one authorized account exists.
   * Defaults to `false`. Android only; iOS restores the previous user without UI either way.
   */
  enableAutoSelect?: boolean
}
