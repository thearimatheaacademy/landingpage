// The Arimathea Blueprint: the printed workbook, as an interactive part of the student portal.
// Answers save automatically to `workbook_entries` (one row per page; private to the student, migration 0013).
// Uses the portal's helpers ($, $$, esc, icon, toast, sb, me, sessions, shortDate), so it loads before the main script.

const WB_AREAS = ['Spiritual growth', 'Clarity of purpose', 'Financial management', 'Business & entrepreneurship', 'Leadership', 'Ministry & calling',
  'Personal discipline', 'Communication', 'Relationships & networking', 'Digital & AI skills', 'Confidence & execution', 'Time management'];
const WB_LETTER_OPENS = '2027-04-09';

// ── Field builders ──
const area = (id, label, hint, rows = 4) => ({ t: 'area', id, label, hint, rows });
const text = (id, label, hint) => ({ t: 'text', id, label, hint });
const list = (id, label, n) => ({ t: 'list', id, label, n });
const grid = (id, label, cols, rows, hint) => ({ t: 'grid', id, label, cols, rows, hint }); // rows: array of labels, or a number (rows can be added)
const pair = (...fields) => ({ t: 'pair', fields });

function generalWeekPages(w) {
  return [
    { key: `w${w}.prepare`, week: w, step: 'Page 1 of 3 · Prepare & learn', title: 'Prepare & learn', fields: [
      text('topic', 'Topic'),
      pair(area('know', 'What I already know about this topic', '', 3), area('hope', 'What I hope to learn', '', 3)),
      area('questions', 'Questions I want answered', '', 3),
      area('teachings', 'Key teachings, principles and insights', 'Write during the session.', 8),
      pair(area('scriptures', 'Scriptures, quotes and resources'), area('ideas', 'Ideas that came to me during the session')),
    ] },
    { key: `w${w}.reflect`, week: w, step: 'Page 2 of 3 · Reflect', title: 'From knowledge to understanding.', fields: [
      list('takeaways', 'My three biggest takeaways', 3),
      pair(area('challenged', 'What challenged my current way of thinking?'), area('discovered', 'What did I discover about myself?')),
      area('applies', 'How this applies to my life, business or ministry'),
      { t: 'trio', ids: ['start', 'stop', 'continue'], labels: ['Start doing', 'Stop doing', 'Continue doing'] },
      area('still', 'Questions I still have', '', 3),
    ] },
    { key: `w${w}.act`, week: w, step: 'Page 3 of 3 · Act', title: 'My SMART action plan.', fields: [
      { t: 'heading', label: 'Weekly check-in', hint: 'Complete this before the session.' },
      pair(area('committed', 'What did I commit to last week?', '', 2), area('completed', 'What have I completed?', '', 2)),
      pair(area('outstanding', 'What is still outstanding, and why?', '', 2), area('support', 'What support do I need?', '', 2)),
      { t: 'heading', label: 'The most important action I will take after this session' },
      { t: 'smart', id: 'smart' },
      pair(area('obstacles', 'Potential obstacles, and how I’ll overcome them', '', 3), text('partner', 'My accountability partner')),
      area('evidence', 'Evidence of completion', 'Come back and fill this in once it’s done.', 2),
      { t: 'check', id: 'commit', label: 'I will not leave this session with knowledge alone. I will take action.' },
    ] },
  ];
}

