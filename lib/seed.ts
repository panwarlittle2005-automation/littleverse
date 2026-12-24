import { blank, type Profile, type Entry, type Hall, type Room } from './model'
export const profile: Profile = {
  name: 'Little Panwar',
  location: 'London, UK',
  site: 'LittleVerse',
  headline: 'Business Management undergraduate',
  tagline: 'Business · Cybersecurity · AI Governance',
  summary:
    'I study Business Management at Middlesex University London. I’m interested in how organisations decide which technology risks to take, who owns those decisions and how to tell whether controls work.',
  availability:
    'I’m interested in graduate roles in cybersecurity governance, risk and compliance (GRC), technology risk and IT audit. In the longer term, I want to specialise in AI governance.',
  welcome:
    'Welcome to LittleVerse. Explore the intersection of business, technology, risk and intelligence.',
  photo: '',
  cv: '',
  email: '',
  linkedin: '',
  github: '',
  analytics: true,
}
export const rooms: Hall[] = (
  [
    [
      'projects',
      'Project Laboratory',
      'Explore the Workspace CRM concept and try a customer enquiry from start to finish.',
      '#88dbff',
    ],
    [
      'innovation',
      'AI & Automation Lab',
      'Follow an enquiry through an assisted workflow and decide where a human should step in.',
      '#a5a0ff',
    ],
    [
      'skills',
      'Skills Universe',
      'Explore the connections between my studies, work and developing skills.',
      '#6ce4ed',
    ],
    [
      'contact',
      'Executive Lounge',
      'Get in touch about graduate roles, placements or a conversation over coffee.',
      '#f2c397',
    ],
    [
      'journey',
      'Career Gallery',
      'My path through business management, student representation and commercial research.',
      '#a3bfff',
    ],
    [
      'certifications',
      'Credential Vault',
      'My learning roadmap. Dates are targets for planned qualifications.',
      '#ada6ff',
    ],
    [
      'grc',
      'GRC Intelligence Centre',
      'How I’m learning to connect security decisions with business risk.',
      '#78e9cc',
    ],
    ['about', 'Identity Gallery', 'The person behind LittleVerse.', '#9bccff'],
  ] as [Room, string, string, string][]
).map(([slug, name, intro, accent]) => ({ slug, name, intro, accent, visible: true }))
const entries: Entry[] = []
function add(room: Room, kind: string, title: string, summary: string, extra: Partial<Entry> = {}) {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  entries.push({
    ...blank,
    room,
    kind,
    title,
    slug,
    id: room + '-' + slug,
    summary,
    published: true,
    position: entries.length * 10,
    ...extra,
  })
}
add(
  'projects',
  'Project',
  'Workspace CRM',
  'A customer relationship workspace for small teams. Who owns the next step when an enquiry changes hands?',
  {
    status: 'Concept',
    tags: 'Business analysis, Intelligent automation, AI governance',
    demo: 'crm',
    body: `## The problem
A customer sends an enquiry. A colleague replies, another promises to call, and neither knows who is responsible for following up. I’m interested in the moment a conversation becomes a commitment.

## A proposed workflow
Give each enquiry a single owner, a next action and a due date. Keep a short activity history so the next colleague can see what the customer has already been promised. If the record looks like a duplicate, ask a person to review it before merging.

## How I would test it
Map the handoff with a small team. Walk through fictional enquiries, including a duplicate and a missed callback. Check whether a new colleague can identify the next action without reading a whole message thread.

## What I would measure
I would track time to first response, the share of open enquiries with no owner and missed follow-ups. The example below uses fictional records. No customer data or measured results are involved.`,
  }
)
add(
  'about',
  'Profile',
  'Why I study risk',
  'As a Student Trustee, I’ve seen how accountability depends on asking good questions. I want to bring that habit to technology decisions.',
  {
    body: 'My background is in business management. I enjoy looking at how people, processes and systems fit together. My interests include entrepreneurship, responsible AI and designing better ways for teams to work.',
  }
)
add(
  'about',
  'Education',
  'BA (Hons) Business Management',
  'Business strategy, finance, statistics, research methods and project management form the foundation of my degree.',
  {
    organisation: 'Middlesex University London',
    status: 'In progress',
    date: '2024 – summer 2027 (expected)',
  }
)
add(
  'about',
  'Profile',
  'Career direction',
  'My goal is to help organisations identify technology risks, put sensible controls in place and use AI responsibly.',
  {
    status: 'Aspiration',
    body: 'I’m exploring graduate roles in cyber risk consulting, technology assurance, GRC and IT audit. I want to develop the judgement to explain a technical risk clearly to senior decision-makers.',
  }
)
add(
  'journey',
  'Education',
  'Starting at Middlesex',
  'I began my business degree in London, bringing together strategy, finance and organisational management.',
  { date: '2024', organisation: 'Middlesex University London' }
)
add(
  'journey',
  'Leadership',
  'Student Voice Leader',
  'I gathered student feedback, raised academic concerns at meetings and worked with staff on improvements.',
  {
    organisation: 'Middlesex University',
    date: 'Two academic years',
    tags: 'Representation, Communication',
  }
)
add(
  'journey',
  'Leadership',
  'Student Trustee',
  'Representing students has given me experience of organisational oversight, accountability and strategic decision-making.',
  { organisation: 'Middlesex University Students’ Union', tags: 'Governance, Leadership' }
)
add(
  'journey',
  'Experience',
  'Finance Analyst',
  'I explored commission structures, revenue models and international payment options for a short-term rental startup.',
  {
    organisation: 'BabuSpace',
    date: 'Approximately three months',
    body: 'I looked at the UK and African markets and how different payment services might support the business. The work connected pricing and business planning with operational constraints.',
  }
)
add(
  'journey',
  'Research',
  'Business research placement',
  'I researched publishing economics and product profitability for the TORQUE series, along with customer behaviour and appointment booking for a digital salon concept.',
  {
    organisation: 'HORIZIN Apps Publishers & HORIZIN Technologies',
    tags: 'Market analysis, Business reporting',
  }
)
add(
  'journey',
  'Experience',
  'Retail experience',
  'Working with customers taught me to prioritise under pressure, communicate clearly and keep daily operations moving with a team.'
)
add(
  'journey',
  'Milestone',
  'Graduation & first graduate role',
  'I expect to finish my degree in summer 2027. My goal is to move into GRC, technology risk or IT audit.',
  { date: '2027', status: 'Planned' }
)
;[
  ['Certified in Cybersecurity (CC)', 'ISC2', 'January 2027', 'Security principles and risk management'],
  ['ISO 27001 Foundation', '', 'February 2027', 'Information security management systems'],
  ['SC-900', 'Microsoft', 'March 2027 · optional', 'Security, compliance and identity fundamentals'],
  ['Security+', 'CompTIA', 'April – May 2027 · tentative', 'Security fundamentals and operations'],
  ['Business Analysis Foundation', 'BCS', 'Future option', 'Requirements and business processes'],
  ['ISO 42001 qualification', '', 'Future option', 'AI management systems'],
  ['CISA', 'ISACA', 'After relevant experience', 'Information systems auditing'],
  ['CRISC', 'ISACA', 'After relevant experience', 'Risk and information systems controls'],
  ['CISM', 'ISACA', 'After relevant experience', 'Information security management'],
  ['AIGP', 'IAPP', 'Future option', 'AI governance'],
].forEach(([title, organisation, date, tags]) =>
  add('certifications', 'Certification', title, tags + '.', {
    organisation,
    date,
    tags,
    status: 'Planned',
  })
)
;[
  [
    'Business analysis',
    'Applied',
    'I use stakeholder mapping and process analysis to turn a business problem into requirements. See the handoff in Workspace CRM.',
  ],
  [
    'Governance & risk',
    'Developing',
    'Student trusteeship introduced me to oversight. I’m learning how risk registers and control reviews support that work.',
  ],
  [
    'Artificial intelligence',
    'Exploring',
    'I’m interested in evaluating language model output and building human review into decisions.',
  ],
  [
    'Data analytics',
    'Developing',
    'My work with revenue models informs my study of Excel, Power BI and SQL fundamentals.',
  ],
  [
    'Automation',
    'Exploring',
    'I’m exploring webhooks, REST APIs and low-code tools such as n8n to connect business processes.',
  ],
  [
    'Communication',
    'Applied',
    'As a Student Voice Leader I gathered feedback and presented concerns to university stakeholders.',
  ],
  [
    'Leadership',
    'Applied',
    'Representing students as a trustee has given me practice weighing competing priorities.',
  ],
  [
    'Research',
    'Applied',
    'My placement research covered customer behaviour, business models and profitability.',
  ],
  [
    'Professional tools',
    'Developing',
    'Excel, Google Sheets and PowerPoint support my research and reporting. I’m exploring Power BI and low-code workflows.',
  ],
].forEach(([title, status, s]) => add('skills', 'Skill', title, s, { status }))
;[
  [
    'Risk assessment',
    'What happens if a team misses a time-sensitive enquiry? Estimate likelihood and impact, name an owner, then decide how to treat the risk.',
    'ISO 31000, Risk register',
  ],
  [
    'Governance',
    'Who decides when a risk is acceptable? Assign an accountable owner and define which decisions need escalation.',
    'NIST CSF 2.0, Govern',
  ],
  [
    'Compliance',
    'Translate each obligation into a control, an owner and the evidence needed to check it.',
    'UK GDPR, Compliance',
  ],
  [
    'Information security',
    'ISO 27001 sets requirements for an information security management system. Define its scope, assess risks and review whether controls remain effective.',
    'ISO 27001',
  ],
  [
    'Technology risk',
    'NIST CSF 2.0 groups cybersecurity outcomes under Govern, Identify, Protect, Detect, Respond and Recover. Map a service to those outcomes to identify gaps.',
    'NIST CSF 2.0',
  ],
  [
    'IT audit',
    'For a user access review, compare approved permissions with current accounts. Check evidence of sign-off and follow up on exceptions.',
    'IT general controls, Internal controls',
  ],
  [
    'Third-party risk',
    'Before a supplier handles customer information, check data access, incident reporting and exit arrangements.',
    'Vendor due diligence',
  ],
  [
    'Operational resilience',
    'Map the people and systems a service relies on. Test a fallback if the primary system becomes unavailable.',
    'Business continuity',
  ],
  [
    'Data privacy',
    'A contact form should collect only what is necessary, state its purpose and define how long records are kept.',
    'UK GDPR',
  ],
  [
    'Cloud governance',
    'Document which controls the provider manages and which remain with the customer. Check permissions and backups against this agreement.',
    'Shared responsibility',
  ],
  [
    'AI governance',
    'Use the NIST AI RMF functions Govern, Map, Measure and Manage to assess a use case. A misclassified enquiry is one reason to keep human review.',
    'NIST AI RMF, ISO 42001',
  ],
].forEach(([title, s, tags], i) =>
  add('grc', 'Topic', title, s, { tags, status: 'Learning', demo: i === 0 ? 'risk' : '' })
)
add(
  'innovation',
  'Experiment',
  'Assisted enquiry triage',
  'Try a proposed workflow for Workspace CRM. A suggested category can save reading time, but a colleague must check it before committing to a response.',
  { demo: 'crm', status: 'Simulation', tags: 'AI governance, Workflow automation' }
)
add(
  'innovation',
  'Topic',
  'Where automation should stop',
  'A document processor could extract a date from an attachment. A reviewer should check the source before that date becomes a customer commitment.',
  {
    status: 'Exploring',
    body: 'An agent could read an enquiry, propose a task and send a draft to a review queue through an API. I would log corrections, restrict access to the original record and monitor missed follow-ups in a dashboard.',
  }
)
export default entries
