/**
 * 301 targets for the screen tools, which moved to their own site,
 * screens.toolzonex.com, on 2026-12 (code in screens/ on the screens-site
 * branch). They were the only cluster on toolzonex.com that ranked or got
 * shared, so they now live on a focused site of their own.
 *
 * Keys are paths under /utilities/. Every slug is unchanged on the new site,
 * so each redirect is one-to-one; the old hub goes to the new home page.
 * scripts/generate-redirects.mjs turns this into out/_redirects, and
 * scripts/generate-sitemap.mjs lists the sources in sitemap-cleanup.xml so
 * Google recrawls them and sees the 301s. Not imported by any page.
 */
export const screensRedirectMap: Record<string, string> = {
  "screen-test": "https://screens.toolzonex.com/",
  "tip-screen": "https://screens.toolzonex.com/tip-screen",
  "broken-screen": "https://screens.toolzonex.com/broken-screen",
  "windows-10-update-screen": "https://screens.toolzonex.com/windows-10-update-screen",
  "windows-11-update-screen": "https://screens.toolzonex.com/windows-11-update-screen",
  "windows-10-blue-screen": "https://screens.toolzonex.com/windows-10-blue-screen",
  "windows-11-blue-screen": "https://screens.toolzonex.com/windows-11-blue-screen",
  "dvd-screensaver": "https://screens.toolzonex.com/dvd-screensaver",
  "black-screen": "https://screens.toolzonex.com/black-screen",
  "red-screen": "https://screens.toolzonex.com/red-screen",
  "blue-screen": "https://screens.toolzonex.com/blue-screen",
  "green-screen": "https://screens.toolzonex.com/green-screen",
  "yellow-screen": "https://screens.toolzonex.com/yellow-screen",
  "orange-screen": "https://screens.toolzonex.com/orange-screen",
  "pink-screen": "https://screens.toolzonex.com/pink-screen",
  "purple-screen": "https://screens.toolzonex.com/purple-screen",
  "zoom-lighting-screen": "https://screens.toolzonex.com/zoom-lighting-screen",
  "dead-pixel-test": "https://screens.toolzonex.com/dead-pixel-test",
};
