import { useId, useState, type ReactNode } from 'react'
import { clsx } from 'clsx'
import useBaseUrl from '@docusaurus/useBaseUrl'

import styles from './styles.module.css'

// Mirrors the colors, labels and shapes of example/src/GoogleSignInButton.tsx.
const themes = {
  light: { background: '#ffffff', border: '#747775', text: '#1f1f1f' },
  dark: { background: '#131314', border: '#8e918f', text: '#e3e3e3' },
  neutral: { background: '#f2f2f2', border: undefined, text: '#1f1f1f' },
} as const

const labels = {
  signIn: 'Sign in with Google',
  signUp: 'Sign up with Google',
  continue: 'Continue with Google',
} as const

type Theme = keyof typeof themes
type Label = keyof typeof labels
type Shape = 'pill' | 'rectangular'

function Options<T extends string>({
  name,
  values,
  value,
  onChange,
}: {
  name: string
  values: readonly T[]
  value: T
  onChange: (value: T) => void
}) {
  const group = useId()
  return (
    <div className={styles.group} role="radiogroup" aria-label={name}>
      <span className={styles.groupLabel}>{name}</span>
      {values.map((v) => (
        <label key={v} className={clsx(styles.pill, v === value && styles.pillActive)}>
          <input
            type="radio"
            className={styles.radio}
            name={group}
            value={v}
            checked={v === value}
            onChange={() => onChange(v)}
          />
          {v}
        </label>
      ))}
    </div>
  )
}

export default function GoogleButtonPreview(): ReactNode {
  const [theme, setTheme] = useState<Theme>('light')
  const [text, setText] = useState<Label>('signIn')
  const [shape, setShape] = useState<Shape>('pill')
  const logo = useBaseUrl('/img/google-logo.svg')
  const colors = themes[theme]

  return (
    <div className={styles.preview}>
      <div className={styles.stage}>
        <span
          className={styles.button}
          style={{
            background: colors.background,
            color: colors.text,
            border: colors.border === undefined ? 'none' : `1px solid ${colors.border}`,
            borderRadius: shape === 'pill' ? 20 : 4,
          }}
        >
          <img src={logo} alt="" width={20} height={20} />
          {labels[text]}
        </span>
      </div>
      <div className={styles.controls}>
        <Options
          name="theme"
          values={['light', 'dark', 'neutral'] as const}
          value={theme}
          onChange={setTheme}
        />
        <Options
          name="text"
          values={['signIn', 'signUp', 'continue'] as const}
          value={text}
          onChange={setText}
        />
        <Options
          name="shape"
          values={['pill', 'rectangular'] as const}
          value={shape}
          onChange={setShape}
        />
      </div>
      <code className={styles.snippet}>
        {`<GoogleSignInButton theme="${theme}" text="${text}" shape="${shape}" />`}
      </code>
    </div>
  )
}
