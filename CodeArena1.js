/* =========================================================
   CodeArena — Original Problem Bank (18 Challenges)
   7 Easy • 8 Medium • 3 Hard
   All stories, examples, hints, dry-run traces, and tests
   are written from scratch specifically for CodeArena.
   ========================================================= */

const CODEARENA_PROBLEMS = [
  {
    id: 1,
    title: "Budget Pair Match",
    difficulty: "Easy",
    topic: "Hash Maps",
    fnName: "budgetPairMatch",
    signature: "budgetPairMatch(prices, budget)",
    target: "O(n) time",
    description: [
      "A store gives you a list of item prices and a gift card balance called <code>budget</code>.",
      "Return the <strong>two different indices</strong> <code>[i, j]</code> (with <code>i &lt; j</code>) whose prices add up to exactly <code>budget</code>. If no such pair exists, return an empty array <code>[]</code>."
    ],
    examples: [
      {
        input: "prices = [14, 6, 10, 20], budget = 16",
        output: "[1, 2]",
        note: "prices[1] + prices[2] = 6 + 10 = 16."
      },
      {
        input: "prices = [1, 2, 3], budget = 99",
        output: "[]",
        note: "No two prices sum to 99."
      }
    ],
    constraints: [
      "0 <= prices.length <= 10,000",
      "Prices can be positive, zero, or negative integers.",
      "Do not reuse the same item index twice."
    ],
    traceCaption: "Sample dry run for prices = [14, 6, 10, 20], budget = 16:",
    traceSteps: [
      { step: 1, state: "i=0, price=14, need=2, seen={}", decision: "2 not seen yet. Save seen[14] = 0." },
      { step: 2, state: "i=1, price=6, need=10, seen={14:0}", decision: "10 not seen yet. Save seen[6] = 1." },
      { step: 3, state: "i=2, price=10, need=6, seen={14:0, 6:1}", decision: "Match! 6 is at index 1. Return [1, 2]." }
    ],
    hints: [
      "As you scan each price, ask: what partner number do I need to reach budget?",
      "Store previously seen prices and their indices in a plain object or Map for instant lookup."
    ],
    complexity: { time: "O(n)", space: "O(n)" },
    starterCode: `function budgetPairMatch(prices, budget) {
  // Return [i, j] with i < j where prices[i] + prices[j] === budget
  // Return [] if no valid pair exists

}`,
    sampleTests: [
      { args: [[14, 6, 10, 20], 16], expected: [1, 2] },
      { args: [[1, 2, 3], 99], expected: [] }
    ],
    hiddenTests: [
      { args: [[5, 11, 4, 8], 12], expected: [2, 3] },
      { args: [[7, 7], 14], expected: [0, 1] },
      { args: [[12, 22, 5, 75, 65, 80], 85], expected: [2, 5] }
    ]
  },
  {
    id: 2,
    title: "Mirror Word Check",
    difficulty: "Easy",
    topic: "Strings",
    fnName: "isMirrorPhrase",
    signature: "isMirrorPhrase(text)",
    target: "O(n) time",
    description: [
      "A badge scanner accepts a slogan <code>text</code> and strips away punctuation, spaces, and letter casing.",
      "Return <code>true</code> if the remaining letters and digits read the exact same forward and backward; otherwise return <code>false</code>."
    ],
    examples: [
      {
        input: 'text = "Red rum, sir, is murder"',
        output: "true",
        note: 'Cleaned text is "redrumsirismurder", which mirrors itself.'
      },
      {
        input: 'text = "Code Arena 2026"',
        output: "false",
        note: 'Cleaned text is "codearena2026", which does not mirror.'
      }
    ],
    constraints: [
      "0 <= text.length <= 50,000",
      "Consider only ASCII letters (a-z, A-Z) and digits (0-9)."
    ],
    traceCaption: 'Sample dry run on cleaned text "madam":',
    traceSteps: [
      { step: 1, state: "left=0 ('m'), right=4 ('m')", decision: "Characters match. Move inward." },
      { step: 2, state: "left=1 ('a'), right=3 ('a')", decision: "Characters match. Move inward." },
      { step: 3, state: "left=2, right=2", decision: "Pointers met with zero mismatches. Return true." }
    ],
    hints: [
      "Clean the string first with toLowerCase() and replace(/[^a-z0-9]/g, '').",
      "Compare characters from both ends using left and right pointers."
    ],
    complexity: { time: "O(n)", space: "O(n)" },
    starterCode: `function isMirrorPhrase(text) {
  // Ignore spaces, punctuation, and case
  // Return true if text reads the same forward and backward

}`,
    sampleTests: [
      { args: ["Red rum, sir, is murder"], expected: true },
      { args: ["Code Arena 2026"], expected: false }
    ],
    hiddenTests: [
      { args: [" "], expected: true },
      { args: ["Step on no pets!"], expected: true },
      { args: ["12321"], expected: true },
      { args: ["code"], expected: false }
    ]
  },
  {
    id: 3,
    title: "Peak Step Climb",
    difficulty: "Easy",
    topic: "Dynamic Programming",
    fnName: "countStepWays",
    signature: "countStepWays(n)",
    target: "O(n) time",
    description: [
      "You are climbing a staircase with <code>n</code> steps. On each move, you may climb either <strong>1 step</strong> or <strong>2 steps</strong>.",
      "Return the total number of distinct sequences of moves that land you on step <code>n</code>."
    ],
    examples: [
      {
        input: "n = 3",
        output: "3",
        note: "Possible sequences: 1+1+1, 1+2, 2+1."
      },
      {
        input: "n = 4",
        output: "5",
        note: "1+1+1+1, 1+1+2, 1+2+1, 2+1+1, 2+2."
      }
    ],
    constraints: [
      "1 <= n <= 45",
      "Answer fits safely inside a standard JavaScript integer."
    ],
    traceCaption: "Sample dry run for n = 5:",
    traceSteps: [
      { step: 1, state: "ways(1)=1, ways(2)=2", decision: "Base cases initialized." },
      { step: 2, state: "i=3: next=1+2=3", decision: "Shift window: prev=2, curr=3." },
      { step: 3, state: "i=4: next=2+3=5", decision: "Shift window: prev=3, curr=5." },
      { step: 4, state: "i=5: next=3+5=8", decision: "Loop ends. Return 8." }
    ],
    hints: [
      "To arrive on step i, your last jump came from either step i-1 or step i-2.",
      "You only need two rolling variables instead of recursion so it stays fast."
    ],
    complexity: { time: "O(n)", space: "O(1)" },
    starterCode: `function countStepWays(n) {
  // Each move takes 1 or 2 steps
  // Return total distinct ways to reach step n

}`,
    sampleTests: [
      { args: [3], expected: 3 },
      { args: [4], expected: 5 }
    ],
    hiddenTests: [
      { args: [1], expected: 1 },
      { args: [2], expected: 2 },
      { args: [5], expected: 8 },
      { args: [6], expected: 13 },
      { args: [10], expected: 89 }
    ]
  },
  {
    id: 4,
    title: "Balanced Brackets Gate",
    difficulty: "Easy",
    topic: "Stacks",
    fnName: "checkBrackets",
    signature: "checkBrackets(expr)",
    target: "O(n) time",
    description: [
      "A config loader receives a string <code>expr</code> containing only bracket characters: <code>(</code>, <code>)</code>, <code>{</code>, <code>}</code>, <code>[</code>, and <code>]</code>.",
      "Return <code>true</code> if every opening bracket is closed by the same type in proper nested order; otherwise return <code>false</code>."
    ],
    examples: [
      {
        input: 'expr = "{[()]}"',
        output: "true",
        note: "Every bracket closes the most recent unclosed opener."
      },
      {
        input: 'expr = "([)]"',
        output: "false",
        note: "Closing ')' arrives while '[' is still waiting on top."
      }
    ],
    constraints: [
      "0 <= expr.length <= 20,000",
      "An empty string is considered balanced (true)."
    ],
    traceCaption: 'Sample dry run for expr = "{[()]}":',
    traceSteps: [
      { step: 1, state: "ch='{', stack=['{']", decision: "Opener pushed." },
      { step: 2, state: "ch='[', stack=['{','[']", decision: "Opener pushed." },
      { step: 3, state: "ch='(', stack=['{','[','(']", decision: "Opener pushed." },
      { step: 4, state: "ch=')', pop='('", decision: "Matches! stack=['{','[']." },
      { step: 5, state: "ch=']', pop='['; ch='}', pop='{'", decision: "Stack empty at end. Return true." }
    ],
    hints: [
      "Use an array as a LIFO stack with push() and pop().",
      "Map each closing bracket to its required opening bracket."
    ],
    complexity: { time: "O(n)", space: "O(n)" },
    starterCode: `function checkBrackets(expr) {
  // Return true if all (), {}, [] brackets match in proper order

}`,
    sampleTests: [
      { args: ["{[()]}"], expected: true },
      { args: ["([)]"], expected: false }
    ],
    hiddenTests: [
      { args: ["((("], expected: false },
      { args: [""], expected: true },
      { args: ["{}[]()"], expected: true },
      { args: ["]"], expected: false }
    ]
  },
  {
    id: 5,
    title: "Unique Signal Finder",
    difficulty: "Medium",
    topic: "Sliding Window",
    fnName: "longestUniqueSpan",
    signature: "longestUniqueSpan(signal)",
    target: "O(n) time",
    description: [
      "A radio receiver logs symbols as a string called <code>signal</code>.",
      "Find the length of the <strong>longest contiguous slice</strong> of <code>signal</code> where every symbol appears only once."
    ],
    examples: [
      {
        input: 'signal = "abcbda"',
        output: "4",
        note: 'The longest repeat-free slice is "cbda" (length 4).'
      },
      {
        input: 'signal = "zzzz"',
        output: "1",
        note: 'Only a single "z" can appear without repeating.'
      }
    ],
    constraints: [
      "0 <= signal.length <= 50,000",
      "Symbols can be any character."
    ],
    traceCaption: 'Sample dry run for signal = "abcbda":',
    traceSteps: [
      { step: 1, state: "left=0, right=0..2 ('abc'), best=3", decision: "No repeats yet. Grow window." },
      { step: 2, state: "right=3 ('b'), last['b']=1 >= left", decision: "Jump left to 2. Window is 'cb' (len 2)." },
      { step: 3, state: "right=4 ('d'), window='cbd'", decision: "Length 3 matches best." },
      { step: 4, state: "right=5 ('a'), last['a']=0 < left(2)", decision: "Ignore old 'a'! Window='cbda', best=4." }
    ],
    hints: [
      "Track the last seen index of each character.",
      "Only move left forward when a repeated character sits inside the current window (last >= left)."
    ],
    complexity: { time: "O(n)", space: "O(min(n, k))" },
    starterCode: `function longestUniqueSpan(signal) {
  // Return length of the longest substring with all unique characters

}`,
    sampleTests: [
      { args: ["abcbda"], expected: 4 },
      { args: ["zzzz"], expected: 1 }
    ],
    hiddenTests: [
      { args: [""], expected: 0 },
      { args: ["arena"], expected: 4 },
      { args: ["kxxmzx"], expected: 3 },
      { args: ["abcdef"], expected: 6 }
    ]
  },
  {
    id: 6,
    title: "Warehouse Stock Profit",
    difficulty: "Easy",
    topic: "Arrays",
    fnName: "bestTradeMargin",
    signature: "bestTradeMargin(quotes)",
    target: "O(n) time",
    description: [
      "You receive daily unit quotes for a commodity in an array <code>quotes</code>.",
      "You may buy on <strong>one day</strong> and sell on a <strong>later day</strong>. Return the maximum profit possible, or <code>0</code> if prices only fall."
    ],
    examples: [
      {
        input: "quotes = [9, 3, 7, 1, 8, 4]",
        output: "7",
        note: "Buy at 1 (index 3) and sell at 8 (index 4) for profit 7."
      },
      {
        input: "quotes = [10, 8, 6, 4]",
        output: "0",
        note: "No later day beats an earlier buying price."
      }
    ],
    constraints: [
      "1 <= quotes.length <= 100,000",
      "You must buy before you sell."
    ],
    traceCaption: "Sample dry run for quotes = [9, 3, 7, 1, 8, 4]:",
    traceSteps: [
      { step: 1, state: "q=9, minBuy=9, best=0", decision: "Initialize lowest buy price." },
      { step: 2, state: "q=3, minBuy=3, best=0", decision: "New cheaper buy day found." },
      { step: 3, state: "q=7, profit=4, best=4", decision: "Update best profit to 4." },
      { step: 4, state: "q=1, minBuy=1, best=4", decision: "New cheapest buy day." },
      { step: 5, state: "q=8, profit=7, best=7", decision: "Update best profit to 7." },
      { step: 6, state: "q=4, profit=3, best=7", decision: "No improvement. Return 7." }
    ],
    hints: [
      "Keep track of the lowest price seen so far as you loop left to right.",
      "At each day, test whether selling today beats your best profit."
    ],
    complexity: { time: "O(n)", space: "O(1)" },
    starterCode: `function bestTradeMargin(quotes) {
  // Buy on one day, sell on a later day
  // Return maximum profit, or 0 if no profit is possible

}`,
    sampleTests: [
      { args: [[9, 3, 7, 1, 8, 4]], expected: 7 },
      { args: [[10, 8, 6, 4]], expected: 0 }
    ],
    hiddenTests: [
      { args: [[2, 5]], expected: 3 },
      { args: [[5]], expected: 0 },
      { args: [[4, 12, 2, 15, 1]], expected: 13 }
    ]
  },
  {
    id: 7,
    title: "Shelf Code Grouping",
    difficulty: "Medium",
    topic: "Hash Maps",
    fnName: "groupWordFamilies",
    signature: "groupWordFamilies(words)",
    target: "O(n * k log k)",
    compareMode: "groupSort",
    description: [
      "Two words belong to the same <em>family</em> when they contain the exact same letters in any order (for example, <code>tea</code> and <code>eat</code>).",
      "Given an array of lowercase words, return an array of grouped arrays. Group order and word order inside groups may be any valid arrangement."
    ],
    examples: [
      {
        input: 'words = ["tea", "eat", "tan", "ate", "nat", "bat"]',
        output: '[["tea","eat","ate"], ["tan","nat"], ["bat"]]',
        note: "Each bucket holds words sharing the same sorted letters."
      }
    ],
    constraints: [
      "1 <= words.length <= 5,000",
      "Each word contains only lowercase English letters (or is empty)."
    ],
    traceCaption: 'Sample dry run for ["tea", "eat", "tan"]:',
    traceSteps: [
      { step: 1, state: 'word="tea", key="aet"', decision: 'Create bucket "aet": ["tea"].' },
      { step: 2, state: 'word="eat", key="aet"', decision: 'Append to bucket "aet": ["tea", "eat"].' },
      { step: 3, state: 'word="tan", key="ant"', decision: 'Create bucket "ant": ["tan"].' }
    ],
    hints: [
      "Create a canonical key for each word by sorting its letters: word.split('').sort().join('').",
      "Use an object or Map from key to array of matching words, then return Object.values(buckets)."
    ],
    complexity: { time: "O(n * k log k)", space: "O(n * k)" },
    starterCode: `function groupWordFamilies(words) {
  // Group words that are anagrams of each other
  // Return an array of word arrays

}`,
    sampleTests: [
      {
        args: [["tea", "eat", "tan", "ate", "nat", "bat"]],
        expected: [["ate", "eat", "tea"], ["bat"], ["nat", "tan"]]
      }
    ],
    hiddenTests: [
      { args: [[""]], expected: [[""]] },
      { args: [["a"]], expected: [["a"]] },
      {
        args: [["loop", "pool", "polo", "desk"]],
        expected: [["desk"], ["loop", "polo", "pool"]]
      }
    ]
  },
  {
    id: 8,
    title: "Rotated Shelf Search",
    difficulty: "Medium",
    topic: "Binary Search",
    fnName: "findInShiftedList",
    signature: "findInShiftedList(nums, target)",
    target: "O(log n) time",
    description: [
      "A strictly increasing list of distinct IDs was shifted (rotated) around an unknown pivot point, creating <code>nums</code>.",
      "Find and return the index of <code>target</code> in <code>nums</code>, or return <code>-1</code> if it is not present."
    ],
    examples: [
      {
        input: "nums = [15, 18, 22, 2, 6, 9, 12], target = 6",
        output: "4",
        note: "6 sits at index 4."
      },
      {
        input: "nums = [15, 18, 22, 2, 6, 9, 12], target = 7",
        output: "-1",
        note: "7 is not in the array."
      }
    ],
    constraints: [
      "1 <= nums.length <= 50,000",
      "All integers in nums are distinct."
    ],
    traceCaption: "Sample dry run for nums = [15, 18, 22, 2, 6, 9, 12], target = 6:",
    traceSteps: [
      { step: 1, state: "lo=0, hi=6, mid=3 (val=2)", decision: "Right half [2..12] is sorted and holds 6. Set lo=4." },
      { step: 2, state: "lo=4, hi=6, mid=5 (val=9)", decision: "Target 6 < 9. Search left: set hi=4." },
      { step: 3, state: "lo=4, hi=4, mid=4 (val=6)", decision: "Exact match! Return index 4." }
    ],
    hints: [
      "When you split at mid, at least one side (left or right) is always completely sorted.",
      "Check if target lies inside the sorted half; otherwise discard it."
    ],
    complexity: { time: "O(log n)", space: "O(1)" },
    starterCode: `function findInShiftedList(nums, target) {
  // Binary search in a rotated sorted array of distinct integers
  // Return the index of target, or -1 if missing

}`,
    sampleTests: [
      { args: [[15, 18, 22, 2, 6, 9, 12], 6], expected: 4 },
      { args: [[15, 18, 22, 2, 6, 9, 12], 7], expected: -1 }
    ],
    hiddenTests: [
      { args: [[4], 4], expected: 0 },
      { args: [[4], 2], expected: -1 },
      { args: [[7, 8, 9, 1, 2, 3], 9], expected: 2 }
    ]
  },
  {
    id: 9,
    title: "Zero Shift Array",
    difficulty: "Easy",
    topic: "Two Pointers",
    fnName: "moveZerosToEnd",
    signature: "moveZerosToEnd(nums)",
    target: "O(n) time",
    description: [
      "A telemetry buffer contains integers in <code>nums</code>, where <code>0</code> marks an empty slot.",
      "Return the array with all <code>0</code> values moved to the end while keeping the <strong>relative order</strong> of all non-zero elements intact."
    ],
    examples: [
      {
        input: "nums = [0, 4, 0, 1, 9]",
        output: "[4, 1, 9, 0, 0]",
        note: "Non-zero items [4, 1, 9] keep their original order."
      },
      {
        input: "nums = [0, 0, 0]",
        output: "[0, 0, 0]",
        note: "Nothing non-zero to shift forward."
      }
    ],
    constraints: [
      "0 <= nums.length <= 50,000",
      "Preserve the exact relative order of non-zero numbers.",
      "Aim to modify the array in place using O(1) extra space."
    ],
    traceCaption: "Sample dry run for nums = [0, 4, 0, 1]:",
    traceSteps: [
      { step: 1, state: "write=0, read=0 (val=0)", decision: "Skip zero; write stays at 0." },
      { step: 2, state: "write=0, read=1 (val=4)", decision: "Place 4 at index 0; write becomes 1." },
      { step: 3, state: "write=1, read=2 (val=0)", decision: "Skip zero; write stays at 1." },
      { step: 4, state: "write=1, read=3 (val=1)", decision: "Place 1 at index 1; fill rest with 0 -> [4,1,0,0]." }
    ],
    hints: [
      "Maintain a slow pointer 'write' indicating where the next non-zero value belongs.",
      "Swap nums[write] and nums[read] whenever nums[read] !== 0, then increment write."
    ],
    complexity: { time: "O(n)", space: "O(1)" },
    starterCode: `function moveZerosToEnd(nums) {
  // Move all 0s to the end while preserving non-zero order
  // Return the updated nums array

}`,
    sampleTests: [
      { args: [[0, 4, 0, 1, 9]], expected: [4, 1, 9, 0, 0] },
      { args: [[0, 0, 0]], expected: [0, 0, 0] }
    ],
    hiddenTests: [
      { args: [[1, 2, 3]], expected: [1, 2, 3] },
      { args: [[]], expected: [] },
      { args: [[-3, 0, 5, 0, -1, 0]], expected: [-3, 5, -1, 0, 0, 0] }
    ]
  },
  {
    id: 10,
    title: "Duplicate Signal Detector",
    difficulty: "Easy",
    topic: "Arrays",
    fnName: "hasDuplicateValue",
    signature: "hasDuplicateValue(ids)",
    target: "O(n) time",
    description: [
      "A turnstile logs every badge ID scanned today in an array <code>ids</code>.",
      "Return <code>true</code> if any badge ID appears <strong>at least twice</strong>, and <code>false</code> if every ID is completely unique."
    ],
    examples: [
      {
        input: "ids = [101, 204, 309, 101]",
        output: "true",
        note: "101 was scanned twice."
      },
      {
        input: "ids = [7, 14, 21, 28]",
        output: "false",
        note: "All IDs are distinct."
      }
    ],
    constraints: [
      "0 <= ids.length <= 100,000",
      "Values can be any integer including negatives and zero."
    ],
    traceCaption: "Sample dry run for ids = [101, 204, 101]:",
    traceSteps: [
      { step: 1, state: "id=101, seen=Set{}", decision: "Not seen. Add 101 to Set." },
      { step: 2, state: "id=204, seen=Set{101}", decision: "Not seen. Add 204 to Set." },
      { step: 3, state: "id=101, seen=Set{101,204}", decision: "Already in Set! Return true immediately." }
    ],
    hints: [
      "Use a JavaScript Set for O(1) membership checks.",
      "Return true the moment you see an element already inside the Set."
    ],
    complexity: { time: "O(n)", space: "O(n)" },
    starterCode: `function hasDuplicateValue(ids) {
  // Return true if any value appears at least twice

}`,
    sampleTests: [
      { args: [[101, 204, 309, 101]], expected: true },
      { args: [[7, 14, 21, 28]], expected: false }
    ],
    hiddenTests: [
      { args: [[]], expected: false },
      { args: [[42]], expected: false },
      { args: [[-5, 0, 3, -5]], expected: true }
    ]
  },
  {
    id: 11,
    title: "Water Tank Capacity",
    difficulty: "Medium",
    topic: "Two Pointers",
    fnName: "maxTankArea",
    signature: "maxTankArea(heights)",
    target: "O(n) time",
    description: [
      "Given an array <code>heights</code> where each element represents a vertical wall spaced 1 unit apart, choose two walls that together with the floor hold the <strong>maximum volume of water</strong>.",
      "Return that maximum area. Water cannot slant, so the height is limited by the shorter wall."
    ],
    examples: [
      {
        input: "heights = [1, 8, 6, 2, 5, 4, 8, 3, 7]",
        output: "49",
        note: "Walls at index 1 (height 8) and index 8 (height 7) hold 7 * 7 = 49."
      },
      {
        input: "heights = [4, 4]",
        output: "4",
        note: "Width is 1 and height is 4 -> area 4."
      }
    ],
    constraints: [
      "2 <= heights.length <= 100,000",
      "0 <= heights[i] <= 10,000"
    ],
    traceCaption: "Sample dry run for heights = [3, 9, 4, 8]:",
    traceSteps: [
      { step: 1, state: "l=0 (3), r=3 (8), width=3", decision: "Area=3*3=9. Move shorter wall (l++)." },
      { step: 2, state: "l=1 (9), r=3 (8), width=2", decision: "Area=8*2=16 (best!). Move shorter wall (r--)." },
      { step: 3, state: "l=1 (9), r=2 (4), width=1", decision: "Area=4*1=4. Pointers meet. Return 16." }
    ],
    hints: [
      "Start pointers at both ends for the widest container.",
      "Always move the pointer standing at the shorter wall — moving the taller one can never increase the limiting height while width shrinks."
    ],
    complexity: { time: "O(n)", space: "O(1)" },
    starterCode: `function maxTankArea(heights) {
  // Return the maximum water area between any two vertical walls

}`,
    sampleTests: [
      { args: [[1, 8, 6, 2, 5, 4, 8, 3, 7]], expected: 49 },
      { args: [[4, 4]], expected: 4 }
    ],
    hiddenTests: [
      { args: [[3, 9, 4, 8]], expected: 16 },
      { args: [[0, 2, 0, 5]], expected: 4 },
      { args: [[6, 5, 4, 3, 2, 1]], expected: 9 }
    ]
  },
  {
    id: 12,
    title: "Merge Shift Windows",
    difficulty: "Medium",
    topic: "Intervals",
    fnName: "mergeTimeWindows",
    signature: "mergeTimeWindows(intervals)",
    target: "O(n log n) time",
    description: [
      "A scheduling board holds an array of <code>[start, end]</code> time windows.",
      "Merge every pair of overlapping or touching windows (where <code>nextStart &lt;= currentEnd</code>) and return the condensed sorted list."
    ],
    examples: [
      {
        input: "intervals = [[1, 4], [2, 6], [8, 10], [15, 18]]",
        output: "[[1, 6], [8, 10], [15, 18]]",
        note: "[1,4] and [2,6] overlap into [1,6]."
      },
      {
        input: "intervals = [[1, 4], [4, 5]]",
        output: "[[1, 5]]",
        note: "Touching endpoints merge together."
      }
    ],
    constraints: [
      "0 <= intervals.length <= 10,000",
      "Each interval has length 2 with start <= end."
    ],
    traceCaption: "Sample dry run for [[8, 10], [1, 4], [2, 6]]:",
    traceSteps: [
      { step: 1, state: "Sort by start", decision: "[[1,4], [2,6], [8,10]]." },
      { step: 2, state: "merged=[[1,4]], cur=[2,6]", decision: "2 <= 4 -> extend end to max(4,6)=6." },
      { step: 3, state: "merged=[[1,6]], cur=[8,10]", decision: "8 > 6 -> push new window [8,10]." }
    ],
    hints: [
      "Sort the intervals by start time ascending first.",
      "Compare each interval's start with the end of the last interval in your merged array."
    ],
    complexity: { time: "O(n log n)", space: "O(n)" },
    starterCode: `function mergeTimeWindows(intervals) {
  // Merge all overlapping or touching [start, end] intervals
  // Return the merged array sorted by start time

}`,
    sampleTests: [
      { args: [[[1, 4], [2, 6], [8, 10], [15, 18]]], expected: [[1, 6], [8, 10], [15, 18]] },
      { args: [[[1, 4], [4, 5]]], expected: [[1, 5]] }
    ],
    hiddenTests: [
      { args: [[]], expected: [] },
      { args: [[[5, 10], [1, 3]]], expected: [[1, 3], [5, 10]] },
      { args: [[[1, 10], [2, 3], [4, 8]]], expected: [[1, 10]] }
    ]
  },
  {
    id: 13,
    title: "Peak Subarray Sum",
    difficulty: "Medium",
    topic: "Dynamic Programming",
    fnName: "maxSliceSum",
    signature: "maxSliceSum(nums)",
    target: "O(n) time",
    description: [
      "Given a non-empty array of integers <code>nums</code> (which may include negatives), find the contiguous non-empty subarray with the <strong>largest total sum</strong>.",
      "Return that maximum sum."
    ],
    examples: [
      {
        input: "nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]",
        output: "6",
        note: "The slice [4, -1, 2, 1] sums to 6."
      },
      {
        input: "nums = [-8, -3, -6]",
        output: "-3",
        note: "Must pick at least one element; -3 is the largest."
      }
    ],
    constraints: [
      "1 <= nums.length <= 100,000",
      "At least one element must be included in the sum."
    ],
    traceCaption: "Kadane's dry run for [-2, 1, -3, 4, -1, 2, 1]:",
    traceSteps: [
      { step: 1, state: "x=-2: curr=-2, best=-2", decision: "Initialize with first item." },
      { step: 2, state: "x=1: curr=max(1, -1)=1, best=1", decision: "Restart slice at 1." },
      { step: 3, state: "x=-3: curr=-2, best=1", decision: "Continue tracking." },
      { step: 4, state: "x=4: curr=4, best=4", decision: "Fresh slice beats carrying -2." },
      { step: 5, state: "x=-1,2,1: curr=6, best=6", decision: "Extend slice to sum 6." }
    ],
    hints: [
      "At every index, decide: extend the previous subarray sum or start fresh at nums[i]?",
      "Track curr = Math.max(x, curr + x) and best = Math.max(best, curr)."
    ],
    complexity: { time: "O(n)", space: "O(1)" },
    starterCode: `function maxSliceSum(nums) {
  // Return the maximum sum of any contiguous non-empty subarray

}`,
    sampleTests: [
      { args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6 },
      { args: [[-8, -3, -6]], expected: -3 }
    ],
    hiddenTests: [
      { args: [[5]], expected: 5 },
      { args: [[1, 2, 3, 4]], expected: 10 },
      { args: [[5, -9, 6, -2, 3]], expected: 7 }
    ]
  },
  {
    id: 14,
    title: "Min Coin Change",
    difficulty: "Medium",
    topic: "Dynamic Programming",
    fnName: "minCoinsNeeded",
    signature: "minCoinsNeeded(coins, amount)",
    target: "O(amount * c) time",
    description: [
      "You have an unlimited supply of coins with denominations given in <code>coins</code>.",
      "Return the <strong>fewest number of coins</strong> required to make exactly <code>amount</code>, or <code>-1</code> if it cannot be formed."
    ],
    examples: [
      {
        input: "coins = [1, 2, 5], amount = 11",
        output: "3",
        note: "5 + 5 + 1 = 11 uses 3 coins."
      },
      {
        input: "coins = [2], amount = 3",
        output: "-1",
        note: "Odd amount cannot be made with 2-unit coins."
      }
    ],
    constraints: [
      "1 <= coins.length <= 20",
      "0 <= amount <= 10,000"
    ],
    traceCaption: "Bottom-up DP for coins=[1, 3, 4], amount=6:",
    traceSteps: [
      { step: 1, state: "dp[0]=0, dp[1..6]=Inf", decision: "Base case: 0 coins to make 0." },
      { step: 2, state: "a=1..2", decision: "dp[1]=1 (1), dp[2]=2 (1+1)." },
      { step: 3, state: "a=3..4", decision: "dp[3]=1 (3), dp[4]=1 (4)." },
      { step: 4, state: "a=6", decision: "Try 3+3 -> dp[6]=2 (better than 4+1+1!)." }
    ],
    hints: [
      "Greedy fails on cases like coins=[1,3,4], amount=6 (greedy picks 4+1+1=3 instead of 3+3=2).",
      "Build a DP array where dp[a] = min(dp[a], dp[a - coin] + 1)."
    ],
    complexity: { time: "O(amount * c)", space: "O(amount)" },
    starterCode: `function minCoinsNeeded(coins, amount) {
  // Return minimum coins needed to sum to amount, or -1 if impossible

}`,
    sampleTests: [
      { args: [[1, 2, 5], 11], expected: 3 },
      { args: [[2], 3], expected: -1 }
    ],
    hiddenTests: [
      { args: [[1, 3, 4], 6], expected: 2 },
      { args: [[1, 2, 5], 0], expected: 0 },
      { args: [[5, 10], 25], expected: 3 }
    ]
  },
  {
    id: 15,
    title: "Daily Temperature Wait",
    difficulty: "Medium",
    topic: "Stacks",
    fnName: "daysUntilWarmer",
    signature: "daysUntilWarmer(temps)",
    target: "O(n) time",
    description: [
      "Given daily temperatures <code>temps</code>, return an array <code>wait</code> where <code>wait[i]</code> is the number of days you must wait after day <code>i</code> to get a <strong>strictly warmer</strong> day.",
      "If no future day is warmer, put <code>0</code>."
    ],
    examples: [
      {
        input: "temps = [73, 74, 75, 71, 69, 72, 76, 73]",
        output: "[1, 1, 4, 2, 1, 1, 0, 0]",
        note: "Day 2 (75) waits 4 days for Day 6 (76)."
      },
      {
        input: "temps = [30, 25, 20]",
        output: "[0, 0, 0]",
        note: "Temperatures only fall."
      }
    ],
    constraints: [
      "1 <= temps.length <= 100,000",
      "Wait counts only strictly warmer future days."
    ],
    traceCaption: "Monotonic stack for temps = [70, 68, 72]:",
    traceSteps: [
      { step: 1, state: "i=0 (70), stack=[0]", decision: "Push day 0 waiting for warmer." },
      { step: 2, state: "i=1 (68), stack=[0, 1]", decision: "68 <= 70; push day 1." },
      { step: 3, state: "i=2 (72)", decision: "Pop 1 -> wait[1]=2-1=1; Pop 0 -> wait[0]=2-0=2; push 2." }
    ],
    hints: [
      "Keep a stack of indices whose temperatures are in decreasing order.",
      "When today's temperature exceeds temps[stackTop], pop it and record i - stackTop."
    ],
    complexity: { time: "O(n)", space: "O(n)" },
    starterCode: `function daysUntilWarmer(temps) {
  // Return array where result[i] is days until a strictly warmer temp

}`,
    sampleTests: [
      { args: [[73, 74, 75, 71, 69, 72, 76, 73]], expected: [1, 1, 4, 2, 1, 1, 0, 0] },
      { args: [[30, 25, 20]], expected: [0, 0, 0] }
    ],
    hiddenTests: [
      { args: [[50]], expected: [0] },
      { args: [[30, 30, 35]], expected: [2, 1, 0] },
      { args: [[60, 70, 80]], expected: [1, 1, 0] }
    ]
  },
  {
    id: 16,
    title: "Product Except Self",
    difficulty: "Medium",
    topic: "Arrays",
    fnName: "productAroundSelf",
    signature: "productAroundSelf(nums)",
    target: "O(n) time",
    description: [
      "Given an integer array <code>nums</code>, return an array <code>out</code> where <code>out[i]</code> equals the product of every element in <code>nums</code> <strong>except</strong> <code>nums[i]</code>.",
      "Solve it in <code>O(n)</code> time <strong>without using division</strong>."
    ],
    examples: [
      {
        input: "nums = [2, 3, 4, 5]",
        output: "[60, 40, 30, 24]",
        note: "Index 0: 3*4*5=60; Index 1: 2*4*5=40, etc."
      },
      {
        input: "nums = [-1, 1, 0, -3, 3]",
        output: "[0, 0, 9, 0, 0]",
        note: "Only index 2 avoids multiplying by 0."
      }
    ],
    constraints: [
      "2 <= nums.length <= 100,000",
      "Avoid division so zeros are handled naturally."
    ],
    traceCaption: "Prefix & suffix passes for [2, 3, 4]:",
    traceSteps: [
      { step: 1, state: "Prefix pass -> [1, 2, 6]", decision: "out[i] holds product left of i." },
      { step: 2, state: "Suffix pass (right=1)", decision: "i=2: 6*1=6; right becomes 4." },
      { step: 3, state: "i=1: 2*4=8; i=0: 1*12=12", decision: "Return [12, 8, 6]." }
    ],
    hints: [
      "Every answer is (product of items to the left) × (product of items to the right).",
      "Do one left-to-right pass storing prefix products, then one right-to-left pass multiplying by a running suffix."
    ],
    complexity: { time: "O(n)", space: "O(1) extra" },
    starterCode: `function productAroundSelf(nums) {
  // Return array where out[i] is product of all elements except nums[i]
  // Do not use division

}`,
    sampleTests: [
      { args: [[2, 3, 4, 5]], expected: [60, 40, 30, 24] },
      { args: [[-1, 1, 0, -3, 3]], expected: [0, 0, 9, 0, 0] }
    ],
    hiddenTests: [
      { args: [[0, 0]], expected: [0, 0] },
      { args: [[5, 2]], expected: [2, 5] },
      { args: [[1, 2, 3, 4]], expected: [24, 12, 8, 6] }
    ]
  },
  {
    id: 17,
    title: "Trap Rain Reservoirs",
    difficulty: "Hard",
    topic: "Two Pointers",
    fnName: "trappedWaterUnits",
    signature: "trappedWaterUnits(elevation)",
    target: "O(n) time",
    description: [
      "Given an elevation map <code>elevation</code> where each bar has width 1, compute how many total units of rainwater remain trapped between bars after a storm."
    ],
    examples: [
      {
        input: "elevation = [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]",
        output: "6",
        note: "Pools trap 1 + 4 + 1 = 6 units total."
      },
      {
        input: "elevation = [4, 2, 0, 3, 2, 5]",
        output: "9",
        note: "Water collects up to height 4 across the middle basin."
      }
    ],
    constraints: [
      "0 <= elevation.length <= 100,000",
      "0 <= elevation[i] <= 100,000"
    ],
    traceCaption: "Two-pointer dry run for [3, 0, 2, 0, 4]:",
    traceSteps: [
      { step: 1, state: "l=0(3), r=4(4), leftMax=3, rightMax=4", decision: "leftMax <= rightMax -> process left." },
      { step: 2, state: "l=1(0)", decision: "Trap 3 - 0 = 3 units." },
      { step: 3, state: "l=2(2)", decision: "Trap 3 - 2 = 1 unit." },
      { step: 4, state: "l=3(0)", decision: "Trap 3 - 0 = 3 units. Total = 7." }
    ],
    hints: [
      "Water above index i equals max(0, min(maxLeft, maxRight) - height[i]).",
      "With two pointers from both ends, whichever side has the smaller max wall determines the water level immediately."
    ],
    complexity: { time: "O(n)", space: "O(1)" },
    starterCode: `function trappedWaterUnits(elevation) {
  // Return total units of rainwater trapped after rain

}`,
    sampleTests: [
      { args: [[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]], expected: 6 },
      { args: [[4, 2, 0, 3, 2, 5]], expected: 9 }
    ],
    hiddenTests: [
      { args: [[3, 0, 2, 0, 4]], expected: 7 },
      { args: [[1, 2, 3]], expected: 0 },
      { args: [[]], expected: 0 }
    ]
  },
  {
    id: 18,
    title: "Shortest Edit Distance",
    difficulty: "Hard",
    topic: "Dynamic Programming",
    fnName: "minEditSteps",
    signature: "minEditSteps(source, target)",
    target: "O(m * n) time",
    description: [
      "Given two strings <code>source</code> and <code>target</code>, find the <strong>minimum number of single-character edits</strong> needed to turn <code>source</code> into <code>target</code>.",
      "Allowed operations: <strong>insert</strong> a character, <strong>delete</strong> a character, or <strong>replace</strong> a character."
    ],
    examples: [
      {
        input: 'source = "horse", target = "ros"',
        output: "3",
        note: "horse -> rorse -> rose -> ros (3 edits)."
      },
      {
        input: 'source = "plan", target = "play"',
        output: "1",
        note: "Replace 'n' with 'y'."
      }
    ],
    constraints: [
      "0 <= source.length, target.length <= 500",
      "Strings contain lowercase English letters."
    ],
    traceCaption: '2D DP summary for "cat" -> "cut":',
    traceSteps: [
      { step: 1, state: "Row 0: [0,1,2,3], Col 0: [0,1,2,3]", decision: "Cost of inserting/deleting from empty." },
      { step: 2, state: "'c'==='c' -> dp[1][1]=0", decision: "Match costs 0 edits." },
      { step: 3, state: "'a'!='u' -> dp[2][2]=1+min(1,1,0)=1", decision: "Replace 'a' with 'u'." },
      { step: 4, state: "'t'==='t' -> dp[3][3]=1", decision: "Return 1 edit total." }
    ],
    hints: [
      "Define dp[i][j] as the edit distance between source[0..i-1] and target[0..j-1].",
      "If characters match, copy dp[i-1][j-1]; otherwise take 1 + min(insert, delete, replace)."
    ],
    complexity: { time: "O(m * n)", space: "O(m * n)" },
    starterCode: `function minEditSteps(source, target) {
  // Return min insert/delete/replace ops to convert source to target

}`,
    sampleTests: [
      { args: ["horse", "ros"], expected: 3 },
      { args: ["plan", "play"], expected: 1 }
    ],
    hiddenTests: [
      { args: ["", "abc"], expected: 3 },
      { args: ["same", "same"], expected: 0 },
      { args: ["intention", "execution"], expected: 5 }
    ]
  }
];
