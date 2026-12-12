import { Level } from '@/types/curriculum';

export const AWS_CLOUD_LEVELS: Level[] = [
  {
    id: 'aws-1-iam-s3',
    trackId: 'aws-cloud',
    tier: 'basic',
    order: 1,
    title: 'IAM Least Privilege & S3 Security',
    subtitle: 'Lock down cloud permissions so one leaked key never exposes everything',
    estimatedMinutes: 4,
    xpReward: 100,
    lesson: [
      {
        title: 'Principle of Least Privilege',
        badge: 'AWS Security 101',
        body: 'IAM Policies define Who (Principal) can do What (Action) on Which Resource (ARN). Never attach `Action: "*"` or `Resource: "*"` to an application role — grant only the exact actions (e.g., `s3:GetObject`) on the exact bucket.',
        diagram: {
          nodes: [
            { id: 'r', label: 'App IAM Role', sub: 'Short-lived credentials', tone: 'blue' },
            { id: 'p', label: 'Scoped Policy', sub: 'Only s3:GetObject on /reports/*', tone: 'emerald' },
            { id: 's3', label: 'Private S3 Bucket', sub: 'Block Public Access = ON', tone: 'amber' },
          ],
          flow: 'Use IAM Roles (temporary tokens) instead of hardcoded Access Keys!',
        },
        pitfall: 'Making an S3 bucket public or committing `AWS_SECRET_ACCESS_KEY` to Git is the #1 cause of cloud breaches.',
        takeaway: 'Grant minimum Actions + specific Resource ARNs + Block Public Access on S3.',
      },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'debug',
      language: 'AWS IAM JSON',
      prompt:
        'A read-only report viewer service was accidentally given admin access to EVERY AWS service! Click the overly permissive line and apply Least Privilege.',
      lines: [
        { num: 1, code: '{' },
        { num: 2, code: '  "Effect": "Allow",' },
        { num: 3, code: '  "Action": "*",' },
        { num: 4, code: '  "Resource": "arn:aws:s3:::corp-reports/*"' },
        { num: 5, code: '}' },
      ],
      bugLineNum: 3,
      fixes: [
        {
          id: 'least',
          code: '"Action": ["s3:GetObject"],',
          explanation: 'Perfect! The viewer can ONLY read objects in corp-reports and cannot delete or modify anything.',
        },
        {
          id: 's3all',
          code: '"Action": ["s3:*"],',
          explanation: 'Still allows `s3:DeleteBucket` and `s3:PutBucketPolicy` — too dangerous for a read-only viewer!',
        },
        {
          id: 'deny',
          code: '"Effect": "Deny",',
          explanation: 'That would block the viewer from reading reports completely.',
        },
      ],
      correctFixId: 'least',
    },
    hints: ['Look at line 3: `"Action": "*"` grants every action in AWS!'],
    ahaCard: {
      headline: 'Least Privilege = Exact Action + Exact ARN',
      mentalModel: 'Give every IAM Role a hotel keycard for ONE room, never the master key for the whole building.',
      whenToUse: 'Every Lambda execution role, EC2 instance profile, and CI/CD deploy role.',
    },
  },
  {
    id: 'aws-2-vpc-subnets',
    trackId: 'aws-cloud',
    tier: 'basic',
    order: 2,
    title: 'VPC Networking: Public vs. Private Subnets',
    subtitle: 'Keep databases invisible to the public internet',
    estimatedMinutes: 5,
    xpReward: 100,
    lesson: [
      {
        title: 'Defense in Depth Inside a VPC',
        badge: 'AWS Networking',
        body: 'A Public Subnet has a route to an Internet Gateway (IGW) — place your Load Balancer (ALB) and NAT Gateway here. A Private Subnet has NO direct inbound internet route — place your App Servers and RDS Databases here!',
        diagram: {
          nodes: [
            { id: 'igw', label: 'Internet Gateway', sub: 'Public entry', tone: 'blue' },
            { id: 'pub', label: 'Public Subnet', sub: 'ALB + NAT Gateway', tone: 'amber' },
            { id: 'prv', label: 'Private Subnet', sub: 'App + RDS (No Public IP)', tone: 'emerald' },
          ],
          flow: 'Internet → IGW → ALB (Public) → App (Private) → RDS (Private)',
        },
        takeaway: 'Never put RDS Databases in a Public Subnet. Route traffic through an ALB in the Public Subnet.',
      },
    ],
    game: {
      engine: 'canvas-sim',
      scenario:
        'Deploy a secure 3-tier web app in AWS VPC with ≥ 99.9% availability, ≤ 70ms latency, ≥ 600 req/s, and NO public database exposure, within $320/mo.',
      baseMetrics: { latencyMs: 140, throughputRps: 150, availabilityPct: 97.5, cost: 60 },
      targets: { maxLatencyMs: 70, minThroughputRps: 600, minAvailabilityPct: 99.9, maxCost: 320 },
      maxNodes: 4,
      requiredNodeIds: ['alb', 'priv-app', 'priv-rds'],
      forbiddenNodeIds: ['pub-rds'],
      flowLabels: ['IGW', 'ALB (Public)', 'App (Private)', 'RDS Multi-AZ (Private)'],
      availableNodes: [
        {
          id: 'alb',
          label: 'ALB (Public Subnet)',
          category: 'Public Subnet',
          icon: 'globe',
          cost: 35,
          latencyDelta: -20,
          throughputBonus: 300,
          availabilityBonus: 1.0,
          description: 'Terminates HTTPS in public subnet & forwards to private app tier.',
        },
        {
          id: 'priv-app',
          label: 'EC2/ECS App (Private Subnets ×2 AZ)',
          category: 'Private Subnet',
          icon: 'server',
          cost: 110,
          latencyDelta: -40,
          throughputBonus: 350,
          availabilityBonus: 0.9,
          description: 'App instances hidden from public internet across 2 AZs.',
        },
        {
          id: 'priv-rds',
          label: 'RDS Multi-AZ (Private Subnet)',
          category: 'Private DB',
          icon: 'db',
          cost: 100,
          latencyDelta: -20,
          throughputBonus: 100,
          availabilityBonus: 0.55,
          description: 'Private database with automatic standby failover.',
        },
        {
          id: 'pub-rds',
          label: 'Publicly Accessible RDS',
          category: 'Anti-Pattern',
          icon: 'db',
          cost: 60,
          latencyDelta: -10,
          throughputBonus: 100,
          availabilityBonus: 0.1,
          description: 'Exposes port 5432 directly to the entire internet!',
        },
      ],
    },
    hints: [
      'Avoid Publicly Accessible RDS — it is a severe security anti-pattern.',
      'Combine ALB (Public) + App (Private ×2 AZ) + RDS Multi-AZ (Private).',
    ],
    ahaCard: {
      headline: 'Public Subnet = Edge/ALB · Private Subnet = App & DB',
      mentalModel: 'Put only the front door (ALB) on the street; keep the vault (Database) locked in the back room.',
      whenToUse: 'Every production AWS VPC architecture.',
    },
  },
  {
    id: 'aws-3-serverless',
    trackId: 'aws-cloud',
    tier: 'intermediate',
    order: 3,
    title: 'Serverless API: API GW + Lambda + DynamoDB',
    subtitle: 'Scale from 0 to 10,000 req/s and pay $0 when idle',
    estimatedMinutes: 5,
    xpReward: 150,
    lesson: [
      {
        title: 'Event-Driven Pay-Per-Use Compute',
        badge: 'AWS Serverless',
        body: 'With API Gateway + AWS Lambda + DynamoDB (On-Demand), AWS manages servers, patching, and auto-scaling. You pay only per millisecond of execution and per read/write request.',
        diagram: {
          nodes: [
            { id: 'gw', label: 'API Gateway', sub: 'Auth + Throttling', tone: 'violet' },
            { id: 'lm', label: 'AWS Lambda', sub: 'Auto-scales per request', tone: 'amber' },
            { id: 'ddb', label: 'DynamoDB', sub: 'Single-digit ms NoSQL', tone: 'emerald' },
          ],
          flow: 'Zero idle cost · Instant burst scaling · Watch out for cold starts & connection pooling',
        },
        pitfall: 'Creating a new SQL connection inside every Lambda invocation exhausts RDS connections! Use DynamoDB or RDS Proxy.',
        takeaway: 'Serverless shines for bursty, unpredictable, or event-driven workloads.',
      },
    ],
    game: {
      engine: 'canvas-sim',
      scenario:
        'Build a bursty webhook receiver that sits idle 90% of the day but spikes to 1,500 req/s! Hit ≤ 50ms latency, ≥ 1500 req/s, ≥ 99.9% availability for ≤ $120/mo.',
      baseMetrics: { latencyMs: 120, throughputRps: 50, availabilityPct: 98.0, cost: 10 },
      targets: { maxLatencyMs: 50, minThroughputRps: 1500, minAvailabilityPct: 99.9, maxCost: 120 },
      maxNodes: 3,
      requiredNodeIds: ['apigw', 'lambda', 'ddb'],
      flowLabels: ['Webhooks', 'API Gateway', 'Lambda', 'DynamoDB'],
      availableNodes: [
        {
          id: 'apigw',
          label: 'Amazon API Gateway',
          category: 'Ingress',
          icon: 'globe',
          cost: 20,
          latencyDelta: -20,
          throughputBonus: 500,
          availabilityBonus: 0.9,
          description: 'Managed HTTPS ingress with auth & burst throttling.',
        },
        {
          id: 'lambda',
          label: 'AWS Lambda Functions',
          category: 'Serverless',
          icon: 'cpu',
          cost: 35,
          latencyDelta: -30,
          throughputBonus: 700,
          availabilityBonus: 0.6,
          description: 'Spins up concurrent executions on demand; $0 when idle.',
        },
        {
          id: 'ddb',
          label: 'DynamoDB On-Demand',
          category: 'NoSQL',
          icon: 'db',
          cost: 40,
          latencyDelta: -35,
          throughputBonus: 500,
          availabilityBonus: 0.45,
          description: 'Managed key-value store with single-digit ms latency.',
        },
        {
          id: 'ec2-idle',
          label: '10 Always-On EC2 Instances',
          category: 'Overprovisioned',
          icon: 'server',
          cost: 280,
          latencyDelta: -20,
          throughputBonus: 1000,
          availabilityBonus: 0.5,
          description: 'Burns $280/mo even while idle 90% of the day!',
        },
      ],
    },
    hints: ['Pick the Serverless trio: API Gateway + Lambda + DynamoDB On-Demand (total cost $105!).'],
    ahaCard: {
      headline: 'Serverless = Pay for Execution, Not Idle Servers',
      mentalModel: 'API GW routes → Lambda computes → DynamoDB persists in single-digit milliseconds.',
      whenToUse: 'Webhooks, spiky APIs, scheduled jobs, S3 file processors, and MVPs.',
    },
  },
  {
    id: 'aws-4-autoscaling',
    trackId: 'aws-cloud',
    tier: 'intermediate',
    order: 4,
    title: 'Auto Scaling Groups & Health Checks',
    subtitle: 'Self-healing compute that grows on demand and shrinks to save money',
    estimatedMinutes: 4,
    xpReward: 150,
    lesson: [
      {
        title: 'Target Tracking Scaling Policies',
        badge: 'Elasticity',
        body: 'An Auto Scaling Group (ASG) maintains desired capacity across multiple Availability Zones. With a Target Tracking policy (e.g., keep average CPU at 60%), AWS automatically adds instances during spikes and terminates them when traffic drops.',
        takeaway: 'Always configure ALB Health Checks on your ASG so crashed app processes get replaced automatically.',
      },
    ],
    game: {
      engine: 'ops-sim',
      subMode: 'incident',
      alertTitle: 'Black Friday Spike: CPU at 98%, P99 Latency 4.2s, ASG Not Scaling',
      severity: 'SEV-1',
      metrics: [
        { label: 'Avg CPU', value: '98%', status: 'crit' },
        { label: 'Running EC2', value: '4 / 4 (Max=4!)', status: 'crit' },
        { label: 'P99 Latency', value: '4,200ms', status: 'crit' },
        { label: 'Error Rate', value: '12% 504s', status: 'crit' },
      ],
      logs: [
        '[WARN] CloudWatch Alarm "HighCPU > 65%" triggered',
        '[ERROR] AutoScaling: Desired capacity 4 already equals MaxSize 4. Cannot scale out.',
      ],
      question: 'What action lets the Auto Scaling Group absorb the spike immediately?',
      actions: [
        {
          id: 'max',
          label: 'Raise ASG MaxSize to 20 & Attach Target Tracking (CPU 60%)',
          command: 'aws autoscaling update-auto-scaling-group --max-size 20 --target-cpu 60',
          outcome: 'ASG launches 8 new instances across 3 AZs! CPU drops to 48% and P99 latency returns to 90ms.',
        },
        {
          id: 'min',
          label: 'Lower ASG MinSize to 1',
          command: 'aws autoscaling update-auto-scaling-group --min-size 1',
          outcome: 'Doesn’t help at all during a traffic spike — MaxSize is still capping capacity at 4.',
        },
        {
          id: 'ssh',
          label: 'SSH into 1 EC2 and Restart Nginx',
          command: 'ssh ec2-user@10.0.1.5 "sudo systemctl restart nginx"',
          outcome: 'Drops live connections and makes the remaining 3 servers even more overloaded.',
        },
      ],
      correctActionId: 'max',
    },
    hints: ['Check the log line: `Desired capacity 4 already equals MaxSize 4`.'],
    ahaCard: {
      headline: 'Check Your ASG MaxSize Before Launch Day',
      mentalModel: 'Target Tracking handles scaling automatically — as long as MaxSize gives it headroom to grow.',
      whenToUse: 'Any EC2, ECS, or EKS production workload with variable daily/seasonal traffic.',
    },
  },
  {
    id: 'aws-5-cloudfront-failover',
    trackId: 'aws-cloud',
    tier: 'advanced',
    order: 5,
    title: 'CloudFront + S3 Origin Access Control',
    subtitle: 'Serve global static apps fast & privately with zero public bucket exposure',
    estimatedMinutes: 4,
    xpReward: 200,
    lesson: [
      {
        title: 'Private S3 + CloudFront OAC',
        badge: 'AWS Edge',
        body: 'Never expose an S3 bucket directly to the internet for static hosting. Keep S3 100% private and use CloudFront with Origin Access Control (OAC) so ONLY CloudFront can read from S3 while caching globally with HTTPS.',
        diagram: {
          nodes: [
            { id: 'u', label: 'Global Browser', sub: 'HTTPS TLS 1.3', tone: 'blue' },
            { id: 'cf', label: 'CloudFront Edge', sub: 'Signed OAC request', tone: 'violet' },
            { id: 's3', label: 'Private S3 Bucket', sub: 'Block Public Access ON', tone: 'emerald' },
          ],
          flow: 'Fast global edge caching + HTTPS + private S3 bucket',
        },
        takeaway: 'CloudFront + OAC + Private S3 is the gold standard for static sites & media delivery on AWS.',
      },
    ],
    game: {
      engine: 'ops-sim',
      subMode: 'pipeline',
      prompt: 'Order the steps to deploy a static Next.js site (`out/`) securely to AWS S3 + CloudFront.',
      context: 'Zero downtime and instant cache refresh for users.',
      stages: [
        { id: 'a3', label: 'Sync Static `out/` to Private S3', command: 'aws s3 sync ./out s3://devquest-web --delete', durationSec: 8 },
        { id: 'a1', label: 'Build Static Next.js Export', command: 'npm run build', durationSec: 22 },
        { id: 'a4', label: 'Invalidate CloudFront Edge Cache', command: 'aws cloudfront create-invalidation --paths "/*"', durationSec: 5 },
        { id: 'a2', label: 'Verify S3 Public Access Blocked & OAC Active', command: 'aws s3api get-public-access-block --bucket devquest-web', durationSec: 2 },
      ],
      correctOrder: ['a1', 'a2', 'a3', 'a4'],
      successOutput: [
        'Next.js static export generated ./out (45 static routes)',
        'Security check passed: BlockPublicAcls=true, OAC enabled',
        'Synced 112 files to s3://devquest-web',
        'CloudFront invalidation complete — live worldwide!',
      ],
    },
    hints: ['Build first, verify bucket security, upload `out/` to S3, then invalidate CloudFront cache last.'],
    ahaCard: {
      headline: 'Private S3 + CloudFront OAC = Fast & Secure Static Hosting',
      mentalModel: 'CloudFront is the only guest allowed through S3’s back door; users talk only to CloudFront.',
      whenToUse: 'Next.js static exports, SPAs, images, and downloadable assets.',
    },
  },
  {
    id: 'aws-6-cost-well-architected',
    trackId: 'aws-cloud',
    tier: 'advanced',
    order: 6,
    title: 'Well-Architected Cost & Resilience',
    subtitle: 'Cut AWS bills 60% using S3 Lifecycle, Spot/Savings Plans & VPC Endpoints',
    estimatedMinutes: 5,
    xpReward: 200,
    lesson: [
      {
        title: 'Stop Paying Hidden NAT Gateway Taxes',
        badge: 'FinOps & AWS',
        body: 'Routing massive S3 or DynamoDB traffic from Private Subnets through a NAT Gateway charges $0.045/GB! Adding a FREE **VPC Gateway Endpoint** routes S3/DynamoDB traffic privately inside AWS for $0 data processing fees.',
        diagram: {
          nodes: [
            { id: 'app', label: 'Private EC2/ECS', sub: '100 TB/mo to S3', tone: 'blue' },
            { id: 'vpce', label: 'S3 Gateway Endpoint', sub: 'FREE! Private AWS backbone', tone: 'emerald' },
            { id: 's3', label: 'Amazon S3', sub: 'Lifecycle → Glacier after 90d', tone: 'amber' },
          ],
          flow: 'Bypass NAT Gateway for S3/DynamoDB → save thousands/month + lower latency',
        },
        takeaway: 'Always attach FREE S3 & DynamoDB Gateway Endpoints to private subnets and set S3 Lifecycle rules.',
      },
    ],
    game: {
      engine: 'ops-sim',
      subMode: 'incident',
      alertTitle: 'Monthly AWS Bill Spiked by +$4,800 on NAT Gateway Data Processing',
      severity: 'SEV-2',
      metrics: [
        { label: 'NAT GW Spend', value: '$4,800/mo', status: 'crit' },
        { label: 'Top Destination', value: 's3.us-east-1.amazonaws.com', status: 'warn' },
        { label: 'S3 Traffic', value: '106 TB/mo', status: 'warn' },
        { label: 'App Health', value: '100% OK', status: 'ok' },
      ],
      logs: [
        '[WARN] VPC Flow Logs: 99% of NAT Gateway egress goes to Amazon S3 IP ranges',
        '[INFO] Private route table has no S3 Gateway VPC Endpoint configured',
      ],
      question: 'Which zero-downtime AWS change immediately drops that $4,800 NAT charge to $0?',
      actions: [
        {
          id: 'vpce',
          label: 'Create a Free S3 Gateway VPC Endpoint on Private Route Tables',
          command: 'aws ec2 create-vpc-endpoint --vpc-endpoint-type Gateway --service-name com.amazonaws.us-east-1.s3',
          outcome: 'S3 traffic now bypasses NAT Gateway completely! $4,800/mo saved with zero downtime and lower latency.',
        },
        {
          id: 'del-nat',
          label: 'Delete the NAT Gateway Completely',
          command: 'aws ec2 delete-nat-gateway',
          outcome: 'Breaks all outbound calls to third-party APIs like Stripe and GitHub!',
        },
        {
          id: 'pub-ec2',
          label: 'Move All Private Servers into Public Subnets',
          command: 'aws ec2 modify-subnet-attribute --map-public-ip-on-launch',
          outcome: 'Huge security regression — exposes internal compute directly to the internet!',
        },
      ],
      correctActionId: 'vpce',
    },
    hints: ['AWS provides FREE Gateway VPC Endpoints specifically for S3 and DynamoDB.'],
    ahaCard: {
      headline: 'Never Pay NAT Gateway Tax for S3 or DynamoDB',
      mentalModel: 'S3 & DynamoDB Gateway Endpoints are free, faster, and keep traffic off the public internet.',
      whenToUse: 'Every AWS VPC that reads/writes S3 or DynamoDB from private subnets.',
    },
  },
  {
    id: 'aws-7-dynamodb-single-table',
    trackId: 'aws-cloud',
    tier: 'intermediate',
    order: 7,
    title: 'DynamoDB Internals: Partition Keys, GSIs & Hot Partitions',
    subtitle: 'Design single-digit-ms access patterns without triggering `ProvisionedThroughputExceeded`',
    estimatedMinutes: 6,
    xpReward: 175,
    lesson: [
      {
        title: 'How DynamoDB Actually Partitions Data Under the Hood',
        badge: 'AWS Database Specialty',
        body: 'Each physical DynamoDB partition has a **hard hardware ceiling**: **1,000 WCU (1KB writes/sec)**, **3,000 RCU (4KB reads/sec)**, and **10 GB storage** — *even when using On-Demand mode*! DynamoDB hashes your **Partition Key (`PK`)** to pick a physical node and sorts items sharing a `PK` on disk by **Sort Key (`SK`)** in a B-Tree:\n• **`Query(PK = "USER#42", SK begins_with "ORDER#2026")`**: Instant single-partition range seek (`<5ms`).\n• **`Scan`**: Reads every single physical partition across the entire table — burns RCU budget and tanks latency!',
        diagram: {
          nodes: [
            {
              id: 'pk',
              label: 'Partition Key (PK)',
              sub: 'Hash → Physical Node',
              tone: 'amber',
              metric: 'Max 1k WCU / 3k RCU per PK',
              details: 'Low-cardinality PKs like `status = "PENDING"` funnel 100% of traffic onto ONE physical partition, causing throttling even if table capacity is 50,000 WCU!',
            },
            {
              id: 'sk',
              label: 'Sort Key (SK)',
              sub: 'Sorted B-Tree inside PK',
              tone: 'blue',
              metric: 'begins_with / BETWEEN',
              details: 'Composite SKs (`ORDER#2026-12-01#id_99`) let one `Query` fetch a user profile + latest 20 orders in 1 round-trip (Single-Table Design)!',
            },
            {
              id: 'gsi',
              label: 'Global Secondary Index',
              sub: 'Async projected view',
              tone: 'emerald',
              metric: 'Eventually consistent!',
              details: 'GSIs copy projected attributes asynchronously — if a GSI throttles due to a hot GSI PK, it back-pressures and throttles **base table writes** too!',
            },
          ],
          flow: 'Design DynamoDB from Access Patterns FIRST → Choose high-cardinality PK + hierarchical SK!',
        },
        pitfall: 'If a Global Secondary Index (GSI) uses a low-cardinality Partition Key (like `status = "OPEN"`) and gets throttled, **writes to your main base table ALSO get throttled** due to GSI back-pressure!',
        takeaway: 'Never `Scan` in request paths; avoid low-cardinality PKs (on base table AND GSIs); use write-sharding suffixes (`PK#0..9`) for viral keys.',
      },
      {
        title: 'Anti-Pattern `Scan` vs. Single-Table Composite `PK/SK` Query',
        badge: 'DynamoDB Modeling Lab',
        body: 'Compare a naive relational-style `Scan + FilterExpression` against an idiomatic composite `PK + SK` query:',
        comparison: {
          language: 'typescript',
          badTitle: 'Full-Table Scan + FilterExpression (Bills You for 100% of Scanned Bytes!)',
          badCode: `// TRAP: FilterExpression runs AFTER reading every row off disk!
await ddb.send(new ScanCommand({
  TableName: "Orders",
  FilterExpression: "customerId = :c AND createdAt >= :d",
  ExpressionAttributeValues: { ":c": "u_42", ":d": "2026-01" },
}));`,
          goodTitle: 'Targeted Partition Query (`PK` + `SK begins_with`) — 3ms, Minimal RCU',
          goodCode: `await ddb.send(new QueryCommand({
  TableName: "Commerce",
  KeyConditionExpression: "PK = :pk AND begins_with(SK, :prefix)",
  ExpressionAttributeValues: {
    ":pk": "CUST#u_42",
    ":prefix": "ORDER#2026-",
  },
  ScanIndexForward: false, // Newest orders first
  Limit: 20,
}));`,
          whyItMatters: 'A classic AWS interview trap: `FilterExpression` does **NOT** save Read Capacity Units (RCUs) — DynamoDB bills you for all bytes read BEFORE the filter discards them!',
        },
        quickCheck: {
          question: 'A table has 100 GB of rows. A `Scan` with `FilterExpression` returns 1 matching 1KB item. How much RCU data does AWS bill you for?',
          options: [
            {
              id: '100gb',
              label: 'All 100 GB scanned! `FilterExpression` filters AFTER reading pages from storage',
              why: 'Exact! Only `KeyConditionExpression` inside `Query` restricts what pages DynamoDB reads and bills.',
            },
            {
              id: '1kb',
              label: 'Only 1 KB (0.5 RCU) because only 1 item was returned over the network',
              why: 'Classic trap! `FilterExpression` reduces network payload size, NOT consumed Read Capacity Units.',
            },
          ],
          correctId: '100gb',
        },
        takeaway: '`KeyConditionExpression` saves RCUs & latency; `FilterExpression` only trims network bytes after you already paid for the disk read.',
      },
    ],
    interviewQA: [
      {
        question: 'Your DynamoDB table is in On-Demand mode, yet a flash-sale campaign throws `ProvisionedThroughputExceededException`! How is that possible and how do you fix it?',
        weakAnswer: 'Switch back to Provisioned mode and set WCU to 50,000.',
        answer:
          'Even in On-Demand mode, **a single physical partition caps at 1,000 WCU / 3,000 RCU**! If every vote/order writes to `PK = "CAMPAIGN#BLACK_FRIDAY"`, one hot partition throttles regardless of table-wide capacity. Fix: **Write Sharding** (`PK = "CAMPAIGN#BLACK_FRIDAY#" + rand(0..19)`) for 20,000 WCU headroom, or absorb reads via **DAX / ElastiCache** and buffer burst writes via **SQS / Kinesis**.',
        rubric: [
          'Knew the 1,000 WCU / 3,000 RCU per-partition physical ceiling applies even in On-Demand',
          'Proposed random/calculated suffix Write Sharding across N buckets',
          'Mentioned scatter-gather / DynamoDB Streams aggregation for reads',
        ],
      },
    ],
    references: [
      { label: 'AWS Docs — DynamoDB Partition & Core Components', url: 'https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.Partitions.html' },
      { label: 'Alex DeBrie — The DynamoDB Book / Single-Table Principles', url: 'https://www.alexdebrie.com/posts/dynamodb-single-table/' },
    ],
    game: {
      engine: 'ops-sim',
      subMode: 'incident',
      alertTitle: 'Live TV Poll Melting DynamoDB — 8,500 Writes/s Throttling on On-Demand Table!',
      severity: 'SEV-1',
      metrics: [
        { label: 'Table Mode', value: 'On-Demand', status: 'ok' },
        { label: 'Partition Key', value: 'poll_id = "FINAL_2026"', status: 'crit' },
        { label: 'Write Rate', value: '8,500 writes/s', status: 'crit' },
        { label: 'Throttled Reqs', value: '88% (Cap: 1k/PK)', status: 'crit' },
      ],
      logs: [
        '[ERROR] ProvisionedThroughputExceededException on PartitionKey="FINAL_2026"',
        '[WARN] Single partition receiving 8,500 WCU (physical partition max = 1,000 WCU)',
      ],
      question: 'Which data-model fix scales writes linearly across 16 physical partitions immediately?',
      actions: [
        {
          id: 'shard-pk',
          label: 'Write-Shard Partition Key (`FINAL_2026#0` .. `FINAL_2026#15`) & Aggregate Totals via Streams',
          command: 'pk = `${pollId}#${Math.floor(Math.random() * 16)}` // 16,000 WCU capacity!',
          outcome: 'Throttles drop to 0%! 16 shards provide 16,000 WCU capacity and DynamoDB Streams updates the live tally smoothly.',
        },
        {
          id: 'prov-50k',
          label: 'Switch Table to Provisioned 50,000 WCU Without Changing Partition Key',
          command: 'aws dynamodb update-table --provisioned-throughput WriteCapacityUnits=50000',
          outcome: 'Still throttles at 1,000 WCU because all 8,500 writes still hash to the EXACT same single partition!',
        },
        {
          id: 'dax',
          label: 'Put DynamoDB Accelerator (DAX) in Front of Writes',
          command: 'enable-dax-write-through',
          outcome: 'DAX accelerates cached reads — write-through still hits the same 1,000-WCU hot partition limit!',
        },
      ],
      correctActionId: 'shard-pk',
    },
    hints: ['One Partition Key maxes out at 1,000 WCU — distribute writes across 16 partition keys using a `#0..15` shard suffix!'],
    ahaCard: {
      headline: '1 Partition = 1,000 WCU / 3,000 RCU Ceiling · Shard Viral Keys',
      mentalModel: 'On-Demand removes table capacity planning, NOT single-key physics — spread hot writes with `#0..N` suffixes.',
      whenToUse: 'Flash sales, live voting, IoT gateways, and multi-tenant SaaS tables on DynamoDB.',
    },
  },
  {
    id: 'aws-8-sqs-sns-eventbridge',
    trackId: 'aws-cloud',
    tier: 'advanced',
    order: 8,
    title: 'AWS Event-Driven Messaging: SQS vs. SNS vs. EventBridge vs. Kinesis',
    subtitle: 'Pick the exact AWS messaging primitive for fan-out, content filtering, FIFO & replay',
    estimatedMinutes: 6,
    xpReward: 200,
    lesson: [
      {
        title: 'The Classic AWS Architect Question: SQS vs. SNS vs. EventBridge vs. Kinesis',
        badge: 'AWS Solutions Architect Pro',
        body: 'AWS interviews love testing nuanced trade-offs across its 4 messaging services:\n• **SQS (Queue — Pull)**: 1-to-1 buffered worker queue with visibility timeout + DLQ. (`SQS FIFO` adds strict `MessageGroupId` ordering & 5-min dedup).\n• **SNS (Pub/Sub — Push)**: High-throughput 1-to-many fan-out. Classic pattern: **SNS Topic → multiple SQS Queues** (Billing Queue, Email Queue, Warehouse Queue) so each subscriber buffers & retries independently!\n• **EventBridge (Serverless Event Bus)**: Content-based JSON rule routing across 20+ targets, SaaS partners (Stripe/Auth0), and **Archive & Event Replay**!\n• **Kinesis Data Streams**: Sharded real-time streaming log (like managed Kafka) with multi-consumer replay & 24h–365d retention.',
        diagram: {
          nodes: [
            {
              id: 'sns',
              label: 'SNS Topic (Fan-Out)',
              sub: '1 publish → N subscribers',
              tone: 'violet',
              metric: 'Push · Millions/s',
              details: 'SNS itself does NOT buffer messages if a downstream HTTP service is down for days — subscribe SQS queues to SNS for durability!',
            },
            {
              id: 'sqs',
              label: 'SQS Queues + DLQ',
              sub: 'Durable pull buffer per service',
              tone: 'amber',
              metric: 'Up to 14d retention',
              details: 'Visibility Timeout hides an in-flight message while a worker processes it; always set `VisibilityTimeout >= 6 × Lambda timeout`!',
            },
            {
              id: 'eb',
              label: 'Amazon EventBridge',
              sub: 'JSON schema routing + Replay',
              tone: 'emerald',
              metric: 'Cross-account / SaaS bus',
              details: 'Routes deep nested JSON payloads (`detail.amount > 10000`) to specific targets and supports historical event replay!',
            },
          ],
          flow: 'Golden AWS Pattern: SNS + SQS Fan-Out for durable high-scale microservices; EventBridge for rich JSON routing & replay!',
        },
        tradeoffs: {
          title: 'AWS Messaging Decision Matrix',
          headers: ['Service', 'Delivery Model', 'Ordering / Replay', 'Best Fit'],
          rows: [
            ['**SQS Standard / FIFO**', 'Pull Queue (1 consumer group)', 'FIFO per `MessageGroupId` · No replay after delete', 'Decoupling 1 producer → 1 worker pool'],
            ['**SNS + SQS Fan-Out**', 'Push Topic → Durable Pull Queues', 'FIFO supported end-to-end · Per-service DLQ', 'High-TPS order events fanning out to 5+ microservices'],
            ['**EventBridge**', 'Serverless Event Bus (Rules)', 'Best-effort order · **Native Archive & Replay!**', 'SaaS webhooks, AWS state events, complex JSON routing'],
            ['**Kinesis Data Streams**', 'Sharded Log Stream', 'Ordered per `PartitionKey` · **24h–365d Replay**', 'Clickstreams, telemetry, real-time analytics'],
          ],
        },
        quickCheck: {
          question: 'Why does AWS recommend setting SQS `VisibilityTimeout` to at least `6×` your Lambda function timeout?',
          options: [
            {
              id: '6x',
              label: 'Prevents another Lambda from picking up the same message while the first Lambda is still running (or retrying async throttle delays)',
              why: 'Spot on! If Lambda timeout is 60s and SQS VisibilityTimeout is 30s, a second Lambda grabs the message at t=30s — causing duplicate processing!',
            },
            {
              id: 'cost',
              label: 'AWS charges 6× less per SQS request when VisibilityTimeout is high',
              why: 'SQS pricing is per million API requests regardless of VisibilityTimeout.',
            },
          ],
          correctId: '6x',
        },
        takeaway: 'Need durable 1-to-many microservice fan-out? **SNS → multiple SQS queues**. Need deep JSON rule routing or replay? **EventBridge / Kinesis**.',
      },
      {
        title: 'Production IaC Lab: SNS → SQS Fan-Out + Partial Batch Failure Handling',
        badge: 'Terraform & Lambda Lab',
        body: 'In AWS Lambda + SQS batch processing (`batchSize: 10`), throwing an unhandled error fails **ALL 10 messages** in the batch — causing 9 already-succeeded messages to replay! Always enable **`ReportBatchItemFailures`** so SQS retries ONLY the exact failed `messageId`s!',
        comparison: {
          language: 'typescript',
          badTitle: 'All-or-Nothing Batch Crash (Replays 9 Already-Processed Orders!)',
          badCode: `export const handler = async (event: SQSEvent) => {
  for (const record of event.Records) {
    await processOrder(JSON.parse(record.body)); // Record #10 throws -> #1..#9 replay!
  }
};`,
          goodTitle: 'Partial Batch Response (`ReportBatchItemFailures`) — Retries ONLY Failed IDs',
          goodCode: `export const handler = async (event: SQSEvent): Promise<SQSBatchResponse> => {
  const failures: SQSBatchItemFailure[] = [];
  for (const rec of event.Records) {
    try { await processOrderIdempotent(rec.messageId, JSON.parse(rec.body)); }
    catch { failures.push({ itemIdentifier: rec.messageId }); }
  }
  return { batchItemFailures: failures };
};`,
          whyItMatters: '`FunctionResponseTypes: ["ReportBatchItemFailures"]` + idempotency + RedrivePolicy (`maxReceiveCount: 3` → DLQ) is the gold-standard AWS serverless consumer template.',
        },
        takeaway: 'Always configure `ReportBatchItemFailures` + `VisibilityTimeout >= 6 × LambdaTimeout` + a DLQ on every SQS Lambda trigger.',
      },
    ],
    interviewQA: [
      {
        question: 'In SQS FIFO, if you put `MessageGroupId = "ALL_ORDERS"` on every message, what happens at 5,000 orders/sec?',
        weakAnswer: 'SQS FIFO automatically processes all 5,000/sec in parallel across 100 Lambdas in strict global order.',
        answer:
          'Throughput bottlenecks severely on a single consumer! SQS FIFO guarantees strict ordering **per `MessageGroupId`** by allowing **only one in-flight consumer batch per `MessageGroupId` at a time**. Fix: set a granular `MessageGroupId = customer_id` (or `order_id`) so thousands of customer groups process in parallel while preserving strict per-customer ordering!',
        rubric: [
          'Identified single MessageGroupId head-of-line blocking bottleneck',
          'Recommended high-cardinality entity key (`customer_id` / `account_id`) as MessageGroupId',
          'Mentioned `MessageDeduplicationId` 5-minute deduplication window',
        ],
      },
    ],
    references: [
      { label: 'AWS Architecture Blog — Choosing Between Messaging Services', url: 'https://aws.amazon.com/blogs/compute/choosing-between-messaging-services-for-serverless-applications/' },
      { label: 'AWS Well-Architected — Reliability Pillar (Loosely Coupled)', url: 'https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html' },
    ],
    game: {
      engine: 'algo-stepper',
      goal: 'Pick the right AWS messaging architecture for 2 enterprise cloud design scenarios.',
      complexityBadge: 'Well-Architected Messaging',
      steps: [
        {
          visualTitle: 'Scenario 1: `OrderPlaced` must fan out at 25,000 TPS to Billing, Inventory, Fraud & Email — each needing its own retry queue & DLQ if down for 4 hours',
          items: [
            { label: 'TPS', value: '25,000/s', state: 'active' },
            { label: 'Consumers', value: '4 independent', state: 'found' },
          ],
          question: 'Which AWS pattern provides isolated back-pressure & durability for all 4 services?',
          options: [
            { id: 'sns-sqs', label: 'SNS Topic fanning out to 4 separate SQS Queues (each with its own DLQ)', detail: 'Zero coupling: if Email goes down for 4h, its SQS queue buffers while Billing runs at full speed!' },
            { id: 'one-sqs', label: '1 shared SQS Queue polled by all 4 services', detail: 'Broken! Once Billing deletes a message from SQS, Inventory, Fraud & Email NEVER see it!' },
          ],
          correctOptionId: 'sns-sqs',
          explanation: 'Classic AWS trap! One SQS queue delivers each message to ONE consumer — SNS → 4 SQS queues gives true durable fan-out.',
        },
        {
          visualTitle: 'Scenario 2: Ingest Stripe/Shopify SaaS events, route by nested JSON fields (`detail.country == "DE"`), and archive 90 days for one-click replay',
          items: [
            { label: 'SaaS Native', value: 'Yes', state: 'active' },
            { label: 'Archive/Replay', value: '90 Days', state: 'found' },
          ],
          question: 'Which managed AWS service has native SaaS partner buses, nested JSON rules, and Event Replay?',
          options: [
            { id: 'eb', label: 'Amazon EventBridge (Event Bus + Archive & Replay)', detail: 'Built-in SaaS integrations, content filtering & historical event replay!' },
            { id: 'sns-only', label: 'Plain SNS Topic with SMS subscriptions', detail: 'SNS has no event archive/replay and only filters message attributes/flat policies' },
          ],
          correctOptionId: 'eb',
          explanation: 'Spot on! EventBridge shines for SaaS integrations, deep JSON content routing, and native Archive/Replay.',
        },
      ],
    },
    hints: ['1 SQS queue = competing workers (only 1 gets each message). For 1-to-many durable fan-out, pair SNS → N SQS queues!'],
    ahaCard: {
      headline: 'SNS + SQS = Durable Fan-Out · EventBridge = Smart JSON Bus + Replay · Kinesis = Ordered Stream',
      mentalModel: 'Never share one SQS queue across different microservices expecting all of them to receive every event.',
      whenToUse: 'AWS Solutions Architect interviews and serverless event-driven backends.',
    },
  },
  {
    id: 'aws-9-multi-region-dr',
    trackId: 'aws-cloud',
    tier: 'advanced',
    order: 9,
    title: 'AWS Disaster Recovery: RPO/RTO & Aurora Global Database',
    subtitle: 'Compare Backup, Pilot Light, Warm Standby & Active-Active against strict SLA budgets',
    estimatedMinutes: 6,
    xpReward: 225,
    lesson: [
      {
        title: 'RPO vs. RTO & The 4 AWS Disaster Recovery Tiers',
        badge: 'AWS Well-Architected DR',
        body: 'Every Senior Cloud / System Design interview tests **RPO** and **RTO**:\n• **RPO (Recovery Point Objective — Data Loss Window)**: *"How many minutes/seconds of committed data can we afford to lose?"* (Drives replication frequency).\n• **RTO (Recovery Time Objective — Downtime Window)**: *"How fast must service come back online after `us-east-1` goes dark?"* (Drives standby compute readiness).\n\nAWS defines 4 DR tiers trading cost against RPO/RTO: **Backup & Restore** (hours, `$`) → **Pilot Light** (10s of mins, `$$` — DB replicated live, compute off) → **Warm Standby** (minutes, `$$$` — scaled-down live stack) → **Multi-Site Active-Active** (near-zero seconds, `$$$$` — Route 53 + DynamoDB Global Tables / Aurora Global).',
        diagram: {
          nodes: [
            {
              id: 'r53',
              label: 'Route 53 ARC + Health Checks',
              sub: 'Data-plane DNS failover',
              tone: 'violet',
              metric: 'RTO < 60s',
              details: 'Use **Route 53 Application Recovery Controller (ARC)** (data-plane cluster!) — never rely on control-plane APIs inside the broken region during an outage!',
            },
            {
              id: 'aur',
              label: 'Aurora Global Database',
              sub: 'Storage-layer physical replication',
              tone: 'emerald',
              metric: 'RPO < 1s · Failover < 1m',
              details: 'Replicates storage redo logs directly across regions at the storage layer with zero CPU impact on the primary DB instance!',
            },
            {
              id: 'ddb',
              label: 'DynamoDB Global Tables',
              sub: 'Multi-Region Active-Active',
              tone: 'amber',
              metric: '99.999% SLA · LWW conflict',
              details: 'Accepts writes in multiple regions simultaneously with Last-Writer-Wins (LWW) conflict resolution!',
            },
          ],
          flow: 'Pilot Light = Live DB Replica + Off/ASG-0 Compute · Warm Standby = Scaled-Down Live Compute · Active-Active = Multi-Master!',
        },
        tradeoffs: {
          title: 'AWS 4 Disaster Recovery Strategies Compared',
          headers: ['DR Strategy', 'Typical RPO', 'Typical RTO', 'Secondary Region State & Cost'],
          rows: [
            ['**Backup & Restore**', 'Hours (snapshot cadence)', 'Hours (IaC provision)', 'Cross-region S3/RDS snapshots only (`$`)'],
            ['**Pilot Light**', 'Seconds (live DB replication)', '10–20 Minutes', 'DB live; App ASG at `0` until failover (`$$`)'],
            ['**Warm Standby**', 'Seconds', '1–5 Minutes', 'DB + minimal live App fleet always serving health checks (`$$$`)'],
            ['**Multi-Site Active-Active**', 'Near-zero (ms–1s)', 'Seconds (automatic)', 'Full production traffic in 2+ regions (`$$$$`)'],
          ],
        },
        quickCheck: {
          question: 'Why must emergency failover runbooks use Route 53 **Data Plane** (Application Recovery Controller) rather than `us-east-1` Control Plane APIs?',
          options: [
            {
              id: 'dp',
              label: 'Control planes are complex and may be degraded during a major `us-east-1` incident; ARC routing controls run on an ultra-resilient global data-plane cluster!',
              why: 'Gold-star AWS Well-Architected insight! Never depend on a broken region’s control plane to fail away from that region.',
            },
            {
              id: 'free',
              label: 'Route 53 ARC is completely free whereas regular DNS health checks cost $5,000/month',
              why: 'Actually the opposite — ARC costs more precisely because it provides 5-node multi-region data-plane survival guarantees!',
            },
          ],
          correctId: 'dp',
        },
        takeaway: 'Match the DR tier to business RPO/RTO: Pilot Light keeps DB warm & compute off; Warm Standby keeps a small live fleet; Active-Active uses Global Tables.',
      },
      {
        title: 'Production Failover Runbook: Control Plane vs. Data Plane Independence',
        badge: 'AWS Resilience Lab',
        body: 'AWS’s #1 Well-Architected Resilience rule: **Never rely on Control Plane APIs (`ec2:RunInstances`, `iam:*`, `route53:ChangeResourceRecordSets` in `us-east-1`) during a regional disaster!** Data Planes (Route 53 ARC routing controls, pre-provisioned Warm Standby tasks, Aurora storage replication) have a much higher 99.999% survival design.',
        comparison: {
          language: 'bash',
          badTitle: 'Fragile Failover Script Calling Control-Plane APIs During Regional Outage',
          badCode: `# FAILS if us-east-1 IAM / Route53 Control Plane is degraded during outage!
aws route53 change-resource-record-sets --hosted-zone-id Z1 --change-batch file://dr.json
aws autoscaling set-desired-capacity --region us-west-2 --desired-capacity 50`,
          goodTitle: 'Data-Plane Route 53 ARC Routing Control + Pre-Warmed Standby',
          goodCode: `# Hits 5-region independent ARC Data-Plane cluster endpoints directly!
aws route53-recovery-cluster update-routing-control-states \\
  --endpoint-url https://cell-eu.route53-recovery-cluster.amazonaws.com \\
  --update-routing-control-states-entries \\
  '[{"RoutingControlArn":"arn:aws:...:us-east-1","RoutingControlState":"Off"},
    {"RoutingControlArn":"arn:aws:...:us-west-2","RoutingControlState":"On"}]'`,
          whyItMatters: 'Practicing this distinction in chaos GameDays is a staple Staff Cloud / Principal Architect interview topic at AWS, Stripe, and Netflix.',
        },
        takeaway: 'Test DR regularly via GameDays and use Data-Plane switches (Route 53 ARC) rather than Control-Plane mutations during an active regional incident.',
      },
    ],
    interviewQA: [
      {
        question: 'A fintech CTO demands RPO < 5 seconds and RTO < 3 minutes for a relational Postgres workload, but refuses to pay 2× for full Active-Active compute. Which AWS DR architecture do you propose?',
        weakAnswer: 'Take hourly RDS snapshots and copy them to `us-west-2` with Terraform ready to run.',
        answer:
          'Propose **Warm Standby with Amazon Aurora Global Database**! Aurora Global replicates storage across regions asynchronously with **lag < 1 second (meeting RPO < 5s)** and promotes the secondary region to read/write in **< 1 minute**. In the secondary region, run a **minimal Warm Standby ECS/EKS fleet** (e.g., 10–15% capacity) already booted and passing health checks, backed by pre-warmed ALB + fast ASG scale-out + **Route 53 ARC** failover — hitting **RTO < 3m** at ~30% extra compute cost instead of 100%!',
        rubric: [
          'Distinguished RPO (<5s storage replication) from RTO (<3m traffic cutover)',
          'Selected Warm Standby + Aurora Global Database over hourly snapshots or costly full Active-Active',
          'Mentioned Route 53 health/ARC cutover and rapid auto-scaling in DR region',
        ],
      },
    ],
    references: [
      { label: 'AWS Architecture Blog — Disaster Recovery Options in the Cloud', url: 'https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html' },
      { label: 'AWS Docs — Amazon Aurora Global Database', url: 'https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-global-database.html' },
    ],
    game: {
      engine: 'canvas-sim',
      scenario:
        'Architect a cross-region AWS Warm-Standby / Multi-Region platform achieving ≤ 55ms latency, ≥ 3000 req/s, and ≥ 99.95% regional survival within a $480/mo budget.',
      baseMetrics: { latencyMs: 180, throughputRps: 700, availabilityPct: 99.0, cost: 110 },
      targets: { maxLatencyMs: 55, minThroughputRps: 3000, minAvailabilityPct: 99.95, maxCost: 480 },
      maxNodes: 4,
      requiredNodeIds: ['r53-arc', 'aurora-global', 'warm-standby'],
      forbiddenNodeIds: ['hourly-snap'],
      flowLabels: ['Global Users', 'Route 53 Failover + CloudFront', 'Warm Standby ECS', 'Aurora Global DB'],
      availableNodes: [
        {
          id: 'r53-arc',
          label: 'Route 53 Failover + CloudFront Edge',
          category: 'Edge & Routing',
          icon: 'globe',
          cost: 80,
          latencyDelta: -70,
          throughputBonus: 1400,
          availabilityBonus: 0.45,
          description: 'Health-checked DNS failover + edge caching across regions.',
        },
        {
          id: 'aurora-global',
          label: 'Aurora Global DB (<1s Cross-Region RPO)',
          category: 'Database DR',
          icon: 'db',
          cost: 150,
          latencyDelta: -35,
          throughputBonus: 500,
          availabilityBonus: 0.3,
          description: 'Storage-level cross-region replication + local read replicas.',
        },
        {
          id: 'warm-standby',
          label: 'Warm Standby Multi-AZ ECS Fleet',
          category: 'Compute DR',
          icon: 'server',
          cost: 120,
          latencyDelta: -30,
          throughputBonus: 700,
          availabilityBonus: 0.23,
          description: 'Always-on minimal secondary fleet that scales out on cutover.',
        },
        {
          id: 'hourly-snap',
          label: 'Daily S3 Backup Script Only',
          category: 'Anti-Pattern for 99.95%',
          icon: 'layers',
          cost: 20,
          latencyDelta: 0,
          throughputBonus: 0,
          availabilityBonus: 0,
          description: '24-hour data loss (RPO) and 4-hour manual restore (RTO)!',
        },
      ],
    },
    hints: ['Deploy Route 53 Failover + Aurora Global DB + Warm Standby ECS Fleet ($460/mo total, 45ms, 99.98% avail).'],
    ahaCard: {
      headline: 'RPO = Data Loss Window · RTO = Downtime Window',
      mentalModel: 'Replication frequency governs RPO; pre-warmed standby compute + automated DNS data-plane cutover governs RTO.',
      whenToUse: 'Enterprise cloud architecture reviews, fintech/healthcare SLAs, and AWS SAP interviews.',
    },
  },
];
