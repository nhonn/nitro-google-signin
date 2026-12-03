import { googleSignInErrorCodes, type GoogleSignInErrorCode } from './GoogleSignInErrorCode'

// Native errors cross the bridge as text only, so the native side starts each message with `[CODE] `.
// A synchronous throw arrives prefixed with the method name, such as `configure: [CODE] ...`,
// and Android appends the Kotlin stack trace after the message.
const taggedMessage = /^(?:[^\n[]*: )?\[([A-Z_]+)\] /

function isGoogleSignInErrorCode(value: string): value is GoogleSignInErrorCode {
  return googleSignInErrorCodes.some((code) => code === value)
}

/**
 * Returns the {@linkcode GoogleSignInErrorCode} of an error thrown or rejected by `GoogleSignIn`,
 * or `undefined` for any other value.
 */
export function getGoogleSignInErrorCode(error: unknown): GoogleSignInErrorCode | undefined {
  if (!(error instanceof Error)) return undefined
  const match = taggedMessage.exec(error.message)
  const code = match?.[1]
  if (code === undefined || !isGoogleSignInErrorCode(code)) return undefined
  return code
}
