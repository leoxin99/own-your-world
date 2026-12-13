// Keep the optional second engine out of the normal no-install site build.
// Browser dependencies are needed only by the integration suite.
import { chromium, webkit } from 'playwright-core'
export function launchBrowser() {
  const name = process.env.OYW_BROWSER || 'chromium'
  if (name === 'webkit') return webkit.launch({ executablePath: process.env.WEBKIT_PATH || undefined })
  if (name !== 'chromium') throw new Error('OYW_BROWSER must be chromium or webkit')
  return chromium.launch({
    executablePath:
      process.env.CHROMIUM_PATH || (process.platform === 'linux' ? '/usr/bin/chromium' : undefined),
    args: ['--enable-unsafe-swiftshader']
  })
}
