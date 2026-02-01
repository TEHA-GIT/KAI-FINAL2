import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Bookmark, BookmarkCheck, Search } from "lucide-react";

import { ImageWithFallback } from "@/kai/components/figma/ImageWithFallback";

import image_373d3033b47c533aff0916eac5311315a5ecf32b from "@/assets/kai/373d3033b47c533aff0916eac5311315a5ecf32b.png";
import image_7d30cdfece3bded11f2acdbfbda20fb75b38f78c from "@/assets/kai/7d30cdfece3bded11f2acdbfbda20fb75b38f78c.png";
import image_7cd7207c6e451d27462b73668e81a2605fe0efbf from "@/assets/kai/7cd7207c6e451d27462b73668e81a2605fe0efbf.png";
import image_0d6d7b329103448ab80ec79a3703647527e97c06 from "@/assets/kai/0d6d7b329103448ab80ec79a3703647527e97c06.png";
import image_b6620b076f1d1ad2bae6615cb7b61ec29b9edbc2 from "@/assets/kai/b6620b076f1d1ad2bae6615cb7b61ec29b9edbc2.png";
import image_5ec595a006e50c94318dd3e32afe9dee4f166adf from "@/assets/kai/5ec595a006e50c94318dd3e32afe9dee4f166adf.png";
import image_d63a626cc63ae8a566f105415dcc6fd27282867a from "@/assets/kai/d63a626cc63ae8a566f105415dcc6fd27282867a.png";
import image_351d787908714b9aedea84f1fd178511271137f5 from "@/assets/kai/351d787908714b9aedea84f1fd178511271137f5.png";
import image_2cc361e6a5851794463481c8eb79d55a587e7079 from "@/assets/kai/2cc361e6a5851794463481c8eb79d55a587e7079.png";
import image_927766fbcab3cc595bfe0338b1de2e7282871ac2 from "@/assets/kai/927766fbcab3cc595bfe0338b1de2e7282871ac2.png";
import image_1d3456ec0ad2dbb8315e4b89bebc8c1fd3c5842f from "@/assets/kai/1d3456ec0ad2dbb8315e4b89bebc8c1fd3c5842f.png";
import image_68c6e4840f36757a74ac1c43c684852acb29ad74 from "@/assets/kai/68c6e4840f36757a74ac1c43c684852acb29ad74.png";
import image_63cb250db338e361403a4ba8a530763c2e51263d from "@/assets/kai/63cb250db338e361403a4ba8a530763c2e51263d.png";
import image_65270573492b1033c3304e27004617a6af5583b3 from "@/assets/kai/65270573492b1033c3304e27004617a6af5583b3.png";
import image_582806b29fef064273e654afb8a68fe34642fb27 from "@/assets/kai/582806b29fef064273e654afb8a68fe34642fb27.png";
import image_e897824a89454a5485ba864e1f48c533196e4f3d from "@/assets/kai/e897824a89454a5485ba864e1f48c533196e4f3d.png";
import image_08fb7acdb8fae6e63a1ed8e854cdb99a3e6b71b7 from "@/assets/kai/08fb7acdb8fae6e63a1ed8e854cdb99a3e6b71b7.png";
import image_9f9d3f2b2028ef5447fa358cad3969e9a1c885b1 from "@/assets/kai/9f9d3f2b2028ef5447fa358cad3969e9a1c885b1.png";
import image_releasing_shame_around_wanting from "@/assets/kai/releasing-shame-around-wanting.webp";

interface LearningCard {
  id: string;
  title: string;
  image: string;
  backgroundColor: string;
}

type LearningArticleSection = {
  heading: string;
  coreIdea?: string;
  bullets?: string[];
  actions?: string[];
};

type LearningArticle = {
  pathLabel: string;
  title: string;
  coverAlt: string;
  introHeading: string;
  introBody: string[];
  sections: LearningArticleSection[];
  closingHeading: string;
  closingBody: string[];
};

