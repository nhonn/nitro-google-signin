import { getGoogleSignInErrorCode, GoogleSignIn } from 'nitro-google-signin'

/**
 * Signs out so each test file starts without a user.
 *
 * Android deletes its stored session before asking Credential Manager to clear its state, so the user is signed out
 * even when that request rejects with `SIGN_OUT_FAILED`, as it can on an emulator whose Play services lack the provider.
 */
export async function resetSignIn(): Promise<void> {
  try {
    await GoogleSignIn.signOut()
  } catch (error) {
    if (getGoogleSignInErrorCode(error) !== 'SIGN_OUT_FAILED') throw error
  }
}
