/**
 * Every page on the site, in hub order. Titles, H1s and descriptions of the
 * pages that had Google rankings on toolzonex.com (tip screen, broken screen,
 * the four Windows pages, black screen, DVD screensaver) are kept word for word
 * so the 301 lands on a page Google recognises as the same one.
 */

export type Group = 'fun' | 'color' | 'tools';
export type Island = 'tip' | 'broken' | 'windows' | 'dvd' | 'color' | 'pixel';

export interface Faq { q: string; a: string }
export interface Section { h: string; body: string[] }

export interface Screen {
  slug: string;
  /** H1 and card name. */
  name: string;
  /** Short label for menus and chips. */
  short: string;
  title: string;
  description: string;
  /** One line under the H1 and on the hub card. */
  tagline: string;
  group: Group;
  island: Island;
  /** Island-specific fixed props (OS, variant, colour). */
  props?: Record<string, string | number>;
  /** Background of the hub thumbnail / swatch. */
  swatch: string;
  steps: [string, string, string];
  sections?: Section[];
  faqs: Faq[];
  related: string[];
  keywords: string[];
}

const PRANK_FAQ_SAFE: Faq = {
  q: 'Does this actually do anything to the device?',
  a: 'No. It is a webpage shown fullscreen. Press Esc (or swipe back on a phone) and everything is exactly as it was. Nothing is installed, changed or restarted.',
};

const WINDOWS_TRADEMARK: Faq = {
  q: 'Is this made by Microsoft?',
  a: 'No. It is an unofficial imitation for harmless jokes. Windows is a trademark of Microsoft, which has nothing to do with this site. Never use it to scare someone into paying or handing over access to a computer: that is how tech-support scams work.',
};

const COLOR_FAQS: Faq[] = [
  { q: 'Does it work on phones and tablets?', a: 'Yes. Tap Go fullscreen. On iPhone, where Safari does not allow true fullscreen for pages, the colour fills the whole browser window instead; swipe back to leave.' },
  { q: 'Will my screen go to sleep?', a: 'Not while the colour is fullscreen, in browsers that support keeping the screen awake (Chrome, Edge, Safari 16.4+ and most Android browsers).' },
  { q: 'Will the colour look the same on every screen?', a: 'Not exactly. Brightness, colour profile and panel type all change how a colour looks.' },
];

function colorScreen(
  slug: string, name: string, hex: string, title: string, description: string, tagline: string,
  extra: { sections?: Section[]; faqs?: Faq[]; keywords: string[] },
): Screen {
  return {
    slug, name, short: name.replace(' Screen', ''), title, description, tagline,
    group: 'color', island: 'color', props: { color: hex, name }, swatch: hex,
    steps: [
      'Pick a colour from the swatches, or enter your own.',
      'Press Go fullscreen, or the F key.',
      'Press Esc, or swipe back on a phone, to leave.',
    ],
    sections: extra.sections,
    faqs: [...(extra.faqs ?? []), ...COLOR_FAQS],
    related: ['black-screen', 'white-screen', 'dead-pixel-test', 'zoom-lighting-screen'].filter((s) => s !== slug),
    keywords: extra.keywords,
  };
}

const PLAIN_COLOR_USES: Section = {
  h: 'What people use it for',
  body: [
    'Checking a monitor for colour uniformity, tint and dead pixels.',
    'A clean backdrop for screen recordings, streams and photos.',
    'Mood lighting, or a distraction-free screen while you think.',
  ],
};

