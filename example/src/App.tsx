import { useCallback, useState } from 'react'
import {
  getGoogleSignInErrorCode,
  GoogleSignIn,
  isSignInSuccess,
  type GoogleSession,
  type SignInResult,
} from 'nitro-google-signin'
import {
  ScrollView,
  ScrollViewContent,
  Text,
  useColorScheme,
  useSafeAreaInsets,
  View,
} from 'nitro-ui-renderer'

import { Button } from './Button'
import { GoogleSignInButton } from './GoogleSignInButton'

const driveScope = 'https://www.googleapis.com/auth/drive.readonly'

function describeError(error: unknown): string {
  const code = getGoogleSignInErrorCode(error)
  const message = error instanceof Error ? error.message : String(error)
  return code === undefined ? message : `${code}: ${message}`
}

// The client IDs come from the NITRO_PUBLIC_GOOGLE_* keys in example/.env: the iOS build puts them in Info.plist,
// and the Android build turns NITRO_PUBLIC_GOOGLE_WEB_CLIENT_ID into the default_web_client_id resource.
function configure(): string | undefined {
  try {
    GoogleSignIn.configure({ requestOfflineAccess: true })
    return undefined
  } catch (error) {
    return describeError(error)
  }
}

export function App() {
  const insets = useSafeAreaInsets()
  const colorScheme = useColorScheme()
  const textColor = colorScheme === 'dark' ? 'white' : 'black'
  const [configurationError] = useState(configure)
  const [session, setSession] = useState<GoogleSession | undefined>(() =>
    GoogleSignIn.getCurrentUser(),
  )
  const [status, setStatus] = useState(configurationError ?? 'Ready.')

  const run = useCallback((label: string, action: () => Promise<string>) => {
    setStatus(`${label}...`)
    action().then(setStatus, (error: unknown) => setStatus(describeError(error)))
  }, [])

  const showResult = useCallback((result: SignInResult): string => {
    if (isSignInSuccess(result)) {
      setSession(result.session)
      return `Signed in as ${result.session.user.email ?? result.session.user.id}.`
    }
    return `Sign-in ended: ${result.type}.`
  }, [])

  const signIn = useCallback(
    () => run('Signing in', async () => showResult(await GoogleSignIn.signIn())),
    [run, showResult],
  )
  const createAccount = useCallback(
    () => run('Choosing an account', async () => showResult(await GoogleSignIn.createAccount())),
    [run, showResult],
  )
  const presentButtonFlow = useCallback(
    () => run('Showing Google', async () => showResult(await GoogleSignIn.presentExplicitSignIn())),
    [run, showResult],
  )
  const requestDrive = useCallback(
    () =>
      run('Requesting Drive access', async () => {
        const result = await GoogleSignIn.requestScopes([driveScope])
        setSession(GoogleSignIn.getCurrentUser())
        return `Granted ${result.scopes.length} scopes.`
      }),
    [run],
  )
  const getTokens = useCallback(
    () =>
      run('Fetching tokens', async () => {
        const tokens = await GoogleSignIn.getTokens()
        return `Access token ${tokens.accessToken.slice(0, 12)}...`
      }),
    [run],
  )
  const signOut = useCallback(
    () =>
      run('Signing out', async () => {
        await GoogleSignIn.signOut()
        setSession(undefined)
        return 'Signed out.'
      }),
    [run],
  )
  const revokeAccess = useCallback(
    () =>
      run('Revoking access', async () => {
        await GoogleSignIn.revokeAccess()
        setSession(undefined)
        return 'Access revoked.'
      }),
    [run],
  )
  const checkPlayServices = useCallback(
    () =>
      run('Checking Play services', async () => {
        await GoogleSignIn.checkPlayServices()
        return 'Google Play services are available.'
      }),
    [run],
  )

  return (
    <ScrollView layout={{ flex: 1 }}>
      <ScrollViewContent
        layout={{
          paddingTop: insets.top + 24,
          paddingBottom: insets.bottom + 24,
          paddingHorizontal: 20,
        }}
      >
        <Text fontSize={28} fontWeight="bold" color={textColor}>
          Google Sign-In
        </Text>
        <Text color={0x666666ff} layout={{ marginTop: 8 }}>
          {status}
        </Text>
        <View layout={{ marginTop: 16 }}>
          <Text fontWeight="semibold" color={textColor}>
            {session === undefined ? 'No user' : (session.user.name ?? session.user.id)}
          </Text>
          {session !== undefined && <Text color={0x666666ff}>{session.user.email}</Text>}
          {session !== undefined && <Text color={0x666666ff}>{session.scopes.join(', ')}</Text>}
        </View>
        <GoogleSignInButton
          theme={colorScheme === 'dark' ? 'dark' : 'light'}
          layout={{ marginTop: 16 }}
          onSignIn={(signedIn) => {
            setSession(signedIn)
            setStatus(`Signed in as ${signedIn.user.email ?? signedIn.user.id}.`)
          }}
          onCancel={() => setStatus('Sign-in cancelled.')}
          onError={(error) => setStatus(describeError(error))}
        />
        <Button title="Sign in returning user" onPress={signIn} />
        <Button title="Choose any account" onPress={createAccount} />
        <Button title="Sign in with Google" onPress={presentButtonFlow} />
        <Button title="Request Drive access" onPress={requestDrive} />
        <Button title="Get tokens" onPress={getTokens} />
        <Button title="Check Play services" onPress={checkPlayServices} />
        <Button title="Sign out" onPress={signOut} />
        <Button title="Revoke access" onPress={revokeAccess} />
      </ScrollViewContent>
    </ScrollView>
  )
}
