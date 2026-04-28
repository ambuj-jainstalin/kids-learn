type Preset = {
  label: string;
  content: Record<string, unknown>;
};

const defaultChoices = [
  { id: "one", label: "1" },
  { id: "two", label: "2", isCorrect: true },
  { id: "three", label: "3" }
];

const PRESETS: Record<string, Preset[]> = {
  "see-hear-sequence": [
    {
      label: "Basic Sequence",
      content: {
        prompt: "Let's learn together!",
        repeatCount: 1,
        sequenceItems: [
          { id: "one", label: "1", emojiFallback: "1" },
          { id: "two", label: "2", emojiFallback: "2" },
          { id: "three", label: "3", emojiFallback: "3" }
        ]
      }
    }
  ],
  "count-see-hear": [
    {
      label: "Count and Hear",
      content: {
        prompt: "Count the balloons and hear!",
        repeatCount: 1,
        sequenceItems: [
          { id: "one", label: "1", emojiFallback: "🎈" },
          { id: "two", label: "2", emojiFallback: "🎈" },
          { id: "three", label: "3", emojiFallback: "🎈" }
        ]
      }
    }
  ],
  "match-quantity": [
    {
      label: "How Many?",
      content: {
        prompt: "How many objects do you see?",
        answer: "2",
        choices: defaultChoices,
        items: [
          { id: "item-1", label: "Balloon", emojiFallback: "🎈" },
          { id: "item-2", label: "Balloon", emojiFallback: "🎈" }
        ]
      }
    }
  ],
  "song-loop": [
    {
      label: "Single Song Loop",
      content: {
        prompt: "Let's sing together!",
        choices: [{ id: "song-1", label: "ABC Song", emojiFallback: "♪", isCorrect: true }]
      }
    }
  ]
};

export function presetsForType(activityType: string): Preset[] {
  return PRESETS[activityType] ?? [
    {
      label: "Quick Start",
      content: {
        prompt: "Let's play!",
        answer: "2",
        choices: defaultChoices
      }
    }
  ];
}
