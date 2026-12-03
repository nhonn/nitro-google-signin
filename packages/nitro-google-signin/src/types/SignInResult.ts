import type { GoogleSignIn } from '../GoogleSignIn.nitro'
import type { GoogleSession } from './GoogleSession'
import type { SignInResultType } from './SignInResultType'

/**
 * The result of {@linkcode GoogleSignIn.signIn}, {@linkcode GoogleSignIn.createAccount}
 * and {@linkcode GoogleSignIn.presentExplicitSignIn}. Cancellation is a result, not an error.
 */
export interface SignInResult {
  /** The outcome of the flow. */
  type: SignInResultType
  /** The signed-in session, set exactly when {@linkcode SignInResult.type} is `success`. */
  session?: GoogleSession
}
