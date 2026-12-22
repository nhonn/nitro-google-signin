import { GoogleSignIn } from 'nitro-google-signin'
import { afterAll, beforeAll, describe, expect, it } from 'nitro-ui-harness'

import { rejectionCode, thrownCode } from './expectCode'

// These tests run the native module without a Google account or network access.
// The client IDs come from GIDClientID and GIDServerClientID in Info.plist, which the build fills from example/.env.
beforeAll(async () => {
  GoogleSignIn.configure()
  await GoogleSignIn.signOut()
})

describe('iOS', () => {
  it('resolves checkPlayServices', async () => {
    await expect(GoogleSignIn.checkPlayServices()).resolves.toBeUndefined()
  })

  it('resolves signIn with noSavedCredential when no user signed in before', async () => {
    const result = await GoogleSignIn.signIn()
    expect(result.type).toBe('noSavedCredential')
    expect(result.session).toBeUndefined()
  })

  it('resolves clearCachedAccessToken without a user', async () => {
    await expect(GoogleSignIn.clearCachedAccessToken('stale-token')).resolves.toBeUndefined()
  })

  it('resolves signOut without a user', async () => {
    await expect(GoogleSignIn.signOut()).resolves.toBeUndefined()
  })

  it('throws NOT_CONFIGURED for an empty iOS client ID', () => {
    expect(thrownCode(() => GoogleSignIn.configure({ iosClientId: '' }))).toBe('NOT_CONFIGURED')
  })
})

describe('iOS URL scheme check', () => {
  afterAll(() => GoogleSignIn.configure())

  it('rejects sign-in with DEVELOPER_ERROR instead of crashing', async () => {
    // Info.plist registers only NITRO_PUBLIC_GOOGLE_IOS_URL_SCHEME from example/.env, the reversed form of its GIDClientID.
    GoogleSignIn.configure({ iosClientId: 'UNREGISTERED_CLIENT_ID.apps.googleusercontent.com' })
    expect(await rejectionCode(GoogleSignIn.presentExplicitSignIn())).toBe('DEVELOPER_ERROR')
  })
})
