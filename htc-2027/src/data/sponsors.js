// The 2026 site's sponsors, shown as past sponsors until 2027's are known.
// `height` is the logo height (px, wide screens) the 2026 site gave each
// in-kind logo, since their files have very different amounts of padding.
// `white` marks logos drawn in white or pale yellow on transparency, which
// the white tiles show darkened instead.
export const sponsors = [
  { name: 'SAP', logo: '/images/sponsors/sap.png', url: 'https://www.sap.com/canada/index.html' },
  { name: 'SmartCohort', logo: '/images/sponsors/smartcohort.png', url: 'https://smartcohort.org/' },
  { name: 'AMS', logo: '/images/sponsors/ams.png', url: 'https://www.ams.ubc.ca/', white: true },
  {
    name: 'UBC Walter H. Gage Memorial Fund',
    logo: '/images/sponsors/walter-gage.png',
    url: 'https://vpstudents.ubc.ca/walter-gage/',
  },
  { name: 'Major League Hacking', logo: '/images/sponsors/mlh.png', url: 'https://mlh.io/' },
  { name: 'Kardium', logo: '/images/sponsors/kardium.png', url: 'https://kardium.com/' },
  { name: 'Deloitte', logo: '/images/sponsors/deloitte.png', url: 'https://www.deloitte.com/ca/en.html' },
]

// Two links had ad-tracking parameters on the 2026 site; they're trimmed here.
export const inKindSponsors = [
  { name: 'Feather', logo: '/images/sponsors/feather.png', url: 'https://featherless.ai/', height: 96, white: true },
  {
    name: 'Vancouver Lookout',
    logo: '/images/sponsors/vancouver-lookout.png',
    url: 'https://vancouverlookout.com/',
    height: 176,
  },
  { name: 'Indomie', logo: '/images/sponsors/indomie.png', url: 'https://indomieonline.ca/', height: 80 },
  {
    name: 'Vancouver Water Adventures',
    logo: '/images/sponsors/water.png',
    url: 'https://vancouverwateradventures.com/seadoos/',
    height: 160,
  },
  {
    name: 'Blackbird Interactive',
    logo: '/images/sponsors/blackbird.png',
    url: 'https://blackbirdinteractive.com/',
    height: 96,
  },
  { name: 'Steve’s Poke Bar', logo: '/images/sponsors/steves-poke.png', url: 'https://www.stevespokebar.ca/', height: 160 },
  {
    name: 'Photoism',
    logo: '/images/sponsors/photoism.png',
    url: 'https://en.photoismshop.com/',
    height: 64,
    white: true,
  },
  {
    name: 'Rain or Shine',
    logo: '/images/sponsors/rain-or-shine.png',
    url: 'https://www.rainorshineicecream.com/',
    height: 80,
  },
  { name: 'Red Bull', logo: '/images/sponsors/red-bull.png', url: 'https://www.redbull.com/ca-en', height: 160 },
  {
    name: 'Firebird Prints',
    logo: '/images/sponsors/firebird-prints.png',
    url: 'https://firebirdprints.com/',
    height: 176,
  },
]
