import type { Metadata } from 'next'
import TimerClient from './TimerClient'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://toolzonex.com'

export const metadata: Metadata = {
  title: 'AI Pomodoro - Focus Timer with Distraction Tracking',
  description:
    'A focus-aware Pomodoro timer with multiple productivity modes, in-browser distraction detection, and session analytics. Free and private.',
  keywords: ['pomodoro timer', 'focus timer', 'productivity timer', 'deep work timer', 'distraction tracking'],
  alternates: { canonical: '/tools/ai-pomodoro' },
  openGraph: {
    title: 'AI Pomodoro - Focus Timer with Distraction Tracking | ToolZoneX',
    description: 'A focus-aware Pomodoro timer with multiple productivity modes and in-browser distraction detection.',
    url: `${SITE_URL}/tools/ai-pomodoro`,
    type: 'article',
    images: [{ url: `${SITE_URL}/og-image.jpg`, width: 1200, height: 630, alt: "ToolZoneX" }],
  },
}

const toolSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'AI Pomodoro',
  description: 'A focus-aware Pomodoro timer with in-browser distraction detection and session analytics.',
  url: `${SITE_URL}/tools/ai-pomodoro`,
  applicationCategory: 'ProductivityApplication',
  operatingSystem: 'Web Browser',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
}

// The timer itself is client-only (ssr: false), so without this section the
// HTML a crawler or a slow connection sees is an empty page. Every figure here
// comes from the code: modes from src/pomodoro/timer/modes.ts, thresholds from
// src/pomodoro/cv/distractionClassifier.ts, points from
// src/pomodoro/scoring/focusScore.ts. Update them together.
const MODES: [string, number, number][] = [
  ['Deep Work', 50, 10],
  ['Learning', 30, 5],
  ['Coding Sprint', 90, 15],
  ['Interview Prep', 45, 10],
  ['Side Hustle', 45, 10],
]

function AboutTimer() {
  return (
    <section aria-labelledby="about-timer" className="mx-auto mt-12 max-w-3xl space-y-4 text-sm leading-relaxed text-text-muted">
      <h2 id="about-timer" className="text-lg font-semibold text-text">How the AI Pomodoro timer works</h2>
      <p>
        Pick a mode, press start, and work until the timer ends; a break timer follows. Each mode pairs a work
        block with a break, or you can set your own lengths in Custom mode.
      </p>
      <table className="w-full max-w-md border-collapse text-left">
        <thead>
          <tr className="text-text">
            <th className="py-1 pr-4 font-medium">Mode</th>
            <th className="py-1 pr-4 font-medium">Work</th>
            <th className="py-1 font-medium">Break</th>
          </tr>
        </thead>
        <tbody>
          {MODES.map(([name, work, rest]) => (
            <tr key={name}>
              <td className="py-1 pr-4">{name}</td>
              <td className="py-1 pr-4">{work} min</td>
              <td className="py-1">{rest} min</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h3 className="pt-2 font-semibold text-text">Optional camera focus monitoring</h3>
      <p>
        If you allow the camera, the timer watches for three kinds of distraction: leaving the screen, looking
        away for more than 10 seconds, and using your phone. The detection models run inside your
        browser. Video is never recorded or sent to a server, and the timer works the same without a camera; you
        can log a distraction yourself with the &ldquo;I got distracted&rdquo; button instead.
      </p>
      <h3 className="pt-2 font-semibold text-text">Focus score</h3>
      <p>
        Each session starts at 100. Phone use costs 20 points, leaving the screen or a self-reported distraction
        costs 10, and looking away for more than 10 seconds costs 5. Finishing the session adds 5 points, and
        finishing with no distractions adds 10 more, up to a maximum of 100.
      </p>
      <h3 className="pt-2 font-semibold text-text">Your history stays on your device</h3>
      <p>
        Sessions are saved in your browser, not on our servers. The dashboard shows today and this week, and you
        can export your sessions as CSV or JSON at any time.
      </p>
    </section>
  )
}

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(toolSchema) }} />
      <TimerClient />
      <AboutTimer />
    </>
  )
}