// Once a week's teaching is known, its own pages replace the general three. Keys stay w<week>.<page>.
function week1Pages() {
  const step = (n, label) => `Page ${n} of 4 · ${label}`;
  const day = (n, date, label, hint) => ({ t: 'heading', label: `Day ${n} · ${date} · ${label}`, hint });
  return [
    { key: 'w1.reflect', week: 1, step: step(1, 'Reflect'), title: 'From purpose to positioning.',
      intro: 'Work through the first three pages over the weekend, at your own pace. Your answers are private to you.', fields: [
        area('challenged', 'What statement or idea from Dr Gospel’s session challenged my thinking the most, and why?'),
        area('success', 'How has the session changed my understanding of success and prosperity?'),
        { t: 'choice', id: 'building', label: 'Right now, what am I mainly building towards?',
          options: [['survival', 'Survival'], ['success', 'Personal success'], ['impact', 'Impact'], ['influence', 'Influence']] },
        area('building_why', 'Why do I say that?', '', 3),
      ] },
    { key: 'w1.position', week: 1, step: step(2, 'Position'), title: 'Understanding my position.', fields: [
      area('opportunities', 'What opportunities in my career, business, ministry or community have I not yet explored?'),
      area('problem', 'What problem in my sphere of influence would I like to help solve?'),
      area('influence', 'What would becoming a person of greater influence in that space look like?'),
    ] },
    { key: 'w1.act', week: 1, step: step(3, 'Act'), title: 'Application and commitment.', fields: [
      area('different', 'What is one thing I need to start doing differently?', '', 3),
      area('need', 'What knowledge, relationship or resource would help me move forward?', '', 3),
      area('action', 'What practical step will I take before Friday 18 December?', 'This goes into your execution tracker.', 3),
      { t: 'heading', label: 'My bootcamp commitment', hint: 'One sentence to come back to throughout the 15 weeks.' },
      area('commitment', 'My commitment', '', 2),
      { t: 'check', id: 'commit', label: 'I will not leave this session with knowledge alone. I will take action.' },
    ] },
    { key: 'w1.challenge', week: 1, step: step(4, 'Challenge'), title: 'The Kingdom Positioning Challenge.',
      intro: 'Monday 14 to Thursday 17 December. Keep praying throughout all four days, not just on Monday. On Friday, be ready to share one thing you discovered or did.', fields: [
        day(1, 'Monday 14 December', 'Pray and identify your sphere', 'Spend intentional time praying about God’s purpose for your life. Then choose one industry, sector, community or sphere where you want to make a meaningful contribution.'),
        area('d1', 'My sphere, and why it matters to me', '', 3),
        { t: 'check', id: 'd1done', label: 'Day 1 done' },
        day(2, 'Tuesday 15 December', 'Research and discover', 'Research your chosen sphere. The Industry Intelligence Template (Resources › Kingdom Builder’s Toolkit) shows you what to look for. Where you can, find established Christian leaders in that space to learn from.'),
        list('d2opps', 'Three problems or opportunities in my sphere', 3),
        list('d2people', 'Three people or organisations doing significant work there', 3),
        { t: 'check', id: 'd2done', label: 'Day 2 done' },
        day(3, 'Wednesday 16 December', 'Connect and build capacity', 'Identify the knowledge, skills, relationships and resources you need to develop. Find one relevant community, network, mentor, funding opportunity or support programme, and take one practical step towards it. The Strategic Relationship Map can help.'),
        text('d3gap', 'One capacity gap I’ve identified'),
        area('d3step', 'The connection or resource I found, and the step I took', '', 3),
        { t: 'check', id: 'd3done', label: 'Day 3 done' },
        day(4, 'Thursday 17 December', 'Position yourself and take action', 'Look back over the last three days. Write three measurable actions for the next 30 days, then complete the first small step today. The Strategic Positioning Canvas helps you see the bigger picture.'),
        list('d4actions', 'My 30-day plan: three measurable actions', 3),
        { t: 'check', id: 'd4first', label: 'I’ve completed the first small step.' },
        { t: 'check', id: 'd4done', label: 'Day 4 done' },
        area('share', 'What I’ll share on Friday (optional)', 'One discovery or step, in a sentence or two.', 2),
      ] },
  ];
}
// Week 2 (Mr Henry Obot): reflect, then the holiday challenge "From Idea to Opportunity", one page per stage.
// Keep in step with learning/week02/content.py. The Decide page is w2.act, so its first step reaches the execution tracker.
function week2Pages() {
  const step = (n, label) => `Page ${n} of 5 · ${label}`;
  const stage = (n, dates, label, hint) => ({ t: 'heading', label: `Stage ${n} · ${dates} · ${label}`, hint });
  return [
    { key: 'w2.reflect', week: 2, step: step(1, 'Reflect'), title: 'Before you begin.',
      intro: 'Settle what you heard, then choose the one idea or problem you’ll work on over the holiday. Not starting a business? Every step works just as well for a workplace improvement, a ministry project, a community initiative or a career move.', fields: [
        area('challenged', 'What statement or idea from Mr Henry Obot’s session challenged my thinking the most, and why?'),
        area('money', 'In the sphere I chose in Week 1, where might money already be flowing that I hadn’t noticed?'),
        area('attached', 'Am I more attached to an idea I love, or to a problem I have seen people struggle with? Why?', '', 3),
        text('idea', 'The one idea, business or problem I’ll work on over the holiday'),
      ] },
    { key: 'w2.discover', week: 2, step: step(2, 'Discover'), title: 'Discover the opportunity.',
      intro: 'Holiday challenge, 19 December to 7 January, at your own pace. Fill these pages in as you go, from what you actually find. Nothing is required over Christmas, 24 to 28 December.', fields: [
        stage(1, '19–23 December', 'Discover', 'The Opportunity Radar (Resources › Kingdom Builder’s Toolkit) shows seven places to look.'),
        area('problem', 'What problem have I identified, and who experiences it?', 'Be specific: exactly who, and in what situation.', 3),
        area('now', 'How are they dealing with it at the moment?', '', 3),
        list('existing', 'Two existing solutions or competitors', 2),
        area('evidence', 'What evidence tells me this is a genuine problem?', '', 3),
        { t: 'check', id: 'done', label: 'Stage 1 done' },
      ] },
    { key: 'w2.investigate', week: 2, step: step(3, 'Investigate'), title: 'Investigate: talk to real people.',
      intro: 'Speak to at least three potential customers and one person who works in the industry. Listen more than you talk, and ask about what they actually do and pay for. Ask before you take notes, and keep what they tell you private.', fields: [
        stage(2, '29 December – 3 January', 'Investigate', 'The Customer Discovery Interview Guide has the questions to ask.'),
        grid('talks', 'My conversations', ['Who (first name or role)', 'The problem in their words', 'How they solve it now, and what they pay', 'Their reaction to my idea'], ['Customer 1', 'Customer 2', 'Customer 3', 'Industry insider']),
        area('customer', 'Who would actually pay for a solution, and who makes that decision?', '', 3),
        area('matters', 'What matters most to them: cost, convenience, quality, speed, access or trust?', '', 3),
        { t: 'check', id: 'done', label: 'Stage 2 done' },
      ] },
    { key: 'w2.test', week: 2, step: step(4, 'Design & test'), title: 'Design and test.',
      fields: [
        stage(3, '4–6 January', 'Design and test', 'Describe the simplest version you could test, show it to people, and listen honestly.'),
        area('solution', 'What is the simplest version of my solution that I could test?'),
        area('different', 'What already exists, and what would make mine different or better?', '', 3),
        area('feedback', 'What feedback did people give me?'),
        { t: 'heading', label: 'Finding my “who”', hint: 'Look for minds, not just hands. The Strategic Relationship Map from Week 1 helps.' },
        pair(area('have', 'Expertise I already have', '', 3), area('missing', 'Expertise that is missing', '', 3)),
        area('who', 'Who could help me deliver it, and what permissions or qualifications are needed?', '', 3),
        { t: 'check', id: 'done', label: 'Stage 3 done' },
      ] },
    { key: 'w2.act', week: 2, step: step(5, 'Decide'), title: 'Review and decide.',
      fields: [
        stage(4, '7 January', 'Decide', 'Score each test from 0 (untested) to 3 (strong evidence). A low score just shows what to investigate next.'),
        grid('score', 'Viability scorecard', ['My evidence', 'Score (0–3)'], ['A genuine problem', 'Reachable customers', 'Willingness to pay', 'A solution that works', 'Sustainable']),
        area('assumptions', 'Which of my assumptions were confirmed, and which were challenged?', '', 3),
        { t: 'choice', id: 'decision', label: 'My decision',
          options: [['proceed', 'Proceed'], ['refine', 'Refine the idea'], ['explore', 'Explore a different opportunity']] },
        area('why', 'Why?', '', 2),
        area('action', 'My first practical step in January', 'This goes into your execution tracker.', 2),
        area('share', 'What I’ll share on Friday 8 January (optional)', 'One discovery, in a sentence or two.', 2),
        { t: 'check', id: 'commit', label: 'I will not leave this session with knowledge alone. I will take action.' },
      ] },
  ];
}
const WEEK_PAGES = { 1: week1Pages, 2: week2Pages };
const WEEK_SUMMARY = { 1: 'Reflect, position, act · 4-day challenge', 2: 'Reflect · holiday challenge: discover, investigate, test, decide' };
function weekPages(w) { return WEEK_PAGES[w] ? WEEK_PAGES[w]() : generalWeekPages(w); }
const wbFirstKey = (w) => weekPages(w)[0].key;
const wbWeekSummary = (w) => WEEK_SUMMARY[w] || 'Prepare, reflect, act';

