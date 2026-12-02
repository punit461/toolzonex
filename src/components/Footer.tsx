'use client';

import { Box, Typography, Link, Container } from '@mui/material';
import RouterLink from 'next/link';
import { OPERATOR_NAME, OPERATOR_LOCATION, CONTACT_EMAIL } from '../data/siteInfo';

/**
 * The footer stays a dark slab in both themes -- it anchors the bottom of the
 * page rather than following the surface colour. Its greys were previously
 * hardcoded neutrals that drifted from everything else; they now come from the
 * same navy family as the dark palette in theme.ts.
 */
const FOOT_BG = '#0D121C';
const FOOT_TEXT = '#98A3B8';
const FOOT_HEADING = '#EEF1F7';
const FOOT_RULE = '#273044';
// 5.1:1 against FOOT_BG. The previous #6B7688 measured 4.08:1, which Lighthouse
// flagged as failing WCAG AA (4.5:1) for the tagline and copyright line.
const FOOT_MUTED = '#7C8699';

const linkSx = {
  display: 'block',
  mb: 0.75,
  color: FOOT_TEXT,
  textDecoration: 'none',
  '&:hover': { color: FOOT_HEADING },
} as const;

const headingSx = {
  color: FOOT_HEADING,
  fontWeight: 600,
  fontSize: '0.9375rem',
  display: 'block',
  mb: 1.25,
} as const;

const COLUMNS: { heading: string; links: [string, string][] }[][] = [
  [
    {
      heading: 'Finance',
      links: [
        ['EMI Calculator', '/finance/emi-calculator'],
        ['SIP Calculator', '/finance/sip-calculator'],
        ['Income Tax', '/finance/income-tax-calculator'],
        ['GST Calculator', '/finance/gst-calculator'],
        ['PPF Calculator', '/finance/ppf-calculator'],
        ['Gold Calculator', '/finance/gold-calculator'],
      ],
    },
  ],
  [
    {
      heading: 'Health',
      links: [
        ['BMI Calculator', '/health/bmi-calculator'],
        ['BMR Calculator', '/health/bmr-calculator'],
        ['TDEE Calculator', '/health/tdee-calculator'],
      ],
    },
    {
      heading: 'Utilities',
      links: [
        ['Age Calculator', '/utilities/age-calculator'],
        ['Date Calculator', '/utilities/date-calculator'],
        ['Percentage Calculator', '/utilities/percentage-calculator'],
      ],
    },
    {
      heading: 'Tools',
      links: [
        ['Online Notepad', '/tools/online-notepad'],
        ['What Is My IP', '/tools/what-is-my-ip'],
      ],
    },
  ],
  [
    // The header's category links sit in dropdowns that aren't in the
    // server-rendered HTML until opened, so without this list the category
    // hubs were linked only from the homepage.
    {
      heading: 'Categories',
      links: [
        ['Finance', '/finance'],
        ['Health', '/health'],
        ['Utilities', '/utilities'],
        ['Converters', '/converters'],
        ['Text Tools', '/text-tools'],
        ['Generators', '/generators'],
        ['Developer Tools', '/developer-tools'],
        ['Web Tools', '/tools'],
        ['PDF Tools', '/tools/pdf-tools'],
        ['AI Tools', '/ai'],
        // The screen tools and pranks moved to their own site (2026-12).
        ['Screens & Pranks', 'https://screens.toolzonex.com'],
      ],
    },
  ],
  [
    {
      heading: 'Company',
      links: [
        ['About', '/about'],
        ['FAQ', '/faq'],
        ['Contact', '/contact'],
      ],
    },
    {
      heading: 'Legal',
      links: [
        ['Privacy Policy', '/privacy-policy'],
        ['Terms and Conditions', '/terms-of-service'],
        ['Cookie Policy', '/cookie-policy'],
        ['Cookie settings', '/cookie-policy#your-choices'],
        ['Refund Policy', '/refund-policy'],
      ],
    },
  ],
];

const Footer = () => {
  return (
    <Box component="footer" sx={{ bgcolor: FOOT_BG, color: FOOT_TEXT, py: 7, mt: 'auto' }}>
      <Container maxWidth="lg">
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 5 }}>
          {/* Plain <img> so width/height land as real DOM attributes -- MUI's
              Box would swallow them as style props, leaving the image unsized
              and shifting layout as it loads. */}
          <img src="/logo-dark.webp" alt="ToolZoneX" width={316} height={48} style={{ height: 48, width: 'auto', display: 'block', marginBottom: 12 }} />
          <Typography variant="body2" sx={{ color: FOOT_MUTED }}>
            Smart tools, better decisions.
          </Typography>
        </Box>

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(4, 1fr)' }, gap: 4, mb: 5 }}>
          {COLUMNS.map((column, idx) => (
            <Box key={idx}>
              {column.map((group, groupIdx) => (
                <Box key={group.heading} sx={{ mt: groupIdx > 0 ? 3 : 0 }}>
                  <Typography component="h2" sx={headingSx}>
                    {group.heading}
                  </Typography>
                  {group.links.map(([label, path]) => (
                    <Link key={path} component={RouterLink} href={path} variant="body2" sx={linkSx}>
                      {label}
                    </Link>
                  ))}
                </Box>
              ))}
            </Box>
          ))}
        </Box>

        <Box sx={{ borderTop: `1px solid ${FOOT_RULE}`, pt: 3, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, textAlign: 'center' }}>
          <Typography variant="body2" sx={{ color: FOOT_MUTED, maxWidth: 720 }}>
            Results are estimates for information only, not financial, tax, legal or medical advice.
          </Typography>
          <Typography variant="body2" sx={{ color: FOOT_MUTED }}>
            © {new Date().getFullYear()} ToolZoneX · Run by {OPERATOR_NAME}, {OPERATOR_LOCATION} ·{' '}
            <Link href={`mailto:${CONTACT_EMAIL}`} sx={{ color: FOOT_TEXT, '&:hover': { color: FOOT_HEADING } }}>
              {CONTACT_EMAIL}
            </Link>
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default Footer;
