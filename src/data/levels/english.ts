import { Level } from '@/types/curriculum';

export const ENGLISH_LEVELS: Level[] = [
  {
    id: 'en-1-core-tenses',
    trackId: 'english',
    tier: 'basic',
    order: 1,
    title: 'Core Tenses: Simple vs. Continuous vs. Perfect',
    subtitle: 'See time visually so you always pick the right verb tense',
    estimatedMinutes: 4,
    xpReward: 100,
    lesson: [
      {
        title: 'Three Lenses on Time',
        badge: 'Grammar Core',
        body: 'Don’t memorize 12 dry rules — think in 3 visual lenses! **Simple** = facts & habits ("I drink coffee"). **Continuous** = action happening right now ("I am drinking coffee"). **Present Perfect** = past action connected to NOW ("I have finished the book").',
        diagram: {
          nodes: [
            { id: 'sim', label: 'Simple', sub: 'Habit / Fact (always)', tone: 'blue' },
            { id: 'con', label: 'Continuous (be + -ing)', sub: 'In progress RIGHT NOW', tone: 'amber' },
            { id: 'prf', label: 'Perfect (have + V3)', sub: 'Past → Result visible NOW', tone: 'emerald' },
          ],
          flow: 'Finished past with a specific time ("yesterday") → Past Simple! Connected to now ("already / since") → Present Perfect!',
        },
        analogy: 'Past Simple is a photo locked in yesterday’s album ("I went to Japan in 2023"). Present Perfect is a badge you still wear today ("I have been to Japan twice").',
        pitfall: 'Never pair Present Perfect with a finished time marker! Say "I saw him yesterday" — NOT "I have seen him yesterday".',
        takeaway: 'Specific past time ("yesterday", "in 2024") = Past Simple. Unfinished time or life experience ("already", "since 2022") = Present Perfect.',
      },
    ],
    game: {
      engine: 'algo-stepper',
      goal: 'Choose the exact natural verb tense for 2 everyday situations.',
      complexityBadge: 'Tense Clarity',
      steps: [
        {
          visualTitle: 'Timeline: Action happened at a finished time ("last Tuesday")',
          items: [
            { label: 'Last Tuesday', value: 'Finished', state: 'active' },
            { label: 'Now', value: 'Today', state: 'default' },
          ],
          question: 'Which sentence is grammatically natural?',
          options: [
            { id: 'past', label: '"I finished the course last Tuesday."', detail: 'Specific finished time → Past Simple' },
            { id: 'perf', label: '"I have finished the course last Tuesday."', detail: 'Present Perfect clashes with finished time markers' },
          ],
          correctOptionId: 'past',
          explanation: 'Spot on! "Last Tuesday" locks the event in the past, so Past Simple is required.',
        },
        {
          visualTitle: 'Timeline: Started in 2022 and STILL true today!',
          items: [
            { label: '2022', value: 'Started', state: 'highlight' },
            { label: '2022 → Now', value: 'Ongoing', state: 'found' },
          ],
          question: 'How do you say you started living in Tokyo in 2022 and still live there?',
          options: [
            { id: 'pres-perf', label: '"I have lived in Tokyo since 2022."', detail: 'Past-to-present bridge → Present Perfect' },
            { id: 'past-only', label: '"I lived in Tokyo since 2022."', detail: 'Past Simple sounds like you moved away!' },
          ],
          correctOptionId: 'pres-perf',
          explanation: 'Exact! "since + starting point" connects the past to right now, calling for Present Perfect.',
        },
      ],
    },
    hints: ['Finished past time ("last Tuesday") → Past Simple. Ongoing from past to now ("since 2022") → Present Perfect.'],
    ahaCard: {
      headline: 'Past Simple = Closed Box · Present Perfect = Bridge to Now',
      mentalModel: 'Ask yourself: "Is the time period closed?" Closed = Past Simple; Still open/relevant = Present Perfect.',
      whenToUse: 'Storytelling, status updates, and talking about life or work experience.',
    },
  },
  {
    id: 'en-2-prepositions',
    trackId: 'english',
    tier: 'basic',
    order: 2,
    title: 'The Preposition Pyramid: IN, ON, AT',
    subtitle: 'One visual triangle that solves 90% of time & place prepositions',
    estimatedMinutes: 4,
    xpReward: 100,
    lesson: [
      {
        title: 'Zooming In: Broad (IN) → Specific (ON) → Pinpoint (AT)',
        badge: 'Visual Rule',
        body: 'Think of an upside-down pyramid! **IN** = wide containers (months, years, countries, rooms: *in July, in 2026, in Japan*). **ON** = surfaces & single days (*on Monday, on May 5th, on the table*). **AT** = exact pinpoint moments & addresses (*at 9:00 AM, at noon, at the station*).',
        diagram: {
          nodes: [
            { id: 'in', label: 'IN (Biggest)', sub: 'Years, Months, Cities, Rooms', tone: 'blue' },
            { id: 'on', label: 'ON (Medium)', sub: 'Days, Dates, Surfaces', tone: 'amber' },
            { id: 'at', label: 'AT (Pinpoint)', sub: 'Clock Times, Exact Spots', tone: 'emerald' },
          ],
          flow: 'in 2026 → in May → on Monday → at 9:30 AM',
        },
        pitfall: 'Watch the classic trio: *in the morning*, *in the afternoon*, *in the evening* — BUT **at night**!',
        takeaway: 'IN = inside/broad, ON = surface/day, AT = exact clock time or pinpoint.',
      },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'debug',
      language: 'English Sentence',
      prompt:
        'Spot the wrong preposition line in this travel note and fix it using the IN → ON → AT pyramid.',
      lines: [
        { num: 1, code: 'We arrive in London in June.' },
        { num: 2, code: 'Our train leaves in Monday morning.' },
        { num: 3, code: 'Let’s meet at 8:30 AM at King’s Cross Station.' },
      ],
      bugLineNum: 2,
      fixes: [
        {
          id: 'on-mon',
          code: 'Our train leaves on Monday morning.',
          explanation: 'Correct! Specific days of the week (even with morning/evening) always take ON.',
        },
        {
          id: 'at-mon',
          code: 'Our train leaves at Monday morning.',
          explanation: 'AT is for exact clock times (at 8:30 AM), not days of the week.',
        },
        {
          id: 'by-mon',
          code: 'Our train leaves during Monday morning.',
          explanation: 'Unnatural for a scheduled departure — use ON Monday morning.',
        },
      ],
      correctFixId: 'on-mon',
    },
    hints: ['Check line 2: days of the week ("Monday") sit in the middle layer of the pyramid!'],
    ahaCard: {
      headline: 'IN (Broad) → ON (Day/Surface) → AT (Pinpoint)',
      mentalModel: 'Zoom in like Google Maps: IN a country → ON a street → AT 221B Baker St.',
      whenToUse: 'Scheduling, giving directions, and everyday spoken & written English.',
    },
  },
  {
    id: 'en-3-phrasal-verbs',
    trackId: 'english',
    tier: 'intermediate',
    order: 3,
    title: 'High-Frequency Phrasal Verbs',
    subtitle: 'Sound natural with figure out, put off, bring up, and run into',
    estimatedMinutes: 4,
    xpReward: 150,
    lesson: [
      {
        title: 'Why Native Speakers Love Phrasal Verbs',
        badge: 'Natural English',
        body: 'In everyday speech, native speakers prefer crisp Verb + Particle combos over stiff Latinate verbs: **figure out** (solve), **put off** (postpone), **bring up** (mention), **run into** (encounter unexpectedly), **follow up** (check back).',
        diagram: {
          nodes: [
            { id: 'p1', label: 'figure out', sub: 'understand / solve', tone: 'blue' },
            { id: 'p2', label: 'put off', sub: 'delay / postpone', tone: 'amber' },
            { id: 'p3', label: 'run into', sub: 'hit an unexpected issue/person', tone: 'rose' },
            { id: 'p4', label: 'wrap up', sub: 'finish cleanly', tone: 'emerald' },
          ],
          flow: 'Learn phrasal verbs in real sentences — never as isolated word lists!',
        },
        takeaway: 'Mastering the top 30 phrasal verbs instantly makes your spoken English sound 2× more natural.',
      },
    ],
    game: {
      engine: 'algo-stepper',
      goal: 'Pick the natural phrasal verb in two everyday conversations.',
      complexityBadge: 'Natural Phrasing',
      steps: [
        {
          visualTitle: 'Context: "We shouldn’t delay this decision until next month."',
          items: [
            { label: 'Meaning', value: 'Postpone / Delay', state: 'active' },
          ],
          question: 'Which phrasal verb means "postpone"?',
          options: [
            { id: 'put-off', label: 'put off', detail: '"Let’s not put this off until next month."' },
            { id: 'put-up', label: 'put up with', detail: 'Means "tolerate something annoying"' },
            { id: 'put-out', label: 'put out', detail: 'Means "extinguish a fire" or "publish"' },
            { id: 'put-away', label: 'put away', detail: 'Means "store neatly in its place"' },
          ],
          correctOptionId: 'put-off',
          explanation: 'Correct! "put off" = postpone or delay.',
        },
        {
          visualTitle: 'Context: "I unexpectedly encountered a tricky edge case."',
          items: [
            { label: 'Meaning', value: 'Encounter unexpectedly', state: 'active' },
          ],
          question: 'Which phrasal verb fits naturally?',
          options: [
            { id: 'run-into', label: 'run into', detail: '"I ran into a tricky edge case."' },
            { id: 'run-out', label: 'run out of', detail: 'Means "have none left" (e.g., run out of time)' },
            { id: 'run-over', label: 'run over', detail: 'Means "exceed allotted time" (meeting ran over)' },
            { id: 'run-by', label: 'run by', detail: 'Means "share an idea for quick approval"' },
          ],
          correctOptionId: 'run-into',
          explanation: 'Spot on! "run into" works for both unexpected problems ("ran into a bug") and people ("ran into Alex").',
        },
      ],
    },
    hints: ['"put off" = push to a later time; "run into" = bump into unexpectedly.'],
    ahaCard: {
      headline: 'Verb + Particle = Everyday Native Fluency',
      mentalModel: 'Anchor each phrasal verb to one vivid personal sentence so it sticks effortlessly.',
      whenToUse: 'Casual conversations, podcasts, team chats, and natural speaking.',
    },
  },
  {
    id: 'en-4-conditionals',
    trackId: 'english',
    tier: 'intermediate',
    order: 4,
    title: 'Conditionals & Hypothetical Thinking',
    subtitle: 'Talk clearly about real plans, hypotheticals, and past regrets',
    estimatedMinutes: 5,
    xpReward: 150,
    lesson: [
      {
        title: '1st, 2nd & 3rd Conditionals Made Simple',
        badge: 'Cause & Effect',
        body: '**1st (Real future)**: "If it rains, I *will* stay home." **2nd (Imaginary now)**: "If I *had* more time, I *would* learn Japanese." **3rd (Past regret)**: "If we *had tested* earlier, we *would have caught* the bug."',
        diagram: {
          nodes: [
            { id: 'c1', label: '1st: Real Future', sub: 'If + Present → will', tone: 'emerald' },
            { id: 'c2', label: '2nd: Hypothetical', sub: 'If + Past → would', tone: 'blue' },
            { id: 'c3', label: '3rd: Past Regret', sub: 'If + had V3 → would have V3', tone: 'violet' },
          ],
          flow: 'Never put "would" inside the "if" clause! ("If I had..." NOT "If I would have...")',
        },
        takeaway: 'Keep `will` and `would` in the RESULT clause — never inside the `if` clause.',
      },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'debug',
      language: 'English Grammar',
      prompt: 'Find the classic conditional mistake in this hypothetical statement and fix it.',
      lines: [
        { num: 1, code: 'If we launch on Friday, users will love the dark mode.' },
        { num: 2, code: 'If I would have a bigger budget, I would hire two designers.' },
        { num: 3, code: 'If we had backed up the file, we would have saved an hour.' },
      ],
      bugLineNum: 2,
      fixes: [
        {
          id: 'had',
          code: 'If I had a bigger budget, I would hire two designers.',
          explanation: 'Perfect! 2nd Conditional uses Past Simple (`had`) in the `if` clause and `would + verb` in the result clause.',
        },
        {
          id: 'will',
          code: 'If I will have a bigger budget, I would hire two designers.',
          explanation: 'Don’t put `will` inside the `if` clause either!',
        },
      ],
      correctFixId: 'had',
    },
    hints: ['Check line 2: never put `would` inside the `if` clause!'],
    ahaCard: {
      headline: 'No `will` or `would` Inside the `If` Clause',
      mentalModel: 'Real = If + Present, will. Imaginary = If + Past, would. Past regret = If + had V3, would have V3.',
      whenToUse: 'Planning, brainstorming options, and reflecting on lessons learned.',
    },
  },
  {
    id: 'en-5-linking-flow',
    trackId: 'english',
    tier: 'advanced',
    order: 5,
    title: 'Cohesion & Advanced Linking Words',
    subtitle: 'Connect complex ideas smoothly with although, despite, and whereas',
    estimatedMinutes: 4,
    xpReward: 200,
    lesson: [
      {
        title: 'Although vs. Despite vs. However',
        badge: 'Advanced Flow',
        body: '**Although / Even though** takes a full clause (Subject + Verb): *"Although it was raining, we walked."* **Despite / In spite of** takes a noun or `-ing` phrase: *"Despite the rain, we walked."* **However** connects two separate sentences.',
        takeaway: 'Although + Subject + Verb · Despite + Noun / -ing.',
      },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'sequence',
      language: 'Fluent Paragraph',
      prompt: 'Arrange these 4 sentences into a smooth, logical argument using clear transitions.',
      blocks: [
        { id: 'l3', code: 'However, switching tools mid-quarter would slow our current release.', comment: 'Introduce contrast' },
        { id: 'l1', code: 'Many teams are excited about the new AI editor.', comment: 'Open with context' },
        { id: 'l4', code: 'Therefore, let’s run a two-week pilot with one squad first.', comment: 'Conclude with action' },
        { id: 'l2', code: 'Indeed, early benchmarks show a 25% speed boost on boilerplate tasks.', comment: 'Support the opening point' },
      ],
      correctOrder: ['l1', 'l2', 'l3', 'l4'],
    },
    hints: ['Context → Supporting evidence ("Indeed") → Contrast ("However") → Conclusion ("Therefore").'],
    ahaCard: {
      headline: 'Context → Support → Contrast → Conclusion',
      mentalModel: 'Signpost words (`Indeed`, `However`, `Therefore`) tell your listener where your argument is turning before you get there.',
      whenToUse: 'Essays, proposals, interviews, and persuasive speaking.',
    },
  },
  {
    id: 'en-6-idioms-nuance',
    trackId: 'english',
    tier: 'advanced',
    order: 6,
    title: 'Natural Idioms & Hedging Nuance',
    subtitle: 'Sound diplomatic, confident, and idiomatic in real conversations',
    estimatedMinutes: 4,
    xpReward: 200,
    lesson: [
      {
        title: 'Softening Strong Opinions (Hedging)',
        badge: 'C1/C2 Fluency',
        body: 'Saying *"That’s wrong"* sounds blunt. Fluent speakers hedge gracefully: *"I see where you’re coming from, though I wonder if…"* or *"That makes sense on paper, yet in practice…"*',
        takeaway: 'Acknowledge first, then pivot with `though`, `however`, or `I wonder if`.',
      },
    ],
    game: {
      engine: 'algo-stepper',
      goal: 'Decode and apply two natural English idioms in context.',
      complexityBadge: 'C1 Fluency',
      steps: [
        {
          visualTitle: 'Colleague says: "Let’s not reinvent the wheel — there’s an open-source library."',
          items: [{ label: 'Idiom', value: 'Reinvent the wheel', state: 'active' }],
          question: 'What does "reinvent the wheel" mean?',
          options: [
            { id: 'dup', label: 'Waste time building something that already exists and works well', detail: 'Exact meaning!' },
            { id: 'innov', label: 'Invent a brand-new breakthrough product', detail: 'Actually the opposite!' },
          ],
          correctOptionId: 'dup',
          explanation: 'Correct! Don’t rebuild from scratch what is already solved.',
        },
        {
          visualTitle: 'Friend says: "I’m on the fence about taking that remote job."',
          items: [{ label: 'Idiom', value: 'On the fence', state: 'highlight' }],
          question: 'What does "on the fence" mean?',
          options: [
            { id: 'undecided', label: 'Undecided — weighing both sides', detail: 'Exact!' },
            { id: 'rejected', label: 'Already turned down the offer', detail: 'Incorrect — still deciding' },
          ],
          correctOptionId: 'undecided',
          explanation: 'Spot on! Sitting on the fence = not yet committed to either side.',
        },
      ],
    },
    hints: ['Think visually: sitting on top of a fence means you haven’t jumped to either side yet.'],
    ahaCard: {
      headline: 'Idioms Paint Pictures; Hedging Builds Rapport',
      mentalModel: 'Use idioms naturally when they fit the moment, and acknowledge before disagreeing.',
      whenToUse: 'Networking, cross-cultural teamwork, and senior conversations.',
    },
  },
];
