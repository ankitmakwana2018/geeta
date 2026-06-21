import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useRef, useCallback } from "react";
import { saveAudio, loadAudio } from "@/lib/audioDB";
import { summarizeShlok, generateDailyTip } from "@/lib/huggingface";
import { FESTIVALS, getTodaysFestival, getUpcomingFestivals, getFestivalsInMonth, type Festival } from "@/data/festivals";
import { PhoneFrame } from "@/components/PhoneFrame";
import { MandalaIcon, OmSymbol } from "@/components/MandalaIcon";
import bgSunrise from "@/assets/bg-sunrise.jpg";
import bgLotus from "@/assets/bg-lotus.jpg";
import bgDiya from "@/assets/bg-diya.jpg";
import bgTemple from "@/assets/bg-temple.jpg";
import {
  Home,
  BookOpen,
  Heart,
  Settings,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Share2,
  Bookmark,
  Languages,
  Volume2,
  ChevronRight,
  Search,
  Moon,
  Sun,
  Bell,
  ChevronDown,
  Flame,
  Type,
  Wifi,
  WifiOff,
  Lock,
  ArrowLeft,
  MoreHorizontal,
  Trash2,
  RefreshCw,
  Repeat,
  Upload,
  CalendarDays,
  Sparkles,
  ChevronLeft,
  ChevronUp,
  BellOff,
  Loader2,
  WifiOff as WifiOffIcon,
  Check,
  X,
} from "lucide-react";

function useStickyState<T>(
  defaultValue: T,
  key: string,
): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    try {
      const stickyValue = window.localStorage.getItem(key);
      return stickyValue !== null ? JSON.parse(stickyValue) : defaultValue;
    } catch {
      return defaultValue;
    }
  });
  useEffect(() => {
    window.localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue];
}

type TabId = "home" | "library" | "favorites" | "settings" | "calendar";

type Shlok = {
  id: string;
  book: string;
  ref: string;
  chapter: string;
  sanskrit: string;
  english: string;
  hindi: string;
  marathi: string;
  gujarati: string;
  tamil: string;
  bg: string;
  mood: string;
};

const SHLOKAS: Shlok[] = [
  // GITA
  {
    id: "gita-2-47",
    book: "Bhagavad Gita",
    ref: "Chapter 2 · Verse 47",
    chapter: "Karma Yoga",
    sanskrit: "कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥",
    english: "You have the right to perform your actions, but never to the fruits of your actions.",
    hindi: "कर्म करने में ही तुम्हारा अधिकार है, फलों में कभी नहीं।",
    marathi: "कर्म करण्यातच तुझा अधिकार आहे, फळांमध्ये कधीही नाही.",
    gujarati: "તમારો અધિકાર ફક્ત કર્મ કરવામાં છે, ફળમાં ક્યારેય નહીં.",
    tamil: "செயலைச் செய்ய மட்டுமே உனக்கு உரிமை உண்டு, அதன் பலன்களில் இல்லை.",
    bg: bgSunrise,
    mood: "Dawn of Duty",
  },
  {
    id: "gita-6-5",
    book: "Bhagavad Gita",
    ref: "Chapter 6 · Verse 5",
    chapter: "Dhyana Yoga",
    sanskrit: "उद्धरेदात्मनात्मानं नात्मानमवसादयेत्।\nआत्मैव ह्यात्मनो बन्धुरात्मैव रिपुरात्मनः॥",
    english:
      "Lift yourself by your own self; do not let yourself fall. The self alone is the friend of the self.",
    hindi: "मनुष्य को चाहिए कि वह अपने मन की सहायता से अपना उद्धार करे।",
    marathi: "माणसाने स्वतःच्या मनाच्या साहाय्याने स्वतःचा उद्धार करावा.",
    gujarati: "માણસે પોતાના મનની મદદથી પોતાનો ઉદ્ધાર કરવો જોઈએ.",
    tamil: "ஒருவன் தன்னைத் தானே உயர்த்திக் கொள்ள வேண்டும்.",
    bg: bgLotus,
    mood: "Stillness Within",
  },
  {
    id: "gita-4-7",
    book: "Bhagavad Gita",
    ref: "Chapter 4 · Verse 7",
    chapter: "Jnana Yoga",
    sanskrit: "यदा यदा हि धर्मस्य ग्लानिर्भवति भारत।\nअभ्युत्थानमधर्मस्य तदात्मानं सृजाम्यहम्॥",
    english: "Whenever there is a decline in righteousness, I manifest myself, O Bharata.",
    hindi: "हे भरतवंशी! जब-जब धर्म की हानि होती है, तब-तब मैं अवतार लेता हूँ।",
    marathi: "हे भरतवंशा! जेव्हा जेव्हा धर्माची हानी होते, तेव्हा तेव्हा मी अवतार घेतो.",
    gujarati: "હે ભારત! જ્યારે પણ ધર્મનો નાશ થાય છે, ત્યારે હું પ્રગટ થાઉં છું.",
    tamil: "எப்போதெல்லாம் தர்மம் அழிகிறதோ, அப்போதெல்லாம் நான் அவதரிக்கிறேன்.",
    bg: bgDiya,
    mood: "Sacred Flame",
  },
  {
    id: "gita-18-66",
    book: "Bhagavad Gita",
    ref: "Chapter 18 · Verse 66",
    chapter: "Moksha Yoga",
    sanskrit:
      "सर्वधर्मान्परित्यज्य मामेकं शरणं व्रज।\nअहं त्वा सर्वपापेभ्यो मोक्षयिष्यामि मा शुचः॥",
    english:
      "Abandon all varieties of dharma and surrender unto Me alone. I shall liberate you from all sins.",
    hindi: "सभी धर्मों को त्याग कर केवल मेरी शरण में आ जाओ।",
    marathi: "सर्व धर्मांचा त्याग करून केवळ मला शरण ये.",
    gujarati: "બધા ધર્મો છોડીને માત્ર મારા શરણે આવો.",
    tamil: "எல்லா தர்மங்களையும் விட்டுவிட்டு என்னையே சரணடை.",
    bg: bgTemple,
    mood: "Surrender",
  },
  // RAMAYAN
  {
    id: "ramayan-1-1",
    book: "Ramayan",
    ref: "Bala Kanda · 1.1",
    chapter: "Invocation",
    sanskrit: "वर्णानामर्थसङ्घानां रसानां छन्दसामपि।\nमङ्गलानां च कर्तारौ वन्दे वाणीविनायकौ॥",
    english:
      "I bow to Saraswati and Ganesha, the creators of letters, words, sentiments, meters, and blessings.",
    hindi:
      "अक्षरों, अर्थों के समूहों, रसों, छन्दों और मंगलों को करने वाली सरस्वती और गणेशजी की मैं वंदना करता हूँ।",
    marathi:
      "अक्षरांच्या, अर्थांच्या समूहांच्या, रसांच्या, छंदांच्या आणि मंगलांच्या कर्त्या सरस्वती आणि गणेश यांना मी वंदन करतो.",
    gujarati:
      "અક્ષરોના, અર્થોના સમૂહોના, રસોના, છંદોના અને મંગલોના કર્તા સરસ્વતી અને ગણેશજીને હું વંદન કરું છું.",
    tamil:
      "எழுத்துக்கள், பொருள்களின் தொகுப்புகள், சுவைகள், சந்தங்கள் மற்றும் மங்களங்களைச் செய்யும் சரஸ்வதி மற்றும் விநாயகரை நான் வணங்குகிறேன்.",
    bg: bgSunrise,
    mood: "Auspicious Beginnings",
  },
  {
    id: "ramayan-2-15",
    book: "Ramayan",
    ref: "Bala Kanda · 2.15",
    chapter: "The Curse",
    sanskrit: "मा निषाद प्रतिष्ठां त्वमगमः शाश्वतीः समाः।\nयत्क्रौञ्चमिथुनादेकमवधीः काममोहितम्॥",
    english:
      "O hunter, you will find no rest for the long years of eternity, for you killed a bird in love.",
    hindi:
      "हे निषाद! तुझे अनंत काल तक शांति न मिले, क्योंकि तूने क्रौंच पक्षी के जोड़े में से एक को मार डाला।",
    marathi:
      "हे निषाद! तुला अनंत काळापर्यंत शांती मिळू नये, कारण तू क्रौंच पक्ष्यांच्या जोडप्यातील एकाला मारलेस.",
    gujarati:
      "હે નિષાદ! તને અનંત કાળ સુધી શાંતિ منف મળે, કારણ કે તેં ક્રૌંચ પક્ષીના જોડામાંથી એકને મારી નાખ્યો.",
    tamil:
      "வேடனே! உனக்கு நிரந்தர அமைதி கிடைக்காது, ஏனென்றால் நீ காதல் வசப்பட்ட ஒரு பறவையைக் கொன்றாய்.",
    bg: bgLotus,
    mood: "Compassion",
  },
  {
    id: "ramayan-6-1",
    book: "Ramayan",
    ref: "Yuddha Kanda",
    chapter: "Duty",
    sanskrit: "जननी जन्मभूमिश्च स्वर्गादपि गरीयसी।",
    english: "Mother and motherland are superior even to heaven.",
    hindi: "माता और जन्मभूमि स्वर्ग से भी बढ़कर हैं।",
    marathi: "माता आणि जन्मभूमी स्वर्गापेक्षाही श्रेष्ठ आहेत.",
    gujarati: "માતા અને જન્મભૂમિ સ્વર્ગ કરતાં પણ મહાન છે.",
    tamil: "தாயும் தாய்நாடும் சொர்க்கத்தை விட உயர்ந்தவை.",
    bg: bgTemple,
    mood: "Patriotism",
  },
  {
    id: "ramayan-4-1",
    book: "Ramayan",
    ref: "Kishkindha Kanda",
    chapter: "Enthusiasm",
    sanskrit:
      "उत्साहो बलवान् आर्य नास्त्युत्साहात्परं बलम्।\nसोत्साहस्य लोकेषु न किंचिदपि दुर्लभम्॥",
    english:
      "O noble one, enthusiasm is powerful; there is no strength greater than enthusiasm. Nothing is unattainable for an enthusiastic person.",
    hindi:
      "हे आर्य! उत्साह बहुत बलवान होता है, उत्साह से बढ़कर कोई बल नहीं है। उत्साहित व्यक्ति के लिए संसार में कुछ भी दुर्लभ नहीं है।",
    marathi:
      "हे आर्य! उत्साह अत्यंत बलवान आहे, उत्साहापेक्षा कोणतेही मोठे बळ नाही. उत्साही माणसाला जगात काहीही दुर्लभ नाही.",
    gujarati:
      "હે આર્ય! ઉત્સાહ ખૂબ બળવાન છે, ઉત્સાહથી મોટું કોઈ બળ નથી. ઉત્સાહી વ્યક્તિ માટે દુનિયામાં કંઈ પણ દુર્લભ નથી.",
    tamil:
      "ஐயா! ஆர்வம் மிகவும் வலிமையானது, ஆர்வத்தை விட பெரிய பலம் இல்லை. ஆர்வமுள்ள ஒருவருக்கு உலகில் எதுவும் கடினமல்ல.",
    bg: bgDiya,
    mood: "Unstoppable Will",
  },
  // MAHABHARAT
  {
    id: "mahabharat-6-1",
    book: "Mahabharat",
    ref: "Bhishma Parva",
    chapter: "Righteousness",
    sanskrit: "यतो धर्मस्ततो जयः।",
    english: "Where there is Dharma, there is victory.",
    hindi: "जहाँ धर्म है, वहाँ विजय है।",
    marathi: "जिथे धर्म आहे, तिथे विजय आहे.",
    gujarati: "જ્યાં ધર્મ છે, ત્યાં વિજય છે.",
    tamil: "எங்கே தர்மம் இருக்கிறதோ, அங்கே வெற்றி இருக்கிறது.",
    bg: bgLotus,
    mood: "Victory of Truth",
  },
  {
    id: "mahabharat-12-1",
    book: "Mahabharat",
    ref: "Shanti Parva",
    chapter: "Peace",
    sanskrit: "अहिंसा परमो धर्मः।",
    english: "Non-violence is the ultimate dharma.",
    hindi: "अहिंसा परम धर्म है।",
    marathi: "अहिंसा हा परम धर्म आहे.",
    gujarati: "અહિંસા પરમ ધર્મ છે.",
    tamil: "அகிம்சை தான் மிக உயர்ந்த தர்மம்.",
    bg: bgTemple,
    mood: "Inner Peace",
  },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Divine Gita — Daily Shloka, Meaning & Audio" },
      {
        name: "description",
        content:
          "A peaceful spiritual app delivering daily Bhagavad Gita shlokas with meanings, translations, and calming audio narration.",
      },
    ],
  }),
  component: Index,
});

