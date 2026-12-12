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
}

WEEK1_TOOLS = ['strategic-positioning-canvas', 'industry-intelligence-template', 'strategic-relationship-map']
