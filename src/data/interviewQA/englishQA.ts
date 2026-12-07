import { InterviewQA } from '@/types/curriculum';

export const ENGLISH_QA: Record<string, InterviewQA[]> = {
  /* ===================== CORE ENGLISH (6) ===================== */
  'en-1-core-tenses': [
    {
      question: 'In a job interview, should you say "I worked with Java for 5 years" or "I have worked with Java for 5 years"?',
      answer:
        'If you STILL use Java today, say **"I have worked with Java for 5 years"** (Present Perfect connects past to now). Say **"I worked with PHP for 2 years"** (Past Simple) only for a technology you stopped using in a past job.',
    },
    {
      question: 'When do you use Past Perfect ("had deployed") in storytelling or incident reviews?',
      answer:
        'When describing TWO past events and showing which happened FIRST: *"By the time the alert fired, the canary **had already rolled back** automatically."* Use Past Simple for the later event.',
    },
  ],
  'en-2-prepositions': [
    {
      question: 'Which preposition is right for deadlines: "by Friday" vs. "until Friday"?',
      answer:
        '**"by Friday"** = deadline (submit at any time on or before Friday: *"I’ll finish the PR by Friday"*). **"until Friday"** = continuous duration up to Friday (*"I’m on vacation until Friday"*).',
    },
    {
      question: 'Should you say "in the meeting" or "at the meeting" / "on the call"?',
      answer:
        'Say **"on a call / on Zoom"** (phone/video calls take `on`), **"in a meeting"** (participating inside the session), and **"at the conference"** (location/event point).',
    },
  ],
  'en-3-phrasal-verbs': [
    {
      question: 'What is the difference between "follow up on" and "look into" in workplace English?',
      answer:
        '**"look into"** = investigate a problem (*"I’ll look into the latency spike"*). **"follow up on"** = check back on an earlier request or action item (*"Let me follow up on the security review"*).',
    },
    {
      question: 'Why do native speakers say "turn it off" instead of "turn off it"?',
      answer:
        'With separable phrasal verbs, pronouns (`it`, `them`, `me`) MUST go in the middle: **"figure it out"**, **"put it off"**, **"bring it up"** — never *"figure out it"*!',
    },
  ],
  'en-4-conditionals': [
    {
      question: 'How do you sound polite and natural when proposing an idea using the 2nd Conditional?',
      answer:
        'Use `If we + Past, we could/would...`: *"If we **cached** that query in Redis, we **could** cut latency by 80%."* It sounds collaborative rather than pushy!',
    },
    {
      question: 'What is a Mixed Conditional and when do engineers use it?',
      answer:
        'Connecting a past decision to a present result: *"If we **had added** an index last month (past), the dashboard **would be** fast today (now)."*',
    },
  ],
  'en-5-linking-flow': [
    {
      question: 'Fix this common mistake: "Despite it was complex, we shipped on time."',
      answer:
        '`Despite` cannot take a full clause (`it was`). Either say **"Despite the complexity, we shipped on time"** (`Despite + noun`) OR **"Although it was complex, we shipped on time"** (`Although + subject + verb`).',
    },
    {
      question: 'What are 3 crisp transitions to structure a 2-minute spoken answer?',
      answer:
        'Use signposts: **"First / To start with…"** → **"On the other hand / That said…"** (contrast) → **"As a result / Ultimately…"** (impact/conclusion).',
    },
  ],
  'en-6-idioms-nuance': [
    {
      question: 'How do you disagree with a senior leader in English without sounding confrontational?',
      answer:
        'Use Validate + Hedge + Question: *"That’s a great point about speed. One concern I have is migration risk — could we pilot it on 5% of traffic first?"*',
    },
    {
      question: 'What do the common workplace idioms "ballpark figure" and "move the needle" mean?',
      answer:
        '**"ballpark figure"** = rough estimate (*"Can you give me a ballpark timeline?"*). **"move the needle"** = make a noticeable, meaningful impact on a key metric.',
    },
  ],

  /* ===================== BUSINESS ENGLISH (6) ===================== */
  'biz-1-executive-email': [
    {
      question: 'Why does "Please let me know your thoughts" often lead to slow or ignored emails?',
      answer:
        'It puts cognitive load on a busy reader! Replace vague sign-offs with a specific, low-friction CTA: *"Please reply Approved by Thu 3pm, or flag any blockers so we can adjust before Friday’s release."*',
    },
    {
      question: 'How do you politely follow up when someone hasn’t replied to your email after 3 days?',
      answer:
        'Avoid passive-aggressive *"Per my last email"*. Say: *"Hi Sam — just bumping this to the top of your inbox. Still hoping to get your sign-off by Thursday so we stay on track for launch!"*',
    },
  ],
  'biz-2-meetings': [
    {
      question: 'How do you politely steer a rambling meeting back to the agenda?',
      answer:
        'Say: *"That’s an important topic — in the interest of time, could we park that for a follow-up and wrap up our decision on Q3 scope first?"*',
    },
    {
      question: 'What should you say if you are put on the spot and don’t know the answer in a live meeting?',
      answer:
        'Never guess fake numbers! Say confidently: *"I don’t have the exact figure in front of me — I’ll verify it right after this call and drop the confirmed numbers in Slack by 2 PM."*',
    },
  ],
  'biz-3-polite-pushback': [
    {
      question: 'How do you push back on an urgent ad-hoc request from another team when your sprint is full?',
      answer:
        'Make trade-offs visible: *"I’d love to help with X. Right now I’m committed to shipping Y by Friday — if X is higher priority, let’s align with [Manager/PM] on sliding Y to next Tuesday."*',
    },
    {
      question: 'Why is "we" better than "you" during a tense stakeholder disagreement?',
      answer:
        '"You changed the scope" triggers defensiveness; *"With the added scope, how should we prioritize Friday’s release?"* frames both sides as partners solving a shared problem.',
    },
  ],
  'biz-4-presentations': [
    {
      question: 'How do you handle a tough Q&A interruption mid-presentation without losing control?',
      answer:
        'Acknowledge warmly: *"Great question — I actually cover the cost breakdown on slide 5. Mind if I walk through that in two minutes, and if it doesn’t fully answer it, we’ll dive deeper right there?"*',
    },
    {
      question: 'What is the "Pyramid Principle" (McKinsey) for executive communication?',
      answer:
        'Start with the single governing recommendation at the top, supported by 3 key arguments, backed by data underneath — never build up like a mystery novel!',
    },
  ],
  'biz-5-negotiation': [
    {
      question: 'In a salary negotiation, what is a strong English response when asked "What are your salary expectations?"',
      answer:
        'Research market bands first, anchor near the top of your target range, and frame around total impact: *"Based on my 6 years leading distributed Java/AWS systems and market benchmarks for this scope, I’m targeting $X–$Y total comp, and I’m open to discussing the full package."*',
    },
    {
      question: 'What does BATNA mean in negotiation?',
      answer:
        '**Best Alternative To a Negotiated Agreement** — your walk-away option. Knowing your BATNA gives you calm confidence and prevents accepting bad deals under pressure.',
    },
  ],
  'biz-6-stakeholder-alignment': [
    {
      question: 'When should you escalate a project risk to leadership?',
      answer:
        'The moment a risk threatens a committed date or SLA — never wait until the day before launch! Bring the risk + impact + 2 proposed mitigation options so leadership can unblock you early.',
    },
    {
      question: 'What makes a Red/Amber/Green (RAG) status update truly executive-ready?',
      answer:
        'Never mark a slipping project "Green" (watermelon status: green outside, red inside). Marking "Amber" early with a concrete path back to Green earns massive executive trust.',
    },
  ],

  /* ===================== ENGLISH FOR IT GUYS (6) ===================== */
  'it-1-daily-standup': [
    {
      question: 'How do you give a confident standup update when you spent all of yesterday debugging and haven’t fixed the bug yet?',
      answer:
        'Show progress & hypotheses, not silence: *"Yesterday I isolated the timeout to the connection pool under load and ruled out Redis. Today I’m testing a HikariCP pool fix on staging — if it’s still reproducing by noon, I’d love to pair with Priya for 15 minutes."*',
    },
    {
      question: 'What does "let’s take this offline" mean in remote tech teams?',
      answer:
        'It does NOT mean turning off Wi-Fi! It means moving a detailed 2-person discussion out of the group meeting so everyone else gets their time back.',
    },
  ],
  'it-2-pr-commits': [
    {
      question: 'What does "LGTM" mean, and when should you add a short comment with it?',
      answer:
        '**Looks Good To Me** (PR approved). Adding 1 specific line (*"LGTM — nice catch adding the composite index and unit test for null inputs!"*) shows you actually reviewed it carefully and builds team morale.',
    },
    {
      question: 'How do you ask for a fast PR review in Slack without annoying teammates?',
      answer:
        'Include size, context, and urgency: *"Hey team — small 60-line PR fixing the checkout NPE (tests passing). Blocking tomorrow’s release; would appreciate a quick review when you have 5 mins: <link>"*.',
    },
  ],
  'it-3-code-review': [
    {
      question: 'How should you respond when a reviewer leaves a harsh or confusing comment on your PR?',
      answer:
        'Assume good intent and stay curious: *"Thanks for flagging this! I chose approach A to avoid lock contention — could you share how approach B handles concurrent retries, or should we hop on a 5-min huddle?"*',
    },
    {
      question: 'What is the Conventional Comments standard (`nit:`, `suggestion:`, `issue:`, `question:`)?',
      answer:
        'Prefixing every review comment with a clear label removes tone ambiguity across cultures and immediately tells the author whether a change is mandatory (`issue:`/`blocker:`) or optional (`nit:`).',
    },
  ],
  'it-4-architecture-tradeoffs': [
    {
      question: 'What 5 power phrases make you sound like a Staff Engineer in design reviews?',
      answer:
        '(1) *"At the trade-off of…"* (2) *"To limit the blast radius…"* (3) *"Our primary bottleneck here is…"* (4) *"Given our read/write ratio…"* (5) *"What would need to be true for us to revisit this decision?"*',
    },
    {
      question: 'How do you handle a design review when two senior engineers strongly disagree on SQL vs. NoSQL?',
      answer:
        'Anchor back to requirements & numbers: *"Let’s list our 3 non-negotiable access patterns and consistency needs on the board and score both options against them."*',
    },
  ],
  'it-5-incident-war-room': [
    {
      question: 'What is the difference between a Blameless Postmortem and avoiding accountability?',
      answer:
        'Blameless does NOT mean zero accountability — it means assuming engineers acted with the best info they had, and holding the **system** accountable by adding automated guardrails (canary rollback, CI checks, feature flags) so no human mistake can cause an outage again.',
    },
    {
      question: 'How do you phrase a customer-facing Status Page update during an active outage?',
      answer:
        'Keep it clear, calm, and jargon-free: *"We are investigating elevated checkout errors affecting some users. Our team has identified the issue and is rolling out a fix now. Next update in 15 minutes."*',
    },
  ],
  'it-6-tech-interview': [
    {
      question: 'What should you say if you get stuck for 30 seconds during a live coding interview?',
      answer:
        'Don’t freeze in silence! Think aloud: *"I’m thinking through two angles: a HashMap gives O(n) lookup, or sorting first lets me use Two Pointers. Let me test the HashMap idea on a small example `[2, 7, 11]`."* Interviewers often give helpful hints when they can hear your reasoning!',
    },
    {
      question: 'What is a great question to ask the interviewer at the end of a Senior Engineer interview?',
      answer:
        'Show engineering maturity: *"What is the biggest technical bottleneck or architectural challenge the team is tackling over the next 6 months, and what does success look like in the first 90 days?"*',
    },
  ],
};