const WB = [
  { id: 'start', num: '', title: 'Getting started', when: 'Covenant before Week 1 · letter in Week 1', pages: [
    { key: 'front.covenant', essential: true, title: 'My personal covenant of commitment.', eyebrow: 'Before we begin',
      quote: 'I understand that transformation requires more than access to knowledge. It requires discipline, intentionality, obedience and action.\n\nI commit to showing up, participating actively, asking questions, completing my assignments and applying the principles I learn.\n\nI will take responsibility for my growth, steward the opportunities presented to me and remain accountable to the vision I have set.\n\nI will not allow fear, procrastination or perfectionism to prevent me from taking the necessary steps towards my purpose.\n\nWith God’s help, I commit to becoming a better steward of my gifts, resources, influence and assignment.\n\nI am not just here to learn. I am here to grow, build, execute and make an impact.',
      fields: [
        { t: 'check', id: 'agree', label: 'I make this commitment.' },
        pair(text('name', 'Name'), text('signature', 'Signature', 'Type your full name.')),
        pair({ t: 'date', id: 'date', label: 'Date' }, text('partner', 'Accountability partner')),
      ] },
    { key: 'front.letter', title: 'A letter to my future self.', eyebrow: 'Week 1 · Open again on 9 April',
      intro: 'Write to the person you’ll be at the end of the bootcamp. Describe where you are today, your dreams, what you’re believing God for, who you want to become and the commitments you’re making. Reread it after Week 15, and again in six months.',
      fields: [area('letter', 'Dear future me,', '', 14), { t: 'check', id: 'sealed', label: 'Seal my letter until 9 April 2027 (I can still open it if I need to).' }] },
  ] },
  { id: 's1', num: 'One', title: 'Before I begin', when: 'Weeks 1–3, at your own pace', intro: 'Be honest: a clear starting point is what lets you see, and celebrate, how far you’ve come. Only “Why I’m here” and “Where I stand” are needed before Week 1; take the rest over the first three weeks.', pages: [
    { key: 's1.today', title: 'Who am I today?', eyebrow: 'My starting point', fields: [
      pair(area('who', 'Who am I today?'), area('season', 'What season of life am I in?')),
      pair(area('strengths', 'My strengths, gifts and abilities'), area('challenges', 'My greatest challenges')),
      pair(area('postponing', 'What I have been postponing'), area('resources', 'Resources, skills and relationships I already have')),
    ] },
    { key: 's1.holding', title: 'What’s holding me back, and what isn’t.', eyebrow: 'My starting point', fields: [
      pair(area('beliefs', 'Limiting beliefs that have held me back'), area('opportunities', 'Opportunities I’m currently overlooking')),
      pair(area('develop', 'Habits I need to develop'), area('letgo', 'Habits I need to let go of')),
    ] },
    { key: 's1.why', essential: true, title: 'Why I’m here.', eyebrow: 'My expectations', fields: [
      area('why', 'Why did I register for this bootcamp?', '', 3),
      pair({ ...list('expectations', 'My major expectations', 5), hint: 'Up to five; one or two is fine.' }, { ...list('questions', 'Questions I want answered', 5), hint: 'As many as you have.' }),
      area('problems', 'Problems I’m hoping to solve', '', 3),
    ] },
    { key: 's1.success', title: 'What success looks like.', eyebrow: 'My expectations', fields: [
      area('worthwhile', 'What would make this bootcamp a worthwhile investment?'),
      area('results', 'Tangible results I want by 9 April 2027'),
      area('sacrifice', 'What I’m willing to sacrifice or change to get these results'),
    ] },
    { key: 's1.assessment', essential: true, title: 'Where I stand.', eyebrow: 'My personal growth assessment',
      intro: 'Choose a score for each area: 1 = needs significant improvement, 10 = excellent. You’ll score yourself again at the mid-point and at the end. Focus on the lowest scores; not every area needs the same attention.',
      fields: [{ t: 'scale', id: 'scores' }, { t: 'summary', id: 'scores' }, area('focus', 'The three areas that need most attention', 'Your three lowest scores are shown above.', 3)] },
  ] },
  { id: 's2', num: 'Two', title: 'My vision & future', when: 'Weeks 1–3, at your own pace', intro: 'What does the next year look like if you take this seriously, and what has God placed in your hands to make it happen? Take these pages over the first three weeks; there’s no need to finish them before Week 1.', pages: [
    { key: 's2.fromto', title: 'From here to there.', eyebrow: 'Where I am vs where I want to be', intro: 'Make each future box measurable: numbers, dates and finished things.',
      fields: [grid('plan', '', ['Where I am now', 'In 3 months', 'In 6 months', 'In 1 year'], ['Spiritual life', 'Finance', 'Business', 'Leadership', 'Ministry', 'Career', 'Personal development', 'Relationships', 'Community impact'])] },
    { key: 's2.year', title: 'The year ahead.', eyebrow: 'My vision for the next 12 months', fields: [
      pair(area('become', 'The person I want to become'), area('life', 'The life I want to build')),
      pair(area('impact', 'The impact I want to make'), area('financial', 'The financial position I want to achieve')),
      pair(area('serve', 'The people I want to serve'), area('legacy', 'The legacy I want to create')),
      area('success', 'What a successful year would look like for me'),
    ] },
    { key: 's2.purpose', title: 'What God has placed in me.', eyebrow: 'My purpose & assignment', fields: [
      pair(area('heart', 'What has God placed on my heart?'), area('gifts', 'What gifts have I been entrusted with?')),
      pair(area('problem', 'What problem am I passionate about solving?'), area('serve', 'Who am I called to serve?')),
      pair(area('experiences', 'What experiences have prepared me for my assignment?'), area('meet', 'Where do my gifts, experiences and opportunities meet?')),
      area('benefit', 'How can I turn my experiences into something that benefits others?'),
    ] },
    { key: 's2.declaration', title: 'My 2027 vision board.', eyebrow: 'My declaration', intro: 'Scriptures, words and declarations that represent your vision. Make it plain, so you can run with it. (Keep your picture vision board in the printed workbook or on your wall.)',
      fields: [area('board', 'Words, scriptures and pictures that represent my vision', '', 6), area('declaration', 'My declaration for 2027', '', 6)] },
  ] },
  { id: 's3', num: 'Three', title: 'What I want to build', when: 'Weeks 1–3', intro: 'Turn your vision into something tangible: a business, a ministry, a CIC or an initiative, backed by a plan for your finances, spiritual life, leadership and skills.', pages: [
    { key: 's3.blueprint', title: 'My blueprint.', eyebrow: 'My business, ministry or initiative', fields: [
      ['what', 'What do I want to build?'], ['why', 'Why do I want to build it?'], ['problem', 'What problem will it solve?'], ['who', 'Who will benefit from it?'],
      ['different', 'What makes it different?'], ['resources', 'What resources do I need?'], ['skills', 'What skills do I need to acquire?'],
      ['income', 'How will it generate income or sustain itself?'], ['collab', 'Who do I need to collaborate with?'], ['stopping', 'What is stopping me from starting?'],
      ['smallest', 'What is the smallest step I can take today?'], ['measure', 'How will I measure its success and impact?'],
    ].map(([id, l]) => area(id, l, '', 2)) },
    { key: 's3.money', title: 'Where my money stands.', eyebrow: 'My financial blueprint', fields: [
      area('position', 'My current financial position', 'Income, savings, debt, giving, how I feel about money.'),
      grid('streams', 'Income streams I have now', ['Source', 'Roughly per month', 'Can it grow? How?'], 3),
      grid('newstreams', 'New income streams I want to build', ['Idea', 'Target start', 'First step'], 3),
      area('answer', 'What can I build that creates value, generates income and reduces my dependence on a single source of income?'),
    ] },
    { key: 's3.goals', title: 'Goals, debt & funding.', eyebrow: 'My financial blueprint', fields: [
      pair(area('goals', 'My financial goals', '', 3), area('savings', 'Savings goals', '', 3)),
      pair(area('debt', 'Debt management plan', '', 3), area('funding', 'Business funding I need, and for what', '', 3)),
      grid('grants', 'Grants & funding opportunities to explore', ['Opportunity / funder', 'Amount', 'Deadline', 'Next step'], 3),
      pair(area('habits', 'Financial habits to start / stop', '', 3), area('giving', 'How I’ll practise stewardship and giving', '', 3)),
    ] },
    { key: 's3.spirit', title: 'Rooted first.', eyebrow: 'My spiritual growth plan', intro: 'Everything you build should rest on a strong foundation.', fields: [
      { t: 'checks', id: 'disciplines', label: 'Disciplines I’ll keep', hint: 'Tick, then plan when and how often.', items: ['Daily prayer', 'Bible reading plan', 'Fasting rhythm', 'Worship / quiet time', 'Journaling', 'Church and fellowship', 'Serving others', 'Giving'] },
      area('relationship', 'My personal relationship with God: where it is, where I want it to be'),
      area('prayer', 'My prayer life and study of the Word'),
    ] },
    { key: 's3.calling', title: 'Calling & obedience.', eyebrow: 'My spiritual growth plan', fields: [
      pair(area('purpose', 'Understanding my purpose and calling'), area('obedience', 'Stewardship, service and obedience')),
      area('scriptures', 'Scriptures for this season'),
      area('commitment', 'My personal spiritual commitment'),
    ] },
    { key: 's3.leader', title: 'The leader I’m becoming.', eyebrow: 'My leadership development plan', fields: [
      pair(area('kind', 'The kind of leader I want to become', '', 3), area('values', 'My values', '', 3)),
      pair(area('strengths', 'My leadership strengths', '', 3), area('weaknesses', 'My leadership weaknesses', '', 3)),
      pair(area('communication', 'Communication and decision-making', '', 3), area('eq', 'Emotional intelligence', '', 3)),
      pair(area('team', 'Team-building and delegation', '', 3), area('develop', 'People I want to develop', '', 3)),
    ] },
    { key: 's3.skills', title: 'What I need to learn.', eyebrow: 'My skills & knowledge gap',
      fields: [grid('skills', '', ['Skill I need', 'Current ability', 'Desired ability', 'How I’ll develop it', 'Deadline'], 4)] },
    { key: 's3.advisers', title: 'The people around me.', eyebrow: 'My personal board of advisers', intro: 'No one builds alone. Name the people you need in your corner, and how you’ll engage them.',
      fields: [grid('board', '', ['Name', 'What they bring', 'How I’ll engage them'], ['Mentor', 'Spiritual leader', 'Accountability partner', 'Business adviser', 'Potential collaborator', 'Someone I learn from', 'Someone I learn from', 'Someone I’ll invest in'])] },
  ] },
  { id: 's4', num: 'Four', title: 'Session workbook', when: 'Every Friday', intro: 'Three pages for every Friday: prepare and learn, reflect, then act. I will not leave a session with knowledge alone. I will take action.',
    pages: [
      ...[1, 2, 3, 4, 5, 6, 7].flatMap(weekPages),
      { key: 's4.midpoint', title: 'Mid-point review.', eyebrow: 'Halfway there', intro: 'Seven sessions in. Score yourself again and compare with your starting assessment.',
        fields: [{ t: 'scale', id: 'scores', compare: true }, pair(area('win', 'My biggest win so far'), area('change', 'What I’ll change for the second half'))] },
      ...[8, 9, 10, 11, 12, 13, 14, 15].flatMap(weekPages),
    ] },
  { id: 's5', num: 'Five', title: 'Accountability & progress', when: 'Weekly / monthly', intro: 'Track what you’ve done, celebrate what God is doing, capture ideas for later, and review your progress every month.', pages: [
    { key: 's5.tracker', title: 'Action by action.', eyebrow: 'My 15-week execution tracker', intro: 'Your SMART action from each week appears here automatically.', fields: [{ t: 'tracker', id: 'weeks' }] },
    { key: 's5.habits', title: 'Weekly habit tracker.', eyebrow: 'Tracker', intro: 'Choose up to eight habits and tick each week you keep them.', fields: [{ t: 'habits', id: 'habits' }] },
    { key: 's5.wins', title: 'What God is doing.', eyebrow: 'My wins & testimonies', intro: 'Breakthroughs, new opportunities, answered prayers, milestones, new relationships, achievements: write them down as they happen.',
      fields: [grid('wins', '', ['Date', 'Win / testimony'], 4)] },
    { key: 's5.ideas', title: 'Not now, but not never.', eyebrow: 'My ideas & opportunities bank', intro: 'Business ideas, ministry initiatives, funding opportunities, partnerships, contacts and resources to revisit.',
      fields: [grid('ideas', '', ['Type', 'Idea / opportunity', 'Next step', 'Revisit by'], 4)] },
    { key: 's5.monthly', title: 'Look back, look ahead.', eyebrow: 'My monthly progress review',
      fields: ['December 2026', 'January 2027', 'February 2027', 'March 2027', 'April 2027'].map((m, i) => ({ t: 'group', label: m, fields: [
        pair(area(`m${i}changed`, 'What has changed?', '', 2), area(`m${i}achieved`, 'What have I achieved?', '', 2)),
        pair(area(`m${i}notworking`, 'What isn’t working?', '', 2), area(`m${i}adjust`, 'Do my goals need adjusting?', '', 2)),
        text(`m${i}milestone`, 'My next major milestone'),
      ] })) },
  ] },
  { id: 's6', num: 'Six', title: 'Who have I become?', when: 'After Week 15', intro: 'Fifteen Fridays later. Repeat your assessment, look honestly at what has changed, and write down your testimony.', pages: [
    { key: 's6.assessment', title: 'My growth assessment.', eyebrow: 'Before & after', intro: 'Your starting and mid-point scores are filled in for you. Score yourself again to see how far you’ve come.', fields: [{ t: 'scale', id: 'scores', compare: true, final: true }] },
    { key: 's6.looking', title: 'Looking back.', eyebrow: 'Reflection', fields: [
      pair(area('mindset', 'How has my mindset changed?'), area('built', 'What have I built or started?')),
      pair(area('fears', 'What fears have I overcome?'), area('results', 'What tangible results can I demonstrate?')),
      pair(area('breakthrough', 'What was my biggest breakthrough?'), area('relationships', 'What relationships have I developed?')),
    ] },
    { key: 's6.testimony', title: 'My bootcamp testimony.', eyebrow: 'Reflection', fields: [
      pair(area('proud', 'What am I most proud of?'), area('next', 'What is my next level?')),
      area('testimony', 'My bootcamp testimony', '', 6),
      area('letter', 'Rereading my letter to myself: what would I tell my Week 1 self now?'),
      { t: 'choice', id: 'share', label: 'Can we share your testimony?', options: [['name', 'Yes, with my name'], ['anon', 'Yes, anonymously'], ['no', 'No, it’s just for me']],
        hint: 'Your workbook is private, so if you say yes, please also email your testimony to info@thearimatheaacademy.com.' },
    ] },
  ] },
  { id: 's7', num: 'Seven', title: 'Life after the bootcamp', when: 'April 2027', intro: 'The bootcamp ends; your assignment doesn’t. Plan the next 90 days so the momentum keeps going.', pages: [
    { key: 's7.plan', title: 'The next 90 days.', eyebrow: 'My 90-day execution plan', fields: [
      grid('plan', '', ['First 30 days', 'Next 30 days', 'Final 30 days'], ['Spiritual', 'Financial', 'Business', 'Leadership', 'Ministry', 'Personal']),
      pair(area('accountable', 'Who will keep me accountable', '', 3), area('learning', 'My next learning step', '', 3)),
    ] },
    { key: 's7.network', title: 'People I’ve connected with.', eyebrow: 'Network', intro: 'Fellow participants, facilitators and contacts worth following up.',
      fields: [grid('people', '', ['Name', 'Contact', 'Why / follow-up'], 4)] },
    { key: 's7.notes', title: 'Notes.', eyebrow: 'Notes', fields: [area('notes', 'My notes', '', 16)] },
  ] },
];
const WB_PAGES = WB.flatMap((s) => s.pages.map((p) => ({ ...p, section: s })));

