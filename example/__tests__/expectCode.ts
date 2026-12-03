import { getGoogleSignInErrorCode, type GoogleSignInErrorCode } from 'nitro-google-signin'

/** Returns the error code of a synchronous `GoogleSignIn` throw. Fails when `call` does not throw. */
export function thrownCode(call: () => unknown): GoogleSignInErrorCode | undefined {
  try {
    call()
  } catch (error) {
    return getGoogleSignInErrorCode(error)
  }
  throw new Error('Expected the call to throw.')
}

/** Returns the error code a `GoogleSignIn` promise rejects with. Fails when it resolves. */
export async function rejectionCode(
  promise: Promise<unknown>,
): Promise<GoogleSignInErrorCode | undefined> {
  try {
    await promise
  } catch (error) {
    return getGoogleSignInErrorCode(error)
  }
  throw new Error('Expected the promise to reject.')
}
