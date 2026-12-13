// Shared copy for the About, Privacy, Terms, Accessibility, Contact and Help pages (web and app).
// Prototype text: drafts for review, not legal advice. Kannada versions are still to be written.
const REPO = 'https://github.com/sudoManju/bhuvazhi-app';

export const FAQ = [
  ['What is BhuVazhi?', 'A map of heritage sites in Karnataka that brings existing records (ASI, DAMH, Wikidata, OpenStreetMap, Epigraphia Carnatica and others) together on one page per site, plus a way to report a site at risk and follow its protection case through six steps.'],
  ['Is this an official government service?', 'No. BhuVazhi is an independent prototype. It is not affiliated with or endorsed by ASI, DAMH, Muzrai or any government body. Everything you see here is sample data.'],
  ['Do I need an account?', 'No. You can explore the map, open site pages and track any case by its number without signing in. An account is only needed to send reports from the app, so we can tell you about progress.'],
  ['What happens after I report a site?', 'Your report becomes a numbered case. It moves through six gates: triage, revenue check, scholar review, government action, custody and discovery live. You get an update each time a gate is passed, and anyone can follow the case by its number.'],
  ['Why is the exact location of some sites hidden?', 'Sites at risk of digging or theft show only an area of about 1 km, with no directions. The exact point is shared with scholars and named officers, and released to the public only once a custodian takes charge and decides it is safe.'],
  ['What if an office does not respond?', 'When a gate passes its time limit, BhuVazhi drafts a grievance for you to file on iPGRS, Janaspandana, CPGRAMS or RTI Online, with the case dossier attached. You paste the acknowledgement number back into the case so everyone can follow up.'],
  ['Can I use the photos and data?', 'Records shown on BhuVazhi keep their own licences and link back to their source. Photos you choose to share go to Wikimedia Commons under CC BY-SA 4.0. The design and docs of this project are CC BY 4.0, and the code is Apache-2.0.'],
  ['Does it work offline?', 'The mobile app saves whole districts for offline use, and reports you make without signal wait in an upload queue until you are back online.'],
];