// ── Saved answers ──
let wbData = null; // { pageKey: {...answers} }
const wbDirty = new Set();
let wbTimer = null, wbSaving = false;
const wbExtraRows = {};

async function wbLoad() {
  if (wbData) return;
  const { data, error } = await sb.from('workbook_entries').select('page, data');
  if (error) throw error;
  wbData = Object.fromEntries((data || []).map((r) => [r.page, r.data || {}]));
}
const wbPage = (key) => (wbData[key] ||= {});
const wbGet = (key, path) => path.reduce((o, k) => (o == null ? undefined : o[k]), wbData?.[key]);
function wbSet(key, path, value) {
  let o = wbPage(key);
  path.slice(0, -1).forEach((k) => { if (typeof o[k] !== 'object' || o[k] === null) o[k] = {}; o = o[k]; });
  if (value === '' || value === false || value == null) delete o[path.at(-1)]; else o[path.at(-1)] = value;
  wbDirty.add(key);
  wbStatus('Saving…');
  clearTimeout(wbTimer);
  wbTimer = setTimeout(wbSave, 900);
}
async function wbSave() {
  if (wbSaving || !wbDirty.size) return;
  wbSaving = true;
  const rows = [...wbDirty].map((page) => ({ user_id: me.id, page, data: wbData[page] || {} }));
  wbDirty.clear();
  const { error } = await sb.from('workbook_entries').upsert(rows, { onConflict: 'user_id,page' });
  wbSaving = false;
  if (error) { rows.forEach((r) => wbDirty.add(r.page)); wbStatus('Not saved yet. Retrying…', true); clearTimeout(wbTimer); wbTimer = setTimeout(wbSave, 5000); return; }
  if (wbDirty.size) { wbSave(); return; }
  wbStatus('All changes saved');
}
function wbStatus(msg, bad) { const el = $('#wbStatus'); if (el) { el.textContent = msg; el.classList.toggle('bad', !!bad); } }
window.addEventListener('beforeunload', (e) => { if (wbDirty.size || wbSaving) { wbSave(); e.preventDefault(); e.returnValue = ''; } });

