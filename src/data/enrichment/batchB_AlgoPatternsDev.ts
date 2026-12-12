import { LevelEnrichment } from './types';

export const BATCH_B_ENRICHMENT: Record<string, LevelEnrichment> = {
  /* ============================================================================
   * 1. ALGORITHMS (6 LEVELS)
   * ============================================================================ */

  'algo-1-two-pointers': {
    nodeDetails: {
      l: {
        metric: 'Moves right only',
        details: 'Incrementing `L` strictly increases `nums[L]` in non-decreasing sorted order, monotonically raising the pair sum.',
      },
      m: {
        metric: 'O(n) total steps',
        details: 'Because `R - L` decreases by 1 on every iteration, the loop executes at most `n - 1` comparisons with `O(1)` extra RAM.',
      },
      r: {
        metric: 'Moves left only',
        details: 'Decrementing `R` strictly decreases `nums[R]`, eliminating an entire column of oversized pair combinations in one step.',
      },
    },
    extraSlides: [
      {
        title: 'Production Template: 2Sum / 3Sum Deduplication & Variants',
        badge: 'NeetCode 150 Core',
        body: 'In FAANG interviews, basic Two-Sum II quickly escalates to **3Sum** (`a + b + c == 0` without duplicate triplets) or **Container With Most Water**. Sorting (`O(n log n)`) unlocks an `O(1)`-space Two-Pointer sweep that eliminates `HashSet<String>` allocation overhead and skips duplicate values cleanly in-place:',
        comparison: {
          language: 'java',
          badTitle: 'Brute Force Pair Scan — O(n²) Time (or O(n³) for 3Sum)',
          badCode: `// Checks every (i, j) pair -> 5B ops at n = 100,000 (TLE!)
for (int i = 0; i < nums.length; i++) {
  for (int j = i + 1; j < nums.length; j++) {
    if (nums[i] + nums[j] == target) {
      return new int[]{i, j};
    }
  }
}`,
          goodTitle: 'Sorted Opposite-End Two Pointers + Duplicate Skip — O(n) Time, O(1) Space',
          goodCode: `int l = 0, r = nums.length - 1;
while (l < r) { // Strict '<' so we never pair an element with itself!
  int sum = nums[l] + nums[r];
  if (sum == target) {
    res.add(List.of(nums[l++], nums[r--]));
    while (l < r && nums[l] == nums[l - 1]) l++; // Skip dupes cleanly
    while (l < r && nums[r] == nums[r + 1]) r--;
  } else if (sum < target) l++;
  else r--;
}`,
          whyItMatters: 'In 3Sum, sorting once (`O(n log n)`) + running this `O(n)` inner sweep per anchor achieves optimal `O(n²)` time and `O(1)` auxiliary space — beating `HashSet` triplet-hashing solutions on memory and cache locality.',
        },
        tradeoffs: {
          title: 'Two-Pointer Pattern Triggers',
          headers: ['Pointer Geometry', 'Trigger Clue in Prompt', 'Canonical Problems'],
          rows: [
            ['**Opposite Ends** (`L=0, R=n-1`)', 'Sorted array pair/triplet target, palindrome, or bounding area', 'Two Sum II, 3Sum, Container With Most Water, Trapping Rain Water'],
            ['**Same Direction** (`write, read`)', 'In-place array compaction or removing duplicates in `O(1)` space', 'Remove Duplicates, Move Zeroes, Sort Colors (3-way Dutch Flag)'],
            ['**Two Inputs** (`i` in A, `j` in B)', 'Merging or comparing two sorted streams/intervals', 'Merge Sorted Array, Interval List Intersections, Is Subsequence'],
          ],
        },
        quickCheck: {
          question: 'In 3Sum (`nums[i] + nums[l] + nums[r] == 0`), why do we skip duplicate anchors via `if (i > 0 && nums[i] == nums[i - 1]) continue;` instead of checking `nums[i] == nums[i + 1]`?',
          options: [
            {
              id: 'a',
              label: 'Skipping `nums[i] == nums[i + 1]` discards valid triplets like `[-1, -1, 2]` where the anchor and `L` share the same value!',
              why: 'Exact! `nums[i] == nums[i - 1]` only skips an anchor value *after* all triplets starting with its first occurrence (including `[-1, -1, 2]`) have already been harvested.',
            },
            {
              id: 'b',
              label: '`nums[i + 1]` runs in `O(n)` while `nums[i - 1]` runs in `O(1)`',
              why: 'Both array lookups are `O(1)`; the real bug is missing valid triplets with repeated numbers AND risking an out-of-bounds read at `n - 1`.',
            },
          ],
          correctId: 'a',
        },
        takeaway: 'Use `while (l < r)` strictly, prove why discarding `L` or `R` cannot miss the optimum, and deduplicate against already-processed neighbors (`i - 1`).',
      },
    ],
    qaRubric: {
      weakAnswer: 'Use Two Pointers directly on any array even if unsorted, or store stringified triplets like `a + "," + b + "," + c` in a HashSet to remove duplicates.',
      rubric: [
        'Verified sorted-order (or monotonic area) precondition before applying opposite-end pointers, noting HashMap `O(n)` space is required if unsorted indices must be preserved',
        'Proved correctness invariant: when `nums[l] + nums[r] > target`, `nums[r]` paired with any `k > l` is even larger, so `r` is safely eliminated forever',
        'Used strict `l < r` boundary and in-place neighbor deduplication (`nums[l] == nums[l - 1]`) with `O(1)` auxiliary space',
        'Accounted for 32-bit integer overflow (`long sum = (long) nums[l] + nums[r]`) in 4Sum / large-value constraints',
      ],
    },
    references: [
      { label: 'NeetCode Roadmap — Two Pointers Pattern', url: 'https://neetcode.io/roadmap' },
      { label: 'Tech Interview Handbook — Array & Two Pointers Cheatsheet', url: 'https://www.techinterviewhandbook.org/algorithms/array/' },
    ],
  },

  'algo-2-sliding-window': {
    nodeDetails: {
      out: {
        metric: 'At most n shrinks',
        details: 'The left pointer `L` only moves forward (`L++`), meaning each element exits the window at most once across the entire run.',
      },
      win: {
        metric: 'O(1) invariant check',
        details: 'Maintain running aggregates (`windowSum`, `matchedCount`, `maxFreq`) incrementally instead of rescanning the hashmap every step.',
      },
      in: {
        metric: 'At most n expansions',
        details: 'The right pointer `R` advances once per outer loop iteration (`2n` pointer moves max = amortized `O(n)` time).',
      },
    },
    extraSlides: [
      {
        title: 'Variable-Size Sliding Window Template & Negative-Number Trap',
        badge: 'O(n) Substring Engine',
        body: 'Beyond fixed-size `k` windows, 80% of Senior interviews test **Dynamic Sliding Windows** (*Longest Substring Without Repeating Characters*, *Minimum Window Substring*, *Longest Repeating Character Replacement*). Memorize the universal expand-`right` / shrink-`left` template — and know exactly when negative numbers break it:',
        comparison: {
          language: 'typescript',
          badTitle: 'Brute Force All Substrings — O(n²) or O(n³) Time',
          badCode: `let best = 0;
for (let i = 0; i < s.length; i++) {
  const seen = new Set<string>();
  for (let j = i; j < s.length; j++) { // Restarts from scratch!
    if (seen.has(s[j])) break;
    seen.add(s[j]);
    best = Math.max(best, j - i + 1);
  }
}`,
          goodTitle: 'Canonical Expand-Right / Shrink-Left Window — Amortized O(n)',
          goodCode: `const freq = new Map<string, number>();
let left = 0, best = 0;
for (let right = 0; right < s.length; right++) {
  const ch = s[right];
  freq.set(ch, (freq.get(ch) ?? 0) + 1);
  while ((freq.get(ch) ?? 0) > 1) { // Shrink until invariant restored
    const out = s[left++];
    freq.set(out, (freq.get(out) ?? 1) - 1);
  }
  best = Math.max(best, right - left + 1);
}`,
          whyItMatters: 'Even with a nested `while` inside a `for` loop, `left` and `right` each increment at most `n` times (`<= 2n` operations total) — strictly `O(n)` time!',
        },
        tradeoffs: {
          title: 'Choosing the Exact Subarray / Substring Technique',
          headers: ['Problem Variant', 'Shrink Loop Rule', 'Edge-Case Trap'],
          rows: [
            ['**Longest** Valid Window (non-negative)', '`while (windowIsInvalid) left++`, then record `max`', 'Updating `max` *inside* instead of *after* restoring validity'],
            ['**Shortest** Valid Window (`Min Window`)', '`while (windowIsValid) { recordMin(); left++; }`', 'Scanning all 128 map keys per step instead of tracking `have === need`'],
            ['Subarray Sum **With Negatives** (`LC 560`)', '**DO NOT** use plain Sliding Window!', 'Negatives break monotonicity → use **Prefix Sum + HashMap** (or Monotonic Deque)'],
          ],
        },
        quickCheck: {
          question: 'Why does a standard Variable Sliding Window FAIL to find the shortest subarray with `sum >= K` when the array contains negative numbers (e.g. `[2, -1, 2]`, `K = 3`)?',
          options: [
            {
              id: 'a',
              label: 'JavaScript and Java numbers cannot subtract negative integers from `windowSum` without overflow',
              why: 'Arithmetic works fine; the failure is algorithmic because monotonicity breaks.',
            },
            {
              id: 'b',
              label: 'With negative numbers, shrinking `left` can INCREASE `windowSum` and expanding `right` can DECREASE it — breaking the monotonic two-pointer invariant!',
              why: 'Bullseye! Sliding Window relies on `expand => grows` and `shrink => reduces`. With negatives, use Prefix Sums + HashMap (`sum == K`) or Prefix Sums + Monotonic Increasing Deque (`LC 862`).',
            },
          ],
          correctId: 'b',
        },
        takeaway: 'Contiguous + monotonic constraint = Sliding Window (`2n` ops); contiguous sum with negative numbers = Prefix Sum + HashMap / Monotonic Deque.',
      },
    ],
    qaRubric: {
      weakAnswer: 'A `for` loop with a `while` loop inside is `O(n²)`, and Sliding Window works for all subarray sum problems regardless of negative values.',
      rubric: [
        'Proved amortized `O(n)` runtime via aggregate analysis (`right` advances `n` times, `left` advances at most `n` times → `<= 2n` ops)',
        'Maintained `O(1)` window validity checks using incremental counters (`have == need` distinct chars) rather than rescanning frequency tables',
        'Distinguished Longest-Window update placement (after `while (invalid)`) vs. Shortest-Window update placement (inside `while (valid)`)',
        'Flagged immediately that negative numbers break window monotonicity and pivoted to Prefix Sum + HashMap / Monotonic Deque',
      ],
    },
    references: [
      { label: 'Tech Interview Handbook — String & Sliding Window Patterns', url: 'https://www.techinterviewhandbook.org/algorithms/string/' },
      { label: 'NeetCode Practice — Sliding Window NeetCode 150', url: 'https://neetcode.io/practice' },
    ],
  },

  'algo-3-binary-search': {
    nodeDetails: {
      n1: {
        metric: 'Search space [lo, hi]',
        details: 'Works not just on sorted arrays, but on ANY monotonic answer range `[minPossible, maxPossible]` where `feasible(x)` flips `False -> True`.',
      },
      n2: {
        metric: 'mid = lo + ((hi - lo) >> 1)',
        details: 'Overflow-safe midpoint halves the remaining interval on every predicate evaluation.',
      },
      n3: {
        metric: 'log₂(10⁹) ≈ 30 steps',
        details: 'Converges when `lo == hi` at the exact boundary (first `True` / minimum valid capacity) without off-by-one ambiguity.',
      },
    },
    extraSlides: [
      {
        title: 'Binary Search on Answer Space (Monotonic Predicate Template)',
        badge: 'L5 Favorite Pattern',
        body: 'At L5/L6, interviewers rarely ask plain `Arrays.binarySearch`. Instead, they disguise Binary Search inside optimization problems (*Koko Eating Bananas*, *Capacity To Ship Packages Within D Days*, *Split Array Largest Sum*). Whenever `canFinish(capacity)` transitions monotonically from `[False, False, ..., True, True]`, binary-search the **answer range** using the bug-free `lo < hi` lower-bound template:',
        comparison: {
          language: 'java',
          badTitle: 'Linear Capacity Scan — O(n · sum(weights)) TLE!',
          badCode: `// If sum(weights) = 500,000,000, testing +1 each time times out!
int minCap = maxWeight;
while (!canShipWithinDays(weights, days, minCap)) {
  minCap++;
}
return minCap;`,
          goodTitle: 'Binary Search on Monotonic Answer Space — O(n · log(sum))',
          goodCode: `int lo = maxWeight, hi = totalWeight; // [lo, hi] definitely contains answer
while (lo < hi) {
  int mid = lo + (hi - lo) / 2; // Floors toward lo -> safe with hi = mid!
  if (canShipWithinDays(weights, days, mid)) {
    hi = mid;       // mid works! Keep mid as candidate, search smaller
  } else {
    lo = mid + 1;   // mid too small! Strictly discard mid
  }
}
return lo; // lo == hi == exact minimum valid capacity!`,
          whyItMatters: 'Even if `totalWeight` is `10⁹`, `log₂(10⁹)` is just **30** feasibility checks — turning a 500-million-step timeout into `< 1ms`!',
        },
        tradeoffs: {
          title: 'Mastering the 3 Binary Search Templates Without Off-By-One Bugs',
          headers: ['Goal', 'Loop & Midpoint', 'Bound Updates'],
          rows: [
            ['**Exact Target** (or `-1`)', '`while (lo <= hi)` · floor `mid`', '`lo = mid + 1` or `hi = mid - 1` (shrinks every time)'],
            ['**First `True`** (Lower Bound / Min Valid)', '`while (lo < hi)` · floor `mid`', 'Valid: `hi = mid` · Invalid: `lo = mid + 1`'],
            ['**Last `True`** (Upper Bound / Max Valid)', '`while (lo < hi)` · **ceil** `lo + (hi - lo + 1) / 2`', 'Valid: `lo = mid` · Invalid: `hi = mid - 1`'],
          ],
        },
        quickCheck: {
          question: 'In `while (lo < hi)` searching for the **Last `True`** (`lo = mid` when valid, `hi = mid - 1` when invalid), what happens if you use standard floor division `mid = lo + (hi - lo) / 2` when `lo = 4, hi = 5` and `4` is valid?',
          options: [
            {
              id: 'a',
              label: 'Infinite loop! Floor division sets `mid = 4`, and `lo = mid` sets `lo = 4` again — `[4, 5]` never shrinks!',
              why: 'Spot on! Whenever a branch sets `lo = mid`, you MUST bias `mid` upward (`lo + (hi - lo + 1) / 2`) so `mid` becomes `5` and either advances `lo` to `5` or pulls `hi` down to `4`.',
            },
            {
              id: 'b',
              label: 'It throws `ArrayIndexOutOfBoundsException` at index `-1`',
              why: '`mid = 4` is in bounds; the killer bug is an infinite loop on any 2-element interval `[lo, lo + 1]`.',
            },
          ],
          correctId: 'a',
        },
        takeaway: 'Look for monotonic `[False...False, True...True]` predicates; pair `hi = mid` with floor `mid`, and pair `lo = mid` with ceil `mid`.',
      },
    ],
    qaRubric: {
      weakAnswer: 'Write `(left + right) / 2`, guess `<=` vs `<` by trial-and-error until examples pass, and only recognize Binary Search when the input array is explicitly sorted.',
      rubric: [
        'Recognized Binary Search on Answer whenever a decision predicate `feasible(x)` is monotonic over `[lo, hi]`',
        'Set tight lower/upper search bounds (`lo = max(arr)`, `hi = sum(arr)`) and proved the invariant that the optimal answer remains inside `[lo, hi]`',
        'Used overflow-safe midpoint calculation and matched `hi = mid` (floor) or `lo = mid` (ceil) to guarantee loop termination on `hi == lo + 1`',
        'Handled duplicates & rotated-array edge cases (e.g., `nums[lo] == nums[mid] == nums[hi]` worst-case `O(n)` degradation)',
      ],
    },
    references: [
      { label: 'Tech Interview Handbook — Sorting & Binary Search Guide', url: 'https://www.techinterviewhandbook.org/algorithms/sorting-searching/' },
      { label: 'NeetCode Roadmap — Binary Search Problems', url: 'https://neetcode.io/roadmap' },
    ],
  },

  'algo-4-bfs-dfs': {
    nodeDetails: {
      bfs: {
        metric: 'O(V + E) · Level wave',
        details: 'Guarantees shortest hop count in unweighted graphs; peak queue memory scales with max frontier width `O(W)`.',
      },
      dfs: {
        metric: 'O(V + E) · Path depth',
        details: 'Excels at backtracking, connected components, and 3-color directed cycle detection; stack memory scales with max depth `O(H)`.',
      },
      vis: {
        metric: 'Mark on ENQUEUE!',
        details: 'Adding nodes to `visited` at enqueue time (before `poll()`) prevents pushing the same neighbor `k` times from sibling frontier nodes.',
      },
    },
    extraSlides: [
      {
        title: 'The #1 BFS TLE Bug (Late Visited Marking) & Multi-Source Wave BFS',
        badge: 'Graph Mastery',
        body: 'Two details separate L5 hires from rejections in graph rounds: (1) **Always mark `visited` when enqueuing** — waiting until `poll()` causes exponential duplicate queue entries on dense grids! (2) For **Multi-Source Shortest Distance** (*Rotting Oranges*, *Walls and Gates*, *01 Matrix*), push **all** starting sources into the Queue at `level = 0` to expand simultaneously in a single `O(V + E)` pass:',
        comparison: {
          language: 'java',
          badTitle: 'Buggy BFS: Marking Visited on Dequeue -> Queue Memory Explosion!',
          badCode: `queue.offer(start);
while (!queue.isEmpty()) {
  int u = queue.poll();
  visited.add(u); // TOO LATE! 10 neighbors already pushed 'u' 10 times!
  for (int v : adj.get(u)) {
    if (!visited.contains(v)) queue.offer(v);
  }
}`,
          goodTitle: 'Production Multi-Source Level-Order BFS — Strict O(V + E)',
          goodCode: `for (int src : initialSources) {
  if (visited.add(src)) queue.offer(src); // Mark visited BEFORE enqueue!
}
int steps = 0;
while (!queue.isEmpty()) {
  for (int sz = queue.size(); sz > 0; sz--) { // Snapshot current wave size
    int u = queue.poll();
    if (isTarget(u)) return steps;
    for (int v : adj.get(u)) {
      if (visited.add(v)) queue.offer(v);     // Enqueued AT MOST ONCE!
    }
  }
  steps++;
}`,
          whyItMatters: 'On a `200 × 200` grid, marking `visited` on `poll()` instead of `offer()` lets every diamond of 4 neighbors double-enqueue cells exponentially (`2^d`), causing instant Memory Limit Exceeded!',
        },
        tradeoffs: {
          title: 'BFS vs. DFS vs. Topological Sort Decision Matrix',
          headers: ['Graph Problem Type', 'Best Algorithm', 'Key Pitfall to Avoid'],
          rows: [
            ['**Shortest Hops** / Multi-Source Spread (unweighted)', '**BFS** (Single or Multi-Source Queue)', 'Marking `visited` on `poll()` instead of `offer()`'],
            ['**Directed Cycle Detection** & Build Order (`Course Schedule`)', '**Kahn’s BFS** (`inDegree == 0`) or **3-Color DFS**', 'Using a simple 2-state `boolean visited` on a directed graph (flags diamond DAGs as cycles!)'],
            ['**Exhaustive Path Backtracking** / Deep Skewed Graphs', '**DFS** (unmark path state on backtrack; iterative stack if `V > 10⁴`)', 'Recursive DFS hitting JVM/JS call-stack `StackOverflowError` on `100,000`-node chains'],
          ],
        },
        quickCheck: {
          question: 'Why does a simple 2-state `Set<Node> visited` falsely report a cycle on a valid Directed Acyclic Graph (DAG) like `A -> B`, `A -> C`, `B -> D`, `C -> D` during DFS?',
          options: [
            {
              id: 'a',
              label: '`HashSet` cannot hash directed graph nodes without overriding `compareTo`',
              why: 'Hashing works fine; the flaw is failing to distinguish nodes *currently on the active recursion stack* from already-completed branches.',
            },
            {
              id: 'b',
              label: '`D` is visited via `A -> B -> D` and finishes; when `A -> C -> D` sees `D` in `visited`, `D` is a cross-edge to a finished branch, NOT an ancestor back-edge!',
              why: '100% right! Directed cycle detection requires **3 states** (`0 = UNVISITED`, `1 = VISITING` on current stack, `2 = VISITED` done) — only hitting state `1` proves a true back-edge cycle (or use Kahn’s `inDegree` BFS verifying `processed == V`).',
            },
          ],
          correctId: 'b',
        },
        takeaway: 'Mark `visited` at enqueue time in BFS, seed all `d = 0` origins together for Multi-Source BFS, and use 3-color states or Kahn’s `inDegree` for directed cycles.',
      },
    ],
    qaRubric: {
      weakAnswer: 'BFS and DFS both traverse graphs in `O(n)` using a `visited` boolean array; run a separate BFS from every rotten orange / gate to find nearest distances.',
      rubric: [
        'Stated exact graph time complexity `O(V + E)` and contrasted space profiles: BFS frontier width `O(W)` vs. DFS recursion depth `O(H)` (plus call-stack overflow mitigation via explicit stack)',
        'Marked `visited` upon **enqueue** (not dequeue) to guarantee each vertex enters the queue at most once',
        'Collapsed `S` repeated BFS runs `O(S · (V + E))` into one Multi-Source BFS `O(V + E)` by enqueuing all zero-distance sources initially',
        'Used 3-color DFS (`VISITING` vs `VISITED`) or Kahn’s `inDegree` BFS for directed cycle detection and topological ordering',
      ],
    },
    references: [
      { label: 'Tech Interview Handbook — Graph BFS, DFS & Topological Sort', url: 'https://www.techinterviewhandbook.org/algorithms/graph/' },
      { label: 'Tech Interview Handbook — Tree Traversal Cheatsheet', url: 'https://www.techinterviewhandbook.org/algorithms/tree/' },
    ],
  },

  'algo-5-dp': {
    nodeDetails: {
      d1: {
        metric: 'Base case O(1)',
        details: 'Anchor smallest trivial subproblems (`dp[0]`, `dp[1]`) explicitly so recurrence lookups never go out of bounds.',
      },
      d2: {
        metric: 'State definition',
        details: 'Crisply state in plain English what `dp[i]` (or `dp[i][j]`) represents *before* writing a single line of code.',
      },
      d3: {
        metric: 'Transition choices',
        details: 'Combine optimal subproblem answers (`min`, `max`, `sum`, `OR`) across all legal last-step decisions.',
      },
      d4: {
        metric: 'Space optimization',
        details: 'When `dp[i]` only depends on `dp[i-1]` and `dp[i-2]`, drop the `O(n)` array for two rolling scalars in `O(1)` RAM!',
      },
    },
    extraSlides: [
      {
        title: 'From O(2^n) Recursion → Tabulation → Rolling Space Optimization',
        badge: 'Staff DP Progression',
        body: 'Walking an interviewer cleanly from **Recurrence → Memoization → Bottom-Up Tabulation → Space-Optimized DP** is a guaranteed Strong-Hire signal. Notice how **0/1 Knapsack** (*Partition Equal Subset Sum*, *Target Sum*) compresses an `O(N · W)` 2D grid into a single `O(W)` 1D array by iterating capacity **backwards**:',
        comparison: {
          language: 'typescript',
          badTitle: 'Unmemoized Recursion — O(2^n) Exponential Re-computation',
          badCode: `function canPartitionRec(nums: number[], idx: number, rem: number): boolean {
  if (rem === 0) return true;
  if (idx >= nums.length || rem < 0) return false;
  // Re-solves identical (idx, rem) pairs millions of times!
  return canPartitionRec(nums, idx + 1, rem - nums[idx])
      || canPartitionRec(nums, idx + 1, rem);
}`,
          goodTitle: '1D Space-Optimized 0/1 Knapsack — O(n · target) Time, O(target) Space',
          goodCode: `const dp = new Uint8Array(target + 1);
dp[0] = 1; // Base case: sum 0 is always achievable with 0 items
for (const num of nums) {
  // MUST iterate BACKWARDS so each item is used at most ONCE (0/1)!
  for (let s = target; s >= num; s--) {
    if (dp[s - num]) dp[s] = 1;
  }
}
return dp[target] === 1;`,
          whyItMatters: 'Compressing a `200 × 20,000` 2D table into a single `20,000`-byte `Uint8Array` fits completely inside CPU L1 cache and cuts memory allocation by 200×!',
        },
        tradeoffs: {
          title: 'Top-Down Memoization vs. Bottom-Up Tabulation vs. Rolling State',
          headers: ['DP Implementation', 'When It Wins', 'Trade-Off / Watchout'],
          rows: [
            ['**Top-Down Memoization**', 'Sparse state spaces where many `(i, j)` states are unreachable', 'Recursion overhead & `StackOverflowError` when depth `> 10,000`'],
            ['**Bottom-Up 2D Tabulation**', 'Dense subproblems (LCS, Edit Distance) & path reconstruction', 'Allocates full `O(N · M)` matrix in heap memory'],
            ['**Rolling 1D / Scalar DP**', 'Production-optimal memory (`O(min(N, M))` or `O(1)`) when only final value needed', 'Cannot directly backtrack full chosen sequence without extra bookkeeping'],
          ],
        },
        quickCheck: {
          question: 'In 1D DP `for (const coin of coins) { for (let s = coin; s <= amount; s++) ... }` (iterating `s` **FORWARDS** vs. **BACKWARDS**), what changes mathematically?',
          options: [
            {
              id: 'a',
              label: 'Iterating FORWARDS (`coin -> amount`) turns 0/1 Knapsack into **Unbounded Knapsack** (Coin Change), intentionally allowing the same coin to be reused multiple times!',
              why: 'Nailed it! Forward scan reads `dp[s - coin]` *already updated during the current `coin` iteration* (unlimited reuse), whereas backward scan (`amount -> coin`) reads `dp[s - coin]` from the *previous* item row (at-most-once 0/1 use).',
            },
            {
              id: 'b',
              label: 'Forward iteration is `O(n²)` whereas backward iteration is `O(n log n)`',
              why: 'Both execute the exact same number of operations `O(n · amount)`; loop direction controls whether an item can feed into itself within the same pass.',
            },
          ],
          correctId: 'a',
        },
        takeaway: 'State the 4 pillars out loud: State definition, Recurrence, Base cases, and Topological iteration order — then offer rolling-array space compression.',
      },
    ],
    qaRubric: {
      weakAnswer: 'Jump straight into coding a 2D array without defining what `dp[i][j]` means, or confuse Greedy problems with DP without proving overlapping subproblems.',
      rubric: [
        'Articulated crisp state definition, transition equation, and base cases before writing loop code',
        'Calculated exact time complexity `(# of unique states) × (work per transition)` and noted pseudo-polynomial `O(n · W)` nuance on knapsack capacities',
        'Explained Top-Down (sparse reachability) vs. Bottom-Up (zero recursion stack, cache-friendly) trade-offs',
        'Demonstrated space optimization (2-row / 1-row rolling state, plus backward vs. forward loop invariant for 0/1 vs. Unbounded choices)',
      ],
    },
    references: [
      { label: 'Tech Interview Handbook — Dynamic Programming Cheatsheet', url: 'https://www.techinterviewhandbook.org/algorithms/dynamic-programming/' },
      { label: 'NeetCode Roadmap — 1-D & 2-D Dynamic Programming', url: 'https://neetcode.io/roadmap' },
    ],
  },

  'algo-6-dijkstra': {
    nodeDetails: {
      a: {
        metric: 'dist[src] = 0',
        details: 'Non-negative edge weights ensure the global minimum node in the Min-Heap can never be improved via a longer detour.',
      },
      b: {
        metric: 'Lazy skip d > dist[u]',
        details: 'Instead of `O(V)` heap removal on relaxation, push the improved `(newDist, v)` pair and skip stale entries in `O(1)` when popped!',
      },
      c: {
        metric: 'O((V + E) log V)',
        details: 'At most `E` relaxations push to the heap, and `log(E) <= log(V²) = 2 log(V)` keeps every heap operation `O(log V)`.',
      },
    },
    extraSlides: [
      {
        title: 'Lazy-Deletion Dijkstra Template & Shortest-Path Selection Matrix',
        badge: 'Weighted Graph Standard',
        body: 'Standard `PriorityQueue` implementations in Java/JS lack an `O(log V)` `decreaseKey()` method — calling `pq.remove()` inside an edge loop silently degrades Dijkstra to `O(E · V)`! Instead, push duplicate improved `(newDist, v)` pairs and discard stale entries upon `poll()` with a **1-line guard** (`if (d > dist[u]) continue;`):',
        comparison: {
          language: 'java',
          badTitle: 'Slow / Buggy Dijkstra: pq.remove() or Missing Stale-Entry Guard',
          badCode: `while (!pq.isEmpty()) {
  int[] cur = pq.poll();
  int d = cur[0], u = cur[1];
  // BUG: Missing 'if (d > dist[u]) continue;' re-relaxes all of u's edges
  // multiple times — OR calling pq.remove(...) costs O(V) linear scan!
  for (int[] e : adj.get(u)) {
    if (d + e[1] < dist[e[0]]) {
      dist[e[0]] = d + e[1];
      pq.offer(new int[]{dist[e[0]], e[0]});
    }
  }
}`,
          goodTitle: 'Canonical Lazy-Deletion Dijkstra — Clean O((V + E) log V)',
          goodCode: `int[] dist = new int[n];
Arrays.fill(dist, Integer.MAX_VALUE);
dist[src] = 0;
PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));
pq.offer(new int[]{0, src});

while (!pq.isEmpty()) {
  int[] cur = pq.poll();
  int d = cur[0], u = cur[1];
  if (u == dst) return d;         // Early exit: first pop of dst is optimal!
  if (d > dist[u]) continue;      // O(1) lazy skip of outdated heap entries!
  for (int[] edge : adj.get(u)) {
    int v = edge[0], w = edge[1];
    if (d + w < dist[v]) {
      dist[v] = d + w;
      pq.offer(new int[]{dist[v], v});
    }
  }
}`,
          whyItMatters: 'With `if (d > dist[u]) continue;`, each vertex’s adjacency list is expanded **at most once**, guaranteeing strict `O((V + E) log V)` runtime and allowing safe early exit the moment `u == dst` is popped!',
        },
        tradeoffs: {
          title: 'Choosing the Exact Shortest-Path Algorithm',
          headers: ['Edge Weight Constraint', 'Optimal Algorithm', 'Time Complexity'],
          rows: [
            ['All weights **`1`** (or **`0` and `1`**)', '**BFS Queue** (or **0-1 BFS Deque**: `0`→front, `1`→back)', '**`O(V + E)`** (No `log V` heap overhead!)'],
            ['**Non-negative** weights (`w >= 0`)', '**Dijkstra + Min-Heap** (or **A*** with admissible heuristic)', '**`O((V + E) log V)`**'],
            ['**Negative** weights or **At-Most-K Stops** (`LC 787`)', '**Bellman-Ford** (`V-1` or `K` edge-relaxation rounds)', '**`O(V · E)`** (or `O(K · E)`) + detects negative cycles'],
          ],
        },
        quickCheck: {
          question: 'Why does Dijkstra’s algorithm produce a WRONG shortest path when an edge has a negative weight (e.g., `A->B = 5`, `A->C = 2`, `B->C = -10`), even if there is NO negative cycle?',
          options: [
            {
              id: 'a',
              label: '`PriorityQueue` throws `IllegalArgumentException` whenever negative integers are compared',
              why: '`Comparator.comparingInt` compares negative integers without issue; the bug is the greedy finality invariant.',
            },
            {
              id: 'b',
              label: 'Dijkstra pops `C (2)` first and locks `dist[C] = 2` as final, assuming `B (5)` could only add `>= 0` cost — missing `A -> B -> C = 5 + (-10) = -5`!',
              why: 'Exact! Non-negative weights are what make popping the current heap minimum irrevocably optimal. With negative edges (and no cycles), Bellman-Ford or SPFA is required.',
            },
          ],
          correctId: 'b',
        },
        takeaway: 'Always write `if (d > dist[u]) continue;` in lazy Dijkstra, exit early on `poll() == dst` (not on `offer()`!), and switch to 0-1 BFS or Bellman-Ford when edge constraints shift.',
      },
    ],
    qaRubric: {
      weakAnswer: 'Return `dist[dst]` the moment `dst` is first *pushed* into the PriorityQueue, or say Dijkstra handles negative edges as long as you add `+1000` offset to every edge weight.',
      rubric: [
        'Explained why adding a constant `+C` to all edges breaks shortest paths (a 4-edge path gets penalized `+4C` vs `+1C` for a 1-edge path!)',
        'Used lazy heap deletion (`if (d > dist[u]) continue`) instead of linear `pq.remove()`, deriving `O((V + E) log V)` via `log E <= 2 log V`',
        'Exited early only when `dst` is **popped** from the Min-Heap (never when first seen/enqueued!)',
        'Selected 0-1 BFS (`O(V + E)`), Bellman-Ford (`O(K · E)` for bounded stops / negative edges), or Floyd-Warshall (`O(V³)` all-pairs) appropriately',
      ],
    },
    references: [
      { label: 'NeetCode Roadmap — Advanced Graphs (Dijkstra & Bellman-Ford)', url: 'https://neetcode.io/roadmap' },
      { label: 'Tech Interview Handbook — Graph Algorithms Reference', url: 'https://www.techinterviewhandbook.org/algorithms/graph/' },
    ],
  },

  /* ============================================================================
   * 2. DESIGN PATTERNS (9 LEVELS)
   * ============================================================================ */

  'dp-1-singleton': {
    nodeDetails: {
      a: {
        metric: 'Zero direct `new`',
        details: 'Services consume the shared pool through a constructor-injected interface rather than hardcoding static `Pool.getInstance()` calls.',
      },
      b: {
        metric: 'Thread-safe init',
        details: 'Concurrent startup threads cannot race to open duplicate 20-socket connection pools.',
      },
      s: {
        metric: '1 lifecycle per JVM/App',
        details: 'Holds stateless or thread-safe infrastructure resources (DB pool, OTel tracer), never mutable request/session state!',
      },
    },
    extraSlides: [
      {
        title: 'Thread-Safe Initialization vs. DI-Managed Singletons',
        badge: 'GoF vs. Modern DI',
        body: 'In Senior interviews, writing a naive lazy `Singleton.getInstance()` triggers two immediate follow-ups: (1) **Multithreaded race conditions / JVM instruction reordering**, and (2) **Why static `getInstance()` is often a testing anti-pattern**. Compare naive global state against Java’s **Initialization-on-Demand Holder** (or `enum`) and Spring/NestJS **DI-scoped Singletons**:',
        comparison: {
          language: 'java',
          badTitle: 'Race-Prone Static Singleton + Untestable Global Coupling',
          badCode: `public class DbPool {
  private static DbPool instance; // NOT thread-safe & NOT volatile!
  private DbPool() {}
  public static DbPool getInstance() {
    if (instance == null) instance = new DbPool(); // 2 threads open 2 pools!
    return instance;
  }
}
// Caller tightly coupled to real DB in unit tests:
class OrderService { void save() { DbPool.getInstance().query(...); } }`,
          goodTitle: 'Lock-Free Holder Singleton + Constructor DI Interface',
          goodCode: `public final class HikariDbPool implements ConnectionPool {
  private HikariDbPool() {}
  private static final class Holder { // JVM classloader guarantees thread safety!
    static final HikariDbPool INSTANCE = new HikariDbPool();
  }
  public static ConnectionPool getInstance() { return Holder.INSTANCE; }
}
// Even better in Spring / NestJS: inject interface, let DI manage 1 instance!
class OrderService {
  constructor(private final ConnectionPool pool) { this.pool = pool; }
}`,
          whyItMatters: 'JVM class initialization (`Holder.INSTANCE`) guarantees lazy, lock-free thread safety without `synchronized` contention — and injecting `ConnectionPool` via constructor lets parallel unit tests pass isolated fakes!',
        },
        tradeoffs: {
          title: 'When to Use Singleton vs. When NOT to Use It',
          headers: ['Approach', 'Best Fit', 'When NOT to Use / Pitfall'],
          rows: [
            ['**DI Container Singleton** (`@Service`, `@Injectable`)', '95% of backend services, repositories, HTTP clients, DB pools', 'Storing per-request user/tenant fields on a singleton bean leaks data across users!'],
            ['**Bill Pugh Holder / Java `enum` Singleton**', 'Standalone SDKs/libraries without a DI framework (`Runtime.getRuntime()`)', 'Calling `Singleton.getInstance()` deep inside domain classes hides dependencies'],
            ['**Mutable Global State Singleton**', '**Never in production domain logic**', 'Serializes parallel test suites because Test A’s mutation pollutes Test B!'],
          ],
        },
        quickCheck: {
          question: 'In Java Double-Checked Locking (`if (inst == null) { synchronized (Cls.class) { if (inst == null) inst = new Cls(); } }`), why is `volatile` still required on `private static volatile Cls inst`?',
          options: [
            {
              id: 'a',
              label: 'Without `volatile`, JVM CPU reordering can write the memory reference to `inst` BEFORE the constructor finishes initializing fields — handing Thread B a half-initialized object!',
              why: 'Textbook L6 Java Memory Model answer! `volatile` establishes a happens-before memory barrier preventing `inst = new Cls()` store reordering.',
            },
            {
              id: 'b',
              label: 'Without `volatile`, the `synchronized` keyword is ignored by the JVM JIT compiler',
              why: '`synchronized` still locks for Thread A, but Thread B reads `if (inst == null)` *outside* the `synchronized` block and can see a reordered non-null pointer.',
            },
          ],
          correctId: 'a',
        },
        takeaway: 'Scope shared infrastructure to 1 instance via your DI container (or thread-safe Holder/`enum`), inject it via an interface, and keep singletons free of mutable per-request state.',
      },
    ],
    qaRubric: {
      weakAnswer: 'Singleton just means a static `getInstance()` with `if (instance == null) instance = new Foo()`, and you should use it anywhere multiple classes need access to data.',
      rubric: [
        'Addressed concurrency safety: explained Double-Checked Locking + `volatile` happens-before barrier, Bill Pugh static holder, or `enum` serialization/reflection safety',
        'Identified why static `getInstance()` acts as hidden global state that breaks Dependency Inversion and parallel test isolation',
        'Distinguished GoF class-enforced Singleton from DI-container-scoped singletons (Spring `@Scope("singleton")`, NestJS providers)',
        'Warned against storing mutable request/user state on a singleton (cross-tenant data bleed concurrency bug)',
      ],
    },
    references: [
      { label: 'Refactoring.Guru — Singleton Pattern & Code Smells', url: 'https://refactoring.guru/design-patterns/singleton' },
      { label: 'Martin Fowler — Inversion of Control Containers & Dependency Injection', url: 'https://martinfowler.com/articles/injection.html' },
    ],
  },

  'dp-2-factory': {
    nodeDetails: {
      c: {
        metric: 'Zero concrete imports',
        details: 'Business callers depend purely on the `Notifier` contract — new channels ship with zero edits to `AlertService`.',
      },
      f: {
        metric: 'Centralized wiring',
        details: 'Validates config, credentials, and runtime type tokens in one place (or resolves from a DI provider map).',
      },
      p: {
        metric: 'Polymorphic contract',
        details: 'Every concrete product (`EmailNotifier`, `SlackNotifier`, `WebhookNotifier`) honors the exact same `send(msg)` Liskov contract.',
      },
    },
    extraSlides: [
      {
        title: 'Killing Scattered `new` Conditionals with Registry-Backed Factories',
        badge: 'Creational Architecture',
        body: 'A classic junior mistake is moving a `switch` into a `SimpleFactory` that still requires editing the factory file every week. In Spring (`List<Notifier>` multi-binding), NestJS, or TypeScript registries, combine **Factory + Map Registry** so new implementations self-register cleanly — and know how **Factory Method** differs from **Abstract Factory**:',
        comparison: {
          language: 'typescript',
          badTitle: 'Scattered Concrete Instantiation Across 15 Call Sites',
          badCode: `// Duplicated in CheckoutService, RefundService, BillingCron...
let notifier: EmailNotifier | SmsNotifier;
if (prefs.channel === 'email') {
  notifier = new EmailNotifier(process.env.SES_KEY!, 3000);
} else {
  notifier = new SmsNotifier(process.env.TWILIO_SID!, true);
}
await notifier.send(user.id, message);`,
          goodTitle: 'Registry-Backed Factory Returning Pure Interface (JDK / Spring Style)',
          goodCode: `export interface Notifier { send(userId: string, body: string): Promise<void>; }

export class NotifierFactory {
  constructor(private readonly creators: ReadonlyMap<string, () => Notifier>) {}

  create(channel: string): Notifier {
    const build = this.creators.get(channel);
    if (!build) throw new Error('Unsupported channel: ' + channel);
    return build();
  }
}`,
          whyItMatters: 'Real frameworks rely on this everywhere: JDK `Calendar.getInstance()` / `NumberFormat.getInstance()`, SLF4J `LoggerFactory.getLogger()`, and Spring `BeanFactory` decouple callers from concrete implementations and setup config.',
        },
        tradeoffs: {
          title: 'Simple Factory vs. Factory Method vs. Abstract Factory',
          headers: ['Pattern Variant', 'When to Use', 'When NOT to Use'],
          rows: [
            ['**Static / Simple Factory** (`Instant.ofEpochSecond`)', 'Named constructors, instance caching (`Integer.valueOf`), parsing 1 type family', 'When subclasses or plugins need to override creation polymorphically'],
            ['**Factory Method** (Creator interface / Registry)', 'Runtime selection of **one product interface** (e.g. Payment / Parser / Transport)', 'When there is only 1 concrete implementation and zero realistic variation (YAGNI!)'],
            ['**Abstract Factory** (Suite of factories)', 'Creating **coherent families** of products (e.g. `{ BlobStore, Queue, KMS }` for AWS vs GCP)', 'When products don’t belong to cross-dependent families — adds heavy interface ceremony'],
          ],
        },
        quickCheck: {
          question: 'Your cloud platform layer must ensure an AWS deployment NEVER accidentally mixes `AwsS3Storage` with `GcpPubSubQueue` or `AzureKeyVault`. Which pattern enforces family consistency at compile/wiring time?',
          options: [
            {
              id: 'a',
              label: 'Singleton Pattern on each individual storage and queue class',
              why: 'Singletons restrict instance count to 1, not cross-product provider compatibility.',
            },
            {
              id: 'b',
              label: '**Abstract Factory** (`CloudInfraFactory` exposing `createStorage()`, `createQueue()`, `createVault()`) implemented by `AwsInfraFactory` and `GcpInfraFactory`',
              why: 'Exact! Injecting one `CloudInfraFactory` guarantees every created product belongs to the same compatible cloud family.',
            },
          ],
          correctId: 'b',
        },
        takeaway: 'Use Factory Method / Registry for runtime selection of one product interface, Abstract Factory for compatible product families, and plain `new` when only one concrete type exists.',
      },
    ],
    qaRubric: {
      weakAnswer: 'Factory is any helper function with a big `if/else` returning objects, and you should wrap every `new` call in the codebase inside a Factory class.',
      rubric: [
        'Clearly differentiated Static Creation Method (`List.of`), GoF Factory Method, and Abstract Factory (single product vs. compatible family of products)',
        'Ensured callers depend strictly on the returned product interface rather than casting back to concrete types (`instanceof` smell)',
        'Replaced growing `switch` blocks inside factories with DI multi-bindings (`Map<Channel, Notifier>`) when implementations scale',
        'Applied YAGNI: avoided Factory indirection for simple domain value objects or classes with a single implementation',
      ],
    },
    references: [
      { label: 'Refactoring.Guru — Factory Method Pattern', url: 'https://refactoring.guru/design-patterns/factory-method' },
      { label: 'Refactoring.Guru — Abstract Factory vs. Factory Method', url: 'https://refactoring.guru/design-patterns/abstract-factory' },
    ],
  },

  'dp-3-builder': {
    extraSlides: [
      {
        title: 'Why Builder Beats Both Telescoping Constructors AND Mutable Setters',
        badge: 'Immutability & Invariants',
        body: 'Developers often try to fix an 8-argument telescoping constructor by creating an empty `new HttpConfig()` with 8 `setX()` methods (the **JavaBeans anti-pattern**). That breaks **immutability** and lets callers use a half-configured object! A production **Builder** (like JDK 11 `HttpRequest.newBuilder()`, OkHttp, or Protobuf builders) accumulates state privately, enforces **cross-field invariants** inside `.build()`, and returns a frozen immutable instance:',
        comparison: {
          language: 'typescript',
          badTitle: 'Telescoping Constructor OR Mutable Half-Initialized Setters',
          badCode: `// Smell 1: Unreadable boolean/number positional traps
const client = new RpcClient('api.internal', 443, true, false, 2000, 5, null);

// Smell 2: Mutable setters allow invalid state (mTLS=true with cert=null!)
const cfg = new MutableRpcConfig();
cfg.setUseMtls(true); // <-- Exposed across async calls BEFORE cert is set!`,
          goodTitle: 'Immutable Class + Validating Builder Enforcing Cross-Field Rules',
          goodCode: `export class RpcConfig {
  private constructor(
    readonly host: string,
    readonly timeoutMs: number,
    readonly useMtls: boolean,
    readonly clientCertPem?: string,
  ) { Object.freeze(this); }

  static builder(host: string) { return new RpcConfigBuilder(host); }
}
// Inside RpcConfigBuilder.build():
build(): RpcConfig {
  if (this.timeoutMs <= 0) throw new Error('timeoutMs must be > 0');
  if (this.useMtls && !this.clientCertPem) throw new Error('mTLS requires clientCertPem');
  return new RpcConfig(this.host, this.timeoutMs, this.useMtls, this.clientCertPem);
}`,
          whyItMatters: 'Once `.build()` succeeds, every consumer gets a thread-safe, `readonly` value guaranteed to satisfy cross-field rules (`useMtls => clientCertPem != null`) — impossible to enforce in isolated one-by-one setters!',
        },
        tradeoffs: {
          title: 'Builder Pattern vs. Language Idioms Decision Matrix',
          headers: ['Construction Mechanism', 'When to Use', 'When NOT to Use'],
          rows: [
            ['**Direct Constructor / TS Options Object**', '1–3 required fields, or TypeScript/Kotlin named args with simple defaults', 'Java/Go types with 5+ same-typed primitives (`String, String, boolean, boolean`)'],
            ['**Classic Validating Builder**', 'Immutable objects with 4+ optional settings, defensive collection copies, or cross-field invariants', 'Trivial 2-field DTOs where writing a 40-line Builder class is pure boilerplate'],
            ['**Test Data Builder** (`aUser().withVip().build()`)', 'Unit test fixtures with sensible defaults so tests override ONLY the 1 field under test', 'Sharing a single stateful Builder instance across parallel tests without cloning!'],
          ],
        },
        quickCheck: {
          question: 'Why must a Builder make a **defensive copy** of mutable collections (e.g., `List.copyOf(this.headers)` in Java or `[...this.headers]` in TS) inside `.build()`?',
          options: [
            {
              id: 'a',
              label: 'Otherwise, reusing the Builder (or mutating the original input array) after `.build()` silently mutates the "immutable" built object!',
              why: 'Spot on! Sharing a raw mutable array/Map reference between the Builder and the built product breaks immutability if `.header(...)` is called again on the same builder.',
            },
            {
              id: 'b',
              label: 'Garbage Collection cannot collect Builders unless arrays are copied',
              why: 'GC handles shared references fine; the real danger is aliasing bugs corrupting an allegedly immutable product.',
            },
          ],
          correctId: 'a',
        },
        takeaway: 'Require mandatory fields upfront (`builder(host)`), chain optional config fluently, defensive-copy collections, and validate cross-field invariants atomically inside `.build()`.',
      },
    ],
    qaRubric: {
      weakAnswer: 'Builder just adds `.setX().setY()` method chaining for aesthetics, and you don’t need validation in `.build()` if callers pass valid arguments.',
      rubric: [
        'Contrasted Builder against BOTH Telescoping Constructors (readability/type-swap bugs) AND JavaBeans Setters (mutable, partially constructed thread-unsafe state)',
        'Enforced atomic cross-field invariants and defensive copies of mutable collections inside `.build()` before returning an immutable object',
        'Adapted idiomatically to the target language (TS named options + schema/factory vs. Java fluent `Builder` / `@Builder` / Staged Step-Builder)',
        'Highlighted Test Data Builders (`OrderBuilder.aPaidOrder().withTotal(0).build()`) for resilient unit tests decoupled from constructor changes',
      ],
    },
    references: [
      { label: 'Refactoring.Guru — Builder Pattern & Tradeoffs', url: 'https://refactoring.guru/design-patterns/builder' },
      { label: 'Martin Fowler — FluentInterface Design', url: 'https://martinfowler.com/bliki/FluentInterface.html' },
    ],
  },

  'dp-4-adapter': {
    nodeDetails: {
      a: {
        metric: 'Domain-owned port',
        details: 'Core checkout domain defines `PaymentGateway.charge(Money)` using domain types — never importing vendor SDK types!',
      },
      ad: {
        metric: 'Boundary translator',
        details: 'Maps `Money(5000, "USD")` to vendor payloads AND translates vendor exceptions (`AdyenHttp503`) into domain errors (`TransientPaymentError`).',
      },
      l: {
        metric: 'Quarantined 3rd-party',
        details: 'Upgrading or replacing the vendor SDK touches ONLY this single adapter file and its integration test.',
      },
    },
    extraSlides: [
      {
        title: 'Preventing Vendor SDK Leakage with Object Adapters',
        badge: 'Anti-Corruption Layer',
        body: 'In production codebases, teams often wrap a 3rd-party SDK halfway — letting `Stripe.PaymentIntent` or `AxiosError` leak straight out of the return type into 30 domain files! A true **Object Adapter** acts as a DDD **Anti-Corruption Layer**: the **caller/domain owns the interface**, and the adapter translates **inputs, outputs, AND error types** at the edge (just like JDK `InputStreamReader`, `Arrays.asList()`, or Node `Readable.toWeb()`):',
        comparison: {
          language: 'typescript',
          badTitle: 'Leaky Wrapper (Exposes Vendor Types & Exceptions to Domain!)',
          badCode: `// BAD: Return type & thrown errors are still vendor-specific Stripe types!
export class StripeHelper {
  async pay(cents: number): Promise<Stripe.PaymentIntent> {
    return this.stripe.paymentIntents.create({ amount: cents, currency: 'usd' });
  }
}
// Every caller must still import 'stripe' and catch StripeRateLimitError!`,
          goodTitle: 'Clean Object Adapter Implementing Domain-Owned Port',
          goodCode: `export interface PaymentPort {
  charge(key: string, amountCents: number): Promise<{ txId: string; settled: boolean }>;
}

export class StripePaymentAdapter implements PaymentPort {
  constructor(private readonly sdk: StripeSdk) {} // Composition (Object Adapter)

  async charge(key: string, amountCents: number) {
    try {
      const res = await this.sdk.createIntent({ amount: amountCents, idempotencyKey: key });
      return { txId: res.id, settled: res.status === 'succeeded' };
    } catch (err) {
      throw mapStripeErrorToDomainError(err); // Zero vendor error leakage!
    }
  }
}`,
          whyItMatters: 'When you migrate from Stripe to Adyen (or run dual-provider routing by country), `CheckoutService` changes **zero lines** because zero Stripe types or error classes ever crossed the `PaymentPort` boundary.',
        },
        tradeoffs: {
          title: 'Object Adapter vs. Class Adapter vs. Direct Refactoring',
          headers: ['Choice', 'When to Use', 'When NOT to Use'],
          rows: [
            ['**Object Adapter** (Composition)', 'Wrapping external SDKs, legacy clients, `final` classes, or multi-provider ports', 'Internal classes you completely own and can simply rename/refactor directly!'],
            ['**Class Adapter** (Inheritance)', 'Rare C++ cases needing protected method overrides without extra pointer indirection', 'Java/TS single-inheritance languages — couples your type hierarchy to vendor internals!'],
            ['**Two-Way / Bi-Directional Adapter**', 'Strangler-Fig migrations where old & new subsystems temporarily call each other', 'Permanent architecture — delete transitional adapters once legacy cutover completes'],
          ],
        },
        quickCheck: {
          question: 'Why should an Adapter ALWAYS favor **composition** (`private readonly sdk: VendorSdk`) over **inheritance** (`class MyPayment extends VendorSdk implements PaymentPort`)?',
          options: [
            {
              id: 'a',
              label: 'Composition automatically runs 10× faster on V8 and JVM than virtual method dispatch',
              why: 'Performance difference is negligible; the win is architectural encapsulation and decoupling.',
            },
            {
              id: 'b',
              label: 'Inheritance leaks all 80 public vendor methods onto your adapter type, breaks if `VendorSdk` is `final`, and cannot adapt `VendorSdk` subclasses polymorphically!',
              why: 'Spot on! Composition ("favor composition over inheritance") hides the vendor’s surface area completely behind your clean `PaymentPort` contract.',
            },
          ],
          correctId: 'b',
        },
        takeaway: 'Let your core domain define the interface, wrap external/legacy APIs via composition, and translate inputs, outputs, AND exceptions at the adapter boundary.',
      },
    ],
    qaRubric: {
      weakAnswer: 'Adapter just renames one method to another, and you can still return the 3rd-party SDK’s response object and let callers catch vendor exceptions.',
      rubric: [
        'Insisted that the **client/domain owns the target interface** (Dependency Inversion) and zero vendor types or exceptions leak across it',
        'Preferred Object Adapter (composition) over Class Adapter (inheritance), explaining why inheritance leaks vendor methods and fails on `final` SDK types',
        'Distinguished Adapter (bridges incompatible interface) from Decorator (enhances same interface) and Facade (simplifies multi-class subsystem with new API)',
        'Avoided wrapping internal code you own when a direct IDE refactor solves the mismatch without extra indirection',
      ],
    },
    references: [
      { label: 'Refactoring.Guru — Adapter Pattern (Object vs. Class)', url: 'https://refactoring.guru/design-patterns/adapter' },
      { label: 'Martin Fowler — Gateway Wrapper for External Systems', url: 'https://martinfowler.com/eaaCatalog/gateway.html' },
    ],
  },

  'dp-5-decorator': {
    nodeDetails: {
      l: {
        metric: 'Outermost: Observability',
        details: 'Captures end-to-end latency & status across cache hits AND retries because it wraps the entire stack.',
      },
      c: {
        metric: 'Middle: Short-circuit',
        details: 'Returns cached hits in `<1ms` without invoking downstream retries or hitting Postgres.',
      },
      db: {
        metric: 'Core: Single job',
        details: '`PostgresRepo` contains pure SQL queries — completely uncluttered by Redis, metrics, or retry loops!',
      },
    },
    extraSlides: [
      {
        title: 'Eliminating 2^N Subclass Explosions & Mastering Wrapper Ordering',
        badge: 'Composable Middleware',
        body: 'Imagine supporting `Cache`, `Retry`, `Metrics`, and `CircuitBreaker` on an HTTP or DB client via inheritance: `4` optional features create `2⁴ = 16` rigid subclasses! **Decorator** reduces `2^k` combinations to `k` focused single-responsibility classes sharing the same interface (just like `java.io.BufferedInputStream(new GZIPInputStream(...))` or Fetch/Express middleware chains):',
        comparison: {
          language: 'typescript',
          badTitle: 'Inheritance Explosion OR Tangled God-Repository',
          badCode: `// Either 16 subclasses (CachedRetryingTracedUserRepo extends RetryingUserRepo...)
// OR 4 boolean flags crammed into one untestable God method:
async findUser(id: string, useCache: boolean, withRetry: boolean, trace: boolean) {
  if (trace) console.time(id);
  if (useCache && cache.has(id)) return cache.get(id);
  // ... 90 lines of tangled retry + SQL + metrics spaghetti ...
}`,
          goodTitle: 'Clean Composable Decorators Sharing One `UserRepo` Interface',
          goodCode: `export class CachingUserRepo implements UserRepo {
  constructor(private readonly inner: UserRepo, private readonly ttlCache: Cache) {}
  async findById(id: string): Promise<User | null> {
    const hit = await this.ttlCache.get(id);
    if (hit) return hit;
    const user = await this.inner.findById(id); // Delegate inward!
    if (user) await this.ttlCache.set(id, user, 60_000);
    return user;
  }
}
// Wire any combination cleanly in DI:
const repo: UserRepo = new MetricsUserRepo(new CachingUserRepo(new RetryUserRepo(pgRepo), redis));`,
          whyItMatters: 'Each decorator is `< 20` lines and unit-tested in isolation with a 3-line fake `UserRepo`, while DI composition wires different stacks per environment (e.g., no Redis cache in integration tests).',
        },
        tradeoffs: {
          title: 'When to Use Decorator vs. Alternatives',
          headers: ['Scenario', 'Recommended Choice', 'Critical Trade-Off'],
          rows: [
            ['**Independent cross-cutting layers** (Cache, Retry, Metrics, Compression)', '**Decorator** (or HTTP Interceptor / AOP Pipeline)', 'Wrapper **ordering matters** (`Cache(Retry(DB))` != `Retry(Cache(DB))`!)'],
            ['**Swapping core business logic** inside an algorithm', '**Strategy** Pattern', 'Decorator wraps from *outside* with same interface; Strategy plugs into *inside*'],
            ['**Wide interface with 35 methods** where you only alter 1 method', '**Avoid manual Decorator** (or use Dynamic Proxy / Forwarding base class)', 'Boilerplate of forwarding 34 untouched methods manually across 5 decorators'],
          ],
        },
        quickCheck: {
          question: 'Compare `A = new MetricsRepo(new CachingRepo(new RetryRepo(pgRepo)))` vs. `B = new RetryRepo(new CachingRepo(pgRepo))`. Why is ordering `A` strongly preferred in production?',
          options: [
            {
              id: 'a',
              label: 'In `A`, cache hits return immediately without entering retry machinery, only transient DB misses are retried, and `MetricsRepo` records true caller-perceived latency!',
              why: 'Exact! Ordering decorators thoughtfully (Observability → Auth → Cache → CircuitBreaker/Retry → Transport) is a classic L5/L6 LLD interview checkpoint.',
            },
            {
              id: 'b',
              label: 'TypeScript refuses to compile `RetryRepo(CachingRepo)` because decorators must be sorted alphabetically',
              why: 'Because all decorators implement `UserRepo`, the compiler permits ANY order — making semantic ordering your architectural responsibility!',
            },
          ],
          correctId: 'a',
        },
        takeaway: 'Use Decorator to stack orthogonal cross-cutting behaviors (`k` classes instead of `2^k` subclasses), and verify your outer-to-inner execution order carefully.',
      },
    ],
    qaRubric: {
      weakAnswer: 'Decorator is the same thing as Python `@decorator` syntax only, and wrapper order doesn’t matter because every wrapper implements the same interface.',
      rubric: [
        'Showed mathematically how composition collapses `2^k` subclass combinations into `k` independent single-responsibility decorators (SRP + OCP)',
        'Analyzed outer-to-inner execution ordering effects (e.g., Metrics → Cache → Retry → Core I/O)',
        'Cited real ecosystem examples (`java.io.InputStream` wrappers, `Collections.synchronizedList`, HTTP Fetch/OkHttp interceptors)',
        'Noted practical drawbacks: deep call stacks during debugging, object-identity (`===`) breaking on wrapped instances, and boilerplate on wide interfaces',
      ],
    },
    references: [
      { label: 'Refactoring.Guru — Decorator Pattern Deep Dive', url: 'https://refactoring.guru/design-patterns/decorator' },
      { label: 'Martin Fowler — Decorating & Intercepting Services', url: 'https://martinfowler.com/eaaCatalog/serviceLayer.html' },
    ],
  },

  'dp-6-facade-proxy': {
    nodeDetails: {
      f: {
        metric: 'New coarse-grained API',
        details: 'Collapses chattiness & multi-subsystem ordering rules (`reserve -> tax -> charge -> emit`) behind 1 clean domain entry point.',
      },
      p: {
        metric: 'Identical target API',
        details: 'Caller thinks it is talking to the real service while the Proxy enforces RBAC, lazy initialization, caching, or RPC serialization.',
      },
    },
    extraSlides: [
      {
        title: 'Untangling Subsystems (Facade) & Spring/JS Proxy Gotchas',
        badge: 'Structural Precision',
        body: 'Interviewers love testing two real-world traps here: (1) Preventing a **Facade** from turning into a 3,000-line **God Class** (a Facade *orchestrates* subsystems; it must not swallow their low-level domain math!), and (2) Understanding **Runtime Dynamic Proxies** (ES6 `new Proxy()`, Hibernate lazy entities, Spring `@Transactional` / `@PreAuthorize` AOP proxies):',
        comparison: {
          language: 'typescript',
          badTitle: 'Controller Coupling to 5 Subsystems + Unchecked Direct Access',
          badCode: `// Every REST/GraphQL/CLI handler duplicates fragile 5-step ordering!
app.post('/checkout', async (req, res) => {
  await inventory.lockItems(req.body.items);
  const tax = await taxEngine.compute(req.body.zip, req.body.items);
  const tx = await billing.charge(req.body.card, tax.total); // No auth check!
  await ledger.record(tx);
  await mailer.sendReceipt(req.user.email, tx);
});`,
          goodTitle: 'Coarse-Grained CheckoutFacade + Transparent RBAC Protection Proxy',
          goodCode: `export class CheckoutFacade { // New simplified API over 5 subsystems
  constructor(private inv: Inventory, private tax: Tax, private billing: BillingPort) {}
  async placeOrder(cmd: PlaceOrderCmd): Promise<Receipt> {
    return this.inv.withReservation(cmd.items, async () => {
      const quote = await this.tax.quote(cmd.address, cmd.items);
      return this.billing.charge(cmd.actor, quote.totalCents);
    });
  }
}
export class RbacBillingProxy implements BillingPort { // SAME BillingPort interface!
  constructor(private readonly target: BillingPort) {}
  async charge(actor: Actor, cents: number) {
    if (!actor.hasScope('billing:charge')) throw new ForbiddenError();
    return this.target.charge(actor, cents);
  }
}`,
          whyItMatters: 'Controllers shrink to 3 lines calling `checkoutFacade.placeOrder(cmd)`, while `RbacBillingProxy` guarantees authorization on `BillingPort` no matter which facade or worker calls it.',
        },
        tradeoffs: {
          title: 'The 4 GoF Wrapper Patterns — Never Confuse Them Again',
          headers: ['Pattern', 'Interface Relationship', 'Primary Intent'],
          rows: [
            ['**Adapter** vs. **Facade**', 'Adapter: **1 incompatible → 1 expected** · Facade: **N complex classes → 1 simple API**', 'Compatibility translation vs. Subsystem ergonomic simplification'],
            ['**Proxy** (Virtual / Protection / Remote)', '**Exact same** interface; Proxy often controls target creation/access lifecycle', 'Access control (RBAC), ORM lazy-loading, gRPC client stub, rate-limit gate'],
            ['**Decorator**', '**Exact same** interface; caller injects target to stack composable behaviors', 'Dynamic feature layering (e.g. `Logging(Compression(Stream))`)'],
          ],
        },
        quickCheck: {
          question: 'In Spring Boot, `OrderService.createOrder()` calls `this.saveInNewTx()` inside the **same class**, where `saveInNewTx()` is annotated `@Transactional` or `@PreAuthorize("hasRole(\'ADMIN\')")`. Why is the annotation completely ignored?',
          options: [
            {
              id: 'a',
              label: 'Java annotations only execute on `static` methods unless compiled with AspectJ `javac -Xlint`',
              why: 'Spring annotations ARE designed for instance methods — the issue is how dynamic proxies intercept calls.',
            },
            {
              id: 'b',
              label: 'Spring wraps the bean in a **Runtime Proxy**; external callers hit the Proxy, whereas `this.saveInNewTx()` invokes the raw inner instance directly, bypassing the Proxy gate!',
              why: '100% Staff-grade Java/Spring insight! Self-invocation (`this.foo()`) bypasses JDK/CGLIB dynamic proxies completely — extract the proxied boundary into an injected collaborator bean.',
            },
          ],
          correctId: 'b',
        },
        takeaway: 'Use Facade to expose a clean coarse-grained entry point (orchestrating, not hoarding logic), and remember that runtime Proxies only intercept calls crossing the proxy boundary.',
      },
    ],
    qaRubric: {
      weakAnswer: 'Facade and Adapter are basically the same wrapper around messy code, and Proxy is identical to Decorator.',
      rubric: [
        'Differentiated all 4 structural wrappers cleanly by interface transformation and lifecycle ownership (Adapter translates, Facade simplifies N->1, Proxy guards/virtualizes, Decorator stacks)',
        'Listed real Proxy types in production: Protection Proxy (Spring `@PreAuthorize`), Virtual/Lazy Proxy (Hibernate lazy collections — plus N+1/`LazyInitializationException` pitfall!), and Remote Proxy (gRPC stubs)',
        'Kept Facade thin as a stateless orchestrator rather than letting business rules leak out of domain services into a God Facade',
        'Explained the proxy self-invocation trap (`this.method()`) in Spring AOP / ES6 `Proxy` wrappers',
      ],
    },
    references: [
      { label: 'Refactoring.Guru — Facade Pattern & God-Object Warning', url: 'https://refactoring.guru/design-patterns/facade' },
      { label: 'Refactoring.Guru — Proxy Pattern vs. Decorator & Adapter', url: 'https://refactoring.guru/design-patterns/proxy' },
    ],
  },

  'dp-7-strategy': {
    nodeDetails: {
      ctx: {
        metric: 'Closed for modification',
        details: '`Navigator` (or `CheckoutEngine`) delegates to `RouteStrategy` without knowing how tolls, bike lanes, or ferries work.',
      },
      s1: {
        metric: 'Isolated unit tests',
        details: 'Each concrete strategy (`FastestStrategy`, `EuVatTaxStrategy`) is tested independently with zero setup of sibling strategies.',
      },
      s2: {
        metric: 'Swappable at runtime',
        details: 'Strategies can be selected per request via user tier, feature flag, or country code from an injected Strategy Registry.',
      },
    },
    extraSlides: [
      {
        title: 'Class Strategy vs. Functional Strategy — and Strategy vs. State',
        badge: 'Behavioral Workhorse',
        body: 'In modern TypeScript, Kotlin, and Java (`@FunctionalInterface`), you don’t need 6 boilerplate classes when a strategy is stateless — `Comparator<T>`, `Array.prototype.sort(compareFn)`, and Passport.js auth strategies prove **a first-class function IS a Strategy**! Escalate to class-based DI strategies only when each algorithm carries injected dependencies (DB/API clients) or multiple lifecycle hooks:',
        comparison: {
          language: 'typescript',
          badTitle: 'Growing 150-Line Conditional Tax & Discount Monolith',
          badCode: `function computeTax(order: Order): number {
  if (order.country === 'US') {
    // 40 lines of state nexus + county rules...
  } else if (order.country === 'DE' || order.country === 'FR') {
    // 50 lines of EU VAT reverse-charge B2B checks...
  } else if (order.country === 'BR') {
    // Every new country launch risks breaking US & EU checkout!
  }
  return 0;
}`,
          goodTitle: 'Clean Strategy Interface + Injected Country Registry',
          goodCode: `export interface TaxStrategy {
  supports(country: string): boolean;
  computeCents(order: Order): Promise<number>;
}

export class TaxCalculator {
  constructor(private readonly strategies: readonly TaxStrategy[]) {}

  compute(order: Order): Promise<number> {
    const strat = this.strategies.find((s) => s.supports(order.country));
    if (!strat) throw new UnsupportedCountryError(order.country);
    return strat.computeCents(order);
  }
}`,
          whyItMatters: 'Launching Brazil (`BrazilIcmsTaxStrategy`) adds **1 new file + 1 unit test** with zero git diff in `UsSalesTaxStrategy` or `TaxCalculator` — eliminating regression risk on existing markets!',
        },
        tradeoffs: {
          title: 'When to Use Class Strategy vs. Function Strategy vs. Plain Switch',
          headers: ['Approach', 'Ideal Use Case', 'When NOT to Use'],
          rows: [
            ['**Plain `switch` / Discriminated Union**', '2–3 short, stable branches over a closed enum (exhaustiveness checked by TS `never`)', 'Complex multi-dependency branches edited frequently by different teams'],
            ['**Functional Strategy** `(input) => output`', 'Stateless sorting (`Comparator`), retry backoff curves, validation rules, formatting', 'Algorithms requiring 3+ injected services (Redis, Tax API, FeatureFlagClient)'],
            ['**DI Class Strategy** (`TaxStrategy`)', 'Rich domain algorithms with external dependencies, country/provider plugins, A/B engines', 'Wrapping a 1-line `a - b` expression in 3 interface/class files (over-engineering!)'],
          ],
        },
        quickCheck: {
          question: '**Strategy** and **State** share almost identical UML diagrams (a Context delegating to an interface). What is the core architectural difference interviewers look for?',
          options: [
            {
              id: 'a',
              label: '**Strategy** swaps independent *"how"* algorithms chosen from outside (e.g. Stripe vs PayPal), whereas **State** models lifecycle phases (`Draft -> Paid -> Shipped`) that enforce and trigger valid transitions between states!',
              why: 'Bullseye! Strategies rarely know about each other; States encode a finite state machine where `DraftState.pay()` transitions the context into `PaidState` and rejects `.ship()`.',
            },
            {
              id: 'b',
              label: 'Strategy only works at compile time while State only works at runtime',
              why: 'Both patterns use runtime polymorphism and composition to swap behavior dynamically.',
            },
          ],
          correctId: 'a',
        },
        takeaway: 'Keep trivial closed enums as exhaustive `switch` blocks, use functions for stateless policies, and use DI Strategy classes when algorithms grow complex or pluggable.',
      },
    ],
    qaRubric: {
      weakAnswer: 'Replace every `if/else` in your program with a Strategy class hierarchy, and Strategy is identical to the State pattern.',
      rubric: [
        'Tied Strategy to Open/Closed Principle and independent per-algorithm unit testing without touching existing tested strategies',
        'Balanced ceremony pragmatically: exhaustive `switch` for small closed enums, lambdas/functions for stateless policies, and DI classes for dependency-heavy plugins',
        'Distinguished Strategy (interchangeable external algorithms) from State (self-transitioning FSM lifecycle) and Template Method (inheritance hook vs. composition)',
        'Handled fallback/unsupported strategy lookups explicitly with domain errors rather than silent `return 0` bugs',
      ],
    },
    references: [
      { label: 'Refactoring.Guru — Strategy Pattern', url: 'https://refactoring.guru/design-patterns/strategy' },
      { label: 'Refactoring.Guru — State vs. Strategy Comparison', url: 'https://refactoring.guru/design-patterns/state' },
    ],
  },

  'dp-8-observer': {
    extraSlides: [
      {
        title: 'Production-Hardened Observer: Disposers, Error Isolation & Async Boundaries',
        badge: 'Event-Driven Safety',
        body: 'Naive 15-line `Observer` implementations have **two P0 bugs** in production: (1) **Lapsed Listener Memory Leaks** when subscribers forget to detach, and (2) **Poison-Subscriber Failure** where one throwing listener crashes `notify()` and starves every remaining subscriber! Modern APIs (React `useSyncExternalStore`, RxJS, DOM `addEventListener(..., { signal })`) return a **disposer function** (or accept an `AbortSignal`) and isolate listener errors:',
        comparison: {
          language: 'typescript',
          badTitle: 'Fragile Subject: Leaks Listeners & Crashes Loop on 1 Bad Subscriber',
          badCode: `class OrderBus {
  private subs: Array<(e: OrderEvent) => void> = [];
  on(fn: (e: OrderEvent) => void) { this.subs.push(fn); } // No unsubscribe!
  emit(e: OrderEvent) {
    // If subs[0] (Analytics) throws, subs[1] (Inventory) NEVER runs!
    for (const fn of this.subs) fn(e);
  }
}`,
          goodTitle: 'Disposer + AbortSignal Teardown + Fault-Isolated Notification',
          goodCode: `export class SafeEventBus<T> {
  private readonly subs = new Set<(event: T) => void>();

  subscribe(fn: (event: T) => void, signal?: AbortSignal): () => void {
    this.subs.add(fn);
    const unsub = () => { this.subs.delete(fn); };
    signal?.addEventListener('abort', unsub, { once: true });
    return unsub; // Idiomatic React useEffect(() => bus.subscribe(...), [])!
  }

  notify(event: T, onError = console.error): void {
    for (const fn of [...this.subs]) { // Snapshot avoids mid-loop unsubscribe skips!
      try { fn(event); } catch (err) { onError(err); }
    }
  }
}`,
          whyItMatters: 'Snapshotting `[...this.subs]` prevents iterator corruption when a one-shot listener unsubscribes itself mid-`notify()`, `try/catch` isolates faulty listeners, and returning `unsub` drops directly into React `useEffect` cleanup!',
        },
        tradeoffs: {
          title: 'In-Process Observer vs. Reactive Streams vs. Durable Message Broker',
          headers: ['Mechanism', 'Best Fit', 'When NOT to Use / Limitation'],
          rows: [
            ['**In-Process Observer / EventEmitter**', 'UI state stores (Zustand/React), DOM/Node lifecycle hooks, local plugins', 'Lost forever if process crashes mid-flight; zero built-in retry or backpressure!'],
            ['**Reactive Streams** (RxJS / Flow)', 'High-rate client event streams needing `debounce`, `switchMap` cancellation, backpressure', 'Steep operator learning curve for simple 1-shot CRUD notifications'],
            ['**Durable Pub/Sub** (Kafka / SNS+SQS + Outbox)', 'Cross-service workflows (Billing → Shipping → Email) needing retries & DLQ', 'Overkill latency/infra cost for local in-memory UI widget updates'],
          ],
        },
        quickCheck: {
          question: 'In `SafeEventBus.notify()` above, why do we iterate over a shallow snapshot `[...this.subs]` instead of `for (const fn of this.subs)` directly?',
          options: [
            {
              id: 'a',
              label: 'JavaScript `Set` objects do not implement `[Symbol.iterator]` unless converted to an Array first',
              why: '`Set` is natively iterable in JS; the reason is safe mutation during iteration.',
            },
            {
              id: 'b',
              label: 'If a listener unsubscribes or registers a new listener *during* `notify()`, mutating the live collection mid-iteration can cause unexpected re-entrancy or infinite loops!',
              why: 'Exact! Snapshotting the active subscriber list at emit time guarantees deterministic delivery for that event cycle.',
            },
          ],
          correctId: 'b',
        },
        takeaway: 'Always return an `unsubscribe` disposer (or wire `AbortSignal`), snapshot & `try/catch`-isolate listeners during `notify()`, and upgrade to durable Pub/Sub when events must survive restarts.',
      },
    ],
    qaRubric: {
      weakAnswer: 'Just push callbacks into an array and loop over them in `notify()`; garbage collection automatically cleans up unmounted components.',
      rubric: [
        'Explained the Lapsed Listener memory leak (long-lived Subject strong-referencing short-lived Observer closures) and fixed it via disposer functions / `AbortController`',
        'Protected `notify()` against a single throwing/slow subscriber starving downstream listeners and against concurrent subscribe/unsubscribe during iteration',
        'Warned against cyclic cascading event storms (`A -> B -> A`) and hidden execution-order coupling across observers',
        'Knew when in-memory Observer is insufficient (crash loss, no retries/backpressure) and pivoted to Transactional Outbox + durable Pub/Sub broker',
      ],
    },
    references: [
      { label: 'Refactoring.Guru — Observer Pattern & Memory Considerations', url: 'https://refactoring.guru/design-patterns/observer' },
      { label: 'Martin Fowler — Domain Events & Decoupled Collaboration', url: 'https://martinfowler.com/eaaDev/DomainEvent.html' },
    ],
  },

  'dp-9-command': {
    nodeDetails: {
      u: {
        metric: 'First-class payload',
        details: 'Captures *intent + parameters + minimal inverse state* as a value object rather than immediately mutating fields.',
      },
      e: {
        metric: 'Deterministic apply',
        details: 'Executes the mutation cleanly and clears any stale `redoStack` branch whenever a brand-new user action occurs.',
      },
      h: {
        metric: 'Bounded ring buffer',
        details: 'Caps undo depth (e.g., `max = 100`) and coalesces rapid micro-edits (dragging/typing) so RAM never grows unbounded.',
      },
    },
    extraSlides: [
      {
        title: 'Bounded Undo/Redo Manager & Command vs. Memento Trade-Offs',
        badge: 'Editor & Queue Architecture',
        body: 'How do **VS Code**, **Figma**, and **Photoshop** support instant `Ctrl+Z` / `Ctrl+Y` without eating 16GB of RAM? They combine **Reversible Delta Commands** (`execute()` + `undo()`), **Redo-branch invalidation** on new edits, **bounded history depth**, and **Command Coalescing** (merging 60 mouse-drag pixels into 1 undo step):',
        comparison: {
          language: 'typescript',
          badTitle: 'Direct UI Mutation OR Unbounded Full-Document Cloning',
          badCode: `// Anti-pattern: Cloning a 20MB canvas JSON on every mouse-move pixel!
const snapshots: CanvasState[] = [];
function onDragMove(id: string, dx: number, dy: number) {
  snapshots.push(structuredClone(canvas)); // 300 moves = 6 GB RAM OOM!
  canvas.shapes[id].x += dx;
  canvas.shapes[id].y += dy;
}`,
          goodTitle: 'Bounded Reversible Delta Command + Redo Stack Invalidation',
          goodCode: `export interface Command { execute(): void; undo(): void; }

export class MoveShapeCmd implements Command {
  constructor(private shape: Shape, private dx: number, private dy: number) {}
  execute() { this.shape.x += this.dx; this.shape.y += this.dy; } // O(1) delta!
  undo()    { this.shape.x -= this.dx; this.shape.y -= this.dy; } // Exact inverse!
}

export class HistoryManager {
  private undoStack: Command[] = [];
  private redoStack: Command[] = [];
  constructor(private readonly maxDepth = 100) {}

  run(cmd: Command) {
    cmd.execute();
    this.undoStack.push(cmd);
    if (this.undoStack.length > this.maxDepth) this.undoStack.shift();
    this.redoStack.length = 0; // CRITICAL: new edit invalidates old redo timeline!
  }
}`,
          whyItMatters: 'Each `MoveShapeCmd` stores just **24 bytes** (`shapeRef, dx, dy`) instead of a 20MB deep clone — 800,000× more memory-efficient!',
        },
        tradeoffs: {
          title: 'Reversible Command vs. Memento Snapshot vs. Distributed Job Command',
          headers: ['Pattern Choice', 'Best Fit', 'Key Trade-Off / Requirement'],
          rows: [
            ['**Inverse-Delta Command** (`+dx` / `-dx`)', 'Vector editors (Figma), text insert/delete, AST refactorings', 'Tiny `O(1)` memory, but fails if operation is lossy/non-invertible (e.g. Gaussian blur)'],
            ['**Command + Memento Snapshot**', 'Lossy image filters, complex spreadsheet recalculations, periodic checkpoints', 'Stores state copy of affected target *before* `execute()`; must cap stack size!'],
            ['**Serializable Queue / Saga Command**', 'Async workers (BullMQ/SQS) & distributed Saga compensating rollbacks', 'Must carry an **`idempotencyKey`** because network retries execute commands `>= 1` times!'],
          ],
        },
        quickCheck: {
          question: 'A user runs `Type "A"`, `Type "B"`, presses **Undo** (`"B"` moves to `redoStack`), and then types `"C"`. What bug happens if `run(Type "C")` forgets `this.redoStack.length = 0`?',
          options: [
            {
              id: 'a',
              label: 'Pressing **Redo** later replays `"B"` from a dead timeline on top of `"AC"`, corrupting document offsets and invariants!',
              why: 'Spot on! Once timeline history forks via a new user command, any previously undone commands on `redoStack` were computed against a state that no longer exists and MUST be cleared.',
            },
            {
              id: 'b',
              label: 'Pressing **Undo** deletes `"A"` before deleting `"C"` because arrays in JS are FIFO queues',
              why: '`Array.push` / `Array.pop` is LIFO; the real bug is corrupting state by replaying invalidated Redo history.',
            },
          ],
          correctId: 'a',
        },
        takeaway: 'Use inverse-delta Commands for `O(1)`-memory Undo/Redo (clearing `redoStack` on new actions & capping history), pair with Memento for non-invertible edits, and require idempotency for queued Commands.',
      },
    ],
    qaRubric: {
      weakAnswer: 'Command just wraps a function call in a class with `execute()`, and for Undo you just copy the whole database or state object every time.',
      rubric: [
        'Modeled the full `undoStack` + `redoStack` state machine accurately, including clearing `redoStack` on new commands and bounding max stack size',
        'Contrasted inverse-delta Commands (`O(1)` memory) against Memento state snapshots (required when operations are lossy/non-invertible) and periodic checkpoint hybrids',
        'Mentioned Command Coalescing / Merging (collapsing consecutive typing characters or drag frames within 300ms into a single logical Undo step)',
        'Connected Command objects to distributed job queues, Event Sourcing audit logs, and Saga compensating actions (highlighting idempotency)',
      ],
    },
    references: [
      { label: 'Refactoring.Guru — Command Pattern', url: 'https://refactoring.guru/design-patterns/command' },
      { label: 'Refactoring.Guru — Memento Pattern for Undo Snapshots', url: 'https://refactoring.guru/design-patterns/memento' },
    ],
  },

  /* ============================================================================
   * 3. DEV CRAFT (6 LEVELS)
   * ============================================================================ */

  'dev-1-git-workflow': {
    nodeDetails: {
      m: {
        metric: '100% CI-green trunk',
        details: 'Protected branch rules enforce passing tests, required code review, and zero direct pushes so `main` can deploy at any minute.',
      },
      f: {
        metric: '< 300 LOC · < 1–2 days',
        details: 'Google Eng Practices data shows <300-line atomic PRs get reviewed in hours with deep defect detection vs. rubber-stamped 2,000-line dumps.',
      },
      pr: {
        metric: 'Bisectable linear log',
        details: 'Squash-merging feature PRs keeps `main` as clean 1-commit-per-change units that `git revert` and `git bisect` can isolate in seconds.',
      },
    },
    extraSlides: [
      {
        title: 'Trunk-Based Velocity, Safe Rebasing & Emergency Production Recovery',
        badge: 'Google Eng Practices',
        body: 'Elite engineering orgs avoid 3-week feature branches that explode in 80-file merge conflicts. Instead, ship **small (<300 LOC) daily PRs** hidden behind **Feature Flags** (**Trunk-Based Development**), rebase *only* private unshared branches using `--force-with-lease`, and recover broken `main` commits cleanly with `git revert` (never `reset --hard` on shared history!):',
        comparison: {
          language: 'bash',
          badTitle: 'Dangerous Git Habits (3-Week Mega-Branch + Destructive --force)',
          badCode: `# 1. 2,800-line branch stale for 19 days -> brutal Friday merge conflicts
# 2. Blind force-push silently wipes out teammate's hotfix commit on branch!
git push origin feat/checkout-v2 --force
# 3. Rewriting shared 'main' breaks every engineer's local checkout!
git checkout main && git reset --hard HEAD~1 && git push --force`,
          goodTitle: 'Production Git Craft (--force-with-lease, AtomicRevert & Bisect)',
          goodCode: `# Sync private branch cleanly onto latest main & push safely:
git fetch origin
git rebase origin/main
git push --force-with-lease origin feat/checkout-flag   # Aborts if remote changed!

# Production regression on shared 'main'? Forward-revert safely without rewriting history:
git revert <bad-commit-sha> && git push origin main

# Unknown commit broke latency across 128 commits? Binary search in 7 steps:
git bisect start HEAD v2.4.0 && git bisect run npm test`,
          whyItMatters: '`--force-with-lease` does an atomic Compare-And-Swap on the remote ref SHA — refusing to push if a colleague or bot pushed a commit you haven’t fetched yet!',
        },
        tradeoffs: {
          title: 'Choosing a Team Branching & Merge Strategy',
          headers: ['Workflow', 'Best Fit', 'Operational Trade-Off'],
          rows: [
            ['**Trunk-Based + Feature Flags**', 'High-performing SaaS teams deploying to prod multiple times per day', 'Requires disciplined feature-flag hygiene & automated CI test coverage'],
            ['**GitHub Flow + Squash Merge**', 'Most product & microservice teams (short 1-day PR branches → `main`)', 'Clean 1-commit-per-PR linear history; squash discards noisy `"wip"` commits'],
            ['**GitFlow** (`develop`, `release/*`, `hotfix/*`)', 'Versioned mobile binaries, SDKs, or on-prem enterprise releases supporting `v1.x` + `v2.x`', 'Heavy ceremony & delayed integration merge pain for continuous-deploy web apps'],
          ],
        },
        quickCheck: {
          question: 'A bad commit merged to `main` 20 minutes ago is causing 500 errors in production, and 3 other engineers have already pulled `main`. How should you undo it in Git?',
          options: [
            {
              id: 'a',
              label: 'Run `git reset --hard HEAD~1` and `git push --force origin main` immediately',
              why: 'Rewriting `main` diverges history for all teammates and CI runners — when they next pull/push, they can accidentally re-introduce the broken commit!',
            },
            {
              id: 'b',
              label: 'Run `git revert <bad-sha>` to append a clean inverse commit onto `main` and deploy forward through CI',
              why: 'Exact! Shared branches move strictly forward: `git revert` preserves immutable audit history and fast-forwards cleanly for the entire team.',
            },
          ],
          correctId: 'b',
        },
        takeaway: 'Ship `<300 LOC` PRs behind feature flags, rebase private branches with `--force-with-lease`, and always `git revert` (never `reset --force`) on shared `main`.',
      },
    ],
    qaRubric: {
      weakAnswer: 'Use GitFlow with long-lived `develop` and 2-week feature branches for every web microservice, and use `git push -f` whenever Git rejects a push.',
      rubric: [
        'Recommended Trunk-Based Development / short-lived PRs (<300 LOC) + Feature Flags to decouple deployment from release and eliminate merge hell',
        'Explained `git rebase` (rewrites private commit SHAs for linear history) vs. `git merge` / `git revert` (safe immutable history on shared `main`)',
        'Specified `--force-with-lease` compare-and-swap protection over destructive `--force` after rebasing a PR branch',
        'Leveraged `git bisect run` (`O(log N)` regression isolation) and atomic, self-contained PRs that keep `main` deployable at every commit',
      ],
    },
    references: [
      { label: 'Google Engineering Practices — Writing Small CLs / Pull Requests', url: 'https://google.github.io/eng-practices/review/developer/small-cls.html' },
      { label: 'Martin Fowler — Patterns for Managing Source Code Branches', url: 'https://martinfowler.com/articles/branching-patterns.html' },
    ],
  },

  'dev-2-clean-code': {
    extraSlides: [
      {
        title: 'Beyond Guard Clauses: Killing Boolean Flag Traps & Premature DRY',
        badge: 'Staff Code Health',
        body: 'Guard clauses flatten arrow-code, but Senior code reviewers go two steps deeper: (1) **Eliminate Boolean Flag Arguments** (`bookSeat(user, true, false)` hides meaning and entangles two separate flows!), and (2) **Parse, Don’t Validate** — validate raw inputs once at the boundary into rich types/discriminated unions instead of scattering defensive `if (x != null)` checks across 15 inner functions:',
        comparison: {
          language: 'typescript',
          badTitle: 'Arrow Nesting + Mystery Boolean Flags + Stringly-Typed Returns',
          badCode: `// What does process(order, true, false) mean at the call site?!
function processOrder(o: Order | null, isVip: boolean, sendMail: boolean): string {
  if (o !== null) {
    if (o.paid) {
      if (isVip) { /* VIP fulfillment */ }
      else { /* Standard fulfillment */ }
      if (sendMail) notify(o);
      return 'OK';
    } else return 'ERR_UNPAID';
  }
  return 'ERR_NULL';
}`,
          goodTitle: 'Guard Clauses + Explicit Options + Type-Safe Result Union',
          goodCode: `type ShipOptions = { tier: 'standard' | 'vip'; notifyCustomer: boolean };
type ShipResult = { ok: true; trackingId: string } | { ok: false; code: 'UNPAID' | 'EMPTY' };

export function shipPaidOrder(order: Order, opts: ShipOptions): ShipResult {
  if (!order.isPaid) return { ok: false, code: 'UNPAID' };
  if (order.items.length === 0) return { ok: false, code: 'EMPTY' };

  const trackingId = opts.tier === 'vip' ? dispatchPriority(order) : dispatchStandard(order);
  if (opts.notifyCustomer) sendTrackingEmail(order.customerEmail, trackingId);
  return { ok: true, trackingId };
}`,
          whyItMatters: 'Call sites read like prose (`shipPaidOrder(order, { tier: "vip", notifyCustomer: true })`), non-null `Order` is enforced by the type system at the boundary, and TypeScript forces callers to handle `{ ok: false }`!',
        },
        tradeoffs: {
          title: 'Pragmatic Clean Code: Clarity vs. Over-Abstraction',
          headers: ['Principle', 'High-Signal Application', 'Common Senior Anti-Pattern'],
          rows: [
            ['**Guard Clauses & Early Return**', 'Validate preconditions at top; keep happy path at indent level 1', 'Using exceptions for normal expected control flow (e.g. "cache miss")'],
            ['**DRY (Don’t Repeat Yourself)**', 'Deduplicate **one true domain rule** (e.g. tax rounding formula)', '**Premature DRY**: merging 2 coincidentally similar flows with 6 `if (mode === ...)` flags!'],
            ['**Self-Documenting Code + Comments**', 'Name functions/types after domain intent; comment **WHY** (tradeoffs, RFCs, bugs)', 'Narrating **WHAT** (`i++ // increment i`) or splitting 15 lines into 8 tiny 2-line helpers'],
          ],
        },
        quickCheck: {
          question: 'Two endpoints (`AdminUserExport` and `CustomerProfileView`) currently share 12 identical lines mapping `User` fields, so an engineer merges them into `formatUser(u, isAdmin, maskPii, includeBilling, formatCsv)`. Why do Staff engineers push back on this "DRY" refactor?',
          options: [
            {
              id: 'a',
              label: '**Wrong Abstraction / Premature Coupling**: Admin compliance exports and Customer UI views evolve for totally different actors — coupling them behind 4 boolean flags creates `2⁴ = 16` fragile branches where small duplication was cleaner!',
              why: 'Spot on! ("Duplication is far cheaper than the wrong abstraction.") DRY applies to identical domain knowledge, NOT coincidental structural similarity across independent features.',
            },
            {
              id: 'b',
              label: 'Functions in TypeScript crash if they accept more than 3 parameters on V8',
              why: 'V8 supports many parameters; the real damage is coupling two unrelated business domains into a boolean-flag tangle.',
            },
          ],
          correctId: 'a',
        },
        takeaway: 'Flatten preconditions with Guard Clauses, replace boolean flags with named options or dedicated functions, and prefer small clear duplication over a flag-ridden wrong abstraction.',
      },
    ],
    qaRubric: {
      weakAnswer: 'Clean code means zero duplicated lines anywhere (100% DRY), making every function 3–5 lines long, and adding comments above every block explaining what the code does.',
      rubric: [
        'Flattened nested conditionals via Guard Clauses and pushed null/schema validation to system boundaries ("Parse, don’t validate")',
        'Eliminated boolean flag arguments (`fn(x, true, false)`) using named options objects, enums, or separate single-purpose functions',
        'Distinguished true domain DRY from accidental duplication (avoiding flag-laden "Wrong Abstractions" coupling unrelated business flows)',
        'Reserved comments for **WHY** (non-obvious invariants, performance constraints, external bug workarounds) while letting domain naming express **WHAT**',
      ],
    },
    references: [
      { label: 'Martin Fowler — FlagArgument Smell & Alternatives', url: 'https://martinfowler.com/bliki/FlagArgument.html' },
      { label: 'Google Engineering Practices — What to Look For in a Code Review', url: 'https://google.github.io/eng-practices/review/reviewer/looking-for.html' },
    ],
  },

  'dev-3-solid': {
    nodeDetails: {
      r: {
        metric: 'Actor: DBA / Schema',
        details: 'Changes only when persistence queries, indexes, or table schemas evolve.',
      },
      p: {
        metric: 'Actor: Finance / Brand',
        details: 'Changes only when invoice PDF layout, branding, or line-item formatting changes.',
      },
      e: {
        metric: 'Actor: Comms / Deliverability',
        details: 'Changes only when SMTP/SES transport templates or retry headers change.',
      },
    },
    extraSlides: [
      {
        title: 'SOLID in Real Production Services: DIP for Clocks/I/O & LSP Contracts',
        badge: 'Pragmatic SOLID',
        body: 'In interviews, reciting the 5 SOLID letters gets zero credit — showing **how SOLID makes untestable production code deterministic in 1ms** wins the round! Notice how hardcoded `new Date()` and fat interfaces silently break tests, whereas **Interface Segregation (ISP) + Dependency Inversion (DIP)** inject narrow ports (`Clock`, `PaymentPort`):',
        comparison: {
          language: 'typescript',
          badTitle: 'Violates SRP, ISP & DIP (Hardcoded Clock + Fat God Interface)',
          badCode: `interface MegaOrderManager { // Fat interface violates ISP!
  chargeStripe(cents: number): Promise<void>;
  renderHtmlEmail(): string;
  vacuumPostgresTable(): Promise<void>;
}
class SubscriptionService {
  async renew(sub: Sub) {
    // Hardcoded Date.now() + new Stripe() -> flaky midnight tests & live network!
    if (Date.now() < sub.expiresAtMs) return;
    await new StripeClient(process.env.KEY!).charge(sub.price);
  }
}`,
          goodTitle: 'Narrow Role Interfaces (ISP) + Constructor Injection (DIP)',
          goodCode: `export interface Clock { nowMs(): number; }
export interface BillingGateway { charge(customerId: string, cents: number): Promise<string>; }

export class SubscriptionRenewer {
  constructor(
    private readonly clock: Clock,
    private readonly billing: BillingGateway,
  ) {}

  async renewIfExpired(sub: Subscription): Promise<boolean> {
    if (this.clock.nowMs() < sub.expiresAtMs) return false;
    await this.billing.charge(sub.customerId, sub.priceCents);
    return true;
  }
}`,
          whyItMatters: 'Injecting a 1-method `Clock` interface lets unit tests verify leap-year, timezone, and grace-period expiry deterministically in `0.2ms` without `jest.useFakeTimers()` hacks or real Stripe sockets!',
        },
        tradeoffs: {
          title: 'Applying SOLID Without Creating "Enterprise Java FizzBuzz" Bloat',
          headers: ['SOLID Principle', 'Real Production Win', 'Over-Engineering Trap to Avoid'],
          rows: [
            ['**SRP** (Single Responsibility)', 'Separate modules by **stakeholder/reason to change** (Domain vs SQL vs Transport)', 'Splitting cohesive class behavior into 12 tiny `1-method` classes scattered across folders'],
            ['**LSP & ISP** (Substitutability & Narrow Ports)', 'Small caller-owned interfaces (`Readable`, `Closer`); zero `throw new NotImplementedError()`', 'Subtypes silently ignoring parameters or throwing `UnsupportedOperationException` (e.g. `ReadOnlyRepo.save()`)'],
            ['**OCP & DIP** (Abstractions at Boundaries)', 'Abstract **volatile I/O boundaries** (DB, Payment, Clock, Queue) for fast swaps & tests', 'Creating a `1:1` `IUserService` / `UserServiceImpl` interface for every internal class with only 1 implementation!'],
          ],
        },
        quickCheck: {
          question: 'A codebase defines `interface FileStore { read(k): Buffer; write(k, v): void; delete(k): void; }`, and `S3ArchiveReadOnlyStore implements FileStore` throws `UnsupportedOperationException` inside `write()` and `delete()`. Which two SOLID principles are violated?',
          options: [
            {
              id: 'a',
              label: 'Only Open/Closed Principle, because `Buffer` is mutable in Node.js',
              why: '`Buffer` mutability is unrelated; throwing `UnsupportedOperationException` on an interface method breaks behavioral substitutability.',
            },
            {
              id: 'b',
              label: '**Liskov Substitution (LSP)** (callers expecting `FileStore` crash at runtime!) caused by violating **Interface Segregation (ISP)** (split into `BlobReader` and `BlobWriter`!) ',
              why: 'Textbook Staff diagnosis! ISP violations force read-only implementations to stub out unsupported write methods, which directly causes runtime LSP crashes.',
            },
          ],
          correctId: 'b',
        },
        takeaway: 'Group code by business actor (SRP), split fat interfaces so subtypes never throw `NotImplemented` (ISP/LSP), and inject volatile I/O & Clock boundaries via constructor interfaces (DIP).',
      },
    ],
    qaRubric: {
      weakAnswer: 'Recite the 5 textbook acronyms with toy `Bird/Penguin` or `Shape` examples and claim every single class in an application should implement an `IFoo` interface.',
      rubric: [
        'Defined SRP accurately as cohesion around **one actor / axis of business change** rather than "a class only does one tiny method"',
        'Connected ISP directly to LSP using real engineering examples (splitting `Reader`/`Writer` interfaces so read-only adapters never throw `UnsupportedOperationException`)',
        'Applied DIP pragmatically at **volatile/non-deterministic boundaries** (DB, HTTP, Payment, Clock, Random) to make core domain tests fast and deterministic',
        'Explicitly pushed back against `1:1` `IFoo`/`FooImpl` ceremony on internal classes with no second implementation or I/O seam',
      ],
    },
    references: [
      { label: 'Martin Fowler — Dependency Injection & Service Seams', url: 'https://martinfowler.com/articles/injection.html' },
      { label: 'Google Engineering Practices — Code Review Design Standards', url: 'https://google.github.io/eng-practices/review/reviewer/standard.html' },
    ],
  },

  'dev-4-patterns': {
    nodeDetails: {
      st: {
        metric: '1-to-1 · Returns value',
        details: 'Caller delegates *how* to compute a result (`price`, `route`, `score`) to 1 active plug-in policy and awaits its return value.',
      },
      ob: {
        metric: '1-to-N · Broadcasts fact',
        details: 'Publisher announces a past-tense domain fact (`OrderPaid`) with zero knowledge of whether 0, 1, or 12 downstream listeners react.',
      },
    },
    extraSlides: [
      {
        title: 'Pragmatic Pattern Evolution (Rule of Three) & The Ghost-Event Trap',
        badge: 'Evolutionary Design',
        body: 'Two traps sink mid-level engineers using Strategy and Observer together in production: (1) **Pattern Fever** — inventing `AbstractDiscountStrategyFactoryManager` on Day 1 for two `if` lines instead of refactoring on the **Rule of Three**; and (2) **The Pre-Commit Ghost Event Bug** — emitting an Observer event *inside* an uncommitted DB transaction that later rolls back!',
        comparison: {
          language: 'typescript',
          badTitle: 'Ghost-Event Bug: Emitting Observer Event BEFORE DB Commit Succeeds!',
          badCode: `await db.transaction(async (tx) => {
  const order = await tx.orders.insert({ userId, total });
  // BUG: Emits immediately! Email & Webhook fire NOW — then next line throws
  // and rolls back Postgres! Customer gets receipt for a non-existent order!
  eventBus.emit('OrderPlaced', order);
  await tx.inventory.decrementOrThrow(order.items);
});`,
          goodTitle: 'Transactional Outbox / Post-Commit Dispatch + Strategy Pricing',
          goodCode: `const finalCents = pricingStrategy.calculate(cart); // 1-to-1 Strategy returns value

const placedOrder = await db.transaction(async (tx) => {
  const order = await tx.orders.insert({ userId, totalCents: finalCents });
  await tx.inventory.decrementOrThrow(order.items);
  // Persist event atomically in SAME DB tx (Transactional Outbox)!
  await tx.outbox.insert({ topic: 'OrderPlaced', payload: order });
  return order;
});
// In-process listeners (cache invalidation) run ONLY after commit succeeds!
localBus.emit('OrderPlacedCommitted', placedOrder);`,
          whyItMatters: 'Combining atomic DB commit + Transactional Outbox ensures zero Ghost Events on rollback AND zero Lost Events if the pod crashes 1ms after commit!',
        },
        tradeoffs: {
          title: 'Strategy vs. Observer vs. Direct Code (YAGNI)',
          headers: ['Design Choice', 'Use When...', 'Avoid When...'],
          rows: [
            ['**Direct Function / Simple `if`** (YAGNI)', '1–2 clear branches with zero external teams extending them', 'Branch count passes 3+ (Rule of Three) or requires runtime plugin swapping'],
            ['**Strategy** (`PricingStrategy.calc`)', 'Caller needs **1 return value** computed differently per tier/region/provider', 'Broadcasting fire-and-forget side effects to multiple independent consumers'],
            ['**Observer / Domain Events** (`OrderPaid`)', 'Decoupling **N downstream side effects** (Email, Analytics, Audit, Search Index)', 'Emitting *before* DB commit (Ghost Events!) or hiding core synchronous return values in side-effect chains'],
          ],
        },
        quickCheck: {
          question: 'When refactoring toward Design Patterns in an existing codebase, what does Martin Fowler’s **YAGNI / Rule of Three** recommend?',
          options: [
            {
              id: 'a',
              label: 'Wait until the **2nd–3rd real variation** exposes the true axis of change, then refactor to Strategy/Factory — because guessing abstractions upfront usually abstracts the wrong seam!',
              why: '100% Staff wisdom! Patterns are **refactoring targets** earned by real variation, never trophies added speculatively on Day 1.',
            },
            {
              id: 'b',
              label: 'Every class must use at least three GoF patterns before merging to `main`',
              why: 'Forcing patterns where simple functions suffice creates rigid, over-engineered "Pattern Soup".',
            },
          ],
          correctId: 'a',
        },
        takeaway: 'Earn patterns via the Rule of Three (Strategy for 1-to-1 pluggable return values, Observer for 1-to-N post-commit reactions) — and never emit domain events before your DB transaction commits!',
      },
    ],
    qaRubric: {
      weakAnswer: 'Use as many GoF patterns as possible from day one to make the app "enterprise-ready", and fire `eventBus.emit()` right inside the middle of your SQL transaction.',
      rubric: [
        'Separated Strategy (1-to-1 synchronous policy returning a result) from Observer (1-to-N decoupled side-effect reactions to a past-tense fact)',
        'Applied YAGNI / Rule of Three: introduced patterns when concrete variation appeared rather than speculative upfront indirection',
        'Caught the dual-write / pre-commit Ghost Event bug in Observer workflows and solved it with post-commit hooks or the Transactional Outbox pattern',
        'Favored lightweight language primitives (first-class functions, typed event maps) over verbose GoF boilerplate where appropriate',
      ],
    },
    references: [
      { label: 'Martin Fowler — YAGNI & Cost of Speculative Abstraction', url: 'https://martinfowler.com/bliki/Yagni.html' },
      { label: 'Refactoring.Guru — Design Patterns Catalog & Relationships', url: 'https://refactoring.guru/design-patterns/catalog' },
    ],
  },

  'dev-5-testing-pyramid': {
    nodeDetails: {
      u: {
        metric: '< 5ms · Sociable logic',
        details: 'Tests observable outputs & edge-case combinatorics of pure domain objects/fakes — survives internal refactors without breaking!',
      },
      i: {
        metric: '1–5s · Testcontainers',
        details: 'Boots real ephemeral Postgres/Redis Docker containers to catch broken SQL migrations, constraints, indexes, and JSON serialization.',
      },
      e: {
        metric: '30–90s · Critical paths',
        details: 'Verifies top 5–10 revenue/auth user journeys end-to-end (Login, Checkout, Signup) without duplicating 50 form-validation permutations.',
      },
    },
    extraSlides: [
      {
        title: 'Why Over-Mocking Lies in CI — Fakes + Testcontainers Win',
        badge: 'Modern Testing Trophy',
        body: 'The #1 testing anti-pattern in modern microservices is **Mock-Heavy Tautological Unit Tests**: mocking `db.query` to return `{ ok: true }` and asserting `expect(db.query).toHaveBeenCalledWith(...)`. Those tests coupled to implementation details **break on every harmless refactor** yet **stay 100% green when your real Postgres SQL has a syntax error or missing column**! Combine **fast in-memory Fakes / pure domain unit tests** with **real Testcontainers integration tests**:',
        comparison: {
          language: 'typescript',
          badTitle: 'Brittle Over-Mocked Test (Tests Mock Wiring, Misses Real SQL Bug!)',
          badCode: `it('saves user', async () => {
  // Mocks internal SQL call — passes even though column 'emial' is misspelled!
  const db = { query: vi.fn().mockResolvedValue({ rows: [{ id: '1' }] }) };
  const repo = new PgUserRepo(db as any);
  await repo.create('ada@dev.io');
  expect(db.query).toHaveBeenCalledTimes(1); // Breaks if refactored to batch!
});`,
          goodTitle: 'Behavior-Focused Test Against Ephemeral Postgres Testcontainer',
          goodCode: `it('enforces unique case-insensitive email constraint', async () => {
  // Runs real Flyway/Prisma migrations on disposable Docker Postgres container!
  const repo = new PgUserRepo(testContainerPool);
  const saved = await repo.create('Ada@Dev.io');

  expect(await repo.findByEmail('ada@dev.io')).toEqual(saved);
  await expect(repo.create('ada@dev.io')).rejects.toThrow(DuplicateEmailError);
});`,
          whyItMatters: 'Testcontainers runs your real migrations, Postgres `CITEXT`/unique indexes, and transaction isolation in ~2 seconds in CI — catching production SQL bugs that mocks are 100% blind to!',
        },
        tradeoffs: {
          title: 'Balancing the Testing Pyramid / Trophy Across Layers',
          headers: ['Test Layer', 'What to Mock / Fake', 'Anti-Pattern That Kills Velocity'],
          rows: [
            ['**Unit Tests** (Domain math, state machines, parsers)', 'Zero I/O; inject deterministic **In-Memory Fakes** (`FakeClock`, `FakePayPort`)', 'Asserting private helper call counts (`toHaveBeenCalledWith`) — breaks every refactor!'],
            ['**Integration & Contract Tests** (DB repos, HTTP/Kafka boundaries)', '**Real Postgres/Redis via Testcontainers**; WireMock/Pact for 3rd-party HTTP APIs', 'Mocking the ORM/SQL driver (`jest.mock("pg")`), leaving real SQL completely untested'],
            ['**Critical-Path E2E** (Playwright / Cypress)', 'Real staging/ephemeral stack (+ sandboxed Stripe/Auth provider)', '**Ice-Cream Cone** (80% E2E + `sleep(5000)` waits) → 45-min flaky CI everybody retries blindly'],
          ],
        },
        quickCheck: {
          question: 'Two microservices (`CheckoutService` and `InventoryService`) both have 95% unit + local integration test coverage, yet deploying `InventoryService` breaks `CheckoutService` in production because a response field changed from `qtyAvailable` to `availableCount`. Which lightweight test layer specifically prevents this without booting 40 microservices together?',
          options: [
            {
              id: 'a',
              label: 'Adding more unit tests with `jest.mock()` inside `CheckoutService`',
              why: '`CheckoutService`’s handwritten mock still returns old `qtyAvailable`, so its unit tests stay falsely green!',
            },
            {
              id: 'b',
              label: '**Consumer-Driven Contract Testing** (e.g. Pact or shared OpenAPI/Protobuf schema CI checks) verified in `InventoryService`’s PR pipeline!',
              why: 'Bullseye! Contract tests verify that the provider’s real responses satisfy every consumer’s schema expectations in seconds during CI — without fragile 40-service E2E environments.',
            },
          ],
          correctId: 'b',
        },
        takeaway: 'Test observable behavior (not private mock call wiring), verify DB/cache adapters against real Testcontainers, guard service seams with Contract/Schema checks, and keep E2E lean and deterministic.',
      },
    ],
    qaRubric: {
      weakAnswer: 'Aim for 100% line coverage by mocking every collaborator class with Mockito/Jest, and test everything else by running hundreds of full-browser Selenium/Playwright E2E tests.',
      rubric: [
        'Tested **observable behavior and state outcomes** rather than brittle implementation-detail mocks (`verify(mock, times(1))`)',
        'Used **Testcontainers** (real Postgres/Redis + real schema migrations) for persistence integration tests instead of mocking SQL/ORM calls',
        'Prevented cross-service drift via **Consumer-Driven Contract Tests** (Pact) or shared OpenAPI/Protobuf CI breaking-change gates',
        'Eliminated CI flakiness rigorously: banned arbitrary `sleep()` waits (using deterministic conditions/clocks), isolated per-test data tenants, and quarantined/fixed flaky tests immediately',
      ],
    },
    references: [
      { label: 'Martin Fowler — The Practical Test Pyramid', url: 'https://martinfowler.com/articles/practical-test-pyramid.html' },
      { label: 'Martin Fowler — Mocks Aren’t Stubs (Classical vs. Mockist Testing)', url: 'https://martinfowler.com/articles/mocksArentStubs.html' },
    ],
  },

  'dev-6-debugging-incident': {
    extraSlides: [
      {
        title: 'Two-Snapshot Heap Diffing & Staff Incident Mitigation Playbook',
        badge: 'SEV-1 Forensics',
        body: 'When pods crash every few hours with `OOMKilled (Exit 137)`, guessing at code wastes hours. Staff engineers follow a strict two-track incident discipline: **Track 1 (Mitigate in <5 min)**: quarantine *one* bloated pod out of the Load Balancer to capture a heap dump while rolling back / draining remaining traffic so users recover immediately; **Track 2 (Two-Snapshot Diff)**: compare Heap Snapshot `T1` vs. `T2` (after forced GC) sorted by **Retained Size `+Delta`** to trace the exact **GC Root retainer chain**:',
        comparison: {
          language: 'typescript',
          badTitle: '3 Classic Production Memory Leaks (Map, Listener & Closure Capture)',
          badCode: `const authCache = new Map<string, User>(); // Leak 1: Unbounded Map (no max/TTL)!

app.use((req, res, next) => {
  const rawBody = Buffer.alloc(2_000_000); // 2MB buffer in outer scope
  // Leak 2 & 3: Global process listener NEVER removed + closure retains 2MB rawBody!
  process.on('SIGTERM', () => console.log('Aborted req:', req.url, rawBody.length));
  authCache.set(req.headers['x-req-id'] as string, req.user);
  next();
});`,
          goodTitle: 'Bounded LRU + TTL Cache & Request-Scoped Listener Cleanup',
          goodCode: `const authCache = new LRUCache<string, User>({
  max: 25_000,               // Hard upper bound on entry count (~15MB cap)
  ttl: 5 * 60 * 1000,        // 5-minute expiration
});

app.use((req, res, next) => {
  const onClose = () => { /* touch only tiny primitive reqId, NEVER huge buffers */ };
  res.once('close', onClose); // Scoped to 'res' + '.once()' auto-removes listener!
  if (req.user) authCache.set(req.user.id, req.user); // Keyed by bounded userId, not UUID reqId!
  next();
});`,
          whyItMatters: 'Notice two subtle killers in the bad snippet: keying a cache by high-cardinality `x-req-id` (100% misses, infinite growth) and registering `process.on(...)` per HTTP request whose closure traps the entire `2MB` request buffer forever!',
        },
        tradeoffs: {
          title: 'Heap Forensics Concepts Every Senior Engineer Must Know',
          headers: ['Diagnostic Metric / Action', 'What It Actually Means', 'How You Use It in an Incident'],
          rows: [
            ['**Shallow Size** vs. **Retained Size**', 'Shallow = object’s own header/fields; **Retained** = total RAM freed if that object is GC’d!', 'Sort heap diff by **Retained Size** to find the root `Map`/`Array` holding 3.2GB of children'],
            ['**2-Snapshot Diff** (`T1` → Traffic → GC → `T2`)', 'Filters out normal steady-state startup allocations, isolating **only objects allocated & not collected**', 'Inspect `+Delta` constructor count (`Closure`, `TLSSocket`, `MapEntry`) and expand **Retainers** tree to GC Root'],
            ['**Exit 137 (`SIGKILL`)** vs. **`Heap Out of Memory`**', 'JS/JVM heap OOM = runtime heap cap (`--max-old-space-size` / `-Xmx`); K8s `137` = total container RSS (heap + native `Buffer`s!) exceeded pod `resources.limits.memory`', 'Always leave 20–25% headroom above `-Xmx` / `--max-old-space-size` for native buffers, stacks & metaspace!'],
          ],
        },
        quickCheck: {
          question: 'Checkout API pods are hitting `OOMKilled` and failing 25% of live customer payments right now after release `v4.8.2` rolled out 40 minutes ago. You want a heap dump before evidence disappears. What is the right Staff SRE sequence?',
          options: [
            {
              id: 'a',
              label: '**Mitigate AND preserve evidence in parallel**: cordon/detach **1 high-memory pod** from the Service selector to capture its heap dump safely, while **immediately rolling back** the deployment to `v4.8.1` to restore 100% customer traffic!',
              why: 'Textbook L6 incident leadership! Customer bleed stops in 90 seconds via rollback, while the single isolated pod gives you exact production heap retainers without taking live traffic.',
            },
            {
              id: 'b',
              label: 'Leave broken `v4.8.2` serving 100% of production traffic for 2 more hours while attaching Chrome DevTools remote debugger to live pods to step through lines',
              why: 'Never leave customers failing during a known bad rollout while debugging — mitigate user impact first, root-cause second!',
            },
          ],
          correctId: 'a',
        },
        takeaway: 'During live incidents, stop customer bleed first (rollback while quarantining 1 pod for forensics), diff two post-GC heap snapshots by Retained Size, and bound every in-memory cache/listener lifecycle.',
      },
    ],
    qaRubric: {
      weakAnswer: 'Just increase Kubernetes pod memory to 32GB or add a cron job restarting servers every night, or debug live in production for hours before rolling back.',
      rubric: [
        'Prioritized incident mitigation first: rolled back / shifted traffic immediately while isolating 1 degraded pod out of the load balancer to capture heap dump & GC logs',
        'Explained the **Two-Snapshot Heap Diff** method (after forced Full GC) and clearly distinguished **Shallow Size** vs. **Retained Size** & GC Root retainer paths',
        'Identified concrete runtime leak patterns: unbounded `Map`/memoization caches, dangling `EventEmitter`/`setInterval` handles, unclosed streams/DB cursors, and closures capturing large buffers',
        'Prevented recurrence systemically: bounded `LRUCache` (`max` + `ttl`), aligned runtime heap flags (`-Xmx` / `--max-old-space-size`) below K8s container RSS limits, added heap-after-GC saturation alerts, and ran soak tests',
      ],
    },
    references: [
      { label: 'Google Engineering Practices — Code Health & Resource Lifecycle Review', url: 'https://google.github.io/eng-practices/review/reviewer/looking-for.html' },
      { label: 'Martin Fowler — Cache Invalidation & Naming (TwoHardThings)', url: 'https://martinfowler.com/bliki/TwoHardThings.html' },
    ],
  },
};
