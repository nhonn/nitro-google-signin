import type { SidebarsConfig } from '@docusaurus/plugin-content-docs'

const sidebars: SidebarsConfig = {
  docs: [
    'intro',
    {
      type: 'category',
      label: 'Get started',
      collapsible: false,
      items: [
        'getting-started/installation',
        'getting-started/google-cloud',
        'getting-started/ios',
        'getting-started/android',
        'getting-started/quick-start',
      ],
    },
    {
      type: 'category',
      label: 'Guides',
      collapsible: false,
      items: [
        'guides/sign-in-flows',
        'guides/sign-in-button',
        'guides/scopes',
        'guides/tokens',
        'guides/errors',
        'guides/platform-differences',
      ],
    },
    {
      type: 'category',
      label: 'API reference',
      collapsible: false,
      items: ['api/google-sign-in', 'api/helpers', 'api/types', 'api/error-codes'],
    },
    {
      type: 'category',
      label: 'Resources',
      collapsible: false,
      items: ['resources/example-app', 'resources/contributing', 'resources/changelog'],
    },
  ],
}

export default sidebars
