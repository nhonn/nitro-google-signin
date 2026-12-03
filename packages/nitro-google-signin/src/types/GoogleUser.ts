import type { GoogleSession } from './GoogleSession'

/**
 * The Google account profile of a {@linkcode GoogleSession}.
 *
 * @see {@linkcode GoogleSession.user}
 */
export interface GoogleUser {
  /** The stable Google account ID, the `sub` claim of the ID token. Use it as the account key instead of the email. */
  id: string
  /** The account's email address, absent when the `email` scope was not granted. */
  email?: string
  /** The full display name. */
  name?: string
  /** The given (first) name. */
  givenName?: string
  /** The family (last) name. */
  familyName?: string
  /** The profile picture URL. */
  photo?: string
}
