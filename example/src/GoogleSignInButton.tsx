import { useCallback, useMemo, useState } from 'react'
import { Image, TapGestureRecognizer, Text, View, type ViewProps } from 'nitro-ui-renderer'
import { signInWithGoogle, type GoogleSession } from 'nitro-google-signin'

import googleLogo from './assets/google-logo.svg'

/** Button colors from Google's branding guidelines. */
const themes = {
  light: { background: 0xffffffff, border: 0x747775ff, text: 0x1f1f1fff },
  dark: { background: 0x131314ff, border: 0x8e918fff, text: 0xe3e3e3ff },
  neutral: { background: 0xf2f2f2ff, border: undefined, text: 0x1f1f1fff },
} as const

const labels = {
  signIn: 'Sign in with Google',
  signUp: 'Sign up with Google',
  continue: 'Continue with Google',
} as const

export interface GoogleSignInButtonProps {
  /** Receives the session after a successful sign-in. */
  onSignIn: (session: GoogleSession) => void
  /** Called when the user closes Google's sheet. */
  onCancel?: () => void
  /** Receives sign-in failures; read the code with `getGoogleSignInErrorCode`. Left out, failures reject unhandled. */
  onError?: (error: unknown) => void
  /** The label. Defaults to `signIn`. */
  text?: keyof typeof labels
  /** Defaults to `light`. */
  theme?: keyof typeof themes
  /** Defaults to `pill`. */
  shape?: 'pill' | 'rectangular'
  /** Dims the button and ignores taps. */
  disabled?: boolean
  /** Outer layout such as margins or width; the button keeps its own height and padding. */
  layout?: ViewProps['layout']
}

/**
 * A "Sign in with Google" button styled to Google's branding guidelines. A tap runs {@linkcode signInWithGoogle};
 * taps are ignored while it runs. Call `GoogleSignIn.configure` before the first tap.
 */
export function GoogleSignInButton({
  onSignIn,
  onCancel,
  onError,
  text = 'signIn',
  theme = 'light',
  shape = 'pill',
  disabled = false,
  layout,
}: GoogleSignInButtonProps) {
  const [busy, setBusy] = useState(false)
  const colors = themes[theme]
  const inactive = disabled || busy

  const press = useCallback(async () => {
    setBusy(true)
    try {
      const session = await signInWithGoogle()
      if (session === undefined) onCancel?.()
      else onSignIn(session)
    } catch (error) {
      if (onError === undefined) throw error
      onError(error)
    } finally {
      setBusy(false)
    }
  }, [onSignIn, onCancel, onError])

  const gestures = useMemo(() => {
    const tap = new TapGestureRecognizer()
    tap.onTap = () => void press()
    return [tap]
  }, [press])

  return (
    <View
      gestureRecognizers={gestures}
      isUserInteractionEnabled={!inactive}
      style={{
        background: colors.background,
        borderColor: colors.border,
        cornerRadius: shape === 'pill' ? 20 : 4,
        opacity: inactive ? 0.38 : 1,
      }}
      layout={{
        ...layout,
        height: 40,
        borderWidth: colors.border === undefined ? 0 : 1,
        paddingHorizontal: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
      }}
    >
      <Image image={googleLogo} layout={{ width: 20, height: 20 }} />
      <Text color={colors.text} fontSize={14} fontWeight="medium" numberOfLines={1}>
        {labels[text]}
      </Text>
    </View>
  )
}
