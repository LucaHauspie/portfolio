/* =========================================================================
   SITE DATA — edit this file to update your personal info and projects.
   Everything on the site (header, footer, home, project pages) reads from here.
   ========================================================================= */

window.SITE = {
  name: 'Luca Hauspie',
  role: ['Digital designer', '& creative developer'],
  location: 'Belgium',
  email: 'lucahauspie@gmail.com', // TODO: replace with your real address
  availability: 'Open for internships and freelance in 2026/2027',
  socials: [
    { label: 'Instagram', url: 'https://www.instagram.com/luca.gfxdesign/' },
  ],
};

/* Text on the site ---------------------------------------------------------
   All fixed text of the home page, the footer and the project pages.
   You can use <br> for a line break and <em>word</em> for the red italic word in the statement.
   {count} = number of projects (05), {countWord} = the same in words (five), {archive} = number of archive posters.
   ------------------------------------------------------------------------- */
window.TEXT = {
  // home: small texts at the top of the hero
  scroll: 'Scroll ↓',

  // home: works list
  worksTitle: '(Works)',
  viewCase: 'View case', // label that follows the cursor over a project

  // footer (every page)
  footerBig: 'Let’s talk',
  footerRights: 'All rights reserved',
  footerTime: 'Local time',
  footerPages: 'Pages',
  footerElsewhere: 'Elsewhere',
  backToTop: 'Back to top ↑',

  // project pages
  visitLive: 'Visit live site',
  zoomCursor: 'Enlarge', // cursor label on process images
  zoomLabel: 'Enlarged image',
  zoomClose: 'Close',
  liveWebsiteNote: '(Live website, designed for {size}. Scroll inside.)',
  openWebsite: 'Open the website',
  screensNote: '(Scroll inside the screens)',
  watchFilm: 'Watch the full video',
  filmLabel: '(Full video)',
  filmSound: 'Sound on ♪',
  conceptLabel: '(The concept)',
  processTitle: 'Process', // big title above every project's process
  questionLabel: '(The question)',
  challengeLabel: '(Biggest challenge)',
  learnedLabel: '(What I’ve learned)',
  todo: 'To be written.',
  nextProject: '(Next project)',
  prevProject: '(Previous project)',
  prevCursor: 'Previous',
  readMore: 'Read more',
  readLess: 'Read less',
  switcherLabel: 'Projects',

  // work in progress page
  wipTitle: 'In progress',
  wipStatus: 'In progress',

  // other projects page (others.html)
  othersTitle: 'Mooore work',
  othersIntro: 'School projects outside my top five: Here you can find branding, campaign and UX briefs, still with a full case.',

  // archive page
  archiveTitle: 'Archive',
  archiveIntro: 'Older graphic design work: posters and cover art I made before I started studying, self-taught and mostly for bands and for fun.',
  archiveClose: 'Close',


  // contact page title
  contactTitle: 'Contact',
};

/* Work in progress ---------------------------------------------------------
   Shown on wip.html. The text for each item is in content/wip.md (heading = title).
   - img: a still, or video + poster: a looping muted clip
   ------------------------------------------------------------------------- */
window.WIP = [
  // feature: shown big at the top, with an animated scene instead of a still (wip.js)
  {
    title: 'AERATA',
    kind: 'Bachelor thesis',
    status: 'In development',
    feature: 'aerata',
    tags: ['Bachelor thesis', 'Installation', 'Interaction design', 'Mixed media', 'Transfo Zwevegem'],
  },
  // no media yet: soon shows a big date instead, status replaces the "In progress" label
  { title: 'Live visuals', kind: '5-week passion project', tags: ['Resolume', 'TouchDesigner', 'Live visuals', 'VJing'], soon: ['Jan', '2027'], starts: '2027-01-04', status: 'Starts January 2027' },
  { title: 'Sunday Session', kind: 'Skateboarding in the browser', tags: ['WebGPU (learning)', 'Three.js (learning)', 'Shaders'], video: 'assets/projects/work-in-progress/sunday-session.mp4', poster: 'assets/projects/work-in-progress/sunday-session-poster.webp' },
];

/* Archive -----------------------------------------------------------------
   Work from before school, shown on archive.html (no detail pages).
   - file: name in assets/archive/ (a smaller copy with the same name lives in assets/archive/thumbs/)
   - title, note: shown under the poster and in the full-size view. Leave note empty if you like.
   ------------------------------------------------------------------------- */
window.ARCHIVE = [
  { file: 'explanation.webp', title: 'Explanation', note: 'Poster' },
  { file: 'qui-veut-la-facilite.webp', title: 'Qui veut la facilité?', note: 'Poster' },
  { file: 'fontaines-dc.webp', title: 'Fontaines D.C.', note: 'Band poster' },
  { file: 'the-luka-state.webp', title: 'The Luka State', note: 'Tour poster' },
  { file: 'proportions.webp', title: 'Proportions', note: 'Poster' },
  { file: 'fictional-film.webp', title: 'A fictional film', note: 'Film poster' },
  { file: 'progress.webp', title: 'Progress or not understanding sh*t', note: 'Square poster' },
  { file: 'teardrop.webp', title: 'Teardrop', note: 'Cover art' },
];

