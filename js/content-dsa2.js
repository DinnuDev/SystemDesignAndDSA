/* More DSA lessons */
window.ARCHIVE.lessons.push(
/* ───── Problem-Solving Patterns ───── */
{
  id: 'recursion-backtracking', folder: 'f-patterns-dsa', title: 'Recursion & backtracking', mins: 13, level: 'Intermediate', lab: 'queens',
  tags: 'recursion backtracking call stack n-queens permutations subsets base case',
  summary: 'Solve a problem by solving a smaller copy of it — and undo choices that lead nowhere.',
  hint: 'Watch the solver place queens row by row and backtrack when a row has no safe square.',
  body: `
<h3>Recursion in one sentence</h3>
<p>A recursive function solves a problem by calling itself on a smaller input until it reaches a <b>base case</b> it can answer directly. Every call gets its own frame on the call stack, so a recursion depth of n uses O(n) memory — and too deep a recursion overflows the stack.</p>
<h3>Thinking recursively</h3>
<ol><li><b>Base case:</b> the smallest input you can answer without recursing.</li><li><b>Recursive case:</b> assume the call works for a smaller input (the “leap of faith”) and build the answer from it.</li><li><b>Progress:</b> each call must move toward the base case.</li></ol>
<h3>Backtracking</h3>
<p>Backtracking explores a tree of choices depth-first: <em>choose</em> an option, <em>explore</em> recursively, then <em>un-choose</em> it and try the next. Whenever a partial solution already breaks a rule, the whole subtree is <b>pruned</b>. That pruning is what makes problems like N-Queens, Sudoku, permutations, subsets and combination sum tractable.</p>
<p>In the lab, queens go row by row. A queen is placed only on a square no other queen attacks; when a row has no safe square, the solver backtracks to the previous row and moves that queen.</p>
<h3>Complexity</h3>
<p>Backtracking is still exponential in the worst case — subsets are O(2ⁿ), permutations O(n!) — but good pruning cuts the real search dramatically. If the same subproblems repeat, add memoization and you have dynamic programming.</p>`,
  cx: [['Problem', 'Search space', 'Typical time'], ['Subsets', '2ⁿ', 'O(n·2ⁿ)'], ['Permutations', 'n!', 'O(n·n!)'], ['N-Queens', '≤ n!', 'Far less with pruning'], ['Recursion depth n', '—', 'O(n) stack space']],
  code: `function subsets(nums) {
  const out = [], cur = [];
  function go(i) {
    if (i === nums.length) { out.push([...cur]); return; } // base case
    go(i + 1);              // choice 1: skip nums[i]
    cur.push(nums[i]);      // choice 2: take nums[i]
    go(i + 1);
    cur.pop();              // un-choose (backtrack)
  }
  go(0);
  return out;
}`,
  keys: ['Every recursion needs a base case and progress toward it.', 'Recursion depth costs stack memory.', 'Backtracking = choose, explore, un-choose.', 'Prune early: reject partial solutions that already break a rule.'],
  quiz: [
    { q: 'What makes backtracking faster than plain brute force?', o: ['It uses a hash table', 'It abandons partial solutions as soon as they break a constraint', 'It sorts the input', 'It runs in parallel'], a: 1, why: 'Pruning skips entire subtrees of the choice tree.' },
    { q: 'A recursive function with recursion depth n and O(1) work per frame uses how much extra memory?', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], a: 2, why: 'Each active call keeps a stack frame.' }
  ]
},
{
  id: 'greedy', folder: 'f-patterns-dsa', title: 'Greedy algorithms', mins: 10, level: 'Intermediate', lab: 'greedy',
  tags: 'greedy interval scheduling activity selection exchange argument huffman',
  summary: 'Make the locally best choice at each step — and know when that is actually globally best.',
  hint: 'Try three greedy rules on the same meetings. Only one is always optimal.',
  body: `
<h3>The idea</h3>
<p>A greedy algorithm builds a solution step by step, always taking the option that looks best right now and never reconsidering. It is fast and simple — but only correct when the problem has the <b>greedy-choice property</b>: some optimal solution starts with the greedy choice.</p>
<h3>Interval scheduling</h3>
<p>Given meetings with start and end times, fit as many non-overlapping meetings as possible in one room. Three tempting rules:</p>
<ul><li><b>Earliest start first</b> — fails: one long early meeting can block many short ones.</li><li><b>Shortest first</b> — fails: a short meeting can straddle two others.</li><li><b>Earliest finish first</b> — optimal. Finishing early leaves the most room for everything after.</li></ul>
<p>The proof is an <b>exchange argument</b>: take any optimal schedule and swap its first meeting for the one that finishes earliest; it still fits, so greedy is never worse.</p>
<h3>Where greedy works</h3>
<p>Dijkstra's algorithm, Kruskal's and Prim's MST, Huffman coding, making change with standard coin systems, and jump-game style problems. Where it fails — 0/1 knapsack, coin systems like {1, 3, 4} — you usually need dynamic programming.</p>`,
  cx: [['Problem', 'Greedy rule', 'Time'], ['Interval scheduling', 'Earliest finish', 'O(n log n)'], ['Minimum spanning tree', 'Cheapest safe edge', 'O(E log E)'], ['Huffman coding', 'Merge two rarest', 'O(n log n)'], ['Fractional knapsack', 'Best value per kg', 'O(n log n)']],
  code: `function maxMeetings(intervals) {
  intervals.sort((a, b) => a[1] - b[1]); // by end time
  let count = 0, lastEnd = -Infinity;
  for (const [start, end] of intervals) {
    if (start >= lastEnd) { count++; lastEnd = end; }
  }
  return count;
}`,
  keys: ['Greedy commits to the locally best choice and never undoes it.', 'Correctness needs proof — usually an exchange argument.', 'Interval scheduling: sort by finish time.', 'When greedy fails, reach for dynamic programming.'],
  quiz: [
    { q: 'Which rule maximises the number of non-overlapping meetings?', o: ['Earliest start', 'Shortest duration', 'Earliest finish', 'Latest start'], a: 2, why: 'Finishing earliest always leaves the most time for the remaining meetings.' },
    { q: 'Coins {1, 3, 4}, amount 6. Greedy (largest coin first) uses…', o: ['2 coins, optimal', '3 coins, not optimal', '6 coins', 'It cannot make 6'], a: 1, why: 'Greedy takes 4 + 1 + 1; the optimum is 3 + 3.' }
  ]
},
{
  id: 'monotonic-stack', folder: 'f-patterns-dsa', title: 'Monotonic stacks & queues', mins: 9, level: 'Intermediate', lab: 'mono',
  tags: 'monotonic stack next greater element sliding window maximum deque histogram',
  summary: 'Keep a stack in sorted order and many “next greater” problems fall out in one pass.',
  hint: 'Step through “next greater element” and watch values wait on the stack until something bigger arrives.',
  body: `
<h3>The problem it solves</h3>
<p>For each element, find the next element to its right that is larger. Brute force checks everything to the right: O(n²). A <b>monotonic stack</b> does it in O(n).</p>
<h3>How it works</h3>
<p>Scan left to right, keeping a stack of indices whose answer is still unknown. The values on the stack are always decreasing from bottom to top. When a new value arrives, it is the answer for every smaller value on top of the stack — pop them and record it. Then push the new value. Each index is pushed once and popped at most once, so the total work is O(n).</p>
<h3>Variations</h3>
<ul><li><b>Daily temperatures:</b> how many days until a warmer one — the same pattern, storing distances.</li><li><b>Largest rectangle in a histogram</b> and <b>trapping rain water</b>: an increasing stack finds each bar's left and right boundaries.</li><li><b>Sliding window maximum:</b> a monotonic <em>deque</em> keeps candidates in decreasing order and drops indices that leave the window — O(n) instead of O(n·k).</li><li><b>Stock span</b>, removing k digits to make the smallest number.</li></ul>`,
  cx: [['Problem', 'Brute force', 'Monotonic'], ['Next greater element', 'O(n²)', 'O(n)'], ['Sliding window maximum', 'O(n·k)', 'O(n) with a deque'], ['Largest rectangle in histogram', 'O(n²)', 'O(n)']],
  code: `function nextGreater(a) {
  const res = Array(a.length).fill(-1), stack = []; // indices
  for (let i = 0; i < a.length; i++) {
    while (stack.length && a[stack[stack.length - 1]] < a[i])
      res[stack.pop()] = a[i];  // a[i] answers everything smaller
    stack.push(i);
  }
  return res;                    // -1 where nothing larger follows
}`,
  keys: ['Keep the stack sorted; pop what the new element resolves.', 'Each element is pushed and popped once: O(n).', 'Use a deque for sliding-window extremes.'],
  quiz: [
    { q: 'Why is the monotonic-stack solution O(n) even with a while loop inside the for loop?', o: ['The while loop runs at most once', 'Each index is pushed once and popped at most once overall', 'The stack has a fixed size', 'It is actually O(n²)'], a: 1, why: 'Total pops across the whole run can never exceed n.' },
    { q: 'Sliding window maximum in O(n) uses a…', o: ['Min-heap of all values', 'Monotonic deque', 'Hash set', 'Sorted array'], a: 1, why: 'The deque keeps decreasing candidates and drops indices that leave the window.' }
  ]
},
{
  id: 'bit-manipulation', folder: 'f-patterns-dsa', title: 'Bit manipulation', mins: 9, level: 'Intermediate', lab: 'bits',
  tags: 'bits binary xor and or shift mask power of two popcount',
  summary: 'Treat a number as a row of switches: fast flags, masks and a few classic tricks.',
  hint: 'Click bits to flip them, then apply operators and tricks to see the result bit by bit.',
  body: `
<h3>Operators</h3>
<ul><li><code>a &amp; b</code> AND — 1 only where both are 1. Use it to <b>test or clear</b> bits.</li><li><code>a | b</code> OR — 1 where either is 1. Use it to <b>set</b> bits.</li><li><code>a ^ b</code> XOR — 1 where they differ. Flips bits; <code>x ^ x = 0</code>.</li><li><code>~a</code> NOT, <code>a &lt;&lt; k</code> multiplies by 2ᵏ, <code>a &gt;&gt; k</code> divides by 2ᵏ.</li></ul>
<h3>Classic tricks</h3>
<ul><li><b>Is bit k set?</b> <code>(x &gt;&gt; k) &amp; 1</code>. Set it: <code>x | (1 &lt;&lt; k)</code>. Clear it: <code>x &amp; ~(1 &lt;&lt; k)</code>.</li><li><b>Power of two?</b> <code>x &gt; 0 &amp;&amp; (x &amp; (x − 1)) === 0</code> — a power of two has exactly one set bit.</li><li><b>Lowest set bit:</b> <code>x &amp; -x</code> (the heart of Fenwick trees).</li><li><b>Count set bits:</b> repeatedly do <code>x &amp;= x − 1</code>, which clears the lowest set bit.</li><li><b>Single number:</b> XOR everything — pairs cancel, the odd one out remains.</li></ul>
<h3>Where it matters</h3>
<p>Permission flags, compact sets (a 64-bit mask represents a subset of 64 items — used in bitmask DP), Bloom filters, hashing, network masks, and the bit layouts of IDs like Snowflake.</p>`,
  cx: [['Task', 'Expression'], ['Test bit k', '(x >> k) & 1'], ['Set bit k', 'x | (1 << k)'], ['Clear bit k', 'x & ~(1 << k)'], ['Toggle bit k', 'x ^ (1 << k)'], ['Clear lowest set bit', 'x & (x − 1)'], ['Isolate lowest set bit', 'x & −x']],
  code: `const isPowerOfTwo = x => x > 0 && (x & (x - 1)) === 0;

function popcount(x) {
  let n = 0;
  while (x) { x &= x - 1; n++; } // drop one set bit per loop
  return n;
}

// every number appears twice except one
const singleNumber = nums => nums.reduce((acc, x) => acc ^ x, 0);`,
  keys: ['AND tests/clears, OR sets, XOR toggles.', 'x & (x − 1) clears the lowest set bit.', 'XOR cancels pairs.', 'Bitmasks are compact sets of flags.'],
  quiz: [
    { q: 'What does x & (x − 1) do?', o: ['Doubles x', 'Clears the lowest set bit', 'Sets every bit', 'Negates x'], a: 1, why: 'x − 1 flips the lowest set bit and every 0 below it; AND keeps only the higher bits.' },
    { q: 'XOR of [4, 1, 2, 1, 2] is…', o: ['0', '4', '10', '2'], a: 1, why: 'The 1s and 2s cancel in pairs, leaving 4.' }
  ]
},
{
  id: 'string-matching', folder: 'f-patterns-dsa', title: 'String matching (KMP)', mins: 12, level: 'Advanced', lab: 'kmp',
  tags: 'string search kmp prefix function lps rabin karp z algorithm pattern',
  summary: 'Find a pattern in text without ever re-reading a character you already matched.',
  hint: 'Change the text and pattern and compare how many character comparisons each method makes.',
  body: `
<h3>The naive way</h3>
<p>Try every starting position and compare the pattern character by character. On text like <code>aaaaaaaab</code> with pattern <code>aaab</code> it re-checks the same characters over and over: O(n·m).</p>
<h3>Knuth–Morris–Pratt</h3>
<p>KMP precomputes, for each prefix of the pattern, the length of the longest proper prefix that is also a suffix — the <b>LPS</b> (or failure) table. On a mismatch after matching j characters, those characters are already known, so KMP jumps the pattern forward to the longest prefix that still lines up instead of starting over. The text pointer never moves backward: O(n + m) total.</p>
<h3>Other tools</h3>
<ul><li><b>Rabin–Karp</b> compares rolling hashes of each window; great for searching many patterns or for plagiarism detection. Expected O(n + m).</li><li><b>Z-algorithm</b> computes, for each position, the longest substring starting there that matches a prefix.</li><li><b>Tries and Aho–Corasick</b> match many patterns at once.</li><li><b>Suffix arrays / trees</b> answer many queries on one large text.</li></ul>`,
  cx: [['Algorithm', 'Preprocess', 'Search'], ['Naive', '—', 'O(n·m)'], ['KMP', 'O(m)', 'O(n)'], ['Rabin–Karp', 'O(m)', 'O(n) expected'], ['Z-algorithm', '—', 'O(n + m)']],
  code: `function buildLPS(p) {
  const lps = Array(p.length).fill(0);
  for (let i = 1, len = 0; i < p.length; ) {
    if (p[i] === p[len]) lps[i++] = ++len;
    else if (len) len = lps[len - 1];   // fall back, don't advance i
    else lps[i++] = 0;
  }
  return lps;
}

function kmpSearch(t, p) {
  const lps = buildLPS(p), hits = [];
  for (let i = 0, j = 0; i < t.length; ) {
    if (t[i] === p[j]) { i++; j++; if (j === p.length) { hits.push(i - j); j = lps[j - 1]; } }
    else if (j) j = lps[j - 1];          // reuse what already matched
    else i++;
  }
  return hits;
}`,
  keys: ['Naive matching re-reads characters: O(n·m).', 'KMP’s LPS table says how far to shift after a mismatch.', 'KMP never moves backward in the text: O(n + m).', 'Rolling hashes (Rabin–Karp) suit multi-pattern search.'],
  quiz: [
    { q: 'What does the LPS value at position i store?', o: ['The number of matches so far', 'The longest proper prefix of p[0..i] that is also a suffix of it', 'The index of the last mismatch', 'A hash of the prefix'], a: 1, why: 'That length is exactly how much of the pattern still lines up after a shift.' },
    { q: 'KMP runs in…', o: ['O(n·m)', 'O(n + m)', 'O(n log m)', 'O(m²)'], a: 1, why: 'O(m) to build the table and O(n) to scan the text.' }
  ]
},

