import { useState, type ReactNode } from 'react'
import { clsx } from 'clsx'
import Link from '@docusaurus/Link'
import useDocusaurusContext from '@docusaurus/useDocusaurusContext'
import CodeBlock from '@theme/CodeBlock'
import Layout from '@theme/Layout'

import styles from './index.module.css'

const installCommand = 'bun add nitro-google-signin'

function CopyIcon({ copied }: { copied: boolean }) {
  return copied ? (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <path
        d="M5 12.5l4.5 4.5L19 7.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <rect
        x="8"
        y="8"
        width="12"
        height="12"
        rx="2.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
    </svg>
  )
}

function InstallPill() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    await navigator.clipboard.writeText(installCommand)
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }
  return (
    <div className={styles.install}>
      <span className={styles.installPrompt}>$</span>
      <code>{installCommand}</code>
      <button
        type="button"
        className={styles.iconButton}
        onClick={copy}
        aria-label="Copy install command"
      >
        <CopyIcon copied={copied} />
      </button>
    </div>
  )
}

function Hero() {
  return (
    <header className={styles.hero}>
      <div className={styles.heroMeta}>
        <span className={styles.badgeNew}>v0.1.0</span>
        <span>Nitro 1.0 · Swift · Kotlin</span>
      </div>
      <h1 className={styles.heroTitle}>
        Google Sign-In
        <br />
        for NitroUI.
      </h1>
      <p className={styles.heroSubtitle}>
        Credential Manager on Android and the Google Sign-In SDK on iOS, behind one typed API.
        Returning users, incremental scopes, fresh tokens and server auth codes.
      </p>
      <div className={styles.heroActions}>
        <Link className={styles.buttonPrimary} to="/docs/getting-started/quick-start">
          Get started
        </Link>
        <Link className={styles.buttonSecondary} to="/docs/api/google-sign-in">
          API reference
        </Link>
      </div>
      <InstallPill />
    </header>
  )
}

interface ProductCard {
  tone: 'coral' | 'blue' | 'magenta' | 'dark'
  eyebrow: string
  title: string
  tagline: string
  to: string
  mark: ReactNode
}

const products: ProductCard[] = [
  {
    tone: 'coral',
    eyebrow: 'Android',
    title: 'Credential Manager',
    tagline: 'Sign-in, auto-select and ID token refresh, with scopes from AuthorizationClient.',
    to: '/docs/getting-started/android',
    mark: <span className={styles.cardMarkText}>API 26+</span>,
  },
  {
    tone: 'blue',
    eyebrow: 'iOS',
    title: 'Google Sign-In SDK 10',
    tagline: 'Silent restore, ASWebAuthenticationSession, no app delegate URL handling.',
    to: '/docs/getting-started/ios',
    mark: <span className={styles.cardMarkText}>iOS 16+</span>,
  },
  {
    tone: 'magenta',
    eyebrow: 'signInWithGoogle()',
    title: 'One call',
    tagline:
      'Restores a returning user, and shows the account sheet only when there is no saved credential.',
    to: '/docs/api/helpers#signinwithgoogle',
    mark: <span className={styles.cardMarkText}>{'{ }'}</span>,
  },
  {
    tone: 'dark',
    eyebrow: 'Nitro 1.0',
    title: 'Swift + Kotlin',
    tagline:
      'A HybridObject spec with native implementations on both platforms, bound by Nitrogen.',
    to: '/docs/resources/contributing',
    mark: <span className={styles.cardMarkText}>Native</span>,
  },
]

function ProductMatrix() {
  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Two platforms. One API.</h2>
        <p className={styles.sectionSubtitle}>
          The library wraps each platform's current Google identity SDK and smooths over the
          differences that matter to your app.
        </p>
      </div>
      <div className={styles.productMatrix}>
        {products.map((product) => (
          <Link
            key={product.title}
            to={product.to}
            className={clsx(styles.productCard, styles[product.tone])}
          >
            <span className={styles.cardEyebrow}>{product.eyebrow}</span>
            <h3 className={styles.cardTitle}>{product.title}</h3>
            <p className={styles.cardTagline}>{product.tagline}</p>
            <div className={styles.cardMark}>{product.mark}</div>
          </Link>
        ))}
      </div>
    </section>
  )
}