/* Projects -----------------------------------------------------------------
   - slug:    used in the URL → project.html?p=<slug>
   - color:   background accent for the project; ink: text colour on top of it
   - accent:  (optional) highlight colour on the project's page, instead of the site orange
   - cover:   main image (drop your own file in assets/projects/<slug>/ and change the path)
   - gallery: list of images for the case page. Leave empty to show placeholder frames.
              Each item can be a string (path) or { src, wide: true } for full-width.
   - preview: (optional) path to a live HTML preview, shown instead of the cover on hover + case page
   - video:   (optional) short muted clip, used the same way as preview
   - videoMobile: (optional) portrait version of the clip for phones
   - bare:    (optional) no title on top of the clip (when the clip has its own)
   - film:    (optional) full video with sound + controls on the case page
   - still:   (optional) full-screen image, used as hero the same way as preview / video
   - stillFill: (optional) true = the still fills the whole fold (cropped) instead of showing whole
     stillBg / stillMobileWidth: (optional) colour around the still (default navy) and its width on phones (default 152%)
   - protoHero: (optional) Figma prototype link, shown clickable in a desktop frame right after the hero
   - subtitle: (optional) line that goes with the hero title (projects with an HTML preview have it inside the fold)
   - paragraphs (intro, body, the process question + step texts, biggest challenge, what I've learned)
     live in content/<slug>.md, one Markdown file per project
   - process: (optional) { hmw, team[], weeks[], unit?, step? } — timeline on the case page
              (unit/step rename the counter, e.g. 'steps' / 'Step' instead of 'weeks' / 'Week')
   - url:     (optional) link to the live project
   - screens: (optional) [{ label, desktop, mobile }] full-page screenshots, scrollable, desktop next to mobile
   - site:    (optional) { url, width, height, shot } — live website in a browser frame on the case page,
              always rendered at its design size and scaled to fit; 'shot' (full-page screenshot) is shown on phones
   - previewCursor / previewClick: (optional) cursor label + message sent to the preview when its hero is clicked
   ------------------------------------------------------------------------- */