/* ───── Advanced Structures ───── */
{
  id: 'tries', folder: 'f-advanced', title: 'Tries (prefix trees)', mins: 9, level: 'Intermediate', lab: 'trie',
  tags: 'trie prefix tree autocomplete dictionary word search',
  summary: 'A tree of characters where every path spells a prefix — built for autocomplete.',
  hint: 'Insert words, then type a prefix to see the path the lookup follows and the suggestions it finds.',
  body: `
<h3>Structure</h3>
<p>A trie stores strings character by character. The root is empty; each edge adds one character; a node marked <b>end of word</b> means the path to it spells a stored word. Words that share a prefix share the same path, so “car”, “cart” and “care” reuse the nodes c → a → r.</p>
<h3>Operations</h3>
<ul><li><b>Insert / search</b> a word of length L: walk or create L nodes — O(L), independent of how many words are stored.</li><li><b>Starts-with</b>: walk the prefix; if you get there, some word has it.</li><li><b>Autocomplete</b>: walk the prefix, then collect every word in that subtree (often ranked by frequency stored at each node).</li></ul>
<h3>Trade-offs</h3>
<p>Tries can use a lot of memory — each node holds a map or array of children. Compressed tries (radix trees) merge single-child chains; ternary search trees save space too. A sorted array with binary search, or a hash set, is simpler if you never need prefix queries.</p>
<h3>Where they show up</h3>
<p>Search-box autocomplete, spell checkers, IP routing tables (longest-prefix match), Boggle and word-search puzzles, and Aho–Corasick multi-pattern matching.</p>`,
  cx: [['Operation', 'Time'], ['Insert word of length L', 'O(L)'], ['Search word', 'O(L)'], ['Prefix check', 'O(L)'], ['Autocomplete', 'O(L + size of subtree)']],
  code: `class Trie {
  constructor() { this.root = { kids: {}, end: false }; }
  insert(word) {
    let n = this.root;
    for (const ch of word) n = n.kids[ch] ??= { kids: {}, end: false };
    n.end = true;
  }
  find(prefix) {
    let n = this.root;
    for (const ch of prefix) { n = n.kids[ch]; if (!n) return null; }
    return n;
  }
  has(word) { return !!this.find(word)?.end; }
  startsWith(prefix) { return !!this.find(prefix); }
}`,
  keys: ['Shared prefixes share nodes.', 'Operations cost O(length of the word), not O(number of words).', 'Mark word endings explicitly.', 'Great for autocomplete and longest-prefix match.'],
  quiz: [
    { q: 'Searching a trie holding a million words for a 6-letter word takes about…', o: ['6 steps', '20 steps', '1,000 steps', 'A million steps'], a: 0, why: 'One step per character, regardless of how many words are stored.' },
    { q: 'Why does a trie node need an end-of-word flag?', o: ['To save memory', 'Because a word can be a prefix of another, e.g. “car” in “cart”', 'To balance the tree', 'For hashing'], a: 1, why: 'Without it you could not tell whether “car” itself was inserted.' }
  ]
},
{
  id: 'avl-trees', folder: 'f-advanced', title: 'Self-balancing trees (AVL)', mins: 12, level: 'Advanced', lab: 'avl',
  tags: 'avl red black tree rotation balance factor self balancing b-tree',
  summary: 'Rotations keep a binary search tree shallow no matter what order values arrive in.',
  hint: 'Insert sorted values and watch rotations keep the height logarithmic.',
  body: `
<h3>Why balance?</h3>
<p>A plain BST degenerates into a list when values arrive in sorted order, turning O(log n) operations into O(n). Self-balancing trees repair themselves after every insert and delete so the height stays O(log n).</p>
<h3>AVL trees</h3>
<p>Each node tracks its <b>balance factor</b>: height of left subtree minus height of right. AVL trees keep every balance factor in {−1, 0, +1}. After an insert, walk back up; at the first node that becomes ±2, apply a rotation:</p>
<ul><li><b>Left-Left</b> (inserted into the left child's left subtree): one right rotation.</li><li><b>Right-Right</b>: one left rotation.</li><li><b>Left-Right</b>: rotate the child left, then the node right.</li><li><b>Right-Left</b>: rotate the child right, then the node left.</li></ul>
<p>A rotation is a constant-time pointer change that preserves the in-order (sorted) order.</p>
<h3>Red–black trees and B-trees</h3>
<p>Red–black trees allow slightly more imbalance (height ≤ 2 log n) in exchange for fewer rotations on writes; they power Java's TreeMap, C++'s std::map and Linux's scheduler. <b>B-trees</b> generalise the idea to nodes with hundreds of keys, which is why databases use them on disk (see Databases & indexing).</p>`,
  cx: [['Tree', 'Height bound', 'Search / insert / delete'], ['Plain BST', 'Up to n', 'O(n) worst'], ['AVL', '≈ 1.44 log n', 'O(log n)'], ['Red–black', '≤ 2 log n', 'O(log n)'], ['B-tree (order m)', 'log_m n', 'O(log n)']],
  code: `const h = n => n ? n.h : 0;
const fix = n => { n.h = 1 + Math.max(h(n.l), h(n.r)); return n; };
const rotR = y => { const x = y.l; y.l = x.r; x.r = fix(y); return fix(x); };
const rotL = x => { const y = x.r; x.r = y.l; y.l = fix(x); return fix(y); };

function insert(n, v) {
  if (!n) return { v, l: null, r: null, h: 1 };
  if (v < n.v) n.l = insert(n.l, v); else if (v > n.v) n.r = insert(n.r, v); else return n;
  fix(n);
  const bf = h(n.l) - h(n.r);
  if (bf > 1)  { if (v > n.l.v) n.l = rotL(n.l); return rotR(n); } // LL or LR
  if (bf < -1) { if (v < n.r.v) n.r = rotR(n.r); return rotL(n); } // RR or RL
  return n;
}`,
  keys: ['Balance factor = left height − right height.', 'Four cases: LL, RR, LR, RL.', 'Rotations are O(1) and keep sorted order.', 'Red–black trees and B-trees are the production cousins.'],
  quiz: [
    { q: 'Inserting 10, 20, 30 into an empty AVL tree triggers which rotation?', o: ['Right rotation at 30', 'Left rotation at 10', 'Left-right double rotation', 'None'], a: 1, why: 'It is a right-right case at 10, fixed by a single left rotation; 20 becomes the root.' },
    { q: 'What do rotations preserve?', o: ['The height', 'The in-order (sorted) sequence of keys', 'The root', 'The number of leaves on each side'], a: 1, why: 'Rotations only rearrange parent–child links while keeping BST order.' }
  ]
},
{
  id: 'union-find', folder: 'f-advanced', title: 'Union-Find (disjoint sets)', mins: 10, level: 'Intermediate', lab: 'uf',
  tags: 'union find disjoint set dsu path compression union by rank connected components',
  summary: 'Track which items belong together, merging groups in nearly constant time.',
  hint: 'Union pairs, then find with and without path compression and compare tree heights.',
  body: `
<h3>The problem</h3>
<p>You have n items and a stream of “these two are connected” facts. At any moment you want to know: are x and y in the same group? This appears in network connectivity, image segmentation, friend circles, and Kruskal's minimum spanning tree.</p>
<h3>Structure</h3>
<p>Each group is a tree stored in a <code>parent</code> array; the root is the group's representative.</p>
<ul><li><b>find(x)</b>: follow parent pointers to the root.</li><li><b>union(a, b)</b>: find both roots and point one at the other.</li></ul>
<h3>Two optimisations</h3>
<ul><li><b>Union by rank (or size):</b> attach the shorter tree under the taller one, so trees stay shallow.</li><li><b>Path compression:</b> during find, point every visited node straight at the root. The next find is one hop.</li></ul>
<p>Together they make each operation run in O(α(n)) amortized, where α is the inverse Ackermann function — at most 4 for any input that fits in the universe. Effectively constant.</p>`,
  cx: [['Version', 'find / union'], ['Naive linking', 'O(n) worst'], ['Union by rank only', 'O(log n)'], ['Rank + path compression', 'O(α(n)) ≈ O(1) amortized']],
  code: `class DSU {
  constructor(n) { this.p = [...Array(n).keys()]; this.rank = Array(n).fill(0); }
  find(x) {
    while (this.p[x] !== x) { this.p[x] = this.p[this.p[x]]; x = this.p[x]; } // path halving
    return x;
  }
  union(a, b) {
    let ra = this.find(a), rb = this.find(b);
    if (ra === rb) return false;            // already connected
    if (this.rank[ra] < this.rank[rb]) [ra, rb] = [rb, ra];
    this.p[rb] = ra;
    if (this.rank[ra] === this.rank[rb]) this.rank[ra]++;
    return true;
  }
}`,
  keys: ['Groups are trees; the root names the group.', 'Union by rank keeps trees shallow.', 'Path compression flattens trees during find.', 'Both together: practically O(1) per operation.'],
  quiz: [
    { q: 'What does path compression do?', o: ['Merges two groups', 'Points nodes visited during find directly at the root', 'Sorts the parent array', 'Deletes empty groups'], a: 1, why: 'Later finds on those nodes take one hop.' },
    { q: 'Kruskal’s algorithm uses union-find to…', o: ['Sort edges', 'Detect whether an edge would create a cycle', 'Compute shortest paths', 'Store weights'], a: 1, why: 'If both endpoints already share a root, the edge would close a cycle.' }
  ]
},
{
  id: 'segment-trees', folder: 'f-advanced', title: 'Prefix sums & segment trees', mins: 12, level: 'Advanced', lab: 'seg',
  tags: 'segment tree fenwick binary indexed tree prefix sum range query range update',
  summary: 'Answer “sum of this range” fast — even while values keep changing.',
  hint: 'Query a range to see which tree nodes cover it, then update a value and watch the path refresh.',
  body: `
<h3>Prefix sums: static data</h3>
<p>Precompute <code>pre[i] = a[0] + … + a[i−1]</code>. Then the sum of <code>a[l..r]</code> is <code>pre[r+1] − pre[l]</code>: O(1) per query after O(n) setup. But a single update forces O(n) recomputation.</p>
<h3>Segment trees: dynamic data</h3>
<p>A segment tree is a binary tree where each node stores the sum (or min, max, gcd…) of a range. The root covers everything; each child covers half its parent's range; leaves are single elements.</p>
<ul><li><b>Query [l, r]:</b> combine the O(log n) nodes whose ranges fit exactly inside [l, r]. The lab highlights them.</li><li><b>Update one value:</b> change the leaf and recompute the O(log n) ancestors on its path to the root.</li><li><b>Lazy propagation</b> extends this to range updates (add 5 to every value in [l, r]) in O(log n).</li></ul>
<h3>Fenwick trees</h3>
<p>A Fenwick (binary indexed) tree supports prefix sums and point updates in O(log n) with a single array and two tiny loops built on <code>i &amp; −i</code>. Less flexible than a segment tree, but shorter to write.</p>`,
  cx: [['Structure', 'Build', 'Range query', 'Point update'], ['Plain array', '—', 'O(n)', 'O(1)'], ['Prefix sums', 'O(n)', 'O(1)', 'O(n)'], ['Segment tree', 'O(n)', 'O(log n)', 'O(log n)'], ['Fenwick tree', 'O(n log n)', 'O(log n)', 'O(log n)']],
  code: `class Fenwick {                  // 1-indexed
  constructor(n) { this.t = Array(n + 1).fill(0); }
  add(i, delta) { for (; i < this.t.length; i += i & -i) this.t[i] += delta; }
  prefix(i) { let s = 0; for (; i > 0; i -= i & -i) s += this.t[i]; return s; }
  range(l, r) { return this.prefix(r) - this.prefix(l - 1); }
}`,
  keys: ['Prefix sums: O(1) queries, but updates are O(n).', 'Segment tree nodes store aggregates of ranges.', 'Queries and updates touch O(log n) nodes.', 'Fenwick trees are a compact alternative for sums.'],
  quiz: [
    { q: 'With prefix sums, the sum of a[2..5] is…', o: ['pre[5] − pre[2]', 'pre[6] − pre[2]', 'pre[5] + pre[2]', 'pre[6] − pre[1]'], a: 1, why: 'pre[i] sums the first i elements, so subtract the first 2 from the first 6.' },
    { q: 'A point update in a segment tree recomputes…', o: ['Every node', 'Only the leaf', 'The nodes on the path from the leaf to the root', 'Half the tree'], a: 2, why: 'Only ranges containing that index change — one per level.' }
  ]
},

