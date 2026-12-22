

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
  }
];