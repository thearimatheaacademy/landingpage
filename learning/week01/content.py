# Week 1 learning content: Session 01 with Dr Gospel Obele (Friday 11 December 2026).
# Written from the session transcript. Scripture quotations are marked with their translation.
# build.py turns this into the printable guide, the framework page, the toolkit templates and the portal text.

SESSION = {
    'week': 1,
    'number': '01',
    'title': 'Kingdom Purpose, Positioning, Impact and Influence',
    'faculty': 'Dr Gospel Obele',
    'date': 'Friday 11 December 2026',
    'next': 'Friday 18 December 2026',
}

BIG_IDEA = (
    '“There has to be more.” God designed each of us on purpose, and our careers, businesses, ministries and '
    'communities are where that purpose is meant to be worked out. Kingdom School exists to help you move from '
    'purpose to positioning: to grow in capacity, impact and influence, so that you can serve God’s purposes in your sphere.'
)

# (heading, body). Body may contain <i> for scripture and <span class="ref"> for references.
TAKEAWAYS = [
    ('The Great Commission reaches every sphere',
     'Sharing the gospel matters. Dr Gospel also challenged us to see the Great Commission as a call to bring God’s '
     'intent into every area of life: business, careers, the creative industries, finance, property, sport, public life '
     'and family. Our decisions, from where we study and work to the businesses we start, should be shaped by more than '
     'personal success.'),
    ('You were designed on purpose',
     '<i>“Before I formed thee in the belly I knew thee.”</i> <span class="ref">Jeremiah 1:5 (KJV)</span> God is the '
     'author of your design. Living outside that design means underselling yourself.'),
    ('Jesus worked through everyday life',
     'Several of Jesus’ closest followers came from working life: Peter was a fisherman and Matthew a tax collector. '
     'Jesus spoke of being about his Father’s business <span class="ref">(Luke 2:49)</span> and of working while it is day '
     '<span class="ref">(John 9:4)</span>, and many of his miracles happened in everyday settings, from a wedding in Cana '
     'to feeding a hungry crowd. Faith and work were never meant to be separate.'),
    ('The world is shaped by agendas',
     'Policies, finance and culture are shaped by agendas, and agendas grow out of ideologies and deeply held beliefs. '
     'Poverty, unemployment, injustice and the cost-of-living crisis are not God’s will. Change comes as God’s people grow '
     'into their purpose and take their place where decisions are made, rather than only living with the decisions of others.'),
    ('There is more in you than you realise',
     '<i>“Now unto him that is able to do exceeding abundantly above all that we ask or think, according to the power that '
     'worketh in us.”</i> <span class="ref">Ephesians 3:20 (KJV)</span> That includes the ideas that come to you in quiet '
     'moments. Notice them, pray over them and write them down.'),
    ('Prosperity is more than money',
     'Biblical prosperity is walking fully and fruitfully in what God has called you to do, with your soul and your health '
     'in step with him <span class="ref">(3 John 1:2)</span>. <i>“The blessing of the Lord, it maketh rich, and he addeth no '
     'sorrow with it.”</i> <span class="ref">Proverbs 10:22 (KJV)</span> Seek first the kingdom <span class="ref">(Matthew '
     '6:33)</span>: a kingdom is the domain where a king reigns.'),
    ('Joseph of Arimathea: in position when it mattered',
     'Joseph was <i>“a prominent member of the Council”</i> who <i>“went boldly to Pilate and asked for Jesus’ body”</i> '
     '<span class="ref">(Mark 15:43, NIV)</span>. A rich man and a disciple, he wrapped the body in clean linen and laid it '
     'in his own new tomb <span class="ref">(Matthew 27:57–60)</span>. The standing he had built meant he could act with '
     'honour at a decisive moment. The question for us: when God needs someone in our sphere, will we have the capacity to show up?'),
    ('Impact and influence are not the same',
     'You can be popular without being powerful. Influence always produces impact, positive or negative, but impact does '
     'not automatically bring influence: the ability to move decisions and outcomes. Kingdom School aims to grow both.'),
    ('Kings and priests',
     'As priests we worship, pray and draw wisdom and strength from God. As kings we are called to take responsibility in '
     'the marketplace. <i>“Remember the Lord your God, for it is he who gives you the ability to produce wealth, and so '
     'confirms his covenant.”</i> <span class="ref">Deuteronomy 8:18 (NIV)</span>'),
    ('Capacity is built together',
     'Many Christians with good ideas are under-resourced and not well organised. Growth needs communities, strategic '
     'support and access to finance, not just good intentions.'),
]

QUOTE = ('Capacity is not being popular on Instagram. Capacity is having influence: the power to change things.',
         'Dr Gospel Obele (lightly edited)')

START_HERE = [
    'Pray deeply to understand God’s will for your life and your sphere.',
    'Read and study your sector, and find genuine Christians who are leading well in it.',
    'Join healthy Christian communities in your space. If there isn’t one yet, start here, with the Academy.',
]

FRAMEWORK = [
    ('01', 'Purpose', 'Why am I here?', 'Understanding your divine assignment.'),
    ('02', 'Positioning', 'Where should I be?', 'Recognising your sphere and its strategic opportunities.'),
    ('03', 'Capacity', 'What must I develop?', 'Building knowledge, competence, resources and relationships.'),
    ('04', 'Impact', 'What value am I creating?', 'Solving problems and producing meaningful outcomes.'),
    ('05', 'Influence', 'What can I shape?', 'Developing the ability to influence decisions and outcomes.'),
    ('06', 'Kingdom contribution', 'What greater purpose does it serve?', 'Using your position and resources to serve God’s purposes.'),
]