window.PROJECTS = [
  {
    slug: 'type01-conference',
    title: 'Type01 Conference',
    lines: ['TYPE01', 'CONFERENCE'],
    year: 'December 2025',
    tags: ['Webdesign', 'UI design', 'Typography'],
    context: 'School project, Howest',
    role: 'Responsive webdesign',
    color: '#161616',
    ink: '#BDF640',
    accent: '#B184F5', // numbers, underlines and buttons on this project's page (taken from the design)
    cover: 'assets/projects/type01-conference/cover.webp',
    // the Type01 hero, rebuilt with the letter assets — letters slowly stretch and float
    preview: 'assets/projects/type01-conference/fold/index.html',
    // final design, page by page: full-page screenshots you scroll through (desktop + mobile side by side)
    screens: [
      { label: '(01) Home', desktop: 'assets/projects/type01-conference/pages/home.webp', mobile: 'assets/projects/type01-conference/pages/home-mobile.webp' },
      { label: '(02) Schedule, Friday', desktop: 'assets/projects/type01-conference/pages/schedule-friday.webp', mobile: 'assets/projects/type01-conference/pages/schedule-friday-mobile.webp' },
      { label: '(03) Speaker', desktop: 'assets/projects/type01-conference/pages/speaker.webp', mobile: 'assets/projects/type01-conference/pages/speaker-mobile.webp' },
      { label: '(04) Schedule, Saturday', desktop: 'assets/projects/type01-conference/pages/schedule-saturday.webp', mobile: 'assets/projects/type01-conference/pages/schedule-saturday-mobile.webp' },
    ],
    process: {
      unit: 'steps',
      step: 'Step',
      weeks: [
        { title: 'First tryout', points: ['Wrong message'], imgs: [{ src: 'assets/projects/type01-conference/process/first-tryout.webp', scroll: true, label: 'Desktop' }, { src: 'assets/projects/type01-conference/process/first-tryout-mobile.webp', scroll: true, label: 'Mobile' }] },
        { title: 'Research', points: ['Magazines', 'Experimental type'], imgs: ['assets/projects/type01-conference/process/inspiration-editorial.webp', 'assets/projects/type01-conference/process/inspiration-type.webp'] },
        { title: 'A new direction', points: ['Styleframe'], imgs: ['assets/projects/type01-conference/process/styleframe-green.webp'] },
        { title: 'Wireframe & UI research', points: ['Wireframe', 'UI references'], imgs: [{ src: 'assets/projects/type01-conference/process/wireframe.webp', scroll: true, label: 'Wireframe' }, 'assets/projects/type01-conference/process/ui-research.webp'] },
        { title: 'Second tryout', points: ['Green + black', 'Needed a third colour'], imgs: [{ src: 'assets/projects/type01-conference/process/second-tryout.webp', scroll: true, label: 'Second tryout' }] },
        { title: 'Final', points: ['Desktop', 'Phone', 'Auto Layout'], imgs: false },
      ],
    },
    gallery: [],
  },
  {
    slug: 'too-wild-to-be-contained',
    title: 'Too Wild To Be Contained',
    lines: ['TOO WILD', 'TO BE', 'CONTAINED'],
    year: 'January 2026',
    tags: ['Interactive storytelling', 'Web', 'Motion'],
    context: 'School project, Howest (Integration 03)',
    role: 'Concept, design & development',
    color: '#FFFFFF',
    ink: '#FF2121',
    accent: '#7BC6E4', // numbers, underlines and buttons on this project's page (taken from the design)
    cover: 'assets/projects/too-wild-to-be-contained/cover.webp',
    // live, animated recreation of the site's fold — used instead of the cover where there's room for it
    preview: 'assets/projects/too-wild-to-be-contained/fold/index.html',
    url: 'https://lucahauspie.github.io/integration03/',
    // the live site in a browser frame (end result, shown before the process)
    site: { url: 'https://lucahauspie.github.io/integration03/', width: 1440, height: 900, shot: 'assets/projects/too-wild-to-be-contained/pages/desktop.webp' },
    previewCursor: 'Click to release',
    previewClick: 'burst',
    process: {
      unit: 'steps',
      step: 'Step',
      weeks: [
        {
          title: 'The story',
          imgs: false,
        },
        {
          title: 'Wireframes',
          points: ['Chapters', 'Puk interactions', 'White → black'],
          imgs: ['assets/projects/too-wild-to-be-contained/process/wireframe-1.webp', 'assets/projects/too-wild-to-be-contained/process/wireframe-2.webp', 'assets/projects/too-wild-to-be-contained/process/wireframe-4.webp', { src: 'assets/projects/too-wild-to-be-contained/process/wireframe-escalation.webp' }],
        },
        {
          title: 'Styleframe',
          imgs: ['assets/projects/too-wild-to-be-contained/process/styleframe.webp', { src: 'assets/projects/too-wild-to-be-contained/process/first-design.webp', scroll: true, label: 'First styled version' }],
        },
        {
          title: 'Iteration',
          points: ['Start production → drag game'],
          imgs: [{ src: 'assets/projects/too-wild-to-be-contained/process/design-v1.webp', scroll: true, label: 'Earlier: start production', at: 0.27 }, { src: 'assets/projects/too-wild-to-be-contained/pages/desktop.webp', scroll: true, label: 'Final: drag game', at: 0.3 }],
        },
        {
          title: 'Build',
          points: ['Vite', 'GSAP', 'Lottie'],
          imgs: false,
        },
      ],
    },
    gallery: [],
  },
  {
    slug: 'juke-kickstarter',
    subtitle: 'Motion design / Kickstarter campaign', // shown right under the title on the video
    title: 'Juke Snowboards',
    lines: ['JUKE', 'SNOWBOARDS'],
    year: 'April 2026',
    tags: ['Motion design', 'Kickstarter', 'Video'],
    context: 'School project, Howest (Motion design)',
    role: 'Concept, animation & edit',
    color: '#F2EFE9',
    ink: '#0E0E0E',
    accent: '#52B6EE', // numbers, underlines and buttons on this project's page (taken from the design)
    cover: 'assets/projects/juke-kickstarter/cover.webp',
    // 8s muted cut (0:03–0:11) of the Kickstarter video — plays as hero on hover + case page
    video: 'assets/projects/juke-kickstarter/hero.mp4',
    // the whole video with sound, shown on the case page
    film: 'assets/projects/juke-kickstarter/film.mp4',
    process: {
      unit: 'steps',
      step: 'Step',
      weeks: [
        {
          title: 'The brand',
          points: ['Authenticity', 'Handmade craft', 'Passion over profit', 'Locally made'],
          imgs: false,
        },
        {
          title: 'Style',
          points: ['Styleboard', 'Styleframe'],
          imgs: [{ src: 'assets/projects/juke-kickstarter/process/styleboard.webp', wide: true }, 'assets/projects/juke-kickstarter/process/styleframe.webp', 'assets/projects/juke-kickstarter/process/two-friends.webp'],
        },
        {
          title: 'Script & storyboard',
          points: ['7 scenes', '30 seconds'],
          imgs: [{ src: 'assets/projects/juke-kickstarter/process/storyboard.webp', wide: true }],
        },
      ],
    },
    gallery: [],
  },
  {
    slug: 'myst',
    subtitle: 'Group project, app/motion design, projection mapping / Antwerp', // not shown: MYST's hero (fold) has its own subtitle
    title: 'Myst',
    lines: ['MYST'],
    year: 'June 2026',
    tags: ['Experience design', 'Installation', 'App'],
    context: 'Howest × Rotterdam, brief by Visit Antwerp',
    role: 'Design, motion & installation',
    color: '#ECEAE6',
    ink: '#161616',
    accent: '#D42F2F', // numbers, underlines and buttons on this project's page (taken from the design)
    cover: 'assets/projects/myst/cover.webp',
    // start screen of the INT4 installation, live: animated mist + the original Lottie logo (mystload.json)
    preview: 'assets/projects/myst/fold/index.html',
    // visual for each "## Concept N" part in content/myst.md: { big } (typographic), { img } or { video, poster }
    concept: [
      { big: 'No plans.<br>Side quests.' },
      { video: 'assets/projects/myst/web/installation.mp4', poster: 'assets/projects/myst/web/installation-poster.webp' },
      { img: 'assets/projects/myst/web/map-fog.webp' },
    ],
    // end result, shown before the process
    showcase: [
      { label: '(Installation) Pick an outfit on the iPad, it’s projected onto the mannequin', imgs: [{ video: 'assets/projects/myst/web/installation.mp4', poster: 'assets/projects/myst/web/installation-poster.webp' }, 'assets/projects/myst/web/final-ipad.webp'] },
      { label: '(App) Onboarding: before the mist clears, who are you?', phone: true, imgs: ['assets/projects/myst/web/onboarding-styles.webp', 'assets/projects/myst/web/onboarding-interests.webp'] },
      { label: '(App) The fog map: pins clear the mist', phone: true, imgs: ['assets/projects/myst/web/map-fog.webp', 'assets/projects/myst/web/map-pin.webp', 'assets/projects/myst/web/pin-detail.webp', 'assets/projects/myst/web/add-discovery.webp'] },
      { label: '(App) Crews & profile', phone: true, imgs: ['assets/projects/myst/web/crews.webp', 'assets/projects/myst/web/crew-detail.webp', 'assets/projects/myst/web/crew-code.webp', 'assets/projects/myst/web/profile.webp'] },
      { label: '(Motion) Promo video & case movie, made with Alexander Jonckheere', imgs: [{ film: 'assets/projects/myst/web/promo.mp4', poster: 'assets/projects/myst/web/promo-poster.webp', title: 'Promo video, 0:20' }, { film: 'assets/projects/myst/web/case-movie.mp4', poster: 'assets/projects/myst/web/case-movie-poster.webp', title: 'Case movie, 1:07' }] },
    ],
    // six-week process, shown as a timeline on the case page.
    // imgs: add paths (e.g. 'assets/projects/myst/process/w1-01.jpg') — empty frames show until then
    process: {
      team: [
        { name: 'Amber Vanhooren', role: 'Experience design, development' },
        { name: 'Luca Hauspie', role: 'Visual design, motion, installation', me: true },
        { name: 'Alexander Jonckheere', role: 'Visual design, motion, installation' },
        { name: 'Tjorven Florin', role: 'Development' },
      ],
      weeks: [
        {
          title: 'Research & concept',
          points: ['Co-creation', 'Free choice', 'Unconscious discovery', 'Personality'],
          imgs: false,
        },
        {
          title: 'Refining & validating',
          points: ['Styleboards', 'Survey', 'Personas', 'Hi-fi wireframes'],
          imgs: ['assets/projects/myst/web/inspo.webp', 'assets/projects/myst/web/styleboard.webp'],
        },
        {
          title: 'Testing & prototyping',
          points: ['Flowchart', 'MadMapper', '9 fashion styles', 'iPad iterations'],
          note: 'First design: dark and blue-tinted. The final went light, with black and red.',
          imgs: ['assets/projects/myst/web/first-ipad.webp', 'assets/projects/myst/web/first-story.webp'],
        },
        {
          title: 'Building the box',
          points: ['Physical build', 'Projection mapping', 'OSC + MadMapper', 'Mobile design'],
          note: 'The iPad app that ran in the box: pick an outfit, read its story, find the store',
          imgs: ['assets/projects/myst/web/ipad-picker.webp', 'assets/projects/myst/web/ipad-outfit.webp', 'assets/projects/myst/web/ipad-store.webp'],
        },
        {
          title: 'Final design & development',
          points: ['Final app', 'iPad kiosk', 'Case movie & promo'],
          imgs: false,
        },
        {
          title: 'Expo',
          points: ['Expo in Kortrijk'],
          imgs: false,
        },
      ],
    },
    gallery: [],
  },
  {
    slug: 'twojeys',
    title: 'TWOJEYS',
    lines: ['TWOJEYS'],
    year: 'December 2026',
    tags: ['3D', 'Blender', 'Animation'],
    context: 'Conceptual website header, my first 3D project',
    role: 'Modelling, rigging, animation & render',
    color: '#141414',
    ink: '#F2EFE9',
    accent: '#FFB15C', // the warm work lamp from the render
    cover: 'assets/projects/twojeys/web/luca-desktop-poster.webp', // a frame from the portfolio cut
    // portfolio cut of the render ("TWOJEYS PROJECT"): hero on the case page + home preview;
    // phones get the tall cut. bare: no title on top, the clip carries its own
    video: 'assets/projects/twojeys/web/luca-desktop.mp4',
    videoMobile: 'assets/projects/twojeys/web/luca-mobile.mp4',
    bare: true,
    videoPos: '15% 50%', // the title sits on the left of the clip: on narrower screens crop the right side instead
    // end result: the header as it sits on the TWOJEYS site
    showcase: [
      { label: 'The final header on the TWOJEYS site', imgs: [{ video: 'assets/projects/twojeys/web/final.mp4', poster: 'assets/projects/twojeys/web/final-poster.webp', ar: 1.7778 }] },
    ],
    process: {
      unit: 'steps',
      step: 'Step',
      weeks: [
        {
          title: 'References',
          points: ['Workshop garages', 'The TWOJEYS store', 'Hand-made rings', 'Robot arms'],
          imgs: [{ src: 'assets/projects/twojeys/web/references.webp', wide: true }],
        },
        {
          title: 'Styleboard',
          points: ['Chrome', 'Raw concrete', 'Compressed type'],
          imgs: [{ src: 'assets/projects/twojeys/web/styleboard.webp', wide: true }],
        },
        {
          title: 'Sketch',
          points: ['Giant spinning ring', 'Robot arms', 'LED stars', 'Billboard'],
          imgs: [{ src: 'assets/projects/twojeys/web/sketch.webp', wide: true }],
        },
        {
          title: 'Blockout',
          points: ['Blender', 'Composition', 'Camera'],
          imgs: [{ src: 'assets/projects/twojeys/web/blockout.webp', wide: true }],
        },
        {
          title: 'Work in progress',
          points: ['Modelling', 'Rigging', 'Animation'],
          imgs: [{ src: 'assets/projects/twojeys/web/wip.webp', wide: true }],
        },
      ],
    },
    gallery: [],
  },
];

