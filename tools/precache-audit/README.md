# Precache audit

Compare explicit web app manifest assets with a service worker precache list. No network requests or dependencies. Run the tests with Node 20+ using `npm test`.

```js
import { auditPrecache } from './index.js'

const result = auditPrecache({
  workerURL: 'https://example.org/app/sw.js',
  manifestURL: './manifest.webmanifest',
  manifest: { start_url: './', icons: [{ src: 'icon.svg' }] },
  files: ['./', 'manifest.webmanifest']
})
// result.missing contains https://example.org/app/icon.svg
```

Pass an absolute worker URL. Manifest and cache paths resolve against the worker, while start and icon paths resolve against the manifest. Supply an explicit start URL. Exact matching preserves query strings and ignores fragments. Cross-origin resources appear in `external` for separate review. Test actual fetches, scope and offline navigation in a browser.

MIT applies to this utility directory only.
