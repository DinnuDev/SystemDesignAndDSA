/* Lesson content for Algo Archive. Each lesson = one "file" inside a folder. */
window.ARCHIVE = {
  cabinets: [
    {
      id: 'dsa', name: 'Data Structures & Algorithms', short: 'DSA', color: 'var(--red)',
      blurb: 'How data is organised in memory and the classic algorithms that operate on it.',
      folders: [
        { id: 'f-foundations', name: 'Foundations', desc: 'Complexity, arrays, linked lists, stacks and queues.' },
        { id: 'f-trees', name: 'Hashing & Trees', desc: 'Hash tables, binary search trees and heaps.' },
        { id: 'f-advanced', name: 'Advanced Structures', desc: 'Tries, self-balancing trees, union-find and segment trees.' },
        { id: 'f-algorithms', name: 'Core Algorithms', desc: 'Sorting, binary search, two pointers and dynamic programming.' },
        { id: 'f-patterns-dsa', name: 'Problem-Solving Patterns', desc: 'Recursion and backtracking, greedy, monotonic stacks, bit tricks and string matching.' },
        { id: 'f-graphs', name: 'Graphs', desc: 'Traversal, shortest paths, topological sort and minimum spanning trees.' }
      ]
    },
    {
      id: 'sd', name: 'System Design', short: 'System Design', color: 'var(--blue)',
      blurb: 'How large services stay fast and available: the building blocks and how to combine them.',
      folders: [
        { id: 'f-fundamentals', name: 'Fundamentals', desc: 'Scaling, latency, CAP, networking, APIs, availability and estimation.' },
        { id: 'f-blocks', name: 'Building Blocks', desc: 'Load balancers, caches, CDNs, gateways, queues, rate limiters, real-time channels and IDs.' },
        { id: 'f-data', name: 'Data & Storage', desc: 'Indexing, sharding, replication, consensus, storage types, search and Bloom filters.' },
        { id: 'f-arch', name: 'Architecture Patterns', desc: 'Microservices, events, distributed transactions, auth, observability and resilient retries.' },
        { id: 'f-cases', name: 'Case Studies', desc: 'Full design walkthroughs: URL shortener, chat, news feed, video, ride sharing and a web crawler.' }
      ]
    }
  ],

  lessons: [
/* ───────────────────────── DSA · Foundations ───────────────────────── */
{
  id: 'big-o', folder: 'f-foundations', title: 'Big-O notation', mins: 10, level: 'Beginner', lab: 'bigo',
  tags: 'complexity asymptotic time space growth',
  summary: 'How runtime and memory grow as input size grows — the language every other lesson uses.',
  hint: 'Drag n and switch curves on and off. Watch how fast O(2ⁿ) leaves the chart.',
  body: `
<h3>What it measures</h3>
<p>Big-O describes the <em>growth rate</em> of an algorithm's cost as the input size <code>n</code> grows. It ignores constant factors and small terms, because for large inputs the shape of the curve dominates everything else. An O(n) algorithm on a slow machine will eventually beat an O(n²) algorithm on a fast one.</p>
<h3>Rules of thumb</h3>
<ul>
<li><b>Drop constants:</b> O(3n) is O(n).</li>
<li><b>Keep the dominant term:</b> O(n² + n) is O(n²).</li>
<li><b>Sequential steps add:</b> two separate loops over <code>a</code> and <code>b</code> cost O(a + b).</li>
<li><b>Nested steps multiply:</b> a loop inside a loop over n is O(n²).</li>
<li><b>Halving means log:</b> if each step cuts the problem in half, expect O(log n).</li>
</ul>
<h3>Best, average and worst case</h3>
<p>Big-O usually states the worst case — an upper bound. Big-Ω is a lower bound and Big-Θ a tight bound. <b>Amortized</b> cost averages over a sequence of operations: appending to a dynamic array is occasionally O(n) when it resizes, but O(1) amortized.</p>
<h3>Space complexity</h3>
<p>The same notation applies to memory. Recursion uses stack space: a recursion depth of n costs O(n) space even if you allocate nothing else.</p>`,
  cx: [['Class', 'Name', 'Typical example'], ['O(1)', 'Constant', 'Array index, hash lookup'], ['O(log n)', 'Logarithmic', 'Binary search, balanced tree lookup'], ['O(n)', 'Linear', 'Scanning a list once'], ['O(n log n)', 'Linearithmic', 'Merge sort, heap sort'], ['O(n²)', 'Quadratic', 'Comparing every pair'], ['O(2ⁿ)', 'Exponential', 'Trying every subset']],
  code: `// O(1): one step no matter how big the array is
const first = arr => arr[0];

// O(n): touches each element once
function sum(arr) {
  let total = 0;
  for (const x of arr) total += x;
  return total;
}

// O(n²): checks every pair of elements
function hasDuplicate(arr) {
  for (let i = 0; i < arr.length; i++)
    for (let j = i + 1; j < arr.length; j++)
      if (arr[i] === arr[j]) return true;
  return false;
}`,
  keys: ['Big-O is about growth, not exact speed.', 'Drop constants and non-dominant terms.', 'Nested loops multiply; sequential loops add.', 'Halving the problem each step gives O(log n).', 'Exponential algorithms become unusable somewhere around n = 40–50.'],
  quiz: [
    { q: 'Simplify O(3n + n log n + 50).', o: ['O(n)', 'O(n log n)', 'O(3n)', 'O(50)'], a: 1, why: 'n log n grows faster than n, and constants are dropped, so the dominant term wins.' },
    { q: 'A function loops over array a, then separately loops over array b. Its complexity is…', o: ['O(a × b)', 'O(a + b)', 'O(max(a, b)²)', 'O(1)'], a: 1, why: 'Sequential loops add. Only nested loops multiply.' }
  ]
},
{
  id: 'arrays', folder: 'f-foundations', title: 'Arrays & dynamic arrays', mins: 8, level: 'Beginner', lab: 'array',
  tags: 'list vector contiguous memory index amortized',
  summary: 'Contiguous memory gives instant access by index — at the price of shifting elements on insert and delete.',
  hint: 'Insert or delete near the front and count the highlighted cells that had to move.',
  body: `
<h3>Why indexing is O(1)</h3>
<p>An array stores elements side by side in one block of memory. The address of element <code>i</code> is simply <code>base + i × size</code>, so the computer jumps straight to it — no searching.</p>
<h3>The cost of the middle</h3>
<p>Inserting at index <code>i</code> means every element after <code>i</code> moves one slot right to make room. Deleting moves them left to close the gap. At the front of an array of n items that is n moves — O(n).</p>
<h3>Dynamic arrays</h3>
<p>JavaScript arrays, Python lists and Java's ArrayList grow automatically. When the block is full they allocate a bigger one (commonly double the size) and copy everything across. That copy is O(n), but it happens so rarely that <code>push</code> is O(1) <em>amortized</em>. Fill the lab past its capacity to see it happen.</p>
<h3>When to use one</h3>
<p>Arrays are the default choice: compact, cache-friendly and fast to iterate. Reach for something else when you frequently insert or remove at the front or in the middle.</p>`,
  cx: [['Operation', 'Time'], ['Access by index', 'O(1)'], ['Search (unsorted)', 'O(n)'], ['Push / pop at the end', 'O(1) amortized'], ['Insert / delete at front or middle', 'O(n)']],
  code: `const a = [5, 12, 8, 3];
a[2];               // O(1) access → 8
a.push(19);         // O(1) amortized append
a.splice(1, 0, 42); // O(n): 12, 8, 3, 19 all shift right
a.shift();          // O(n): every element shifts left
a.indexOf(3);       // O(n) linear search`,
  keys: ['Index access is address arithmetic: O(1).', 'Inserting or deleting in the middle shifts everything after it: O(n).', 'Dynamic arrays double their capacity, making push O(1) amortized.', 'Arrays are cache-friendly, which makes them fast in practice.'],
  quiz: [
    { q: 'Why is reading arr[i] O(1)?', o: ['The array is sorted', 'The address is computed directly from i', 'The CPU caches every element', 'Arrays use hashing'], a: 1, why: 'Address = base + i × element size: one arithmetic step.' },
    { q: 'Inserting at index 0 of an array with n elements costs…', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], a: 2, why: 'All n existing elements shift one position right.' }
  ]
},
{
  id: 'linked-lists', folder: 'f-foundations', title: 'Linked lists', mins: 9, level: 'Beginner', lab: 'list',
  tags: 'node pointer singly doubly reverse',
  summary: 'A chain of nodes joined by pointers: cheap to rewire, slow to search.',
  hint: 'Search or delete a value and watch the walk from the head, one node at a time.',
  body: `
<h3>Nodes and pointers</h3>
<p>A linked list is a chain of nodes. Each node holds a value and a pointer to the next node; the last one points to <code>null</code>. Nodes can live anywhere in memory, so nothing shifts — you just rewire pointers.</p>
<h3>Trade-offs</h3>
<ul>
<li><b>Fast at the ends:</b> inserting at the head is O(1). With a tail pointer, appending is O(1) too.</li>
<li><b>Slow to find:</b> there is no index arithmetic. Reaching the k-th node means walking k steps.</li>
<li><b>Memory overhead:</b> every node stores an extra pointer and nodes are scattered in memory, which is unfriendly to CPU caches.</li>
</ul>
<h3>Variants</h3>
<p>A <b>doubly linked list</b> also stores a <code>prev</code> pointer, so a node can be removed in O(1) when you already hold a reference to it. That trick, combined with a hash map, is exactly how an LRU cache is built (see the Caching file).</p>
<h3>Classic patterns</h3>
<p>Reverse a list in place, detect a cycle with fast and slow pointers (Floyd's algorithm), find the middle node, and merge two sorted lists.</p>`,
  cx: [['Operation', 'Time'], ['Access k-th node', 'O(n)'], ['Search', 'O(n)'], ['Insert at head', 'O(1)'], ['Insert at tail', 'O(1) with a tail pointer'], ['Delete a node you hold', 'O(1) doubly linked']],
  code: `class Node {
  constructor(value, next = null) { this.value = value; this.next = next; }
}

function reverse(head) {
  let prev = null;
  while (head) {
    const next = head.next; // remember the rest
    head.next = prev;       // flip the pointer
    prev = head;
    head = next;
  }
  return prev; // the new head
}`,
  keys: ['Insert and delete are pointer rewiring, not shifting.', 'There is no random access: finding a node is O(n).', 'Doubly linked lists allow O(1) removal of a known node.', 'Fast/slow pointers solve cycle and middle-node problems.'],
  quiz: [
    { q: 'Which operation is faster on a linked list than on an array?', o: ['Reading the 500th element', 'Inserting at the front', 'Binary search', 'Cache-friendly iteration'], a: 1, why: 'Inserting at the head is one pointer update; an array must shift every element.' },
    { q: 'Reversing a singly linked list in place takes…', o: ['O(n) time, O(1) extra space', 'O(n) time, O(n) extra space', 'O(n²) time', 'O(log n) time'], a: 0, why: 'One pass with three pointers (prev, current, next) and no extra structure.' }
  ]
},
{
  id: 'stacks-queues', folder: 'f-foundations', title: 'Stacks & queues', mins: 8, level: 'Beginner', lab: 'stackq',
  tags: 'lifo fifo deque brackets parentheses',
  summary: 'Last in, first out versus first in, first out — two tiny structures behind undo, recursion and BFS.',
  hint: 'Push and pop, then run the bracket checker step by step.',
  body: `
<h3>Stack: last in, first out</h3>
<p>A stack is a pile of plates: you <code>push</code> onto the top and <code>pop</code> from the top. Your program's call stack works this way, as do undo history, expression parsing and depth-first search.</p>
<h3>Queue: first in, first out</h3>
<p>A queue is a line at a counter: <code>enqueue</code> at the back, <code>dequeue</code> from the front. Queues power breadth-first search, task schedulers, print spoolers and message brokers.</p>
<h3>Implementation notes</h3>
<ul>
<li>A JavaScript array is a perfect stack: <code>push</code> and <code>pop</code> are O(1).</li>
<li>Using <code>shift()</code> as a dequeue is O(n) because every element moves. Use a head index, a ring buffer or a linked list for O(1).</li>
<li>A <b>deque</b> supports both ends. A <b>priority queue</b> dequeues by priority instead of arrival order (see Heaps).</li>
</ul>
<h3>The bracket problem</h3>
<p>Push every opening bracket; every closing bracket must match the bracket on top of the stack. If the stack is empty at the end, the expression is balanced.</p>`,
  cx: [['Operation', 'Time'], ['Stack push / pop / peek', 'O(1)'], ['Queue enqueue / dequeue', 'O(1) with ring buffer or list'], ['Search either', 'O(n)']],
  code: `function isBalanced(s) {
  const pairs = { ')': '(', ']': '[', '}': '{' };
  const stack = [];
  for (const ch of s) {
    if ('([{'.includes(ch)) stack.push(ch);
    else if (ch in pairs) {
      if (stack.pop() !== pairs[ch]) return false;
    }
  }
  return stack.length === 0;
}`,
  keys: ['Stack = LIFO; queue = FIFO.', 'Recursion and DFS use a stack; BFS uses a queue.', 'Avoid array.shift() for hot queues — it is O(n).', 'Matching brackets is the canonical stack problem.'],
  quiz: [
    { q: 'Breadth-first search explores nodes using a…', o: ['Stack', 'Queue', 'Heap', 'Hash set only'], a: 1, why: 'BFS processes nodes in the order discovered — first in, first out.' },
    { q: 'Why is array.shift() a poor queue dequeue?', o: ['It returns the wrong element', 'It is O(n) because the remaining elements shift', 'It is not allowed on arrays', 'It sorts the array'], a: 1, why: 'Removing index 0 moves every other element one slot left.' }
  ]
},

/* ───────────────────────── DSA · Hashing & Trees ───────────────────────── */
{
  id: 'hash-tables', folder: 'f-trees', title: 'Hash tables', mins: 10, level: 'Intermediate', lab: 'hash',
  tags: 'hash map dictionary collision chaining load factor',
  summary: 'Turn a key into a bucket number and you get O(1) lookups on average — if collisions stay rare.',
  hint: 'Insert “cat” then “act” — they collide. Fill the table and watch the load factor.',
  body: `
<h3>From key to bucket</h3>
<p>A hash table stores key–value pairs in an array of <b>buckets</b>. A hash function turns a key into a number, and <code>hash % bucketCount</code> picks the bucket. Lookup jumps straight there, which is why the average cost is O(1).</p>
<h3>Collisions</h3>
<p>Different keys can land in the same bucket. Two common fixes:</p>
<ul>
<li><b>Separate chaining:</b> each bucket holds a small list of entries (what the lab shows).</li>
<li><b>Open addressing:</b> on collision, probe for the next free slot (linear or quadratic probing, double hashing).</li>
</ul>
<h3>Load factor and resizing</h3>
<p>The <b>load factor</b> α = entries ÷ buckets. As α grows, chains get longer and lookups slow down, so tables resize — typically doubling — once α passes about 0.75, rehashing every key into the new array.</p>
<h3>A good hash function matters</h3>
<p>The lab deliberately uses a weak hash — the sum of character codes — so anagrams like <code>cat</code> and <code>act</code> always collide. Real hash functions mix bits so that similar keys spread out evenly. If every key collided, lookup would degrade to O(n).</p>`,
  cx: [['Operation', 'Average', 'Worst'], ['Insert', 'O(1)', 'O(n)'], ['Lookup', 'O(1)', 'O(n)'], ['Delete', 'O(1)', 'O(n)'], ['Resize (rare)', 'O(n)', 'O(n)']],
  code: `// Two Sum in O(n): remember what we've seen
function twoSum(nums, target) {
  const seen = new Map(); // value -> index
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return null;
}`,
  keys: ['Hash → bucket index → near-instant lookup.', 'Collisions are normal; chaining or probing handles them.', 'Keep the load factor low by resizing.', 'A poor hash function turns O(1) into O(n).', 'Hash maps turn many O(n²) pair searches into O(n).'],
  quiz: [
    { q: 'When does hash-table lookup degrade to O(n)?', o: ['When the table is empty', 'When many keys collide into the same bucket', 'When keys are strings', 'When the load factor is below 0.5'], a: 1, why: 'One long chain must be scanned linearly.' },
    { q: 'With the lab’s sum-of-characters hash, which pair always collides?', o: ['“dog” and “cat”', '“cat” and “act”', '“a” and “aa”', '“key” and “keys”'], a: 1, why: 'Anagrams contain the same characters, so they have the same sum.' }
  ]
},
{
  id: 'bst', folder: 'f-trees', title: 'Binary search trees & traversals', mins: 12, level: 'Intermediate', lab: 'bst',
  tags: 'tree bst inorder preorder postorder level order avl red black',
  summary: 'Ordered trees where every comparison discards a whole subtree — as long as the tree stays balanced.',
  hint: 'Insert values, try “Sorted inserts” to see a tree degenerate, then run each traversal.',
  body: `
<h3>The ordering rule</h3>
<p>In a binary search tree every node's left subtree holds smaller values and its right subtree larger ones. To search, compare with the current node and go left or right — each step discards an entire subtree.</p>
<h3>Height is everything</h3>
<p>Search, insert and delete all cost O(h), where h is the tree's height. A balanced tree has h ≈ log₂ n. But insert already-sorted values and every node becomes a right child: the tree degenerates into a linked list with h = n. Try <b>Sorted inserts</b> in the lab.</p>
<p>Self-balancing trees — AVL and red–black trees — rotate nodes after updates to keep h = O(log n). Java's TreeMap and C++'s std::map are red–black trees.</p>
<h3>Traversals</h3>
<ul>
<li><b>In-order</b> (left, node, right) visits a BST in sorted order.</li>
<li><b>Pre-order</b> (node, left, right) is useful for copying or serialising a tree.</li>
<li><b>Post-order</b> (left, right, node) handles children before parents — freeing a tree, evaluating expressions.</li>
<li><b>Level-order</b> goes row by row using a queue (breadth-first).</li>
</ul>
<h3>Deleting a node</h3>
<p>A leaf is simply removed. A node with one child is replaced by that child. A node with two children takes the value of its <b>in-order successor</b> (the smallest value in its right subtree), which is then deleted from there.</p>`,
  cx: [['Operation', 'Balanced', 'Degenerate'], ['Search', 'O(log n)', 'O(n)'], ['Insert', 'O(log n)', 'O(n)'], ['Delete', 'O(log n)', 'O(n)'], ['Any traversal', 'O(n)', 'O(n)']],
  code: `function insert(node, v) {
  if (!node) return { v, left: null, right: null };
  if (v < node.v) node.left = insert(node.left, v);
  else if (v > node.v) node.right = insert(node.right, v);
  return node; // duplicates are ignored
}

function inorder(node, out = []) {
  if (!node) return out;
  inorder(node.left, out);
  out.push(node.v);
  inorder(node.right, out);
  return out; // sorted!
}`,
  keys: ['Left < node < right, at every node.', 'Cost is O(height); balance keeps height at log n.', 'Sorted inserts create a degenerate, list-like tree.', 'In-order traversal of a BST yields sorted output.'],
  quiz: [
    { q: 'You insert 1, 2, 3 … 1000 in order into a plain BST. Its height is…', o: ['About 10', 'About 500', '1000', 'It depends on the hash'], a: 2, why: 'Each value becomes the right child of the previous one — a linked list.' },
    { q: 'Which traversal of a BST returns values in sorted order?', o: ['Pre-order', 'In-order', 'Post-order', 'Level-order'], a: 1, why: 'Left subtree (smaller), then the node, then the right subtree (larger).' }
  ]
},
{
  id: 'heaps', folder: 'f-trees', title: 'Heaps & priority queues', mins: 10, level: 'Intermediate', lab: 'heap',
  tags: 'heap priority queue sift up down min max top k',
  summary: 'A complete tree packed into an array that always knows its smallest item.',
  hint: 'Insert and extract-min step by step; follow the swaps in both the tree and the array.',
  body: `
<h3>A tree stored in an array</h3>
<p>A binary heap is a <b>complete</b> binary tree — every level full except possibly the last, filled left to right. That shape fits perfectly in an array with no pointers:</p>
<ul>
<li>parent of <code>i</code> is <code>⌊(i − 1) / 2⌋</code></li>
<li>children of <code>i</code> are <code>2i + 1</code> and <code>2i + 2</code></li>
</ul>
<h3>The heap property</h3>
<p>In a <b>min-heap</b> every parent is ≤ its children, so the minimum always sits at index 0. A max-heap flips the rule. The heap is <em>not</em> sorted — siblings have no order between them.</p>
<h3>Operations</h3>
<ul>
<li><b>Insert:</b> append at the end, then <em>sift up</em> — swap with the parent while smaller. O(log n).</li>
<li><b>Extract-min:</b> move the last element to the root, then <em>sift down</em> — swap with the smaller child while larger. O(log n).</li>
<li><b>Build-heap</b> from an unsorted array by sifting down from the middle: O(n), not O(n log n).</li>
</ul>
<h3>Where heaps show up</h3>
<p>Priority queues, Dijkstra's algorithm, job scheduling, merging k sorted lists, finding the top-k items and the running median (with two heaps).</p>`,
  cx: [['Operation', 'Time'], ['Peek min', 'O(1)'], ['Insert', 'O(log n)'], ['Extract min', 'O(log n)'], ['Build heap', 'O(n)'], ['Search arbitrary value', 'O(n)']],
  code: `class MinHeap {
  constructor() { this.a = []; }
  push(v) {
    const a = this.a; a.push(v);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (a[p] <= a[i]) break;
      [a[p], a[i]] = [a[i], a[p]]; i = p;
    }
  }
  pop() {
    const a = this.a, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last; let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = l + 1; let m = i;
        if (l < a.length && a[l] < a[m]) m = l;
        if (r < a.length && a[r] < a[m]) m = r;
        if (m === i) break;
        [a[m], a[i]] = [a[i], a[m]]; i = m;
      }
    }
    return top;
  }
}`,
  keys: ['Complete tree + array indices = no pointers needed.', 'Min-heap: parent ≤ children; the minimum is at index 0.', 'Insert sifts up; extract sifts down; both O(log n).', 'Bottom-up build-heap is O(n).'],
  quiz: [
    { q: 'In a heap stored as an array, the children of index 3 are at…', o: ['4 and 5', '6 and 7', '7 and 8', '1 and 2'], a: 2, why: '2·3 + 1 = 7 and 2·3 + 2 = 8.' },
    { q: 'Building a heap from n unsorted items with bottom-up heapify takes…', o: ['O(n)', 'O(n log n)', 'O(log n)', 'O(n²)'], a: 0, why: 'Most nodes are near the bottom and only sift down a short way; the total works out to O(n).' }
  ]
},

/* ───────────────────────── DSA · Core Algorithms ───────────────────────── */
{
  id: 'sorting', folder: 'f-algorithms', title: 'Sorting algorithms', mins: 14, level: 'Intermediate', lab: 'sort',
  tags: 'bubble selection insertion merge quick heap sort stable',
  summary: 'Six classic sorts side by side: watch the comparisons, swaps and strategies that set them apart.',
  hint: 'Pick an algorithm and press Sort. Try “Nearly sorted” with insertion sort, then with quick sort.',
  body: `
<h3>Why so many sorts?</h3>
<p>Each algorithm trades speed, memory, stability and simplicity differently. Run each one in the lab and watch the comparison and write counters.</p>
<h3>The simple O(n²) family</h3>
<ul>
<li><b>Bubble sort</b> repeatedly swaps adjacent out-of-order pairs. Mostly educational.</li>
<li><b>Selection sort</b> finds the minimum and puts it in place. Few swaps, many comparisons.</li>
<li><b>Insertion sort</b> grows a sorted prefix, sliding each new item into place. Excellent on small or nearly sorted data — O(n) when already sorted.</li>
</ul>
<h3>The O(n log n) workhorses</h3>
<ul>
<li><b>Merge sort</b> splits in half, sorts each half, merges. Always O(n log n), stable, needs O(n) extra space.</li>
<li><b>Quick sort</b> partitions around a pivot. O(n log n) on average and very fast in practice, but O(n²) with consistently bad pivots — the lab uses the last element, so try it on nearly sorted data.</li>
<li><b>Heap sort</b> builds a max-heap and repeatedly moves the max to the end. O(n log n) worst case, in place, not stable.</li>
</ul>
<h3>Stability and the real world</h3>
<p>A <b>stable</b> sort keeps equal elements in their original order — vital when sorting by one key after another. Libraries use hybrids: Timsort (merge + insertion) in Python, introsort (quick + heap + insertion) in C++.</p>
<p>No comparison sort can beat Ω(n log n) in the worst case. Counting sort and radix sort get around it by not comparing — they exploit the structure of integer keys.</p>`,
  cx: [['Algorithm', 'Best', 'Average', 'Worst', 'Space', 'Stable'], ['Bubble', 'n', 'n²', 'n²', '1', 'Yes'], ['Selection', 'n²', 'n²', 'n²', '1', 'No'], ['Insertion', 'n', 'n²', 'n²', '1', 'Yes'], ['Merge', 'n log n', 'n log n', 'n log n', 'n', 'Yes'], ['Quick', 'n log n', 'n log n', 'n²', 'log n', 'No'], ['Heap', 'n log n', 'n log n', 'n log n', '1', 'No']],
  code: `function mergeSort(a) {
  if (a.length <= 1) return a;
  const mid = a.length >> 1;
  const L = mergeSort(a.slice(0, mid));
  const R = mergeSort(a.slice(mid));
  const out = [];
  let i = 0, j = 0;
  while (i < L.length && j < R.length)
    out.push(L[i] <= R[j] ? L[i++] : R[j++]); // <= keeps it stable
  return out.concat(L.slice(i), R.slice(j));
}`,
  keys: ['Insertion sort shines on small or nearly sorted input.', 'Merge sort: guaranteed n log n and stable, but O(n) memory.', 'Quick sort: fastest on average; pick pivots well.', 'Comparison sorts cannot beat n log n in the worst case.'],
  quiz: [
    { q: 'Which sort is the best choice for a nearly sorted array?', o: ['Selection sort', 'Insertion sort', 'Quick sort with a last-element pivot', 'Heap sort'], a: 1, why: 'Each item moves only a little, so insertion sort approaches O(n). A last-element pivot actually hits quick sort’s worst case on sorted input.' },
    { q: 'You need a guaranteed O(n log n), stable sort. Which?', o: ['Quick sort', 'Heap sort', 'Merge sort', 'Selection sort'], a: 2, why: 'Merge sort is always O(n log n) and stable; heap sort is not stable and quick sort has an O(n²) worst case.' }
  ]
},
{
  id: 'binary-search', folder: 'f-algorithms', title: 'Binary search', mins: 8, level: 'Beginner', lab: 'bsearch',
  tags: 'search sorted halving lower bound log',
  summary: 'Halve a sorted search space with every comparison: a million items in about twenty steps.',
  hint: 'Step through the search and watch lo, mid and hi close in on the target.',
  body: `
<h3>Halve the search space</h3>
<p>On a sorted array, look at the middle element. If it is too small, the answer can only be in the right half; if too big, only in the left half. Each comparison throws away half of what remains, so a million items need at most about 20 comparisons.</p>
<h3>Getting the details right</h3>
<ul>
<li>Keep a clear <b>invariant</b>: “if the target exists, it is inside [lo, hi]”.</li>
<li>Compute the middle as <code>lo + ((hi - lo) >> 1)</code> to avoid integer overflow in languages with fixed-width integers.</li>
<li>Decide whether the loop is <code>lo &lt;= hi</code> (closed range) or <code>lo &lt; hi</code> (half-open) and update bounds to match — most bugs live here.</li>
</ul>
<h3>Beyond “find x”</h3>
<p>The same idea finds the <b>first</b> or <b>last</b> occurrence, the insertion point (lower bound), and works on any <b>monotonic</b> condition — “binary search on the answer”: the smallest capacity that ships all packages in D days, an integer square root, or the first bad version in a release history.</p>`,
  cx: [['Approach', 'Time', 'Space'], ['Binary search (iterative)', 'O(log n)', 'O(1)'], ['Linear search', 'O(n)', 'O(1)']],
  code: `function binarySearch(a, target) {
  let lo = 0, hi = a.length - 1;
  while (lo <= hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (a[mid] === target) return mid;
    if (a[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1; // lo is now the insertion point
}`,
  keys: ['Requires sorted input or a monotonic condition.', 'Each step halves the range: O(log n).', 'Be precise about inclusive vs exclusive bounds.', '“Binary search on the answer” solves many optimisation problems.'],
  quiz: [
    { q: 'At most how many comparisons does binary search need on 1,000,000 sorted items?', o: ['About 20', 'About 1,000', 'About 500,000', '1,000,000'], a: 0, why: '2²⁰ ≈ 1,048,576, so about 20 halvings.' },
    { q: 'What must hold for binary search to work?', o: ['Values are unique', 'The data is sorted (or the condition is monotonic)', 'The length is a power of two', 'Values are integers'], a: 1, why: 'Discarding half only works if order tells you which half can contain the answer.' }
  ]
},
{
  id: 'two-pointers', folder: 'f-algorithms', title: 'Two pointers & sliding window', mins: 10, level: 'Intermediate', lab: 'twoptr',
  tags: 'two pointer sliding window subarray substring pattern',
  summary: 'Two indices moving with purpose turn many O(n²) array problems into a single O(n) pass.',
  hint: 'Switch between pair-sum and window mode, then step through and compare the work done.',
  body: `
<h3>Two pointers</h3>
<p>Place one pointer at each end of a <b>sorted</b> array. To find a pair summing to a target: if the sum is too small, move the left pointer right (to bigger values); if too large, move the right pointer left. Each step eliminates one candidate, so the search is O(n) instead of checking all O(n²) pairs.</p>
<h3>Sliding window</h3>
<p>For questions about contiguous subarrays or substrings, keep a window <code>[left, right]</code> and update its summary as it moves instead of recomputing from scratch. A fixed-size window adds the element entering and subtracts the one leaving: O(n) total.</p>
<p>A <b>variable window</b> grows the right edge and shrinks the left edge while a condition is violated — for example the longest substring without repeating characters, or the smallest subarray with sum ≥ S.</p>
<h3>Spotting the pattern</h3>
<ul>
<li>Sorted input plus pair or triplet questions → two pointers.</li>
<li>“Longest / shortest / maximum contiguous …” → sliding window.</li>
<li>Linked list middle or cycle → fast and slow pointers.</li>
</ul>`,
  cx: [['Problem', 'Brute force', 'With the pattern'], ['Pair with target sum (sorted)', 'O(n²)', 'O(n)'], ['Max sum of every k-window', 'O(n·k)', 'O(n)'], ['Longest substring without repeats', 'O(n³)', 'O(n)']],
  code: `function longestUnique(s) {
  const last = new Map(); // char -> last index seen
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    if (last.has(ch) && last.get(ch) >= left) left = last.get(ch) + 1;
    last.set(ch, right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
  keys: ['Two pointers need an ordering that tells you which pointer to move.', 'A sliding window reuses work: add what enters, remove what leaves.', 'Both patterns typically reduce O(n²) to O(n).'],
  quiz: [
    { q: 'Pair-sum with two pointers: the current sum is smaller than the target. You should…', o: ['Move the right pointer left', 'Move the left pointer right', 'Move both inward', 'Start over'], a: 1, why: 'The array is sorted, so moving left rightward picks a larger value and raises the sum.' },
    { q: 'The max sum over every window of size k in an array of n, with a sliding window, costs…', o: ['O(n·k)', 'O(n)', 'O(k)', 'O(n²)'], a: 1, why: 'Each element enters the window once and leaves once.' }
  ]
},
{
  id: 'dynamic-programming', folder: 'f-algorithms', title: 'Dynamic programming', mins: 14, level: 'Advanced', lab: 'dp',
  tags: 'dp memoization tabulation fibonacci lcs subsequence',
  summary: 'Solve each subproblem once and reuse the answer: exponential becomes polynomial.',
  hint: 'Slide n to compare call counts, then fill the LCS table and trace the answer back.',
  body: `
<h3>When to use it</h3>
<p>Dynamic programming applies when a problem has <b>overlapping subproblems</b> (the same smaller question is asked again and again) and <b>optimal substructure</b> (the best answer is built from best answers to smaller questions). Store each answer once; never recompute it.</p>
<h3>Two styles</h3>
<ul>
<li><b>Top-down (memoization):</b> write the natural recursion and cache results. Easy to derive.</li>
<li><b>Bottom-up (tabulation):</b> fill a table from the smallest subproblems upward. No recursion-depth limits, and it is often easy to shrink memory.</li>
</ul>
<h3>The Fibonacci lesson</h3>
<p>Naive recursive <code>fib(n)</code> calls <code>fib(n−1)</code> and <code>fib(n−2)</code>, which repeat each other's work — the call count grows exponentially. With memoization each value is computed once: O(n). Slide <code>n</code> in the lab to feel the difference.</p>
<h3>A recipe</h3>
<ol>
<li>Define the state: what does <code>dp[i][j]</code> mean?</li>
<li>Write the recurrence: how does a state follow from smaller ones?</li>
<li>Set the base cases.</li>
<li>Choose a fill order so dependencies are ready.</li>
<li>Read the answer — and trace back if you need the solution itself, not just its size.</li>
</ol>
<p>The second part of the lab fills the table for the <b>longest common subsequence</b>: if the characters match, take the diagonal + 1; otherwise take the larger of the cell above and the cell to the left.</p>`,
  cx: [['Problem', 'Time', 'Space'], ['Fibonacci, naive recursion', 'O(2ⁿ)', 'O(n) stack'], ['Fibonacci, memoized', 'O(n)', 'O(n)'], ['Longest common subsequence', 'O(m·n)', 'O(m·n)'], ['0/1 knapsack (capacity W)', 'O(n·W)', 'O(W) with rolling array']],
  code: `function lcs(a, b) {
  const dp = Array.from({ length: a.length + 1 },
    () => Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1] + 1
        : Math.max(dp[i - 1][j], dp[i][j - 1]);
  return dp[a.length][b.length];
}`,
  keys: ['Look for overlapping subproblems and optimal substructure.', 'Memoize top-down or tabulate bottom-up.', 'Define the state precisely before writing code.', 'Trace back through the table to recover the actual solution.'],
  quiz: [
    { q: 'Which two properties signal a dynamic programming problem?', o: ['Sorted input and unique keys', 'Overlapping subproblems and optimal substructure', 'Graph cycles and negative weights', 'Recursion and randomness'], a: 1, why: 'Repeated subproblems make caching worthwhile; optimal substructure makes combining them correct.' },
    { q: 'Memoized fib(n) runs in…', o: ['O(2ⁿ)', 'O(n²)', 'O(n)', 'O(log n)'], a: 2, why: 'Each fib(k) for k ≤ n is computed exactly once.' }
  ]
},

/* ───────────────────────── DSA · Graphs ───────────────────────── */
{
  id: 'graph-search', folder: 'f-graphs', title: 'BFS, DFS & A* search', mins: 12, level: 'Intermediate', lab: 'grid',
  tags: 'graph bfs dfs astar a* pathfinding adjacency list',
  summary: 'Three ways to explore a graph, and why only some of them find the shortest path.',
  hint: 'Draw walls by dragging, move the start and goal, then race BFS, DFS and A*.',
  body: `
<h3>Graphs everywhere</h3>
<p>A graph is a set of <b>vertices</b> joined by <b>edges</b>: road maps, social networks, build dependencies, web links. A grid is a graph too — each cell is a vertex connected to its four neighbours.</p>
<h3>Representations</h3>
<ul>
<li><b>Adjacency list:</b> each vertex keeps a list of neighbours. O(V + E) space; best for sparse graphs, which most real ones are.</li>
<li><b>Adjacency matrix:</b> a V × V table. O(1) edge checks but O(V²) space.</li>
</ul>
<h3>BFS, DFS and A*</h3>
<ul>
<li><b>Breadth-first search</b> explores in rings using a queue. On an unweighted graph, the first time it reaches a node is along a shortest path.</li>
<li><b>Depth-first search</b> dives down one branch using a stack (or recursion) before backtracking. Great for connectivity, cycle detection and topological sort — but its paths are not shortest.</li>
<li><b>A*</b> orders the frontier by <em>distance so far + estimated distance to the goal</em> (here, Manhattan distance). With an estimate that never overestimates, it still finds a shortest path while exploring far fewer cells.</li>
</ul>
<p>All three mark nodes as <b>visited</b> so no node is processed twice — without that, cycles make the search loop forever.</p>`,
  cx: [['Algorithm', 'Time', 'Shortest path?'], ['BFS', 'O(V + E)', 'Yes, unweighted'], ['DFS', 'O(V + E)', 'No'], ['A* (binary heap)', 'O(E log V) worst case', 'Yes, with an admissible heuristic']],
  code: `function bfs(graph, start, goal) {
  const queue = [start], prev = new Map([[start, null]]);
  for (let head = 0; head < queue.length; head++) {
    const node = queue[head];
    if (node === goal) break;
    for (const next of graph[node]) {
      if (!prev.has(next)) { prev.set(next, node); queue.push(next); }
    }
  }
  if (!prev.has(goal)) return null;
  const path = [];
  for (let n = goal; n !== null; n = prev.get(n)) path.unshift(n);
  return path;
}`,
  keys: ['Adjacency lists suit sparse graphs.', 'BFS = queue = shortest paths on unweighted graphs.', 'DFS = stack = deep exploration, not shortest paths.', 'A* uses a heuristic to search toward the goal.'],
  quiz: [
    { q: 'Which search guarantees the shortest path on an unweighted graph?', o: ['DFS', 'BFS', 'A random walk', 'Any of them'], a: 1, why: 'BFS visits nodes in order of their distance from the start.' },
    { q: 'For a sparse graph, which representation is usually best?', o: ['Adjacency matrix', 'Adjacency list', 'A sorted array of vertices', 'A list of edges only'], a: 1, why: 'O(V + E) space instead of O(V²), and fast neighbour iteration.' }
  ]
},
{
  id: 'dijkstra', folder: 'f-graphs', title: 'Dijkstra’s shortest paths', mins: 12, level: 'Advanced', lab: 'dijkstra',
  tags: 'shortest path weighted graph priority queue relax bellman ford',
  summary: 'Greedy shortest paths on weighted graphs, one finalised vertex at a time.',
  hint: 'Press Step to finalise one vertex at a time and watch distances drop in the table.',
  body: `
<h3>Weighted shortest paths</h3>
<p>When edges have different costs — distances, latencies, prices — BFS is not enough. Dijkstra's algorithm finds the cheapest path from one source to every vertex, as long as no edge weight is negative.</p>
<h3>The greedy idea</h3>
<ol>
<li>Set every distance to ∞ and the source to 0.</li>
<li>Pick the unvisited vertex with the smallest known distance. Its distance is now final.</li>
<li><b>Relax</b> each edge leaving it: if <code>dist[u] + w &lt; dist[v]</code>, update <code>dist[v]</code> and remember <code>u</code> as v's previous hop.</li>
<li>Repeat until every reachable vertex is finalised.</li>
</ol>
<p>Step through it in the lab: notice how a vertex's tentative distance can drop several times before it is finalised, and how the direct-looking route is not always the cheapest.</p>
<h3>Efficiency and limits</h3>
<p>With a binary-heap priority queue it runs in O((V + E) log V). Negative edges break the greedy assumption; use <b>Bellman–Ford</b> (O(V·E)), which also detects negative cycles. Routing systems build on the same idea with A* and precomputed shortcuts.</p>`,
  cx: [['Algorithm', 'Time', 'Handles negative edges'], ['Dijkstra (binary heap)', 'O((V + E) log V)', 'No'], ['Dijkstra (plain array)', 'O(V²)', 'No'], ['Bellman–Ford', 'O(V·E)', 'Yes'], ['BFS (unweighted)', 'O(V + E)', 'n/a']],
  code: `function dijkstra(graph, src) { // graph[u] = [[v, w], ...]
  const dist = {}, pq = [[0, src]]; // use a real heap in production
  for (const u in graph) dist[u] = Infinity;
  dist[src] = 0;
  while (pq.length) {
    pq.sort((a, b) => a[0] - b[0]);
    const [d, u] = pq.shift();
    if (d > dist[u]) continue; // stale entry
    for (const [v, w] of graph[u]) {
      if (d + w < dist[v]) { dist[v] = d + w; pq.push([dist[v], v]); }
    }
  }
  return dist;
}`,
  keys: ['Always expand the closest unfinalised vertex.', 'Relaxation lowers tentative distances.', 'A priority queue makes it O((V + E) log V).', 'Negative weights need Bellman–Ford.'],
  quiz: [
    { q: 'Dijkstra’s algorithm fails when the graph has…', o: ['Cycles', 'Negative edge weights', 'More than 1,000 vertices', 'Undirected edges'], a: 1, why: 'A finalised vertex might later be reachable more cheaply through a negative edge.' },
    { q: 'What does relaxing an edge (u, v) mean?', o: ['Deleting it', 'Lowering dist[v] if going through u is cheaper', 'Reversing its direction', 'Setting its weight to 0'], a: 1, why: 'If dist[u] + w < dist[v], record the better distance and the new previous hop.' }
  ]
},

/* ───────────────────────── System Design · Fundamentals ───────────────────────── */
{
  id: 'scalability', folder: 'f-fundamentals', title: 'Scaling up vs scaling out', mins: 9, level: 'Beginner', lab: 'scale',
  tags: 'vertical horizontal scalability availability stateless redundancy',
  summary: 'Bigger machines or more machines? How systems grow to meet traffic — and survive failures.',
  hint: 'Push traffic up, then compare one big server with many small ones. Fail a server.',
  body: `
<h3>Vertical scaling (scale up)</h3>
<p>Buy a bigger machine: more CPU, RAM and faster disks. It is simple — no code changes — but there is a hardware ceiling, cost rises steeply at the top end, and one machine is still a <b>single point of failure</b>.</p>
<h3>Horizontal scaling (scale out)</h3>
<p>Add more machines behind a load balancer. Capacity grows roughly linearly, commodity hardware is cheap, and losing one server only removes a slice of capacity. The price is complexity: the application must be designed to run as many identical copies.</p>
<h3>Making scale-out possible</h3>
<ul>
<li><b>Stateless services:</b> keep session data out of the web server (in a cache or database) so any server can handle any request.</li>
<li><b>Redundancy:</b> run at least N + 1 servers so one can fail — or be redeployed — without an outage.</li>
<li><b>Scale the data tier separately:</b> read replicas, caching and sharding (later files).</li>
<li><b>Autoscaling:</b> add and remove instances based on CPU, queue depth or request rate.</li>
</ul>
<h3>Key metrics</h3>
<p><b>Throughput</b> (requests per second), <b>latency</b> (watch the p95 and p99, not just the average) and <b>availability</b> (99.9% ≈ 8.8 hours of downtime a year; 99.99% ≈ 53 minutes).</p>`,
  cx: [['', 'Vertical', 'Horizontal'], ['Effort', 'Low — same code', 'Higher — stateless design, load balancer'], ['Ceiling', 'The largest machine available', 'Practically unbounded'], ['Failure', 'Single point of failure', 'Tolerates losing nodes'], ['Cost curve', 'Steep at the high end', 'Roughly linear']],
  keys: ['Scale up is simple but capped and fragile.', 'Scale out needs stateless services and a load balancer.', 'Plan for N + 1 so a failure is not an outage.', 'Track throughput, tail latency and availability.'],
  quiz: [
    { q: 'What is the main reliability problem with only scaling vertically?', o: ['It needs a load balancer', 'The single big machine is a single point of failure', 'It requires sharding', 'It cannot use SSDs'], a: 1, why: 'If that one server fails, everything is down.' },
    { q: 'Why do horizontally scaled web servers aim to be stateless?', o: ['To use less CPU', 'So any server can handle any request and servers can come and go freely', 'Because databases require it', 'To avoid HTTPS'], a: 1, why: 'Session state pinned to one machine blocks free load distribution and is lost when that machine dies.' }
  ]
},
{
  id: 'latency-numbers', folder: 'f-fundamentals', title: 'Latency numbers to know', mins: 7, level: 'Beginner', lab: 'latency',
  tags: 'latency numbers memory disk network cache order of magnitude',
  summary: 'From a CPU cache hit to a transatlantic round trip: the orders of magnitude behind every design choice.',
  hint: 'Tap two rows to compare them, and switch on human scale.',
  body: `
<h3>Why memorise these?</h3>
<p>Design decisions come down to where data lives. These approximate figures — popularised by Jeff Dean and Peter Norvig — show the gaps between a CPU cache hit and a cross-continent round trip. Exact values vary by hardware and have shifted over the years; the <em>ratios</em> are what matter.</p>
<h3>Lessons hiding in the numbers</h3>
<ul>
<li><b>Memory is about 100,000× faster than a disk seek.</b> That gap is the entire case for caching.</li>
<li><b>Sequential beats random.</b> Reading 1 MB sequentially is cheap; seeking around is not. Logs, LSM trees and Kafka all exploit this.</li>
<li><b>The network is far.</b> A round trip inside a datacenter is about half a millisecond; across an ocean about 150 ms. Avoid chatty calls and put data near users (CDNs, regional replicas).</li>
<li><b>Compression is cheap</b> compared with sending bytes over a network.</li>
</ul>
<p>Switch on <b>human scale</b> in the lab: if an L1 cache hit took half a second, a transatlantic round trip would take almost five years.</p>`,
  keys: ['Cache and memory are nanoseconds; disks are milliseconds.', 'Sequential I/O is far cheaper than random I/O.', 'Cross-region network calls cost ~100 ms — design around them.', 'Know the ratios; they drive caching and data placement.'],
  quiz: [
    { q: 'Roughly how much slower is a spinning-disk seek (10 ms) than a main-memory reference (100 ns)?', o: ['10×', '1,000×', '100,000×', '10,000,000×'], a: 2, why: '10 ms ÷ 100 ns = 100,000.' },
    { q: 'Which of these is cheapest?', o: ['A round trip within a datacenter', 'Reading 1 MB sequentially from memory', 'A disk seek', 'A packet from California to Europe and back'], a: 1, why: 'About 250 µs, versus 500 µs, 10 ms and 150 ms.' }
  ]
},
{
  id: 'cap-theorem', folder: 'f-fundamentals', title: 'CAP theorem & consistency', mins: 10, level: 'Intermediate', lab: 'cap',
  tags: 'cap consistency availability partition pacelc eventual',
  summary: 'When the network splits, a replicated system must choose: refuse requests or serve possibly stale data.',
  hint: 'Cut the network, then write and read in CP mode and in AP mode.',
  body: `
<h3>The trade-off</h3>
<p>A distributed data store replicates data across machines connected by a network. The CAP theorem says that when the network <b>partitions</b> — some nodes cannot talk to others — the system must choose between:</p>
<ul>
<li><b>Consistency (C):</b> every read sees the most recent write, or gets an error.</li>
<li><b>Availability (A):</b> every request to a working node gets a non-error response, possibly with stale data.</li>
</ul>
<p>Partition tolerance is not optional in a real network, so the practical choice is <b>CP or AP during a partition</b>. “CA” only describes a single-node system, or one that assumes the network never fails.</p>
<h3>Examples</h3>
<ul>
<li><b>CP:</b> ZooKeeper, etcd and HBase refuse requests rather than return wrong data — what you want for locks, leader election and ledgers.</li>
<li><b>AP:</b> Cassandra, DynamoDB with eventually consistent reads, and DNS always answer and reconcile later — fine for shopping carts, feeds and counters.</li>
</ul>
<h3>PACELC: the rest of the time</h3>
<p>Partitions are rare. PACELC extends CAP: if there is a <b>P</b>artition choose <b>A</b> or <b>C</b>; <b>E</b>lse choose between <b>L</b>atency and <b>C</b>onsistency. Waiting for replicas to confirm every write keeps data consistent but makes every request slower. Many databases let you tune this per query — with quorums, reads are guaranteed fresh when R + W > N.</p>`,
  cx: [['Choice', 'During a partition', 'Good for'], ['CP', 'Rejects or times out some requests', 'Locks, config, money'], ['AP', 'Answers, may be stale; merges later', 'Carts, feeds, likes, DNS']],
  keys: ['Partitions will happen; choose C or A for that moment.', 'CP returns errors instead of stale data.', 'AP returns data that may be stale, then reconciles.', 'PACELC: even without partitions you trade latency for consistency.'],
  quiz: [
    { q: 'During a network partition, an AP system will…', o: ['Reject writes to stay consistent', 'Keep answering, possibly with stale data', 'Shut down all nodes', 'Become CA'], a: 1, why: 'Availability is chosen over consistency; replicas reconcile after the partition heals.' },
    { q: 'Why is “CA” not a practical choice for a distributed database?', o: ['It is too expensive', 'Partitions will happen, so you must decide how to behave when they do', 'CA systems cannot store strings', 'It violates ACID'], a: 1, why: 'You cannot opt out of partitions; you can only choose C or A when one occurs.' }
  ]
},

/* ───────────────────────── System Design · Building Blocks ───────────────────────── */
{
  id: 'load-balancing', folder: 'f-blocks', title: 'Load balancing', mins: 9, level: 'Beginner', lab: 'lb',
  tags: 'load balancer round robin least connections ip hash health check l4 l7',
  summary: 'Spread traffic across servers, route around failures, and choose the right algorithm for uneven work.',
  hint: 'Server 4 is three times slower. Compare round robin with least connections, then take a server down.',
  body: `
<h3>What a load balancer does</h3>
<p>It sits in front of a pool of servers and spreads incoming requests across them. It also runs <b>health checks</b> and stops sending traffic to servers that fail them, which turns individual server failures into non-events.</p>
<h3>Layer 4 vs layer 7</h3>
<ul>
<li><b>L4 (transport)</b> routes by IP address and port. Very fast and content-agnostic.</li>
<li><b>L7 (application)</b> understands HTTP: route <code>/api</code> and <code>/images</code> to different pools, terminate TLS, add headers, rate-limit.</li>
</ul>
<h3>Algorithms</h3>
<ul>
<li><b>Round robin:</b> take turns. Simple, but ignores that servers and requests differ.</li>
<li><b>Least connections:</b> send to the server with the fewest active requests. Adapts to slow servers and long requests.</li>
<li><b>Random</b>, or “power of two choices”: pick two at random and use the less busy one.</li>
<li><b>IP / consistent hash:</b> the same client always lands on the same server — useful for local caches or sticky sessions, but uneven if a few clients are very busy.</li>
</ul>
<h3>Don't make the balancer a single point of failure</h3>
<p>Run load balancers in pairs (active–passive with a floating IP) or spread traffic across several with DNS or anycast.</p>`,
  cx: [['Algorithm', 'Strength', 'Weakness'], ['Round robin', 'Simple, even request counts', 'Blind to slow servers'], ['Least connections', 'Adapts to real load', 'Needs connection tracking'], ['Random / two choices', 'No shared state', 'Short-term unevenness'], ['IP hash', 'Sticky clients', 'Hot clients overload one server']],
  keys: ['Load balancers spread load and hide failures.', 'L7 can route on URLs and headers; L4 is faster.', 'Least connections adapts to uneven servers.', 'Run balancers redundantly too.'],
  quiz: [
    { q: 'Some requests take much longer than others. Which algorithm adapts best?', o: ['Round robin', 'Least connections', 'IP hash', 'Alphabetical'], a: 1, why: 'It tracks how many requests each server is still working on.' },
    { q: 'What are health checks for?', o: ['Encrypting traffic', 'Stopping traffic to servers that are failing', 'Compressing responses', 'Assigning IP addresses'], a: 1, why: 'Unhealthy servers are taken out of rotation automatically.' }
  ]
},
{
  id: 'caching', folder: 'f-blocks', title: 'Caching & eviction', mins: 11, level: 'Intermediate', lab: 'cache',
  tags: 'cache lru lfu fifo ttl cdn redis write through write back',
  summary: 'Keep hot data close and fast — then decide what to forget when space runs out.',
  hint: 'Access keys to see LRU in action, then compare LRU and FIFO hit rates on a skewed workload.',
  body: `
<h3>Why cache</h3>
<p>Keep a copy of frequently read data somewhere faster — memory instead of disk, nearby instead of far away. Caches appear at every layer: CPU caches, the browser, CDNs at the network edge, and Redis or Memcached in front of a database.</p>
<h3>Read and write strategies</h3>
<ul>
<li><b>Cache-aside (lazy loading):</b> the app checks the cache; on a miss it reads the database and fills the cache. The most common pattern.</li>
<li><b>Write-through:</b> write to the cache and the database together. Fresh cache, slower writes.</li>
<li><b>Write-back (write-behind):</b> write to the cache and flush to the database later. Fast writes, but data can be lost in a crash.</li>
<li><b>Write-around:</b> write straight to the database; the cache fills on later reads.</li>
</ul>
<h3>Eviction</h3>
<p>A cache is small, so something must go when it is full. <b>LRU</b> (least recently used) evicts what hasn't been touched for longest — a great default because recently used data tends to be used again. <b>LFU</b> evicts the least frequently used; <b>FIFO</b> evicts the oldest insert regardless of use.</p>
<h3>The hard parts</h3>
<ul>
<li><b>Invalidation:</b> when data changes, stale copies must be updated or expire (TTL).</li>
<li><b>Thundering herd:</b> a hot key expires and thousands of requests hit the database at once. Use request coalescing or staggered TTLs.</li>
<li><b>Hit ratio</b> is the number to watch: a 90% hit rate means the database sees one tenth of the reads.</li>
</ul>`,
  cx: [['Strategy', 'Write speed', 'Freshness', 'Risk'], ['Cache-aside', 'Fast (DB only)', 'Stale until TTL or invalidation', 'Misses after writes'], ['Write-through', 'Slower', 'Always fresh', 'Caches unread data'], ['Write-back', 'Fastest', 'Fresh in cache', 'Data loss on crash']],
  code: `class LRUCache {
  constructor(capacity) { this.cap = capacity; this.map = new Map(); }
  get(key) {
    if (!this.map.has(key)) return undefined;
    const v = this.map.get(key);
    this.map.delete(key); this.map.set(key, v); // move to most recent
    return v;
  }
  put(key, value) {
    this.map.delete(key);
    this.map.set(key, value);
    if (this.map.size > this.cap)                 // evict least recent
      this.map.delete(this.map.keys().next().value);
  }
}`,
  keys: ['Cache-aside is the default read pattern.', 'LRU is a strong default eviction policy.', 'Invalidation and TTLs are where caching gets hard.', 'Measure the hit ratio.'],
  quiz: [
    { q: 'In cache-aside, what happens on a cache miss?', o: ['An error is returned', 'The app reads the database and stores the result in the cache', 'The cache blocks all writes', 'The request is dropped'], a: 1, why: 'The application loads data into the cache lazily, on demand.' },
    { q: 'Which write strategy risks losing data if the cache crashes?', o: ['Write-through', 'Write-around', 'Write-back', 'Cache-aside'], a: 2, why: 'Writes live only in the cache until they are flushed to the database.' }
  ]
},
{
  id: 'consistent-hashing', folder: 'f-data', title: 'Sharding & consistent hashing', mins: 11, level: 'Advanced', lab: 'ring',
  tags: 'consistent hashing ring virtual nodes sharding partition',
  summary: 'Spread keys across servers so that adding or removing one moves only a small slice of data.',
  hint: 'Add and remove servers and compare how many keys move; raise virtual nodes to even the load.',
  body: `
<h3>The problem with hash mod N</h3>
<p>To spread keys across N cache or database servers, the obvious approach is <code>server = hash(key) % N</code>. It distributes evenly — until N changes. Add one server and almost every key maps somewhere new: roughly N/(N+1) of all keys move, causing a storm of cache misses or a massive data migration.</p>
<h3>Put everything on a ring</h3>
<p>Consistent hashing maps both servers and keys onto the same circular hash space. Each key belongs to the first server found moving clockwise from it. When a server joins, it takes over only the keys between itself and its predecessor; when one leaves, only its keys move to the next server. On average just <b>1/N</b> of the keys move.</p>
<h3>Virtual nodes</h3>
<p>With few servers, random positions on the ring can be very uneven — one server may own a huge arc. Giving each physical server many <b>virtual nodes</b> (points on the ring) smooths the load, and spreads a departing server's keys across many neighbours instead of one.</p>
<h3>Where it is used</h3>
<p>Amazon's Dynamo, Cassandra, Riak, many distributed caches and CDN request routing. The same idea underlies <b>sharding</b> in general: choose a shard key that spreads load evenly and keeps related data together.</p>`,
  cx: [['Scheme', 'Keys moved when N → N+1', 'Balance'], ['hash % N', '≈ N/(N+1) — nearly all', 'Even'], ['Consistent hashing', '≈ 1/(N+1)', 'Uneven with few nodes'], ['Consistent + virtual nodes', '≈ 1/(N+1)', 'Close to even']],
  code: `// ring: array of [position, server], sorted by position
function owner(ring, key) {
  const h = hash(key);
  let lo = 0, hi = ring.length;
  while (lo < hi) {                  // first position >= h
    const mid = (lo + hi) >> 1;
    if (ring[mid][0] < h) lo = mid + 1; else hi = mid;
  }
  return ring[lo % ring.length][1];  // wrap around past the end
}`,
  keys: ['hash % N reshuffles almost everything when N changes.', 'On a ring, only neighbouring keys move.', 'Virtual nodes even out the load.', 'Lookup is a binary search over ring positions.'],
  quiz: [
    { q: 'With hash % N, adding a fifth server to four moves roughly what fraction of keys?', o: ['1/5', '1/2', '4/5', 'None'], a: 2, why: 'A key stays put only if hash % 4 equals hash % 5, which happens for about 1 key in 5.' },
    { q: 'What do virtual nodes improve?', o: ['Encryption', 'How evenly load spreads across servers', 'Hash speed', 'Disk usage'], a: 1, why: 'Many points per server average out the random arc sizes.' }
  ]
},
{
  id: 'db-indexing', folder: 'f-data', title: 'Databases & indexing', mins: 11, level: 'Intermediate', lab: 'dbindex',
  tags: 'database sql nosql index btree b-tree replication sharding acid',
  summary: 'SQL or NoSQL, and how a B-tree index turns a billion-row scan into a few page reads.',
  hint: 'Grow the table to a billion rows and compare a full scan with an index lookup.',
  body: `
<h3>SQL or NoSQL?</h3>
<p>Relational databases (PostgreSQL, MySQL) store rows in tables with a schema and support joins and multi-row <b>ACID</b> transactions. NoSQL stores trade some of that for scale or flexibility: key–value (Redis, DynamoDB), document (MongoDB), wide-column (Cassandra) and graph (Neo4j). Start relational unless you have a clear reason not to — key-based access at huge scale, a highly variable schema, or graph-shaped queries.</p>
<h3>Indexes</h3>
<p>Without an index, finding rows by a column means a <b>full table scan</b>: read every row. A <b>B-tree index</b> keeps the column's values sorted in a wide, shallow tree. Each node holds hundreds of keys, so even a billion rows sit only a few levels deep — a lookup touches a handful of pages.</p>
<ul>
<li>Indexes speed up reads (<code>WHERE</code>, <code>JOIN</code>, <code>ORDER BY</code>) but slow down writes: every insert or update must also update each index.</li>
<li>A <b>composite index</b> on (a, b) helps queries filtering on a, or on a and b — but not on b alone (the leftmost-prefix rule).</li>
<li>Hash indexes are O(1) for equality but useless for ranges.</li>
</ul>
<h3>Scaling the database</h3>
<ul>
<li><b>Replication:</b> a primary takes writes and streams them to read replicas. Scales reads; replicas may lag slightly.</li>
<li><b>Sharding:</b> split data across databases by a shard key (user id, region). Scales writes and storage, but cross-shard queries and transactions get hard.</li>
</ul>`,
  cx: [['Lookup', 'Rows or pages read'], ['Full table scan', 'n rows'], ['B-tree index (fan-out f)', '⌈log_f n⌉ pages — usually 3–4'], ['Hash index, equality only', 'O(1)']],
  keys: ['Default to relational; choose NoSQL for a specific need.', 'B-trees are wide and shallow: few page reads per lookup.', 'Every index speeds reads and taxes writes.', 'Replicate to scale reads; shard to scale writes.'],
  quiz: [
    { q: 'An index exists on (last_name, first_name). Which query can use it efficiently?', o: ['WHERE first_name = “Ana”', 'WHERE last_name = “Lee”', 'WHERE age > 30', 'None of them'], a: 1, why: 'Composite indexes follow the leftmost-prefix rule.' },
    { q: 'What is the main cost of adding many indexes?', o: ['Slower reads', 'Slower writes and more storage', 'Loss of ACID', 'Queries return fewer rows'], a: 1, why: 'Every write must also update each index.' }
  ]
},
{
  id: 'message-queues', folder: 'f-blocks', title: 'Message queues', mins: 10, level: 'Intermediate', lab: 'mq',
  tags: 'queue kafka rabbitmq sqs async producer consumer backpressure idempotent',
  summary: 'Decouple producers from consumers, absorb spikes, and do slow work asynchronously.',
  hint: 'Raise the producer rate above consumer capacity, trigger a spike, crash a consumer.',
  body: `
<h3>Decoupling with a queue</h3>
<p>A message queue sits between <b>producers</b> that create work and <b>consumers</b> that do it. The producer drops a message and moves on; consumers process at their own pace. This decouples services, absorbs traffic spikes and lets slow work — emails, video encoding, payment settlement — happen asynchronously.</p>
<h3>The arithmetic of backlog</h3>
<p>If messages arrive faster than consumers process them, the queue grows without limit. Capacity planning is division: consumers needed = arrival rate ÷ per-consumer rate, plus headroom. Trigger a spike in the lab: the queue absorbs it, then drains once the spike ends — if there is spare capacity.</p>
<h3>Delivery guarantees</h3>
<ul>
<li><b>At-most-once:</b> may lose messages, never duplicates.</li>
<li><b>At-least-once:</b> retries until acknowledged, so duplicates happen. Make consumers <b>idempotent</b> — processing twice has the same effect as once.</li>
<li><b>Exactly-once</b> end to end is hard; usually it is at-least-once plus idempotency.</li>
</ul>
<h3>Patterns and tools</h3>
<ul>
<li><b>Work queue:</b> each message goes to one consumer (RabbitMQ, SQS).</li>
<li><b>Pub/sub and logs:</b> each subscriber gets every message; Kafka keeps an ordered, replayable log split into partitions.</li>
<li><b>Dead-letter queue:</b> messages that keep failing are parked for inspection instead of blocking everything.</li>
<li><b>Backpressure:</b> when the queue is too deep, slow producers down or shed load.</li>
</ul>`,
  cx: [['Guarantee', 'Loss', 'Duplicates'], ['At-most-once', 'Possible', 'Never'], ['At-least-once', 'Never', 'Possible'], ['Effectively once', 'Never', 'Handled by idempotency']],
  keys: ['Queues decouple services and absorb bursts.', 'Arrival rate > processing rate means unbounded backlog.', 'Assume at-least-once; make consumers idempotent.', 'Use dead-letter queues and backpressure.'],
  quiz: [
    { q: 'Producers send 40 msg/s; each consumer handles 5 msg/s. How many consumers keep up (with no headroom)?', o: ['5', '8', '40', '200'], a: 1, why: '40 ÷ 5 = 8.' },
    { q: 'With at-least-once delivery, consumers should be…', o: ['Stateless', 'Idempotent', 'Single-threaded', 'Written in Java'], a: 1, why: 'A retried message may arrive twice; handling it twice must be harmless.' }
  ]
},
{
  id: 'rate-limiting', folder: 'f-blocks', title: 'Rate limiting', mins: 8, level: 'Intermediate', lab: 'rate',
  tags: 'rate limit token bucket leaky bucket sliding window 429',
  summary: 'Cap how fast clients can call you — allowing short bursts without letting anyone flood the system.',
  hint: 'Fire a burst, watch the bucket empty and refill, then turn on steady traffic.',
  body: `
<h3>Why limit</h3>
<p>Rate limiting caps how many requests a client can make in a period. It protects services from abuse and accidental overload, enforces fair use and pricing tiers, and keeps costs predictable. Rejected requests typically get HTTP <code>429 Too Many Requests</code> with a <code>Retry-After</code> header.</p>
<h3>Algorithms</h3>
<ul>
<li><b>Token bucket:</b> a bucket holds up to <i>capacity</i> tokens and refills at a steady rate. Each request spends one token; no token, no entry. Allows short bursts up to the capacity while enforcing the long-run rate. (The lab.)</li>
<li><b>Leaky bucket:</b> requests queue and leave at a fixed rate — completely smooths traffic.</li>
<li><b>Fixed window counter:</b> count per minute. Simple, but allows up to 2× bursts across a window boundary.</li>
<li><b>Sliding window log / counter:</b> weighs the previous window to remove the boundary problem.</li>
</ul>
<h3>In a distributed system</h3>
<p>With many API servers, counters must be shared — usually in Redis with atomic increments or a Lua script — or enforced at an API gateway. Decide what to key on: user, API key, IP address or endpoint.</p>`,
  cx: [['Algorithm', 'Bursts', 'Memory', 'Accuracy'], ['Token bucket', 'Up to capacity', 'O(1)', 'Good'], ['Leaky bucket', 'Smoothed out', 'O(queue)', 'Good'], ['Fixed window', 'Up to 2× at edges', 'O(1)', 'Rough'], ['Sliding window log', 'None extra', 'O(requests)', 'Exact']],
  code: `class TokenBucket {
  constructor(capacity, refillPerSec) {
    this.capacity = capacity; this.rate = refillPerSec;
    this.tokens = capacity; this.last = Date.now();
  }
  allow() {
    const now = Date.now();
    this.tokens = Math.min(this.capacity,
      this.tokens + ((now - this.last) / 1000) * this.rate);
    this.last = now;
    if (this.tokens >= 1) { this.tokens -= 1; return true; }
    return false; // respond 429
  }
}`,
  keys: ['Token bucket: bursts up to capacity, steady long-run rate.', 'Fixed windows leak bursts at boundaries.', 'Share counters (e.g. Redis) across servers.', 'Return 429 with Retry-After.'],
  quiz: [
    { q: 'A token bucket has capacity 10 and refills 2 tokens/s. After a long idle period, how many requests pass instantly?', o: ['2', '10', '12', 'Unlimited'], a: 1, why: 'The bucket never holds more than its capacity: 10 tokens.' },
    { q: 'What is the weakness of a fixed-window counter?', o: ['It needs a database', 'Bursts at a window boundary can double the allowed rate', 'It cannot return 429', 'It is O(n²)'], a: 1, why: 'A client can use the whole quota at the end of one window and again at the start of the next.' }
  ]
},

/* ───────────────────────── System Design · Case Studies ───────────────────────── */
{
  id: 'url-shortener', folder: 'f-cases', title: 'Design a URL shortener', mins: 15, level: 'Advanced', lab: 'url',
  tags: 'tinyurl bitly case study estimation base62 design interview',
  summary: 'Requirements, estimates, API, code generation and scaling for a TinyURL-style service.',
  hint: 'Change the traffic assumptions and watch every estimate update; shorten a few links.',
  body: `
<h3>1. Clarify requirements</h3>
<ul>
<li><b>Functional:</b> create a short link for a long URL; redirect short → long; optional custom alias and expiry.</li>
<li><b>Non-functional:</b> very high availability, low-latency redirects, codes that are hard to enumerate (optional), read-heavy traffic.</li>
</ul>
<h3>2. Estimate</h3>
<p>Use the calculator in the lab. With 100 million new links a day and a 100:1 read-to-write ratio you get about 1,160 writes per second and 116,000 redirects per second — clearly a read-heavy system that needs a cache.</p>
<h3>3. API</h3>
<p><code>POST /api/links {url, alias?, expiresAt?} → {code}</code><br><code>GET /{code} → 301 or 302 redirect</code></p>
<p>A <b>301</b> (permanent) lets browsers cache the redirect and reduces load; a <b>302</b> (temporary) sends every click through you, which you need for click analytics.</p>
<h3>4. Generating codes</h3>
<ul>
<li><b>Counter + base62:</b> a distributed ID generator (or ranges of IDs handed to each server) encoded with [0-9a-zA-Z]. Seven characters give 62⁷ ≈ 3.5 trillion codes, with no collisions.</li>
<li><b>Hash + truncate:</b> e.g. the first 7 characters of a hash of the URL; collisions must be detected and resolved.</li>
</ul>
<h3>5. Storage and scale</h3>
<p>A key–value store (code → long URL, creation time, expiry) fits perfectly and shards easily by code. Put Redis in front for hot links — a small fraction of links get most clicks. Stateless app servers scale horizontally behind load balancers, and click events go to a queue so redirects stay fast.</p>`,
  code: `const ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

function toBase62(n) {
  if (n === 0) return '0';
  let s = '';
  while (n > 0) { s = ALPHABET[n % 62] + s; n = Math.floor(n / 62); }
  return s;
}
// toBase62(125000000000) gives a 7-character code`,
  keys: ['Start with requirements and back-of-envelope numbers.', 'Read-heavy → cache hot codes.', 'Counter + base62 avoids collisions; 7 characters ≈ 3.5 trillion codes.', '302 for analytics, 301 for less load.', 'Shard the key–value store by code.'],
  quiz: [
    { q: 'You need click analytics on every redirect. Which status code?', o: ['301', '302', '404', '500'], a: 1, why: 'Browsers cache 301s and stop asking you; a 302 keeps every click flowing through your service.' },
    { q: 'How many codes do 7 base62 characters give?', o: ['About 8 million', 'About 3.5 billion', 'About 3.5 trillion', 'About 62 thousand'], a: 2, why: '62⁷ ≈ 3.52 × 10¹².' }
  ]
}
  ]
};