/* Other projects ------------------------------------------------------------
   Projects that aren't in the top five: listed on others.html, each with its own case page
   (project.html?p=<slug>). Same fields as PROJECTS above, plus:
   - prototype: (optional) { url, file } a Figma prototype, embedded in a phone frame on the case page,
                with a button to the prototype and one to the Figma design file (file)
   - showcase items can be { src, scroll: true } for a long screen you scroll through inside its frame
   ------------------------------------------------------------------------- */
window.OTHER = [
  {
    slug: 'ark',
    title: 'ARK',
    lines: ['ARK'],
    year: 'May 2026',
    tags: ['UX design', 'AR interface', 'Prototyping'],
    context: 'School project, Howest (Experience Design 4, final assignment)',
    role: 'UX research & design, with Margot Lievens and Britt Wittouck',
    color: '#FFECEC', // the pale pink of the case site
    ink: '#533EE3', // ARK violet
    accent: '#FF5CEB', // the hot pink of the buttons
    cover: 'assets/projects/ark/web/cover.webp', // 16:10 crop of the start screen for the Mooore work card
    preview: 'assets/projects/ark/fold/index.html', // the start screen, rebuilt in HTML (Monument Extended + Arial)
    // the clickable Figma prototype (the whole case site, with all its pages), right after the hero
    protoHero: 'https://www.figma.com/proto/5hhySpAzW9ZwF5SmOsqsTK/interstellar-spaceship?node-id=91-985&page-id=26%3A32&starting-point-node-id=91%3A985&scaling=min-zoom&content-scaling=fixed',
    url: 'https://www.behance.net/gallery/249075239/ARK-interstellar-spaceship-UX', urlLabel: 'View on Behance',
    // end result first: the case site and the concept, both scroll inside their frames
    showcase: [
      { label: 'The case site and the final concept (scroll inside the frames)', imgs: [{ src: 'assets/projects/ark/web/site.webp', scroll: true, ar: 1.6 }, { src: 'assets/projects/ark/web/concept.webp', scroll: true, ar: 1.6 }] },
    ],
    // process: the seven pages of the case site, each one scrolls inside its frame
    process: {
      unit: 'steps',
      step: 'Step',
      weeks: [
        { title: 'Briefing', points: ['10 themes', 'Civil unrest', 'Desk research'], imgs: [{ src: 'assets/projects/ark/web/briefing.webp', scroll: true }] },
        { title: 'Problem & user group', points: ['Ishikawa', 'Assumption matrix', 'Issue tree'], imgs: [{ src: 'assets/projects/ark/web/research.webp', scroll: true, at: 0.08 }] },
        { title: 'Design principles', points: ['Inverse brainstorm', 'Four principles'], imgs: [{ src: 'assets/projects/ark/web/principles.webp', scroll: true, at: 0.45 }] },
        { title: 'Ideation', points: ['COCD box', 'Decision matrix', 'Storyboard'], imgs: [{ src: 'assets/projects/ark/web/ideation.webp', scroll: true, at: 0.05 }] },
        { title: 'Concept', points: ['Three layers', 'Smart lenses', 'Pink filter'], imgs: [{ src: 'assets/projects/ark/web/concept.webp', scroll: true, at: 0.12 }] },
        { title: 'Prototype', points: ['Task flows', 'Ethical design', 'Lo-fi wireframes'], imgs: [{ src: 'assets/projects/ark/web/prototype.webp', scroll: true, at: 0.08 }] },
        { title: 'Testing', points: ['Three rounds', 'Five tasks', 'Clearer feedback'], imgs: [{ src: 'assets/projects/ark/web/testing.webp', scroll: true, at: 0.2 }] },
      ],
    },
  },
  {
    slug: 'miles-and-meals',
    title: 'Miles & Meals',
    lines: ['MILES', '& MEALS'],
    year: '2026',
    tags: ['Brand identity', 'App design', 'Packaging'],
    context: 'School project, Howest (Visual design 4)',
    role: 'Brand identity, app design & prototype',
    color: '#F3E7E2', // Origin white, from the brandboard
    ink: '#161616', // Mastercraft black
    cover: 'assets/projects/miles-and-meals/brand/cover.webp', // logo + "Brand Identity & App Design", for the cards
    still: 'assets/projects/miles-and-meals/brand/hero.webp', // logo + subtitle, the full-screen hero
    stillFill: true, stillBg: '#F2E7E3', stillMobileWidth: '150%', // its own background around it, larger logo on phones
    outline: true, // hairline around every image, the pages are close to the background colour
    // rows: { heading } = subtitle, { label, imgs } = images, { label, prototype } = Figma embed, { label, link } = button
    showcase: [
      { heading: 'Brandboard' },
      { label: 'Logo', imgs: ['assets/projects/miles-and-meals/brand/base.webp', 'assets/projects/miles-and-meals/brand/detail.webp', 'assets/projects/miles-and-meals/brand/construction.webp'] },
      { label: 'Logo variants', imgs: ['assets/projects/miles-and-meals/brand/logo-variants.webp'] },
      { label: 'Colours and typography', imgs: ['assets/projects/miles-and-meals/brand/palette.webp', 'assets/projects/miles-and-meals/brand/typography.webp'] },
      { label: 'Icons and photography', imgs: ['assets/projects/miles-and-meals/brand/icons.webp', 'assets/projects/miles-and-meals/brand/photography.webp'] },
      { label: 'The three boxes', imgs: ['assets/projects/miles-and-meals/brand/boxes.webp'] },
      { label: 'Pattern: Street Made', imgs: ['assets/projects/miles-and-meals/brand/pattern-street-made.webp', 'assets/projects/miles-and-meals/brand/pattern-street-made-tile.webp'] },
      { label: 'Pattern: Neighbourhood Bakes', imgs: ['assets/projects/miles-and-meals/brand/pattern-bakes.webp', 'assets/projects/miles-and-meals/brand/pattern-bakes-tile.webp'] },
      { label: 'Pattern: Local Legend', imgs: ['assets/projects/miles-and-meals/brand/pattern-local-legend.webp', 'assets/projects/miles-and-meals/brand/pattern-local-legend-tile.webp'] },
      { label: 'Packaging', imgs: ['assets/projects/miles-and-meals/brand/packaging.webp'] },
      { label: 'Recipe cards', imgs: ['assets/projects/miles-and-meals/brand/recipe-cards.webp'] },
      { label: 'Social media', imgs: ['assets/projects/miles-and-meals/brand/social.webp'] },
      { heading: 'App design' },
      { label: 'Prototype', prototype: 'https://www.figma.com/proto/dWsBUofuj7pMqz0oHuU3kx/Miles---Meals?node-id=59453-14394&page-id=6817%3A1887&starting-point-node-id=59453%3A14394&t=dxfi8ZWwITEmbw8U-1' },
      { label: 'Onboarding', phone: true, imgs: ['assets/projects/miles-and-meals/app/intro-discover.webp', 'assets/projects/miles-and-meals/app/intro-box.webp', 'assets/projects/miles-and-meals/app/intro-easy.webp', 'assets/projects/miles-and-meals/app/intro-delivered.webp'] },
      { label: 'Choose your box', phone: true, imgs: ['assets/projects/miles-and-meals/app/box-local-legend-selected.webp', 'assets/projects/miles-and-meals/app/box-bakes-selected.webp', 'assets/projects/miles-and-meals/app/box-street-made-selected.webp'] },
      { label: 'Subscription setup', phone: true, imgs: ['assets/projects/miles-and-meals/app/veggie-yes.webp', 'assets/projects/miles-and-meals/app/servings-4.webp', 'assets/projects/miles-and-meals/app/frequency-weekly.webp', 'assets/projects/miles-and-meals/app/delivery-tuesday.webp'] },
      { label: 'Final check', phone: true, imgs: ['assets/projects/miles-and-meals/app/final-check.webp', 'assets/projects/miles-and-meals/app/thank-you.webp', 'assets/projects/miles-and-meals/app/app-store.webp'] },
      { label: 'Home, explore and city guide', phone: true, imgs: [{ src: 'assets/projects/miles-and-meals/app/home.webp', scroll: true }, { src: 'assets/projects/miles-and-meals/app/explore.webp', scroll: true }, { src: 'assets/projects/miles-and-meals/app/city.webp', scroll: true }] },
      { label: 'Recipe', phone: true, imgs: [{ src: 'assets/projects/miles-and-meals/app/recipe-nutrition.webp', scroll: true }, { src: 'assets/projects/miles-and-meals/app/recipe-instructions.webp', scroll: true }, 'assets/projects/miles-and-meals/app/recipe-video.webp'] },
      { label: 'My box and favourites', phone: true, imgs: [{ src: 'assets/projects/miles-and-meals/app/my-box.webp', scroll: true }, { src: 'assets/projects/miles-and-meals/app/favourites.webp', scroll: true }, 'assets/projects/miles-and-meals/app/favourites-empty.webp'] },
      { heading: 'Process' },
      { label: 'Figma process file', link: { href: 'https://www.figma.com/design/dWsBUofuj7pMqz0oHuU3kx/Miles---Meals?node-id=6817-1889&t=4AtFUezxRIP9DHAC-1', text: 'Open the Figma file' } },
    ],
    gallery: [],
  },
  {
    slug: 'thrive',
    title: 'Thrive',
    lines: ['THRIVE'],
    year: 'November 2025',
    tags: ['Campaign', 'Web design', 'Interaction design'],
    context: 'School project, Howest (campaign brief for Thrive)',
    role: 'Campaign concept & website design',
    color: '#0F2B47', // Thrive navy, from the site
    ink: '#FCEBD2', // the cream of the type
    accent: '#F4C578', // the gold of the buttons and scribbles
    cover: 'assets/projects/thrive/web/cover.webp', // campaign title on the bottle cap, for the cards
    still: 'assets/projects/thrive/web/hero-campaign.webp', // campaign title on the bottle cap, the full-screen hero
    stillFill: true, // fill the whole screen (cropped) instead of showing the image whole
    // the clickable Figma prototype, shown right after the hero (it has the interactions)
    protoHero: 'https://www.figma.com/proto/0J29bg7S3h2E9RyZIcVx6r/THRIVE?page-id=0%3A1&node-id=539-7043&viewport=-3182%2C-301%2C0.06&t=xxKVIuI9HGJvsmoM-1&scaling=min-zoom&content-scaling=fixed&starting-point-node-id=95%3A2005',
    // end result first: the site (scrolls inside its frame), the extra pages and the campaign outside the site
    showcase: [
      { label: 'The campaign site, logged out and logged in (scroll inside the frames)', imgs: [{ src: 'assets/projects/thrive/web/home.webp', scroll: true, ar: 1.6 }, { src: 'assets/projects/thrive/web/home-logged-in.webp', scroll: true, ar: 1.6 }] },
      { label: 'Log in, sign up and your streak overview', imgs: ['assets/projects/thrive/web/login.webp', 'assets/projects/thrive/web/registreer.webp', 'assets/projects/thrive/web/statistieken.webp'] },
      { label: 'Outside the site: an Instagram filter and the tour as content', imgs: ['assets/projects/thrive/web/instagram-filter.webp', 'assets/projects/thrive/web/instagram-tour.webp'] },
    ],
    // process, summarised from the process document (2DEV-E_LucaHauspie_Proces.pdf, in _source)
    process: {
      unit: 'steps',
      step: 'Step',
      weeks: [
        {
          title: 'Brand research',
          points: ['Brandboard', 'Tone of voice', 'Blue, white & gold'],
          imgs: [{ src: 'assets/projects/thrive/web/process/brandboard.webp', wide: true }],
        },
        {
          title: 'Concept & hook',
          points: ['Mind maps', 'Daily routine', 'Break the week'],
          imgs: [{ src: 'assets/projects/thrive/web/process/mindmap.webp', wide: true }],
        },
        {
          title: 'A daily challenge',
          points: ['Streak', 'Play or unwind', 'First consult'],
          imgs: [{ src: 'assets/projects/thrive/web/process/streak-1.webp', wide: true }, 'assets/projects/thrive/web/process/streak-2.webp'],
        },
        {
          title: 'Pitch',
          points: ['Team streaks', 'Why it works', 'Thrive on tour'],
          imgs: [{ src: 'assets/projects/thrive/web/process/pitch.webp', wide: true }],
        },
        {
          title: 'The hero image',
          points: ['WhiteNT', 'Bottle caps', 'Scribbles'],
          note: 'From the first try to the final hero',
          imgs: ['assets/projects/thrive/web/process/hero-1.webp', 'assets/projects/thrive/web/process/hero-2.webp', 'assets/projects/thrive/web/process/hero-3.webp', 'assets/projects/thrive/web/process/hero-4.webp'],
        },
        {
          title: 'Challenges & the tour map',
          points: ['Play vs unwind', 'Hover to compare', 'Flanders map'],
          imgs: [{ src: 'assets/projects/thrive/web/process/bottles.webp', wide: true }, 'assets/projects/thrive/web/process/map-1.webp', 'assets/projects/thrive/web/process/map-2.webp'],
        },
        {
          title: 'The interaction',
          points: ['Open the bottle', 'Crate of crowns', 'Calendar'],
          imgs: [{ src: 'assets/projects/thrive/web/process/open-1.webp', wide: true }, 'assets/projects/thrive/web/process/open-2.webp', 'assets/projects/thrive/web/process/open-3.webp'],
        },
        {
          title: 'Final consult',
          points: ['Login page', 'Challenge examples', 'Instagram filter'],
          imgs: ['assets/projects/thrive/web/process/luiheid.webp'],
        },
      ],
    },
    gallery: [],
  },
  {
    slug: 'gabber-unleashed',
    title: 'Gabber Unleashed',
    lines: ['GABBER', 'UNLEASHED'],
    year: 'January 2025',
    tags: ['Webdesign', 'Illustration', 'Concept'],
    context: 'School project, Howest (Integration 1)',
    role: 'Concept, illustration, design & development',
    color: '#161616',
    ink: '#FFF4ED',
    cover: 'assets/projects/gabber-unleashed/cover-wide.webp', // the 4:3 title card padded to 16:9 so the card keeps it centred
    // hero rebuilt from the 1DEV int1 site (title + gabber breaking his chain)
    preview: 'assets/projects/gabber-unleashed/fold/index.html',
    url: 'https://lucahauspie.be/integration1/',
    // the live site, built for a 1440px screen (13" MacBook): rendered at that size and scaled to fit
    site: { url: 'https://lucahauspie.be/integration1/', width: 1440, height: 900, shot: 'assets/projects/gabber-unleashed/site-home.webp' },
    // process summarised from the Miro board (1DEV_LucaHauspie_miro)
    process: {
      unit: 'steps',
      step: 'Step',
      weeks: [
        {
          title: 'Research',
          points: ['Target audience', 'Interview', 'Valuable content'],
          imgs: false,
        },
        {
          title: 'Concept',
          points: ['HMW', 'Crazy 8s', 'Tips & tricks', 'Pitch'],
          note: 'The brainstorms are in Dutch',
          imgs: [{ src: 'assets/projects/gabber-unleashed/process/brainstorm-key-values.webp', wide: true }, 'assets/projects/gabber-unleashed/process/brainstorm-community.webp', 'assets/projects/gabber-unleashed/process/brainstorm-culture.webp', { src: 'assets/projects/gabber-unleashed/process/crazy-8.webp', wide: true }],
        },
        {
          title: 'Style',
          points: ['Styleboard', 'Saul Bass', 'First illustrations'],
          imgs: ['assets/projects/gabber-unleashed/process/styleboard.webp', 'assets/projects/gabber-unleashed/process/wireframe.webp'],
        },
        {
          title: 'Concept image',
          points: ['Rejected → redrawn', 'Chains'],
          note: 'First sketch (rejected), mind map (in Dutch), final concept image',
          imgs: ['assets/projects/gabber-unleashed/process/first-sketch.webp', 'assets/projects/gabber-unleashed/process/concept-image-mindmap.webp', { src: 'assets/projects/gabber-unleashed/process/hero-grid.webp', wide: true }],
        },
        {
          title: 'Feedback rounds',
          points: ['Peer-to-peer', 'Consults', 'Alignment'],
          imgs: false,
        },
        {
          title: 'Final',
          points: ['Join us page', 'Accessibility', 'HTML & CSS'],
          imgs: false,
        },
      ],
    },
    gallery: [],
  },
];
