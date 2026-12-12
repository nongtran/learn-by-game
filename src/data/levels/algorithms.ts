import { Level } from '@/types/curriculum';

export const ALGORITHMS_LEVELS: Level[] = [
  {
    id: 'algo-1-two-pointers',
    trackId: 'algorithms',
    tier: 'basic',
    order: 1,
    title: 'Two Pointers on Sorted Arrays',
    subtitle: 'Collapse O(n²) nested loops into a sleek O(n) scan',
    estimatedMinutes: 4,
    xpReward: 100,
    lesson: [
      {
        title: 'Squeezing from Both Ends',
        badge: 'O(n) Pattern',
        body: 'When an array is sorted, place Left (L) at the start and Right (R) at the end. If `arr[L] + arr[R]` is too big, moving R left guarantees a smaller sum. If too small, moving L right guarantees a larger sum.',
        diagram: {
          nodes: [
            { id: 'l', label: 'L → [2]', sub: 'Smallest value', tone: 'blue' },
            { id: 'm', label: '[5, 7, 11]', sub: 'Search space shrinks', tone: 'slate' },
            { id: 'r', label: '[15] ← R', sub: 'Largest value', tone: 'amber' },
          ],
          flow: 'Sum > target? Move R left. Sum < target? Move L right. Each element visited at most once!',
        },
        analogy: 'Looking for two books whose prices total $20 on a price-sorted shelf: start with the cheapest and most expensive, and step inward.',
        pitfall: 'Two Pointers for target sum ONLY works if the array is sorted! Otherwise use a HashMap.',
        takeaway: 'Sorted array + pair target = Two Pointers in O(n) time and O(1) extra space.',
      },
    ],
    game: {
      engine: 'algo-stepper',
      goal: 'Find two numbers in the sorted array `[2, 5, 7, 11, 15]` that sum to Target = 12 using Two Pointers.',
      complexityBadge: 'O(n) time · O(1) space',
      steps: [
        {
          visualTitle: 'Sorted Array — Target Sum = 12',
          items: [
            { label: 'idx 0', value: 2, state: 'active' },
            { label: 'idx 1', value: 5 },
            { label: 'idx 2', value: 7 },
            { label: 'idx 3', value: 11 },
            { label: 'idx 4', value: 15, state: 'active' },
          ],
          pointers: [
            { index: 0, label: 'L', color: 'cyan' },
            { index: 4, label: 'R', color: 'amber' },
          ],
          question: 'Current sum = 2 + 15 = 17 (too big for 12). Which pointer should move?',
          options: [
            { id: 'r-left', label: 'Move R left (R = 3)', detail: 'Reduces sum using sorted order' },
            { id: 'l-right', label: 'Move L right (L = 1)', detail: 'Would make the sum even larger!' },
          ],
          correctOptionId: 'r-left',
          explanation: 'Since 17 > 12, moving R left to 11 lowers the sum without missing any valid pair.',
        },
        {
          visualTitle: 'Next State — Target Sum = 12',
          items: [
            { label: 'idx 0', value: 2, state: 'active' },
            { label: 'idx 1', value: 5 },
            { label: 'idx 2', value: 7 },
            { label: 'idx 3', value: 11, state: 'active' },
            { label: 'idx 4', value: 15, state: 'eliminated' },
          ],
          pointers: [
            { index: 0, label: 'L', color: 'cyan' },
            { index: 3, label: 'R', color: 'amber' },
          ],
          question: 'Current sum = 2 + 11 = 13 (still > 12). What is your next move?',
          options: [
            { id: 'r-left-2', label: 'Move R left (R = 2 → value 7)', detail: 'New sum: 2 + 7 = 9' },
            { id: 'l-right-2', label: 'Move L right (L = 1 → value 5)', detail: 'New sum: 5 + 11 = 16' },
          ],
          correctOptionId: 'r-left-2',
          explanation: '13 > 12, so we move R left to 7. Next step 2 + 7 = 9 (< 12), moving L to 5 finds 5 + 7 = 12!',
        },
      ],
    },
    hints: [
      'Because the array is sorted ascending, moving R left decreases the sum.',
      'Moving L right increases the sum.',
    ],
    ahaCard: {
      headline: 'Sorted Order Lets You Eliminate Whole Rows of Pairs',
      mentalModel: 'Every single step discards either the current L or current R forever — guaranteeing O(n).',
      whenToUse: 'Pair sums, container with most water, palindrome checks, and deduplicating sorted arrays.',
    },
  },
  {
    id: 'algo-2-sliding-window',
    trackId: 'algorithms',
    tier: 'basic',
    order: 2,
    title: 'Sliding Window Technique',
    subtitle: 'Reuse previous work instead of recounting every subarray',
    estimatedMinutes: 4,
    xpReward: 100,
    lesson: [
      {
        title: 'Add One In, Drop One Out',
        badge: 'Subarray Pattern',
        body: 'To find the maximum sum of any 3 consecutive elements, don’t re-sum all 3 elements at each step. Simply subtract the element leaving on the left and add the new element entering on the right!',
        diagram: {
          nodes: [
            { id: 'out', label: 'Drop arr[i-k]', sub: '- leftmost item', tone: 'rose' },
            { id: 'win', label: 'Window Sum', sub: 'O(1) update', tone: 'blue' },
            { id: 'in', label: 'Add arr[i]', sub: '+ new rightmost item', tone: 'emerald' },
          ],
          flow: 'Brute force O(n·k) → Sliding Window O(n)',
        },
        analogy: 'Counting passengers on a moving train car: just track who boards and who steps off.',
        takeaway: 'Contiguous subarray / substring problems almost always scream Sliding Window.',
      },
    ],
    game: {
      engine: 'algo-stepper',
      goal: 'Find the maximum sum of any contiguous subarray of size k = 3 in `[4, 2, 1, 7, 8, 1]`.',
      complexityBadge: 'O(n) time · O(1) space',
      steps: [
        {
          visualTitle: 'Window [4, 2, 1] → Sum = 7. Slide Right by 1!',
          items: [
            { label: 'out', value: 4, state: 'eliminated' },
            { label: 'in win', value: 2, state: 'active' },
            { label: 'in win', value: 1, state: 'active' },
            { label: 'entering', value: 7, state: 'highlight' },
            { label: 'idx 4', value: 8 },
            { label: 'idx 5', value: 1 },
          ],
          question: 'Previous window sum was 7. How do we compute the new window `[2, 1, 7]` in O(1)?',
          options: [
            { id: 'slide', label: '7 - 4 + 7 = 10', detail: 'Subtract leaving element (4), add entering element (7)' },
            { id: 'wrong1', label: '7 + 7 = 14', detail: 'Forgot to subtract the element leaving the window' },
          ],
          correctOptionId: 'slide',
          explanation: 'Exact! Subtracting 4 and adding 7 gives 10 in constant O(1) time.',
        },
        {
          visualTitle: 'Slide to [1, 7, 8] — Current Sum = 10',
          items: [
            { label: 'idx 0', value: 4, state: 'eliminated' },
            { label: 'out', value: 2, state: 'eliminated' },
            { label: 'in win', value: 1, state: 'active' },
            { label: 'in win', value: 7, state: 'active' },
            { label: 'entering', value: 8, state: 'found' },
            { label: 'idx 5', value: 1 },
          ],
          question: 'What is the new window sum for `[1, 7, 8]`?',
          options: [
            { id: '16', label: '10 - 2 + 8 = 16', detail: 'New maximum found!' },
            { id: '18', label: '10 + 8 = 18', detail: 'Forgot to drop 2' },
          ],
          correctOptionId: '16',
          explanation: '10 - 2 + 8 = 16, which is the maximum subarray sum of length 3!',
        },
      ],
    },
    hints: ['Formula: `newSum = oldSum - arr[left] + arr[right]`.'],
    ahaCard: {
      headline: 'Slide, Don’t Recalculate',
      mentalModel: 'A sliding window carries state forward in O(1) per step instead of restarting from scratch.',
      whenToUse: 'Max subarray sum, longest substring without repeating characters, rate-limit sliding windows.',
    },
  },
  {
    id: 'algo-3-binary-search',
    trackId: 'algorithms',
    tier: 'intermediate',
    order: 3,
    title: 'Binary Search & Halving Space',
    subtitle: 'Search 1,000,000,000 items in just 30 comparisons',
    estimatedMinutes: 4,
    xpReward: 150,
    lesson: [
      {
        title: 'Cut the Search Space in Half Every Step',
        badge: 'O(log n)',
        body: 'Binary Search checks the middle element `mid = left + (right - left) / 2`. If `arr[mid] < target`, the entire left half (including mid) is eliminated instantly!',
        diagram: {
          nodes: [
            { id: 'n1', label: '1,000,000 items', sub: 'Step 0', tone: 'slate' },
            { id: 'n2', label: '500,000 items', sub: 'Step 1', tone: 'blue' },
            { id: 'n3', label: '1 item found!', sub: 'Only ~20 steps total', tone: 'emerald' },
          ],
          flow: 'Doubling input size adds only ONE extra comparison!',
        },
        pitfall: 'In Java/C++, `(left + right) / 2` can overflow 32-bit int! Always write `left + (right - left) / 2`.',
        takeaway: 'Whenever the search space is monotonic (sorted or False…False, True…True), Binary Search runs in O(log n).',
      },
    ],
    game: {
      engine: 'algo-stepper',
      goal: 'Locate Target = 42 in sorted array `[5, 12, 19, 28, 35, 42, 60]` using Binary Search.',
      complexityBadge: 'O(log n)',
      steps: [
        {
          visualTitle: 'L = 0, R = 6 → mid = 3 (value 28)',
          items: [
            { label: '0', value: 5 },
            { label: '1', value: 12 },
            { label: '2', value: 19 },
            { label: '3 (mid)', value: 28, state: 'active' },
            { label: '4', value: 35 },
            { label: '5', value: 42 },
            { label: '6', value: 60 },
          ],
          pointers: [
            { index: 0, label: 'L', color: 'cyan' },
            { index: 3, label: 'mid', color: 'emerald' },
            { index: 6, label: 'R', color: 'amber' },
          ],
          question: 'arr[mid] = 28 < 42. How do we update our bounds?',
          options: [
            { id: 'l-mid-1', label: 'left = mid + 1 (L = 4)', detail: 'Discard indices 0..3' },
            { id: 'r-mid-1', label: 'right = mid - 1 (R = 2)', detail: 'Would discard 42!' },
          ],
          correctOptionId: 'l-mid-1',
          explanation: 'Since 28 < 42, 42 cannot be at index 3 or left of it. Setting L = 4 halves the search space.',
        },
        {
          visualTitle: 'L = 4, R = 6 → mid = 5',
          items: [
            { label: '0', value: 5, state: 'eliminated' },
            { label: '1', value: 12, state: 'eliminated' },
            { label: '2', value: 19, state: 'eliminated' },
            { label: '3', value: 28, state: 'eliminated' },
            { label: '4', value: 35 },
            { label: '5 (mid)', value: 42, state: 'found' },
            { label: '6', value: 60 },
          ],
          pointers: [
            { index: 4, label: 'L', color: 'cyan' },
            { index: 5, label: 'mid', color: 'emerald' },
            { index: 6, label: 'R', color: 'amber' },
          ],
          question: 'Found 42 at index 5 in only 2 steps! Why is `left + (right - left) / 2` preferred over `(left + right) / 2`?',
          options: [
            { id: 'overflow', label: 'Prevents 32-bit integer overflow', detail: 'When left + right > 2,147,483,647' },
            { id: 'faster', label: 'Runs in O(1) instead of O(log n)', detail: 'Complexity is still O(log n)' },
          ],
          correctOptionId: 'overflow',
          explanation: 'Correct! Famous bug that even lived in Java’s JDK `Arrays.binarySearch` for 9 years.',
        },
      ],
    },
    hints: ['Compare `arr[mid]` with target: if smaller, search right (`left = mid + 1`).'],
    ahaCard: {
      headline: 'Monotonic = Binary Searchable',
      mentalModel: 'Every guess eliminates 50% of remaining candidates — 1 billion items take only 30 guesses.',
      whenToUse: 'Sorted arrays, B-Tree index pages, git bisect, and "find minimum capacity that works" problems.',
    },
  },
  {
    id: 'algo-4-bfs-dfs',
    trackId: 'algorithms',
    tier: 'intermediate',
    order: 4,
    title: 'Trees & Graphs: BFS vs. DFS',
    subtitle: 'Queue for shortest path, Stack/Recursion for deep exploration',
    estimatedMinutes: 5,
    xpReward: 150,
    lesson: [
      {
        title: 'BFS (Ripple) vs. DFS (Maze Runner)',
        badge: 'Graph Traversal',
        body: 'Breadth-First Search (BFS) uses a FIFO Queue to explore level-by-level — guaranteeing the shortest path in unweighted graphs. Depth-First Search (DFS) uses a Stack/Recursion to plunge down one branch fully before backtracking.',
        diagram: {
          nodes: [
            { id: 'bfs', label: 'BFS = Queue (FIFO)', sub: 'Shortest path (unweighted)', tone: 'blue' },
            { id: 'dfs', label: 'DFS = Stack / Recursion', sub: 'Cycle detection & backtracking', tone: 'violet' },
            { id: 'vis', label: 'Visited Set', sub: 'Prevents infinite loops!', tone: 'emerald' },
          ],
          flow: 'Always mark nodes visited when enqueuing in BFS to avoid duplicate work',
        },
        pitfall: 'Forgetting a `visited` Set on a graph with cycles causes an infinite loop or StackOverflowError!',
        takeaway: 'Need shortest hops in an unweighted graph? Pick BFS + Queue. Need all paths or cycle detection? Pick DFS.',
      },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'sequence',
      language: 'Pseudocode / Java',
      prompt:
        'Assemble a bug-free BFS shortest-path loop to find the fewest hops from `start` to `target` in an unweighted graph.',
      blocks: [
        { id: 'q3', code: 'Node curr = queue.poll();', comment: 'Dequeue closest unexpanded node' },
        { id: 'q1', code: 'queue.add(start); visited.add(start);', comment: 'Initialize Queue & Visited' },
        { id: 'q5', code: 'for (Node n : curr.neighbors) if (visited.add(n)) queue.add(n);', comment: 'Mark visited & enqueue neighbors' },
        { id: 'q2', code: 'while (!queue.isEmpty()) {', comment: 'Explore level-by-level' },
        { id: 'q4', code: 'if (curr == target) return distance;', comment: 'First time we see target = shortest path!' },
      ],
      correctOrder: ['q1', 'q2', 'q3', 'q4', 'q5'],
    },
    hints: [
      'Initialize queue & visited before the while loop.',
      'Dequeue `curr`, check if it is `target`, then enqueue unvisited neighbors.',
    ],
    ahaCard: {
      headline: 'BFS = Queue = Shortest Unweighted Path',
      mentalModel: 'BFS expands like ripples in a pond: distance 1, then 2, then 3.',
      whenToUse: 'Social network degrees of separation, grid shortest path, level-order tree traversal.',
    },
  },
  {
    id: 'algo-5-dp',
    trackId: 'algorithms',
    tier: 'advanced',
    order: 5,
    title: 'Dynamic Programming Table Builder',
    subtitle: 'Turn exponential recursion into linear/polynomial tables',
    estimatedMinutes: 5,
    xpReward: 200,
    lesson: [
      {
        title: 'Remember Subproblems So You Never Recompute Them',
        badge: 'Dynamic Programming',
        body: 'DP works when a problem has (1) Optimal Substructure and (2) Overlapping Subproblems. For Climbing Stairs (1 or 2 steps at a time), `dp[i] = dp[i-1] + dp[i-2]`.',
        diagram: {
          nodes: [
            { id: 'd1', label: 'dp[1] = 1', sub: '[1]', tone: 'slate' },
            { id: 'd2', label: 'dp[2] = 2', sub: '[1+1, 2]', tone: 'blue' },
            { id: 'd3', label: 'dp[3] = 3', sub: 'dp[2] + dp[1]', tone: 'amber' },
            { id: 'd4', label: 'dp[4] = 5', sub: 'dp[3] + dp[2]', tone: 'emerald' },
          ],
          flow: 'Naive recursion O(2^n) → DP Tabulation O(n)',
        },
        takeaway: 'Define your state `dp[i]`, write the recurrence transition, and fill base cases first.',
      },
    ],
    game: {
      engine: 'algo-stepper',
      goal: 'Fill the Coin Change DP table (minimum coins to make amount) using coins `[1, 3, 4]` for Target = 6.',
      complexityBadge: 'O(amount × coins)',
      steps: [
        {
          visualTitle: 'DP Table — Coins = [1, 3, 4]',
          items: [
            { label: 'dp[0]', value: 0, state: 'found' },
            { label: 'dp[1]', value: 1, state: 'found' },
            { label: 'dp[2]', value: 2, state: 'found' },
            { label: 'dp[3]', value: 1, state: 'found' },
            { label: 'dp[4]', value: 1, state: 'found' },
            { label: 'dp[5]', value: 2, state: 'found' },
            { label: 'dp[6]', value: '?', state: 'active' },
          ],
          question: 'Greedy would pick 4 + 1 + 1 (3 coins). What is the TRUE minimum `dp[6]` using `1 + min(dp[6-1], dp[6-3], dp[6-4])`?',
          options: [
            { id: '2', label: '2 coins (3 + 3)', detail: '1 + dp[3] = 1 + 1 = 2' },
            { id: '3', label: '3 coins (4 + 1 + 1)', detail: 'Greedy trap! Not optimal' },
          ],
          correctOptionId: '2',
          explanation: 'Boom! Greedy fails on [1, 3, 4] for 6, but DP checks all choices (`1 + dp[3] = 2`) and finds the true optimum!',
        },
      ],
    },
    hints: ['Check all three coins: `1 + dp[5] = 3`, `1 + dp[3] = 2`, `1 + dp[2] = 3`. Take the minimum!'],
    ahaCard: {
      headline: 'DP Explores All Subproblems Without Repeating Work',
      mentalModel: 'When greedy gets trapped by local optima, a DP table remembers every subproblem answer.',
      whenToUse: 'Knapsack, coin change, edit distance, longest common subsequence, shortest path DAGs.',
    },
  },
  {
    id: 'algo-6-dijkstra',
    trackId: 'algorithms',
    tier: 'advanced',
    order: 6,
    title: 'Dijkstra’s Shortest Path',
    subtitle: 'Find minimum-cost routes in weighted networks using a Min-Heap',
    estimatedMinutes: 5,
    xpReward: 200,
    lesson: [
      {
        title: 'Priority Queue Always Pops the Cheapest Frontier',
        badge: 'Weighted Graphs',
        body: 'Unlike BFS (unweighted), Dijkstra handles positive edge weights (e.g., network latency in ms) by using a Min-Heap (PriorityQueue) to always expand the node with the smallest known distance first.',
        diagram: {
          nodes: [
            { id: 'a', label: 'Start A (0ms)', sub: 'Pop min from Heap', tone: 'emerald' },
            { id: 'b', label: 'B (2ms)', sub: 'Relax edges', tone: 'blue' },
            { id: 'c', label: 'C (5ms via B)', sub: 'Beats direct 9ms!', tone: 'amber' },
          ],
          flow: 'Time Complexity: O((V + E) log V) with a binary Min-Heap',
        },
        pitfall: 'Dijkstra breaks with NEGATIVE edge weights! Use Bellman-Ford if negative weights exist.',
        takeaway: 'Weighted graph + non-negative edges = Dijkstra + Min-Heap.',
      },
    ],
    game: {
      engine: 'algo-stepper',
      goal: 'Route a packet from Node A to Node D with minimum latency. Edges: A→B(2), A→C(6), B→C(3), B→D(8), C→D(1).',
      complexityBadge: 'O((V + E) log V)',
      steps: [
        {
          visualTitle: 'Popped A (0). Neighbors relaxed: B=2, C=6. Next Pop: B (2)',
          items: [
            { label: 'A', value: '0ms', state: 'found' },
            { label: 'B (curr)', value: '2ms', state: 'active' },
            { label: 'C', value: '6ms', state: 'highlight' },
            { label: 'D', value: '∞', state: 'default' },
          ],
          question: 'From B (2ms), edge B→C costs 3ms (total 5ms). What happens to C’s distance?',
          options: [
            { id: 'relax', label: 'Update C to 5ms (2 + 3 < 6)', detail: 'Relaxation finds a cheaper path via B' },
            { id: 'keep', label: 'Keep C at 6ms', detail: 'Direct edge is slower than A→B→C' },
          ],
          correctOptionId: 'relax',
          explanation: 'Relaxation updates C from 6ms to 5ms, and sets D to 2 + 8 = 10ms.',
        },
        {
          visualTitle: 'Next Min-Heap Pop: C (5ms) vs D (10ms)',
          items: [
            { label: 'A', value: '0ms', state: 'found' },
            { label: 'B', value: '2ms', state: 'found' },
            { label: 'C (curr)', value: '5ms', state: 'active' },
            { label: 'D', value: '10ms', state: 'highlight' },
          ],
          question: 'From C (5ms), edge C→D costs 1ms. What is the final shortest latency to D?',
          options: [
            { id: '6ms', label: '6ms (A → B → C → D)', detail: '5 + 1 = 6ms beats 10ms!' },
            { id: '10ms', label: '10ms (A → B → D)', detail: 'Fewer hops, but higher latency' },
          ],
          correctOptionId: '6ms',
          explanation: 'Correct! Even though A→B→C→D has 3 hops, its total latency is only 6ms!',
        },
      ],
    },
    hints: ['Always relax: if `dist[u] + weight(u,v) < dist[v]`, update `dist[v]`.'],
    ahaCard: {
      headline: 'Min-Heap Guarantees Finality on Positive Weights',
      mentalModel: 'The moment Dijkstra pops a node from the Min-Heap, its shortest path is locked in forever.',
      whenToUse: 'GPS navigation, network packet routing (OSPF), flight/delivery cost minimization.',
    },
  },
  {
    id: 'algo-7-monotonic-stack',
    trackId: 'algorithms',
    tier: 'intermediate',
    order: 7,
    title: 'Monotonic Stack: Next Greater & Histogram Area',
    subtitle: 'Solve "nearest greater/smaller element" problems in O(n) instead of O(n²)',
    estimatedMinutes: 6,
    xpReward: 175,
    lesson: [
      {
        title: 'Why a Monotonic Stack Is Guaranteed O(n)',
        badge: 'NeetCode Core Pattern',
        body: 'Whenever an interview asks for the **next greater element**, **daily warmer temperature**, **stock span**, or **largest rectangle in a histogram**, nested loops take `O(n²)`. A **Monotonic Decreasing Stack** stores indices of unresolved elements; the moment a taller element `nums[i]` arrives, it resolves and pops every smaller element on top of the stack!',
        diagram: {
          nodes: [
            {
              id: 'in',
              label: 'Incoming nums[i]',
              sub: 'Compare vs stack.peek()',
              tone: 'blue',
              metric: '1 push max',
              details: 'Every index `i` is pushed onto the stack **exactly once** during the left-to-right scan.',
            },
            {
              id: 'st',
              label: 'Monotonic Stack (Indices)',
              sub: 'Strictly decreasing values',
              tone: 'violet',
              metric: '1 pop max',
              details: 'Store **indices** (not raw values!) so you can compute widths/distances like `i - prevIdx` in O(1).',
            },
            {
              id: 'res',
              label: 'Popped = Resolved!',
              sub: 'ans[popped] = i - popped',
              tone: 'emerald',
              metric: 'Amortized O(n)',
              details: 'Because each of the `n` indices is pushed once and popped at most once, total work across the entire `while` loop is ≤ `2n` = **O(n)**!',
            },
          ],
          flow: 'Each index is pushed once and popped at most once → 2n operations total = O(n) time!',
        },
        pitfall: 'Pushing values instead of **indices** onto the stack prevents you from calculating span distances (`i - idx`) or histogram bar widths!',
        takeaway: 'Nearest greater/smaller to the left or right = Monotonic Stack storing indices in amortized O(n).',
      },
      {
        title: 'Production Template & Complexity Proof',
        badge: 'Java / TS Template',
        body: 'Compare the naive `O(n²)` lookahead loop against the canonical **Daily Temperatures / Next Greater** Monotonic Stack template used in FAANG coding rounds:',
        comparison: {
          language: 'java',
          badTitle: 'Brute Force Nested Loop — O(n²) TLE on n = 100,000',
          badCode: `int[] ans = new int[n];
for (int i = 0; i < n; i++) {
  for (int j = i + 1; j < n; j++) { // Scans repeatedly!
    if (temps[j] > temps[i]) {
      ans[i] = j - i;
      break;
    }
  }
}`,
          goodTitle: 'Monotonic Decreasing Stack — O(n) Time, O(n) Space',
          goodCode: `int[] ans = new int[n];
Deque<Integer> stack = new ArrayDeque<>(); // use ArrayDeque, NOT legacy Stack!
for (int i = 0; i < n; i++) {
  while (!stack.isEmpty() && temps[i] > temps[stack.peek()]) {
    int prev = stack.pop();
    ans[prev] = i - prev; // Resolved in O(1)!
  }
  stack.push(i);
}`,
          whyItMatters: 'In Java interviews, always use `ArrayDeque` instead of `java.util.Stack` (which inherits synchronized `Vector` lock overhead on every push/pop!).',
        },
        tradeoffs: {
          title: 'Choosing the Right Stack Variant',
          headers: ['Problem Goal', 'Stack Invariant', 'Pop Trigger'],
          rows: [
            ['Next **Greater** Element', 'Monotonic **Decreasing**', '`curr > nums[stack.peek()]`'],
            ['Next **Smaller** Element (Histogram)', 'Monotonic **Increasing**', '`curr < nums[stack.peek()]`'],
            ['Sliding Window Maximum (`k`)', 'Monotonic **Decreasing Deque**', 'Pop back `< curr` & evict front `<= i - k`'],
          ],
        },
        quickCheck: {
          question: 'Why don’t we use `java.util.Stack` in high-level Java coding interviews?',
          options: [
            {
              id: 'vec',
              label: '`Stack` extends legacy `Vector`, synchronizing every push/pop needlessly — `ArrayDeque` is faster & cleaner',
              why: 'Exact! Mentioning `Deque<Integer> stack = new ArrayDeque<>()` immediately signals production Java fluency.',
            },
            {
              id: 'oom',
              label: '`Stack` can only hold 16 elements before throwing StackOverflowError',
              why: '`java.util.Stack` lives on the Heap and resizes dynamically — its flaw is legacy `Vector` synchronization.',
            },
          ],
          correctId: 'vec',
        },
        takeaway: 'Next Greater = Decreasing Stack; Next Smaller = Increasing Stack; always push indices into an `ArrayDeque`.',
      },
    ],
    interviewQA: [
      {
        question: 'How does Largest Rectangle in Histogram (`LeetCode 84`) use a Monotonic Increasing Stack?',
        weakAnswer: 'For each bar, expand left and right pointers to find where shorter bars stop it (which degrades to O(n²)).',
        answer:
          'Maintain a **Monotonic Increasing Stack** of bar indices. When a shorter bar `h[i]` arrives, pop the taller bar `top`: its right boundary is `i`, and its left boundary is the **new `stack.peek()`**! Width = `i - stack.peek() - 1`, Area = `h[top] * width`. Append a sentinel `0`-height bar at the end to flush remaining bars cleanly in O(n).',
        rubric: [
          'Identified Monotonic Increasing Stack of indices',
          'Explained how both Left and Right boundaries are known at pop time',
          'Used a 0-height sentinel to avoid duplicate post-loop cleanup code',
          'Proved amortized O(n) time and O(n) space',
        ],
        interviewerFollowUp: 'How do you extend this to Maximal Rectangle in a 2D binary matrix? Treat each row as a histogram base (`heights[col] = cell == 1 ? heights[col] + 1 : 0`) and run the O(C) histogram stack per row in O(R × C)!',
      },
    ],
    references: [
      { label: 'NeetCode Roadmap — Stack Patterns', url: 'https://neetcode.io/roadmap' },
      { label: 'CP-Algorithms — Minimum Stack / Minimum Queue', url: 'https://cp-algorithms.com/data_structures/stack_queue_modification.html' },
    ],
    game: {
      engine: 'algo-stepper',
      goal: 'Trace a Monotonic Decreasing Stack on temperatures `[73, 74, 75, 71, 69, 72, 76]` to compute days until a warmer temperature.',
      complexityBadge: 'Amortized O(n)',
      steps: [
        {
          visualTitle: 'Stack holds indices [2 (75°), 3 (71°), 4 (69°)]. Incoming: idx 5 (72°)',
          items: [
            { label: 'idx 2', value: '75°', state: 'active' },
            { label: 'idx 3', value: '71°', state: 'highlight' },
            { label: 'idx 4', value: '69°', state: 'highlight' },
            { label: 'idx 5 (curr)', value: '72°', state: 'found' },
          ],
          question: '72° arrives at index 5! Which indices get popped & resolved before pushing index 5?',
          options: [
            { id: 'pop-2', label: 'Pop idx 4 (ans=1) & idx 3 (ans=2); stop at idx 2 (75° > 72°)', detail: '69° and 71° are both < 72°, while 75° stays!' },
            { id: 'pop-all', label: 'Pop idx 4, idx 3, AND idx 2 (75°)', detail: '72° is NOT warmer than 75°, so popping idx 2 breaks the invariant!' },
          ],
          correctOptionId: 'pop-2',
          explanation: '72° resolves 69° (`5 - 4 = 1` day) and 71° (`5 - 3 = 2` days), then stops at 75° and pushes idx 5.',
        },
        {
          visualTitle: 'Stack now holds [2 (75°), 5 (72°)]. Next incoming: idx 6 (76°)',
          items: [
            { label: 'idx 2', value: '75°', state: 'highlight' },
            { label: 'idx 5', value: '72°', state: 'highlight' },
            { label: 'idx 6 (curr)', value: '76°', state: 'found' },
          ],
          question: 'When 76° arrives at index 6, what is `ans[2]` (days waited for index 2’s 75°)?',
          options: [
            { id: '4-days', label: '6 - 2 = 4 days', detail: 'Pop idx 5 (ans=1), then pop idx 2 (6 - 2 = 4)!' },
            { id: '1-day', label: '6 - 5 = 1 day', detail: 'That is `ans[5]`, not `ans[2]` — storing indices gives exact span `6 - 2`!' },
          ],
          correctOptionId: '4-days',
          explanation: 'Storing indices lets us compute `6 - 2 = 4` days directly even after intermediate elements were popped!',
        },
      ],
    },
    hints: ['Pop while `temps[curr] > temps[stack.peek()]`, setting `ans[popped] = curr - popped`.'],
    ahaCard: {
      headline: 'Monotonic Stack Turns O(n²) Lookaheads into Amortized O(n)',
      mentalModel: 'Hold unresolved indices in sorted order on a stack; each taller/smaller newcomer resolves everything it beats in one sweep.',
      whenToUse: 'Next Greater Element, Daily Temperatures, Trapping Rain Water, Largest Rectangle in Histogram.',
    },
  },
  {
    id: 'algo-8-heaps-intervals',
    trackId: 'algorithms',
    tier: 'advanced',
    order: 8,
    title: 'Heaps (Top-K / Two-Heap Median) & Merge Intervals',
    subtitle: 'Stream Top-K in O(n log k) without sorting 1B items, and schedule overlapping intervals',
    estimatedMinutes: 6,
    xpReward: 200,
    lesson: [
      {
        title: 'Why Top-K Largest Uses a MIN-Heap of Size K (Not a Max-Heap!)',
        badge: 'FAANG High-Frequency',
        body: 'To find the **K largest** items in a stream of `n = 1,000,000,000` events, sorting takes `O(n log n)` and `O(n)` RAM! Instead, keep a **Min-Heap of size `k`**: the smallest of the top-`k` champions sits at `heap.peek()`. Any incoming number `<= peek()` is discarded in `O(1)`; larger numbers evict `peek()` in `O(log k)` → **`O(n log k)` time and `O(k)` memory**!',
        diagram: {
          nodes: [
            {
              id: 'st',
              label: '1B Event Stream',
              sub: 'Unbounded input',
              tone: 'blue',
              metric: 'O(1) stream read',
              details: 'Never load all `n` items into memory when you only need the top `k`!',
            },
            {
              id: 'mh',
              label: 'Min-Heap (Size K)',
              sub: 'peek() = K-th largest gatekeeper',
              tone: 'amber',
              metric: 'O(k) RAM · O(log k) push',
              details: 'Min-Heap exposes the weakest member of the Top-K club at the root so weak newcomers bounce off in O(1).',
            },
            {
              id: 'med',
              label: 'Running Median: 2 Heaps',
              sub: 'MaxHeap(lower) + MinHeap(upper)',
              tone: 'emerald',
              metric: 'O(log n) insert · O(1) median',
              details: 'Balance lower half in a Max-Heap and upper half in a Min-Heap so the median sits right at the two roots!',
            },
          ],
          flow: 'Top-K Largest → Min-Heap of size K · Top-K Smallest → Max-Heap of size K!',
        },
        pitfall: 'Putting all `n` elements into a Max-Heap and popping `k` times uses `O(n)` memory — fatal when streaming billions of log lines!',
        takeaway: 'Use the OPPOSITE heap bounded to size `k` so the root acts as a bouncer protecting the Top-K club.',
      },
      {
        title: 'Interval Scheduling & Meeting Rooms II (Sort + Min-Heap)',
        badge: 'Intervals Pattern',
        body: 'Almost every interval problem starts with **sort by `start` time (`a[0] - b[0]`)**:\n• **Merge Overlapping Intervals**: If `curr.start <= prev.end`, merge via `prev.end = Math.max(prev.end, curr.end)`.\n• **Meeting Rooms II (Minimum Concurrent Rooms / Servers)**: Sort by `start`, and track active room **end times** in a **Min-Heap**. If `earliestEnd <= curr.start`, reuse that room (`poll()` then `offer(curr.end)`); otherwise allocate a new room!',
        comparison: {
          language: 'typescript',
          badTitle: 'Naive Full Sort for Top-K — O(n log n) Time, O(n) RAM',
          badCode: `function topKLargest(stream: number[], k: number) {
  // Copies & sorts 100M items just to keep 10!
  return [...stream]
    .sort((a, b) => b - a)
    .slice(0, k);
}`,
          goodTitle: 'Bounded Min-Heap Gatekeeper — O(n log k) Time, O(k) RAM',
          goodCode: `for (const x of stream) {
  if (minHeap.size() < k) {
    minHeap.push(x);
  } else if (x > minHeap.peek()) {
    minHeap.pop();   // Evict weakest of top-k
    minHeap.push(x); // O(log k)
  }
}`,
          whyItMatters: 'When `n = 100M` and `k = 10`, `log₂(10) ≈ 3.3` vs `log₂(100M) ≈ 27` — 8× faster CPU and 10,000,000× less memory!',
        },
        quickCheck: {
          question: 'In Meeting Rooms II, what does `minHeap.size()` represent after processing all sorted meetings?',
          options: [
            {
              id: 'peak',
              label: 'The peak number of simultaneously active rooms (minimum rooms required)',
              why: 'Correct! Because a room is only added when `curr.start < minHeap.peek()` (all existing rooms are still busy), the heap size equals peak concurrency.',
            },
            {
              id: 'total',
              label: 'The total number of meetings scheduled all day',
              why: 'Finished rooms are popped & reused whenever `minHeap.peek() <= curr.start`!',
            },
          ],
          correctId: 'peak',
        },
        takeaway: 'Intervals: sort by start time first; pair with a Min-Heap of end times whenever counting concurrent resources.',
      },
    ],
    interviewQA: [
      {
        question: 'Compare Bounded Min-Heap `O(n log k)` vs. Quickselect `O(n)` average for finding the K-th Largest Element.',
        weakAnswer: 'Quickselect is always better because O(n) beats O(n log k).',
        answer:
          '**Quickselect** (Hoare partition) runs in `O(n)` average time and `O(1)` extra space when the **entire array fits in RAM and can be mutated** (watch out for `O(n²)` worst case unless using a randomized pivot!). **Bounded Min-Heap** (`O(n log k)`) wins for **infinite streams**, **immutable inputs**, or when `k` is tiny relative to `n`.',
        rubric: [
          'Contrasted in-memory mutable array (Quickselect) vs. streaming data (Min-Heap)',
          'Noted Quickselect O(n²) worst-case & randomized pivot mitigation',
          'Stated space complexity O(1) in-place vs. O(k) heap',
        ],
      },
    ],
    references: [
      { label: 'Tech Interview Handbook — Heap Cheatsheet', url: 'https://www.techinterviewhandbook.org/algorithms/heap/' },
      { label: 'Tech Interview Handbook — Interval Patterns', url: 'https://www.techinterviewhandbook.org/algorithms/interval/' },
    ],
    game: {
      engine: 'algo-stepper',
      goal: 'Find minimum conference rooms for meetings `[[0,30], [5,10], [15,20]]` using Sort + Min-Heap of End Times.',
      complexityBadge: 'O(n log n)',
      steps: [
        {
          visualTitle: 'Sorted: [0,30], [5,10], [15,20]. Room 1 holds end=30. Next: [5,10]',
          items: [
            { label: 'Heap Root', value: 'end=30', state: 'active' },
            { label: 'Next Mtg', value: '[5, 10]', state: 'highlight' },
          ],
          question: 'Earliest room frees at 30, but [5,10] starts at 5 (5 < 30). What does the Min-Heap do?',
          options: [
            { id: 'push10', label: 'Allocate Room 2 → push end=10 (Heap: [10, 30])', detail: 'Overlap! New root becomes 10 (earliest ending room)' },
            { id: 'pop30', label: 'Pop 30 and replace with 10 (1 room)', detail: '[0,30] is still running at t=5 — cannot evict it!' },
          ],
          correctOptionId: 'push10',
          explanation: 'Room 1 is busy until 30, so we open Room 2 (`end=10`). Min-Heap now puts `10` on top!',
        },
        {
          visualTitle: 'Min-Heap End Times: [10, 30]. Next Meeting: [15, 20]',
          items: [
            { label: 'Heap Root', value: 'end=10', state: 'found' },
            { label: 'Heap[1]', value: 'end=30', state: 'default' },
            { label: 'Next Mtg', value: '[15, 20]', state: 'active' },
          ],
          question: 'Heap root is 10, and [15,20] starts at 15 (15 >= 10). What happens?',
          options: [
            { id: 'reuse', label: 'Pop 10 & push 20 → Reuse Room 2! Final rooms = 2', detail: 'Heap becomes [20, 30] — size stays 2!' },
            { id: 'room3', label: 'Push 20 without popping → 3 rooms', detail: 'Wastes a room even though Room 2 freed up at t=10!' },
          ],
          correctOptionId: 'reuse',
          explanation: 'Since `10 <= 15`, Room 2 is free! Popping `10` and pushing `20` reuses the room — peak rooms needed = 2.',
        },
      ],
    },
    hints: ['Compare `curr.start` against `minHeap.peek()` (the earliest-ending meeting).'],
    ahaCard: {
      headline: 'Top-K = Opposite Heap of Size K · Concurrency = Sort Starts + Min-Heap Ends',
      mentalModel: 'A Min-Heap root always hands you the smallest value (weakest Top-K candidate or earliest freeing resource) in O(1).',
      whenToUse: 'Top-K frequent items, Merge K Sorted Lists, Median Stream, Meeting Rooms / CPU Task Scheduling.',
    },
  },
  {
    id: 'algo-9-trie-union-find',
    trackId: 'algorithms',
    tier: 'advanced',
    order: 9,
    title: 'Trie (Prefix Trees) & Union-Find (Disjoint Set)',
    subtitle: 'Power instant O(L) autocomplete and near-O(1) dynamic graph connectivity',
    estimatedMinutes: 6,
    xpReward: 225,
    lesson: [
      {
        title: 'Trie (Prefix Tree) vs. HashSet for Autocomplete',
        badge: 'Advanced Structures',
        body: 'A `HashSet<String>` checks exact word match in `O(L)`, but **cannot** efficiently find all words starting with `"sys"` without scanning every key! A **Trie** branches character-by-character from a root node: checking a prefix of length `L` takes **`O(L)` independent of whether the dictionary has 100 or 100,000,000 words**!',
        diagram: {
          nodes: [
            {
              id: 'tr',
              label: 'Trie Prefix Path',
              sub: 'r → e → d → i → s (isEnd)',
              tone: 'cyan' as 'blue',
              metric: 'O(L) prefix lookup',
              details: 'Shared prefixes (`"react"`, `"read"`, `"ready"`) share the exact same `"r-e-a"` nodes in memory!',
            },
            {
              id: 'uf',
              label: 'Union-Find (DSU)',
              sub: 'parent[] + rank[]',
              tone: 'violet',
              metric: 'O(α(n)) ≈ O(1)',
              details: 'Path Compression flattens trees on `find(x)` while Union by Rank attaches shorter trees under taller roots!',
            },
          ],
          flow: 'Prefix / Word Search II → Trie · Dynamic Connected Components / Kruskal MST → Union-Find!',
        },
        takeaway: 'Use Trie for shared character/IP-bit prefixes; use Union-Find for dynamic undirected connectivity & cycle detection.',
      },
      {
        title: 'Union-Find with Path Compression + Union by Rank',
        badge: 'Inverse Ackermann O(α(n))',
        body: 'Whenever edges arrive **dynamically** (*"Are Server A and Server B in the same network cluster?"*, *Number of Connected Components*, *Redundant Connection*, *Accounts Merge*), rebuilding BFS/DFS repeatedly is slow. **Disjoint Set Union (DSU)** achieves **`O(α(n))` (effectively `≤ 4` steps for any `n` in the universe!)** with just 15 lines of code:',
        comparison: {
          language: 'java',
          badTitle: 'Naive Union-Find (No Compression/Rank) — Degenerates to O(n) Chain!',
          badCode: `int find(int x) {
  while (parent[x] != x) x = parent[x]; // Tall O(n) linked list!
  return x;
}
void union(int a, int b) {
  parent[find(a)] = find(b); // Blind attach grows height!
}`,
          goodTitle: 'Path Compression + Union by Size/Rank — Amortized O(α(n)) ≈ O(1)',
          goodCode: `int find(int x) {
  if (parent[x] != x) parent[x] = find(parent[x]); // Flatten to root!
  return parent[x];
}
boolean union(int a, int b) {
  int ra = find(a), rb = find(b);
  if (ra == rb) return false; // Already connected -> Cycle detected!
  if (rank[ra] < rank[rb]) { int t = ra; ra = rb; rb = t; }
  parent[rb] = ra;
  if (rank[ra] == rank[rb]) rank[ra]++;
  return true;
}`,
          whyItMatters: '`union(a, b)` returning `false` when `find(a) == find(b)` gives you an instant `O(1)` undirected cycle detector (and powers Kruskal’s Minimum Spanning Tree)!',
        },
        quickCheck: {
          question: 'Can Union-Find efficiently handle EDGE DELETIONS (splitting clusters apart) or DIRECTED graph cycles?',
          options: [
            {
              id: 'no',
              label: 'No — Union-Find only merges undirected sets monotonically (for directed cycles, use 3-color DFS / Kahn Topo Sort)',
              why: 'Spot on! Once Path Compression flattens parent pointers, you cannot easily un-merge an edge; and DSU treats relation equivalence symmetrically (undirected).',
            },
            {
              id: 'yes',
              label: 'Yes — just set `parent[b] = b` to delete any edge in O(1)',
              why: 'Path compression rewired other descendants directly to `ra`, so resetting `parent[b]` corrupts component state!',
            },
          ],
          correctId: 'no',
        },
        takeaway: 'Memorize the 12-line DSU template (`find` with path compression + `union` by rank) — it solves an entire family of graph questions in 5 minutes.',
      },
    ],
    interviewQA: [
      {
        question: 'In Word Search II (finding 10,000 dictionary words on a 12×12 Boggle board), why is DFS + Trie 1,000× faster than running DFS per word?',
        weakAnswer: 'Put all 10,000 words in a HashSet and check every possible board path up to length 15.',
        answer:
          'A **Trie** lets a single board DFS **prune dead prefixes immediately**! The moment board cells `"x -> z"` don’t exist as a child in the current Trie node, you stop exploring all 4^12 continuations at once — and once a word is matched, you can prune empty leaf branches from the Trie dynamically.',
        rubric: [
          'Explained prefix-based branch pruning during board backtracking',
          'Mentioned dynamic Trie leaf pruning after finding a word to avoid duplicate work',
          'Contrasted single shared Trie traversal vs. 10,000 separate word searches',
        ],
      },
    ],
    references: [
      { label: 'CP-Algorithms — Disjoint Set Union (Union-Find)', url: 'https://cp-algorithms.com/data_structures/disjoint_set_union.html' },
      { label: 'Tech Interview Handbook — Trie Cheatsheet', url: 'https://www.techinterviewhandbook.org/algorithms/trie/' },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'sequence',
      language: 'Java (Disjoint Set Union)',
      prompt: 'Assemble the `union(a, b)` method with cycle detection and Union-by-Rank.',
      blocks: [
        { id: 'u3', code: 'if (rank[ra] < rank[rb]) { int tmp = ra; ra = rb; rb = tmp; }', comment: 'Ensure ra has >= rank' },
        { id: 'u1', code: 'int ra = find(a), rb = find(b);', comment: 'Find compressed roots' },
        { id: 'u4', code: 'parent[rb] = ra; if (rank[ra] == rank[rb]) rank[ra]++; return true;', comment: 'Attach shorter under taller' },
        { id: 'u2', code: 'if (ra == rb) return false; // Cycle!', comment: 'Already in same component' },
      ],
      correctOrder: ['u1', 'u2', 'u3', 'u4'],
    },
    hints: ['Find roots first → check `ra == rb` early return → ensure `rank[ra] >= rank[rb]` → attach `parent[rb] = ra`.'],
    ahaCard: {
      headline: 'Trie Prunes Prefixes in O(L) · Union-Find Merges Components in O(α(n))',
      mentalModel: 'Trie shares prefixes across millions of strings; Path Compression + Rank flattens set trees to height ~1.',
      whenToUse: 'Autocomplete/IP routing/Word Search II (Trie) and Network Connectivity/Accounts Merge/Kruskal MST (Union-Find).',
    },
  },
];
