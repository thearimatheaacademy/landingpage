# The Kingdom Builder's Toolkit: reusable working templates. Each tool is released in the week it is first used.
# build.py renders each one as a printable PDF and an editable Word document.

TOOLS = {
    'strategic-positioning-canvas': {
        'name': 'Strategic Positioning Canvas',
        'group': 'Purpose & Positioning',
        'intro': 'See beyond your current job title or circumstances and set a strategic direction. Work across the rows: '
                 'where you are, where you want to be, the problem you could solve and what it will take to get there.',
        'columns': ['Area', 'Worked example: a healthcare professional', 'My canvas'],
        'rows': [
            ('My current position', 'Healthcare assistant'),
            ('My desired position', 'Owner of a healthcare business'),
            ('Sector of interest', 'Adult social care'),
            ('Problem I have identified', 'Too few culturally appropriate care services locally'),
            ('Value I could provide', 'Specialised community care services'),
            ('Knowledge required', 'Care regulations (in England, CQC registration) and how to run a care business'),
            ('People I need to connect with', 'Care providers, commissioners, mentors'),
            ('Immediate next step', 'Research local commissioning opportunities'),
        ],
        'tips': [
            'Be specific: “adult social care in my borough” is more useful than “healthcare”.',
            'Revisit the canvas as you learn. It is a working document, not a test.',
        ],
    },
    'industry-intelligence-template': {
        'name': 'Industry Intelligence Template',
        'group': 'Research & Market Intelligence',
        'intro': 'Study your space properly. Use this to research the sector, industry or community you want to contribute to, '
                 'so your next steps are based on how it really works.',
        'columns': ['Research area', 'What to investigate', 'My findings'],
        'rows': [
            ('Industry overview', 'How does the sector operate? Who pays, who delivers and who decides?'),
            ('Key organisations', 'Who are the major organisations, and who are the newer or smaller ones?'),
            ('Leading individuals', 'Who shapes decisions and outcomes? Are there Christians leading well here?'),
            ('Emerging trends', 'What is changing in the sector: technology, policy, demand or funding?'),
            ('Problems', 'What needs are currently unmet? What do people complain about?'),
            ('Regulations', 'What rules, licences or standards govern the sector?'),
            ('Opportunities', 'Contracts, grants, jobs and partnerships that are open or coming up.'),
            ('Entry requirements', 'Qualifications, skills, experience and resources needed to take part.'),
            ('Networks', 'Events, associations, groups and communities where the sector meets.'),
        ],
        'tips': [
            'Good sources: organisations’ own websites and annual reports, industry and trade bodies, government '
            'statistics and guidance, trade news, LinkedIn, and conversations with people who work there.',
            'Note where each finding came from, so you can go back to it.',
        ],
    },
    'strategic-relationship-map': {
        'name': 'Strategic Relationship Map',
        'group': 'Relationships & Influence',
        'intro': 'Rather than simply “networking”, be intentional about the different relationships that will help you grow '
                 'and contribute. First map the kinds of people you need, then track the conversations you start.',
        'columns': ['Relationship', 'What they bring', 'Who could this be for me?'],
        'rows': [
            ('Mentor', 'Has walked the road ahead of you and can guide your decisions.'),
            ('Spiritual support', 'Prays with you and keeps you accountable to God’s purpose.'),
            ('Peer', 'Is on a similar journey: you learn and grow alongside each other.'),
            ('Industry expert', 'Knows how your sector really works.'),
            ('Connector', 'Knows many people and can make introductions.'),
            ('Decision-maker', 'Shapes outcomes: commissions, funds, hires or sets policy.'),
            ('Collaborator', 'Has skills or resources that complement yours, so you can build together.'),
        ],
        'tracker': ['Name', 'Why they matter', 'How to reach them', 'Next action', 'Follow-up date'],
        'tips': [
            'Lead with value: ask good questions, listen, and look for ways to help before you ask for help.',
            'Follow up. Most relationships are built in the second and third conversation, not the first.',
        ],
    },
    'opportunity-radar': {
        'name': 'Opportunity Radar',
        'group': 'Opportunity & Validation',
        'intro': 'Train your eyes to spot opportunities in everyday life. Mr Henry Obot named seven places to look: use this '
                 'for a week, and note what you notice in your sphere, your workplace and your community.',
        'columns': ['Where to look', 'Question to ask', 'What I noticed, and where'],
        'rows': [
            ('Complaints', 'What do people (or I) keep complaining about?'),
            ('Inconvenience', 'What takes people too much time or effort? What makes them sigh?'),
            ('Shortages', 'What products, services or skills are hard to find right now?'),
            ('High prices', 'What do people buy but find too expensive? Could it be delivered more efficiently?'),
            ('Policy changes', 'What new needs are coming from new rules, regulations or government spending?'),
            ('Technology', 'Which processes are slow or old-fashioned? What could technology or AI make easier?'),
            ('Demographic change', 'When people move, change jobs or change life stage, what do they suddenly need?'),
        ],
        'tips': [
            'Start where money already flows: ask where government, businesses and households are already spending.',
            'Write down the exact words people use when they complain. They tell you what to solve, and how to describe it.',
            'You don’t need a business idea to use this. It works just as well for a workplace, ministry or community.',
        ],
    },
    'customer-discovery-interview-guide': {
        'name': 'Customer Discovery Interview Guide',
        'group': 'Opportunity & Validation',
        'intro': 'Find out whether a problem is real before you spend money on a solution. Ask about what people actually do '
                 'and pay for today, not about what they might buy one day.',
        'columns': ['Question', 'Why ask it', 'Notes'],
        'rows': [
            ('What is your biggest challenge with [this area]?', 'Lets them describe the problem in their own words.'),
            ('Tell me about the last time it happened.', 'A real example is more reliable than an opinion.'),
            ('How often does it happen?', 'Shows how urgent and how frequent the need is.'),
            ('How do you deal with it at the moment?', 'Shows the existing solutions you would compete with.'),
            ('What frustrates you about that?', 'Points to where a better solution could stand out.'),
            ('What does it cost you now, in time or money?', 'Shows whether solving it is worth paying for.'),
            ('Have you ever paid for something to solve it?', 'Past payment is the strongest sign of willingness to pay.'),
            ('Who else should I talk to about this?', 'Leads you to more customers, and to your “who”.'),
        ],
        'tracker': ['Who I spoke to (first name or role)', 'The problem in their words', 'How they solve it now, and what they pay', 'Their reaction to my idea', 'Date'],
        'tracker_title': 'Conversation log',
        'tracker_rows': 4,
        'row_height': 30,
        'tips': [
            'Listen more than you talk: you are there to learn, not to sell. Don’t ask “Would you buy this?”; people say yes to be kind.',
            'Ask before you take notes, never record anyone without their permission, and keep what they tell you private.',
            'Speak to at least three possible customers and one person who works in the industry.',
        ],
    },
    'business-idea-viability-scorecard': {
        'name': 'Business Idea Viability Scorecard',
        'group': 'Opportunity & Validation',
        'intro': 'Score your idea against Mr Henry Obot’s five tests, using evidence rather than hope. 0 = untested, '
                 '1 = a little evidence, 2 = some evidence, 3 = strong evidence.',
        'columns': ['Test', 'Question to answer', 'My evidence, and my score (0–3)'],
        'rows': [
            ('A genuine problem', 'Is this something people need solved now? What have I seen or heard that shows it?'),
            ('Reachable customers', 'Do I know exactly who has this problem, and can I reach them?'),
            ('Willingness to pay', 'Is anyone already paying to solve it, or ready to pay me?'),
            ('A solution that works', 'Can I realistically deliver something that solves it, with the right “who”?'),
            ('Sustainable', 'Could this keep going and grow over time, not just once?'),
            ('My decision', 'Proceed, refine the idea, or explore a different opportunity? What is my next step?'),
        ],
        'tips': [
            'A low score is not failure: it shows you exactly what to investigate next.',
            'Score again after more conversations. Evidence changes, and so should your score.',
            'This is a learning tool, not a guarantee. Take professional advice before committing significant money.',
        ],
    },
}

