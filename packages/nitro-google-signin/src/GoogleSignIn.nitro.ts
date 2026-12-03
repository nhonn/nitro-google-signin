import { Android, iOS, type HybridObject } from 'nitro-core'

import type { AuthorizationResult } from './types/AuthorizationResult'
import type { GoogleSession } from './types/GoogleSession'
import type { GoogleSignInConfiguration } from './types/GoogleSignInConfiguration'
import type { GoogleTokens } from './types/GoogleTokens'
import type { SignInResult } from './types/SignInResult'

export * from '#nitro/GoogleSignIn'

/**
 * Signs users in with their Google account: Credential Manager on Android and the Google Sign-In SDK on iOS.
 *
 * Call {@linkcode GoogleSignIn.configure} once before any other method. Failures reject with an `Error` whose
 * message starts with a `[CODE]` tag; read it with `getGoogleSignInErrorCode`. Sign-in methods and
 * {@linkcode GoogleSignIn.requestScopes} run one at a time; a call made while another runs rejects with `IN_PROGRESS`.
 */
@iOS({ language: 'swift', implementation: { className: 'HybridGoogleSignIn' } })
@Android({ language: 'kotlin', implementation: { className: 'HybridGoogleSignIn' } })
export declare class GoogleSignIn extends HybridObject {
  /**
   * Sets the OAuth clients and request options used by every later call. Call it again to change them.
   * Client IDs left out are read from the native configuration, see `GoogleSignInConfiguration.webClientId`.
   * Throws `NOT_CONFIGURED` when a client ID cannot be resolved.
   */
  static configure(configuration?: GoogleSignInConfiguration): void

  /**
   * Resolves when Google Play services can sign users in. Rejects with `PLAY_SERVICES_NOT_AVAILABLE` otherwise,
   * after showing Google's resolution dialog when `showResolutionDialog` is `true` (the default) and the user can fix it.
   * Always resolves on iOS.
   */
  static checkPlayServices(showResolutionDialog?: boolean): Promise<void>

  /**
   * Signs in a returning user. Android shows the accounts that already authorized this app;
   * iOS restores the previous sign-in without UI. Resolves `noSavedCredential` when there is none.
   */
  static signIn(): Promise<SignInResult>

  /**
   * Signs in with any Google account on the device, including accounts that never used this app.
   */
  static createAccount(): Promise<SignInResult>

  /**
   * Runs the flow of a "Sign in with Google" button: Google's account dialog on Android and the
   * interactive sign-in on iOS.
   */
  static presentExplicitSignIn(): Promise<SignInResult>

  /**
   * Asks the signed-in user to grant more OAuth scopes, showing consent when needed.
   * Rejects with `SIGN_IN_REQUIRED` without a user and `SIGN_IN_CANCELLED` when the user declines.
   *
   * @param scopes Full OAuth scope URLs.
   */
  static requestScopes(scopes: string[]): Promise<AuthorizationResult>

  /**
   * Returns the signed-in user, or `undefined`. Reads the session stored on the device, so it works right after launch
   * and before {@linkcode GoogleSignIn.configure}. The returned session never contains a `serverAuthCode`.
   */
  static getCurrentUser(): GoogleSession | undefined

  /**
   * Returns an ID token valid for at least five more minutes and a fresh access token of the signed-in user.
   * Rejects with `SIGN_IN_REQUIRED` without a user.
   *
   * iOS refreshes both silently. Android can get a new ID token only from a sign-in: it runs Credential Manager's
   * auto sign-in for the signed-in account, which shows Google's brief "Signing in as" bar, or the account sheet when
   * Google cannot pick the account itself. That needs the app in the foreground (`NO_PRESENTER` otherwise), counts as a
   * sign-in flow for `IN_PROGRESS`, and rejects with `SIGN_IN_CANCELLED` when the user dismisses the sheet.
   */
  static getTokens(): Promise<GoogleTokens>

  /**
   * Discards a cached access token that Google rejected, so the next {@linkcode GoogleSignIn.getTokens} returns a new one.
   * Resolves without doing anything when the token is not cached, including when no user is signed in.
   */
  static clearCachedAccessToken(accessToken: string): Promise<void>

  /**
   * Signs the user out of this app. The account keeps its grant; {@linkcode GoogleSignIn.signIn} can restore it.
   */
  static signOut(): Promise<void>

  /**
   * Revokes every scope the signed-in user granted to this app and signs out.
   * Rejects with `SIGN_IN_REQUIRED` without a user.
   */
  static revokeAccess(): Promise<void>
}