# Workbook questions. Keep in step with week1Pages() in public/landing/lms/workbook.js.
WORKBOOK = [
    ('A', 'Reflect', [
        ('What statement or idea from Dr Gospel’s session challenged my thinking the most, and why?', ''),
        ('How has the session changed my understanding of success and prosperity?', ''),
        ('Right now, what am I mainly building towards? Why do I say that?', 'choices'),
    ]),
    ('B', 'Understanding my position', [
        ('What opportunities in my career, business, ministry or community have I not yet explored?', ''),
        ('What problem in my sphere of influence would I like to help solve?', ''),
        ('What would becoming a person of greater influence in that space look like?', ''),
    ]),
    ('C', 'Application', [
        ('What is one thing I need to start doing differently?', 's'),
        ('What knowledge, relationship or resource would help me move forward?', 's'),
        ('What practical step will I take before Friday 18 December?', 's'),
    ]),
    ('D', 'My bootcamp commitment', [
        ('One sentence to come back to throughout the 15 weeks.', 's'),
    ]),
]

CHALLENGE = [
    ('MON', '14', 'Pray and identify your sphere',
     'Spend intentional time praying about God’s purpose for your life. Then choose one industry, sector, community or '
     'sphere where you want to make a meaningful contribution.',
     'A short statement naming your sphere and why it matters to you.', None),
    ('TUE', '15', 'Research and discover',
     'Research your chosen sphere. Identify three problems or opportunities within it, and three people or organisations '
     'doing significant work there. Where you can, find established Christian leaders in that space to learn from.',
     'Three opportunities, and three people or organisations to study.', 'Industry Intelligence Template'),
    ('WED', '16', 'Connect and build capacity',
     'Identify the knowledge, skills, relationships and resources you need to develop. Find one relevant community, '
     'professional network, mentor, funding opportunity or support programme, and take one practical step towards it.',
     'One capacity gap, and one connection or resource you have reached out to.', 'Strategic Relationship Map'),
    ('THU', '17', 'Position yourself and take action',
     'Look back over the last three days. Write three measurable actions for the next 30 days, then complete the first '
     'small step today.',
     'Your personal 30-day action plan, with the first step done.', 'Strategic Positioning Canvas'),
]

# ── Layout for build.py (the shared guide layout is in build.py; these are this week's words) ──
CYCLE = [
    ('Friday 11 Dec', 'Learn', 'The live session. Rewatch the replay any time.'),
    ('Weekend', 'Reflect', 'Read the takeaways and complete the workbook.'),
    ('Mon 14 – Thu 17', 'Apply', 'The 4-day challenge, using the tools.'),
    ('Friday 18 Dec', 'Share & build', 'Share one discovery, then build on it in Session 2.'),
]

EXTRA_BOX = ('Where to start, from the Q&amp;A', START_HERE)

FRAMEWORKS = [{
    'eyebrow': 'An Arimathea Academy framework', 'a': 'The Kingdom', 'b': 'Positioning Framework',
    'lead': 'From divine purpose to meaningful Kingdom contribution. Six elements you will keep coming back to throughout Kingdom School.',
    'items': FRAMEWORK,
    'arrow': 'Purpose → Positioning → Capacity → Impact → Influence → Kingdom contribution',
    'note': ('<div class="box cream"><h3>How the programme builds it</h3><p>Each faculty session strengthens one or more '
             'elements. A session on funding builds <b>capacity</b>; business strategy builds <b>positioning</b> and '
             '<b>impact</b>; leadership builds <b>influence</b>. By Week 15 you will see how all six work together in your '
             'own life, work and calling.</p><p style="margin:0">Week 1 laid the foundation: <b>purpose</b>, <b>positioning</b>, '
             'and the difference between <b>impact</b> and <b>influence</b>.</p></div>'),
    'page_eyebrow': 'The Arimathea Academy · Kingdom School', 'page_title': 'The Kingdom Positioning Framework',
    'page_sub': 'From divine purpose to meaningful Kingdom contribution',
}]
FRAMEWORK_FILE = ('Kingdom-Positioning-Framework', 'The Kingdom Positioning Framework')

WORKBOOK_PAGE = {
    'eyebrow': 'Part 2 · Reflect', 'a': 'Practical', 'b': 'student workbook',
    'intro': 'These questions build on the pre-assessment you have already done, so they focus only on this session. Write honestly: no one marks this.',
}

CHALLENGE_PAGE = {
    'eyebrow': 'Part 3 · Apply · 14–17 December 2026', 'a': 'The Kingdom', 'b': 'Positioning Challenge',
    'lead': 'Four days, at your own pace. Keep praying throughout, not just on Monday.',
    'after': ('<div class="box cream"><h3>Friday: share and build</h3><p style="margin:0">At the start of Session 2 on '
              'Friday 18 December, a few students will share what they discovered or did. Come ready to share one thing, in a '
              'sentence or two. There are no wrong answers: this is about progress, not performance.</p></div>'),
}

WEEK_TOOLS = ['strategic-positioning-canvas', 'industry-intelligence-template', 'strategic-relationship-map']

PORTAL_HEADING = 'THIS WEEK'
PORTAL_WEEK = [
    'Weekend: complete Session 1 in your workbook.',
    'Monday 14 to Thursday 17 December: the Kingdom Positioning Challenge (in your workbook).',
    'Friday 18 December: come ready to share one thing you discovered or did.',
]
PORTAL_FILES = 'The Learning & Application Guide, the Kingdom Positioning Framework and this week’s tools are below, and in Resources.'