interface Feature {
  title: string
  description: string
  to: string
  icon: ReactNode
}

const iconProps = {
  viewBox: '0 0 24 24',
  width: 28,
  height: 28,
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

const features: Feature[] = [
  {
    title: 'Returning users',
    description:
      'signIn() restores the previous account; enableAutoSelect skips the Android sheet for one account.',
    to: '/docs/guides/sign-in-flows',
    icon: (
      <svg {...iconProps}>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 20c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5" />
      </svg>
    ),
  },
  {
    title: 'Incremental scopes',
    description:
      'requestScopes() asks for Google API access when a feature needs it, not at sign-in.',
    to: '/docs/guides/scopes',
    icon: (
      <svg {...iconProps}>
        <rect x="4" y="10" width="16" height="10" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
      </svg>
    ),
  },
  {
    title: 'Server auth codes',
    description:
      'One-time codes from interactive sign-in and requestScopes, for refresh tokens on your backend.',
    to: '/docs/guides/scopes#server-auth-codes',
    icon: (
      <svg {...iconProps}>
        <rect x="3" y="4" width="18" height="7" rx="2" />
        <rect x="3" y="13" width="18" height="7" rx="2" />
        <path d="M7 7.5h.01M7 16.5h.01" />
      </svg>
    ),
  },
  {
    title: 'Fresh tokens',
    description:
      'getTokens() returns an ID token valid for at least five more minutes on both platforms.',
    to: '/docs/guides/tokens',
    icon: (
      <svg {...iconProps}>
        <path d="M20 12a8 8 0 1 1-2.3-5.6" />
        <path d="M20 4v4h-4" />
      </svg>
    ),
  },
  {
    title: 'Stored sessions',
    description:
      'getCurrentUser() is synchronous and offline, from the Keychain or Keystore-encrypted storage.',
    to: '/docs/guides/tokens#stored-session',
    icon: (
      <svg {...iconProps}>
        <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    ),
  },
  {
    title: 'Typed errors',
    description:
      'Every native failure carries a [CODE] tag; getGoogleSignInErrorCode() returns a typed union.',
    to: '/docs/api/error-codes',
    icon: (
      <svg {...iconProps}>
        <path d="M12 3l9.5 17h-19z" />
        <path d="M12 10v4M12 17.5h.01" />
      </svg>
    ),
  },
  {
    title: 'Cancellation is a result',
    description:
      'Sign-in resolves success, cancelled or noSavedCredential. Only real failures reject.',
    to: '/docs/api/types#signinresult',
    icon: (
      <svg {...iconProps}>
        <circle cx="12" cy="12" r="9" />
        <path d="M8 12h8" />
      </svg>
    ),
  },
  {
    title: 'Branded button',
    description:
      'A copy-paste "Sign in with Google" button built from NitroUI views, per Google\u2019s guidelines.',
    to: '/docs/guides/sign-in-button',
    icon: (
      <svg {...iconProps}>
        <rect x="3" y="8" width="18" height="8" rx="4" />
        <path d="M8 12h8" />
      </svg>
    ),
  },
]

function FeatureMatrix() {
  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Everything the sign-in flow needs</h2>
        <p className={styles.sectionSubtitle}>
          From the first tap to the token your backend verifies, with the same TypeScript API on
          Android and iOS.
        </p>
      </div>
      <div className={styles.featureGrid}>
        {features.map((feature) => (
          <Link key={feature.title} to={feature.to} className={styles.featureTile}>
            <div className={styles.featureIcon}>{feature.icon}</div>
            <h3 className={styles.featureTitle}>{feature.title}</h3>
            <p className={styles.featureDescription}>{feature.description}</p>
          </Link>
        ))}
      </div>
    </section>
  )
}