/* ───── Graphs ───── */
{
  id: 'topological-sort', folder: 'f-graphs', title: 'Topological sort', mins: 10, level: 'Intermediate', lab: 'topo',
  tags: 'topological sort dag kahn in-degree dependency cycle detection build order',
  summary: 'Order tasks so every dependency comes first — and detect impossible cycles.',
  hint: 'Step through Kahn’s algorithm, then add a cycle and see why no order exists.',
  body: `
<h3>The problem</h3>
<p>Courses with prerequisites, build targets with dependencies, spreadsheet cells referencing each other, package installs. Model each task as a vertex and each “A must come before B” as a directed edge A → B. A <b>topological order</b> lists every vertex before all the vertices it points to. It exists exactly when the graph is a <b>DAG</b> (directed acyclic graph).</p>
<h3>Kahn's algorithm</h3>
<ol><li>Count each vertex's <b>in-degree</b> (incoming edges).</li><li>Put every vertex with in-degree 0 in a queue — they have no unmet dependencies.</li><li>Repeatedly dequeue a vertex, append it to the order, and decrement the in-degree of its neighbours; any that hit 0 join the queue.</li><li>If the order has fewer vertices than the graph, the rest are stuck in a <b>cycle</b>.</li></ol>
<h3>The DFS version</h3>
<p>Run DFS and add each vertex to a list when it <em>finishes</em>; reverse the list. Finding an edge to a vertex that is still on the recursion stack means a cycle.</p>
<p>Orders are not unique — any vertex in the queue may go next. Use a priority queue instead of a FIFO queue if you need, say, the alphabetically smallest order.</p>`,
  cx: [['Method', 'Time', 'Detects cycles'], ['Kahn (BFS, in-degrees)', 'O(V + E)', 'Yes — leftover vertices'], ['DFS finish order', 'O(V + E)', 'Yes — back edge']],
  code: `function topoSort(n, edges) {          // edges: [from, to]
  const adj = Array.from({ length: n }, () => []), indeg = Array(n).fill(0);
  for (const [a, b] of edges) { adj[a].push(b); indeg[b]++; }
  const queue = [], order = [];
  indeg.forEach((d, v) => { if (d === 0) queue.push(v); });
  while (queue.length) {
    const v = queue.shift(); order.push(v);
    for (const w of adj[v]) if (--indeg[w] === 0) queue.push(w);
  }
  return order.length === n ? order : null; // null → cycle
}`,
  keys: ['Only DAGs have a topological order.', 'Kahn: repeatedly take vertices with in-degree 0.', 'Leftover vertices mean a cycle.', 'Many valid orders can exist.'],
  quiz: [
    { q: 'Kahn’s algorithm finishes with 5 of 7 vertices ordered. What does that mean?', o: ['The order is still valid', 'The graph contains a cycle', 'Two vertices are isolated', 'The graph is undirected'], a: 1, why: 'Vertices in a cycle never reach in-degree 0.' },
    { q: 'Which vertices can start a topological order?', o: ['Those with no outgoing edges', 'Those with in-degree 0', 'The vertex with the most edges', 'Any vertex'], a: 1, why: 'They depend on nothing.' }
  ]
},
{
  id: 'mst', folder: 'f-graphs', title: 'Minimum spanning trees', mins: 11, level: 'Advanced', lab: 'mst',
  tags: 'minimum spanning tree kruskal prim union find network cable',
  summary: 'Connect every vertex for the lowest total cost — Kruskal’s greedy edge-by-edge build.',
  hint: 'Step through Kruskal’s algorithm: cheapest edge first, skipping any that would close a cycle.',
  body: `
<h3>The problem</h3>
<p>Given a connected, weighted, undirected graph, choose edges that connect every vertex with the smallest possible total weight. The result is a tree (V − 1 edges, no cycles) — the cheapest way to lay cable between offices, pipes between houses or links in a network.</p>
<h3>Kruskal's algorithm</h3>
<ol><li>Sort all edges by weight.</li><li>Take edges cheapest first. If an edge joins two different components, keep it; if both ends are already connected, skip it — it would form a cycle.</li><li>Stop after V − 1 edges.</li></ol>
<p>Union-find answers “already connected?” in near-constant time, so the sort dominates: O(E log E).</p>
<h3>Prim's algorithm</h3>
<p>Grow one tree from a start vertex, always adding the cheapest edge that leaves the tree, using a priority queue: O(E log V). Prim suits dense graphs; Kruskal suits sparse ones and edge lists.</p>
<h3>Why greedy works</h3>
<p>The <b>cut property</b>: for any split of the vertices into two groups, the cheapest edge crossing the split belongs to some MST. Both algorithms only ever add such edges.</p>`,
  cx: [['Algorithm', 'Time', 'Best for'], ['Kruskal + union-find', 'O(E log E)', 'Sparse graphs, edge lists'], ['Prim + binary heap', 'O(E log V)', 'Dense graphs, adjacency lists']],
  code: `function kruskal(n, edges) {                 // edges: [u, v, w]
  const dsu = new DSU(n), tree = [];          // DSU from the union-find lesson
  edges.sort((a, b) => a[2] - b[2]);
  for (const [u, v, w] of edges) {
    if (dsu.union(u, v)) tree.push([u, v, w]); // skip edges that close a cycle
    if (tree.length === n - 1) break;
  }
  return tree;
}`,
  keys: ['An MST connects all V vertices with V − 1 edges at minimum cost.', 'Kruskal: cheapest edges first, skip cycles (union-find).', 'Prim: grow one tree with a priority queue.', 'The cut property makes greedy correct.'],
  quiz: [
    { q: 'How many edges does a spanning tree of 10 vertices have?', o: ['10', '9', '45', 'Depends on weights'], a: 1, why: 'Any tree on V vertices has V − 1 edges.' },
    { q: 'Kruskal skips an edge when…', o: ['Its weight is above average', 'Its endpoints are already in the same component', 'It touches a leaf', 'It was added by Prim'], a: 1, why: 'Adding it would create a cycle.' }
  ]
}
);