const learningArticles: Record<string, LearningArticle> = {
  "basics-personal-limits": {
    pathLabel: "Learning Path 1: Knowing Where You Stand",
    title: "You’re Allowed to Have Limits",
    coverAlt: "Illustration about personal limits",
    introHeading: "You’re Allowed to Have Limits",
    introBody: [
      "Limits are not rules you announce or defend.",
      "They often show up quietly, as a feeling in your body before you have words for it.",
      "A tightening. A drop in energy. A sense of wanting distance.",
      "That noticing is already a limit.",
    ],
    sections: [
      {
        heading: "What limits actually are",
        coreIdea:
          "Limits are not rules you announce or defend. They often show up quietly, as a feeling in your body before you have words for it. A tightening. A drop in energy. A sense of wanting distance. That noticing is already a limit.",
      },
      {
        heading: "Why limits feel hard",
        coreIdea:
          "If your reactions were questioned or dismissed growing up, you may have learned to override yourself quickly. You might explain things away before you even feel them fully. Over time, this makes it harder to trust where you stand.",
      },
      {
        heading: "Limits do not require action",
        coreIdea:
          "You do not need to confront anyone. You do not need to say no out loud. You do not need to justify yourself. A limit can simply be an internal pause. A choice to stop engaging. A decision to protect your energy quietly.",
      },
      {
        heading: "You do not need permission",
        coreIdea:
          "You are allowed to have limits even if no one else agrees with them. You are allowed to have limits even if you never say them out loud. Noticing your limit is already enough.",
      },
      {
        heading: "A small prompt you can use",
        coreIdea:
          "You do not need a perfect answer. Even a word is fine.\n\nRight now, what feels like a little too much for me?",
      },
    ],
    closingHeading: "That is allowed too.",
    closingBody: ["You can close this after reading one section."],
  },

  "recognizing-power": {
    pathLabel: "Learning Path 1: Knowing Where You Stand",
    title: "When Something Feels One-Sided",
    coverAlt: "Illustration about power dynamics",
    introHeading: "When Something Feels One-Sided",
    introBody: [
      "Sometimes you spend time with someone or in a situation and something feels off.",
      "It might be a small tug in your stomach or a quiet tension in your chest.",
      "That feeling is important. It’s your internal signal saying something is uneven.",
    ],
    sections: [
      {
        heading: "Notice the feeling",
        coreIdea:
          "Sometimes you spend time with someone or in a situation and something feels off. It might be a small tug in your stomach or a quiet tension in your chest. That feeling is important. It’s your internal signal saying something is uneven.",
      },
      {
        heading: "You do not have to explain it",
        coreIdea:
          "You do not need to justify why it bothers you. You do not need to confront anyone immediately. Even naming the feeling internally is enough.",
      },
      {
        heading: "One-sided does not mean wrong",
        coreIdea:
          "If a situation or person demands more than you can give, it doesn’t make you selfish. It doesn’t mean you are too sensitive or overreacting. It just means your energy and theirs are not balanced right now.",
      },
      {
        heading: "Pause and check in with yourself",
        coreIdea:
          "Take a breath. Notice what you need.\n\nAsk yourself:\n\nDoes this feel safe for me?\nAm I comfortable continuing this interaction right now?\n\nNo one else’s expectations change this. Your feeling is valid.",
      },
      {
        heading: "Small prompt you can use",
        coreIdea:
          "You do not need to overthink it. Even a word is fine.\n\nRight now, what feels heavy or off in this situation?\n\nYou can stop here, take a moment, or write it down.\nThat’s enough.",
      },
    ],
    closingHeading: "",
    closingBody: [""],
  },

  "consent-agency": {
    pathLabel: "Learning Path 1: Knowing Where You Stand",
    title: "You Get a Say in What Happens",
    coverAlt: "Illustration about consent and agency",
    introHeading: "You Get a Say in What Happens",
    introBody: [
      "Your choice matters.",
      "Even if others make decisions around you, you still get to decide how much you participate.",
      "You do not need permission to protect your energy or to step back.",
    ],
    sections: [
      {
        heading: "Your choice matters",
        coreIdea:
          "Even if others make decisions around you, you still get to decide how much you participate. You do not need permission to protect your energy or to step back.",
      },
      {
        heading: "Your voice doesn’t need approval",
        coreIdea:
          "You do not need to explain why you agree or disagree. You do not need anyone else to validate your choices. Just noticing what you want is already powerful.",
      },
      {
        heading: "Consent isn’t only about rules",
        coreIdea:
          "Consent is also about everyday life. It’s about how much time, attention, and emotional energy you give. It’s okay to say yes to some things and no to others, quietly or openly.",
      },
      {
        heading: "Small prompt you can use",
        coreIdea:
          "Take a moment and check in with yourself.\n\nRight now, what choice feels most mine to make?\n\nYou don’t need to act on it.\nJust noticing is enough.",
      },
    ],
    closingHeading: "",
    closingBody: [""],
  },

  "emotional-self-awareness": {
    pathLabel: "Learning Path 1: Knowing Where You Stand",
    title: "Noticing What’s Actually Going On",
    coverAlt: "Illustration about emotional self-awareness",
    introHeading: "Noticing What’s Actually Going On",
    introBody: [
      "Sometimes life moves fast and you barely notice what you feel.",
      "A quick breath, a tense shoulder, a racing thought—these are all clues.",
      "Your body and mind notice things before your brain has words for them.",
    ],
    sections: [
      {
        heading: "Pay attention to yourself",
        coreIdea:
          "Sometimes life moves fast and you barely notice what you feel. A quick breath, a tense shoulder, a racing thought—these are all clues. Your body and mind notice things before your brain has words for them.",
      },
      {
        heading: "No need to analyze",
        coreIdea:
          "You do not need to figure it all out. You do not need to label every feeling. Just noticing is enough. That awareness itself is a kind of trust.",
      },
      {
        heading: "Small moments matter",
        coreIdea:
          "Even tiny observations count. The way your chest tightens during a conversation. The way your energy drops after scrolling online. These little signals are letting you know what’s safe, what’s heavy, what feels right.",
      },
      {
        heading: "Small prompt you can use",
        coreIdea:
          "Check in with yourself gently.\n\nRight now, what is my body or mind noticing?\n\nYou do not need to write more than a word or two.\nEven this quiet attention is enough.",
      },
    ],
    closingHeading: "",
    closingBody: [""],
  },

  "who-am-i": {
    pathLabel: "Learning Path 2: What Feels Like Me",
    title: "Noticing What Feels True",
    coverAlt: "Illustration about self-discovery",
    introHeading: "Noticing What Feels True",
    introBody: [
      "You don’t need a big moment or a dramatic revelation to know yourself.",
      "It could be a thought that pops up, a small preference, or a feeling that surprises you.",
      "These little clues are all part of figuring out what feels right for you.",
    ],
    sections: [
      {
        heading: "Small signs matter",
        coreIdea:
          "You don’t need a big moment or a dramatic revelation to know yourself. It could be a thought that pops up, a small preference, or a feeling that surprises you. These little clues are all part of figuring out what feels right for you.",
      },
      {
        heading: "You don’t have to label it",
        coreIdea:
          "You do not need to define yourself with a word or a label. You do not need to explain it to anyone else. Just noticing what feels true is enough.",
      },
      {
        heading: "Trust your reactions",
        coreIdea:
          "Your reactions to people, situations, or even media are useful signals. If something makes you feel uncomfortable, bored, excited, or alive, that’s all information. You don’t need to act on it, just pay attention.",
      },
      {
        heading: "Small prompt you can use",
        coreIdea:
          "Take a moment to check in with yourself:\n\nRight now, what feels most like me?\n\nEven a single word counts.\nNoticing is enough.",
      },
    ],
    closingHeading: "",
    closingBody: [""],
  },

  "emotional-literacy": {
    pathLabel: "Learning Path 2: What Feels Like Me",
    title: "Tuning Into Your Emotions",
    coverAlt: "Illustration about emotional awareness",
    introHeading: "Tuning Into Your Emotions",
    introBody: [
      "Emotions are not instructions or problems.",
      "They are signals from your mind and body telling you what’s happening.",
      "Happy, anxious, bored, excited—none of it needs fixing right now.",
    ],
    sections: [
      {
        heading: "Feelings are signals",
        coreIdea:
          "Emotions are not instructions or problems. They are signals from your mind and body telling you what’s happening. Happy, anxious, bored, excited—none of it needs fixing right now.",
      },
      {
        heading: "You don’t have to analyze",
        coreIdea:
          "You do not need to label every feeling perfectly. You do not need to figure out why you feel it. Even noticing it is already paying attention to yourself.",
      },
      {
        heading: "Small checks help",
        coreIdea:
          "Pause for a moment. Notice where you feel it in your body. Notice if it changes when you breathe or shift your focus.\n\nThese little observations build trust with yourself.",
      },
      {
        heading: "Small prompt you can use",
        coreIdea:
          "Right now, what am I feeling in my body or mind?\n\nEven one word or a simple note is enough.\nThat’s all you need to do.",
      },
    ],
    closingHeading: "",
    closingBody: [""],
  },

  "strengthening-confidence": {
    pathLabel: "Learning Path 2: What Feels Like Me",
    title: "Quiet Confidence",
    coverAlt: "Illustration about confidence",
    introHeading: "Quiet Confidence",
    introBody: [
      "You don’t need to shout it or prove it.",
      "Confidence often lives in the little choices you make for yourself every day.",
      "Showing up, saying what you feel, noticing your limits—these are acts of confidence.",
    ],
    sections: [
      {
        heading: "Confidence is small",
        coreIdea:
          "You don’t need to shout it or prove it. Confidence often lives in the little choices you make for yourself every day. Showing up, saying what you feel, noticing your limits—these are acts of confidence.",
      },
      {
        heading: "It doesn’t need approval",
        coreIdea:
          "You do not need anyone else to recognize it. You do not need to perform or compare. Even internal acknowledgment counts.",
      },
      {
        heading: "Practice in daily life",
        coreIdea:
          "Notice when you trust your own instincts. Notice when you speak up gently. These small actions are confidence in motion.",
      },
      {
        heading: "Small prompt you can use",
        coreIdea:
          "Right now, what is one choice I made today that shows I trust myself?\n\nYou do not need to write a long answer.\nEven a word or short phrase is enough.",
      },
    ],
    closingHeading: "",
    closingBody: [""],
  },

  "self-compassion": {
    pathLabel: "Learning Path 2: What Feels Like Me",
    title: "Being Gentle With Yourself",
    coverAlt: "Illustration about self-compassion",
    introHeading: "Being Gentle With Yourself",
    introBody: [
      "Life is messy and feelings are messy too.",
      "You do not need to have it all figured out.",
      "You do not need to fix yourself before you rest or pause.",
    ],
    sections: [
      {
        heading: "You don’t need to be perfect",
        coreIdea:
          "Life is messy and feelings are messy too. You do not need to have it all figured out. You do not need to fix yourself before you rest or pause.",
      },
      {
        heading: "Small kindness counts",
        coreIdea:
          "A soft word to yourself matters more than a long self-improvement plan. A pause, a breath, a gentle reminder—these are enough.",
      },
      {
        heading: "Notice your needs",
        coreIdea:
          "Pay attention to what your mind and body need. Do you need space, a break, or just a quiet moment? Giving yourself that care is not selfish, it’s necessary.",
      },
      {
        heading: "Small prompt you can use",
        coreIdea:
          "Right now, how can I be gentle with myself for the next few minutes?\n\nEven one action, even a single thought, is enough.",
      },
    ],
    closingHeading: "",
    closingBody: [""],
  },

  "trust-building": {
    pathLabel: "Learning Path 3: Connecting Without Pressure",
    title: "Noticing Who You Can Trust",
    coverAlt: "Illustration about trust-building",
    introHeading: "Noticing Who You Can Trust",
    introBody: [
      "Sometimes people make you feel safe. Sometimes they make you tense.",
      "That gut feeling, that little instinct, is important.",
      "Trust often shows up quietly before words or actions confirm it.",
    ],
    sections: [
      {
        heading: "Pay attention to feelings",
        coreIdea:
          "Sometimes people make you feel safe. Sometimes they make you tense. That gut feeling, that little instinct, is important. Trust often shows up quietly before words or actions confirm it.",
      },
      {
        heading: "Small signs count",
        coreIdea:
          "Notice if someone listens without judging, respects your limits, or makes you feel lighter after interacting. These tiny moments are signals of trustworthiness.",
      },
      {
        heading: "You don’t need to act yet",
        coreIdea:
          "Recognizing trust doesn’t mean you have to share everything or change the relationship. It’s enough to notice and keep it in mind.",
      },
      {
        heading: "Small prompt you can use",
        coreIdea:
          "Right now, who makes me feel safe or comfortable?\n\nEven a single name or thought is enough.\nJust noticing is a step toward feeling more secure in connections.",
      },
    ],
    closingHeading: "",
    closingBody: [""],
  },

  "emotional-warmth": {
    pathLabel: "Learning Path 3: Connecting Without Pressure",
    title: "Sharing Light Moments",
    coverAlt: "Illustration about emotional warmth",
    introHeading: "Sharing Light Moments",
    introBody: [
      "Connection doesn’t have to be heavy or serious.",
      "A shared laugh, a silly story, or a random “did you see this?” can strengthen bonds quietly.",
    ],
    sections: [
      {
        heading: "Small joys matter",
        coreIdea:
          "Connection doesn’t have to be heavy or serious. A shared laugh, a silly story, or a random “did you see this?” can strengthen bonds quietly.",
      },
      {
        heading: "Play is part of trust",
        coreIdea:
          "Feeling safe enough to joke, tease lightly, or just be yourself shows trust is building. You don’t need approval or a perfect response. The point is being present together.",
      },
      {
        heading: "You don’t need to force it",
        coreIdea:
          "If you’re not feeling playful, that’s okay. Even noticing what would feel fun or light is enough.",
      },
      {
        heading: "Small prompt you can use",
        coreIdea:
          "Right now, what’s a little thing that made me smile or could make me smile?\n\nEven a word, a memory, or a tiny idea counts.\nNoticing joy is part of emotional connection.",
      },
    ],
    closingHeading: "",
    closingBody: [""],
  },

  "communicating-needs": {
    pathLabel: "Learning Path 3: Connecting Without Pressure",
    title: "Saying What You Need, Quietly",
    coverAlt: "Illustration about communicating needs",
    introHeading: "Saying What You Need, Quietly",
    introBody: [
      "You do not need to shout or justify what you want.",
      "Even small things—space, a pause, a change of topic—are valid needs.",
    ],
    sections: [
      {
        heading: "Your needs matter",
        coreIdea:
          "You do not need to shout or justify what you want. Even small things—space, a pause, a change of topic—are valid needs.",
      },
      {
        heading: "It’s okay to be subtle",
        coreIdea:
          "You can express needs without making it dramatic or confrontational. A gentle word, a short message, or even noticing it for yourself counts.",
      },
      {
        heading: "You don’t need agreement",
        coreIdea:
          "Others do not have to approve or understand right away. Your feelings and needs are still real and important.",
      },
      {
        heading: "Small prompt you can use",
        coreIdea:
          "Right now, what is one small thing I need to feel safe or comfortable?\n\nEven a word or brief note is enough.\nYou do not need to act on it yet.",
      },
    ],
    closingHeading: "",
    closingBody: [""],
  },

  "reflection-healthy-signals": {
    pathLabel: "Learning Path 3: Connecting Without Pressure",
    title: "Checking In On Connections",
    coverAlt: "Illustration about reflecting on connection signals",
    introHeading: "Checking In On Connections",
    introBody: [
      "Pay attention after spending time with someone.",
      "Do you feel lighter, understood, or drained? These feelings are signals about the quality of the connection.",
    ],
    sections: [
      {
        heading: "Notice how interactions feel",
        coreIdea:
          "Pay attention after spending time with someone. Do you feel lighter, understood, or drained? These feelings are signals about the quality of the connection.",
      },
      {
        heading: "Reflection doesn’t need action",
        coreIdea:
          "You do not need to fix the relationship. You do not need to explain your feelings to anyone else. Simply noticing is enough.",
      },
      {
        heading: "Healthy connections are reciprocal",
        coreIdea:
          "Over time, trust and warmth usually flow both ways. If a connection consistently drains or ignores your limits, that’s information, not failure.",
      },
      {
        heading: "Small prompt you can use",
        coreIdea:
          "Right now, which connections feel safe, supportive, or easy?\n\nEven one name or thought is enough.\nReflection is enough to help you navigate relationships calmly.",
      },
    ],
    closingHeading: "",
    closingBody: [""],
  },

  "desire-is-information": {
    pathLabel: "Learning Path 4: Understanding Wanting",
    title: "Wanting Is a Signal",
    coverAlt: "Illustration about understanding wanting",
    introHeading: "Wanting Is a Signal",
    introBody: [
      "Wanting something does not mean you are weak, desperate, or lacking control.",
      "It just means something inside you noticed a pull.",
      "That pull is information. Nothing more. Nothing less.",
    ],
    sections: [
      {
        heading: "Wanting is not a problem",
        coreIdea:
          "Wanting something does not mean you are weak, desperate, or lacking control. It just means something inside you noticed a pull. That pull is information. Nothing more. Nothing less.",
      },
      {
        heading: "Wanting does not mean action",
        coreIdea:
          "You can want closeness and still choose distance. You can want attention and still protect your space. A signal is not a command. You always get to pause.",
      },
      {
        heading: "Wanting changes with context",
        coreIdea:
          "Wanting often shows up stronger when you are tired, lonely, stressed, or unseen. That does not make it fake. It makes it human. Sometimes the signal is about connection. Sometimes it is about rest, safety, or feeling chosen.",
      },
      {
        heading: "Curiosity over judgment",
        coreIdea:
          "Instead of asking “why am I like this?” Try asking “what is this pointing to?” No fixing. No labeling. Just noticing.",
      },
      {
        heading: "Small prompt you can use",
        coreIdea:
          "Right now, what do I think I want, and what might that signal be pointing toward underneath?\n\nYou do not need a clear answer.\nEven a vague thought counts.",
      },
    ],
    closingHeading: "",
    closingBody: [""],
  },

  "emotional-roots-desire": {
    pathLabel: "Learning Path 4: Understanding Wanting",
    title: "Where Wanting Comes From",
    coverAlt: "Illustration about emotional roots of wanting",
    introHeading: "Where Wanting Comes From",
    introBody: [
      "What you want did not appear out of nowhere.",
      "It formed slowly, from experiences, patterns, and gaps.",
      "None of this is a flaw.",
    ],
    sections: [
      {
        heading: "Wanting is shaped, not random",
        coreIdea:
          "What you want did not appear out of nowhere. It formed slowly, from experiences, patterns, and gaps. Attention you did not get. Safety you had to earn. Affection that came with conditions. None of this is a flaw.",
      },
      {
        heading: "Wanting often reflects unmet needs",
        coreIdea:
          "If you grew up needing to be quiet, strong, or low-maintenance, your wanting might show up later as a hunger to be seen or chosen. If love felt unpredictable, wanting may cling harder when something feels warm. This is not irrational. It is learned.",
      },
      {
        heading: "Environment matters",
        coreIdea:
          "Wanting changes depending on where you are and who you are with. You might want less around people who feel safe. You might want more around people who feel distant. That contrast is information.",
      },
      {
        heading: "Wanting is not always about the person",
        coreIdea:
          "Sometimes you think you want someone, but what you actually want is: relief, comfort, reassurance, a break from holding it together. The signal uses whatever is nearby to speak.",
      },
      {
        heading: "Small prompt you can use",
        coreIdea:
          "When this wanting shows up, what does it remind me of, or when have I felt this before?\n\nNo digging.\nNo forcing memories.\nJust noticing patterns.",
      },
    ],
    closingHeading: "",
    closingBody: [""],
  },

  "healthy-vs-harmful-desire": {
    pathLabel: "Learning Path 4: Understanding Wanting",
    title: "When Wanting Feels Safe",
    coverAlt: "Illustration about safe wanting",
    introHeading: "When Wanting Feels Safe",
    introBody: [
      "Safe wanting does not rush you.",
      "Even if it is strong, it is not chaotic.",
      "It feels calm in your body.",
    ],
    sections: [
      {
        heading: "Safe wanting feels steady",
        coreIdea:
          "Safe wanting does not rush you. It does not make you anxious, small, or on edge. It feels calm in your body. Even if it is strong, it is not chaotic.",
      },
      {
        heading: "You still feel like yourself",
        coreIdea:
          "When wanting is safe, you do not disappear. Your opinions stay intact. Your boundaries do not feel embarrassing or inconvenient. You do not feel like you have to perform to keep the connection.",
      },
      {
        heading: "Choice is present",
        coreIdea:
          "Safe wanting leaves room for pause. You can say yes slowly. You can say no without fear. You can change your mind. Nothing collapses if you step back.",
      },
      {
        heading: "There is no pressure to prove",
        coreIdea:
          "You do not feel like you have to earn warmth. Affection does not feel conditional. You are allowed to exist without offering something in return.",
      },
      {
        heading: "If it does not feel safe yet",
        coreIdea:
          "That does not mean something is wrong with you. It may just mean your system is protecting you. Safety grows through consistency, not intensity.",
      },
      {
        heading: "Small prompt you can use",
        coreIdea:
          "When I imagine acting on this wanting, does my body feel calmer or tighter?\n\nBoth answers are useful.\nNeither is a judgment.",
      },
    ],
    closingHeading: "",
    closingBody: [""],
  },

  "releasing-shame-around-desire": {
    pathLabel: "Learning Path 4: Understanding Wanting",
    title: "Releasing Shame Around Wanting",
    coverAlt: "Illustration about releasing shame around wanting",
    introHeading: "Releasing Shame Around Wanting",
    introBody: [
      "Shame tells you that something is wrong with you. Wanting tells you that something is alive inside you.",
      "These two often get tangled together — but they are not the same.",
      "Feeling wanting does not mean you are doing anything wrong. It means you are human.",
    ],
    sections: [
      {
        heading: "Shame is something you learned",
        coreIdea:
          "Shame usually comes from outside: rules that were never explained, fear passed down through generations, silence instead of guidance. You were not born ashamed of your body or your feelings. Those messages were absorbed slowly, often without choice. Knowing this helps you loosen their grip.",
      },
      {
        heading: "Wanting is not a moral failure",
        coreIdea:
          "Wanting is not disobedience. It is not loss of control. It is not weakness. It is a natural response to connection, safety, imagination, and curiosity. You can experience wanting without acting on it. You can honor values and acknowledge feelings. Both can exist at the same time.",
      },
      {
        heading: "You don’t need to fight yourself",
        coreIdea:
          "Trying to crush wanting often creates more anxiety, not less. A gentler approach is noticing without panic: “This is a feeling.” “I am still in control.” “I don’t need to decide anything right now.” Softness creates safety. Safety creates clarity.",
      },
      {
        heading: "Small prompt you can use",
        coreIdea:
          "If I remove judgment for a moment, what does this feeling want me to understand?\n\nYou don’t need a perfect answer.\nEven noticing the question is enough.",
      },
    ],
    closingHeading: "",
    closingBody: [""],
  },

  "body-signals-101": {
    pathLabel: "Learning Path 5: Listening to Your Body",
    title: "What Your Body Is Saying",
    coverAlt: "Illustration about listening to body signals",
    introHeading: "What Your Body Is Saying",
    introBody: [
      "Your body often knows something before you can explain it.",
      "Tight shoulders. Shallow breathing. A heavy chest. Or the opposite. Ease. Warmth. Calm.",
      "These reactions are signals.",
    ],
    sections: [
      {
        heading: "Your body reacts before your mind",
        coreIdea:
          "Your body often knows something before you can explain it. Tight shoulders. Shallow breathing. A heavy chest. Or the opposite. Ease. Warmth. Calm. These reactions are not dramatic. They are signals.",
      },
      {
        heading: "Signals are not instructions",
        coreIdea:
          "A body response does not mean you have to do anything. It is simply information arriving early. You are allowed to pause, slow down, or stop. Listening does not equal acting.",
      },
      {
        heading: "Discomfort is not failure",
        coreIdea:
          "Feeling tense, numb, or disconnected does not mean you are broken. It usually means something does not feel safe or aligned yet. Your body is trying to protect you, not embarrass you.",
      },
      {
        heading: "Calm feels different for everyone",
        coreIdea:
          "Safety is not always excitement. Sometimes it feels boring, quiet, or neutral. If your body feels steady and you can breathe normally, that matters more than intensity.",
      },
      {
        heading: "Learning your patterns takes time",
        coreIdea:
          "You do not need perfect awareness. Noticing one small reaction is enough. This is a skill that builds slowly.",
      },
      {
        heading: "Small prompt you can use",
        coreIdea:
          "Right now, what is my body doing, and does it feel open, tense, or neutral?\n\nNo analysis.\nJust noticing.",
      },
    ],
    closingHeading: "",
    closingBody: [""],
  },

  "safety-before-sensation": {
    pathLabel: "Learning Path 5: Listening to Your Body",
    title: "Safety Comes First",
    coverAlt: "Illustration about safety coming first",
    introHeading: "Safety Comes First",
    introBody: [
      "Safety is not about being relaxed or happy.",
      "It is about whether your system feels allowed to exist without pressure.",
      "If you feel rushed, watched, or evaluated, safety is not present yet.",
    ],
    sections: [
      {
        heading: "Safety is not a mood",
        coreIdea:
          "Safety is not about being relaxed or happy. It is about whether your system feels allowed to exist without pressure. If you feel rushed, watched, or evaluated, safety is not present yet.",
      },
      {
        heading: "Safety comes before closeness",
        coreIdea:
          "Connection does not need to be earned through discomfort. If something requires you to ignore your body to keep it, it is not asking for closeness. It is asking for compliance.",
      },
      {
        heading: "Your body decides safety",
        coreIdea:
          "You do not have to justify why something feels off. If your body tightens, freezes, or goes quiet, that is enough information. You do not owe explanations for protecting yourself.",
      },
      {
        heading: "Safety can change",
        coreIdea:
          "Something can feel okay one day and not the next. That does not make you inconsistent. It makes you responsive. You are allowed to reassess at any time.",
      },
      {
        heading: "Slowing down is a valid choice",
        coreIdea:
          "Pausing is not rejection. Needing space is not leading someone on. It is self-respect in motion.",
      },
      {
        heading: "Small prompt you can use",
        coreIdea:
          "If I remove pressure from this moment, does my body soften or stay tense?\n\nBoth answers are useful.\nNeither requires action.",
      },
    ],
    closingHeading: "",
    closingBody: [""],
  },

  "staying-present-intimacy": {
    pathLabel: "Learning Path 5: Listening to Your Body",
    title: "Staying With Yourself",
    coverAlt: "Illustration about staying present with yourself",
    introHeading: "Staying With Yourself",
    introBody: [
      "Being present does not mean being available to someone else.",
      "It means staying aware of yourself while something is happening.",
      "You do not disappear to be close.",
    ],
    sections: [
      {
        heading: "Presence starts inside",
        coreIdea:
          "Being present does not mean being available to someone else. It means staying aware of yourself while something is happening. Your thoughts. Your breath. Your body. You do not disappear to be close.",
      },
      {
        heading: "You are allowed to check in",
        coreIdea:
          "You can notice shifts as they happen. A moment that felt okay can change. You are allowed to pause, speak up, or step back without explaining everything.",
      },
      {
        heading: "Disconnection is a signal",
        coreIdea:
          "If you feel numb, floaty, or far away, that is not something to push through. It often means your system is protecting you. Staying with yourself sometimes means stopping.",
      },
      {
        heading: "Presence does not require perfection",
        coreIdea:
          "You do not need to feel confident or calm at all times. You just need to remain honest with yourself. That honesty is enough.",
      },
      {
        heading: "Staying with yourself builds trust",
        coreIdea:
          "Each time you listen and respond to your own signals, your body learns that you will take care of it. That trust makes future moments feel safer.",
      },
      {
        heading: "Small prompt you can use",
        coreIdea:
          "Right now, am I still here with myself, or am I trying to get through this moment?\n\nNoticing is the work.\nNothing else is required.",
      },
    ],
    closingHeading: "",
    closingBody: [""],
  },
};