export const PAGES = {
  about: {
    title: 'About BhuVazhi', kn: 'ಭೂವಳಿ ಬಗ್ಗೆ',
    lead: 'BhuVazhi ("the path of the land") helps people find, understand and protect the heritage around them, in Kannada and English.',
    sections: [
      ['What it does', ['<strong>A heritage map.</strong> One page per site, built from records that already exist, with every source shown side by side and linked back.', '<strong>A case tracker.</strong> When someone finds an unprotected hero stone, inscription, kalyani or fort wall at risk, the report becomes a case that moves through six gates until someone is formally responsible for the site.', '<strong>Condition checks.</strong> The one thing citizens add is how a site looks today: intact, neglected, encroached or missing.']],
      ['Principles', ['Credit and link every source; never copy what we can point to.', 'Hide the exact location of at-risk sites until a custodian is assigned.', 'Leads for unlisted stones go to scholars first and never appear on the map until sourced and checked.', 'Kannada first, English alongside. Works offline and on low-end phones.', 'Collect as little personal data as possible (DPDP Act 2023).']],
      ['Status', ['This is a clickable prototype with fictional sample data. There is no backend and nothing you do here is sent anywhere.', `The design, docs and code are open source on <a href="${REPO}" target="_blank" rel="noopener">GitHub</a>.`]],
      ['Not affiliated', ['BhuVazhi is an independent project. It is not affiliated with, endorsed by or acting for ASI, the Karnataka Department of Archaeology, Museums and Heritage, the Muzrai Department, KSTDC, INTACH or any other government or official body.']],
    ],
  },
  privacy: {
    title: 'Privacy notice', kn: 'ಗೌಪ್ಯತಾ ಸೂಚನೆ',
    lead: 'How this prototype handles data, and what the built app would do under the Digital Personal Data Protection Act, 2023. Draft for review, not legal advice.',
    sections: [
      ['In this prototype', ['Nothing you type, upload or click is sent to BhuVazhi. There is no server, no account system, no analytics and no tracking cookies.', 'The prototype stores sample cases, your language and your demo choices in your browser\'s local storage so the journeys keep working between visits. You can clear it any time from <a href="#/tour">Tour › Reset demo data</a>, or with your browser\'s site settings.', 'Map tiles load from OpenStreetMap and fonts from Google Fonts. Those services see your IP address and browser details when they send them, under their own privacy policies.', 'Photos you choose in the report form stay in your browser; only their file names are used.']],
      ['In the built app (planned)', ['<strong>What we would keep:</strong> your phone number or email to sign you in and send case updates; photos with their time and place, so scholars can find and date the site; your reports and checks.', '<strong>What we would not keep:</strong> phone model, contacts and other photo metadata, which are removed on upload.', '<strong>Why:</strong> to run the case workflow you asked for. We would not sell data or use it for advertising.', '<strong>Your rights:</strong> download or delete your data any time from Profile › My data. Deleting your account keeps verified heritage records but removes your name from them.', '<strong>Optional choices:</strong> showing your display name, sharing photos to Wikimedia Commons, and being contacted by researchers are all off unless you turn them on.', '<strong>Location of sensitive sites</strong> is shown only to scholars and named officers, and every view is logged.']],
      ['Contact', ['Questions about privacy: see <a href="#/contact">Contact</a>. A Grievance Officer would be named here in the built app.']],
    ],
  },
  terms: {
    title: 'Terms of use', kn: 'ಬಳಕೆಯ ನಿಯಮಗಳು',
    lead: 'Plain-language terms for this prototype. Draft for review, not legal advice.',
    sections: [
      ['Prototype, as is', ['This is a demonstration with fictional sample data. It is provided "as is", with no warranty of any kind. Do not rely on it for any real decision about a site, a property or the law.', `See the full <a href="${REPO}/blob/main/DISCLAIMER.md" target="_blank" rel="noopener">DISCLAIMER</a>.`]],
      ['Not legal advice', ['Statutes, sections and procedures named here (KAMASR 1961, KHRI&amp;CE 1997, AMASR and others) are working assumptions for the design. Check with the competent authority before acting.']],
      ['Be safe and respectful', ['Do not enter private land without permission, confront anyone, or clean, move or mark a heritage object. Report what you see and let the responsible office act.', 'Do not upload personal details of other people, or real coordinates of sensitive sites, anywhere public.']],
      ['Licences', [`Design and documentation: CC BY 4.0. Code: Apache-2.0. Third-party records, maps, photos and fonts keep their own licences; see <a href="${REPO}/blob/main/NOTICE" target="_blank" rel="noopener">NOTICE</a>. The name "BhuVazhi" is not licensed as a trademark.`]],
    ],
  },
  accessibility: {
    title: 'Accessibility', kn: 'ಸುಲಭ ಲಭ್ಯತೆ',
    lead: 'We aim to meet WCAG 2.1 level AA, in Kannada and English, on phones and computers.',
    sections: [
      ['What we have done', ['Every action works with a keyboard, with a visible focus ring and a "Skip to content" link.', 'Text and controls meet AA colour contrast; status is never shown by colour alone (pins differ by shape, chips carry words).', 'Touch targets are at least 44 px. Pages reflow down to 320 px wide and respect "reduce motion".', 'Every map has a list alternative, so you never need the map to find a site.', 'Page titles change on every screen and focus moves to the new content.']],
      ['Known gaps', ['Map pins and areas are not fully described to screen readers; use the site list instead.', 'Kannada text is a draft and has not yet been reviewed by native speakers or tested with Kannada screen readers.', 'The audio story is simulated in the prototype; the built app will offer a transcript for every recording.']],
      ['Tell us', ['If something stops you using BhuVazhi, see <a href="#/contact">Contact</a>. We will treat it as a bug.']],
    ],
  },
  help: {
    title: 'Help and FAQ', kn: 'ಸಹಾಯ',
    lead: 'Short answers to common questions. For a walk through every screen, open the <a href="#/tour">Tour</a>.',
    faq: true,
    sections: [],
  },
  contact: {
    title: 'Contact', kn: 'ಸಂಪರ್ಕ',
    lead: 'BhuVazhi is an open-source prototype. The quickest way to reach the people behind it is on GitHub.',
    sections: [
      ['Feedback and ideas', [`Open an issue on <a href="${REPO}/issues" target="_blank" rel="noopener">GitHub Issues</a>. Please do not include personal data or exact locations of sensitive sites.`]],
      ['Security, privacy or takedown requests', [`Report privately as described in <a href="${REPO}/blob/main/SECURITY.md" target="_blank" rel="noopener">SECURITY.md</a>.`]],
      ['A site in danger right now', ['This prototype cannot act on real reports. Contact the Department of Archaeology, Museums and Heritage, the Archaeological Survey of India, or your local police directly.']],
    ],
    form: true,
  },
};
