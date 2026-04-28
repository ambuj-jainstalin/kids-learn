import type { CatalogSnapshot } from "./types.js";

const age15to2 = "age_15_2";
const age2to3 = "age_2_3";
const age3to4 = "age_3_4";
const age4to5 = "age_4_5";

const numberChoices = Array.from({ length: 10 }, (_, index) => ({
  id: `num-${index + 1}`,
  label: String(index + 1),
  emojiFallback: String(index + 1),
}));

function module(
  id: string,
  title: string,
  description: string,
  color: string,
  order: number,
  ageTierIds: string[],
  activities: CatalogSnapshot["courses"][number]["categories"][number]["modules"][number]["activities"],
  imageAssetId?: string,
  emojiFallback?: string,
) {
  return { id, title, description, color, order, ageTierIds, activities, imageAssetId, emojiFallback };
}

function activity(
  id: string,
  type: CatalogSnapshot["courses"][number]["categories"][number]["modules"][number]["activities"][number]["type"],
  title: string,
  description: string,
  color: string,
  order: number,
  content: CatalogSnapshot["courses"][number]["categories"][number]["modules"][number]["activities"][number]["content"],
  emojiFallback?: string,
) {
  return { id, type, title, description, color, order, content, emojiFallback };
}

export const starterCatalog: CatalogSnapshot = {
  id: "starter-catalog",
  version: 7,
  publishedAt: "2026-04-28T00:00:00.000Z",
  assets: [
    {
      id: "asset-numbers",
      kind: "image",
      label: "Numbers",
      localPath: "/assets/images/numbers.svg",
      emojiFallback: "1 2 3",
      version: 1
    },
    {
      id: "asset-alphabets",
      kind: "image",
      label: "Alphabets",
      localPath: "/assets/images/alphabets.svg",
      emojiFallback: "Aa",
      version: 1
    },
    {
      id: "asset-shapes",
      kind: "image",
      label: "Shapes",
      localPath: "/assets/images/shapes.svg",
      emojiFallback: "△ ◯",
      version: 1
    },
    {
      id: "asset-colors",
      kind: "image",
      label: "Colors",
      localPath: "/assets/images/colors.svg",
      emojiFallback: "🎨",
      version: 1
    },
    {
      id: "asset-objects",
      kind: "image",
      label: "Objects",
      localPath: "/assets/images/objects.svg",
      emojiFallback: "⚽",
      version: 1
    },
    {
      id: "asset-songs",
      kind: "image",
      label: "Songs",
      localPath: "/assets/images/songs.svg",
      emojiFallback: "♪",
      version: 1
    }
  ],
  ageTiers: [
    {
      id: age15to2,
      label: "1.5 - 2",
      rangeLabel: "18-24 months",
      description: "Tap and hear",
      color: "#FF8A65",
      icon: "👶",
      parentMode: true,
      minAgeMonths: 18,
      maxAgeMonths: 24
    },
    {
      id: age2to3,
      label: "2 - 3",
      rangeLabel: "24-36 months",
      description: "Explore and identify",
      color: "#FFA94D",
      icon: "🧒",
      minAgeMonths: 24,
      maxAgeMonths: 36
    },
    {
      id: age3to4,
      label: "3 - 4",
      rangeLabel: "36-48 months",
      description: "Match and apply",
      color: "#7FD66D",
      icon: "⭐",
      minAgeMonths: 36,
      maxAgeMonths: 48
    },
    {
      id: age4to5,
      label: "4 - 5",
      rangeLabel: "48-60 months",
      description: "Fluency and readiness",
      color: "#9D7DEC",
      icon: "🚀",
      minAgeMonths: 48,
      maxAgeMonths: 60
    }
  ],
  courses: [
    {
      id: "early-learning",
      title: "Early Learning",
      description: "Foundational learning bubbles for toddlers.",
      status: "published",
      version: 1,
      categories: [
        {
          id: "numbers",
          title: "Numbers",
          description: "Count & match",
          color: "#5BA8F5",
          imageAssetId: "asset-numbers",
          emojiFallback: "1 2 3",
          order: 1,
          modules: [
            // ── Count & See — foundation module, shown for all age groups ────────
            module(
              "numbers-count-see-hear-15-2",
              "Count & See",
              "See balloons, the number, and hear it",
              "#5BA8F5",
              0,
              [age15to2, age2to3, age3to4, age4to5],
              [activity(
                "numbers-count-see-hear-a",
                "count-see-hear",
                "Count & See",
                "Balloons, number and sound — 1 to 10",
                "#5BA8F5",
                1,
                {
                  prompt: "Count the balloons and hear the number!",
                  sequenceItems: numberChoices,
                  repeatCount: 1,
                },
                "🎈",
              )],
              "asset-numbers",
              "🎈",
            ),
            module(
              "numbers-see-hear-15-2",
              "See & Hear 1-10",
              "Hear every number three times",
              "#5BA8F5",
              1,
              [age15to2],
              [activity("numbers-see-hear-a", "see-hear-sequence", "See & Hear", "Repeat, previous, next", "#5BA8F5", 1, {
                prompt: "Let's listen to numbers!",
                instruction: "Use repeat, previous, and next.",
                sequenceItems: numberChoices,
                repeatCount: 1,
              }, "🔊")],
              "asset-numbers",
              "1 2 3",
            ),
            // ── Age 1.5-2: Teach → Play → Song → Quiz (orders 1-5) ──────────────
            module("numbers-see-hear-15-2", "See & Hear 1-10", "Hear every number three times", "#5BA8F5", 1, [age15to2], [activity("numbers-see-hear-a", "see-hear-sequence", "See & Hear", "Repeat, previous, next", "#5BA8F5", 1, {
              prompt: "Let's listen to numbers!",
              sequenceItems: numberChoices,
              repeatCount: 1,
            }, "🔊")], "asset-numbers", "1 2 3"),
            module("numbers-tap-hear-15-2", "Tap & Hear", "Tap any number to hear it", "#5BA8F5", 2, [age15to2], [activity("numbers-tap-hear-a", "tap-play-number", "Tap & Hear", "Play the number sound", "#5BA8F5", 1, {
              prompt: "Tap a number to hear it.",
              choices: numberChoices.slice(0, 4),
            }, "👆")], "asset-numbers", "1 2"),
            module("numbers-song-15-2", "Number Song", "Sing 1 to 10", "#5BA8F5", 3, [age15to2], [activity("numbers-song-a", "song-loop", "Number Song", "Musical reinforcement", "#5BA8F5", 1, {
              prompt: "Let's sing numbers 1 to 10!",
              choices: [{ id: "song-1", label: "Count to 10 Song", emojiFallback: "♪", isCorrect: true }],
            }, "♪")], "asset-numbers", "♪"),
            module("numbers-find-15-2", "Find the Number", "Pick the number we say", "#5BA8F5", 4, [age15to2], [activity("numbers-find-a", "find-number", "Find the Number", "Choose from two options", "#5BA8F5", 1, {
              prompt: "Tap number 2",
              answer: "2",
              choices: [{ id: "one", label: "1" }, { id: "two", label: "2", isCorrect: true }],
            }, "2️⃣")], "asset-numbers", "2"),
            module("numbers-count-objects-15-2", "Count with Objects", "Count tiny sets", "#5BA8F5", 5, [age15to2], [activity("numbers-count-objects-a", "match-quantity", "Count with Objects", "Count 1 to 3 items", "#5BA8F5", 1, {
              prompt: "How many balloons do you see?",
              answer: "3",
              choices: [{ id: "two", label: "2" }, { id: "three", label: "3", isCorrect: true }, { id: "four", label: "4" }],
              items: Array.from({ length: 3 }, (_, i) => ({ id: `balloon-s-${i+1}`, label: "Balloon", emojiFallback: "🎈" })),
            }, "🎈")], "asset-numbers", "🎈"),

            // ── Age 2-3: Review → Play → Count → Quiz → Mix (orders 1-5) ────────
            module("numbers-review-2-3", "See & Hear Review", "Quick number listening", "#5BA8F5", 1, [age2to3], [activity("numbers-review-b", "see-hear-sequence", "See & Hear", "Faster 1-10 practice", "#5BA8F5", 1, {
              prompt: "Let's review numbers quickly!",
              sequenceItems: numberChoices,
              repeatCount: 1,
            }, "🔊")], "asset-numbers", "1-10"),
            module("numbers-tap-grid-2-3", "Tap Number Grid", "Tap to hear and repeat", "#5BA8F5", 2, [age2to3], [activity("numbers-tap-grid-b", "tap-play-number", "Tap & Hear", "Tap any number", "#5BA8F5", 1, {
              prompt: "Tap the number you want to hear.",
              choices: numberChoices.slice(0, 6),
            }, "🔢")], "asset-numbers", "1 2 3"),
            module("numbers-count-match-2-3", "Count & Match", "Match quantity to number", "#5BA8F5", 3, [age2to3], [activity("numbers-count-match-b", "match-quantity", "Count & Match", "How many objects?", "#5BA8F5", 1, {
              prompt: "How many balloons?",
              answer: "5",
              choices: [{ id: "4", label: "4" }, { id: "5", label: "5", isCorrect: true }, { id: "6", label: "6" }],
              items: Array.from({ length: 5 }, (_, i) => ({ id: `balloon-m-${i+1}`, label: "Balloon", emojiFallback: "🎈" })),
            }, "🎈")], "asset-numbers", "🎈"),
            module("numbers-find-2-3", "Find the Number", "Choose from 3-4 options", "#5BA8F5", 4, [age2to3], [activity("numbers-find-b", "find-number", "Find the Number", "Tap the asked number", "#5BA8F5", 1, {
              prompt: "Tap number 4",
              answer: "4",
              choices: [{ id: "two", label: "2" }, { id: "three", label: "3" }, { id: "four", label: "4", isCorrect: true }, { id: "five", label: "5" }],
            }, "4️⃣")], "asset-numbers", "4"),
            module("numbers-mini-review-2-3", "Mini Review Mix", "Open number replay and choice mix", "#5BA8F5", 5, [age2to3], [activity("numbers-mini-review-b", "find-number", "Mini Review Mix", "Simple mixed practice", "#5BA8F5", 1, {
              prompt: "Tap number 6",
              answer: "6",
              choices: [{ id: "3", label: "3" }, { id: "6", label: "6", isCorrect: true }, { id: "9", label: "9" }],
            }, "🎲")], "asset-numbers", "🎲"),

            // ── Age 3-4: Warm-up → Count → Match → Order → Missing (orders 1-5) ──
            module("numbers-quick-see-hear-3-4", "Quick See & Hear", "Warm-up 1 to 10", "#5BA8F5", 1, [age3to4], [activity("numbers-quick-see-hear-c", "see-hear-sequence", "Quick See & Hear", "Review number names", "#5BA8F5", 1, {
              prompt: "Let's warm up with numbers!",
              sequenceLabel: "Number",
              sequenceItems: numberChoices,
              repeatCount: 1,
            }, "🔊")], "asset-numbers", "🔊"),
            module("numbers-count-choose-3-4", "Count & Choose", "Count sets up to 10", "#5BA8F5", 2, [age3to4], [activity("numbers-count-choose-c", "match-quantity", "Count & Choose", "Select the correct number", "#5BA8F5", 1, {
              prompt: "How many balloons?",
              answer: "7",
              choices: [{ id: "6", label: "6" }, { id: "7", label: "7", isCorrect: true }, { id: "8", label: "8" }],
              items: Array.from({ length: 7 }, (_, i) => ({ id: `balloon-c-${i+1}`, label: "Balloon", emojiFallback: "🎈" })),
            }, "🎈")], "asset-numbers", "7"),
            module("numbers-quantity-match-3-4", "Match Quantity to Numeral", "Pair sets with numbers", "#5BA8F5", 3, [age3to4], [activity("numbers-quantity-match-c", "match-quantity", "Match Quantity to Numeral", "Choose the matching number", "#5BA8F5", 1, {
              prompt: "How many balloons?",
              answer: "6",
              choices: [{ id: "5", label: "5" }, { id: "6", label: "6", isCorrect: true }, { id: "8", label: "8" }],
              items: Array.from({ length: 6 }, (_, i) => ({ id: `balloon-q-${i+1}`, label: "Balloon", emojiFallback: "🎈" })),
            }, "🎈")], "asset-numbers", "🎈"),
            module("numbers-order-3-4", "Order Numbers", "Arrange from low to high", "#5BA8F5", 4, [age3to4], [activity("numbers-order-c", "order-number", "Order Numbers", "Build the right sequence", "#5BA8F5", 1, {
              prompt: "Which number comes after 5?",
              answer: "6",
              choices: [{ id: "4", label: "4" }, { id: "6", label: "6", isCorrect: true }, { id: "7", label: "7" }],
            }, "➡️")], "asset-numbers", "1→10"),
            module("numbers-missing-3-4", "Missing Number", "Fill the gap", "#5BA8F5", 5, [age3to4], [activity("numbers-missing-c", "missing-number", "Missing Number", "Choose missing number", "#5BA8F5", 1, {
              prompt: "3, 4, __, 6",
              answer: "5",
              choices: [{ id: "5", label: "5", isCorrect: true }, { id: "7", label: "7" }, { id: "2", label: "2" }],
            }, "❓")], "asset-numbers", "❓"),

            // ── Age 4-5: Fluency → Neighbors → Skip → Reasoning → Challenge (1-5)
            module("numbers-fluency-4-5", "Fluency Grid", "Fast recognition 1-10", "#5BA8F5", 1, [age4to5], [activity("numbers-fluency-d", "tap-play-number", "Fluency Tap Grid", "Tap all numbers quickly", "#5BA8F5", 1, {
              prompt: "Tap each number and say it aloud.",
              choices: numberChoices,
            }, "⚡")], "asset-numbers", "⚡"),
            module("numbers-before-after-4-5", "Before & After", "Understand number neighbors", "#5BA8F5", 2, [age4to5], [activity("numbers-before-after-d", "missing-number", "Before & After", "Find previous/next", "#5BA8F5", 1, {
              prompt: "What comes before 8?",
              answer: "7",
              choices: [{ id: "7", label: "7", isCorrect: true }, { id: "9", label: "9" }, { id: "6", label: "6" }],
            }, "↔️")], "asset-numbers", "8"),
            module("numbers-skip-count-4-5", "Skip Intro Counting", "Try 2s and 5s gently", "#5BA8F5", 3, [age4to5], [activity("numbers-skip-count-d", "see-hear-sequence", "Skip Intro Counting", "Hear 2, 4, 6, 8, 10", "#5BA8F5", 1, {
              prompt: "Let's count by twos!",
              sequenceLabel: "Number",
              sequenceItems: [2, 4, 6, 8, 10].map((value) => ({ id: `skip-${value}`, label: String(value), emojiFallback: String(value) })),
              repeatCount: 1,
            }, "2️⃣")], "asset-numbers", "2s"),
            module("numbers-word-problem-4-5", "Word Problem", "Simple visual reasoning", "#5BA8F5", 4, [age4to5], [activity("numbers-word-problem-d", "find-number", "Simple Word Problem", "Choose the correct answer", "#5BA8F5", 1, {
              prompt: "You have 2 apples and get 1 more. How many now?",
              answer: "3",
              choices: [{ id: "2", label: "2" }, { id: "3", label: "3", isCorrect: true }, { id: "4", label: "4" }],
            }, "🧠")], "asset-numbers", "🧠"),
            module("numbers-mixed-challenge-4-5", "Mixed Challenge Set", "Open review of number skills", "#5BA8F5", 5, [age4to5], [activity("numbers-mixed-challenge-d", "find-number", "Mixed Challenge Set", "Practice numbers different ways", "#5BA8F5", 1, {
              prompt: "Which number is missing? 7, 8, __, 10",
              answer: "9",
              choices: [{ id: "6", label: "6" }, { id: "9", label: "9", isCorrect: true }, { id: "10", label: "10" }],
            }, "🎯")], "asset-numbers", "🎯"),
          ]
        },
        {
          id: "alphabets",
          title: "Alphabets",
          description: "Letters & sounds",
          color: "#FF6B9D",
          imageAssetId: "asset-alphabets",
          emojiFallback: "Aa",
          order: 2,
          modules: [
            module("alphabet-see-hear-15-2", "See & Hear A–J", "Hear every letter three times", "#FF6B9D", 1, [age15to2], [activity("alphabet-see-hear-a", "see-hear-sequence", "See & Hear A–J", "Gentle 3x audio loop", "#FF6B9D", 1, {
              prompt: "Let's hear the letters!",
              sequenceItems: "ABCDEFGHIJ".split("").map((letter) => ({ id: letter, label: letter })),
              repeatCount: 1,
            }, "🔤")], "asset-alphabets", "Aa"),
            module("alphabet-letters-friends-15-2", "Letters & Friends", "A for Apple, B for Ball", "#FF6B9D", 2, [age15to2], [activity("alphabet-letters-friends-a", "see-hear-sequence", "Letters & Friends", "Every letter has a friend!", "#FF6B9D", 1, {
              prompt: "Every letter has a friend!",
              sequenceItems: [
                { id: "a-apple",    label: "A for Apple",    emojiFallback: "🍎" },
                { id: "b-ball",     label: "B for Ball",     emojiFallback: "⚽" },
                { id: "c-cat",      label: "C for Cat",      emojiFallback: "🐱" },
                { id: "d-dog",      label: "D for Dog",      emojiFallback: "🐶" },
                { id: "e-elephant", label: "E for Elephant", emojiFallback: "🐘" },
                { id: "f-fish",     label: "F for Fish",     emojiFallback: "🐟" },
                { id: "g-grapes",   label: "G for Grapes",   emojiFallback: "🍇" },
                { id: "h-house",    label: "H for House",    emojiFallback: "🏠" },
                { id: "i-ice",      label: "I for Ice Cream",emojiFallback: "🍦" },
                { id: "j-juice",    label: "J for Juice",    emojiFallback: "🧃" },
              ],
              repeatCount: 1,
            }, "🍎")], "asset-alphabets", "🍎"),
            module("alphabet-tap-15-2", "Tap Letter & Hear", "Touch to hear sounds", "#FF6B9D", 3, [age15to2], [activity("alphabet-tap-a", "phonics-sound-match", "Tap Letter, Hear Sound", "Tap letters to hear", "#FF6B9D", 1, {
              prompt: "Tap any letter!",
              choices: "ABCDEFGHIJ".split("").map((letter) => ({ id: letter, label: letter })),
            }, "🔊")], "asset-alphabets", "A"),
            module("alphabet-song-15-2", "Letter Song", "Sing and repeat", "#FF6B9D", 4, [age15to2], [activity("alphabet-song-a", "song-loop", "Letter Song Mini Loop", "Short alphabet chorus", "#FF6B9D", 1, {
              prompt: "Sing the alphabet together!",
              choices: [{ id: "abc-song", label: "ABC Song", emojiFallback: "♪", isCorrect: true }],
            }, "♪")], "asset-alphabets", "♪"),
            module("alphabet-find-2-3", "Tap Target Letter", "Pick from simple options", "#FF6B9D", 5, [age2to3], [activity("alphabet-find-b", "find-number", "Tap Target Letter", "Find the asked letter", "#FF6B9D", 1, {
              prompt: "Tap letter B",
              answer: "B",
              choices: [{ id: "A", label: "A" }, { id: "B", label: "B", isCorrect: true }, { id: "D", label: "D" }],
            }, "🅱️")], "asset-alphabets", "B"),
            module("alphabet-letter-object-2-3", "A for Apple", "Every letter has a friend", "#FF6B9D", 6, [age2to3], [activity("alphabet-letter-object-b", "see-hear-sequence", "A for Apple", "Letters and their word friends", "#FF6B9D", 1, {
              prompt: "Every letter has a friend!",
              sequenceItems: [
                { id: "a-apple",      label: "A for Apple",      emojiFallback: "🍎" },
                { id: "b-ball",       label: "B for Ball",       emojiFallback: "⚽" },
                { id: "c-cat",        label: "C for Cat",        emojiFallback: "🐱" },
                { id: "d-dog",        label: "D for Dog",        emojiFallback: "🐶" },
                { id: "e-elephant",   label: "E for Elephant",   emojiFallback: "🐘" },
                { id: "f-fish",       label: "F for Fish",       emojiFallback: "🐟" },
                { id: "g-grapes",     label: "G for Grapes",     emojiFallback: "🍇" },
                { id: "h-house",      label: "H for House",      emojiFallback: "🏠" },
                { id: "i-ice",        label: "I for Ice Cream",  emojiFallback: "🍦" },
                { id: "j-juice",      label: "J for Juice",      emojiFallback: "🧃" },
                { id: "k-kite",       label: "K for Kite",       emojiFallback: "🪁" },
                { id: "l-lion",       label: "L for Lion",       emojiFallback: "🦁" },
                { id: "m-moon",       label: "M for Moon",       emojiFallback: "🌙" },
                { id: "n-nest",       label: "N for Nest",       emojiFallback: "🪹" },
                { id: "o-orange",     label: "O for Orange",     emojiFallback: "🍊" },
                { id: "p-pig",        label: "P for Pig",        emojiFallback: "🐷" },
                { id: "q-queen",      label: "Q for Queen",      emojiFallback: "👸" },
                { id: "r-rainbow",    label: "R for Rainbow",    emojiFallback: "🌈" },
                { id: "s-star",       label: "S for Star",       emojiFallback: "⭐" },
                { id: "t-tree",       label: "T for Tree",       emojiFallback: "🌳" },
                { id: "u-umbrella",   label: "U for Umbrella",   emojiFallback: "☂️" },
                { id: "v-van",        label: "V for Van",        emojiFallback: "🚐" },
                { id: "w-watermelon", label: "W for Watermelon", emojiFallback: "🍉" },
                { id: "x-xylophone", label: "X for Xylophone",   emojiFallback: "🎵" },
                { id: "y-yo-yo",      label: "Y for Yo-yo",      emojiFallback: "🪀" },
                { id: "z-zebra",      label: "Z for Zebra",      emojiFallback: "🦓" },
              ],
              repeatCount: 1,
            }, "🍎")], "asset-alphabets", "🍎"),
            module("alphabet-beginning-sound-3-4", "Beginning Sounds", "Match first sound", "#FF6B9D", 6, [age3to4], [activity("alphabet-beginning-c", "phonics-sound-match", "Beginning Sound Match", "Find words by first sound", "#FF6B9D", 1, {
              prompt: "Which word starts with C?",
              answer: "Cat",
              choices: [{ id: "cat", label: "Cat", isCorrect: true }, { id: "ball", label: "Ball" }, { id: "apple", label: "Apple" }],
            }, "🐱")], "asset-alphabets", "C"),
            module("alphabet-upper-lower-3-4", "Uppercase & Lowercase", "Pair letter forms", "#FF6B9D", 7, [age3to4], [activity("alphabet-upper-lower-c", "phonics-sound-match", "Uppercase-Lowercase Pair", "Match A with a", "#FF6B9D", 1, {
              prompt: "Match uppercase A",
              answer: "a",
              choices: [{ id: "a", label: "a", isCorrect: true }, { id: "b", label: "b" }, { id: "d", label: "d" }],
            }, "Aa")], "asset-alphabets", "Aa"),
            module("alphabet-cvc-4-5", "CVC Blend Prep", "Simple sound blending", "#FF6B9D", 8, [age4to5], [activity("alphabet-cvc-d", "phonics-sound-match", "Simple CVC Blend Prep", "Blend basic sounds", "#FF6B9D", 1, {
              prompt: "What word is C-A-T?",
              answer: "cat",
              choices: [{ id: "cat", label: "cat", isCorrect: true }, { id: "cup", label: "cup" }, { id: "bat", label: "bat" }],
            }, "CAT")], "asset-alphabets", "CAT"),
            module("alphabet-mixed-4-5", "Mixed Letter Challenge", "Review all basics", "#FF6B9D", 9, [age4to5], [activity("alphabet-mixed-d", "phonics-sound-match", "Mixed Letter Challenge", "Letters and sounds mix", "#FF6B9D", 1, {
              prompt: "Tap the sound for M",
              choices: [{ id: "mmm", label: "/m/", isCorrect: true }, { id: "sss", label: "/s/" }, { id: "aaa", label: "/a/" }],
            }, "🎯")], "asset-alphabets", "🎯"),
            module("alphabet-parent-echo-15-2", "Parent Echo Prompt", "Repeat sounds together", "#FF6B9D", 10, [age15to2], [activity("alphabet-parent-echo-a", "phonics-sound-match", "Parent Echo Prompt", "Adult says, child copies", "#FF6B9D", 1, {
              prompt: "Say A together: Aaa!",
              choices: [{ id: "a", label: "A", isCorrect: true }],
            }, "🗣️")], "asset-alphabets", "🗣️"),
            module("alphabet-see-hear-2-3", "See & Hear A–Z", "Hear all 26 letters", "#FF6B9D", 11, [age2to3], [activity("alphabet-see-hear-b", "see-hear-sequence", "See & Hear A–Z", "Hear every letter", "#FF6B9D", 1, {
              prompt: "Let's hear the full alphabet!",
              sequenceLabel: "Letter",
              sequenceItems: "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((letter) => ({ id: letter, label: letter })),
              repeatCount: 1,
            }, "🔤")], "asset-alphabets", "A-Z"),
            module("alphabet-phonics-chant-2-3", "Phonics Rhythm Chant", "Repeat sound rhythms", "#FF6B9D", 12, [age2to3], [activity("alphabet-phonics-chant-b", "song-loop", "Phonics Rhythm Chant", "Chant letter sounds", "#FF6B9D", 1, {
              prompt: "A says /a/, B says /b/!",
              choices: [{ id: "chant", label: "Play chant", emojiFallback: "♪", isCorrect: true }],
            }, "♪")], "asset-alphabets", "♪"),
            module("alphabet-full-see-hear-3-4", "Full Alphabet See & Hear", "Hear A to Z", "#FF6B9D", 13, [age3to4], [activity("alphabet-full-see-hear-c", "see-hear-sequence", "Full Alphabet See & Hear", "Review all letters", "#FF6B9D", 1, {
              prompt: "Let's hear the full alphabet!",
              sequenceLabel: "Letter",
              sequenceItems: "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((letter) => ({ id: letter, label: letter })),
              repeatCount: 1,
            }, "A-Z")], "asset-alphabets", "A-Z"),
            module("alphabet-find-letter-3-4", "Find the Letter", "Tap the requested letter", "#FF6B9D", 14, [age3to4], [activity("alphabet-find-letter-c", "phonics-sound-match", "Find the Letter", "Choose the correct letter", "#FF6B9D", 1, {
              prompt: "Tap letter R",
              answer: "R",
              choices: [{ id: "P", label: "P" }, { id: "R", label: "R", isCorrect: true }, { id: "B", label: "B" }],
            }, "R")], "asset-alphabets", "R"),
            module("alphabet-song-3-4", "Alphabet Song Practice", "Sing all letters", "#FF6B9D", 15, [age3to4], [activity("alphabet-song-c", "song-loop", "Alphabet Song Practice", "Sing A to Z", "#FF6B9D", 1, {
              prompt: "Sing the alphabet song!",
              choices: [{ id: "abc-full", label: "ABC Song", emojiFallback: "♪", isCorrect: true }],
            }, "♪")], "asset-alphabets", "♪"),
            module("alphabet-sound-drill-4-5", "Sound Drill", "Rapid letter sound recognition", "#FF6B9D", 16, [age4to5], [activity("alphabet-sound-drill-d", "phonics-sound-match", "Sound Drill", "Choose the sound", "#FF6B9D", 1, {
              prompt: "Which sound starts moon?",
              answer: "/m/",
              choices: [{ id: "m", label: "/m/", isCorrect: true }, { id: "s", label: "/s/" }, { id: "t", label: "/t/" }],
            }, "⚡")], "asset-alphabets", "⚡"),
            module("alphabet-family-4-5", "Letter Family Grouping", "Vowels and consonants intro", "#FF6B9D", 17, [age4to5], [activity("alphabet-family-d", "phonics-sound-match", "Letter Family Grouping", "Find a vowel", "#FF6B9D", 1, {
              prompt: "Which one is a vowel?",
              answer: "A",
              choices: [{ id: "A", label: "A", isCorrect: true }, { id: "B", label: "B" }, { id: "T", label: "T" }],
            }, "Aa")], "asset-alphabets", "Aa"),
            module("alphabet-beginning-sort-4-5", "Beginning Sound Sort", "Sort by first sounds", "#FF6B9D", 18, [age4to5], [activity("alphabet-beginning-sort-d", "phonics-sound-match", "Beginning Sound Sort", "Find /b/ words", "#FF6B9D", 1, {
              prompt: "Which starts with /b/?",
              answer: "ball",
              choices: [{ id: "ball", label: "ball", isCorrect: true }, { id: "cat", label: "cat" }, { id: "sun", label: "sun" }],
            }, "B")], "asset-alphabets", "B"),
          ]
        },
        {
          id: "shapes",
          title: "Shapes",
          description: "Find & match",
          color: "#7FD66D",
          imageAssetId: "asset-shapes",
          emojiFallback: "△ ◯",
          order: 3,
          modules: [
            module("shape-see-hear-15-2", "See & Hear Shapes", "Circle, square, triangle", "#7FD66D", 1, [age15to2], [activity("shape-see-hear-a", "see-hear-sequence", "See Shape & Hear Name", "Learn three basic shapes", "#7FD66D", 1, {
              prompt: "Let's hear shape names!",
              sequenceItems: [{ id: "circle", label: "Circle", emojiFallback: "◯" }, { id: "square", label: "Square", emojiFallback: "◼" }, { id: "triangle", label: "Triangle", emojiFallback: "△" }],
              repeatCount: 1,
            }, "△")], "asset-shapes", "△ ◯"),
            module("shape-tap-15-2", "Tap Any Shape", "Touch and listen", "#7FD66D", 2, [age15to2], [activity("shape-tap-a", "shape-hunt", "Tap Any Shape", "Hear shape names", "#7FD66D", 1, {
              prompt: "Tap any shape to hear it!",
              choices: [{ id: "circle", label: "Circle", emojiFallback: "◯" }, { id: "square", label: "Square", emojiFallback: "◼" }, { id: "triangle", label: "Triangle", emojiFallback: "△" }],
            }, "👆")], "asset-shapes", "◯"),
            module("shape-find-2-3", "Tap Requested Shape", "Find from 2-3 options", "#7FD66D", 3, [age2to3], [activity("shape-find-b", "shape-match", "Tap Requested Shape", "Find the asked shape", "#7FD66D", 1, {
              prompt: "Tap the circle",
              answer: "circle",
              choices: [{ id: "circle", label: "Circle", isCorrect: true }, { id: "triangle", label: "Triangle" }, { id: "square", label: "Square" }],
            }, "◯")], "asset-shapes", "◯"),
            module("shape-pattern-3-4", "Complete Shape Pattern", "Build visual sequence", "#7FD66D", 4, [age3to4], [activity("shape-pattern-c", "shape-match", "Complete the Pattern", "Choose next shape", "#7FD66D", 1, {
              prompt: "Circle, square, circle, __",
              answer: "square",
              choices: [{ id: "square", label: "Square", isCorrect: true }, { id: "triangle", label: "Triangle" }, { id: "circle", label: "Circle" }],
            }, "🧩")], "asset-shapes", "🧩"),
            module("shape-fluency-4-5", "2D Shape Fluency", "Name and sort quickly", "#7FD66D", 5, [age4to5], [activity("shape-fluency-d", "shape-hunt", "2D Shape Fluency", "Tap all circles", "#7FD66D", 1, {
              prompt: "Tap every circle on screen.",
              choices: [{ id: "c1", label: "Circle", isCorrect: true }, { id: "s1", label: "Square" }, { id: "c2", label: "Circle", isCorrect: true }, { id: "t1", label: "Triangle" }],
            }, "⚡")], "asset-shapes", "⚡"),
            module("shape-song-15-2", "Shape Song", "Sing shape names", "#7FD66D", 6, [age15to2], [activity("shape-song-a", "song-loop", "Shape Song", "Circle, square, triangle song", "#7FD66D", 1, {
              prompt: "Sing shapes with Bumi!",
              choices: [{ id: "shape-song", label: "Shape Song", emojiFallback: "♪", isCorrect: true }],
            }, "♪")], "asset-shapes", "♪"),
            module("shape-daily-items-15-2", "Shape in Daily Items", "See shapes around us", "#7FD66D", 7, [age15to2], [activity("shape-daily-items-a", "shape-hunt", "Shape in Daily Items", "Find simple shapes in objects", "#7FD66D", 1, {
              prompt: "The plate is a circle!",
              choices: [{ id: "plate", label: "Plate", emojiFallback: "◯", isCorrect: true }, { id: "book", label: "Book", emojiFallback: "▭" }],
            }, "🏠")], "asset-shapes", "🏠"),
            module("shape-see-hear-2-3", "See & Hear 5 Shapes", "Hear more shapes", "#7FD66D", 8, [age2to3], [activity("shape-see-hear-b", "see-hear-sequence", "See & Hear 5 Shapes", "Circle, square, triangle, star, heart", "#7FD66D", 1, {
              prompt: "Let's hear five shapes!",
              sequenceLabel: "Shape",
              sequenceItems: [{ id: "circle", label: "Circle", emojiFallback: "◯" }, { id: "square", label: "Square", emojiFallback: "◼" }, { id: "triangle", label: "Triangle", emojiFallback: "△" }, { id: "star", label: "Star", emojiFallback: "★" }, { id: "heart", label: "Heart", emojiFallback: "♡" }],
              repeatCount: 1,
            }, "★")], "asset-shapes", "5"),
            module("shape-match-same-2-3", "Match Same Shape", "Pair matching shapes", "#7FD66D", 9, [age2to3], [activity("shape-match-same-b", "shape-match", "Match Same Shape", "Find the matching circle", "#7FD66D", 1, {
              prompt: "Which shape matches the circle?",
              answer: "Circle",
              choices: [{ id: "circle", label: "Circle", emojiFallback: "◯", isCorrect: true }, { id: "square", label: "Square", emojiFallback: "◼" }, { id: "star", label: "Star", emojiFallback: "★" }],
            }, "◯")], "asset-shapes", "◯"),
            module("shape-find-picture-2-3", "Find Shape in Picture", "Spot shapes in scenes", "#7FD66D", 10, [age2to3], [activity("shape-find-picture-b", "shape-hunt", "Find Shape in Picture", "Find a triangle roof", "#7FD66D", 1, {
              prompt: "Which object has a triangle?",
              answer: "Roof",
              choices: [{ id: "roof", label: "Roof", emojiFallback: "△", isCorrect: true }, { id: "wheel", label: "Wheel", emojiFallback: "◯" }],
            }, "🖼️")], "asset-shapes", "🖼️"),
            module("shape-review-3-4", "Shape Review Quick Loop", "Warm-up known shapes", "#7FD66D", 11, [age3to4], [activity("shape-review-c", "see-hear-sequence", "Shape Review Quick Loop", "Review common shapes", "#7FD66D", 1, {
              prompt: "Let's review shapes!",
              sequenceLabel: "Shape",
              sequenceItems: [{ id: "circle", label: "Circle", emojiFallback: "◯" }, { id: "square", label: "Square", emojiFallback: "◼" }, { id: "triangle", label: "Triangle", emojiFallback: "△" }, { id: "star", label: "Star", emojiFallback: "★" }],
              repeatCount: 1,
            }, "🔁")], "asset-shapes", "🔁"),
            module("shape-sort-3-4", "Sort by Shape", "Group same shapes", "#7FD66D", 12, [age3to4], [activity("shape-sort-c", "shape-match", "Sort by Shape", "Pick all squares", "#7FD66D", 1, {
              prompt: "Which are squares?",
              choices: [{ id: "square-1", label: "Square", isCorrect: true }, { id: "circle", label: "Circle" }, { id: "square-2", label: "Square", isCorrect: true }],
            }, "🧺")], "asset-shapes", "🧺"),
            module("shape-object-pair-3-4", "Shape and Object Pairing", "Match shape to real object", "#7FD66D", 13, [age3to4], [activity("shape-object-pair-c", "shape-match", "Shape and Object Pairing", "Match circle to wheel", "#7FD66D", 1, {
              prompt: "A wheel is shaped like a...",
              answer: "Circle",
              choices: [{ id: "circle", label: "Circle", isCorrect: true }, { id: "triangle", label: "Triangle" }],
            }, "🚲")], "asset-shapes", "🚲"),
            module("shape-mixed-play-3-4", "Mixed Shape Play", "Open shape review", "#7FD66D", 14, [age3to4], [activity("shape-mixed-play-c", "shape-hunt", "Mixed Shape Play", "Tap and name shapes", "#7FD66D", 1, {
              prompt: "Tap any shape and say its name.",
              choices: [{ id: "circle", label: "Circle" }, { id: "square", label: "Square" }, { id: "triangle", label: "Triangle" }, { id: "star", label: "Star" }],
            }, "🎲")], "asset-shapes", "🎲"),
            module("shape-sides-corners-4-5", "Sides and Corners Intro", "Light shape properties", "#7FD66D", 15, [age4to5], [activity("shape-sides-corners-d", "shape-match", "Sides and Corners Intro", "Find the shape with 3 sides", "#7FD66D", 1, {
              prompt: "Which shape has 3 sides?",
              answer: "Triangle",
              choices: [{ id: "triangle", label: "Triangle", isCorrect: true }, { id: "circle", label: "Circle" }, { id: "square", label: "Square" }],
            }, "3")], "asset-shapes", "3"),
            module("shape-composition-4-5", "Shape Composition", "Combine simple shapes", "#7FD66D", 16, [age4to5], [activity("shape-composition-d", "shape-match", "Shape Composition", "Make a house", "#7FD66D", 1, {
              prompt: "Which shapes can make a house?",
              answer: "Square and triangle",
              choices: [{ id: "house", label: "Square and triangle", isCorrect: true }, { id: "circle", label: "Two circles" }],
            }, "🏠")], "asset-shapes", "🏠"),
            module("shape-hunt-4-5", "Shape Hunt Challenge", "Find shapes quickly", "#7FD66D", 17, [age4to5], [activity("shape-hunt-d", "shape-hunt", "Shape Hunt Challenge", "Find all stars", "#7FD66D", 1, {
              prompt: "Tap every star.",
              choices: [{ id: "star-1", label: "Star", isCorrect: true }, { id: "heart", label: "Heart" }, { id: "star-2", label: "Star", isCorrect: true }],
            }, "★")], "asset-shapes", "★"),
            module("shape-mixed-review-4-5", "Mixed Review", "Review all shape skills", "#7FD66D", 18, [age4to5], [activity("shape-mixed-review-d", "shape-match", "Mixed Review", "Choose the correct shape", "#7FD66D", 1, {
              prompt: "Which shape is round?",
              answer: "Circle",
              choices: [{ id: "circle", label: "Circle", isCorrect: true }, { id: "square", label: "Square" }, { id: "triangle", label: "Triangle" }],
            }, "🎯")], "asset-shapes", "🎯"),
          ]
        },
        {
          id: "colors",
          title: "Colors",
          description: "Touch & paint",
          color: "#FFA94D",
          imageAssetId: "asset-colors",
          emojiFallback: "🎨",
          order: 4,
          modules: [
            module("color-see-hear-15-2", "See & Hear Colors", "Learn base colors", "#FFA94D", 1, [age15to2], [activity("color-see-hear-a", "see-hear-sequence", "See Color & Hear Name", "Red, blue, yellow, green", "#FFA94D", 1, {
              prompt: "Let's hear color names!",
              sequenceItems: [{ id: "red", label: "Red", color: "#FF6B7A" }, { id: "blue", label: "Blue", color: "#5BA8F5" }, { id: "yellow", label: "Yellow", color: "#FFD93D" }, { id: "green", label: "Green", color: "#7FD66D" }],
              repeatCount: 1,
            }, "🎨")], "asset-colors", "🎨"),
            module("color-tap-15-2", "Tap Color Splash", "Tap colors to hear names", "#FFA94D", 2, [age15to2], [activity("color-tap-a", "color-match", "Tap Color Splash", "Touch color bubbles", "#FFA94D", 1, {
              prompt: "Tap any color.",
              choices: [{ id: "red", label: "Red", color: "#FF6B7A" }, { id: "yellow", label: "Yellow", color: "#FFD93D" }, { id: "blue", label: "Blue", color: "#5BA8F5" }, { id: "green", label: "Green", color: "#7FD66D" }],
            }, "🫧")], "asset-colors", "🫧"),
            module("color-match-2-3", "Match Same Color", "Pick matching color", "#FFA94D", 3, [age2to3], [activity("color-match-b", "color-match", "Match Same Color", "Find matching color", "#FFA94D", 1, {
              prompt: "Tap the color red",
              answer: "red",
              choices: [{ id: "red", label: "Red", color: "#FF6B7A", isCorrect: true }, { id: "blue", label: "Blue", color: "#5BA8F5" }, { id: "green", label: "Green", color: "#7FD66D" }],
            }, "🔴")], "asset-colors", "🔴"),
            module("color-sort-3-4", "Sort by Color", "Group colors", "#FFA94D", 4, [age3to4], [activity("color-sort-c", "color-match", "Sort by Color", "Find same shades", "#FFA94D", 1, {
              prompt: "Which two are blue shades?",
              choices: [{ id: "sky", label: "Sky Blue", color: "#62B6FF", isCorrect: true }, { id: "mint", label: "Mint", color: "#7FD66D" }, { id: "navy", label: "Deep Blue", color: "#3E66D3", isCorrect: true }],
            }, "🧺")], "asset-colors", "🧺"),
            module("color-mix-4-5", "Color Mix Demo", "Primary color intro", "#FFA94D", 5, [age4to5], [activity("color-mix-d", "color-match", "Simple Color Mixing", "Learn primary combinations", "#FFA94D", 1, {
              prompt: "Red + Yellow makes?",
              answer: "Orange",
              choices: [{ id: "orange", label: "Orange", isCorrect: true }, { id: "purple", label: "Purple" }, { id: "green", label: "Green" }],
            }, "🟠")], "asset-colors", "🟠"),
            module("color-song-15-2", "Color Song", "Sing basic colors", "#FFA94D", 6, [age15to2], [activity("color-song-a", "song-loop", "Color Song", "Red, blue, yellow, green", "#FFA94D", 1, {
              prompt: "Sing the color song!",
              choices: [{ id: "color-song", label: "Color Song", emojiFallback: "♪", isCorrect: true }],
            }, "♪")], "asset-colors", "♪"),
            module("color-around-me-15-2", "Color Around Me", "Colors in daily things", "#FFA94D", 7, [age15to2], [activity("color-around-me-a", "color-match", "Color Around Me", "Find colors in objects", "#FFA94D", 1, {
              prompt: "The banana is yellow.",
              answer: "Yellow",
              choices: [{ id: "yellow", label: "Yellow", color: "#FFD93D", isCorrect: true }, { id: "blue", label: "Blue", color: "#5BA8F5" }],
            }, "🍌")], "asset-colors", "🍌"),
            module("color-see-hear-2-3", "See & Hear Expanded Colors", "Hear more color names", "#FFA94D", 8, [age2to3], [activity("color-see-hear-b", "see-hear-sequence", "See & Hear Expanded Colors", "Red, blue, yellow, green, orange, purple", "#FFA94D", 1, {
              prompt: "Let's hear more colors!",
              sequenceLabel: "Color",
              sequenceItems: [{ id: "red", label: "Red", color: "#FF6B7A" }, { id: "blue", label: "Blue", color: "#5BA8F5" }, { id: "yellow", label: "Yellow", color: "#FFD93D" }, { id: "green", label: "Green", color: "#7FD66D" }, { id: "orange", label: "Orange", color: "#FFA94D" }, { id: "purple", label: "Purple", color: "#9D7DEC" }],
              repeatCount: 1,
            }, "🌈")], "asset-colors", "🌈"),
            module("color-named-2-3", "Tap the Named Color", "Choose named color", "#FFA94D", 9, [age2to3], [activity("color-named-b", "color-match", "Tap the Named Color", "Tap blue", "#FFA94D", 1, {
              prompt: "Tap blue",
              answer: "Blue",
              choices: [{ id: "blue", label: "Blue", color: "#5BA8F5", isCorrect: true }, { id: "red", label: "Red", color: "#FF6B7A" }, { id: "yellow", label: "Yellow", color: "#FFD93D" }],
            }, "🔵")], "asset-colors", "🔵"),
            module("color-object-pair-2-3", "Color Object Pairing", "Match color to object", "#FFA94D", 10, [age2to3], [activity("color-object-pair-b", "color-match", "Color Object Pairing", "Pick apple color", "#FFA94D", 1, {
              prompt: "What color is an apple?",
              answer: "Red",
              choices: [{ id: "red", label: "Red", color: "#FF6B7A", isCorrect: true }, { id: "blue", label: "Blue", color: "#5BA8F5" }],
            }, "🍎")], "asset-colors", "🍎"),
            module("color-review-3-4", "Color Recognition Review", "Warm-up color names", "#FFA94D", 11, [age3to4], [activity("color-review-c", "see-hear-sequence", "Color Recognition Review", "Quick color review", "#FFA94D", 1, {
              prompt: "Let's review colors!",
              sequenceLabel: "Color",
              sequenceItems: [{ id: "red", label: "Red", color: "#FF6B7A" }, { id: "blue", label: "Blue", color: "#5BA8F5" }, { id: "yellow", label: "Yellow", color: "#FFD93D" }, { id: "green", label: "Green", color: "#7FD66D" }],
              repeatCount: 1,
            }, "🔁")], "asset-colors", "🔁"),
            module("color-missing-3-4", "Pick Missing Color", "Complete a color pattern", "#FFA94D", 12, [age3to4], [activity("color-missing-c", "color-match", "Pick Missing Color", "Red, blue, red, __", "#FFA94D", 1, {
              prompt: "Red, blue, red, __",
              answer: "Blue",
              choices: [{ id: "blue", label: "Blue", color: "#5BA8F5", isCorrect: true }, { id: "green", label: "Green", color: "#7FD66D" }],
            }, "❓")], "asset-colors", "❓"),
            module("color-shades-3-4", "Shade Exposure", "Light and dark colors", "#FFA94D", 13, [age3to4], [activity("color-shades-c", "color-match", "Shade Exposure", "Light/dark basic awareness", "#FFA94D", 1, {
              prompt: "Which one is light blue?",
              answer: "Light Blue",
              choices: [{ id: "light-blue", label: "Light Blue", color: "#9DD6FF", isCorrect: true }, { id: "dark-blue", label: "Dark Blue", color: "#264EB8" }],
            }, "💡")], "asset-colors", "💡"),
            module("color-story-3-4", "Color Mix Story Prompt", "Story-based color thinking", "#FFA94D", 14, [age3to4], [activity("color-story-c", "color-match", "Color Mix Story Prompt", "Choose color for a scene", "#FFA94D", 1, {
              prompt: "The sun is usually...",
              answer: "Yellow",
              choices: [{ id: "yellow", label: "Yellow", color: "#FFD93D", isCorrect: true }, { id: "purple", label: "Purple", color: "#9D7DEC" }],
            }, "☀️")], "asset-colors", "☀️"),
            module("color-fluency-4-5", "Fluency Color Grid", "Fast color recognition", "#FFA94D", 15, [age4to5], [activity("color-fluency-d", "color-match", "Fluency Color Grid", "Tap requested colors quickly", "#FFA94D", 1, {
              prompt: "Tap green",
              answer: "Green",
              choices: [{ id: "green", label: "Green", color: "#7FD66D", isCorrect: true }, { id: "orange", label: "Orange", color: "#FFA94D" }, { id: "purple", label: "Purple", color: "#9D7DEC" }],
            }, "⚡")], "asset-colors", "⚡"),
            module("color-category-4-5", "Color Category Challenge", "Group objects by color", "#FFA94D", 16, [age4to5], [activity("color-category-d", "color-match", "Color Category Challenge", "Which are red things?", "#FFA94D", 1, {
              prompt: "Which item can be red?",
              answer: "Apple",
              choices: [{ id: "apple", label: "Apple", emojiFallback: "🍎", isCorrect: true }, { id: "sky", label: "Sky", emojiFallback: "☁️" }],
            }, "🧺")], "asset-colors", "🧺"),
            module("color-primary-4-5", "Primary Color Intro", "Meet primary colors", "#FFA94D", 17, [age4to5], [activity("color-primary-d", "color-match", "Primary Color Intro", "Find a primary color", "#FFA94D", 1, {
              prompt: "Which is a primary color?",
              answer: "Red",
              choices: [{ id: "red", label: "Red", color: "#FF6B7A", isCorrect: true }, { id: "pink", label: "Pink", color: "#FFB6D1" }],
            }, "🔴")], "asset-colors", "🔴"),
            module("color-mixed-challenge-4-5", "Mixed Color Challenge", "Open color review", "#FFA94D", 18, [age4to5], [activity("color-mixed-challenge-d", "color-match", "Mixed Color Challenge", "Review color skills", "#FFA94D", 1, {
              prompt: "Blue + Yellow makes?",
              answer: "Green",
              choices: [{ id: "green", label: "Green", color: "#7FD66D", isCorrect: true }, { id: "orange", label: "Orange", color: "#FFA94D" }],
            }, "🎯")], "asset-colors", "🎯"),
          ]
        },
        {
          id: "objects",
          title: "Objects",
          description: "Things around us",
          color: "#9D7DEC",
          imageAssetId: "asset-objects",
          emojiFallback: "⚽",
          order: 5,
          modules: [
            module("object-see-hear-15-2", "See Object & Hear Word", "Daily object words", "#9D7DEC", 1, [age15to2], [activity("object-see-hear-a", "see-hear-sequence", "See Object & Hear Word", "Core nouns with audio", "#9D7DEC", 1, {
              prompt: "Let's learn object words!",
              sequenceLabel: "Object",
              sequenceItems: [{ id: "ball", label: "Ball", emojiFallback: "⚽" }, { id: "apple", label: "Apple", emojiFallback: "🍎" }, { id: "car", label: "Car", emojiFallback: "🚗" }, { id: "cat", label: "Cat", emojiFallback: "🐱" }],
              repeatCount: 1,
            }, "🧸")], "asset-objects", "⚽"),
            module("object-tap-15-2", "Tap to Hear Again", "Touch and repeat words", "#9D7DEC", 2, [age15to2], [activity("object-tap-a", "object-identify", "Tap Object to Hear", "Replay object names", "#9D7DEC", 1, {
              prompt: "Tap any object.",
              choices: [{ id: "ball", label: "Ball", emojiFallback: "⚽" }, { id: "apple", label: "Apple", emojiFallback: "🍎" }, { id: "car", label: "Car", emojiFallback: "🚗" }, { id: "chair", label: "Chair", emojiFallback: "🪑" }],
            }, "👂")], "asset-objects", "👂"),
            module("object-find-2-3", "Find Named Object", "Pick from simple choices", "#9D7DEC", 3, [age2to3], [activity("object-find-b", "object-identify", "Find Named Object", "Tap the asked object", "#9D7DEC", 1, {
              prompt: "Tap the car",
              answer: "Car",
              choices: [{ id: "car", label: "Car", emojiFallback: "🚗", isCorrect: true }, { id: "apple", label: "Apple", emojiFallback: "🍎" }, { id: "ball", label: "Ball", emojiFallback: "⚽" }],
            }, "🚗")], "asset-objects", "🚗"),
            module("object-category-3-4", "Category Sorting", "Animals, food, transport", "#9D7DEC", 4, [age3to4], [activity("object-category-c", "object-identify", "Category Sort", "Place objects in groups", "#9D7DEC", 1, {
              prompt: "Which one is an animal?",
              answer: "Cat",
              choices: [{ id: "cat", label: "Cat", isCorrect: true }, { id: "bus", label: "Bus" }, { id: "banana", label: "Banana" }],
            }, "📦")], "asset-objects", "📦"),
            module("object-sentence-4-5", "Sentence Starter", "Use words in simple phrases", "#9D7DEC", 5, [age4to5], [activity("object-sentence-d", "object-identify", "Simple Sentence Starter", "I see a ___", "#9D7DEC", 1, {
              prompt: "I see a ___ (pick the best word)",
              answer: "cat",
              choices: [{ id: "cat", label: "cat", isCorrect: true }, { id: "run", label: "run" }, { id: "blue", label: "blue" }],
            }, "🗣️")], "asset-objects", "🗣️"),
            module("object-song-15-2", "Everyday Object Song", "Sing object words", "#9D7DEC", 6, [age15to2], [activity("object-song-a", "song-loop", "Everyday Object Song", "Sing names of common things", "#9D7DEC", 1, {
              prompt: "Let's sing object names!",
              choices: [{ id: "object-song", label: "Object Song", emojiFallback: "♪", isCorrect: true }],
            }, "♪")], "asset-objects", "♪"),
            module("object-where-15-2", "Where Is It?", "Point and name style", "#9D7DEC", 7, [age15to2], [activity("object-where-a", "object-identify", "Where Is It?", "Find a familiar item", "#9D7DEC", 1, {
              prompt: "Where is the ball?",
              answer: "Ball",
              choices: [{ id: "ball", label: "Ball", emojiFallback: "⚽", isCorrect: true }, { id: "cat", label: "Cat", emojiFallback: "🐱" }],
            }, "👀")], "asset-objects", "👀"),
            module("object-name-expansion-2-3", "Object Name Expansion", "Learn more nouns", "#9D7DEC", 8, [age2to3], [activity("object-name-expansion-b", "see-hear-sequence", "Object Name Expansion", "Hear more object words", "#9D7DEC", 1, {
              prompt: "Let's learn more object words!",
              sequenceLabel: "Object",
              sequenceItems: [{ id: "cup", label: "Cup", emojiFallback: "🥤" }, { id: "bed", label: "Bed", emojiFallback: "🛏️" }, { id: "bus", label: "Bus", emojiFallback: "🚌" }, { id: "book", label: "Book", emojiFallback: "📘" }],
              repeatCount: 1,
            }, "📘")], "asset-objects", "📘"),
            module("object-sound-pair-2-3", "Object and Sound Pairing", "Car vroom style", "#9D7DEC", 9, [age2to3], [activity("object-sound-pair-b", "object-identify", "Object and Sound Pairing", "Match object sounds", "#9D7DEC", 1, {
              prompt: "Which object says vroom?",
              answer: "Car",
              choices: [{ id: "car", label: "Car", emojiFallback: "🚗", isCorrect: true }, { id: "cat", label: "Cat", emojiFallback: "🐱" }],
            }, "🚗")], "asset-objects", "🚗"),
            module("object-category-intro-2-3", "Object Category Intro", "Animals, toys, food", "#9D7DEC", 10, [age2to3], [activity("object-category-intro-b", "object-identify", "Object Category Intro", "Find food", "#9D7DEC", 1, {
              prompt: "Which one is food?",
              answer: "Apple",
              choices: [{ id: "apple", label: "Apple", emojiFallback: "🍎", isCorrect: true }, { id: "car", label: "Car", emojiFallback: "🚗" }],
            }, "🍎")], "asset-objects", "🍎"),
            module("object-vocab-builder-3-4", "Vocabulary Builder Sets", "Grouped word learning", "#9D7DEC", 11, [age3to4], [activity("object-vocab-builder-c", "object-identify", "Vocabulary Builder Sets", "Transport words", "#9D7DEC", 1, {
              prompt: "Which is transport?",
              answer: "Bus",
              choices: [{ id: "bus", label: "Bus", emojiFallback: "🚌", isCorrect: true }, { id: "apple", label: "Apple", emojiFallback: "🍎" }],
            }, "🚌")], "asset-objects", "🚌"),
            module("object-function-3-4", "Object Function Match", "Match object to use", "#9D7DEC", 12, [age3to4], [activity("object-function-c", "object-identify", "Object Function Match", "Cup is for drinking", "#9D7DEC", 1, {
              prompt: "What do we drink from?",
              answer: "Cup",
              choices: [{ id: "cup", label: "Cup", isCorrect: true }, { id: "bed", label: "Bed" }, { id: "ball", label: "Ball" }],
            }, "🥤")], "asset-objects", "🥤"),
            module("object-two-word-3-4", "Two-Word Phrase Builder", "Red ball, big car", "#9D7DEC", 13, [age3to4], [activity("object-two-word-c", "object-identify", "Two-Word Phrase Builder", "Pick the phrase", "#9D7DEC", 1, {
              prompt: "Which phrase matches this? 🔴 ⚽",
              answer: "red ball",
              choices: [{ id: "red-ball", label: "red ball", isCorrect: true }, { id: "blue-car", label: "blue car" }],
            }, "🔴")], "asset-objects", "🔴"),
            module("object-mixed-replay-3-4", "Mixed Vocabulary Replay", "Open word review", "#9D7DEC", 14, [age3to4], [activity("object-mixed-replay-c", "object-identify", "Mixed Vocabulary Replay", "Tap and hear words", "#9D7DEC", 1, {
              prompt: "Tap any object word.",
              choices: [{ id: "ball", label: "Ball", emojiFallback: "⚽" }, { id: "car", label: "Car", emojiFallback: "🚗" }, { id: "chair", label: "Chair", emojiFallback: "🪑" }],
            }, "🎲")], "asset-objects", "🎲"),
            module("object-fast-name-4-5", "Fast Name and Identify", "Quick vocabulary recall", "#9D7DEC", 15, [age4to5], [activity("object-fast-name-d", "object-identify", "Fast Name and Identify", "Find quickly", "#9D7DEC", 1, {
              prompt: "Tap chair",
              answer: "Chair",
              choices: [{ id: "chair", label: "Chair", emojiFallback: "🪑", isCorrect: true }, { id: "car", label: "Car", emojiFallback: "🚗" }, { id: "cat", label: "Cat", emojiFallback: "🐱" }],
            }, "⚡")], "asset-objects", "⚡"),
            module("object-category-challenge-4-5", "Category Challenge", "Sort object groups", "#9D7DEC", 16, [age4to5], [activity("object-category-challenge-d", "object-identify", "Category Challenge", "Choose the transport item", "#9D7DEC", 1, {
              prompt: "Which is transport?",
              answer: "Car",
              choices: [{ id: "car", label: "Car", isCorrect: true }, { id: "cat", label: "Cat" }, { id: "apple", label: "Apple" }],
            }, "📦")], "asset-objects", "📦"),
            module("object-opposites-4-5", "Opposites with Objects", "Big/small and full/empty", "#9D7DEC", 17, [age4to5], [activity("object-opposites-d", "object-identify", "Opposites with Objects", "Find the opposite", "#9D7DEC", 1, {
              prompt: "Opposite of big?",
              answer: "small",
              choices: [{ id: "small", label: "small", isCorrect: true }, { id: "red", label: "red" }, { id: "fast", label: "fast" }],
            }, "↔️")], "asset-objects", "↔️"),
            module("object-daily-life-4-5", "Daily Life Word Mix", "Everyday vocabulary review", "#9D7DEC", 18, [age4to5], [activity("object-daily-life-d", "object-identify", "Daily Life Word Mix", "Review useful words", "#9D7DEC", 1, {
              prompt: "Which one do we sleep on?",
              answer: "Bed",
              choices: [{ id: "bed", label: "Bed", isCorrect: true }, { id: "cup", label: "Cup" }, { id: "bus", label: "Bus" }],
            }, "🛏️")], "asset-objects", "🛏️"),
          ]
        },
        {
          id: "songs",
          title: "Songs",
          description: "Sing along",
          color: "#4ECDC4",
          imageAssetId: "asset-songs",
          emojiFallback: "♪",
          order: 6,
          modules: [
            module("songs-listen-15-2", "Listen & Watch", "Short nursery loops", "#4ECDC4", 1, [age15to2], [activity("songs-listen-a", "song-loop", "Listen and Watch", "Short nursery clips", "#4ECDC4", 1, {
              prompt: "Pick a song",
              choices: [{ id: "twinkle", label: "Twinkle Twinkle", emojiFallback: "★" }, { id: "bus", label: "Wheels on the Bus", emojiFallback: "🚌" }],
            }, "♪")], "asset-songs", "♪"),
            module("songs-action-15-2", "Action Cue", "Clap, tap, wave prompts", "#4ECDC4", 2, [age15to2], [activity("songs-action-a", "song-loop", "Action Cue", "Move with the rhyme", "#4ECDC4", 1, {
              prompt: "Tap to replay and do the action!",
              choices: [{ id: "clap", label: "Clap Song", emojiFallback: "👏" }, { id: "wave", label: "Wave Song", emojiFallback: "👋" }],
            }, "👏")], "asset-songs", "👏"),
            module("songs-sing-2-3", "Sing Along Starter", "Repeat key words", "#4ECDC4", 3, [age2to3], [activity("songs-sing-b", "song-loop", "Sing Along Starter", "Follow simple lyrics", "#4ECDC4", 1, {
              prompt: "Sing with Bumi!",
              choices: [{ id: "abc", label: "ABC Song", emojiFallback: "🔤" }, { id: "num", label: "Number Song", emojiFallback: "🔢" }],
            }, "🎤")], "asset-songs", "🎤"),
            module("songs-fill-3-4", "Fill Missing Word", "Pick missing rhyme word", "#4ECDC4", 4, [age3to4], [activity("songs-fill-c", "song-loop", "Fill Missing Word", "Choose right rhyme word", "#4ECDC4", 1, {
              prompt: "Twinkle twinkle little ___",
              answer: "star",
              choices: [{ id: "star", label: "star", isCorrect: true }, { id: "bus", label: "bus" }, { id: "cat", label: "cat" }],
            }, "⭐")], "asset-songs", "⭐"),
            module("songs-rhyme-4-5", "Rhyme Pair Match", "Advanced rhyme listening", "#4ECDC4", 5, [age4to5], [activity("songs-rhyme-d", "song-loop", "Rhyme Pair Match", "Find words that rhyme", "#4ECDC4", 1, {
              prompt: "Which rhymes with 'cat'?",
              answer: "hat",
              choices: [{ id: "hat", label: "hat", isCorrect: true }, { id: "sun", label: "sun" }, { id: "ball", label: "ball" }],
            }, "🎶")], "asset-songs", "🎶"),
            module("songs-replay-line-15-2", "Tap to Replay Line", "Repeat a short song line", "#4ECDC4", 6, [age15to2], [activity("songs-replay-line-a", "song-loop", "Tap to Replay Line", "Hear the line again", "#4ECDC4", 1, {
              prompt: "Tap to hear the line again.",
              choices: [{ id: "line", label: "Replay line", emojiFallback: "↻", isCorrect: true }],
            }, "↻")], "asset-songs", "↻"),
            module("songs-favorite-loop-15-2", "Favorite Song Loop", "Repeat favorite songs", "#4ECDC4", 7, [age15to2], [activity("songs-favorite-loop-a", "song-loop", "Favorite Song Loop", "Open replay for favorites", "#4ECDC4", 1, {
              prompt: "Pick a favorite song to repeat.",
              choices: [{ id: "twinkle", label: "Twinkle Twinkle", emojiFallback: "★" }, { id: "numbers", label: "Number Song", emojiFallback: "🔢" }],
            }, "♡")], "asset-songs", "♡"),
            module("songs-missing-last-word-2-3", "Tap Missing Last Word", "Strong-hint lyric choice", "#4ECDC4", 8, [age2to3], [activity("songs-missing-last-word-b", "song-loop", "Tap Missing Last Word", "Pick the last word", "#4ECDC4", 1, {
              prompt: "Twinkle twinkle little ___",
              answer: "star",
              choices: [{ id: "star", label: "star", isCorrect: true }, { id: "car", label: "car" }],
            }, "⭐")], "asset-songs", "⭐"),
            module("songs-action-rhythm-2-3", "Action and Rhythm Follow", "Move with the beat", "#4ECDC4", 9, [age2to3], [activity("songs-action-rhythm-b", "song-loop", "Action and Rhythm Follow", "Clap, tap, wave", "#4ECDC4", 1, {
              prompt: "Clap with the beat!",
              choices: [{ id: "clap", label: "Clap", emojiFallback: "👏" }, { id: "tap", label: "Tap", emojiFallback: "👆" }],
            }, "👏")], "asset-songs", "👏"),
            module("songs-rhyme-repeat-2-3", "Rhyme Repeat Loop", "Repeat rhyme endings", "#4ECDC4", 10, [age2to3], [activity("songs-rhyme-repeat-b", "song-loop", "Rhyme Repeat Loop", "Hear rhyming words", "#4ECDC4", 1, {
              prompt: "Cat, hat, mat!",
              choices: [{ id: "repeat", label: "Repeat rhyme", emojiFallback: "↻", isCorrect: true }],
            }, "↻")], "asset-songs", "↻"),
            module("songs-verse-playback-3-4", "Verse-by-Verse Playback", "Replay one verse at a time", "#4ECDC4", 11, [age3to4], [activity("songs-verse-playback-c", "song-loop", "Verse-by-Verse Playback", "Choose a verse", "#4ECDC4", 1, {
              prompt: "Pick a verse to hear.",
              choices: [{ id: "verse-1", label: "Verse 1", emojiFallback: "1" }, { id: "verse-2", label: "Verse 2", emojiFallback: "2" }],
            }, "🎵")], "asset-songs", "🎵"),
            module("songs-sequence-actions-3-4", "Sequence Song Actions", "Do actions in order", "#4ECDC4", 12, [age3to4], [activity("songs-sequence-actions-c", "song-loop", "Sequence Song Actions", "Follow action sequence", "#4ECDC4", 1, {
              prompt: "First clap, then wave.",
              answer: "clap-wave",
              choices: [{ id: "clap-wave", label: "Clap then wave", emojiFallback: "👏👋", isCorrect: true }, { id: "wave-clap", label: "Wave then clap", emojiFallback: "👋👏" }],
            }, "👏")], "asset-songs", "👏"),
            module("songs-choose-rhyme-3-4", "Choose the Right Rhyme", "Find rhyming words", "#4ECDC4", 13, [age3to4], [activity("songs-choose-rhyme-c", "song-loop", "Choose the Right Rhyme", "Which rhymes with star?", "#4ECDC4", 1, {
              prompt: "Which rhymes with star?",
              answer: "car",
              choices: [{ id: "car", label: "car", isCorrect: true }, { id: "cat", label: "cat" }, { id: "sun", label: "sun" }],
            }, "🚗")], "asset-songs", "🚗"),
            module("songs-favorites-playlist-3-4", "Favorites Playlist", "Open favorites replay", "#4ECDC4", 14, [age3to4], [activity("songs-favorites-playlist-c", "song-loop", "Favorites Playlist", "Choose favorite songs", "#4ECDC4", 1, {
              prompt: "Pick your favorite.",
              choices: [{ id: "abc", label: "ABC Song", emojiFallback: "🔤" }, { id: "twinkle", label: "Twinkle Twinkle", emojiFallback: "★" }, { id: "bus", label: "Wheels on the Bus", emojiFallback: "🚌" }],
            }, "♡")], "asset-songs", "♡"),
            module("songs-lyric-recall-4-5", "Lyric Recall", "Remember song words", "#4ECDC4", 15, [age4to5], [activity("songs-lyric-recall-d", "song-loop", "Lyric Recall", "Choose missing lyric", "#4ECDC4", 1, {
              prompt: "The wheels on the bus go...",
              answer: "round and round",
              choices: [{ id: "round", label: "round and round", isCorrect: true }, { id: "up", label: "up and down" }],
            }, "🧠")], "asset-songs", "🧠"),
            module("songs-beat-syllable-4-5", "Beat and Syllable Clap", "Clap beats and words", "#4ECDC4", 16, [age4to5], [activity("songs-beat-syllable-d", "song-loop", "Beat and Syllable Clap", "Clap syllables", "#4ECDC4", 1, {
              prompt: "Clap the word: ba-na-na",
              choices: [{ id: "banana", label: "3 claps", emojiFallback: "👏👏👏", isCorrect: true }, { id: "two", label: "2 claps", emojiFallback: "👏👏" }],
            }, "👏")], "asset-songs", "👏"),
            module("songs-story-comprehension-4-5", "Story Song Comprehension", "Simple questions", "#4ECDC4", 17, [age4to5], [activity("songs-story-comprehension-d", "song-loop", "Story Song Comprehension", "Answer simple song questions", "#4ECDC4", 1, {
              prompt: "In the bus song, what goes round?",
              answer: "Wheels",
              choices: [{ id: "wheels", label: "Wheels", isCorrect: true }, { id: "stars", label: "Stars" }],
            }, "❓")], "asset-songs", "❓"),
            module("songs-performance-4-5", "Performance Mode", "Open replay for confidence", "#4ECDC4", 18, [age4to5], [activity("songs-performance-d", "song-loop", "Performance Mode", "Sing it again", "#4ECDC4", 1, {
              prompt: "Pick a song and perform!",
              choices: [{ id: "perform-abc", label: "Perform ABC", emojiFallback: "🎤" }, { id: "perform-twinkle", label: "Perform Twinkle", emojiFallback: "⭐" }],
            }, "🎤")], "asset-songs", "🎤"),
          ]
        }
      ]
    }
  ]
};
