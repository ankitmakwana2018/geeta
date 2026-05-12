// Hindu Festival Calendar Data — 2025–2026
// Each festival maps to one or more shlok IDs from the SHLOKAS array

export interface Festival {
  id: string;
  name: string;
  date: string; // ISO 8601 YYYY-MM-DD
  description: string;
  significance: string;
  shlokIds: string[]; // IDs from SHLOKAS array
  color: string; // Tailwind-compatible gradient class fragment
  emoji: string;
}

export const FESTIVALS: Festival[] = [
  {
    id: "makar-sankranti-2025",
    name: "Makar Sankranti",
    date: "2025-01-14",
    description: "The harvest festival marking the sun's entry into Capricorn.",
    significance: "Sun worship, charity, kite flying, sesame sweets.",
    shlokIds: ["gita-3-16"],
    color: "from-amber-400 to-orange-500",
    emoji: "☀️",
  },
  {
    id: "basant-panchami-2025",
    name: "Basant Panchami",
    date: "2025-02-02",
    description: "Festival celebrating goddess Saraswati and the arrival of spring.",
    significance: "Worship of Saraswati, learning, arts and wisdom.",
    shlokIds: ["gita-10-1"],
    color: "from-yellow-300 to-yellow-500",
    emoji: "🌸",
  },
  {
    id: "maha-shivratri-2025",
    name: "Maha Shivratri",
    date: "2025-02-26",
    description: "The great night of Lord Shiva — celebrated with fasting and night-long vigils.",
    significance: "Meditation, devotion to Shiva, spiritual liberation.",
    shlokIds: ["gita-8-5"],
    color: "from-indigo-500 to-purple-700",
    emoji: "🕉️",
  },
  {
    id: "holi-2025",
    name: "Holi",
    date: "2025-03-14",
    description: "Festival of colors celebrating the triumph of good over evil.",
    significance: "Joy, forgiveness, the story of Prahlad and Holika.",
    shlokIds: ["gita-4-7"],
    color: "from-pink-400 to-purple-500",
    emoji: "🎨",
  },
  {
    id: "gudi-padwa-2025",
    name: "Gudi Padwa",
    date: "2025-03-30",
    description: "Maharashtrian New Year — beginning of the Hindu Lunar calendar.",
    significance: "New beginnings, erecting the Gudi flag, prosperity.",
    shlokIds: ["gita-2-14"],
    color: "from-green-400 to-teal-500",
    emoji: "🪔",
  },
  {
    id: "ram-navami-2025",
    name: "Ram Navami",
    date: "2025-04-06",
    description: "Birth anniversary of Lord Ram, the seventh avatar of Vishnu.",
    significance: "Recitation of Ramayana, fasting, devotion.",
    shlokIds: ["ramayan-1-1"],
    color: "from-blue-400 to-cyan-500",
    emoji: "🏹",
  },
  {
    id: "hanuman-jayanti-2025",
    name: "Hanuman Jayanti",
    date: "2025-04-12",
    description: "Birth anniversary of Lord Hanuman, the epitome of devotion and strength.",
    significance: "Strength, devotion, reading the Hanuman Chalisa.",
    shlokIds: ["gita-12-2"],
    color: "from-orange-400 to-red-500",
    emoji: "🐒",
  },
  {
    id: "akshaya-tritiya-2025",
    name: "Akshaya Tritiya",
    date: "2025-04-30",
    description: "An auspicious day symbolizing eternal prosperity and fortune.",
    significance: "Charity, buying gold, new ventures, Parshuram Jayanti.",
    shlokIds: ["gita-3-12"],
    color: "from-yellow-400 to-amber-600",
    emoji: "✨",
  },
  {
    id: "guru-purnima-2025",
    name: "Guru Purnima",
    date: "2025-07-10",
    description: "A day to honor one's guru and the tradition of spiritual lineage.",
    significance: "Gratitude to teachers, meditation, devotion.",
    shlokIds: ["gita-4-34"],
    color: "from-amber-300 to-orange-400",
    emoji: "🙏",
  },
  {
    id: "nag-panchami-2025",
    name: "Nag Panchami",
    date: "2025-07-29",
    description: "Worship of the sacred serpent (Nag) for protection and blessings.",
    significance: "Serpent worship, protection from evil, monsoon festival.",
    shlokIds: ["gita-10-28"],
    color: "from-green-500 to-emerald-700",
    emoji: "🐍",
  },
  {
    id: "raksha-bandhan-2025",
    name: "Raksha Bandhan",
    date: "2025-08-09",
    description: "The bond between siblings — sisters tie a protective thread on brothers.",
    significance: "Sibling love, protection, affection.",
    shlokIds: ["gita-3-16"],
    color: "from-rose-400 to-pink-600",
    emoji: "🧡",
  },
  {
    id: "janmashtami-2025",
    name: "Janmashtami",
    date: "2025-08-16",
    description: "Birth anniversary of Lord Krishna — the divine teacher of the Gita.",
    significance: "Midnight celebrations, Dahi Handi, fasting, devotion.",
    shlokIds: ["gita-4-7", "gita-4-8"],
    color: "from-blue-500 to-indigo-700",
    emoji: "🦚",
  },
  {
    id: "ganesh-chaturthi-2025",
    name: "Ganesh Chaturthi",
    date: "2025-08-27",
    description: "10-day festival celebrating the birth of Lord Ganesha.",
    significance: "New beginnings, obstacle removal, wisdom.",
    shlokIds: ["gita-2-47"],
    color: "from-orange-400 to-yellow-500",
    emoji: "🐘",
  },
  {
    id: "navratri-2025",
    name: "Navratri",
    date: "2025-10-02",
    description: "Nine nights celebrating the nine forms of Goddess Durga.",
    significance: "Fasting, Garba dance, worship of Shakti.",
    shlokIds: ["gita-9-22"],
    color: "from-red-500 to-pink-600",
    emoji: "🪷",
  },
  {
    id: "dussehra-2025",
    name: "Dussehra / Vijayadashami",
    date: "2025-10-02",
    description: "Triumph of Lord Ram over Ravana — victory of dharma over adharma.",
    significance: "Rama Lila plays, burning of Ravana effigies.",
    shlokIds: ["gita-4-7", "ramayan-1-1"],
    color: "from-orange-500 to-red-600",
    emoji: "🏹",
  },
  {
    id: "diwali-2025",
    name: "Diwali",
    date: "2025-10-20",
    description: "Festival of lights — celebrates the return of Lord Ram to Ayodhya.",
    significance: "Lakshmi Puja, fireworks, diyas, sweets, new beginnings.",
    shlokIds: ["gita-2-20"],
    color: "from-yellow-400 to-orange-500",
    emoji: "🪔",
  },
  {
    id: "bhai-dooj-2025",
    name: "Bhai Dooj",
    date: "2025-10-24",
    description: "A festival celebrating the sibling bond, especially brother-sister.",
    significance: "Sisters pray for their brothers' long lives.",
    shlokIds: ["gita-3-16"],
    color: "from-purple-400 to-violet-600",
    emoji: "🌺",
  },
  {
    id: "tulsi-vivah-2025",
    name: "Tulsi Vivah",
    date: "2025-11-05",
    description: "Ceremonial marriage of the Tulsi plant to Lord Vishnu.",
    significance: "Marks the beginning of the Hindu wedding season.",
    shlokIds: ["gita-9-26"],
    color: "from-green-400 to-emerald-600",
    emoji: "🌿",
  },
  {
    id: "kartik-purnima-2025",
    name: "Kartik Purnima",
    date: "2025-11-05",
    description: "The full moon of Kartik — one of the holiest days in the Hindu calendar.",
    significance: "Bathing in holy rivers, lamps on rivers, Vishnu worship.",
    shlokIds: ["gita-10-21"],
    color: "from-blue-300 to-cyan-400",
    emoji: "🌕",
  },
  {
    id: "gita-jayanti-2025",
    name: "Gita Jayanti",
    date: "2025-12-01",
    description: "Anniversary of the day Lord Krishna revealed the Bhagavad Gita to Arjuna.",
    significance: "Reading the Gita, meditation, Gita recitation programs.",
    shlokIds: ["gita-2-47", "gita-4-7", "gita-18-66"],
    color: "from-violet-500 to-purple-700",
    emoji: "📖",
  },
  {
    id: "makar-sankranti-2026",
    name: "Makar Sankranti",
    date: "2026-01-14",
    description: "The harvest festival marking the sun's entry into Capricorn.",
    significance: "Sun worship, charity, kite flying, sesame sweets.",
    shlokIds: ["gita-3-16"],
    color: "from-amber-400 to-orange-500",
    emoji: "☀️",
  },
  {
    id: "maha-shivratri-2026",
    name: "Maha Shivratri",
    date: "2026-02-15",
    description: "The great night of Lord Shiva — celebrated with fasting and night-long vigils.",
    significance: "Meditation, devotion to Shiva, spiritual liberation.",
    shlokIds: ["gita-8-5"],
    color: "from-indigo-500 to-purple-700",
    emoji: "🕉️",
  },
  {
    id: "holi-2026",
    name: "Holi",
    date: "2026-03-03",
    description: "Festival of colors celebrating the triumph of good over evil.",
    significance: "Joy, forgiveness, the story of Prahlad and Holika.",
    shlokIds: ["gita-4-7"],
    color: "from-pink-400 to-purple-500",
    emoji: "🎨",
  },
  {
    id: "ram-navami-2026",
    name: "Ram Navami",
    date: "2026-03-27",
    description: "Birth anniversary of Lord Ram, the seventh avatar of Vishnu.",
    significance: "Recitation of Ramayana, fasting, devotion.",
    shlokIds: ["ramayan-1-1"],
    color: "from-blue-400 to-cyan-500",
    emoji: "🏹",
  },
  {
    id: "janmashtami-2026",
    name: "Janmashtami",
    date: "2026-08-05",
    description: "Birth anniversary of Lord Krishna — the divine teacher of the Gita.",
    significance: "Midnight celebrations, Dahi Handi, fasting, devotion.",
    shlokIds: ["gita-4-7", "gita-4-8"],
    color: "from-blue-500 to-indigo-700",
    emoji: "🦚",
  },
];

export function getTodaysFestival(): Festival | null {
  const today = new Date().toISOString().split("T")[0];
  return FESTIVALS.find((f) => f.date === today) ?? null;
}

export function getUpcomingFestivals(days = 30): Festival[] {
  const now = new Date();
  const future = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
  return FESTIVALS.filter((f) => {
    const d = new Date(f.date);
    return d >= now && d <= future;
  }).sort((a, b) => a.date.localeCompare(b.date));
}

export function getFestivalsInMonth(year: number, month: number): Festival[] {
  // month is 1-indexed
  const prefix = `${year}-${String(month).padStart(2, "0")}`;
  return FESTIVALS.filter((f) => f.date.startsWith(prefix));
}