// Does a value contain anything the student has written?
const wbFilled = (v) => (v && typeof v === 'object' ? Object.values(v).some(wbFilled) : v !== undefined && v !== '' && v !== false);
const wbPageDone = (key) => wbFilled(wbData?.[key]);

// ── Rendering ──
const wbName = (path) => esc(path.join('.'));
const wbVal = (key, path) => esc(wbGet(key, path) ?? '');
const wbId = (key, path) => 'wb-' + (key + '-' + path.join('-')).replace(/[^a-z0-9-]/gi, '-');
// The action a student commits to each week: the SMART "Specific", or Week 1's practical step.
const wbWeekAction = (w) => wbGet(`w${w}.act`, ['smart', 's']) || wbGet(`w${w}.act`, ['action']);
const wbWeekDate = (w) => { const s = sessions.find((x) => x.week === w); return s ? shortDate(s.starts_at) : ''; };

function wbField(f, key) {
  const P = (...p) => `data-wb="${wbName(p)}"`;
  switch (f.t) {
    case 'text': return `<div class="wbf"><label for="${wbId(key, [f.id])}">${esc(f.label)}</label>${f.hint ? `<div class="wbh">${esc(f.hint)}</div>` : ''}<input id="${wbId(key, [f.id])}" ${P(f.id)} value="${wbVal(key, [f.id])}"></div>`;
    case 'date': return `<div class="wbf"><label for="${wbId(key, [f.id])}">${esc(f.label)}</label><input type="date" id="${wbId(key, [f.id])}" ${P(f.id)} value="${wbVal(key, [f.id])}"></div>`;
    case 'area': return `<div class="wbf"><label for="${wbId(key, [f.id])}">${esc(f.label)}</label>${f.hint ? `<div class="wbh">${esc(f.hint)}</div>` : ''}<textarea id="${wbId(key, [f.id])}" rows="${f.rows || 4}" ${P(f.id)}>${wbVal(key, [f.id])}</textarea></div>`;
    case 'pair': return `<div class="wbpair">${f.fields.map((x) => wbField(x, key)).join('')}</div>`;
    case 'heading': return `<h3 class="wbhead">${esc(f.label)}</h3>${f.hint ? `<div class="wbh" style="margin:-6px 0 12px">${esc(f.hint)}</div>` : ''}`;
    case 'group': return `<fieldset class="wbgroup"><legend>${esc(f.label)}</legend>${f.fields.map((x) => wbField(x, key)).join('')}</fieldset>`;
    case 'list': return `<fieldset class="wbf"><legend>${esc(f.label)}</legend>${f.hint ? `<div class="wbh">${esc(f.hint)}</div>` : ''}${Array.from({ length: f.n }, (_, i) => `<div class="wbnum"><span aria-hidden="true">${i + 1}</span><input aria-label="${esc(f.label)} ${i + 1}" ${P(f.id, i)} value="${wbVal(key, [f.id, i])}"></div>`).join('')}</fieldset>`;
    case 'trio': return `<div class="wbtrio">${f.ids.map((id, i) => `<div class="wbf"><label for="${wbId(key, [id])}">${f.labels[i]}</label><textarea id="${wbId(key, [id])}" rows="3" ${P(id)}>${wbVal(key, [id])}</textarea></div>`).join('')}</div>`;
    case 'check': return `<label class="wbcheck"><input type="checkbox" ${P(f.id)} ${wbGet(key, [f.id]) ? 'checked' : ''}> <span>${esc(f.label)}</span></label>`;
    case 'choice': return `<fieldset class="wbf"><legend>${esc(f.label)}</legend>${f.options.map(([v, l]) => `<label class="wbcheck"><input type="radio" name="${wbId(key, [f.id])}" value="${v}" ${P(f.id)} ${wbGet(key, [f.id]) === v ? 'checked' : ''}> <span>${esc(l)}</span></label>`).join('')}${f.hint ? `<div class="wbh">${esc(f.hint)}</div>` : ''}</fieldset>`;
    case 'checks': return `<fieldset class="wbf"><legend>${esc(f.label)}</legend>${f.hint ? `<div class="wbh">${esc(f.hint)}</div>` : ''}${f.items.map((it, i) => `<div class="wbcheckrow"><label class="wbcheck"><input type="checkbox" ${P(f.id, i, 'on')} ${wbGet(key, [f.id, i, 'on']) ? 'checked' : ''}> <span>${esc(it)}</span></label><input aria-label="${esc(it)}: when and how" placeholder="When and how often" ${P(f.id, i, 'plan')} value="${wbVal(key, [f.id, i, 'plan'])}"></div>`).join('')}</fieldset>`;
    case 'smart': return `<div class="wbsmart">${[['s', 'Specific', 'What exactly will I do?'], ['m', 'Measurable', 'How will I know I’ve achieved it?'], ['a', 'Achievable', 'What resources and support do I need?'], ['r', 'Relevant', 'How does this align with my overall vision?'], ['t', 'Time-bound', 'When will I complete it?']]
      .map(([k, l, q]) => `<div class="wbsm"><b aria-hidden="true">${k.toUpperCase()}</b><div class="wbf"><label for="${wbId(key, [f.id, k])}">${l}: ${q}</label><textarea id="${wbId(key, [f.id, k])}" rows="2" ${P(f.id, k)}>${wbVal(key, [f.id, k])}</textarea></div></div>`).join('')}</div>`;
    case 'grid': {
      const fixed = Array.isArray(f.rows);
      const filled = fixed ? 0 : Object.keys(wbGet(key, [f.id]) || {}).reduce((m, k) => Math.max(m, Number(k) + 1), 0);
      const n = fixed ? f.rows.length : Math.max(f.rows, filled) + (wbExtraRows[key + f.id] || 0);
      const rows = Array.from({ length: n }, (_, r) => `<div class="wbrow">${fixed ? `<div class="wbrowlabel">${esc(f.rows[r])}</div>` : ''}<div class="wbcells">${f.cols.map((c, ci) =>
        `<label><span>${esc(c)}</span><textarea rows="2" ${P(f.id, r, ci)} aria-label="${esc((fixed ? f.rows[r] + ': ' : `Row ${r + 1}: `) + c)}">${wbVal(key, [f.id, r, ci])}</textarea></label>`).join('')}</div></div>`).join('');
      return `<div class="wbf">${f.label ? `<h3 class="wbhead">${esc(f.label)}</h3>` : ''}<div class="wbgrid">${rows}</div>${fixed ? '' : `<button type="button" class="btn ghost wbadd" data-wbadd="${esc(f.id)}">+ Add a row</button>`}</div>`;
    }
    case 'scale': {
      const sources = f.compare ? [['s1.assessment', 'Start'], ...(f.final ? [['s4.midpoint', 'Mid-point']] : [])] : [];
      return `<div class="wbscale">${WB_AREAS.map((a, i) => {
        const prior = sources.map(([k, l]) => { const v = wbGet(k, ['scores', i]); return `<span class="wbprior">${l}: <b>${v ?? '–'}</b></span>`; }).join('');
        const now = wbGet(key, [f.id, i]);
        const gain = f.final && now != null && wbGet('s1.assessment', ['scores', i]) != null ? Number(now) - Number(wbGet('s1.assessment', ['scores', i])) : null;
        return `<fieldset><legend>${esc(a)}${prior}${gain != null ? `<span class="wbprior">Change: <b>${gain > 0 ? '+' : ''}${gain}</b></span>` : ''}</legend><div class="wbdots">${Array.from({ length: 10 }, (_, n) =>
          `<label><input type="radio" name="${wbId(key, [f.id, i])}" value="${n + 1}" ${P(f.id, i)} ${Number(now) === n + 1 ? 'checked' : ''}><span>${n + 1}</span></label>`).join('')}</div></fieldset>`;
      }).join('')}</div>`;
    }
    case 'summary': return `<div class="wbsummary" data-wbsummary="${esc(key)}">${wbSummary(key)}</div>`;
    case 'tracker': return `<div class="wbtracker">${Array.from({ length: 15 }, (_, i) => {
      const w = i + 1, action = wbWeekAction(w);
      return `<div class="wbtrow"><div class="wbtw">Week ${w}<small>${esc(wbWeekDate(w))}</small></div><div class="wbta">${action ? esc(action) : `<span class="wbh">No action yet. <a href="#workbook/w${w}.act">Add it</a></span>`}</div>
        <div class="wbtst"><label><span class="sr">Week ${w} status</span><select ${P(f.id, w, 'status')}>${['', 'Not started', 'In progress', 'Done'].map((o) => `<option ${wbGet(key, [f.id, w, 'status']) === o ? 'selected' : ''} value="${o}">${o || 'Status'}</option>`).join('')}</select></label>
        <input aria-label="Week ${w} evidence" placeholder="Evidence" ${P(f.id, w, 'evidence')} value="${wbVal(key, [f.id, w, 'evidence'])}"></div></div>`;
    }).join('')}</div><div class="wbsummary" data-wbsummary="${esc(key)}">${wbSummary(key)}</div>`;
    case 'habits': return `<div class="wbhabits">${Array.from({ length: 8 }, (_, h) => `<div class="wbhab"><input aria-label="Habit ${h + 1}" placeholder="Habit ${h + 1}" ${P(f.id, h, 'name')} value="${wbVal(key, [f.id, h, 'name'])}">
      <div class="wbweeks">${Array.from({ length: 15 }, (_, w) => `<label title="Week ${w + 1}"><input type="checkbox" ${P(f.id, h, 'w' + (w + 1))} ${wbGet(key, [f.id, h, 'w' + (w + 1)]) ? 'checked' : ''}><span>${w + 1}</span></label>`).join('')}</div></div>`).join('')}</div>`;
    default: return '';
  }
}