const TabBar = ({ active, onChange }: { active: TabId; onChange?: (t: TabId) => void }) => {
  const tabs: { id: TabId; icon: typeof Home; label: string }[] = [
    { id: "home", icon: Home, label: "Home" },
    { id: "library", icon: BookOpen, label: "Library" },
    { id: "calendar", icon: CalendarDays, label: "Calendar" },
    { id: "favorites", icon: Heart, label: "Favorites" },
    { id: "settings", icon: Settings, label: "Settings" },
  ];
  return (
    <div className="absolute bottom-0 inset-x-0 bg-card/95 backdrop-blur-xl border-t border-border px-2 pt-2 pb-5 flex items-center justify-around z-30">
      {tabs.map((t) => {
        const Icon = t.icon;
        const isActive = active === t.id;
        return (
          <button
            key={t.id}
            onClick={() => onChange?.(t.id)}
            className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-colors ${isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}
          >
            <div
              className={`p-1.5 rounded-lg transition-all ${isActive ? "bg-primary/10 scale-110" : ""}`}
            >
              <Icon className="w-4 h-4" strokeWidth={isActive ? 2.4 : 1.8} />
            </div>
            <span className="text-[9px] font-medium">{t.label}</span>
          </button>
        );
      })}
    </div>
  );
};

const StatusBar = () => (
  <div className="flex items-center justify-between px-6 pt-3 text-[10px] font-semibold text-foreground/80">
    <span>9:41</span>
    <div className="flex items-center gap-1">
      <span>•••</span>
      <Wifi className="w-3 h-3" />
    </div>
  </div>
);