const learningData: Record<string, LearningCard[]> = {
  emotionalSafety: [
    {
      id: "basics-personal-limits",
      title: "You’re Allowed to Have Limits",
      image: image_373d3033b47c533aff0916eac5311315a5ecf32b,
      backgroundColor: "#ffd4d4",
    },
    {
      id: "recognizing-power",
      title: "When Something Feels One-Sided",
      image: image_7d30cdfece3bded11f2acdbfbda20fb75b38f78c,
      backgroundColor: "#e8d4ff",
    },
    {
      id: "consent-agency",
      title: "You Get a Say in What Happens",
      image: image_7cd7207c6e451d27462b73668e81a2605fe0efbf,
      backgroundColor: "#ffd4ba",
    },
    {
      id: "emotional-self-awareness",
      title: "Noticing What’s Actually Going On",
      image: image_0d6d7b329103448ab80ec79a3703647527e97c06,
      backgroundColor: "#d4f0ff",
    },
  ],
  selfDiscovery: [
    {
      id: "who-am-i",
      title: "Noticing What Feels True",
      image: image_b6620b076f1d1ad2bae6615cb7b61ec29b9edbc2,
      backgroundColor: "#3d3d5c",
    },
    {
      id: "emotional-literacy",
      title: "Tuning Into Your Emotions",
      image: image_5ec595a006e50c94318dd3e32afe9dee4f166adf,
      backgroundColor: "#e8f4ff",
    },
    {
      id: "strengthening-confidence",
      title: "Quiet Confidence",
      image: image_d63a626cc63ae8a566f105415dcc6fd27282867a,
      backgroundColor: "#ffe8d4",
    },
    {
      id: "self-compassion",
      title: "Being Gentle With Yourself",
      image: image_351d787908714b9aedea84f1fd178511271137f5,
      backgroundColor: "#ffe8f4",
    },
  ],
  companioning: [
    {
      id: "trust-building",
      title: "Noticing Who You Can Trust",
      image: image_2cc361e6a5851794463481c8eb79d55a587e7079,
      backgroundColor: "#ffd4e8",
    },
    {
      id: "emotional-warmth",
      title: "Sharing Light Moments",
      image: image_927766fbcab3cc595bfe0338b1de2e7282871ac2,
      backgroundColor: "#fff4d4",
    },
    {
      id: "communicating-needs",
      title: "Saying What You Need, Quietly",
      image: image_1d3456ec0ad2dbb8315e4b89bebc8c1fd3c5842f,
      backgroundColor: "#ffe8d4",
    },
    {
      id: "reflection-healthy-signals",
      title: "Checking In On Connections",
      image: image_68c6e4840f36757a74ac1c43c684852acb29ad74,
      backgroundColor: "#d4ffe8",
    },
  ],
  desireLiteracy: [
    {
      id: "desire-is-information",
      title: "Wanting Is a Signal",
      image: image_63cb250db338e361403a4ba8a530763c2e51263d,
      backgroundColor: "#d4e3ff",
    },
    {
      id: "emotional-roots-desire",
      title: "Where Wanting Comes From",
      image: image_65270573492b1033c3304e27004617a6af5583b3,
      backgroundColor: "#ffe8f0",
    },
    {
      id: "healthy-vs-harmful-desire",
      title: "When Wanting Feels Safe",
      image: image_582806b29fef064273e654afb8a68fe34642fb27,
      backgroundColor: "#e8d4ff",
    },
    {
      id: "releasing-shame-around-desire",
      title: "Releasing Shame Around Wanting",
      image: image_releasing_shame_around_wanting,
      backgroundColor: "#d4ffe8",
    },
  ],
  embodiedReadiness: [
    {
      id: "body-signals-101",
      title: "What Your Body Is Saying",
      image: image_e897824a89454a5485ba864e1f48c533196e4f3d,
      backgroundColor: "#2c475e",
    },
    {
      id: "safety-before-sensation",
      title: "Safety Comes First",
      image: image_08fb7acdb8fae6e63a1ed8e854cdb99a3e6b71b7,
      backgroundColor: "#e8ddd4",
    },
    {
      id: "staying-present-intimacy",
      title: "Staying With Yourself",
      image: image_9f9d3f2b2028ef5447fa358cad3969e9a1c885b1,
      backgroundColor: "#f4ebe4",
    },
  ],
};

