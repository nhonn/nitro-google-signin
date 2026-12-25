import type * as Preset from '@docusaurus/preset-classic'
import type { Config } from '@docusaurus/types'
import { themes as prismThemes } from 'prism-react-renderer'

const repo = 'https://github.com/nhonn/nitro-google-signin'

const config: Config = {
  title: 'nitro-google-signin',
  tagline:
    'Google Sign-In for NitroUI apps: Credential Manager on Android and the Google Sign-In SDK on iOS, built with Nitro 1.0.',
  favicon: 'img/logo.svg',

  url: 'https://nitro-google-signin.otterspark.xyz',
  baseUrl: '/',
  organizationName: 'nhonn',
  projectName: 'nitro-google-signin',
  trailingSlash: false,

  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',
  markdown: {
    hooks: { onBrokenMarkdownLinks: 'throw' },
  },

  future: {
    v4: true,
    // Everything `faster: true` enables, minus swcHtmlMinimizer: @swc/html's
    // native binding fails to load in Cloudflare Pages builds.
    faster: {
      swcJsLoader: true,
      swcJsMinimizer: true,
      swcHtmlMinimizer: false,
      lightningCssMinimizer: true,
      mdxCrossCompilerCache: true,
      rspackBundler: true,
      rspackPersistentCache: true,
      ssgWorkerThreads: true,
      gitEagerVcs: true,
    },
  },

  headTags: [
    {
      tagName: 'link',
      attributes: { rel: 'alternate', type: 'text/plain', href: '/llms.txt', title: 'llms.txt' },
    },
    {
      tagName: 'script',
      attributes: { type: 'application/ld+json' },
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'SoftwareSourceCode',
        name: 'nitro-google-signin',
        description:
          'Google Sign-In for NitroUI apps on iOS and Android: Credential Manager on Android and the Google Sign-In SDK on iOS, as a Nitro 1.0 module in Swift and Kotlin.',
        url: 'https://nitro-google-signin.otterspark.xyz',
        codeRepository: repo,
        programmingLanguage: ['TypeScript', 'Swift', 'Kotlin'],
        runtimePlatform: ['iOS', 'Android', 'NitroUI'],
        license: 'https://opensource.org/licenses/MIT',
        author: { '@type': 'Person', name: 'Noah Nguyen' },
      }),
    },
  ],

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          editUrl: `${repo}/tree/master/website/`,
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    metadata: [
      {
        name: 'keywords',
        content:
          'nitro-google-signin, NitroUI, Nitro modules, Google Sign-In, Sign in with Google, Credential Manager, Google Sign-In SDK iOS, OAuth, OpenID Connect, ID token, Swift, Kotlin',
      },
    ],
    colorMode: {
      defaultMode: 'light',
      disableSwitch: true,
      respectPrefersColorScheme: false,
    },
    announcementBar: {
      id: 'release-0-1-2',
      content:
        'nitro-google-signin 0.1.2 is out: no more overrides on NitroUI 0.3.0 through 0.6.1. <a href="/docs/resources/changelog">Read the changelog</a>',
      isCloseable: true,
    },
    navbar: {
      title: 'nitro-google-signin',
      logo: {
        alt: 'nitro-google-signin',
        src: 'img/logo.svg',
      },
      items: [
        { type: 'docSidebar', sidebarId: 'docs', position: 'left', label: 'Docs' },
        { to: '/docs/guides/sign-in-flows', position: 'left', label: 'Guides' },
        { to: '/docs/api/google-sign-in', position: 'left', label: 'API' },
        { to: '/docs/resources/changelog', position: 'left', label: 'Changelog' },
        {
          href: 'https://www.npmjs.com/package/nitro-google-signin',
          position: 'right',
          label: 'npm',
        },
        {
          href: repo,
          position: 'right',
          label: 'GitHub',
          className: 'navbar-cta',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Get started',
          items: [
            { label: 'Overview', to: '/docs' },
            { label: 'Installation', to: '/docs/getting-started/installation' },
            { label: 'Google Cloud setup', to: '/docs/getting-started/google-cloud' },
            { label: 'Quick start', to: '/docs/getting-started/quick-start' },
          ],
        },
        {
          title: 'Guides',
          items: [
            { label: 'Sign-in flows', to: '/docs/guides/sign-in-flows' },
            { label: 'Sign-in button', to: '/docs/guides/sign-in-button' },
            { label: 'Scopes and server auth codes', to: '/docs/guides/scopes' },
            { label: 'Errors', to: '/docs/guides/errors' },
          ],
        },
        {
          title: 'Reference',
          items: [
            { label: 'GoogleSignIn', to: '/docs/api/google-sign-in' },
            { label: 'Helpers', to: '/docs/api/helpers' },
            { label: 'Types', to: '/docs/api/types' },
            { label: 'Error codes', to: '/docs/api/error-codes' },
          ],
        },
        {
          title: 'Project',
          items: [
            { label: 'GitHub', href: repo },
            { label: 'npm', href: 'https://www.npmjs.com/package/nitro-google-signin' },
            { label: 'NitroUI', href: 'https://nitro-ui.com' },
            { label: 'Report an issue', href: `${repo}/issues/new/choose` },
          ],
        },
      ],
      copyright: `MIT License · Copyright © ${new Date().getFullYear()} Noah Nguyen · Part of <a href="https://oss.otterspark.xyz/">OtterSpark OSS</a>`,
    },
    prism: {
      theme: prismThemes.github,
      additionalLanguages: ['bash', 'diff'],
    },
    tableOfContents: {
      minHeadingLevel: 2,
      maxHeadingLevel: 3,
    },
  } satisfies Preset.ThemeConfig,
}

export default config
