/**
 * Adds starter website content (Guidelines, Events, Problem Statements, Info, About)
 * to the database. Only fills collections that are EMPTY, so it never overwrites
 * content edited through the admin panel.
 *
 * Usage (from the bakend folder):  npm run db:seed-content
 *
 * NOTE: Guidelines, Events, Info and About texts are DRAFT placeholders. Edit them in
 * the admin panel (or Compass) with the real dates, venue, prizes and rules.
 * Problem Statements Set 1 come from the list that was already in the website code.
 */
require('dotenv').config({ quiet: true });
const { MongoClient } = require('mongodb');
const problemStatementsSet1 = require('./seed-data/problem-statements-1.json');

const now = () => new Date();

const GUIDELINES = [
  {
    title: 'Eligibility & Teams',
    details: [
      'Open to currently enrolled college students; carry a valid college ID card.',
      'Teams of up to 4 members: 1 team leader and up to 3 members.',
      'Members of a team may come from different colleges.',
      'A participant can be part of only one team.',
    ],
  },
  {
    title: 'Registration',
    details: [
      'The team leader registers the whole team on the Register page.',
      'Every member receives a confirmation email at their registered address.',
      'The team leader receives a system-generated password to log in to the Team Dashboard.',
      'Make sure all names and email addresses are correct before submitting.',
    ],
  },
  {
    title: 'Code of Conduct',
    details: [
      'Be respectful and inclusive towards participants, mentors, judges and volunteers.',
      'Harassment or discrimination of any kind leads to disqualification.',
      'Follow venue rules and instructions from the organising team at all times.',
    ],
  },
  {
    title: 'Development Rules',
    details: [
      'All project work must be done during the hackathon.',
      'Open-source libraries, frameworks and public APIs are allowed; credit them in your README.',
      'Plagiarism or submitting pre-built projects leads to disqualification.',
      'Use version control (e.g. GitHub) and commit regularly.',
    ],
  },
  {
    title: 'Submission',
    details: [
      'Submit your code repository link and a short project description before the deadline.',
      'Include a README with setup steps, the problem statement you chose and your team details.',
      'Late submissions will not be evaluated.',
    ],
  },
  {
    title: 'Judging',
    details: [
      'Projects are judged on innovation, technical complexity, design/usability and impact.',
      'Each team presents a short demo followed by questions from the judges.',
      'The judges’ decision is final.',
    ],
  },
];

const EVENTS = [
  {
    title: 'Registration',
    details: [
      'Team leader registers the team on the website.',
      'Confirmation emails are sent to all members; the leader receives Team Dashboard login details.',
    ],
    url: null,
  },
  {
    title: 'Problem Statement Selection',
    details: [
      'Browse the Problem Statements page (Set 1 and Set 2).',
      'Choose a problem statement, or bring your own unique idea.',
    ],
    url: null,
  },
  {
    title: 'Hackathon Day – 16 Hours of Building',
    details: [
      'Check-in at the venue with your college ID.',
      'Opening ceremony, then 16 hours of building with mentors on hand.',
    ],
    url: null,
  },
  {
    title: 'Mentoring & Mid-Evaluation',
    details: [
      'Mentors review progress and give feedback mid-way through the event.',
      'Use the feedback to refine your solution.',
    ],
    url: null,
  },
  {
    title: 'Final Presentations',
    details: [
      'Each team demos its project to the judge panel.',
      'Keep your demo focused: problem, solution, live demo, impact.',
    ],
    url: null,
  },
  {
    title: 'Results & Prize Distribution',
    details: ['Winners are announced and prizes are distributed at the closing ceremony.'],
    url: null,
  },
];

const WEBSITE_INFO = {
  title: 'CODEBUG Hackathon',
  short_details:
    'Inter-College 16 hour Hackathon showcasing innovative solutions and tech talents from across the country',
  date_time: null, // set the real start date/time in the admin panel
};

const ABOUT_US = [
  {
    title: 'About CodeBug',
    details:
      'CodeBug is an inter-college hackathon where student teams spend 16 hours turning ideas into working solutions for real-world problems — from smart automation and green innovation to women safety and technology for Bharat.',
    url: null,
  },
  {
    title: 'Organised by Sahyog College',
    details:
      'CodeBug is organised by the IT department of Sahyog College, Thane, bringing together students, mentors and industry judges to celebrate innovation and teamwork.',
    url: 'https://www.instagram.com/sahyog_college_it',
  },
  {
    title: 'What to Expect',
    details:
      'Mentorship from experienced developers, a chance to present to an expert judge panel, networking with peers from other colleges, and prizes for the best solutions.',
    url: null,
  },
];

async function seedIfEmpty(db, name, docs) {
  const collection = db.collection(name);
  const count = await collection.countDocuments();
  if (count > 0) {
    console.log(`  skipped  ${name.padEnd(20)} (already has ${count} document(s))`);
    return;
  }
  const stamped = docs.map((doc) => ({ ...doc, created_at: now(), updated_at: now() }));
  await collection.insertMany(stamped);
  console.log(`  added    ${name.padEnd(20)} ${stamped.length} document(s)`);
}

(async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('MONGODB_URI is not set in bakend/.env');
    process.exit(1);
  }
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
  try {
    await client.connect();
    const db = client.db(process.env.DB_NAME || 'codebug');
    console.log(`Seeding starter content into "${db.databaseName}"\n`);

    await seedIfEmpty(db, 'guidelines', GUIDELINES);
    await seedIfEmpty(db, 'events', EVENTS);
    await seedIfEmpty(db, 'aboutUs', ABOUT_US);
    await seedIfEmpty(db, 'website_info', [WEBSITE_INFO]);
    await seedIfEmpty(db, 'problemStatements1', [problemStatementsSet1]);
    // Set 2 is intentionally left empty until real problem statements are available.

    console.log('\nDone. Edit the draft texts in the admin panel before going live.');
  } catch (error) {
    console.error(`FAIL ${error.message}`);
    process.exitCode = 1;
  } finally {
    await client.close().catch(() => {});
  }
})();