const STORAGE_KEY_BOOKMARKS = "kai_bookmarked_learning_cards_v1";

interface LearnProps {
  onBack?: () => void;
}

export function Learn({ onBack }: LearnProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [bookmarkedCards, setBookmarkedCards] = useState<string[]>([]);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_BOOKMARKS);
      if (!raw) return;
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed) && parsed.every((x) => typeof x === "string")) {
        setBookmarkedCards(parsed);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_BOOKMARKS, JSON.stringify(bookmarkedCards));
    } catch {
      // ignore
    }
  }, [bookmarkedCards]);

  const toggleBookmark = (cardId: string) => {
    setBookmarkedCards((prev) =>
      prev.includes(cardId) ? prev.filter((id) => id !== cardId) : [...prev, cardId]
    );
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const flatCards = useMemo(() => Object.values(learningData).flat(), []);

  const filteredCards = useMemo(() => {
    if (!normalizedQuery) return null;
    const includes = (value: string | undefined | null) =>
      typeof value === "string" && value.toLowerCase().includes(normalizedQuery);

    const articleMatches = (article: LearningArticle | null) => {
      if (!article) return false;
      if (includes(article.title) || includes(article.introHeading) || includes(article.closingHeading)) {
        return true;
      }
      if (article.introBody.some((p) => includes(p))) return true;
      if (article.closingBody.some((p) => includes(p))) return true;
      return article.sections.some((s) => includes(s.heading) || includes(s.coreIdea));
    };

    return flatCards.filter((c) => {
      if (includes(c.title)) return true;
      const article = learningArticles[c.id] ?? null;
      return articleMatches(article);
    });
  }, [flatCards, normalizedQuery]);

  const selectedCard = useMemo(
    () => (selectedCardId ? flatCards.find((c) => c.id === selectedCardId) ?? null : null),
    [flatCards, selectedCardId]
  );

  const selectedArticle = selectedCard ? learningArticles[selectedCard.id] ?? null : null;

  return (
    <div className="flex-1 overflow-y-auto bg-kai-bg">
      <div className="bg-kai-surface border-b border-kai-divider px-4 py-3 flex items-center gap-3 sticky top-0 z-10">
        <button
          onClick={selectedCardId ? () => setSelectedCardId(null) : onBack}
          className="p-2 -ml-2 hover:bg-kai-surface-secondary rounded-[10px] transition-colors"
          aria-label={selectedCardId ? "Back to learning" : "Back"}
          type="button"
        >
          <ArrowLeft size={20} className="text-kai-text-primary" />
        </button>

        {selectedCardId ? (
          <div className="flex-1">
            <p className="text-[15px] font-semibold text-kai-text-primary leading-none">
              Learning
            </p>
            <p className="text-[13px] text-kai-text-tertiary mt-1 leading-none truncate">
              {selectedArticle?.title ?? selectedCard?.title}
            </p>
          </div>
        ) : (
          <div className="flex-1 relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-kai-text-tertiary"
              size={18}
            />
            <input
              type="text"
              placeholder="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-kai-surface-tertiary rounded-[10px] text-[15px] text-kai-text-primary placeholder:text-kai-text-tertiary focus:outline-none focus:bg-kai-surface focus:ring-1 focus:ring-kai-accent-primary/30 transition-all"
            />
          </div>
        )}
      </div>

      {selectedCardId && selectedCard ? (
        <div className="px-4 py-5 pb-12">
          {selectedArticle ? (
            <LearningArticleView card={selectedCard} article={selectedArticle} />
          ) : (
            <div className="rounded-[16px] border border-kai-divider bg-kai-surface p-5">
              <p className="text-[15px] text-kai-text-secondary leading-[1.6]">
                This article is coming soon.
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="px-4 py-6 space-y-8 pb-12">
          {filteredCards ? (
            <section>
              <h2 className="text-[17px] font-semibold text-kai-text-primary mb-4 px-1">
                Results
              </h2>

              {filteredCards.length === 0 ? (
                <div className="rounded-[16px] border border-kai-divider bg-kai-surface px-5 py-6">
                  <p className="text-[15px] text-kai-text-secondary leading-[1.6]">
                    Nothing matched that search.
                  </p>
                  <p className="mt-2 text-[14px] text-kai-text-tertiary leading-[1.6]">
                    Try a shorter phrase, like “boundaries” or “wanting”.
                  </p>
                </div>
              ) : (
                <div className="flex flex-wrap gap-3">
                  {filteredCards.map((card) => (
                    <LearningCardTile
                      key={card.id}
                      card={card}
                      isBookmarked={bookmarkedCards.includes(card.id)}
                      onBookmark={() => toggleBookmark(card.id)}
                      onOpen={() => setSelectedCardId(card.id)}
                    />
                  ))}
                </div>
              )}
            </section>
          ) : (
            <>
              <Section
                title="Knowing Where You Stand"
                cards={learningData.emotionalSafety}
                bookmarkedCards={bookmarkedCards}
                onToggleBookmark={toggleBookmark}
                onOpenCard={setSelectedCardId}
              />

              <Section
                title="What Feels Like Me"
                cards={learningData.selfDiscovery}
                bookmarkedCards={bookmarkedCards}
                onToggleBookmark={toggleBookmark}
                onOpenCard={setSelectedCardId}
              />

              <Section
                title="Connecting Without Pressure"
                cards={learningData.companioning}
                bookmarkedCards={bookmarkedCards}
                onToggleBookmark={toggleBookmark}
                onOpenCard={setSelectedCardId}
              />

              <Section
                title="Understanding Wanting"
                cards={learningData.desireLiteracy}
                bookmarkedCards={bookmarkedCards}
                onToggleBookmark={toggleBookmark}
                onOpenCard={setSelectedCardId}
              />

              <Section
                title="Listening to Your Body"
                cards={learningData.embodiedReadiness}
                bookmarkedCards={bookmarkedCards}
                onToggleBookmark={toggleBookmark}
                onOpenCard={setSelectedCardId}
              />
            </>
          )}
        </div>
      )}
    </div>
  );
}

function Section({
  title,
  cards,
  bookmarkedCards,
  onToggleBookmark,
  onOpenCard,
}: {
  title: string;
  cards: LearningCard[];
  bookmarkedCards: string[];
  onToggleBookmark: (id: string) => void;
  onOpenCard: (id: string) => void;
}) {
  return (
    <section>
      <h2 className="text-[17px] font-semibold text-kai-text-primary mb-4 px-1">{title}</h2>
      <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
        {cards.map((card) => (
          <LearningCardTile
            key={card.id}
            card={card}
            isBookmarked={bookmarkedCards.includes(card.id)}
            onBookmark={() => onToggleBookmark(card.id)}
            onOpen={() => onOpenCard(card.id)}
          />
        ))}
      </div>
    </section>
  );
}

function LearningCardTile({
  card,
  isBookmarked,
  onBookmark,
  onOpen,
}: {
  card: LearningCard;
  isBookmarked: boolean;
  onBookmark: () => void;
  onOpen: () => void;
}) {
  const BookmarkIcon = isBookmarked ? BookmarkCheck : Bookmark;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen();
        }
      }}
      className="flex-shrink-0 w-[163px] h-[202px] rounded-[16px] overflow-hidden relative transition-all hover:scale-[1.02] text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-kai-accent-primary/30"
      style={{ boxShadow: "0px 2px 4px rgba(0,0,0,0.08)" }}
      aria-label={card.title}
    >
      <div className="w-full h-full absolute inset-0" style={{ backgroundColor: card.backgroundColor }}>
        <ImageWithFallback
          src={card.image}
          alt={card.title}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onBookmark();
        }}
        aria-label={isBookmarked ? "Remove bookmark" : "Bookmark"}
        className="absolute top-2 right-2 p-2 rounded-[12px] bg-kai-surface/80 backdrop-blur border border-kai-divider hover:bg-kai-surface transition-colors"
      >
        <BookmarkIcon size={16} className="text-kai-text-primary" />
      </button>

      <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-kai-ink/70 via-kai-ink/50 to-transparent">
        <h3 className="text-[13px] font-medium text-kai-inverse leading-[1.4]">{card.title}</h3>
      </div>
    </div>
  );
}