export const SCREENS: Screen[] = [
  {
    slug: 'tip-screen',
    name: 'Tip Screen Generator',
    short: 'Tip screen',
    title: 'Tip Screen Generator - Custom Tipping Display, Real or Funny',
    description: 'Free tip screen generator with a custom heading, subtotal, and tip percentages. Use it for real restaurant/POS tipping, or make a funny joke tip screen for friends.',
    tagline: 'The point-of-sale tip prompt, for a real counter or a joke.',
    group: 'fun', island: 'tip', swatch: '#f4f4f5',
    steps: [
      'Pick Restaurant, Coffee shop or Joke, or write your own heading and amounts.',
      'Press Go fullscreen and hand the phone or tablet over.',
      'They tap a tip, see the total and a thank-you, and it resets for the next person.',
    ],
    sections: [
      {
        h: 'Tip screen etiquette: do you have to tip?',
        body: [
          'Tip screens now appear at coffee counters, food trucks, stadiums and even self-checkout kiosks, and the suggested percentages keep creeping up. In the US, 15 to 20% is customary for table service at a sit-down restaurant.',
          'At a counter where you order and collect yourself, a tip is optional, and at self-checkout or ordinary retail no tip is expected, so tapping No Tip is fine. If you run a business, sensible percentages and a visible No Tip or Custom Tip button keep customers from feeling pressured.',
        ],
      },
      {
        h: 'Example',
        body: ['A $40 subtotal with 18%, 20% and 25% shows $7.20, $8.00 and $10.00 side by side. The customer taps $8.00 and sees a $48.00 total with a thank-you screen.'],
      },
    ],
    faqs: [
      { q: 'Can I use this for a joke tip screen?', a: 'Yes. Choose the Joke preset or switch on Joke mode, and No Tip asks "Are you sure?" a few times before it gives in. You can also hide the No Tip button entirely, or change the heading to any favour you want tipped for.' },
      { q: 'What happens when someone taps a tip?', a: 'The screen shows the tip and the new total with a thank-you message, then returns to the tip choice after a few seconds, ready for the next person.' },
      { q: 'Does this process real payments?', a: 'No. It only displays amounts. It does not charge cards or record anything, whether you use it at a real counter or as a joke.' },
      { q: 'Can I send my tip screen to someone?', a: 'Yes. Press Share: the link carries your heading, amounts and settings, so it opens exactly as you set it up.' },
    ],
    related: ['broken-screen', 'windows-11-update-screen', 'windows-10-blue-screen', 'dvd-screensaver'],
    keywords: ['tip screen', 'add a tip screen', 'tip screen generator', 'funny tip screen', 'tip screen meme', 'custom tip screen'],
  },
  {
    slug: 'broken-screen',
    name: 'Broken Screen',
    short: 'Broken screen',
    title: 'Broken Screen Prank - Fake Cracked Screen Online',
    description: 'A fake cracked screen prank overlay. Go fullscreen to prank friends and coworkers -- no real damage.',
    tagline: 'A shattered-glass screen that cracks more wherever they touch it.',
    group: 'fun', island: 'broken', swatch: '#0b0b0f',
    steps: [
      'Choose how the broken screen looks, or upload a screenshot so it cracks over their own home screen.',
      'Press Go fullscreen and leave the phone or laptop where they will find it.',
      'Every tap adds a new crack. Press Esc or swipe back to reveal the joke.',
    ],
    faqs: [
      PRANK_FAQ_SAFE,
      { q: 'Does my uploaded screenshot get sent anywhere?', a: 'No. The image is drawn in your browser and never leaves the device.' },
      { q: 'Does it work on iPhone?', a: 'Yes. Safari does not allow true fullscreen for webpages, so the cracked screen fills the browser window instead. Hide the address bar by scrolling, or add the page to the home screen for the most convincing result.' },
      { q: 'Where does the crack image come from?', a: 'It is a licensed photograph of shattered glass (Vecteezy, "Black background with radiating white cracks on broken glass" by Sadhin Costa, free licence with attribution).' },
    ],
    related: ['windows-10-blue-screen', 'windows-11-update-screen', 'tip-screen', 'dvd-screensaver'],
    keywords: ['broken screen prank', 'cracked screen prank', 'fake broken screen', 'screen crack prank'],
  },
  {
    slug: 'windows-10-update-screen',
    name: 'Windows 10 Update Screen',
    short: 'Windows 10 update',
    title: 'Windows 10 Update Screen Prank',
    description: "A fake Windows 10 'Working on updates' screen prank. Go fullscreen for the full effect.",
    tagline: '"Working on updates" with a percentage that creeps and never finishes.',
    group: 'fun', island: 'windows', props: { os: 10, variant: 'update' }, swatch: '#0078d4',
    steps: [
      'Optionally choose the percentage it starts at.',
      'Press Go fullscreen while they are away from the desk. The pointer disappears.',
      'It creeps up with stalls, like a real update, and never reaches 100%. Press Esc to end it.',
    ],
    faqs: [
      PRANK_FAQ_SAFE,
      { q: 'How do I set this up on a coworker\'s PC?', a: 'Open this page on their screen while they are away, press Go fullscreen (or F) and leave it. The spinning "Working on updates" percentage looks real at a glance. Press Esc together when they come back.' },
      { q: 'Does the percentage actually move?', a: 'Yes. It goes up a percent every few seconds with pauses, like a real update, and stops at 99% so it can run as long as you like.' },
      WINDOWS_TRADEMARK,
    ],
    related: ['windows-10-blue-screen', 'windows-11-update-screen', 'broken-screen', 'tip-screen'],
    keywords: ['windows 10 update screen', 'fake windows update', 'windows update prank'],
  },
  {
    slug: 'windows-11-update-screen',
    name: 'Windows 11 Update Screen',
    short: 'Windows 11 update',
    title: 'Windows 11 Update Screen Prank',
    description: "A fake Windows 11 'Working on updates' screen prank. Go fullscreen for the full effect.",
    tagline: 'The Windows 11 update screen, stuck at "Don\'t turn off your PC".',
    group: 'fun', island: 'windows', props: { os: 11, variant: 'update' }, swatch: '#0078d4',
    steps: [
      'Optionally choose the percentage it starts at.',
      'Press Go fullscreen while they are away from the desk. The pointer disappears.',
      'It creeps up with stalls and never reaches 100%. Press Esc to end it.',
    ],
    faqs: [
      PRANK_FAQ_SAFE,
      { q: 'How do I set up this Windows 11 update screen prank on a coworker\'s PC?', a: 'Open this page on their screen while they are away, press Go fullscreen (or F) and leave it running. Press Esc together to reveal the prank when they get back.' },
      { q: 'Does the update percentage actually progress?', a: 'Yes. It creeps up a percent every few seconds with pauses, like a real Windows update, and never reaches 100%.' },
      WINDOWS_TRADEMARK,
    ],
    related: ['windows-11-blue-screen', 'windows-10-update-screen', 'broken-screen', 'tip-screen'],
    keywords: ['windows 11 update screen', 'fake windows 11 update', 'windows update prank', 'windows 11 update screen prank'],
  },
  {
    slug: 'windows-10-blue-screen',
    name: 'Windows 10 Blue Screen',
    short: 'Windows 10 blue screen',
    title: 'Windows 10 Blue Screen Prank',
    description: 'A fake Windows 10 blue screen of death (BSOD) prank. Go fullscreen for the full effect -- nothing is actually wrong.',
    tagline: 'The ":( Your PC ran into a problem" crash screen, QR code and all.',
    group: 'fun', island: 'windows', props: { os: 10, variant: 'bsod' }, swatch: '#0078d4',
    steps: [
      'Pick a stop code. CRITICAL_PROCESS_DIED is the one most people recognise.',
      'Press Go fullscreen. The pointer disappears and the percentage starts counting.',
      'Press Esc, or swipe back on a phone, to reveal the joke.',
    ],
    faqs: [
      PRANK_FAQ_SAFE,
      { q: 'Does the QR code work?', a: 'Yes. Like the real one, it points to Microsoft\'s stop code help page at windows.com/stopcode.' },
      { q: 'Are the stop codes real?', a: 'Yes, they are genuine Windows stop codes, so anyone who searches one will find real results.' },
      WINDOWS_TRADEMARK,
    ],
    related: ['windows-10-update-screen', 'windows-11-blue-screen', 'broken-screen', 'tip-screen'],
    keywords: ['windows 10 blue screen', 'windows 10 bsod prank', 'fake blue screen', 'windows error screen prank'],
  },
  {
    slug: 'windows-11-blue-screen',
    name: 'Windows 11 Blue Screen',
    short: 'Windows 11 blue screen',
    title: 'Windows 11 Blue Screen Prank',
    description: 'A fake Windows 11 error screen prank. Go fullscreen for the full effect -- nothing is actually wrong.',
    tagline: 'The Windows 11 crash screen, in classic blue or the newer black.',
    group: 'fun', island: 'windows', props: { os: 11, variant: 'bsod' }, swatch: '#0078d4',
    steps: [
      'Pick a stop code, and the classic blue screen or the black one Windows 11 switched to in 2025.',
      'Press Go fullscreen. The pointer disappears and the percentage starts counting.',
      'Press Esc, or swipe back on a phone, to reveal the joke.',
    ],
    faqs: [
      PRANK_FAQ_SAFE,
      { q: 'Is the Windows 11 crash screen blue or black?', a: 'Both have existed. Windows 11 shipped with the classic blue screen, and the 2025 update (24H2) replaced it with a plainer black screen without the sad face. Pick the one that matches the PC you are pranking.' },
      { q: 'Does the QR code work?', a: 'Yes. Like the real one, it points to Microsoft\'s stop code help page at windows.com/stopcode.' },
      WINDOWS_TRADEMARK,
    ],
    related: ['windows-11-update-screen', 'windows-10-blue-screen', 'broken-screen', 'tip-screen'],
    keywords: ['windows 11 blue screen', 'windows 11 error screen prank', 'fake windows 11 bsod'],
  },
  {
    slug: 'dvd-screensaver',
    name: 'DVD Screensaver',
    short: 'DVD screensaver',
    title: 'DVD Screensaver - The Classic Bouncing Logo Online',
    description: 'The classic bouncing DVD logo screensaver, recreated online. Customize the text and go fullscreen.',
    tagline: 'The bouncing logo. Count how often it hits the corner.',
    group: 'fun', island: 'dvd', swatch: '#000000',
    steps: [
      'Keep DVD, type your own text, or upload a logo.',
      'Set the speed, then press Go fullscreen.',
      'Wait for the perfect corner hit. The counter keeps score.',
    ],
    faqs: [
      { q: 'Does it ever hit the corner?', a: 'Yes, eventually. The logo bounces at a steady angle, so a corner hit is rare but certain. The counter in the corner of the preview shows how many it has made.' },
      { q: 'Can I use my own logo?', a: 'Yes. Upload a PNG or SVG; it stays in your browser and is never uploaded anywhere.' },
      { q: 'Will my screen go to sleep?', a: 'Not while it is fullscreen, in browsers that support keeping the screen awake.' },
    ],
    related: ['black-screen', 'windows-11-update-screen', 'broken-screen', 'tip-screen'],
    keywords: ['dvd screensaver', 'bouncing dvd logo', 'dvd logo bounce', 'online screensaver'],
  },

  colorScreen('black-screen', 'Black Screen', '#000000', 'Black Screen - Free Fullscreen Black Display',
    'A simple fullscreen black screen. Free online black screen for testing, backgrounds, or fun.',
    'Pure black, edge to edge. For pixel checks, dark rooms and screens that should look off.', {
      sections: [
        { h: 'What people use it for', body: [
          'Spotting stuck pixels, backlight bleed and IPS glow, which only show against pure black in a dark room.',
          'Seeing dust and smudges before cleaning the screen.',
          'Making a screen look switched off while the device stays awake, during a long download or a break in a presentation.',
        ] },
        { h: 'How to check a new monitor', body: ['Turn the room lights off, open the black screen fullscreen and look at the panel straight on, then from an angle. A pixel that stays lit is stuck; lighter patches near the edges are backlight bleed. Both are easy to miss on normal content, so check within the return window.'] },
      ],
      faqs: [
        { q: 'Does a black screen save battery?', a: 'On OLED screens (most recent phones and some laptops) yes: black pixels are switched off. On LCD screens the backlight stays on, so lowering brightness saves more.' },
      ],
      keywords: ['black screen', 'black screen test', 'fullscreen black', 'plain black screen'],
    }),
  colorScreen('white-screen', 'White Screen', '#ffffff', 'White Screen - Free Fullscreen White Display',
    'A plain fullscreen white screen. Use it as a light, to clean your monitor, or to check for dead pixels.',
    'Pure white at full brightness. A soft light, a dust finder, a dead-pixel check.', {
      sections: [{ h: 'What people use it for', body: [
        'A soft, even light for video calls, makeup or reading in the dark.',
        'Finding dead pixels, which show as dark dots on white.',
        'Seeing dust and streaks before cleaning the screen.',
      ] }],
      keywords: ['white screen', 'fullscreen white', 'white light screen', 'plain white screen'],
    }),
  colorScreen('red-screen', 'Red Screen', '#e11d48', 'Red Screen - Free Fullscreen Red Display',
    'A simple fullscreen red screen. Free online red screen for testing, backgrounds, or fun.',
    'Solid red, fullscreen. For colour tests, backdrops and mood light.', { sections: [PLAIN_COLOR_USES], keywords: ['red screen', 'fullscreen red', 'plain red screen'] }),
  colorScreen('blue-screen', 'Blue Screen', '#1a56db', 'Blue Screen - Free Fullscreen Blue Display',
    'A simple fullscreen blue screen. Free online blue screen for testing, backgrounds, or fun. Looking for a Blue Screen of Death prank instead? See our dedicated BSOD tool.',
    'Solid blue, fullscreen. Looking for the crash prank? That is the Windows blue screen.', {
      sections: [PLAIN_COLOR_USES],
      faqs: [{ q: 'Is this the Blue Screen of Death prank?', a: 'No, this is a plain blue colour. For the fake ":( Your PC ran into a problem" crash, use the Windows 10 or Windows 11 blue screen prank.' }],
      keywords: ['blue screen', 'fullscreen blue', 'plain blue screen'],
    }),
  colorScreen('green-screen', 'Green Screen', '#00b140', 'Green Screen - Free Fullscreen Chroma Key Display',
    'A simple fullscreen chroma-key green screen. Free online green screen for backgrounds, testing, or streaming.',
    'Chroma-key green, fullscreen. A backdrop you can key out on a call or stream.', {
      sections: [{ h: 'What people use it for', body: [
        'A chroma-key backdrop behind you on a video call or stream: put a second screen or tablet behind you and key it out.',
        'Testing green-screen software and camera setups.',
        'A keyable background for small product photos.',
      ] }],
      keywords: ['green screen', 'chroma key screen', 'fullscreen green', 'green screen background'],
    }),
  colorScreen('yellow-screen', 'Yellow Screen', '#eab308', 'Yellow Screen - Free Fullscreen Yellow Display',
    'A simple fullscreen yellow screen. Free online yellow screen for testing, backgrounds, or fun.',
    'Solid yellow, fullscreen.', { sections: [PLAIN_COLOR_USES], keywords: ['yellow screen', 'fullscreen yellow'] }),
  colorScreen('orange-screen', 'Orange Screen', '#f97316', 'Orange Screen - Free Fullscreen Orange Display',
    'A simple fullscreen orange screen. Free online orange screen for testing, backgrounds, or fun.',
    'Solid orange, fullscreen.', { sections: [PLAIN_COLOR_USES], keywords: ['orange screen', 'fullscreen orange'] }),
  colorScreen('pink-screen', 'Pink Screen', '#ec4899', 'Pink Screen - Free Fullscreen Pink Display',
    'A simple fullscreen pink screen. Free online pink screen for testing, backgrounds, or fun.',
    'Solid pink, fullscreen.', { sections: [PLAIN_COLOR_USES], keywords: ['pink screen', 'fullscreen pink'] }),
  colorScreen('purple-screen', 'Purple Screen', '#7c3aed', 'Purple Screen - Free Fullscreen Purple Display',
    'A simple fullscreen purple screen. Free online purple screen for testing, backgrounds, or fun.',
    'Solid purple, fullscreen.', { sections: [PLAIN_COLOR_USES], keywords: ['purple screen', 'fullscreen purple'] }),

  {
    ...colorScreen('zoom-lighting-screen', 'Zoom Lighting Screen', '#fff8ee', 'Zoom Lighting Screen - Turn Your Screen Into a Ring Light',
      'A bright, warm fullscreen light for video calls. Turn your screen into a ring light for better video lighting.',
      'Turn a spare screen into a soft light for video calls.', {
        sections: [{ h: 'Getting the best light', body: [
          'Put the screen just above eye level and slightly to one side, about an arm\'s length away. Turn its brightness all the way up.',
          'Warmer light (towards orange) is kinder to skin in the evening; cooler light matches daylight from a window.',
        ] }],
        keywords: ['zoom lighting screen', 'ring light screen', 'video call lighting', 'screen light for zoom'],
      }),
    group: 'tools',
    props: { color: '#fff8ee', name: 'Zoom Lighting Screen', light: 1 },
    steps: [
      'Set the warmth and brightness. The preview shows the light you will get.',
      'Press Go fullscreen on the screen facing you, and turn its brightness up.',
      'Press Esc when the call ends.',
    ],
  },
  {
    slug: 'dead-pixel-test',
    name: 'Dead Pixel Test',
    short: 'Dead pixel test',
    title: 'Dead Pixel Test - Check Your Monitor for Stuck Pixels',
    description: 'Test your monitor for dead or stuck pixels with fullscreen white, black, red, green, and blue screens.',
    tagline: 'Step through five colours fullscreen and look for dots that do not change.',
    group: 'tools', island: 'pixel', swatch: 'linear-gradient(90deg,#fff 0 20%,#000 20% 40%,#f00 40% 60%,#0f0 60% 80%,#00f 80%)',
    steps: [
      'Clean the screen first, so dust is not mistaken for a pixel.',
      'Press Go fullscreen, then tap, click or use the arrow keys to step through the colours.',
      'On each colour, look for a dot that stays dark (dead) or stays one colour (stuck).',
    ],
    sections: [{ h: 'Dead pixel or stuck pixel?', body: [
      'A dead pixel stays black on every colour: the transistor behind it no longer switches. It is easiest to see on white.',
      'A stuck pixel stays lit in one colour, usually red, green or blue. It shows best on black or on a different colour, and sometimes recovers on its own.',
    ] }],
    faqs: [
      { q: 'How many dead pixels are acceptable?', a: 'It depends on the manufacturer. Many monitor makers publish a pixel policy that allows a few defects before a replacement; check yours, and test within the return window.' },
      { q: 'Can a stuck pixel be fixed?', a: 'Sometimes. Stuck pixels occasionally recover after hours of normal use. Dead pixels do not.' },
      { q: 'Does the colour cycle flash?', a: 'No. Colours only change when you tap, click or press an arrow key, unless you switch on auto-step, which changes colour every few seconds without flashing.' },
    ],
    related: ['black-screen', 'white-screen', 'zoom-lighting-screen', 'red-screen'],
    keywords: ['dead pixel test', 'stuck pixel test', 'monitor test', 'screen test tool'],
  },
];

export const bySlug = (slug: string): Screen | undefined => SCREENS.find((s) => s.slug === slug);

export const GROUPS: { id: Group; title: string; intro: string }[] = [
  { id: 'fun', title: 'Pranks & fun', intro: 'Harmless, convincing, and gone the moment you press Esc.' },
  { id: 'color', title: 'Colour screens', intro: 'One tap, edge to edge.' },
  { id: 'tools', title: 'Screen tools', intro: 'Test a monitor, light a video call.' },
];

export const SITE = {
  url: 'https://screens.toolzonex.com',
  name: 'ToolZoneX Screens',
  mainSite: 'https://toolzonex.com',
};
