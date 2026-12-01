// Pings IndexNow (Bing, Yandex, Seznam, Naver...) with screens.toolzonex.com
// URLs so they are crawled within hours. Run only after a deploy is live: the
// engines verify the submission by fetching the key file from this host.
//
//   npm run indexnow                    # every URL in the live sitemap.xml
//   npm run indexnow -- /tip-screen ... # just these paths
//
// Submit what actually changed; re-sending an unchanged site is what IndexNow
// asks sites not to do.

const SITE_URL = 'https://screens.toolzonex.com';
const KEY = 'b5b3116b5469ea3e0b2e1699186d5f41';

async function sitemapUrls() {
  const res = await fetch(`${SITE_URL}/sitemap.xml`);
  if (!res.ok) throw new Error(`sitemap.xml: HTTP ${res.status}`);
  return [...(await res.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}

const args = process.argv.slice(2);
const urlList = args.length
  ? args.map((p) => (p.startsWith('http') ? p : `${SITE_URL}${p.startsWith('/') ? '' : '/'}${p}`))
  : await sitemapUrls();

const keyRes = await fetch(`${SITE_URL}/${KEY}.txt`);
if (!keyRes.ok || (await keyRes.text()).trim() !== KEY) {
  console.error(`Key file ${SITE_URL}/${KEY}.txt is not live yet. Deploy first, then rerun.`);
  process.exit(1);
}

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(SITE_URL).host, key: KEY, keyLocation: `${SITE_URL}/${KEY}.txt`, urlList }),
});
// 200 = accepted, 202 = accepted while the key is still being verified.
console.log(`IndexNow: HTTP ${res.status} for ${urlList.length} URLs`);
if (res.status !== 200 && res.status !== 202) {
  console.error(await res.text());
  process.exit(1);
}
