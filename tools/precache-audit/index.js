/** Compare a static cache list with explicit manifest assets. No network I/O. */
export function auditPrecache({ workerURL, manifestURL, manifest, files }) {
  const worker = new URL(workerURL)
  function key(path, parent) {
    if (typeof path !== 'string' || !path.trim()) throw new TypeError('Expected a nonempty URL')
    const url = new URL(path, parent)
    url.hash = ''
    return url.href
  }
  const base = key(manifestURL, worker)
  const cached = new Set(files.map(file => key(file, worker)))
  const required = new Set([base, key(manifest.start_url, base)])
  for (const icon of manifest.icons ?? []) required.add(key(icon?.src, base))
  const missing = []
  const external = []
  for (const url of required) {
    if (new URL(url).origin !== worker.origin) external.push(url)
    else if (!cached.has(url)) missing.push(url)
  }
  return { missing, external }
}