function LearningArticleView({
  card,
  article,
}: {
  card: LearningCard;
  article: LearningArticle;
}) {
  return (
    <article className="space-y-5">
      <header className="rounded-[16px] overflow-hidden border border-kai-divider bg-kai-surface">
        <div className="relative h-[220px]" style={{ backgroundColor: card.backgroundColor }}>
          <ImageWithFallback
            src={card.image}
            alt={article.coverAlt}
            className="w-full h-full object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-kai-ink/70 via-kai-ink/35 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <p className="text-[12px] text-kai-inverse/80">{article.pathLabel}</p>
            <h1 className="mt-1 text-[20px] font-semibold text-kai-inverse leading-[1.15]">
              {article.title}
            </h1>
          </div>
        </div>
      </header>

      <section className="rounded-[16px] border border-kai-divider bg-kai-surface p-5">
        <h2 className="text-[16px] font-semibold text-kai-text-primary">{article.introHeading}</h2>
        <div className="mt-3 space-y-3">
          {article.introBody.map((p, idx) => (
            <p key={idx} className="text-[15px] text-kai-text-secondary leading-[1.7]">
              {p}
            </p>
          ))}
        </div>
      </section>

      {article.sections.map((s) => (
        <section key={s.heading} className="rounded-[16px] border border-kai-divider bg-kai-surface p-5">
          <h2 className="text-[16px] font-semibold text-kai-text-primary">{s.heading}</h2>

          {s.coreIdea ? (
            <p className="mt-3 text-[15px] text-kai-text-secondary leading-[1.7]">{s.coreIdea}</p>
          ) : null}

          {s.bullets?.length ? (
            <>
              <h3 className="mt-4 text-[13px] font-semibold text-kai-text-primary">Key steps</h3>
              <ul className="mt-2 space-y-2 pl-5 list-disc text-[15px] text-kai-text-secondary leading-[1.7]">
                {s.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </>
          ) : null}

          {s.actions?.length ? (
            <>
              <h3 className="mt-4 text-[13px] font-semibold text-kai-text-primary">Actions to take</h3>
              <ul className="mt-2 space-y-2 pl-5 list-disc text-[15px] text-kai-text-secondary leading-[1.7]">
                {s.actions.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </>
          ) : null}
        </section>
      ))}

      {article.closingHeading.trim() || article.closingBody.some((p) => p.trim()) ? (
        <section className="rounded-[16px] border border-kai-divider bg-kai-surface p-5">
          <h2 className="text-[16px] font-semibold text-kai-text-primary">{article.closingHeading}</h2>
          <div className="mt-3 space-y-3">
            {article.closingBody.map((p, idx) => (
              <p key={idx} className="text-[15px] text-kai-text-secondary leading-[1.7]">
                {p}
              </p>
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}
