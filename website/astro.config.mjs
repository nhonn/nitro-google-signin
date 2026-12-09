// @ts-check
import starlight from '@astrojs/starlight'
import { defineConfig } from 'astro/config'
import starlightLinksValidator from 'starlight-links-validator'

const repo = 'https://github.com/nhonn/nitro-google-signin'

export default defineConfig({
  site: 'https://nitro-google-signin.otterspark.xyz',
  // Same URLs as before (/docs/guides/errors); wrangler.jsonc drops trailing slashes.
  trailingSlash: 'never',
  // The changelog page renders packages/nitro-google-signin/CHANGELOG.md.
  vite: { server: { fs: { allow: ['..'] } } },
  integrations: [
    starlight({
      title: 'nitro-google-signin',
      description:
        'Google Sign-In for NitroUI apps: Credential Manager on Android and the Google Sign-In SDK on iOS, built with Nitro 1.0.',
      logo: { src: './src/assets/logo.svg' },
      favicon: '/img/logo.svg',
      social: [
        { icon: 'npm', label: 'npm', href: 'https://www.npmjs.com/package/nitro-google-signin' },
        { icon: 'github', label: 'GitHub', href: repo },
      ],
      editLink: { baseUrl: `${repo}/edit/master/website/` },
      customCss: ['@fontsource-variable/dm-sans', './src/styles/custom.css'],
      expressiveCode: { themes: ['github-light'] },
      tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
      components: {
        Banner: './src/components/Banner.astro',
        ThemeProvider: './src/components/ThemeProvider.astro',
        ThemeSelect: './src/components/ThemeSelect.astro',
      },
      plugins: [starlightLinksValidator()],
      sidebar: [
        'docs',
        {
          label: 'Get started',
          items: [
            'docs/getting-started/installation',
            'docs/getting-started/google-cloud',
            'docs/getting-started/ios',
            'docs/getting-started/android',
            'docs/getting-started/quick-start',
          ],
        },
        {
          label: 'Guides',
          items: [
            'docs/guides/sign-in-flows',
            'docs/guides/sign-in-button',
            'docs/guides/scopes',
            'docs/guides/tokens',
            'docs/guides/errors',
            'docs/guides/platform-differences',
          ],
        },
        {
          label: 'API reference',
          items: [
            'docs/api/google-sign-in',
            'docs/api/helpers',
            'docs/api/types',
            'docs/api/error-codes',
          ],
        },
        {
          label: 'Resources',
          items: [
            'docs/resources/example-app',
            'docs/resources/contributing',
            'docs/resources/changelog',
          ],
        },
      ],
    }),
  ],
})