// 1. HOME SCREEN
function HomeScreen({
  onTab,
  shlok,
  index,
  onCycle,
  onAction,
  isFavorite,
  onToggleFavorite,
  time,
  lockScreen,
  onToggleLockScreen,
  todayFestival,
  onOpenCalendar,
  hfApiKey,
  dailyTip,
  streak,
}: {
  onTab?: (t: TabId) => void;
  shlok: Shlok;
  index: number;
  onCycle: () => void;
  onAction?: (a: string) => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  time: string;
  lockScreen: boolean;
  onToggleLockScreen: () => void;
  todayFestival: Festival | null;
  onOpenCalendar: () => void;
  hfApiKey: string;
  dailyTip: string;
  streak: number;
}) {
  return (
    <div className="relative h-full flex flex-col overflow-hidden">
      {SHLOKAS.map((s, i) => (
        <div
          key={i}
          className="absolute inset-0 transition-opacity duration-1000 ease-in-out"
          style={{
            backgroundImage: `url(${s.bg})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            opacity: i === index ? 1 : 0,
          }}
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-b from-background/55 via-background/75 to-background/95 backdrop-blur-[2px]" />

      <div className="relative z-10 flex flex-col h-full">
        <StatusBar />
        <div className="px-5 pt-3 pb-2 flex items-center justify-between">
          <div>
            <p className="text-[11px] text-muted-foreground">Namaste, Aarav</p>
            <h2 className="font-serif-display text-lg text-foreground">{shlok.mood} 🪔</h2>
          </div>
          <div className="flex items-center gap-1.5">
            {todayFestival && (
              <button
                onClick={onOpenCalendar}
                className="bg-card/70 backdrop-blur px-2 py-1 rounded-full border border-border/60 flex items-center gap-1 hover:bg-muted/50 transition"
              >
                <span className="text-sm">{todayFestival.emoji}</span>
                <span className="text-[9px] font-semibold text-sacred max-w-[60px] truncate">{todayFestival.name}</span>
              </button>
            )}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite();
              }}
              className="bg-card/70 backdrop-blur p-2 rounded-full border border-border/60 z-20 hover:bg-muted/50 transition"
            >
              <Heart
                className={`w-3.5 h-3.5 ${isFavorite ? "text-saffron fill-saffron" : "text-foreground/70"}`}
              />
            </button>
            <div className="flex items-center gap-1.5 bg-card/70 backdrop-blur px-2.5 py-1.5 rounded-full border border-border/60">
              <Flame className="w-3.5 h-3.5 text-saffron" />
              <span className="text-xs font-bold text-sacred">{streak}</span>
            </div>
          </div>
        </div>

        <div className="px-4 mt-2 flex-1 overflow-hidden">
          <div className="relative rounded-3xl bg-card/80 backdrop-blur-xl border border-white/40 p-5 shadow-soft overflow-hidden">
            <div className="absolute -top-10 -right-10 text-saffron/15">
              <MandalaIcon className="w-44 h-44" />
            </div>
            <div className="relative">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="h-px w-6 bg-saffron/60" />
                  <p className="text-[10px] uppercase tracking-[0.25em] text-sacred font-semibold">
                    Shlok of the Day
                  </p>
                </div>
                <button
                  onClick={onCycle}
                  className="w-6 h-6 rounded-full bg-saffron/15 flex items-center justify-center hover:bg-saffron/25 transition"
                  aria-label="Next shlok"
                >
                  <RefreshCw className="w-3 h-3 text-saffron" />
                </button>
              </div>
              <p className="text-[10px] text-muted-foreground mb-3">{shlok.ref}</p>
              <p className="font-devanagari text-[16px] leading-[1.7] text-sacred mb-3 whitespace-pre-line">
                {shlok.sanskrit}
              </p>
              <div className="h-px bg-gradient-to-r from-transparent via-saffron/40 to-transparent my-3" />
              <p className="text-[11px] leading-relaxed text-foreground/75 italic">
                "{shlok.english}"
              </p>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2 mt-4">
            {[
              { id: "read", icon: BookOpen, label: "Read" },
              { id: "listen", icon: Volume2, label: "Listen" },
              { id: "translate", icon: Languages, label: "Translate" },
              { id: "share", icon: Share2, label: "Share" },
            ].map((a, i) => {
              const Icon = a.icon;
              return (
                <button
                  key={i}
                  onClick={() => onAction?.(a.id)}
                  className="flex flex-col items-center gap-1.5 py-2.5 rounded-2xl bg-card/80 backdrop-blur border border-white/40"
                >
                  <div className="w-8 h-8 rounded-xl gradient-divine flex items-center justify-center shadow-soft">
                    <Icon className="w-4 h-4 text-primary-foreground" />
                  </div>
                  <span className="text-[9px] font-medium text-foreground/70">{a.label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 bg-card/80 backdrop-blur border border-white/40 rounded-2xl p-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-saffron/15 flex items-center justify-center">
                <Lock className="w-4 h-4 text-saffron" />
              </div>
              <div>
                <p className="text-[11px] font-semibold">Show on Lock Screen</p>
                <p className="text-[9px] text-muted-foreground">Daily at {formatTime(time)}</p>
              </div>
            </div>
            <button
              onClick={onToggleLockScreen}
              className={`w-9 h-5 rounded-full relative transition-colors ${lockScreen ? "gradient-divine" : "bg-muted"}`}
            >
              <div
                className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${lockScreen ? "right-0.5" : "left-0.5"}`}
              />
            </button>
          </div>

          {/* Daily AI Tip */}
          {hfApiKey && dailyTip && (
            <div className="mt-3 bg-gradient-to-r from-violet-500/10 to-purple-600/10 border border-violet-400/20 rounded-2xl p-3.5 flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-violet-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-[9px] uppercase tracking-wider text-violet-400 font-semibold mb-0.5">AI Spiritual Tip</p>
                <p className="text-[11px] leading-relaxed text-foreground/80 italic">{dailyTip}</p>
              </div>
            </div>
          )}

          <div className="mt-3">
            <div className="flex items-center justify-between mb-2 px-1">
              <p className="text-[11px] font-semibold text-foreground/80">Continue Reading</p>
              <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
            </div>
            <div
              onClick={() => onAction?.("read")}
              className="bg-card/80 backdrop-blur rounded-2xl p-3 border border-white/40 flex items-center gap-3 cursor-pointer hover:bg-muted/50 transition"
            >
              <div className="w-10 h-10 rounded-xl gradient-sacred flex items-center justify-center text-sacred font-serif-display text-base">
                ॐ
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-semibold truncate">{shlok.chapter}</p>
                <p className="text-[9px] text-muted-foreground">Continue where you left off</p>
                <div className="h-1 bg-muted rounded-full mt-1.5 overflow-hidden">
                  <div className="h-full w-1/2 gradient-divine rounded-full" />
                </div>
              </div>
            </div>
          </div>
        </div>
        <TabBar active="home" onChange={onTab} />
      </div>
    </div>
  );
}

// 2. SHLOK DETAIL
function DetailScreen({
  onBack,
  shlok,
  lang,
  onListen,
  isPlaying,
  isPaused,
  onNext,
  onPrev,
  isFavorite,
  onToggleFavorite,
  onShare,
  continuousPlay,
  onToggleContinuous,
  audioSource,
  onUploadAudio,
  hfApiKey,
  isPro,
}: {
  onBack?: () => void;
  shlok?: Shlok;
  lang: string;
  onListen: () => void;
  isPlaying: boolean;
  isPaused: boolean;
  onNext: () => void;
  onPrev: () => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onShare: () => void;
  continuousPlay: boolean;
  onToggleContinuous: () => void;
  audioSource: "tts" | "custom";
  onUploadAudio: (e: React.ChangeEvent<HTMLInputElement>) => void;
  hfApiKey: string;
  isPro: boolean;
}) {
  const [aiOpen, setAiOpen] = useState(false);
  const [aiSummary, setAiSummary] = useState("");
  const [aiTip, setAiTip] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  const loadAiInsights = async () => {
    if (!hfApiKey || !shlok) return;
    setAiLoading(true);
    setAiError("");
    try {
      const tipPromise = generateDailyTip(shlok, hfApiKey);
      const summaryPromise = isPro 
        ? summarizeShlok(shlok.sanskrit, shlok.english, hfApiKey) 
        : Promise.resolve("Mantra Pro Feature: Unlock deep philosophical insights and practical applications of this shlok with AI.");
      
      const [summary, tip] = await Promise.all([summaryPromise, tipPromise]);
      setAiSummary(summary);
      setAiTip(tip);
    } catch (e: unknown) {
      setAiError(e instanceof Error ? e.message : "AI request failed");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="relative h-full flex flex-col bg-background">
      <StatusBar />
      <div className="px-5 pt-3 flex items-center justify-between">
        <button
          onClick={onBack}
          className="w-8 h-8 rounded-full bg-card border border-border flex items-center justify-center"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-1 bg-card border border-border px-2.5 py-1 rounded-full">
          <Languages className="w-3 h-3 text-saffron" />
          <span className="text-[10px] font-medium capitalize">{lang}</span>
        </div>
        <div className="flex gap-1.5">
          <button
            onClick={onToggleFavorite}
            className="w-8 h-8 rounded-full bg-card border border-border flex items-center justify-center hover:bg-muted/50 transition"
          >
            <Heart
              className={`w-3.5 h-3.5 ${isFavorite ? "text-saffron fill-saffron" : "text-foreground/70"}`}
            />
          </button>
          <button
            onClick={onShare}
            className="w-8 h-8 rounded-full bg-card border border-border flex items-center justify-center hover:bg-muted/50 transition"
          >
            <Share2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden px-4 mt-3">
        <div className="text-center mb-3">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
            {shlok ? shlok.book : "Bhagavad Gita"}
          </p>
          <p className="font-serif-display text-base text-sacred mt-0.5">
            {shlok ? shlok.ref : "Chapter 2 · Verse 47"}
          </p>
        </div>

        <div className="rounded-2xl gradient-sacred p-4 mb-3 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 text-sacred flex items-center justify-center">
            <OmSymbol className="w-32 h-32" />
          </div>
          <p className="relative font-devanagari text-[15px] leading-[1.8] text-sacred text-center whitespace-pre-line">
            {shlok ? shlok.sanskrit : ""}
          </p>
        </div>

        <div className="space-y-3 text-[11px] leading-relaxed">
          {lang !== "english" && (
            <div>
              <p className="text-[9px] uppercase tracking-wider text-saffron font-semibold mb-1">
                {lang}
              </p>
              <p className="font-devanagari text-foreground/85">
                {shlok ? (shlok as any)[lang] : ""}
              </p>
            </div>
          )}
          <div>
            <p className="text-[9px] uppercase tracking-wider text-saffron font-semibold mb-1">
              English
            </p>
            <p className="text-foreground/85 italic">"{shlok ? shlok.english : ""}"</p>
          </div>
        </div>
      </div>

      {/* AI Insights */}
      {hfApiKey && shlok && (
        <div className="mx-4 mb-3">
          <button
            onClick={() => { setAiOpen(!aiOpen); if (!aiOpen && !aiSummary) loadAiInsights(); }}
            className="w-full flex items-center justify-between px-3.5 py-2.5 bg-gradient-to-r from-violet-500/10 to-purple-600/10 border border-violet-400/20 rounded-2xl"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-violet-400" />
              <span className="text-[11px] font-semibold text-violet-300">AI Insights</span>
              {aiSummary && !aiOpen && <Check className="w-3 h-3 text-violet-400" />}
            </div>
            {aiLoading ? <Loader2 className="w-3.5 h-3.5 text-violet-400 animate-spin" /> : aiOpen ? <ChevronUp className="w-3.5 h-3.5 text-violet-400" /> : <ChevronDown className="w-3.5 h-3.5 text-violet-400" />}
          </button>
          {aiOpen && !aiLoading && (
            <div className="mt-2 px-3.5 py-3 bg-card/80 border border-border rounded-2xl space-y-3">
              {aiError ? (
                <p className="text-[10px] text-red-400">{aiError}</p>
              ) : (
                <>
                  {aiSummary && (
                    <div>
                      <p className="text-[9px] uppercase tracking-wider text-violet-400 font-semibold mb-1">Summary</p>
                      <p className="text-[11px] leading-relaxed text-foreground/80">{aiSummary}</p>
                    </div>
                  )}
                  {aiTip && (
                    <div>
                      <p className="text-[9px] uppercase tracking-wider text-saffron font-semibold mb-1">Daily Tip</p>
                      <p className="text-[11px] leading-relaxed text-foreground/80 italic">{aiTip}</p>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* Audio player */}
      <div className="mx-4 mb-4 rounded-2xl bg-foreground/95 text-cream p-3 shadow-soft">
        <div className="flex items-center justify-between mb-2">
          <div>
            <p className="text-[10px] opacity-70">Now Playing</p>
            <p className="text-[11px] font-semibold">{shlok ? shlok.ref : ""} · Sanskrit</p>
          </div>
          <div className="flex items-center gap-3">
            {audioSource === "custom" && (
              <label className="p-1.5 rounded-full transition-colors text-cream/70 hover:bg-cream/10 cursor-pointer" title="Upload Recitation">
                <Upload className="w-3.5 h-3.5" />
                <input type="file" className="hidden" accept="audio/*" onChange={onUploadAudio} />
              </label>
            )}
            <button
              onClick={onToggleContinuous}
              className={`p-1.5 rounded-full transition-colors ${continuousPlay ? "bg-saffron/20 text-saffron" : "text-cream/70 hover:bg-cream/10"}`}
              title="Continuous Play"
            >
              <Repeat className="w-3.5 h-3.5" />
            </button>
            <Volume2 className="w-3.5 h-3.5 opacity-70" />
          </div>
        </div>
        <div className="h-1 bg-cream/20 rounded-full overflow-hidden mb-2">
          <div
            className={`h-full ${isPlaying ? "w-2/5 animate-pulse" : "w-0"} gradient-divine rounded-full transition-all duration-1000`}
          />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[9px] opacity-70">0:00</span>
          <div className="flex items-center gap-3">
            <button
              onClick={onPrev}
              className="w-7 h-7 rounded-full flex items-center justify-center"
            >
              <SkipBack className="w-4 h-4 opacity-70" />
            </button>
            <button
              onClick={onListen}
              className="w-9 h-9 rounded-full gradient-divine flex items-center justify-center"
            >
              {isPlaying && !isPaused ? (
                <Pause className="w-4 h-4 text-primary-foreground" />
              ) : (
                <Play className="w-4 h-4 text-primary-foreground" />
              )}
            </button>
            <button
              onClick={onNext}
              className="w-7 h-7 rounded-full flex items-center justify-center"
            >
              <SkipForward className="w-4 h-4 opacity-70" />
            </button>
          </div>
          <span className="text-[9px] opacity-70">-:--</span>
        </div>
      </div>
    </div>
  );
}

// 3. LIBRARY
function LibraryScreen({
  onTab,
  onOpenDetail,
}: {
  onTab?: (t: TabId) => void;
  onOpenDetail: (list: Shlok[], index: number) => void;
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTopic, setActiveTopic] = useState("All");

  const books = [
    { name: "Bhagavad Gita", verses: "700 verses (Preview Edition)", color: "from-saffron to-gold" },
    { name: "Ramayan", verses: "24,000 verses (Preview Edition)", color: "from-gold to-saffron" },
    {
      name: "Mahabharat",
      verses: "100,000 verses (Preview Edition)",
      color: "from-saffron/80 to-sacred/60",
    },
  ];

  const topics = ["All", "Karma", "Bhakti", "Gyaan", "Dhyaan"];

  const isSearching = searchQuery.trim().length > 0 || activeTopic !== "All";

  const searchResults = SHLOKAS.filter((s) => {
    let match = true;
    if (activeTopic !== "All") {
      match =
        s.chapter.includes(activeTopic) ||
        s.ref.includes(activeTopic) ||
        s.sanskrit.includes(activeTopic);
    }
    if (searchQuery.trim().length > 0) {
      const q = searchQuery.toLowerCase();
      match =
        match &&
        (s.sanskrit.toLowerCase().includes(q) ||
          s.english.toLowerCase().includes(q) ||
          s.chapter.toLowerCase().includes(q) ||
          s.ref.toLowerCase().includes(q));
    }
    return match;
  });

  const handleBookClick = (bookName: string) => {
    const list = SHLOKAS.filter((s) => s.book === bookName);
    if (list.length > 0) onOpenDetail(list, 0);
  };

  return (
    <div className="relative h-full flex flex-col">
      <StatusBar />
      <div className="px-5 pt-3 pb-3">
        <h2 className="font-serif-display text-2xl text-sacred">Sacred Library</h2>
        <p className="text-[11px] text-muted-foreground mt-0.5">Timeless wisdom of the ages</p>
      </div>

      <div className="px-4 mb-3">
        <div className="bg-card border border-border rounded-2xl px-3 py-2.5 flex items-center gap-2">
          <Search className="w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search shlokas, chapters…"
            className="bg-transparent border-none outline-none text-[11px] text-foreground flex-1 placeholder:text-muted-foreground"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="px-4 flex gap-2 mb-3 overflow-x-auto no-scrollbar">
        {topics.map((c, i) => (
          <button
            key={c}
            onClick={() => setActiveTopic(c)}
            className={`text-[10px] px-3 py-1.5 rounded-full whitespace-nowrap ${activeTopic === c ? "gradient-divine text-primary-foreground" : "bg-card border border-border text-muted-foreground"}`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto px-4 space-y-3 pb-24">
        {isSearching ? (
          searchResults.length > 0 ? (
            searchResults.map((s, i) => (
              <div
                key={i}
                onClick={() => onOpenDetail(searchResults, i)}
                className="relative bg-card border border-border rounded-2xl p-3.5 shadow-soft cursor-pointer hover:bg-muted/30 transition"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg gradient-sacred flex items-center justify-center">
                      <OmSymbol className="w-3.5 h-3.5 text-sacred" />
                    </div>
                    <div>
                      <p className="text-[10px] font-serif-display font-semibold text-sacred">
                        {s.ref}
                      </p>
                      <p className="text-[9px] text-muted-foreground">
                        {s.book} · {s.chapter}
                      </p>
                    </div>
                  </div>
                </div>
                <p className="font-devanagari text-[12px] leading-relaxed text-sacred mb-1.5">
                  {s.sanskrit.split("\n")[0]}...
                </p>
                <p className="text-[10px] italic text-muted-foreground">
                  "{s.english.substring(0, 50)}..."
                </p>
              </div>
            ))
          ) : (
            <div className="text-center text-muted-foreground text-[11px] py-10">
              No matching verses found.
            </div>
          )
        ) : (
          <>
            {books.map((b, i) => (
              <div
                key={i}
                onClick={() => handleBookClick(b.name)}
                className="relative rounded-2xl overflow-hidden bg-card border border-border p-4 shadow-soft cursor-pointer hover:opacity-90 transition"
              >
                <div
                  className={`absolute -right-8 -top-8 w-32 h-32 rounded-full bg-gradient-to-br ${b.color} opacity-20 blur-2xl`}
                />
                <div className="relative flex items-center gap-3">
                  <div className="w-12 h-16 rounded-lg gradient-sacred flex items-center justify-center shadow-soft">
                    <OmSymbol className="w-7 h-7 text-sacred" />
                  </div>
                  <div className="flex-1">
                    <p className="text-[13px] font-serif-display font-semibold text-foreground">
                      {b.name}
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{b.verses}</p>
                    <div className="flex items-center gap-1 mt-1.5">
                      <div className="h-1 w-16 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full gradient-divine rounded-full"
                          style={{ width: `${30 + i * 15}%` }}
                        />
                      </div>
                      <span className="text-[9px] text-muted-foreground">{30 + i * 15}%</span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </div>
              </div>
            ))}

            <div>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-2 px-1 mt-4">
                Recent Chapters
              </p>
              {Array.from(new Set(SHLOKAS.map((s) => s.chapter)))
                .slice(0, 2)
                .map((c, i) => (
                  <div
                    key={i}
                    onClick={() => {
                      const list = SHLOKAS.filter((s) => s.chapter === c);
                      if (list.length > 0) onOpenDetail(list, 0);
                    }}
                    className="bg-card border border-border/60 rounded-xl px-3 py-2 mb-1.5 flex items-center justify-between cursor-pointer hover:bg-muted/30"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-serif-display text-saffron text-sm w-5">{i + 1}</span>
                      <span className="text-[11px] font-medium">{c}</span>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
                  </div>
                ))}
            </div>
          </>
        )}
      </div>
      <TabBar active="library" onChange={onTab} />
    </div>
  );
}

const formatTime = (t: string) => {
  if (!t) return "";
  const [h, m] = t.split(":");
  let hour = parseInt(h, 10);
  const ampm = hour >= 12 ? "PM" : "AM";
  hour = hour % 12 || 12;
  return `${hour}:${m} ${ampm}`;
};

// 6. SETTINGS
const langCodes: Record<string, string> = {
  english: "en-US",
  hindi: "hi-IN",
  marathi: "mr-IN",
  gujarati: "gu-IN",
  tamil: "ta-IN",
};

function SettingsScreen({
  onTab,
  lang,
  setLang,
  theme,
  setTheme,
  time,
  setTime,
  cats,
  setCats,
  notifs,
  setNotifs,
  lockScreen,
  setLockScreen,
  voices,
  sanskritVoiceURI,
  setSanskritVoiceURI,
  translationVoiceURI,
  setTranslationVoiceURI,
  audioSource,
  setAudioSource,
  hfApiKey,
  setHfApiKey,
  dndMode,
  setDndMode,
  festivalNotifs,
  setFestivalNotifs,
  streak,
  isPro,
  setIsPro,
}: {
  onTab?: (t: TabId) => void;
  lang: string;
  setLang: (l: any) => void;
  theme: string;
  setTheme: (t: string) => void;
  time: string;
  setTime: (t: string) => void;
  cats: string;
  setCats: (c: string) => void;
  notifs: string;
  setNotifs: (n: string) => void;
  lockScreen: boolean;
  setLockScreen: (l: boolean) => void;
  voices: SpeechSynthesisVoice[];
  sanskritVoiceURI: string;
  setSanskritVoiceURI: (v: string) => void;
  translationVoiceURI: string;
  setTranslationVoiceURI: (v: string) => void;
  audioSource: "tts" | "custom";
  setAudioSource: (s: "tts" | "custom") => void;
  hfApiKey: string;
  setHfApiKey: (k: string) => void;
  dndMode: boolean;
  setDndMode: (d: boolean) => void;
  festivalNotifs: boolean;
  setFestivalNotifs: (f: boolean) => void;
  streak: number;
  isPro: boolean;
  setIsPro: (p: boolean) => void;
}) {
  const sections: any[] = [
    {
      title: "Lock Screen",
      items: [
        {
          id: "lock",
          icon: Lock,
          label: "Show on Lock Screen",
          value: lockScreen ? "On" : "Off",
          toggle: true,
        },
        {
          id: "time",
          icon: Sun,
          label: "Display Time",
          value: time,
          type: "time",
          onChange: setTime,
        },
        {
          id: "cats",
          icon: BookOpen,
          label: "Categories",
          value: cats,
          options: ["Gita, Ramayan", "Gita Only", "All Books"],
          onChange: setCats,
        },
      ],
    },
    {
      title: "Audio",
      items: [
        {
          id: "audioSource",
          icon: Volume2,
          label: "Audio Source",
          value: audioSource,
          options: [
            { value: "tts", label: "System Voice" },
            { value: "custom", label: "Custom Uploads" },
          ],
          onChange: (val: string) => {
            if (val === "custom" && !isPro) {
              alert("Custom Audio is a Mantra Pro feature. Please upgrade to unlock.");
              return;
            }
            setAudioSource(val as "tts" | "custom");
          },
        },
        ...(audioSource === "tts"
          ? [
              {
                id: "sanskritVoice",
                icon: Volume2,
                label: "Sanskrit Voice",
                value: sanskritVoiceURI,
                options: [
                  { value: "", label: "Default" },
                  ...voices
                    .filter((v) => v.lang.includes("IN") || v.lang.startsWith("hi") || v.lang.startsWith("sa"))
                    .map((v) => ({ value: v.voiceURI, label: `${v.name} (${v.lang})` })),
                ],
                onChange: setSanskritVoiceURI,
              },
              {
                id: "translationVoice",
                icon: Volume2,
                label: "Translation Voice",
                value: translationVoiceURI,
                options: [
                  { value: "", label: "Default" },
                  ...voices
                    .filter((v) => v.lang.includes("IN") || v.lang.startsWith("hi") || v.lang.startsWith("sa"))
                    .map((v) => ({ value: v.voiceURI, label: `${v.name} (${v.lang})` })),
                ],
                onChange: setTranslationVoiceURI,
              },
            ]
          : []),
      ],
    },
    {
      title: "Preferences",
      items: [
        {
          id: "lang",
          icon: Languages,
          label: "Language",
          value: lang,
          options: ["english", "hindi", "marathi", "gujarati", "tamil"],
          onChange: setLang,
        },
        {
          id: "notifs",
          icon: Bell,
          label: "Notifications",
          value: notifs,
          options: ["Daily", "Weekly", "Off"],
          onChange: setNotifs,
        },
        {
          id: "theme",
          icon: Moon,
          label: "Theme",
          value: theme,
          options: ["Spiritual", "Dark Mode", "Light Mode"],
          onChange: setTheme,
        },
      ],
    },
  ];
  return (
    <div className="relative h-full flex flex-col">
      <StatusBar />
      <div className="px-5 pt-3 pb-3">
        <h2 className="font-serif-display text-2xl text-sacred">Settings</h2>
      </div>

      <div className="px-4 mb-4 space-y-3">
        <div className="rounded-2xl gradient-sacred p-4 flex items-center gap-3 shadow-soft">
          <div className="w-12 h-12 rounded-full gradient-divine flex items-center justify-center text-primary-foreground font-serif-display text-lg shadow-soft">
            A
          </div>
          <div className="flex-1">
            <p className="font-serif-display font-semibold text-sacred">Aarav Sharma</p>
            <div className="flex items-center gap-2 mt-0.5">
              <div className="flex items-center gap-1">
                <Flame className="w-3 h-3 text-saffron" />
                <span className="text-[10px] text-foreground/70">{streak} day streak</span>
              </div>
              <span className="text-[10px] text-muted-foreground">·</span>
              <span className="text-[10px] text-foreground/70">47 favorites</span>
            </div>
          </div>
        </div>

        <div className={`rounded-2xl p-4 flex items-center justify-between shadow-soft border ${isPro ? "bg-gradient-to-r from-violet-500/10 to-purple-600/10 border-violet-400/20" : "bg-card border-border"}`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-500/15 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-violet-400" />
            </div>
            <div>
              <p className="font-semibold text-sm flex items-center gap-1.5">
                Mantra Pro
                {isPro && <Check className="w-3.5 h-3.5 text-violet-400" />}
              </p>
              <p className="text-[10px] text-muted-foreground">
                {isPro ? "All premium features unlocked" : "Unlock Custom Audio & AI"}
              </p>
            </div>
          </div>
          {!isPro && (
            <button
              onClick={() => setIsPro(true)}
              className="bg-violet-500 hover:bg-violet-600 text-white text-[11px] font-semibold px-4 py-2 rounded-full transition-colors"
            >
              Upgrade
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-hidden px-4 space-y-4 pb-24">
        {sections.map((s, si) => (
          <div key={si}>
            <p className="text-[9px] uppercase tracking-[0.2em] text-muted-foreground font-semibold mb-2 px-1">
              {s.title}
            </p>
            <div className="bg-card rounded-2xl border border-border overflow-hidden">
              {s.items.map((item: any, i: number) => {
                const Icon = item.icon;
                return (
                  <div
                    key={i}
                    onClick={() => item.toggle && setLockScreen(!lockScreen)}
                    className={`flex items-center gap-3 px-3 py-2.5 ${i !== s.items.length - 1 ? "border-b border-border/60" : ""} ${item.toggle ? "cursor-pointer" : ""}`}
                  >
                    <div className="w-7 h-7 rounded-lg bg-saffron/10 flex items-center justify-center">
                      <Icon className="w-3.5 h-3.5 text-saffron" />
                    </div>
                    <span className="flex-1 text-[11px] font-medium">{item.label}</span>
                    {item.type === "time" ? (
                      <div className="flex items-center gap-1 relative">
                        <span className="text-[10px] text-muted-foreground">
                          {formatTime(item.value)}
                        </span>
                        <ChevronRight className="w-3 h-3 text-muted-foreground" />
                        <input
                          type="time"
                          className="absolute inset-0 opacity-0 w-full h-full"
                          value={item.value}
                          onChange={(e) => item.onChange && item.onChange(e.target.value)}
                        />
                      </div>
                    ) : item.options ? (
                      <div className="flex items-center gap-1 relative">
                        <span className="text-[10px] text-muted-foreground capitalize truncate max-w-[80px]">
                          {item.options.find(
                            (o: any) => (typeof o === "object" ? o.value : o) === item.value,
                          )
                            ? typeof item.options[0] === "object"
                              ? (item.options.find((o: any) => (o as any).value === item.value) as any)
                                  ?.label
                              : item.value
                            : "Default"}
                        </span>
                        <ChevronRight className="w-3 h-3 text-muted-foreground" />
                        <select
                          className="absolute inset-0 opacity-0"
                          value={item.value}
                          onChange={(e) => item.onChange && item.onChange(e.target.value)}
                        >
                          {item.options.map((opt: any) => (
                            <option
                              key={typeof opt === "string" ? opt : opt.value}
                              value={typeof opt === "string" ? opt : opt.value}
                            >
                              {typeof opt === "string" ? opt : opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : item.toggle ? (
                      <div
                        className={`w-8 h-4.5 rounded-full relative transition-colors ${lockScreen ? "gradient-divine" : "bg-muted"}`}
                      >
                        <div
                          className={`absolute top-0.5 w-3.5 h-3.5 rounded-full bg-white transition-all ${lockScreen ? "right-0.5" : "left-0.5"}`}
                        />
                      </div>
                    ) : (
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] text-muted-foreground">{item.value}</span>
                        <ChevronRight className="w-3 h-3 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        <div className="flex items-center justify-center gap-1.5 text-[9px] text-muted-foreground pt-2">
          <WifiOff className="w-3 h-3" />
          <span>Offline mode available · 142 shlokas saved</span>
        </div>

        {/* AI Features */}
        <div>
          <p className="text-[9px] uppercase tracking-[0.2em] text-muted-foreground font-semibold mb-2 px-1">AI Features</p>
          <div className="bg-card rounded-2xl border border-border overflow-hidden">
            <div className="flex items-start gap-3 px-3 py-3">
              <div className="w-8 h-8 rounded-lg bg-violet-500/15 flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 text-violet-400" />
              </div>
              <div className="flex-1">
                <p className="text-[11px] font-semibold mb-1">Hugging Face API Key</p>
                <input
                  type="password"
                  value={hfApiKey}
                  onChange={(e) => setHfApiKey(e.target.value)}
                  placeholder="hf_xxxxxxxxxxxxxxxxxx"
                  className="w-full bg-muted/50 border border-border rounded-lg px-2.5 py-1.5 text-[11px] font-mono focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <p className="text-[9px] text-muted-foreground mt-1">Free key at huggingface.co → Settings → Tokens</p>
              </div>
            </div>
          </div>
        </div>

        {/* Notifications & DND */}
        <div>
          <p className="text-[9px] uppercase tracking-[0.2em] text-muted-foreground font-semibold mb-2 px-1">Notifications</p>
          <div className="bg-card rounded-2xl border border-border overflow-hidden">
            <div className="flex items-center gap-3 px-3 py-2.5 border-b border-border/60">
              <div className="w-8 h-8 rounded-lg bg-saffron/15 flex items-center justify-center">
                <BellOff className="w-4 h-4 text-saffron" />
              </div>
              <div className="flex-1">
                <p className="text-[11px] font-semibold">Do Not Disturb</p>
                <p className="text-[9px] text-muted-foreground">Silence all notifications</p>
              </div>
              <button
                onClick={() => setDndMode(!dndMode)}
                className={`w-9 h-5 rounded-full relative transition-colors ${dndMode ? "gradient-divine" : "bg-muted"}`}
              >
                <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${dndMode ? "right-0.5" : "left-0.5"}`} />
              </button>
            </div>
            <div className="flex items-center gap-3 px-3 py-2.5">
              <div className="w-8 h-8 rounded-lg bg-amber-500/15 flex items-center justify-center">
                <CalendarDays className="w-4 h-4 text-amber-400" />
              </div>
              <div className="flex-1">
                <p className="text-[11px] font-semibold">Festival Notifications</p>
                <p className="text-[9px] text-muted-foreground">Banner on festival days</p>
              </div>
              <button
                onClick={() => setFestivalNotifs(!festivalNotifs)}
                className={`w-9 h-5 rounded-full relative transition-colors ${festivalNotifs ? "gradient-divine" : "bg-muted"}`}
              >
                <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${festivalNotifs ? "right-0.5" : "left-0.5"}`} />
              </button>
            </div>
          </div>
        </div>
      </div>
      <TabBar active="settings" onChange={onTab} />
    </div>
  );
}

// 7. SHARE CARD
function ShareCardScreen({ shlok, lang, onClose }: { shlok: Shlok; lang: string; onClose: () => void }) {
  return (
    <div className="relative h-full flex flex-col bg-foreground/95 text-cream">
      <StatusBar />
      <div className="px-5 pt-3 pb-3 flex items-center justify-between">
        <button onClick={onClose} className="w-8 h-8 rounded-full bg-cream/10 flex items-center justify-center">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <p className="text-[11px] font-semibold">Share Shlok</p>
        <MoreHorizontal className="w-4 h-4" />
      </div>

      <div className="flex-1 flex items-center px-5">
        <div className="w-full aspect-[4/5] rounded-3xl gradient-sacred relative overflow-hidden shadow-glow">
          <div className="absolute inset-0 opacity-20 text-sacred">
            <MandalaIcon className="w-full h-full" />
          </div>
          <div className="relative h-full flex flex-col p-5 text-sacred">
            <div className="flex items-center gap-1.5">
              <OmSymbol className="w-5 h-5" />
              <span className="text-[9px] tracking-[0.3em] font-semibold uppercase">MANTRA MOMENT</span>
            </div>
            <div className="flex-1 flex flex-col justify-center text-center">
              <p className="font-devanagari text-[15px] leading-relaxed mb-3 whitespace-pre-line">
                {shlok.sanskrit}
              </p>
              <div className="h-px w-12 bg-sacred/40 mx-auto my-2" />
              <p className="text-[10px] italic opacity-80 leading-relaxed">
                "{lang === 'english' ? shlok.english : (shlok as any)[lang] || shlok.english}"
              </p>
            </div>
            <p className="text-[8px] tracking-[0.2em] text-center opacity-60 uppercase">
              — {shlok.book} · {shlok.ref}
            </p>
          </div>
        </div>
      </div>

      <div className="px-5 pb-6">
        <div className="flex items-center justify-around mb-4">
          {["WhatsApp", "Instagram", "Facebook", "More"].map((n) => (
            <div key={n} className="flex flex-col items-center gap-1.5">
              <div className="w-10 h-10 rounded-full gradient-divine flex items-center justify-center">
                <Share2 className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="text-[9px] opacity-80">{n}</span>
            </div>
          ))}
        </div>
        <button onClick={onClose} className="w-full py-3 rounded-full gradient-divine text-primary-foreground text-[11px] font-semibold">
          Done
        </button>
      </div>
    </div>
  );
}

function FavoritesScreen({
  onTab,
  favorites,
  onOpenDetail,
}: {
  onTab?: (t: TabId) => void;
  favorites: string[];
  onOpenDetail: (id: string) => void;
}) {
  const favoriteShlokas = favorites
    .map((fId) => SHLOKAS.find((s) => s.id === fId))
    .filter(Boolean) as Shlok[];
  return (
    <div className="relative h-full flex flex-col om-pattern">
      <StatusBar />
      <div className="px-5 pt-3 pb-3 flex items-end justify-between">
        <div>
          <h2 className="font-serif-display text-2xl text-sacred">Favorites</h2>
          <p className="text-[11px] text-muted-foreground mt-0.5">Verses close to your heart</p>
        </div>
        <div className="flex items-center gap-1.5 bg-card border border-border px-2.5 py-1 rounded-full">
          <Heart className="w-3 h-3 text-saffron fill-saffron" />
          <span className="text-[10px] font-bold text-sacred">{favoriteShlokas.length}</span>
        </div>
      </div>

      <div className="px-4 mb-3">
        <div className="bg-card border border-border rounded-2xl px-3 py-2.5 flex items-center gap-2">
          <Search className="w-4 h-4 text-muted-foreground" />
          <span className="text-[11px] text-muted-foreground">Search your favorites…</span>
        </div>
      </div>

      <div className="flex-1 overflow-hidden px-4 space-y-2.5 pb-24">
        {favoriteShlokas.length === 0 ? (
          <p className="text-[11px] text-muted-foreground text-center py-10">No favorites yet.</p>
        ) : (
          favoriteShlokas.map((f, i) => (
            <div
              key={i}
              onClick={() => onOpenDetail(f.id)}
              className="relative bg-card border border-border rounded-2xl p-3.5 shadow-soft cursor-pointer hover:bg-muted/30"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg gradient-sacred flex items-center justify-center">
                    <OmSymbol className="w-3.5 h-3.5 text-sacred" />
                  </div>
                  <div>
                    <p className="text-[10px] font-serif-display font-semibold text-sacred">
                      {f.ref}
                    </p>
                    <p className="text-[9px] text-muted-foreground">{f.book}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button className="w-6 h-6 rounded-full hover:bg-muted flex items-center justify-center">
                    <Heart className="w-3 h-3 text-saffron fill-saffron" />
                  </button>
                </div>
              </div>
              <p className="font-devanagari text-[12px] leading-relaxed text-sacred mb-1.5 whitespace-pre-line">
                {f.sanskrit.split("\n")[0]}...
              </p>
              <p className="text-[10px] italic text-muted-foreground">"{f.english.substring(0, 60)}..."</p>
            </div>
          ))
        )}
      </div>
      <TabBar active="favorites" onChange={onTab} />
    </div>
  );
}

// CALENDAR SCREEN
function CalendarScreen({
  onTab,
  onOpenFestivalShlok,
}: {
  onTab?: (t: TabId) => void;
  onOpenFestivalShlok: (shlokId: string) => void;
}) {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth() + 1); // 1-indexed
  const [selected, setSelected] = useState<Festival | null>(null);

  const monthFestivals = getFestivalsInMonth(viewYear, viewMonth);
  const upcoming = getUpcomingFestivals(60);

  const daysInMonth = new Date(viewYear, viewMonth, 0).getDate();
  const firstDay = new Date(viewYear, viewMonth - 1, 1).getDay(); // 0=Sun
  const festivalDays = new Set(monthFestivals.map((f) => parseInt(f.date.split("-")[2])));

  const monthName = new Date(viewYear, viewMonth - 1, 1).toLocaleString("default", { month: "long" });

  const prevMonth = () => {
    if (viewMonth === 1) { setViewMonth(12); setViewYear(viewYear - 1); }
    else setViewMonth(viewMonth - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 12) { setViewMonth(1); setViewYear(viewYear + 1); }
    else setViewMonth(viewMonth + 1);
  };

  return (
    <div className="relative h-full flex flex-col bg-background">
      <StatusBar />
      <div className="px-5 pt-3 pb-2 flex items-center justify-between">
        <div>
          <h2 className="font-serif-display text-2xl text-sacred">Festival Calendar</h2>
          <p className="text-[11px] text-muted-foreground mt-0.5">Hindu festivals & auspicious days</p>
        </div>
        <CalendarDays className="w-5 h-5 text-saffron" />
      </div>

      {/* Month Navigator */}
      <div className="px-4 mb-3">
        <div className="bg-card border border-border rounded-2xl p-3">
          <div className="flex items-center justify-between mb-3">
            <button onClick={prevMonth} className="w-7 h-7 rounded-full bg-muted flex items-center justify-center">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <p className="text-[13px] font-semibold">{monthName} {viewYear}</p>
            <button onClick={nextMonth} className="w-7 h-7 rounded-full bg-muted flex items-center justify-center">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          {/* Day Labels */}
          <div className="grid grid-cols-7 mb-1">
            {["Su","Mo","Tu","We","Th","Fr","Sa"].map((d) => (
              <div key={d} className="text-center text-[9px] text-muted-foreground font-semibold py-1">{d}</div>
            ))}
          </div>
          {/* Date Grid */}
          <div className="grid grid-cols-7 gap-0.5">
            {Array.from({ length: firstDay }).map((_, i) => <div key={`e-${i}`} />)}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const isToday = day === today.getDate() && viewMonth === today.getMonth() + 1 && viewYear === today.getFullYear();
              const hasFestival = festivalDays.has(day);
              const fest = monthFestivals.find((f) => parseInt(f.date.split("-")[2]) === day);
              return (
                <button
                  key={day}
                  onClick={() => fest && setSelected(fest)}
                  className={`relative h-8 rounded-lg flex flex-col items-center justify-center transition-all ${
                    isToday ? "bg-primary/20 ring-1 ring-primary" : hasFestival ? "bg-saffron/10 hover:bg-saffron/20" : "hover:bg-muted"
                  }`}
                >
                  <span className={`text-[11px] font-medium ${isToday ? "text-primary font-bold" : hasFestival ? "text-saffron font-semibold" : ""}`}>{day}</span>
                  {hasFestival && <span className="text-[8px]">{fest?.emoji}</span>}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Selected Festival Detail */}
      {selected && (
        <div className="mx-4 mb-3 bg-gradient-to-br from-saffron/10 to-orange-400/10 border border-saffron/20 rounded-2xl p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{selected.emoji}</span>
              <div>
                <p className="text-[13px] font-semibold text-sacred">{selected.name}</p>
                <p className="text-[10px] text-muted-foreground">{new Date(selected.date).toLocaleDateString("en-IN", { day: "numeric", month: "long" })}</p>
              </div>
            </div>
            <button onClick={() => setSelected(null)} className="w-6 h-6 rounded-full bg-muted/50 flex items-center justify-center">
              <X className="w-3 h-3" />
            </button>
          </div>
          <p className="text-[11px] text-foreground/80 leading-relaxed mb-2">{selected.description}</p>
          <p className="text-[10px] italic text-muted-foreground mb-3">"{selected.significance}"</p>
          {selected.shlokIds.length > 0 && (
            <button
              onClick={() => onOpenFestivalShlok(selected.shlokIds[0])}
              className="w-full py-2 rounded-xl gradient-divine text-primary-foreground text-[11px] font-semibold flex items-center justify-center gap-1.5"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Read Festival Shlok
            </button>
          )}
        </div>
      )}

      {/* Upcoming festivals list */}
      <div className="flex-1 overflow-auto px-4 pb-24">
        <p className="text-[9px] uppercase tracking-widest text-muted-foreground font-semibold mb-2 px-1">Upcoming Festivals</p>
        <div className="space-y-2">
          {upcoming.slice(0, 5).map((f) => (
            <button
              key={f.id}
              onClick={() => setSelected(f)}
              className="w-full flex items-center gap-3 bg-card border border-border rounded-2xl p-3 hover:bg-muted/40 transition text-left"
            >
              <span className="text-xl">{f.emoji}</span>
              <div className="flex-1">
                <p className="text-[12px] font-semibold text-sacred">{f.name}</p>
                <p className="text-[10px] text-muted-foreground">{new Date(f.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </button>
          ))}
        </div>
      </div>

      <TabBar active="calendar" onChange={onTab} />
    </div>
  );
}

// NOTIFICATION BANNER — swipe-to-dismiss
function NotificationBanner({
  festival,
  dailyShlok,
  onDismiss,
  dndActive,
}: {
  festival: Festival | null;
  dailyShlok: Shlok | null;
  onDismiss: () => void;
  dndActive: boolean;
}) {
  const [translateX, setTranslateX] = useState(0);
  const startX = useRef(0);
  const isDragging = useRef(false);

  if (dndActive || (!festival && !dailyShlok)) return null;

  const title = festival ? `${festival.emoji} ${festival.name} Today!` : `🕉️ Daily Shlok`;
  const body = festival ? festival.significance : (dailyShlok?.english ?? "");

  const onTouchStart = (e: React.TouchEvent) => {
    startX.current = e.touches[0].clientX;
    isDragging.current = true;
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (!isDragging.current) return;
    const dx = e.touches[0].clientX - startX.current;
    if (dx > 0) setTranslateX(dx);
  };
  const onTouchEnd = () => {
    isDragging.current = false;
    if (translateX > 80) onDismiss();
    else setTranslateX(0);
  };

  return (
    <div
      className="absolute top-14 inset-x-0 z-50 px-3"
      style={{ transform: `translateX(${translateX}px)`, transition: isDragging.current ? "none" : "transform 0.3s ease" }}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      <div className="bg-card/95 backdrop-blur-xl border border-border rounded-2xl p-3 shadow-lg flex items-start gap-3">
        <div className="w-8 h-8 rounded-lg gradient-divine flex items-center justify-center shrink-0">
          <Bell className="w-4 h-4 text-primary-foreground" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-semibold text-foreground">{title}</p>
          <p className="text-[10px] text-muted-foreground line-clamp-1">{body}</p>
        </div>
        <button onClick={onDismiss} className="w-5 h-5 rounded-full bg-muted flex items-center justify-center shrink-0">
          <X className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}

function OnboardingModal({ onComplete }: { onComplete: () => void }) {
  return (
    <div className="absolute inset-0 z-[100] flex items-center justify-center p-5 bg-background/80 backdrop-blur-sm">
      <div className="bg-card border border-border rounded-3xl p-6 shadow-2xl w-full max-w-sm flex flex-col items-center text-center">
        <div className="w-16 h-16 rounded-2xl gradient-sacred flex items-center justify-center mb-4 shadow-glow">
          <OmSymbol className="w-8 h-8 text-sacred" />
        </div>
        <h2 className="font-serif-display text-2xl text-sacred mb-2">Welcome to<br/>Mantra Moment</h2>
        <p className="text-[12px] text-muted-foreground mb-6 leading-relaxed">
          Your daily companion for spiritual wisdom, guided recitations, and profound insights.
        </p>
        
        <div className="space-y-4 w-full mb-8 text-left">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-saffron/10 flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5 text-saffron" />
            </div>
            <div>
              <p className="text-[11px] font-semibold">Daily Shlokas</p>
              <p className="text-[10px] text-muted-foreground">Curated verses from sacred texts</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-violet-400" />
            </div>
            <div>
              <p className="text-[11px] font-semibold">AI Insights</p>
              <p className="text-[10px] text-muted-foreground">Deep philosophical understanding</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center shrink-0">
              <Flame className="w-5 h-5 text-amber-500" />
            </div>
            <div>
              <p className="text-[11px] font-semibold">Build a Habit</p>
              <p className="text-[10px] text-muted-foreground">Maintain your daily reading streak</p>
            </div>
          </div>
        </div>

        <button
          onClick={onComplete}
          className="w-full py-3.5 rounded-full gradient-divine text-primary-foreground text-sm font-semibold shadow-soft hover:opacity-90 transition-opacity"
        >
          Begin Journey
        </button>
      </div>
    </div>
  );
}

function InteractiveApp() {
  const [tab, setTab] = useState<TabId>("home");
  const [screen, setScreen] = useState<"main" | "detail" | "reader" | "share">("main");
  const [showTranslation, setShowTranslation] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [shareShlok, setShareShlok] = useState<Shlok | null>(null);

  // Sticky Settings
  const [favorites, setFavorites] = useStickyState<string[]>([], "mantra_favorites");
  const [lang, setLang] = useStickyState<"english" | "hindi" | "marathi" | "gujarati" | "tamil">(
    "english",
    "mantra_lang",
  );
  const [theme, setTheme] = useStickyState("Spiritual", "mantra_theme");
  const [cats, setCats] = useStickyState("Gita, Ramayan", "mantra_cats");
  const [time, setTime] = useStickyState("06:30", "mantra_time");
  const [notifs, setNotifs] = useStickyState("Daily", "mantra_notifs");
  const [lockScreen, setLockScreen] = useStickyState(true, "mantra_lock");
  const [sanskritVoiceURI, setSanskritVoiceURI] = useStickyState("", "mantra_sanskrit_voice");
  const [translationVoiceURI, setTranslationVoiceURI] = useStickyState(
    "",
    "mantra_translation_voice",
  );
  const [audioSource, setAudioSource] = useStickyState<"tts" | "custom">("tts", "mantra_audio_source");
  const [continuousPlay, setContinuousPlay] = useStickyState(false, "mantra_continuous_play");
  const [hfApiKey, setHfApiKey] = useStickyState("", "mantra_hf_api_key");
  const [dndMode, setDndMode] = useStickyState(false, "mantra_dnd_mode");
  const [festivalNotifs, setFestivalNotifs] = useStickyState(true, "mantra_festival_notifs");
  const [notifBannerDismissed, setNotifBannerDismissed] = useStickyState("", "mantra_notif_dismissed_date");
  const [dailyTip, setDailyTip] = useStickyState("", "mantra_daily_tip");
  
  // New States
  const [isPro, setIsPro] = useStickyState(false, "mantra_is_pro");
  const [hasOnboarded, setHasOnboarded] = useStickyState(false, "mantra_has_onboarded");
  const [streak, setStreak] = useStickyState(0, "mantra_streak");
  const [lastActiveDate, setLastActiveDate] = useStickyState("", "mantra_last_active");

  const customAudioRef = useRef<HTMLAudioElement | null>(null);

  const todayFestival = getTodaysFestival();
  const todayKey = new Date().toISOString().split("T")[0];
  const showNotifBanner =
    !dndMode && festivalNotifs && notifBannerDismissed !== todayKey && todayFestival !== null;

  // Streak logic
  useEffect(() => {
    if (lastActiveDate !== todayKey) {
      if (lastActiveDate) {
        const lastDate = new Date(lastActiveDate);
        const currentDate = new Date(todayKey);
        const diffTime = Math.abs(currentDate.getTime() - lastDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays === 1) {
          setStreak((prev) => prev + 1);
        } else if (diffDays > 1) {
          setStreak(1);
        }
      } else {
        setStreak(1);
      }
      setLastActiveDate(todayKey);
    }
  }, [lastActiveDate, setLastActiveDate, setStreak, todayKey]);

  // Fetch daily tip once per day when API key is set
  useEffect(() => {
    const tipDate = window.localStorage.getItem("mantra_daily_tip_date");
    if (hfApiKey && tipDate !== todayKey) {
      const shlok = SHLOKAS[Math.floor(Math.random() * SHLOKAS.length)];
      generateDailyTip(shlok, hfApiKey)
        .then((tip) => {
          setDailyTip(tip);
          window.localStorage.setItem("mantra_daily_tip_date", todayKey);
        })
        .catch(() => {/* silently fail */});
    }
  }, [hfApiKey]);

  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    const updateVoices = () => {
      setVoices(window.speechSynthesis.getVoices());
    };
    if ("speechSynthesis" in window) {
      window.speechSynthesis.addEventListener("voiceschanged", updateVoices);
      updateVoices();
    }
    return () => {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.removeEventListener("voiceschanged", updateVoices);
      }
    };
  }, []);

  // Detail Screen Context
  const [contextList, setContextList] = useState<Shlok[]>([]);
  const [contextIdx, setContextIdx] = useState(0);

  const continuousPlayRef = { current: continuousPlay };
  const screenRef = { current: screen };
  const contextIdxRef = { current: contextIdx };
  const contextListRef = { current: contextList };

  useEffect(() => {
    continuousPlayRef.current = continuousPlay;
    screenRef.current = screen;
    contextIdxRef.current = contextIdx;
    contextListRef.current = contextList;
  });

  const [autoAdvance, setAutoAdvance] = useState(false);
  const handleActionRef = { current: null as any };

  useEffect(() => {
    if (autoAdvance) {
      setAutoAdvance(false);
      setTimeout(() => {
        if (handleActionRef.current) handleActionRef.current("listen", { forcePlay: true });
      }, 50);
    }
  }, [autoAdvance]);

  const filteredShlokas = SHLOKAS.filter((s) => {
    if (cats === "Gita Only") return s.book === "Bhagavad Gita";
    if (cats === "Ramayan Only") return s.book === "Ramayan";
    return true;
  });

  const [shlokIdx, setShlokIdx] = useState(0);

  // Guard against index out of bounds if category changes
  useEffect(() => {
    if (shlokIdx >= filteredShlokas.length) setShlokIdx(0);
  }, [filteredShlokas.length, shlokIdx]);

  useEffect(() => {
    if (theme === "Dark Mode") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  useEffect(() => {
    if (
      tab !== "home" ||
      screen !== "main" ||
      isPlaying ||
      showTranslation ||
      filteredShlokas.length === 0
    )
      return;
    const id = setInterval(() => setShlokIdx((i) => (i + 1) % filteredShlokas.length), 20000);
    return () => clearInterval(id);
  }, [tab, screen, isPlaying, showTranslation, filteredShlokas.length]);

  const cycle = () => {
    if (filteredShlokas.length === 0) return;
    setShlokIdx((i) => (i + 1) % filteredShlokas.length);
    setShowTranslation(false);
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  };

  const currentShlok = filteredShlokas[shlokIdx] || SHLOKAS[0];
  const isFavorite = favorites.includes(currentShlok.id);
  const toggleFavorite = (id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]));
  };

  const handleAction = async (action: string, options?: { forcePlay?: boolean }) => {
    handleActionRef.current = handleAction;
    if (action === "read") {
      setContextList(filteredShlokas);
      setContextIdx(shlokIdx);
      setScreen("detail");
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      if (customAudioRef.current) { customAudioRef.current.pause(); customAudioRef.current = null; }
      setIsPlaying(false);
      setIsPaused(false);
    }
    if (action === "listen") {
      if (screen === "main") {
        setContextList(filteredShlokas);
        setContextIdx(shlokIdx);
        setScreen("detail");
      }
      if ("speechSynthesis" in window || audioSource === "custom") {
        const targetShlok =
          screen === "detail"
            ? contextList[contextIdx]
            : screen === "main"
              ? filteredShlokas[shlokIdx]
              : currentShlok;

        if (audioSource === "custom") {
          if (customAudioRef.current && !options?.forcePlay) {
            if (customAudioRef.current.paused) {
              customAudioRef.current.play();
              setIsPaused(false);
              return;
            } else {
              customAudioRef.current.pause();
              setIsPaused(true);
              return;
            }
          }
          if (options?.forcePlay && customAudioRef.current) {
            customAudioRef.current.pause();
            customAudioRef.current = null;
          }

          setIsPlaying(true);
          setIsPaused(false);

          const blob = await loadAudio(targetShlok.id);
          if (!blob) {
            alert("No custom audio found for this shlok. Please upload one.");
            setIsPlaying(false);
            return;
          }

          const url = URL.createObjectURL(blob);
          const audio = new Audio(url);
          customAudioRef.current = audio;

          audio.onended = () => {
            URL.revokeObjectURL(url);
            customAudioRef.current = null;
            if (continuousPlayRef.current && screenRef.current === "detail") {
              const nextIdx = contextIdxRef.current + 1;
              if (nextIdx < contextListRef.current.length) {
                setContextIdx(nextIdx);
                setAutoAdvance(true);
              } else {
                setIsPlaying(false);
                setIsPaused(false);
              }
            } else {
              setIsPlaying(false);
              setIsPaused(false);
            }
          };

          if ("mediaSession" in navigator) {
            navigator.mediaSession.metadata = new MediaMetadata({
              title: targetShlok.ref,
              artist: targetShlok.book,
              album: targetShlok.chapter,
            });
            navigator.mediaSession.setActionHandler("play", () => {
              audio.play();
              setIsPaused(false);
            });
            navigator.mediaSession.setActionHandler("pause", () => {
              audio.pause();
              setIsPaused(true);
            });
            navigator.mediaSession.setActionHandler("nexttrack", () => {
              const nextIdx = (contextIdxRef.current + 1) % contextListRef.current.length;
              setContextIdx(nextIdx);
              setAutoAdvance(true);
            });
            navigator.mediaSession.setActionHandler("previoustrack", () => {
              const prevIdx = (contextIdxRef.current - 1 + contextListRef.current.length) % contextListRef.current.length;
              setContextIdx(prevIdx);
              setAutoAdvance(true);
            });
          }

          await audio.play();
          return;
        }

        if (window.speechSynthesis.speaking && !options?.forcePlay) {
          if (window.speechSynthesis.paused) {
            window.speechSynthesis.resume();
            setIsPaused(false);
            return;
          } else {
            window.speechSynthesis.pause();
            setIsPaused(true);
            return;
          }
        }
        if (options?.forcePlay) {
          window.speechSynthesis.cancel();
        }

        setIsPlaying(true);
        setIsPaused(false);
        const sanskritAudio = new SpeechSynthesisUtterance(targetShlok.sanskrit);
        sanskritAudio.lang = "hi-IN";
        sanskritAudio.rate = 0.85;
        if (sanskritVoiceURI) {
          const voice = voices.find((v) => v.voiceURI === sanskritVoiceURI);
          if (voice) {
            sanskritAudio.voice = voice;
            sanskritAudio.lang = voice.lang;
          }
        }

        // @ts-ignore
        const translatedText = targetShlok[lang];
        const translationAudio = new SpeechSynthesisUtterance(translatedText);
        const langCodes: Record<string, string> = {
          english: "en-US",
          hindi: "hi-IN",
          marathi: "mr-IN",
          gujarati: "gu-IN",
          tamil: "ta-IN",
        };
        translationAudio.lang = langCodes[lang] || "en-US";
        translationAudio.rate = 0.9;
        if (translationVoiceURI) {
          const voice = voices.find((v) => v.voiceURI === translationVoiceURI);
          if (voice) {
            translationAudio.voice = voice;
            translationAudio.lang = voice.lang;
          }
        }

        translationAudio.onend = () => {
          if (continuousPlayRef.current && screenRef.current === "detail") {
            const nextIdx = contextIdxRef.current + 1;
            if (nextIdx < contextListRef.current.length) {
              setContextIdx(nextIdx);
              setAutoAdvance(true);
            } else {
              setIsPlaying(false);
              setIsPaused(false);
            }
          } else {
            setIsPlaying(false);
            setIsPaused(false);
          }
        };
        sanskritAudio.onend = () => {
          if (!showTranslation && screen === "main") {
             setIsPlaying(false);
             setIsPaused(false);
          }
        };

        window.speechSynthesis.speak(sanskritAudio);
        if (showTranslation || screen === "detail" || screen === "main") {
          window.speechSynthesis.speak(translationAudio);
        }
      } else {
        alert("Audio player not supported on this browser.");
      }
    }
    if (action === "translate") setShowTranslation(!showTranslation);
    if (action === "share") {
      const targetShlok = screen === "detail" ? contextList[contextIdx] : currentShlok;
      setShareShlok(targetShlok);
    }
  };

  const displayShlok = {
    ...currentShlok,
    // @ts-ignore
    english: showTranslation ? currentShlok[lang] : "",
  };

  if (shareShlok) {
    return (
      <ShareCardScreen
        shlok={shareShlok}
        lang={lang}
        onClose={() => setShareShlok(null)}
      />
    );
  }

  if (screen === "detail") {
    const detailShlok = contextList[contextIdx];
    return (
      <DetailScreen
        onBack={() => {
          setScreen("main");
          if ("speechSynthesis" in window) window.speechSynthesis.cancel();
          if (customAudioRef.current) { customAudioRef.current.pause(); customAudioRef.current = null; }
          setIsPlaying(false);
        }}
        shlok={detailShlok}
        lang={lang}
        onListen={() => handleAction("listen")}
        isPlaying={isPlaying}
        isPaused={isPaused}
        onNext={() => {
          setContextIdx((i) => (i + 1) % contextList.length);
          if ("speechSynthesis" in window) window.speechSynthesis.cancel();
          if (customAudioRef.current) { customAudioRef.current.pause(); customAudioRef.current = null; }
          setIsPlaying(false);
          setIsPaused(false);
        }}
        onPrev={() => {
          setContextIdx((i) => (i - 1 + contextList.length) % contextList.length);
          if ("speechSynthesis" in window) window.speechSynthesis.cancel();
          if (customAudioRef.current) { customAudioRef.current.pause(); customAudioRef.current = null; }
          setIsPlaying(false);
          setIsPaused(false);
        }}
        isFavorite={favorites.includes(detailShlok.id)}
        onToggleFavorite={() => toggleFavorite(detailShlok.id)}
        onShare={() => handleAction("share")}
        continuousPlay={continuousPlay}
        onToggleContinuous={() => setContinuousPlay(!continuousPlay)}
        audioSource={audioSource}
        onUploadAudio={async (e) => {
          const file = e.target.files?.[0];
          if (file) {
            await saveAudio(detailShlok.id, file);
            alert("Custom recitation audio saved for this shlok!");
          }
        }}
        hfApiKey={hfApiKey}
        isPro={isPro}
      />
    );
  }

  return (
    <>
      {!hasOnboarded && (
        <OnboardingModal onComplete={() => setHasOnboarded(true)} />
      )}
      {showNotifBanner && (
        <div className="absolute inset-0 z-50 pointer-events-none">
          <div className="pointer-events-auto">
            <NotificationBanner
              festival={todayFestival}
              dailyShlok={currentShlok}
              onDismiss={() => setNotifBannerDismissed(todayKey)}
              dndActive={dndMode}
            />
          </div>
        </div>
      )}
      {tab === "home" && (
        <HomeScreen
          onTab={setTab}
          shlok={displayShlok}
          index={shlokIdx}
          onCycle={cycle}
          onAction={handleAction}
          isFavorite={isFavorite}
          onToggleFavorite={() => toggleFavorite(currentShlok.id)}
          time={time}
          lockScreen={lockScreen}
          onToggleLockScreen={() => setLockScreen(!lockScreen)}
          todayFestival={todayFestival}
          onOpenCalendar={() => setTab("calendar")}
          hfApiKey={hfApiKey}
          dailyTip={dailyTip}
          streak={streak}
        />
      )}
      {tab === "library" && (
        <LibraryScreen
          onTab={setTab}
          onOpenDetail={(list, idx) => {
            setContextList(list);
            setContextIdx(idx);
            setScreen("detail");
          }}
        />
      )}
      {tab === "calendar" && (
        <CalendarScreen
          onTab={setTab}
          onOpenFestivalShlok={(shlokId) => {
            const shlok = SHLOKAS.find((s) => s.id === shlokId);
            if (shlok) {
              setContextList(SHLOKAS);
              setContextIdx(SHLOKAS.indexOf(shlok));
              setScreen("detail");
            }
          }}
        />
      )}
      {tab === "favorites" && (
        <FavoritesScreen
          onTab={setTab}
          favorites={favorites}
          onOpenDetail={(id) => {
            const favList = favorites
              .map((fId) => SHLOKAS.find((s) => s.id === fId))
              .filter(Boolean) as Shlok[];
            const idx = favList.findIndex((s) => s.id === id);
            if (idx !== -1) {
              setContextList(favList);
              setContextIdx(idx);
              setScreen("detail");
            }
          }}
        />
      )}
      {tab === "settings" && (
        <SettingsScreen
          onTab={setTab}
          lang={lang}
          setLang={setLang}
          theme={theme}
          setTheme={setTheme}
          time={time}
          setTime={setTime}
          cats={cats}
          setCats={setCats}
          notifs={notifs}
          setNotifs={setNotifs}
          lockScreen={lockScreen}
          setLockScreen={setLockScreen}
          voices={voices}
          sanskritVoiceURI={sanskritVoiceURI}
          setSanskritVoiceURI={setSanskritVoiceURI}
          translationVoiceURI={translationVoiceURI}
          setTranslationVoiceURI={setTranslationVoiceURI}
          audioSource={audioSource}
          setAudioSource={setAudioSource}
          hfApiKey={hfApiKey}
          setHfApiKey={setHfApiKey}
          dndMode={dndMode}
          setDndMode={setDndMode}
          festivalNotifs={festivalNotifs}
          setFestivalNotifs={setFestivalNotifs}
          streak={streak}
          isPro={isPro}
          setIsPro={setIsPro}
        />
      )}
    </>
  );
}

function Index() {
  return (
    <div className="h-[100dvh] w-full overflow-hidden bg-background">
      <InteractiveApp />
    </div>
  );
}