function wbSummary(key) {
  if (key === 's1.assessment') {
    const s = WB_AREAS.map((a, i) => [a, Number(wbGet(key, ['scores', i]))]).filter(([, v]) => v);
    if (!s.length) return '<span class="wbh">Your average and lowest areas will appear here.</span>';
    const avg = (s.reduce((t, [, v]) => t + v, 0) / s.length).toFixed(1);
    const low = s.slice().sort((a, b) => a[1] - b[1]).slice(0, 3).map(([a, v]) => `${esc(a)} (${v})`).join(', ');
    return `<b>Average score:</b> ${avg} / 10${s.length < 12 ? ` (${s.length} of 12 scored)` : ''}<br><b>Lowest areas:</b> ${low}`;
  }
  if (key === 's5.tracker') {
    const doneN = Array.from({ length: 15 }, (_, i) => wbGet(key, ['weeks', i + 1, 'status'])).filter((v) => v === 'Done').length;
    return `<b>Actions completed:</b> ${doneN} / 15 · <b>Completion rate:</b> ${Math.round((doneN / 15) * 100)}%`;
  }
  return '';
}

function wbPageView(p) {
  const i = WB_PAGES.findIndex((x) => x.key === p.key), prev = WB_PAGES[i - 1], next = WB_PAGES[i + 1];
  const eyebrow = p.week ? `Week ${p.week}${wbWeekDate(p.week) ? ' · ' + esc(wbWeekDate(p.week)) : ''} · ${esc(p.step)}` : esc(p.eyebrow || '');
  const sealed = p.key === 'front.letter' && wbGet(p.key, ['sealed']) && new Date() < new Date(WB_LETTER_OPENS) && !wbPageView.opened;
  const title = p.week && p.step.startsWith('Page 1') ? `Session ${p.week}` : esc(p.title);
  const weekNav = p.week ? `<div class="wbtabs">${weekPages(p.week).map((x) => `<a href="#workbook/${x.key}" class="${x.key === p.key ? 'on' : ''}" ${x.key === p.key ? 'aria-current="page"' : ''}>${esc(x.step.split(' · ')[1])}</a>`).join('')}</div>` : '';
  return `<a href="#workbook" style="font-size:14px">← ${esc(p.section.num ? 'Section ' + p.section.num + ': ' : '')}${esc(p.section.title)}</a>
    <div class="crumb" style="margin-top:14px">${eyebrow}</div><h1>${title}</h1>
    ${weekNav}
    ${p.intro ? `<p class="lead">${esc(p.intro)}</p>` : ''}
    ${p.quote ? `<blockquote class="wbquote">${esc(p.quote).replace(/\n\n/g, '</p><p>').replace(/^/, '<p>')}</p></blockquote>` : ''}
    ${sealed ? `<div class="panel pad wbsealed"><b>Your letter is sealed until 9 April 2027.</b><p>Come back after Week 15 to read it.</p><button type="button" class="btn ghost" data-wbopen>Open it now</button></div>`
      : `<form class="panel pad wbform" data-wbpage="${esc(p.key)}" onsubmit="return false">${p.fields.map((f) => wbField(f, p.key)).join('')}</form>`}
    <div class="wbbar"><span id="wbStatus" role="status">${wbDirty.size ? 'Saving…' : 'Answers save automatically'}</span></div>
    <div class="row" style="justify-content:space-between;margin-top:20px">
      ${prev ? `<a class="btn ghost" href="#workbook/${prev.key}">← Back</a>` : '<span></span>'}
      ${next ? `<a class="btn" href="#workbook/${next.key}">Next →</a>` : '<a class="btn" href="#workbook">Finish</a>'}
    </div>`;
}

