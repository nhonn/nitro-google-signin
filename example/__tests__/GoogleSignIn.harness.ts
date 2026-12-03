import { GoogleSignIn } from 'nitro-google-signin'
import { beforeAll, describe, expect, it } from 'nitro-ui-harness'

import { rejectionCode, thrownCode } from './expectCode'
import { resetSignIn } from './resetSignIn'

// These tests run the native module without a Google account or network access.
// The client IDs come from example/.env, which the native builds read into Info.plist and default_web_client_id.
beforeAll(async () => {
  GoogleSignIn.configure()
  await resetSignIn()
})

describe('configure', () => {
  it('reads omitted client IDs from the native config', async () => {
    GoogleSignIn.configure({ requestOfflineAccess: true })
    // A missing configuration would reject with NOT_CONFIGURED instead.
    expect(await rejectionCode(GoogleSignIn.requestScopes(['openid']))).toBe('SIGN_IN_REQUIRED')
  })

  it('throws NOT_CONFIGURED for an empty web client ID', () => {
    expect(thrownCode(() => GoogleSignIn.configure({ webClientId: '' }))).toBe('NOT_CONFIGURED')
  })

  it('keeps the previous configuration after a failed call', async () => {
    thrownCode(() => GoogleSignIn.configure({ webClientId: '' }))
    // A missing configuration would reject with NOT_CONFIGURED instead.
    expect(await rejectionCode(GoogleSignIn.requestScopes(['openid']))).toBe('SIGN_IN_REQUIRED')
  })
})

describe('without a signed-in user', () => {
  it('has no current user', () => {
    expect(GoogleSignIn.getCurrentUser()).toBeUndefined()
  })

  it('rejects getTokens with SIGN_IN_REQUIRED', async () => {
    expect(await rejectionCode(GoogleSignIn.getTokens())).toBe('SIGN_IN_REQUIRED')
  })

  it('rejects requestScopes with SIGN_IN_REQUIRED', async () => {
    const scopes = ['https://www.googleapis.com/auth/drive.readonly']
    expect(await rejectionCode(GoogleSignIn.requestScopes(scopes))).toBe('SIGN_IN_REQUIRED')
  })

  it('rejects revokeAccess with SIGN_IN_REQUIRED', async () => {
    expect(await rejectionCode(GoogleSignIn.revokeAccess())).toBe('SIGN_IN_REQUIRED')
  })
})