const samples = [
  {
    id: 'quick',
    label: 'Quick start',
    code: `import { getIdToken, GoogleSignIn, signInWithGoogle } from 'nitro-google-signin'

// Once at startup. Client IDs come from the native config.
GoogleSignIn.configure()

// From your sign-in button. undefined when the user cancels.
const session = await signInWithGoogle()
if (session !== undefined) await sendToBackend(session.idToken)

// Per request: valid for at least five more minutes.
const idToken = await getIdToken() // undefined when signed out`,
  },
  {
    id: 'scopes',
    label: 'Scopes',
    code: `import { GoogleSignIn, isSignInSuccess } from 'nitro-google-signin'

GoogleSignIn.configure({ requestOfflineAccess: true })

const result = await GoogleSignIn.presentExplicitSignIn()
if (isSignInSuccess(result)) {
  const { idToken, serverAuthCode } = result.session
  await sendToBackend(idToken, serverAuthCode)
}

const { accessToken, scopes } = await GoogleSignIn.requestScopes([
  'https://www.googleapis.com/auth/drive.readonly',
])`,
  },
  {
    id: 'errors',
    label: 'Errors',
    code: `import { getGoogleSignInErrorCode, GoogleSignIn } from 'nitro-google-signin'

try {
  await GoogleSignIn.requestScopes([scope])
} catch (error) {
  switch (getGoogleSignInErrorCode(error)) {
    case 'SIGN_IN_CANCELLED': // the user declined consent
      return
    case 'DEVELOPER_ERROR': // missing SHA-1 or iOS URL scheme
      return reportSetupError(error)
    default:
      throw error
  }
}`,
  },
]

function CodeShowcase() {
  const [active, setActive] = useState(samples[0].id)
  const sample = samples.find((s) => s.id === active) ?? samples[0]
  return (
    <section className={styles.section}>
      <div className={styles.showcase}>
        <div className={styles.showcaseText}>
          <h2 className={styles.sectionTitle}>From tap to backend in three lines</h2>
          <p className={styles.sectionSubtitle}>
            Configure once, sign in from your button, and hand a fresh ID token to every request.
            The full API is there when the helpers are not enough.
          </p>
          <Link className={styles.buttonSecondary} to="/docs/guides/sign-in-flows">
            Read the guides
          </Link>
        </div>
        <div className={styles.showcaseCode}>
          <div className={styles.tabs} role="tablist">
            {samples.map((s) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={s.id === active}
                className={clsx(styles.tab, s.id === active && styles.tabActive)}
                onClick={() => setActive(s.id)}
              >
                {s.label}
              </button>
            ))}
          </div>
          <CodeBlock language="ts">{sample.code}</CodeBlock>
        </div>
      </div>
    </section>
  )
}

const stats = [
  { value: '11', label: 'GoogleSignIn methods' },
  { value: '10', label: 'Typed error codes' },
  { value: 'iOS 16+', label: 'Google Sign-In SDK 10.1' },
  { value: 'API 26+', label: 'Credential Manager 1.6' },
]

function Stats() {
  return (
    <section className={styles.section}>
      <div className={styles.stats}>
        {stats.map((stat) => (
          <div key={stat.label} className={styles.stat}>
            <div className={styles.statValue}>{stat.value}</div>
            <div className={styles.statLabel}>{stat.label}</div>
          </div>
        ))}
      </div>
    </section>
  )
}

function Promo() {
  return (
    <section className={styles.section}>
      <div className={styles.promo}>
        <div>
          <h2 className={styles.promoTitle}>Ship Google Sign-In today.</h2>
          <p className={styles.promoText}>
            Create the OAuth clients, add three keys to .env, and call signInWithGoogle().
          </p>
        </div>
        <Link className={styles.buttonTertiary} to="/docs/getting-started/installation">
          Start the setup
        </Link>
      </div>
    </section>
  )
}

export default function Home(): ReactNode {
  const { siteConfig } = useDocusaurusContext()
  return (
    <Layout title="Google Sign-In for NitroUI" description={siteConfig.tagline}>
      <main className={styles.main}>
        <Hero />
        <ProductMatrix />
        <FeatureMatrix />
        <CodeShowcase />
        <Stats />
        <Promo />
      </main>
    </Layout>
  )
}