function wbOverview() {
  const total = WB_PAGES.length, doneN = WB_PAGES.filter((p) => wbPageDone(p.key)).length;
  const nx = typeof nextSession === 'function' ? nextSession() : null;
  const thisWeek = nx && nx.week <= 15 ? wbFirstKey(nx.week) : null;
  const essentials = WB_PAGES.filter((p) => p.essential), essDone = essentials.filter((p) => wbPageDone(p.key)).length;
  const firstEmpty = essentials.find((p) => !wbPageDone(p.key));
  return `<div class="crumb">Your personal workbook</div><h1>The Arimathea Blueprint</h1>
    <p class="lead">From knowledge to action. Over 15 weeks you’ll build your own personal, spiritual, financial, leadership and business strategy. Everything you write here saves automatically and is <strong>private to you</strong>: it isn’t shown to the Academy team.</p>
    <div class="stats" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">
      <div class="stat"><span>Pages started</span><b>${doneN}/${total}</b><div class="prog"><i style="width:${(doneN / total) * 100}%"></i></div></div>
      ${firstEmpty ? `<a class="stat wbgo" href="#workbook/${firstEmpty.key}"><span>Before Week 1 · ${essDone + 1} of ${essentials.length}</span><b style="font-size:20px">${esc(firstEmpty.title)}</b></a>` : ''}
      ${thisWeek ? `<a class="stat wbgo" href="#workbook/${thisWeek}"><span>This Friday</span><b style="font-size:20px">Week ${nx.week} workbook</b></a>` : ''}
    </div>
    <h2 style="margin-top:8px">Start here <span class="wbwhen">Before Week 1</span></h2>
    <p class="wbh" style="margin:-6px 0 10px">Just these three pages before the first session. Everything else is done week by week, at your own pace.</p>
    <div class="list">${essentials.map((p) => wbItem(p)).join('')}</div>
    <div class="row" style="margin:6px 0 4px"><button type="button" class="btn ghost" data-wbprint>${icon('note', 16)} Print or save as PDF</button></div>
    <p class="wbh">Prefer paper? The printable workbook is under Resources. You can also print your typed answers at any time.</p>
    ${WB.map((s) => `<h2>${s.num ? `Section ${s.num} · ` : ''}${esc(s.title)} <span class="wbwhen">${esc(s.when)}</span></h2>${s.intro ? `<p class="wbh" style="margin:-6px 0 10px">${esc(s.intro)}</p>` : ''}
      <div class="list">${s.id === 's4' ? wbWeeksList(s) : s.pages.map((p) => wbItem(p)).join('')}</div>`).join('')}`;
}
const wbItem = (p, label) => `<a class="item wbitem" href="#workbook/${p.key}"><div class="wbtick ${wbPageDone(p.key) ? 'on' : ''}" aria-hidden="true">${wbPageDone(p.key) ? icon('check', 16) : ''}</div><div><h3>${esc(label || p.title)}</h3>${p.eyebrow ? `<div class="meta">${esc(p.eyebrow)}</div>` : ''}</div><span class="tag ${wbPageDone(p.key) ? 'rec' : 'wait'}">${wbPageDone(p.key) ? 'Started' : 'To do'}</span></a>`;
function wbWeeksList(s) {
  return s.pages.filter((p) => !p.week || p.step.startsWith('Page 1')).map((p) => {
    if (!p.week) return wbItem(p);
    const keys = weekPages(p.week).map((x) => x.key), n = keys.filter(wbPageDone).length;
    return `<a class="item wbitem" href="#workbook/${p.key}"><div class="wk">WEEK<b>${p.week}</b></div><div><h3>Session ${p.week}</h3><div class="meta">${esc(wbWeekDate(p.week))} · ${esc(wbWeekSummary(p.week))}</div></div><span class="tag ${n === keys.length ? 'rec' : n ? 'soon' : 'wait'}">${n}/${keys.length} pages</span></a>`;
  }).join('');
}

function workbookView(id) {
  if (!wbData) return '<h1>Workbook</h1><p>Your workbook couldn’t load. Please refresh the page.</p>';
  const p = id && WB_PAGES.find((x) => x.key === id);
  return p ? wbPageView(p) : wbOverview();
}

