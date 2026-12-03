import { beforeEach, describe, expect, mock, test } from 'bun:test'

import type { GoogleSession } from './types/GoogleSession'
import type { SignInResult } from './types/SignInResult'

const session: GoogleSession = {
  user: { id: '1', email: 'ada@example.com' } as GoogleSession['user'],
  scopes: ['openid'],
  idToken: 'id-token',
}

const signIn = mock<() => Promise<SignInResult>>()
const presentExplicitSignIn = mock<() => Promise<SignInResult>>()
const getTokens = mock<() => Promise<{ idToken: string; accessToken: string }>>()

mock.module('./GoogleSignIn.nitro', () => ({
  GoogleSignIn: { signIn, presentExplicitSignIn, getTokens },
}))

// Imported after mock.module: static imports would load the native module before it is replaced.
const { signInWithGoogle } = await import('./signInWithGoogle')
const { getIdToken } = await import('./getIdToken')

beforeEach(() => {
  signIn.mockReset()
  presentExplicitSignIn.mockReset()
  getTokens.mockReset()
})

describe('signInWithGoogle', () => {
  test('returns a returning user without showing the explicit flow', async () => {
    signIn.mockResolvedValue({ type: 'success', session })
    expect(await signInWithGoogle()).toBe(session)
    expect(presentExplicitSignIn).not.toHaveBeenCalled()
  })

  test('falls back to the explicit flow without a saved credential', async () => {
    signIn.mockResolvedValue({ type: 'noSavedCredential' })
    presentExplicitSignIn.mockResolvedValue({ type: 'success', session })
    expect(await signInWithGoogle()).toBe(session)
  })

  test('stops when the user cancels the returning-user sheet', async () => {
    signIn.mockResolvedValue({ type: 'cancelled' })
    expect(await signInWithGoogle()).toBeUndefined()
    expect(presentExplicitSignIn).not.toHaveBeenCalled()
  })

  test('returns undefined when the user cancels the explicit flow', async () => {
    signIn.mockResolvedValue({ type: 'noSavedCredential' })
    presentExplicitSignIn.mockResolvedValue({ type: 'cancelled' })
    expect(await signInWithGoogle()).toBeUndefined()
  })

  test('propagates failures', async () => {
    signIn.mockRejectedValue(new Error('[DEVELOPER_ERROR] 10'))
    expect(signInWithGoogle()).rejects.toThrow('[DEVELOPER_ERROR] 10')
  })
})

describe('getIdToken', () => {
  test('returns the ID token', async () => {
    getTokens.mockResolvedValue({ idToken: 'id-token', accessToken: 'access-token' })
    expect(await getIdToken()).toBe('id-token')
  })

  test('returns undefined without a signed-in user', async () => {
    getTokens.mockRejectedValue(new Error('[SIGN_IN_REQUIRED] No Google user is signed in.'))
    expect(await getIdToken()).toBeUndefined()
  })

  test('rethrows other failures', async () => {
    getTokens.mockRejectedValue(new Error('[NO_PRESENTER] No Activity.'))
    expect(getIdToken()).rejects.toThrow('[NO_PRESENTER] No Activity.')
  })
})
