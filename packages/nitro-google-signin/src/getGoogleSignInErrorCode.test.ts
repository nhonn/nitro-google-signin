import { describe, expect, test } from 'bun:test'

import { getGoogleSignInErrorCode } from './getGoogleSignInErrorCode'
import { googleSignInErrorCodes } from './GoogleSignInErrorCode'

describe('getGoogleSignInErrorCode', () => {
  test('reads the tag of a rejected promise', () => {
    const error = new Error('[SIGN_IN_REQUIRED] No Google user is signed in.')
    expect(getGoogleSignInErrorCode(error)).toBe('SIGN_IN_REQUIRED')
  })

  test.each(googleSignInErrorCodes)('reads the %s code', (code) => {
    expect(getGoogleSignInErrorCode(new Error(`[${code}] Failed.`))).toBe(code)
  })

  test('reads the tag after the method name of a synchronous throw', () => {
    const error = new Error('configure: [NOT_CONFIGURED] webClientId is empty.')
    expect(getGoogleSignInErrorCode(error)).toBe('NOT_CONFIGURED')
  })

  test('ignores the Kotlin stack trace after the message', () => {
    const error = new Error(
      '[DEVELOPER_ERROR] 10: Developer console is not set up correctly.\n\tat com.margelo.nitro.googlesignin.CredentialSignIn.signIn(CredentialSignIn.kt:42)',
    )
    expect(getGoogleSignInErrorCode(error)).toBe('DEVELOPER_ERROR')
  })

  test('returns undefined for unknown codes and untagged errors', () => {
    expect(getGoogleSignInErrorCode(new Error('[NOT_A_CODE] Something failed.'))).toBeUndefined()
    expect(getGoogleSignInErrorCode(new Error('Network request failed'))).toBeUndefined()
    expect(
      getGoogleSignInErrorCode(new Error('Failed\n[SIGN_IN_FAILED] on a later line')),
    ).toBeUndefined()
  })

  test('returns undefined for values that are not errors', () => {
    expect(getGoogleSignInErrorCode('[SIGN_IN_FAILED] text')).toBeUndefined()
    expect(getGoogleSignInErrorCode(undefined)).toBeUndefined()
  })
})