// Typing, ticking and choosing all save through here.
document.addEventListener('input', (e) => {
  const el = e.target.closest('[data-wb]');
  const form = el?.closest('[data-wbpage]');
  if (!form) return;
  const key = form.dataset.wbpage, path = el.dataset.wb.split('.');
  const value = el.type === 'checkbox' ? el.checked : el.type === 'radio' ? (el.checked ? el.value : undefined) : el.value;
  if (el.type === 'radio' && !el.checked) return;
  wbSet(key, path, value);
  const sum = form.parentElement.querySelector(`[data-wbsummary="${CSS.escape(key)}"]`) || $(`[data-wbsummary="${CSS.escape(key)}"]`);
  if (sum) sum.innerHTML = wbSummary(key);
});
document.addEventListener('click', (e) => {
  const add = e.target.closest('[data-wbadd]');
  if (add) {
    const key = add.closest('[data-wbpage]').dataset.wbpage, k = key + add.dataset.wbadd;
    wbExtraRows[k] = (wbExtraRows[k] || 0) + 1;
    const y = window.scrollY; render(); window.scrollTo(0, y);
  }
  if (e.target.closest('[data-wbopen]')) { wbPageView.opened = true; const y = window.scrollY; render(); window.scrollTo(0, y); }
  if (e.target.closest('[data-wbprint]')) wbPrint();
});

// Print view: every page with answers, in order. The browser's print dialog can save it as a PDF.
function wbPrint() {
  const show = (v) => esc(v).replace(/\n/g, '<br>');
  const out = (f, key) => {
    const g = (...p) => wbGet(key, p);
    switch (f.t) {
      case 'date': return g(f.id) ? `<h4>${esc(f.label)}</h4><p>${esc(new Date(g(f.id) + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }))}</p>` : '';
      case 'text': case 'area': return g(f.id) ? `<h4>${esc(f.label)}</h4><p>${show(g(f.id))}</p>` : '';
      case 'pair': case 'group': return (f.t === 'group' && wbFilled(f.fields.map((x) => x.fields ? x.fields.map((y) => g(y.id)) : g(x.id))) ? `<h4 class="grp">${esc(f.label)}</h4>` : '') + f.fields.map((x) => out(x, key)).join('');
      case 'heading': return '';
      case 'list': return wbFilled(g(f.id)) ? `<h4>${esc(f.label)}</h4><ol>${Array.from({ length: f.n }, (_, i) => `<li>${show(g(f.id, i) || '')}</li>`).join('')}</ol>` : '';
      case 'trio': return f.ids.map((id, i) => (g(id) ? `<h4>${f.labels[i]}</h4><p>${show(g(id))}</p>` : '')).join('');
      case 'check': return g(f.id) ? `<p>☑ ${esc(f.label)}</p>` : '';
      case 'choice': return g(f.id) ? `<h4>${esc(f.label)}</h4><p>${esc(f.options.find(([v]) => v === g(f.id))?.[1] || '')}</p>` : '';
      case 'checks': return wbFilled(g(f.id)) ? `<h4>${esc(f.label)}</h4><ul>${f.items.map((it, i) => (g(f.id, i, 'on') || g(f.id, i, 'plan') ? `<li>${g(f.id, i, 'on') ? '☑' : '☐'} ${esc(it)}${g(f.id, i, 'plan') ? ': ' + show(g(f.id, i, 'plan')) : ''}</li>` : '')).join('')}</ul>` : '';
      case 'smart': return wbFilled(g(f.id)) ? `<h4>SMART action</h4><ul>${[['s', 'Specific'], ['m', 'Measurable'], ['a', 'Achievable'], ['r', 'Relevant'], ['t', 'Time-bound']].map(([k, l]) => `<li><b>${l}:</b> ${show(g(f.id, k) || '')}</li>`).join('')}</ul>` : '';
      case 'grid': {
        const v = g(f.id); if (!wbFilled(v)) return '';
        const idx = Array.isArray(f.rows) ? f.rows.map((_, i) => i) : Object.keys(v).map(Number).sort((a, b) => a - b);
        return `${f.label ? `<h4>${esc(f.label)}</h4>` : ''}<table><tr>${Array.isArray(f.rows) ? '<th></th>' : ''}${f.cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr>${idx.filter((r) => wbFilled(v[r])).map((r) => `<tr>${Array.isArray(f.rows) ? `<th>${esc(f.rows[r])}</th>` : ''}${f.cols.map((_, c) => `<td>${show(v[r]?.[c] || '')}</td>`).join('')}</tr>`).join('')}</table>`;
      }
      case 'scale': return wbFilled(g(f.id)) ? `<table><tr><th>Area</th><th>Score</th></tr>${WB_AREAS.map((a, i) => `<tr><td>${esc(a)}</td><td>${g(f.id, i) ?? ''}</td></tr>`).join('')}</table>` : '';
      case 'summary': return `<p>${wbSummary(key)}</p>`;
      case 'tracker': return `<table><tr><th>Week</th><th>SMART action</th><th>Status</th><th>Evidence</th></tr>${Array.from({ length: 15 }, (_, i) => `<tr><td>${i + 1}</td><td>${show(wbWeekAction(i + 1) || '')}</td><td>${esc(g(f.id, i + 1, 'status') || '')}</td><td>${show(g(f.id, i + 1, 'evidence') || '')}</td></tr>`).join('')}</table><p>${wbSummary(key)}</p>`;
      case 'habits': return wbFilled(g(f.id)) ? `<table><tr><th>Habit</th>${Array.from({ length: 15 }, (_, w) => `<th>${w + 1}</th>`).join('')}</tr>${Array.from({ length: 8 }, (_, h) => (g(f.id, h, 'name') ? `<tr><td>${esc(g(f.id, h, 'name'))}</td>${Array.from({ length: 15 }, (_, w) => `<td>${g(f.id, h, 'w' + (w + 1)) ? '✓' : ''}</td>`).join('')}</tr>` : '')).join('')}</table>` : '';
      default: return '';
    }
  };
  const pages = WB_PAGES.filter((p) => wbPageDone(p.key) || p.key === 's5.tracker' && WB_PAGES.some((x) => x.week && wbPageDone(x.key)));
  const html = `<header><div>THE ARIMATHEA ACADEMY · KINGDOM SCHOOL</div><h1>The Arimathea Blueprint</h1><p>${esc(reg.first_name)} ${esc(reg.last_name)} · printed ${esc(new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }))}</p></header>`
    + (pages.length ? pages.map((p) => `<section><div class="eb">${p.week ? `Week ${p.week} · ${esc(p.step)}` : esc(p.section.title + (p.eyebrow ? ' · ' + p.eyebrow : ''))}</div><h2>${esc(p.title)}</h2>${p.fields.map((f) => out(f, p.key)).join('')}</section>`).join('') : '<p>Your workbook is empty so far.</p>');
  let box = $('#wbPrint');
  if (!box) { box = document.createElement('div'); box.id = 'wbPrint'; document.body.append(box); }
  box.innerHTML = html;
  document.body.classList.add('printing');
  setTimeout(() => { window.print(); document.body.classList.remove('printing'); }, 50);
}
