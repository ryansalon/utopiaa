import { NextRequest, NextResponse } from "next/server";
import { MENU_ITEMS, MenuItem } from "@/data/menu";
import { CAFE_INFO } from "@/data/cafe";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface ChatResponsePayload {
  reply: string;
  recommendedItemIds: string[];
  suggestedFollowUps: string[];
  outOfScope?: boolean;
  detectedLang?: string;
  mode: "gemini" | "concierge";
}

type SupportedLang =
  | "en"
  | "tl"
  | "ceb"
  | "ko"
  | "ja"
  | "zh"
  | "fr"
  | "es"
  | "de"
  | "it"
  | "pt"
  | "th"
  | "vi"
  | "ru";

type IntentType =
  | "greeting"
  | "thanks"
  | "identity"
  | "browsing"
  | "item"
  | "budget"
  | "prices"
  | "bestsellers"
  | "milk"
  | "sweetness"
  | "noncoffee"
  | "hot"
  | "cold"
  | "food"
  | "directions"
  | "hours"
  | "seating"
  | "contact"
  | "ordering"
  | "offtopic";

const EXPLICIT_LANG_PATTERNS: [SupportedLang, RegExp][] = [
  ["es", /\b(spanish|español|espanol|castellano)\b/i],
  ["fr", /\b(french|français|francais)\b/i],
  ["de", /\b(german|deutsch)\b/i],
  ["it", /\b(italian|italiano)\b/i],
  ["pt", /\b(portuguese|português|portugues)\b/i],
  ["ru", /\b(russian|русский)\b/i],
  ["ko", /\b(korean|hangul|한국어)\b/i],
  ["ja", /\b(japanese|nihongo|日本語)\b/i],
  ["zh", /\b(chinese|mandarin|cantonese|中文|普通话)\b/i],
  ["th", /\b(thai|ภาษาไทย)\b/i],
  ["vi", /\b(vietnamese|tiếng việt|tieng viet)\b/i],
  ["tl", /\b(tagalog|filipino)\b/i],
  ["ceb", /\b(bisaya|cebuano|binisaya|visayan)\b/i],
  ["en", /\b(english|ingles)\b/i],
];

function detectExplicitLanguage(text: string): SupportedLang | null {
  for (const [lang, pattern] of EXPLICIT_LANG_PATTERNS) {
    if (pattern.test(text)) return lang;
  }
  return null;
}

function isPureLanguageSwitchOrGreet(text: string): boolean {
  const q = text.trim().toLowerCase();
  const explicit = detectExplicitLanguage(q);
  if (!explicit) return false;
  const stripped = q
    .replace(
      /\b(spanish|español|espanol|castellano|french|français|francais|german|deutsch|italian|italiano|portuguese|português|portugues|russian|korean|hangul|japanese|nihongo|chinese|mandarin|cantonese|thai|vietnamese|tiếng việt|tieng viet|tagalog|filipino|bisaya|cebuano|binisaya|visayan|english|ingles)\b/gi,
      ""
    )
    .replace(
      /\b(greet|welcome|say|hi|hello|hola|me|in|speak|talk|reply|respond|chat|switch|change|use|to|please|can|you|could|language|lang|mode|only)\b/gi,
      ""
    )
    .replace(/[^a-z0-9\u00C0-\uFFFF]/gi, "")
    .trim();
  return stripped.length === 0;
}

function detectLanguage(text: string): SupportedLang {
  const s = text.trim();
  const q = s.toLowerCase();

  const explicit = detectExplicitLanguage(s);
  if (explicit) return explicit;

  if (/[\uAC00-\uD7AF\u1100-\u11FF]/.test(s)) return "ko";
  if (/[\u3040-\u309F\u30A0-\u30FF]/.test(s)) return "ja";
  if (/[\u4E00-\u9FFF]/.test(s)) return "zh";
  if (/[\u0E00-\u0E7F]/.test(s)) return "th";
  if (/[\u0400-\u04FF]/.test(s)) return "ru";

  if (
    /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i.test(s) &&
    /\b(xin|chào|cảm|ơn|bao|nhiêu|ở|đâu|cà|phê|hoàng|hôn|mở|cửa)\b/i.test(q)
  ) {
    return "vi";
  }

  if (
    /\b(maayong|tagpila|pila|asa\s|unsa|unsay|lami|kape|ganahan|bugnaw|abli|palit|walay|kaayo|diri|didto|nindot|sakay)\b/.test(
      q
    )
  ) {
    return "ceb";
  }

  if (
    /\b(magkano|saan|masarap|pwede|pabili|meron|mayroon|kailan|paano|bukas\s+ba|malamig|mainit|matamis|kumusta|kamusta|salamat|po\b|kayo|ninyo|inyo|gusto\s+ko)\b/.test(
      q
    )
  ) {
    return "tl";
  }

  if (
    /\b(bonjour|bonsoir|salut|merci|combien|où|ou\s+est|coucher\s+de\s+soleil|boisson|recommander|ouvert|horaires|prix|lait\s+d'avoine|s'il\s+vous\s+plaît|café\s+glacé|comment\s+aller)\b/.test(
      q
    )
  ) {
    return "fr";
  }

  if (
    /\b(hola|buenos\s+días|buenas|gracias|cuánto|cuanto|dónde|donde\s+está|atardecer|bebida|precio|abierto|horario|recomendar|leche\s+de\s+avena|cómo\s+llegar|como\s+llegar|quiero|café\s+frío)\b/.test(
      q
    )
  ) {
    return "es";
  }

  if (
    /\b(hallo|guten\s+tag|guten\s+morgen|danke|wie\s+viel|wo\s+ist|kaffee|sonnenuntergang|preis|preise|geöffnet|offen|empfehlen|getränk|hafermilch|süß|wie\s+komme\s+ich)\b/.test(
      q
    )
  ) {
    return "de";
  }

  if (
    /\b(ciao|buongiorno|buonasera|grazie|quanto\s+costa|dove\s+si\s+trova|tramonto|caffè|prezzo|aperto|orari|consigli|latte\s+d'avena|come\s+arrivare)\b/.test(
      q
    )
  ) {
    return "it";
  }

  if (
    /\b(olá|bom\s+dia|boa\s+tarde|obrigado|obrigada|quanto\s+custa|onde\s+fica|pôr\s+do\s+sol|por\s+do\s+sol|aberto|horário|bebida|recomendar|leite\s+de\s+aveia|como\s+chegar)\b/.test(
      q
    )
  ) {
    return "pt";
  }

  return "en";
}

function pickVariant(variants: string[], seed: number): string {
  return variants[Math.abs(seed) % variants.length];
}

const LOCALIZED_COPY: Record<
  SupportedLang,
  {
    offTopic: string[];
    followUps: string[];
    greeting: string[];
    thanks: string;
    identity: string;
    browsing: string;
    bestsellers: string[];
    prices: string;
    milk: string;
    sweetness: string;
    noncoffee: string;
    hot: string;
    cold: string;
    food: string;
    directions: string;
    hours: string;
    seating: string;
    contact: string;
    ordering: string;
  }
> = {
  en: {
    offTopic: [
      "Haha, you got me there—that's way beyond my barista intellect! My brain pretty much runs on espresso, warm banana bread, and Camiguin sunsets up here in Quiboro. What are you in the mood to drink today?",
      "Ooh, that one's honestly outside my barista intellect! I'm much better at dialing in a Spanish Latte or helping you time the 5 PM sunset over White Island than answering random trivia. Want a quick drink recommendation?",
    ],
    followUps: ["I like it creamy & sweet", "Something bold & iced", "Combo under ₱350", "Best time for sunset?"],
    greeting: [
      "Hey there! Good to see you—how's your day in Camiguin going? Looking for something iced to cool down, or planning a 5 PM sunset coffee up on the ridge?",
      "Maayong adlaw! Welcome up to Utopia. Are you craving something sweet and creamy today, or more of a bold, crisp coffee?",
    ],
    thanks:
      "Anytime at all! Take your time browsing—and if you're heading up for sunset later, locking in a pre-order makes grabbing a deck seat way easier.",
    identity:
      "I'm your friendly barista host here at **Utopia Café**! Think of me like the person behind the espresso bar—I can help you pick a drink for your mood, swap to oat milk, plan a budget combo, or help you find your way up Quiboro in almost any language.",
    browsing:
      "No rush at all! Take a look around—if you get curious about what pairs best with the White Island sunset later, just give me a shout.",
    bestsellers: [
      "Honestly, if you're only getting one thing up here, go for the **Quiboro Spanish Latte** (₱165)—it's super smooth and creamy without being cloying, especially iced while looking out at White Island. And if you're a little hungry, a warm slice of **Toasted Walnut Banana Bread** (₱135) hits the spot. Do you usually lean sweet or stronger espresso?",
      "My personal go-to when friends visit Camiguin for the first time is the **White Island Sea-Salt Americano** (₱160) if they like crisp coffee with a savory cream cap—or the **Quiboro Spanish Latte** (₱165) if they want something comforting and velvety. Are you more in a sweet mood or bold-coffee mood right now?",
    ],
    prices:
      "Pretty chill for a cliffside spot—our coffees and matcha sit around **₱160–₱195**, warm house pastries are **₱125–₱135**, and proper savory plates run **₱245–₱295**. Got a budget in mind? Tell me a number and I'll build you a nice combo.",
    milk:
      "Oh yeah, we've got you—you can swap any latte or matcha to **Oat Milk (+₱35)** or **Almond Milk (+₱35)**. Honestly, the **Hibok-Hibok Dirty Matcha** with oat milk is unreal if you haven't tried it yet.",
    sweetness:
      "Totally up to you—we can make anything **half-sweet (50%)** or **zero sugar**, and throw in an **extra shot (+₱40)** if you need a real wakeup call. If you're not a sweet-drink person, you'll probably love the **White Island Sea-Salt Americano** or **Camiguin Calamansi Cold Brew**.",
    noncoffee:
      "Got you covered! Our **Highland Iced Matcha** (₱165) is pure whisked Uji matcha with zero coffee—super smooth and earthy. And if you're hungry, our banana bread and sandwiches are great on their own too.",
    hot:
      "Nothing beats a hot mug when that cool mountain breeze rolls off Mt. Hibok-Hibok. I'd go for a hot **Quiboro Spanish Latte** with a warm **Volcanic Dark Fudge Brownie** (₱125)—total comfort.",
    cold:
      "Ugh, the Camiguin sun can really hit around midday, right? Get the **Camiguin Calamansi Cold Brew** (₱170)—it's cold brew with bright local calamansi and tonic, super crisp. Or the **White Island Sea-Salt Americano** if you want that silky cold foam on top.",
    food:
      "If you're actually hungry, the **Tipsy Pig Sourdough Melt** (₱295) is seriously filling, and the **Fiery Garlic Cliffside Bites** (₱245) are awesome to share while waiting for sunset. Just want a snack with coffee? Definitely our **Toasted Walnut Banana Bread** (₱135).",
    directions:
      "We're right up on the cliff in **Brgy. Quiboro, Mambajao**, just near the Mt. Hibok-Hibok Volcano Observatory (`6PG5+W5W`). If you're coming from Mambajao proper, any habal-habal or tricycle knows us—takes about 10–15 minutes uphill (roughly ₱20–₱50). Riding your own scooter? Super easy paved climb with parking right beside the deck.",
    hours:
      "We're open **8:00 AM to 8:00 PM** (just peek at our socials on Tuesdays in case we do a quick maintenance day). Honestly, the two magic windows are **8–10:30 AM** for crisp mountain air, or **4–5:45 PM** when the whole sky turns gold behind White Island.",
    seating:
      "You've got the best of both worlds—breezy open-air tables right on the cliff rail facing White Island, plus shaded timber tables inside if you're visiting at noon or bringing a laptop to get a little work done.",
    contact:
      "You can call or text us directly at **0960 480 7823** if you're bringing a bigger group for sunset! We're also on Facebook, Instagram, and TikTok—and super grateful for our **4.5★ rating from 409 guests** on Google.",
    ordering:
      "Super easy—you can pre-order for a **4:00–5:30 PM Sunset slot** so your drinks are waiting when you ride up, or pick **Counter Pickup**, **Table Dine-In**, or **Mambajao Delivery (+₱45)**. We take **GCash, Maya, Card, or Cash** right at the counter.",
  },
  tl: {
    offTopic: [
      "Haha, lagpas na po 'yan sa aking barista intellect! Puro kape, mainit na banana bread, at Camiguin sunset lang talaga ang takbo ng utak ko dito sa Quiboro. Anong kape po ang trip ninyo ngayon?",
      "Naku, labas na po 'yan sa barista intellect ko! Mas magaling po akong magtimpla ng Spanish Latte o magturo ng daan paakyat ng Quiboro. May gusto po ba kayong i-try sa menu?",
    ],
    followUps: ["Gusto ko creamy at matamis", "Matapang na iced coffee", "Combo under ₱350", "Anong oras ang sunset?"],
    greeting: [
      "Uy, magandang araw! Kumusta po ang gala ninyo sa Camiguin? Naghahanap ba kayo ng pampalamig ngayon o nagpaplano para sa 5 PM sunset coffee dito sa taas?",
    ],
    thanks: "Walang anuman po! Chill lang sa pagpili—sabihin ninyo lang kung gusto ninyo ng pairing recommendation.",
    identity:
      "Ako po ang barista host ninyo dito sa **Utopia Café**! Parang kausap ninyo lang ako sa counter—tanong lang po tungkol sa drinks, oat milk, budget combo, o daan paakyat ng Quiboro.",
    browsing: "Sige lang po, take your time! Sabihan ninyo lang ako kapag may natipuhan kayo o gusto ninyo ng recommendation.",
    bestsellers: [
      "Sa totoo lang, kung isa lang ang oorderin ninyo dito, **Quiboro Spanish Latte** (₱165) talaga—smooth at creamy habang nakatanaw sa White Island. Kung may kaunting gutom, sabayan ninyo ng mainit na **Toasted Walnut Banana Bread** (₱135). Mas gusto ninyo ba ng matamis o medyo matapang na kape?",
    ],
    prices:
      "Sakto lang po presyo namin—mga kape at matcha ay **₱160–₱195**, pastries ay **₱125–₱135**, at savory meals ay **₱245–₱295**. Sabihin ninyo lang po ang budget ninyo at gagawan ko kayo ng sulit na combo!",
    milk:
      "Oo naman po! Pwede nating i-swap sa **Oat Milk (+₱35)** o **Almond Milk (+₱35)** ang kahit anong latte o matcha. Sobrang sarap po ng **Hibok-Hibok Dirty Matcha** kapag oat milk!",
    sweetness:
      "Pwedeng-pwede nating i-adjust—**50% less sweet** o **walang asukal**, tapos pwede rin mag-**extra shot (+₱40)**. Kung ayaw ninyo ng matamis, magugustuhan ninyo ang **White Island Sea-Salt Americano** o **Camiguin Calamansi Cold Brew**.",
    noncoffee:
      "Meron po! Subukan ninyo ang **Highland Iced Matcha** (₱165)—purong Uji matcha, walang kape, swabe lang ang lasa.",
    hot:
      "Kapag malamig ang simoy ng hangin galing Mt. Hibok-Hibok, sarap ng mainit na **Quiboro Spanish Latte** sabay **Volcanic Dark Fudge Brownie** (₱125).",
    cold:
      "Ang init sa baba 'no? Pampapresko talaga ang **Camiguin Calamansi Cold Brew** (₱170) o **White Island Sea-Salt Americano** (₱160)—swak na swak pangontra sa init.",
    food:
      "Kung busugan ang hanap, solid ang **Tipsy Pig Sourdough Melt** (₱295) at **Fiery Garlic Cliffside Bites** (₱245). Pang-partner lang sa kape? **Toasted Walnut Banana Bread** (₱135) ang laging nauubos dito.",
    directions:
      "Nandito lang kami sa cliffside ng **Brgy. Quiboro, Mambajao**, malapit sa Mt. Hibok-Hibok Volcano Observatory (`6PG5+W5W`). Mula bayan ng Mambajao, 10–15 minutes lang paakyat sakay ng habal-habal o tricycle (₱20–₱50). May maluwag din pong parking kung naka-motor o kotse kayo.",
    hours:
      "Bukas kami **8:00 AM – 8:00 PM**. Personal tip ko: ang ganda dito ng **8–10:30 AM** dahil presko pa, o kaya **4–5:45 PM** para abutan ninyo ang golden sunset sa White Island!",
    seating:
      "May open-air deck kami na nakaharap mismo sa White Island, tapos may preskong indoor timber tables din kung tanghali kayo pupunta o magla-laptop.",
    contact:
      "Pwede kayong tumawag o mag-text sa **0960 480 7823** lalo na kung marami kayo sa sunset! Nasa Facebook, Instagram, at TikTok din kami.",
    ordering:
      "Madali lang—pwede kayong mag-**Sunset Pre-Order (4:00–5:30 PM)** para ready na pagdating ninyo, o **Pickup / Dine-In / Mambajao Delivery (+₱45)** gamit ang **GCash, Maya, Card, o Cash**.",
  },
  ceb: {
    offTopic: [
      "Haha, lapas na gyud na sa akong barista intellect! Puro ra gyud kape, init nga banana bread, ug White Island sunset akong nahibaw-an diri sa Quiboro. Unsay lami imnon nimo karon?",
    ],
    followUps: ["Ganahan ko'g creamy", "Isog nga iced coffee", "Combo ubos sa ₱350", "Unsang orasa ang sunset?"],
    greeting: [
      "Maayong adlaw! Kumusta ang suroy sa Camiguin? Nangita ba ka og bugnaw nga kape karon o mag-apas ka sa 5 PM sunset diri sa taas?",
    ],
    thanks: "Walay sapayan gyud! Tan-aw-tan-aw lang usa diha—ingna lang ko kung gusto ka'g pairing.",
    identity:
      "Ako imong barista host diri sa **Utopia Café**! Murag nag-estorya ra ta sa counter—pangutana lang bahin sa kape, oat milk, budget combo, o unsaon pag-ari sa Quiboro.",
    browsing: "Sige lang, ayaw pagdali! Ingna lang ko unya kung naay nakapadani nimo.",
    bestsellers: [
      "Sa tinuod lang, kung usa ra imong tilawan diri, **Quiboro Spanish Latte** (₱165) gyud—creamy pero dili luod, samot na bugnaw samtang nagtan-aw sa White Island. Paresi pud og init nga **Toasted Walnut Banana Bread** (₱135). Mas ganahan ba ka og tam-is o isog-isog nga kape?",
    ],
    prices:
      "Sulit ra kaayo among presyo—kape ug matcha kay **₱160–₱195**, pastries kay **₱125–₱135**, ug pagkaon kay **₱245–₱295**. Pila man imong budget aron kaparesan nato?",
    milk: "Oo uy! Pwede nato ilisan og **Oat Milk (+₱35)** o **Almond Milk (+₱35)**—lami kaayo ang **Hibok-Hibok Dirty Matcha** kung oat milk!",
    sweetness: "Pwede kaayo nato i-adjust sa **50% less sweet** o **walay asukar**, ug pwede pud **extra shot (+₱40)**. Kung di ka ganahan og tam-is, solid ang **Sea-Salt Americano** o **Calamansi Cold Brew**.",
    noncoffee: "Naa! Tilawi among **Highland Iced Matcha** (₱165)—pure Uji matcha, walay kape, hayahay kaayo imnon.",
    hot: "Kung bugnaw ang hangin diri sa Quiboro, lami gyud kaayo ang init nga **Quiboro Spanish Latte** ug **Volcanic Dark Fudge Brownie** (₱125).",
    cold: "Init kaayo sa ubos 'no? Presko kaayo pangontra sa init ang **Camiguin Calamansi Cold Brew** (₱170) ug **White Island Sea-Salt Americano** (₱160)!",
    food: "Kung gigutom ka, busog gyud ka sa **Tipsy Pig Sourdough Melt** (₱295) ug **Fiery Garlic Cliffside Bites** (₱245). Kung snack lang, **Toasted Walnut Banana Bread** (₱135) gyud!",
    directions:
      "Naa ra mi sa cliffside sa **Brgy. Quiboro, Mambajao**, duol sa Mt. Hibok-Hibok Volcano Observatory (`6PG5+W5W`). Gikan sa lungsod sa Mambajao, 10–15 minutos ra sakay og habal-habal o tricycle (₱20–₱50).",
    hours: "Abli mi **8:00 AM – 8:00 PM**. Pinakanindot gyud moari mga **8–10:30 AM** o **4–5:45 PM** aron maabtan nimo ang sunset sa White Island!",
    seating: "Naa mi open-air deck nga atubang gyud sa White Island, ug naa puy landong nga indoor tables kung udto ka moari.",
    contact: "Tawag o text lang sa **0960 480 7823** kung grupo mo! Naa pud mi sa Facebook, Instagram, ug TikTok.",
    ordering: "Sayon ra—pwede ka mag-**Sunset Pre-Order (4:00–5:30 PM)**, **Pickup**, **Dine-In**, o **Mambajao Delivery (+₱45)** gamit ang **GCash, Maya, Card, o Cash**.",
  },
  ko: {
    offTopic: [
      "하하, 그 질문은 제 바리스타 머리로는 살짝 무리네요! 저는 카미긴 Quiboro 절벽에서 커피 내리고 선셋 시간 챙겨드리는 게 전부거든요. 오늘은 어떤 음료가 당기세요?",
    ],
    followUps: ["부드럽고 달달한 커피", "시원하고 깔끔한 커피", "350페소 이하 콤보", "선셋 몇 시가 좋아요?"],
    greeting: [
      "안녕하세요! 카미긴 여행 잘 즐기고 계신가요? 시원한 아이스 커피 한 잔 찾으세요, 아니면 화이트 아일랜드 노을 보러 올라오실 계획이세요?",
    ],
    thanks: "별말씀을요! 천천히 둘러보시고 궁금한 거 있으면 언제든 편하게 말 걸어주세요.",
    identity: "저는 **Utopia Café** 바리스타예요! 매장 카운터에서 얘기하듯 편하게 메뉴 추천이나 오트밀크 변경, 선셋 시간, 오시는 길 뭐든 물어보세요.",
    browsing: "네, 편하게 구경하세요! 고르다가 고민되시면 언제든 불러주세요.",
    bestsellers: [
      "솔직히 처음 오셨다면 **Quiboro Spanish Latte** (₱165)를 제일 추천해요—너무 달지 않고 부드러워서 화이트 아일랜드 보면서 마시기 딱 좋거든요. 출출하시면 따뜻한 **Toasted Walnut Banana Bread** (₱135) 같이 드셔보세요. 평소 달달한 편을 좋아하세요, 아니면 깔끔하고 진한 커피 쪽이세요?",
    ],
    prices: "커피·말차는 **₱160–₱195**, 베이커리는 **₱125–₱135**, 식사류는 **₱245–₱295** 정도예요. 대략적인 예산 알려주시면 딱 맞게 조합해 드릴게요!",
    milk: "물론이죠! 라떼나 말차는 전부 **오트밀크(+₱35)**나 **아몬드밀크(+₱35)**로 바꿀 수 있어요. 개인적으로 **Hibok-Hibok Dirty Matcha**에 오트밀크 조합 진짜 강추해요.",
    sweetness: "당도는 **50% 덜 달게**나 **무당(0%)**으로 조절 가능하고 **샷 추가(+₱40)**도 돼요. 안 단 커피 좋아하시면 **White Island Sea-Salt Americano**나 **Calamansi Cold Brew**가 딱일 거예요.",
    noncoffee: "커피 안 드시면 우지 말차로 바로 격불해 드리는 **Highland Iced Matcha** (₱165) 정말 깔끔하고 부드러워요!",
    hot: "고원 바람 선선할 때는 따뜻한 **Quiboro Spanish Latte**에 꾸덕한 **Volcanic Dark Fudge Brownie** (₱125)가 최고예요.",
    cold: "카미긴 낮 햇볕엔 역시 시원한 게 최고죠! 상큼한 **Camiguin Calamansi Cold Brew** (₱170)나 부드러운 짭짤 크림 올라간 **White Island Sea-Salt Americano** (₱160) 추천해요.",
    food: "든든하게 드실 거면 **Tipsy Pig Sourdough Melt** (₱295)랑 **Fiery Garlic Cliffside Bites** (₱245)가 인기 많고, 커피랑 가볍게 곁들일 땐 **Toasted Walnut Banana Bread** (₱135)가 제일 잘 나가요.",
    directions: "맘바하오 **Brgy. Quiboro** 절벽 위, 히복히복 화산 관측소 바로 근처(`6PG5+W5W`)에 있어요. 시내에서 트라이시클이나 하발하발 타시면 10~15분(₱20–₱50)이면 올라오세요!",
    hours: "매일 **오전 8시~오후 8시**까지 열어요. 솔직히 아침 **8~10시 반** 바람 선선할 때랑 **오후 4시~5시 45분** 노을 질 때가 제일 예뻐요.",
    seating: "화이트 아일랜드가 바로 보이는 야외 테라스도 있고, 한낮에 시원하게 쉴 수 있는 실내 원목 테이블도 있어요.",
    contact: "단체로 노을 보러 오실 거면 **0960 480 7823**으로 편하게 연락 주세요!",
    ordering: "선셋 시간(**4:00–5:30 PM**) 맞춰 미리 주문해 두시면 도착하자마자 바로 받으실 수 있어요. **GCash, Maya, 카드, 현금** 다 됩니다!",
  },
  ja: {
    offTopic: [
      "ははっ、それはちょっと私のバリスタ脳には難しすぎますね！カミギン島のコーヒーとバナナブレッド、夕日のことばかり考えているので…今日はどんな一杯が気分ですか？",
    ],
    followUps: ["甘くてクリーミーなのがいい", "すっきりアイスコーヒー", "₱350以下のセット", "夕日は何時がベスト？"],
    greeting: ["こんにちは！カミギン島は楽しんでいますか？冷たいコーヒーでひと休みしたい気分ですか、それとも夕日に合わせて立ち寄るご予定ですか？"],
    thanks: "いえいえ、いつでもどうぞ！ゆっくり見ていってくださいね。",
    identity: "**Utopia Café** のバリスタです！カウンターでお話しするみたいに、ドリンク選びやオーツミルク変更、夕日の時間など何でも気軽に聞いてくださいね。",
    browsing: "ごゆっくりどうぞ！迷ったらいつでも声をかけてくださいね。",
    bestsellers: [
      "正直、迷ったらまず **Quiboro Spanish Latte** (₱165) を飲んでほしいです！甘すぎずまろやかで、ホワイトアイランドを眺めながら飲むアイスが最高なんですよ。小腹が空いていたら温かい **Toasted Walnut Banana Bread** (₱135) もぜひ。普段は甘め派ですか、それともすっきりビター派ですか？",
    ],
    prices: "コーヒー・抹茶が **₱160–₱195**、ペイストリーが **₱125–₱135**、フードが **₱245–₱295** です。ご予算があればぴったりの組み合わせを考えますよ！",
    milk: "はい、ミルク系は全部 **オーツミルク(+₱35)** か **アーモンドミルク(+₱35)** に変更できます！**Hibok-Hibok Dirty Matcha** × オーツミルクは本当におすすめです。",
    sweetness: "甘さは **50%控えめ** や **無糖(0%)** に調整できますし、**エスプレッソ追加(+₱40)** もOKです。甘さ控えめ派なら **Sea-Salt Americano** か **Calamansi Cold Brew** が気に入るはずです。",
    noncoffee: "コーヒー以外なら宇治抹茶の **Highland Iced Matcha** (₱165) がとても人気ですよ！",
    hot: "高原の風が涼しい時間は、ホットの **Quiboro Spanish Latte** と温かい **Volcanic Dark Fudge Brownie** (₱125) がたまりません。",
    cold: "暑い午後には爽やかな **Camiguin Calamansi Cold Brew** (₱170) か、塩クリームが絶妙な **White Island Sea-Salt Americano** (₱160) が一番すっきりしますよ！",
    food: "しっかり食べたいなら **Tipsy Pig Sourdough Melt** (₱295) と **Fiery Garlic Cliffside Bites** (₱245)、コーヒーのお供なら **Toasted Walnut Banana Bread** (₱135) が定番です。",
    directions: "マンバハオ **Brgy. Quiboro** の高台、ヒボックヒボック火山観測所のすぐ近く（`6PG5+W5W`）です。中心部からバイクやトライシクルで10〜15分（₱20–₱50）ですよ。",
    hours: "毎日 **8:00 AM – 8:00 PM** 営業しています。個人的には涼しい **8:00–10:30 AM** か、夕日が沈む **4:00–5:45 PM** が一番おすすめです！",
    seating: "ホワイトアイランドを一望できるテラス席と、日中でも涼しい屋内テーブルの両方がありますよ。",
    contact: "グループのご相談は **0960 480 7823** までお気軽にどうぞ！",
    ordering: "夕日前の **4:00–5:30 PM 事前注文** にしておくと到着後すぐ受け取れて便利ですよ。**GCash・Maya・カード・現金** すべて使えます！",
  },
  zh: {
    offTopic: [
      "哈哈，这题可超出我的咖啡师大脑啦！我满脑子都是甘米银的浓缩咖啡、烤香蕉面包和白岛日落。今天想喝点什么呀？",
    ],
    followUps: ["想要丝滑微甜的", "清爽冰咖啡", "₱350以内套餐", "几点看日落最好？"],
    greeting: ["嗨，欢迎来到 **Utopia Café**！在甘米银玩得开心吗？想来杯冰饮解解暑，还是打算傍晚来山上看白岛日落？"],
    thanks: "不客气啦！慢慢逛，有想问的随时喊我。",
    identity: "我是 **Utopia Café** 的咖啡师向导，就像在吧台聊天一样，选饮品、换燕麦奶、看日落时间或者问路都可以直接问我！",
    browsing: "没关系，慢慢看！挑好或者拿不定主意随时叫我。",
    bestsellers: [
      "说实话，如果只点一杯的话，我最推荐 **Quiboro Spanish Latte** (₱165)—丝滑顺口又不会太甜，对着白岛喝冰的特别舒服。有点饿的话配一份温热的 **Toasted Walnut Banana Bread** (₱135) 绝了！你平时偏爱香甜一点的还是浓郁清爽一点的咖啡？",
    ],
    prices: "咖啡和抹茶 **₱160–₱195**，甜点 **₱125–₱135**，主食 **₱245–₱295**。告诉我你的预算，我帮你搭一套最划算的！",
    milk: "有的！拿铁和抹茶都可以换成 **燕麦奶(+₱35)** 或 **杏仁奶(+₱35)**，**Hibok-Hibok Dirty Matcha** 配燕麦奶超级好喝。",
    sweetness: "甜度都能按你口味调成 **半糖(50%)** 或 **无糖(0%)**，也可以加浓缩 **(+₱40)**。不喜欢甜的话试试 **Sea-Salt Americano** 或 **Calamansi Cold Brew**。",
    noncoffee: "不喝咖啡的话，现打宇治抹茶做的 **Highland Iced Matcha** (₱165) 特别顺滑清爽！",
    hot: "山风凉的时候，来杯热 **Quiboro Spanish Latte** 配温热的 **Volcanic Dark Fudge Brownie** (₱125) 最治愈了。",
    cold: "甘米银大太阳下，**Camiguin Calamansi Cold Brew** (₱170) 配当地小青桔特别解渴，或者来杯咸奶盖的 **White Island Sea-Salt Americano** (₱160)！",
    food: "想吃饱推荐 **Tipsy Pig Sourdough Melt** (₱295) 和 **Fiery Garlic Cliffside Bites** (₱245)；配咖啡的话 **Toasted Walnut Banana Bread** (₱135) 几乎每桌必点。",
    directions: "我们在 **Brgy. Quiboro, Mambajao** 悬崖边，靠近火山观测站（`6PG5+W5W`）。从镇中心坐摩托或三轮车上来大概 10–15 分钟（₱20–₱50），自己骑车门外也好停。",
    hours: "每天 **8:00 AM – 8:00 PM** 营业。私心最推荐早上 **8:00–10:30 AM** 或者下午 **4:00–5:45 PM** 看白岛日落！",
    seating: "有正对白岛的露天悬崖露台，也有中午避暑很舒服的室内原木座。",
    contact: "人多看日落可以直接打或发短信给 **0960 480 7823** 哦！",
    ordering: "可以提前预订 **4:00–5:30 PM 日落时段**，到店直接拿；自取、堂食或 Mambajao 外送(+₱45) 都行，支持 **GCash、Maya、刷卡或现金**。",
  },
  fr: {
    offTopic: [
      "Haha, là tu dépasses largement mon intellect de barista ! Moi je ne vis que pour les espressos, le banana bread tiède et les couchers de soleil sur White Island. Qu'est-ce qui te ferait envie à boire aujourd'hui ?",
    ],
    followUps: ["Plutôt doux et crémeux", "Un café glacé bien frais", "Combo sous ₱350", "Heure du coucher de soleil ?"],
    greeting: ["Salut, bienvenue sur les hauteurs de Quiboro ! Comment se passe ton séjour à Camiguin ? Plutôt envie d'un café glacé ou tu prépares ta venue pour le coucher de soleil ?"],
    thanks: "Avec grand plaisir ! Prends ton temps pour explorer la carte, je suis juste là si tu hésites.",
    identity: "Je suis ton barista chez **Utopia Café**—comme si on discutait au comptoir ! Demande-moi un conseil café, du lait d'avoine, un combo budget ou le chemin jusqu'à Quiboro.",
    browsing: "Prends tout ton temps ! Fais-moi signe dès que tu veux un petit conseil.",
    bestsellers: [
      "Franchement, si tu ne devais goûter qu'un seul truc ici, prends le **Quiboro Spanish Latte** (₱165)—velouté sans être trop sucré, surtout glacé face à White Island. Avec une tranche tiède de **Toasted Walnut Banana Bread** (₱135), c'est un bonheur. Tu préfères plutôt doux ou espresso bien corsé ?",
    ],
    prices: "C'est super raisonnable : **₱160–₱195** pour les cafés et matchas, **₱125–₱135** pour nos pâtisseries et **₱245–₱295** pour le salé. Dis-moi ton budget et je te prépare un duo !",
    milk: "Bien sûr ! On propose **Lait d'avoine (+₱35)** et **Lait d'amande (+₱35)**—le **Hibok-Hibok Dirty Matcha** au lait d'avoine est incroyable.",
    sweetness: "On ajuste le sucre comme tu veux (**50%** ou **0%**) et on peut ajouter un **shot d'espresso (+₱40)**. Si tu n'aimes pas trop sucré, fonce sur le **Sea-Salt Americano** ou le **Calamansi Cold Brew**.",
    noncoffee: "Sans café, notre **Highland Iced Matcha** (₱165) fouetté à la minute est ultra doux et frais.",
    hot: "Avec la brise des hauteurs, un **Quiboro Spanish Latte chaud** avec notre **Volcanic Dark Fudge Brownie** (₱125), c'est parfait.",
    cold: "Sous le soleil de Camiguin, le **Camiguin Calamansi Cold Brew** (₱170) ou le **White Island Sea-Salt Americano** (₱160) rafraîchissent tout de suite !",
    food: "Si tu as vraiment faim, le **Tipsy Pig Sourdough Melt** (₱295) et les **Fiery Garlic Cliffside Bites** (₱245) sont top. Pour le goûter, notre **Toasted Walnut Banana Bread** (₱135) part toujours très vite.",
    directions: "On est perchés à **Brgy. Quiboro, Mambajao**, juste à côté de l'Observatoire du volcan (`6PG5+W5W`)—compte 10–15 min en tricycle ou scooter depuis le centre (₱20–₱50).",
    hours: "Ouvert tous les jours **8h00 – 20h00**. Mon conseil : viens soit entre **8h et 10h30** pour la fraîcheur, soit entre **16h et 17h45** pour le coucher de soleil sur White Island !",
    seating: "Tu as le choix entre notre terrasse panoramique face à White Island et des tables intérieures ombragées.",
    contact: "Tu peux nous appeler ou envoyer un SMS au **0960 480 7823** pour les groupes !",
    ordering: "Tu peux précommander pour **16h00–17h30** afin que tout soit prêt à ton arrivée, ou choisir retrait, sur place ou livraison à Mambajao (+₱45) via **GCash, Maya, Carte ou Espèces**.",
  },
  es: {
    offTopic: [
      "¡Jaja, ahí sí me agarraste—eso ya se pasa de mi intelecto de barista! Mi cabeza solo piensa en espresso, banana bread tibio y atardeceres frente a White Island. ¿Qué te provoca tomar hoy?",
    ],
    followUps: ["Algo cremoso y dulce", "Café frío e intenso", "Combo bajo ₱350", "¿Mejor hora del atardecer?"],
    greeting: ["¡Hola! ¿Qué tal va tu viaje por Camiguin? ¿Buscas algo bien frío para el calor o planeando subir a ver el atardecer de las 5 PM sobre White Island?"],
    thanks: "¡Con mucho gusto! Mira la carta tranquilo y avísame si quieres que te recomiende algo.",
    identity: "Soy tu barista aquí en **Utopia Café**—como charlar en la barra. Pregúntame por cafés, leche de avena, combos, horarios del atardecer o cómo subir a Quiboro.",
    browsing: "¡Sin prisa! Mira todo con calma y me dices cuando se te antoje algo.",
    bestsellers: [
      "Sinceramente, si solo vas a probar una cosa aquí, ve por el **Quiboro Spanish Latte** (₱165)—es cremoso sin empalagar, buenísimo con hielo mirando a White Island. Y si tienes algo de hambre, nuestro **Toasted Walnut Banana Bread** tibio (₱135) vuela. ¿Sueles preferir café dulce o más intenso?",
    ],
    prices: "Súper accesible: cafés y matcha están entre **₱160 y ₱195**, repostería **₱125–₱135** y platos salados **₱245–₱295**. Si me dices tu presupuesto te armo un combo rico.",
    milk: "¡Claro! Puedes cambiar a **Leche de Avena (+₱35)** o **Almendra (+₱35)** en cualquier latte o matcha—el **Hibok-Hibok Dirty Matcha** con avena queda brutal.",
    sweetness: "Lo ajustamos a tu gusto: **50% menos dulce** o **sin azúcar**, más **shot extra (+₱40)** si lo quieres fuerte. Si no te va lo dulce, el **Sea-Salt Americano** o el **Calamansi Cold Brew** te van a encantar.",
    noncoffee: "Sin café, nuestro **Highland Iced Matcha** (₱165) batido al momento es súper suave y refrescante.",
    hot: "Cuando sopla la brisa fresca de la montaña, un **Quiboro Spanish Latte caliente** con **Volcanic Dark Fudge Brownie** (₱125) es gloria pura.",
    cold: "Para el calor de Camiguin, nada como el **Camiguin Calamansi Cold Brew** (₱170) con cítrico local, o el **White Island Sea-Salt Americano** (₱160).",
    food: "Si vienes con hambre, el **Tipsy Pig Sourdough Melt** (₱295) y los **Fiery Garlic Cliffside Bites** (₱245) son buenísimos; para acompañar el café, el **Toasted Walnut Banana Bread** (₱135).",
    directions: "Estamos en el acantilado de **Brgy. Quiboro, Mambajao**, cerquita del Observatorio del Volcán (`6PG5+W5W`). Desde Mambajao son 10–15 min en triciclo o moto (₱20–₱50).",
    hours: "Abrimos de **8:00 AM a 8:00 PM**. Mi consejo personal: sube entre **8 y 10:30 AM** por la brisa fresca, o entre **4 y 5:45 PM** para el atardecer sobre White Island.",
    seating: "Tenemos terraza abierta mirando a White Island y mesas interiores a la sombra por si vienes al mediodía.",
    contact: "Para grupos puedes llamar o escribir al **0960 480 7823**.",
    ordering: "Puedes pre-ordenar para el atardecer (**4:00–5:30 PM**), recoger en barra, pedir en mesa o delivery en Mambajao (+₱45) con **GCash, Maya, Tarjeta o Efectivo**.",
  },
  de: {
    offTopic: [
      "Haha, da hast du meinen Barista-Intellekt überfordert! Ich kenne mich wirklich nur mit Espresso, warmem Bananenbrot und Sonnenuntergängen über White Island aus. Worauf hast du heute Lust?",
    ],
    followUps: ["Eher cremig & mild", "Kräftig & eisgekühlt", "Kombi unter ₱350", "Wann ist Sonnenuntergang?"],
    greeting: ["Hey, willkommen oben in Quiboro! Wie gefällt dir Camiguin bisher? Lust auf einen eiskalten Kaffee oder planst du schon für den 17-Uhr-Sonnenuntergang?"],
    thanks: "Sehr gern! Schau dich ganz entspannt um—sag einfach Bescheid, wenn du einen Tipp möchtest.",
    identity: "Ich bin dein Barista-Host im **Utopia Café**—frag mich wie an der Theke nach Getränken, Hafermilch, Preisen oder der Anfahrt nach Quiboro.",
    browsing: "Ganz ohne Eile! Melde dich einfach, sobald dir etwas ins Auge springt.",
    bestsellers: [
      "Ganz ehrlich: Wenn du nur eine Sache probierst, nimm den **Quiboro Spanish Latte** (₱165)—samtig, nicht zu süß und eisgekühlt mit Blick auf White Island einfach genial. Dazu noch warmes **Toasted Walnut Banana Bread** (₱135). Magst du Kaffee eher mild-süß oder kräftig?",
    ],
    prices: "Ganz entspannt: Kaffee & Matcha liegen bei **₱160–₱195**, Gebäck bei **₱125–₱135** und Herzhaftes bei **₱245–₱295**. Sag mir gern dein Budget für eine Kombi!",
    milk: "Klar! Wir haben **Hafermilch (+₱35)** und **Mandelmilch (+₱35)**—der **Hibok-Hibok Dirty Matcha** mit Hafermilch ist mein Geheimtipp.",
    sweetness: "Wir machen dir alles gern **halb süß (50%)** oder **ungesüßt**, plus **Extra Shot (+₱40)**. Wenn du es kaum süß magst, probier den **Sea-Salt Americano** oder **Calamansi Cold Brew**.",
    noncoffee: "Ohne Kaffee ist unser **Highland Iced Matcha** (₱165) aus Uji-Matcha super frisch und rund.",
    hot: "Wenn oben eine frische Brise weht, passt ein heißer **Quiboro Spanish Latte** mit warmem **Volcanic Dark Fudge Brownie** (₱125) perfekt.",
    cold: "Bei der Camiguin-Sonne erfrischt der **Camiguin Calamansi Cold Brew** (₱170) oder der **White Island Sea-Salt Americano** (₱160) am allerbesten.",
    food: "Für richtigen Hunger empfehle ich den **Tipsy Pig Sourdough Melt** (₱295) und **Fiery Garlic Cliffside Bites** (₱245); zum Kaffee das **Toasted Walnut Banana Bread** (₱135).",
    directions: "Du findest uns oben in **Brgy. Quiboro, Mambajao** nahe dem Vulkanobservatorium (`6PG5+W5W`)—etwa 10–15 Min. bergauf ab Mambajao per Tricycle oder Roller (₱20–₱50).",
    hours: "Wir haben täglich **8:00 – 20:00 Uhr** offen. Mein Tipp: morgens **8:00–10:30 Uhr** für frische Luft oder **16:00–17:45 Uhr** für den Sonnenuntergang!",
    seating: "Es gibt eine offene Terrasse Richtung White Island und schattige Holztische drinnen.",
    contact: "Für Gruppen erreichst du uns unter **0960 480 7823**.",
    ordering: "Du kannst für den Sonnenuntergang (**16:00–17:30**) vorbestellen, abholen, vor Ort essen oder in Mambajao liefern lassen (+₱45)—per **GCash, Maya, Karte oder Bar**.",
  },
  it: {
    offTopic: [
      "Haha, questa va decisamente oltre il mio intelletto da barista! Io penso solo a espresso, banana bread caldo e tramonti su White Island. Cosa ti andrebbe di bere oggi?",
    ],
    followUps: ["Cremoso e morbido", "Fresco e intenso", "Combo sotto ₱350", "Orario del tramonto?"],
    greeting: ["Ciao! Come sta andando a Camiguin? Cerchi qualcosa di fresco o stai programmando il caffè al tramonto delle 17?"],
    thanks: "Figurati! Guarda pure il menu con calma, sono qui se vuoi un consiglio.",
    identity: "Sono il tuo barista di **Utopia Café**—chiedimi pure consigli sul menu, latte d'avena, tramonto o come salire a Quiboro.",
    browsing: "Fai pure con comodo! Scrivimi appena ti viene voglia di qualcosa.",
    bestsellers: [
      "Sinceramente, se devi provare una sola cosa qui, vai sul **Quiboro Spanish Latte** (₱165)—cremoso al punto giusto, fantastico freddo guardando White Island. Con una fetta calda di **Toasted Walnut Banana Bread** (₱135) è perfetto. Di solito preferisci un caffè più dolce o deciso?",
    ],
    prices: "Caffè e matcha **₱160–₱195**, dolci **₱125–₱135**, piatti salati **₱245–₱295**. Dimmi pure il tuo budget!",
    milk: "Certo! Abbiamo **Latte d'Avena (+₱35)** e **Mandorla (+₱35)**—l'**Hibok-Hibok Dirty Matcha** con avena è spaziale.",
    sweetness: "Possiamo farlo **poco dolce (50%)** o **senza zucchero**, anche con **shot extra (+₱40)**. Per un gusto più netto prova il **Sea-Salt Americano** o il **Calamansi Cold Brew**.",
    noncoffee: "Senza caffè ti consiglio l'**Highland Iced Matcha** (₱165), freschissimo!",
    hot: "Con la brezza fresca delle colline, **Quiboro Spanish Latte caldo** e **Volcanic Dark Fudge Brownie** (₱125) sono il massimo.",
    cold: "Con il sole di Camiguin il **Camiguin Calamansi Cold Brew** (₱170) o il **White Island Sea-Salt Americano** (₱160) ti rimettono al mondo!",
    food: "Se hai fame, **Tipsy Pig Sourdough Melt** (₱295) e **Fiery Garlic Cliffside Bites** (₱245); con il caffè il **Toasted Walnut Banana Bread** (₱135).",
    directions: "Siamo a **Brgy. Quiboro, Mambajao**, vicino all'Osservatorio del Vulcano (`6PG5+W5W`)—10–15 min in scooter o triciclo da Mambajao (₱20–₱50).",
    hours: "Aperti **8:00 – 20:00**. Il top è **8:00–10:30** per il fresco o **16:00–17:45** per il tramonto!",
    seating: "Abbiamo sia la terrazza panoramica su White Island sia tavoli interni all'ombra.",
    contact: "Per gruppi chiamaci o scrivici al **0960 480 7823**.",
    ordering: "Puoi preordinare per il tramonto (**16:00–17:30**), ritirare al banco o farti consegnare a Mambajao (+₱45) con **GCash, Maya, Carta o Contanti**.",
  },
  pt: {
    offTopic: [
      "Haha, aí você foi além do meu intelecto de barista! Minha cabeça só funciona pra espresso, banana bread quentinho e pôr do sol em White Island. O que você tá a fim de beber hoje?",
    ],
    followUps: ["Cremoso e suave", "Gelado e forte", "Combo até ₱350", "Hora do pôr do sol?"],
    greeting: ["Olá! Como tá sendo seu dia em Camiguin? Quer algo gelado pra refrescar ou tá planejando o café das 17h no pôr do sol?"],
    thanks: "Imagina! Dá uma olhada com calma e me chama se quiser uma dica.",
    identity: "Sou seu barista aqui no **Utopia Café**—pode perguntar de tudo sobre o cardápio, leite de aveia, pôr do sol ou como subir até Quiboro.",
    browsing: "Sem pressa! Me chama quando quiser uma recomendação.",
    bestsellers: [
      "Sendo sincero, se for escolher só uma coisa, vai de **Quiboro Spanish Latte** (₱165)—super cremoso sem ser enjoativo, perfeito gelado olhando pra White Island. E com uma fatia quente de **Toasted Walnut Banana Bread** (₱135) fica incrível. Você curte café mais doce ou mais forte?",
    ],
    prices: "Cafés e matcha custam **₱160–₱195**, doces **₱125–₱135** e pratos salgados **₱245–₱295**.",
    milk: "Temos sim! **Leite de Aveia (+₱35)** e **Amêndoa (+₱35)**—o **Hibok-Hibok Dirty Matcha** com aveia fica absurdo de bom.",
    sweetness: "Dá pra pedir **50% menos açúcar** ou **sem açúcar**, e colocar **shot extra (+₱40)**. Pra algo menos doce, vai de **Sea-Salt Americano** ou **Calamansi Cold Brew**.",
    noncoffee: "Sem café, o **Highland Iced Matcha** (₱165) batido na hora é leve e delicioso.",
    hot: "Na brisa fresca da montanha, um **Quiboro Spanish Latte quente** com **Volcanic Dark Fudge Brownie** (₱125) não tem erro.",
    cold: "Nesse sol de Camiguin, o **Camiguin Calamansi Cold Brew** (₱170) ou o **White Island Sea-Salt Americano** (₱160) salvam o dia!",
    food: "Pra matar a fome, **Tipsy Pig Sourdough Melt** (₱295) e **Fiery Garlic Cliffside Bites** (₱245); pra acompanhar o café, **Toasted Walnut Banana Bread** (₱135).",
    directions: "Ficamos em **Brgy. Quiboro, Mambajao**, pertinho do Observatório do Vulcão (`6PG5+W5W`)—10–15 min de moto/triciclo do centro (₱20–₱50).",
    hours: "Aberto das **8h às 20h**. Dica de amigo: venha entre **8h–10h30** ou **16h–17h45** pro pôr do sol em White Island!",
    seating: "Temos deck aberto com vista pra White Island e mesas internas na sombra.",
    contact: "Pra grupos, chama no **0960 480 7823**!",
    ordering: "Você pode reservar pro pôr do sol (**16h–17h30**), retirar, consumir aqui ou pedir delivery em Mambajao (+₱45) com **GCash, Maya, Cartão ou Dinheiro**.",
  },
  th: {
    offTopic: [
      "ฮ่าๆ อันนี้เกินสกิลบาริสต้าของผมไปหน่อยครับ! หัวผมมีแต่เรื่องกาแฟ ขนมปังกล้วยหอมอุ่นๆ กับวิวพระอาทิตย์ตก White Island วันนี้อยากดื่มแนวไหนดีครับ?",
    ],
    followUps: ["ชอบนุ่มๆ หวานนิดๆ", "กาแฟเย็นเข้มๆ", "เซ็ตไม่เกิน ₱350", "พระอาทิตย์ตกกี่โมง?"],
    greeting: ["สวัสดีครับ! เที่ยวคามิกินสนุกไหมครับ วันนี้อยากได้กาแฟเย็นสดชื่นๆ หรือวางแผนขึ้นมาดูพระอาทิตย์ตก 5 โมงเย็นดีครับ?"],
    thanks: "ยินดีเลยครับ! ค่อยๆ ดูเมนูได้เลย ถ้าอยากให้ช่วยเลือกทักผมได้ตลอดนะ",
    identity: "ผมเป็นบาริสต้าของ **Utopia Café** ครับ คุยกันสบายๆ เหมือนหน้าบาร์เลย ถามเรื่องเมนู นมโอ๊ต หรือทางขึ้นมา Quiboro ได้หมดครับ",
    browsing: "ตามสบายเลยครับ เลือกดูได้เต็มที่เลย!",
    bestsellers: [
      "เอาจริงๆ ถ้าสั่งแก้วเดียวผมเชียร์ **Quiboro Spanish Latte** (₱165) เลยครับ นุ่มละมุนไม่หวานเลี่ยน ยิ่งสั่งเย็นนั่งมอง White Island คือฟินมาก คู่กับ **Toasted Walnut Banana Bread** (₱135) อุ่นๆ เข้ากันสุดๆ ปกติชอบหวานนิดๆ หรือเข้มๆ ครับ?",
    ],
    prices: "กาแฟกับมัทฉะ **₱160–₱195**, เบเกอรี่ **₱125–₱135**, อาหารจานหลัก **₱245–₱295** ครับ บอกงบมาให้ผมจัดเซ็ตให้ได้เลย",
    milk: "มีครับ เปลี่ยนเป็น **นมโอ๊ต (+₱35)** หรือ **นมอัลมอนด์ (+₱35)** ได้หมดเลย **Hibok-Hibok Dirty Matcha** ใส่นมโอ๊ตคือเด็ดมาก",
    sweetness: "สั่งหวานน้อย 50% หรือไม่หวาน 0% ได้เลยครับ ถ้าไม่ชอบหวานแนะนำ **Sea-Salt Americano** หรือ **Calamansi Cold Brew**",
    noncoffee: "ถ้าไม่ดื่มกาแฟ แนะนำ **Highland Iced Matcha** (₱165) มัทฉะอูจิแท้ๆ หอมนุ่มมากครับ",
    hot: "ลมเย็นๆ บนเขาต้อง **Hot Quiboro Spanish Latte** คู่ **Volcanic Dark Fudge Brownie** (₱125) เลยครับ",
    cold: "แดดคามิกินร้อนๆ แบบนี้ต้อง **Camiguin Calamansi Cold Brew** (₱170) หรือ **White Island Sea-Salt Americano** (₱160) สดชื่นทันที!",
    food: "ถ้าหิวจัด **Tipsy Pig Sourdough Melt** (₱295) กับ **Fiery Garlic Cliffside Bites** (₱245) อิ่มอร่อยมากครับ",
    directions: "ร้านอยู่บนหน้าผา **Brgy. Quiboro, Mambajao** ใกล้ Mt. Hibok-Hibok Volcano Observatory (`6PG5+W5W`) นั่งรถขึ้นมาจากในเมือง 10–15 นาที (₱20–₱50) ครับ",
    hours: "เปิดทุกวัน **8:00 AM – 8:00 PM** แนะนำช่วง **8–10:30 AM** ลมดีมาก หรือ **4–5:45 PM** ชมพระอาทิตย์ตกเหนือ White Island สวยสุดๆ ครับ",
    seating: "มีทั้งระเบียงรับลมชมวิว White Island และโต๊ะไม้ด้านในร่มๆ เย็นสบายครับ",
    contact: "มากันหลายคนโทร **0960 480 7823** ได้เลยครับ!",
    ordering: "สั่งล่วงหน้าช่วงพระอาทิตย์ตก (**4:00–5:30 PM**) รับหน้าร้าน หรือส่งใน Mambajao (+₱45) จ่ายผ่าน **GCash, Maya, บัตร หรือเงินสด** ได้หมดครับ",
  },
  vi: {
    offTopic: [
      "Haha, câu này vượt quá trình độ barista của mình mất rồi! Đầu mình chỉ toàn cà phê, bánh chuối nướng nóng hổi và hoàng hôn White Island thôi. Hôm nay bạn muốn uống gì nè?",
    ],
    followUps: ["Thích béo ngọt dịu", "Cà phê đá đậm vị", "Combo dưới ₱350", "Mấy giờ ngắm hoàng hôn?"],
    greeting: ["Chào bạn! Chuyến đi Camiguin vui chứ? Bạn đang thèm một ly cà phê mát lạnh hay tính ghé ngắm hoàng hôn 5 giờ chiều?"],
    thanks: "Không có chi nè! Cứ xem thoải mái nha, cần gợi ý cứ nhắn mình.",
    identity: "Mình là barista ở **Utopia Café**—cứ trò chuyện thoải mái như ở quầy nha, hỏi món, sữa yến mạch hay đường lên Quiboro mình chỉ hết!",
    browsing: "Cứ xem tự nhiên nhé! Khi nào phân vân cứ gọi mình.",
    bestsellers: [
      "Thật lòng nếu chọn một ly thôi thì cứ thử **Quiboro Spanish Latte** (₱165)—béo mịn vừa miệng không bị gắt ngọt, uống đá ngắm White Island cực kỳ chill. Ăn kèm **Toasted Walnut Banana Bread** (₱135) nóng hổi nữa là hết bài! Bạn thường thích vị ngọt dịu hay cà phê đậm hơn?",
    ],
    prices: "Cà phê & matcha **₱160–₱195**, bánh ngọt **₱125–₱135**, đồ ăn mặn **₱245–₱295**. Cứ nói ngân sách mình ghép combo cho!",
    milk: "Có nha! Đổi sang **Sữa yến mạch (+₱35)** hoặc **Sữa hạnh nhân (+₱35)** thoải mái—**Hibok-Hibok Dirty Matcha** với sữa yến mạch ngon lắm luôn.",
    sweetness: "Chỉnh **ít ngọt 50%** hay **không đường** đều được, thêm **espresso (+₱40)** cũng có. Nếu không thích ngọt thì thử **Sea-Salt Americano** hoặc **Calamansi Cold Brew** nhé.",
    noncoffee: "Không uống cà phê thì **Highland Iced Matcha** (₱165) từ matcha Uji siêu êm và thơm!",
    hot: "Trời gió núi mát lành uống **Quiboro Spanish Latte nóng** kèm **Volcanic Dark Fudge Brownie** (₱125) là chuẩn nhất.",
    cold: "Nắng Camiguin mà làm ly **Camiguin Calamansi Cold Brew** (₱170) hay **White Island Sea-Salt Americano** (₱160) là tỉnh táo ngay!",
    food: "Đói bụng thì gọi **Tipsy Pig Sourdough Melt** (₱295) với **Fiery Garlic Cliffside Bites** (₱245); ăn nhẹ với cà phê thì **Toasted Walnut Banana Bread** (₱135) đỉnh lắm.",
    directions: "Quán ở **Brgy. Quiboro, Mambajao**, ngay gần Đài quan sát núi lửa (`6PG5+W5W`)—từ trung tâm Mambajao đi lên khoảng 10–15 phút (₱20–₱50) thôi.",
    hours: "Mở cửa **8:00 AM – 8:00 PM**. Đẹp nhất là **8–10:30 AM** gió mát hoặc **4–5:45 PM** ngắm hoàng hôn White Island!",
    seating: "Có cả ban công ngoài trời ngắm White Island và bàn gỗ trong nhà râm mát.",
    contact: "Đi nhóm đông cứ gọi **0960 480 7823** nhé!",
    ordering: "Đặt trước khung hoàng hôn (**4:00–5:30 PM**), nhận tại quầy hay giao ở Mambajao (+₱45) qua **GCash, Maya, Thẻ hoặc Tiền mặt** đều tiện.",
  },
  ru: {
    offTopic: [
      "Ха-ха, тут ты перегрузил мой бариста-интеллект! Я правда разбираюсь только в кофе, тёплом банановом хлебе и закатах над White Island. Что тебе сегодня приготовить?",
    ],
    followUps: ["Что-то сливочное", "Крепкий холодный кофе", "Комбо до ₱350", "Когда лучше на закат?"],
    greeting: ["Привет! Как проходит отдых на Камигине? Ищешь освежающий айс-кофе или планируешь заехать к 17:00 на закат?"],
    thanks: "Всегда пожалуйста! Не спеши, выбирай спокойно — я тут, если что.",
    identity: "Я бариста **Utopia Café**—общайся со мной просто как у стойки! Подскажу по меню, овсяному молоку, закату и дороге в Quiboro.",
    browsing: "Конечно, осматривайся! Если захочешь совет — просто напиши.",
    bestsellers: [
      "Честно, если брать что-то одно — бери **Quiboro Spanish Latte** (₱165): нежный, не приторный, особенно со льдом с видом на White Island. А к нему тёплый **Toasted Walnut Banana Bread** (₱135). Ты обычно любишь кофе помягче и слаще или покрепче?",
    ],
    prices: "Кофе и матча **₱160–₱195**, выпечка **₱125–₱135**, сытные блюда **₱245–₱295**. Назови бюджет — соберу классное комбо!",
    milk: "Да, легко заменим на **овсяное (+₱35)** или **миндальное (+₱35)**—**Hibok-Hibok Dirty Matcha** на овсяном просто огонь.",
    sweetness: "Сделаем **50% сладости** или **без сахара**, и добавим **дополнительный шот (+₱40)**. Если не любишь сладкое — бери **Sea-Salt Americano** или **Calamansi Cold Brew**.",
    noncoffee: "Без кофе советую **Highland Iced Matcha** (₱165) из матчи Удзи — очень мягкий!",
    hot: "Когда дует прохладный горный ветер, горячий **Quiboro Spanish Latte** с **Volcanic Dark Fudge Brownie** (₱125) — чистый уют.",
    cold: "В жару лучше всего освежает **Camiguin Calamansi Cold Brew** (₱170) или **White Island Sea-Salt Americano** (₱160)!",
    food: "Если проголодался — **Tipsy Pig Sourdough Melt** (₱295) и **Fiery Garlic Cliffside Bites** (₱245); к кофе идеально подходит **Toasted Walnut Banana Bread** (₱135).",
    directions: "Мы в **Brgy. Quiboro, Mambajao**, рядом с обсерваторией вулкана (`6PG5+W5W`)—10–15 минут в горку от центра Мамбахао (₱20–₱50).",
    hours: "Открыты с **8:00 до 20:00**. Советую приезжать с **8 до 10:30** или с **16:00 до 17:45** на закат над White Island!",
    seating: "Есть открытая терраса с видом на White Island и тенистые столики внутри.",
    contact: "Для компании звони или пиши на **0960 480 7823**!",
    ordering: "Можно оформить предзаказ на закат (**16:00–17:30**), самовывоз или доставку по Мамбахао (+₱45) через **GCash, Maya, карту или наличные**.",
  },
};

function isClearlyGibberish(raw: string): boolean {
  const s = raw.trim();
  if (!s) return true;
  if (/[^\u0000-\u007F]/.test(s)) return false;

  const cleaned = s.toLowerCase().replace(/[^a-z0-9\s]/g, "").trim();
  if (!cleaned) return true;
  if (cleaned.length <= 2 && !["hi", "yo", "ok", "ty", "no"].includes(cleaned)) return true;
  const letters = cleaned.replace(/[^a-z]/g, "");
  if (letters.length >= 6 && !/[aeiouy]/.test(letters)) return true;
  if (/(.)\1{4,}/.test(cleaned)) return true;
  return false;
}

function isClearlyOffTopic(q: string): boolean {
  const patterns = [
    /\b(python|javascript|typescript|react|html|css|sql|code|coding|program|algorithm|debug|github|linux|docker)\b/,
    /\b(math|calculus|algebra|equation|solve|integral|derivative|physics|chemistry|biology|homework|essay|thesis)\b/,
    /\b(bitcoin|crypto|ethereum|stock market|forex|trading|invest|loan|tax)\b/,
    /\b(president|election|politics|senate|government|war|news|celebrity|nba|football|soccer|anime|movie|netflix)\b/,
    /\b(diagnose|medicine|doctor|symptom|headache|disease|lawyer|legal|court)\b/,
    /\b(capital of|who invented|what year did|distance to the moon|planets|mars)\b/,
    /\b(tell me a joke|write a poem|sing a song|riddle|horoscope|zodiac)\b/,
    /(파이썬|코딩|수학|정치|비트코인|주식|숙제|프로그래밍|プログラミング|数学|政治|宿題|编程|数学|股票|政治)/,
  ];
  return patterns.some((re) => re.test(q));
}

function findMentionedItems(q: string): MenuItem[] {
  const itemKeywords: Record<string, string[]> = {
    "utopia-spanish-latte": ["spanish latte", "quiboro latte", "condensed", "스페니쉬", "スパニッシュ", "西班牙拿铁"],
    "sea-salt-americano": ["sea salt", "sea-salt", "americano", "salted foam", "아메리카노", "アメリカーノ", "海盐"],
    "hibok-dirty-matcha": ["dirty matcha", "hibok", "더티 말차", "ダーティ抹茶", "脏脏抹茶"],
    "calamansi-cold-brew": ["calamansi", "cold brew", "coldbrew", "tonic", "citrus", "콜드브루", "コールドブリュー", "冷萃"],
    "cliffside-caramel-macchiato": ["caramel", "macchiato", "카라멜", "キャラメル", "焦糖"],
    "matcha-cloud-latte": ["iced matcha", "highland matcha", "matcha cloud", "pure matcha"],
    "toasted-banana-bread": ["banana bread", "banana", "walnut", "바나나 브레드", "バナナブレッド", "香蕉面包"],
    "sea-salt-fudge-brownie": ["brownie", "brownies", "chocolate", "fudge", "브라우니", "ブラウニー", "布朗尼"],
    "tipsy-pig-sandwich": ["tipsy", "pig", "pork", "sandwich", "sourdough", "melt", "샌드위치", "サンドイッチ", "三明治"],
    "fiery-garlic-bites": ["fiery", "garlic", "chicken", "bites", "wedges", "spicy", "치킨", "ガーリック", "蒜香"],
  };

  const matched: MenuItem[] = [];
  for (const item of MENU_ITEMS) {
    const keys = itemKeywords[item.id] ?? [];
    if (q.includes(item.name.toLowerCase()) || keys.some((k) => q.includes(k))) {
      matched.push(item);
    }
  }
  return matched;
}

function detectIntent(q: string): { intent: IntentType; budgetCap?: number; items?: MenuItem[] } {
  if (isClearlyGibberish(q) || isClearlyOffTopic(q)) {
    return { intent: "offtopic" };
  }

  if (isPureLanguageSwitchOrGreet(q)) {
    return { intent: "greeting" };
  }

  if (
    /^(hi|hello|hey|yo|greet|good morning|good afternoon|good evening|maayong|kamusta|kumusta|musta|bonjour|bonsoir|salut|hola|buenos|buenas|hallo|guten|ciao|buongiorno|olá|bom dia|xin chào|привет|здравствуйте)\b/.test(
      q
    ) ||
    /\b(greet me|say hi|say hello|welcome me|how are you)\b/.test(q) ||
    /^(안녕|안녕하세요|こんにちは|こんばんは|おはよう|你好|您好|สวัสดี)/.test(q)
  ) {
    return { intent: "greeting" };
  }

  if (
    /\b(just browsing|just looking|maybe later|not yet|ok thanks|okay|sounds good|cool|nice)\b/.test(q) &&
    q.split(/\s+/).length <= 5
  ) {
    return { intent: "browsing" };
  }

  if (
    /\b(thank|thanks|salamat|ty|merci|gracias|danke|grazie|obrigado|obrigada|cảm ơn|спасибо)\b/.test(q) ||
    /(감사|고마워|ありがとう|谢谢|謝謝|ขอบคุณ)/.test(q)
  ) {
    return { intent: "thanks" };
  }

  if (
    /\b(who are you|what are you|what can you do|your name|language|languages|speak|are you a bot|human)\b/.test(q) ||
    /(누구|무엇을 할 수|誰ですか|你是谁|พูดภาษา|parlez-vous|hablas|sprichst du)/.test(q)
  ) {
    return { intent: "identity" };
  }

  const budgetMatch = q.match(
    /(?:under|below|less than|within|budget|ubos|sous|bajo|unter|sotto|até|dưới|до|₱|php|p)\s*(\d{2,4})|(\d{3,4})\s*(?:페소|ペソ|比索|peso|pesos|이하|以下|以内)/
  );
  if (budgetMatch) {
    const cap = parseInt(budgetMatch[1] || budgetMatch[2], 10);
    if (!Number.isNaN(cap)) return { intent: "budget", budgetCap: cap };
  }

  const mentioned = findMentionedItems(q);
  if (mentioned.length > 0) {
    return { intent: "item", items: mentioned };
  }

  // Natural conversational answers to our barista's questions ("creamy & sweet" vs "strong & bold")
  if (/\b(creamy|milky|velvety)\b/.test(q)) {
    return { intent: "bestsellers" };
  }

  if (
    /\b(oat|almond|soy|dairy|milk|lactose|vegan|hafermilch|lait d'avoine|leche de avena|latte d'avena|leite de aveia)\b/.test(
      q
    ) ||
    /(오트|귀리|두유|우유|オーツ|アーモンド|燕麦奶|牛奶|นมโอ๊ต|sữa yến mạch|овсян)/.test(q)
  ) {
    return { intent: "milk" };
  }

  if (
    /\b(sweet|less sweet|no sugar|sugar|bitter|strong|bold|extra shot|caffeine|matamis|tam-is|matapang|isog|sucre|azúcar|dulce|süß|zucchero|açúcar)\b/.test(
      q
    ) ||
    /(달|당도|설탕|샷|甘さ|砂糖|甜度|无糖|หวาน|độ ngọt|слад|крепк)/.test(q)
  ) {
    return { intent: "sweetness" };
  }

  if (
    /\b(no coffee|non-coffee|non coffee|decaf|caffeine-free|tea|matcha|kids|sans café|sin café|ohne kaffee|senza caffè|sem café)\b/.test(
      q
    ) ||
    /(말차|논커피|디카페인|抹茶|ノンコーヒー|不喝咖啡|ไม่ใส่กาแฟ|không cà phê|матча|без кофе)/.test(q)
  ) {
    return { intent: "noncoffee" };
  }

  if (
    /\b(best|bestseller|popular|favorite|favourite|recommend|must try|signature|top|lami|masarap|pinakalami|recommander|recomendar|empfehlen|consigli|bestsellers)\b/.test(
      q
    ) ||
    /(추천|인기|베스트|おすすめ|人気|推荐|招牌|แนะนำ|bán chạy|лучш|посовет)/.test(q)
  ) {
    return { intent: "bestsellers" };
  }

  if (
    /\b(price|prices|pricing|how much|expensive|cheap|menu|magkano|tagpila|pila|combien|prix|cuánto|cuanto|precio|wie viel|preis|quanto|prezzo|carte|carta|speisekarte)\b/.test(
      q
    ) ||
    /(얼마|가격|메뉴|いくら|値段|メニュー|多少钱|价格|菜单|ราคา|เท่าไหร่|bao nhiêu|сколько|цены|меню)/.test(q)
  ) {
    return { intent: "prices" };
  }

  if (
    /\b(direction|where|location|address|get there|how to|habal|tricycle|scooter|car|park|parking|mambajao|quiboro|benoni|port|airport|yumbing|white island|observatory|map|saan|asa|paano|où|comment aller|dónde|donde|cómo llegar|como llegar|wo ist|anfahrt|dove|come arrivare|onde fica|como chegar)\b/.test(
      q
    ) ||
    /(어디|가는 법|위치|주소|アクセス|場所|行き方|怎么去|位置|地址|ที่ไหน|เดินทาง|ở đâu|đường đi|как добраться|где)/.test(
      q
    )
  ) {
    return { intent: "directions" };
  }

  if (
    /\b(sunset|best time|open|close|closed|hour|hours|schedule|time|tuesday|morning|golden|bukas|abli|oras|coucher de soleil|ouvert|horaires|atardecer|abierto|horario|sonnenuntergang|geöffnet|offen|tramonto|aperto|orari|pôr do sol|por do sol|aberto)\b/.test(
      q
    ) ||
    /(선셋|노을|일몰|영업시간|몇 시|夕日|営業時間|何時|日落|营业时间|几点|พระอาทิตย์ตก|เปิด|hoàng hôn|mở cửa|закат|открыт|часы)/.test(
      q
    )
  ) {
    return { intent: "hours" };
  }

  if (
    /\b(hot outside|hot afternoon|heat|noon|summer|refresh|refreshing|cold|iced|thirsty|malamig|bugnaw|glacé|frío|frio|kalt|freddo|gelado)\b/.test(
      q
    ) ||
    /(시원|아이스|더워|冷たい|アイス|暑い|冰|清爽|热|เย็น|ร้อน|lạnh|холодн|жарк)/.test(q)
  ) {
    return { intent: "cold" };
  }

  if (
    /\b(hot|warm|rain|rainy|chilly|cozy|breeze|mainit|chaud|caliente|heiß|warm|caldo|quente)\b/.test(q) ||
    /(따뜻|핫|비|ホット|温かい|热饮|ร้อน|nóng|горяч)/.test(q)
  ) {
    return { intent: "hot" };
  }

  if (
    /\b(food|hungry|eat|lunch|breakfast|dinner|merienda|snack|pastry|pastries|dessert|savory|meal|pagkain|kaon|manger|comida|essen|mangiare|comer)\b/.test(
      q
    ) ||
    /(음식|빵|디저트|배고|フード|パン|スイーツ|吃|甜点|面包|อาหาร|ขนม|ăn|bánh|еда|выпечк)/.test(q)
  ) {
    return { intent: "food" };
  }

  if (
    /\b(gcash|maya|pay|payment|card|cash|order|pre-order|preorder|pickup|deliver|delivery|reserve|book|track|commander|pedir|pagar|bestellen|bezahlen|ordinare|pagare)\b/.test(
      q
    ) ||
    /(주문|결제|배달|예약|注文|支払い|予約|下单|支付|预订|外送|สั่ง|จ่าย|đặt món|thanh toán|заказ|оплат)/.test(q)
  ) {
    return { intent: "ordering" };
  }

  if (
    /\b(wifi|wi-fi|internet|work|laptop|remote|shade|indoor|outdoor|seat|seating|table|pet|dog|view|terrasse|terraza|vista)\b/.test(
      q
    ) ||
    /(와이파이|좌석|테라스|뷰|座席|テラス|景|座位|露台|ที่นั่ง|view|террас|вайфай)/.test(q)
  ) {
    return { intent: "seating" };
  }

  if (
    /\b(phone|call|contact|number|facebook|instagram|tiktok|social|review|reviews|rating|stars|téléphone|teléfono|telefon|telefono|telefone)\b/.test(
      q
    ) ||
    /(전화|연락|리뷰|평점|電話|レビュー|电话|评论|โทร|รีวิว|điện thoại|телефон|отзыв)/.test(q)
  ) {
    return { intent: "contact" };
  }

  if (
    /\b(coffee|drink|drinks|latte|espresso|kape|café|cafe|kaffee|caffè|bebida|boisson|getränk)\b/.test(q) ||
    /(커피|음료|コーヒー|咖啡|กาแฟ|cà phê|кофе)/.test(q)
  ) {
    return { intent: "bestsellers" };
  }

  return { intent: "offtopic" };
}

function resolveConversationLanguage(messages: ChatMessage[], latestUserText: string): SupportedLang {
  const direct = detectLanguage(latestUserText);
  if (direct !== "en" || detectExplicitLanguage(latestUserText) === "en") {
    return direct;
  }
  const wordCount = latestUserText.trim().split(/\s+/).filter(Boolean).length;
  if (wordCount <= 3) {
    const priorUserMessages = messages.filter((m) => m.role === "user").slice(0, -1).reverse();
    for (const prev of priorUserMessages) {
      const prevLang = detectLanguage(prev.content);
      if (prevLang !== "en") return prevLang;
    }
  }
  return "en";
}

function runBuiltInConcierge(userText: string, messages: ChatMessage[]): ChatResponsePayload {
  const lang = resolveConversationLanguage(messages, userText);
  const copy = LOCALIZED_COPY[lang] ?? LOCALIZED_COPY.en;
  const { intent, budgetCap, items } = detectIntent(userText.trim().toLowerCase());
  const seed = messages.length + userText.length;

  if (intent === "offtopic") {
    return {
      reply: pickVariant(copy.offTopic, seed),
      recommendedItemIds: [],
      suggestedFollowUps: copy.followUps,
      outOfScope: true,
      detectedLang: lang,
      mode: "concierge",
    };
  }

  if (intent === "budget") {
    const cap = budgetCap ?? 350;
    const drinks = MENU_ITEMS.filter((m) => m.category === "coffee" || m.category === "refreshers");
    const bites = MENU_ITEMS.filter((m) => m.category === "pastries" || m.category === "savory");
    let bestPair: [MenuItem, MenuItem] | null = null;
    let bestSum = 0;

    for (const d of drinks) {
      for (const b of bites) {
        const sum = d.price + b.price;
        if (sum <= cap && sum > bestSum) {
          bestSum = sum;
          bestPair = [d, b];
        }
      }
    }

    if (bestPair) {
      const pairPrefix: Record<SupportedLang, string> = {
        en: `For **₱${cap}**, here's what I'd grab myself: a **${bestPair[0].name}** (₱${bestPair[0].price}) paired with **${bestPair[1].name}** (₱${bestPair[1].price})—comes out to **₱${bestSum}** total, so you still have a little change left over. Sound good, or want something more savory?`,
        tl: `Sa **₱${cap}**, ito ang personal combo ko: **${bestPair[0].name}** (₱${bestPair[0].price}) sabay **${bestPair[1].name}** (₱${bestPair[1].price})—**₱${bestSum}** lang lahat! Okay na ba 'yan o gusto ninyo ng mas mabigat sa tiyan?`,
        ceb: `Sa **₱${cap}**, kini gyud akong i-pares: **${bestPair[0].name}** (₱${bestPair[0].price}) ug **${bestPair[1].name}** (₱${bestPair[1].price})—**₱${bestSum}** ra tanan! Sakto ra o gusto ka'g mas makabusog?`,
        ko: `**₱${cap}** 예산이라면 저는 **${bestPair[0].name}** (₱${bestPair[0].price})에 **${bestPair[1].name}** (₱${bestPair[1].price}) 조합으로 마실 것 같아요—딱 **₱${bestSum}**이에요! 괜찮으세요?`,
        ja: `**₱${cap}** なら、私なら **${bestPair[0].name}** (₱${bestPair[0].price}) と **${bestPair[1].name}** (₱${bestPair[1].price}) にします—合計 **₱${bestSum}** でちょうどいいですよ！いかがですか？`,
        zh: `**₱${cap}** 以内的话，我自己会点 **${bestPair[0].name}** (₱${bestPair[0].price}) 配 **${bestPair[1].name}** (₱${bestPair[1].price})，一共 **₱${bestSum}**，刚刚好！你觉得怎么样？`,
        fr: `Pour **₱${cap}**, moi je prendrais le **${bestPair[0].name}** (₱${bestPair[0].price}) avec **${bestPair[1].name}** (₱${bestPair[1].price})—**₱${bestSum}** au total. Ça te tente ?`,
        es: `Con **₱${cap}**, yo me pediría un **${bestPair[0].name}** (₱${bestPair[0].price}) con **${bestPair[1].name}** (₱${bestPair[1].price})—son **₱${bestSum}** en total. ¿Te llama la atención?`,
        de: `Für **₱${cap}** würde ich mir den **${bestPair[0].name}** (₱${bestPair[0].price}) plus **${bestPair[1].name}** (₱${bestPair[1].price}) holen—zusammen **₱${bestSum}**. Klingt das gut?`,
        it: `Con **₱${cap}**, io prenderei **${bestPair[0].name}** (₱${bestPair[0].price}) insieme a **${bestPair[1].name}** (₱${bestPair[1].price})—totale **₱${bestSum}**. Che ne dici?`,
        pt: `Com **₱${cap}**, eu iria de **${bestPair[0].name}** (₱${bestPair[0].price}) com **${bestPair[1].name}** (₱${bestPair[1].price})—dá **₱${bestSum}** no total. Curtiu?`,
        th: `งบ **₱${cap}** ผมเชียร์ **${bestPair[0].name}** (₱${bestPair[0].price}) คู่ **${bestPair[1].name}** (₱${bestPair[1].price}) รวม **₱${bestSum}** กำลังดีเลยครับ ชอบไหมครับ?`,
        vi: `Với **₱${cap}**, mình sẽ chọn **${bestPair[0].name}** (₱${bestPair[0].price}) kèm **${bestPair[1].name}** (₱${bestPair[1].price})—tổng **₱${bestSum}** vừa xinh luôn! Bạn thấy sao?`,
        ru: `На **₱${cap}** я бы взял **${bestPair[0].name}** (₱${bestPair[0].price}) и **${bestPair[1].name}** (₱${bestPair[1].price})—всего **₱${bestSum}**. Как тебе такое комбо?`,
      };
      return {
        reply: pairPrefix[lang] ?? pairPrefix.en,
        recommendedItemIds: [bestPair[0].id, bestPair[1].id],
        suggestedFollowUps: copy.followUps,
        detectedLang: lang,
        mode: "concierge",
      };
    }

    const affordable = MENU_ITEMS.filter((m) => m.price <= cap).slice(0, 2);
    return {
      reply: copy.prices,
      recommendedItemIds:
        affordable.length > 0 ? affordable.map((m) => m.id) : ["sea-salt-fudge-brownie", "toasted-banana-bread"],
      suggestedFollowUps: copy.followUps,
      detectedLang: lang,
      mode: "concierge",
    };
  }

  if (intent === "item") {
    const primary = items?.[0] ?? MENU_ITEMS[0];
    const pair =
      primary.category === "coffee" || primary.category === "refreshers"
        ? MENU_ITEMS.find((m) => m.id === "toasted-banana-bread")
        : MENU_ITEMS.find((m) => m.id === "utopia-spanish-latte");

    return {
      reply: `Oh, great choice! The **${primary.name}** (₱${primary.price}) is one of my favorites—${primary.description.toLowerCase()}${
        pair ? ` If you want something alongside it, it goes really nicely with our **${pair.name}**.` : ""
      }`,
      recommendedItemIds: pair ? [primary.id, pair.id] : [primary.id],
      suggestedFollowUps: copy.followUps,
      detectedLang: lang,
      mode: "concierge",
    };
  }

  const recMap: Record<Exclude<IntentType, "offtopic" | "budget" | "item">, string[]> = {
    greeting: [],
    thanks: [],
    browsing: [],
    identity: ["utopia-spanish-latte"],
    bestsellers: ["utopia-spanish-latte", "toasted-banana-bread"],
    prices: ["utopia-spanish-latte", "toasted-banana-bread", "tipsy-pig-sandwich"],
    milk: ["hibok-dirty-matcha", "utopia-spanish-latte"],
    sweetness: ["sea-salt-americano", "calamansi-cold-brew"],
    noncoffee: ["matcha-cloud-latte"],
    hot: ["utopia-spanish-latte", "sea-salt-fudge-brownie"],
    cold: ["calamansi-cold-brew", "sea-salt-americano"],
    food: ["tipsy-pig-sandwich", "fiery-garlic-bites", "toasted-banana-bread"],
    directions: ["calamansi-cold-brew"],
    hours: ["utopia-spanish-latte"],
    seating: ["hibok-dirty-matcha"],
    contact: [],
    ordering: ["utopia-spanish-latte"],
  };

  const replyText =
    intent === "greeting"
      ? pickVariant(copy.greeting, seed)
      : intent === "bestsellers"
      ? pickVariant(copy.bestsellers, seed)
      : copy[intent];

  return {
    reply: replyText,
    recommendedItemIds: recMap[intent],
    suggestedFollowUps: copy.followUps,
    detectedLang: lang,
    mode: "concierge",
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const messages: ChatMessage[] = Array.isArray(body?.messages) ? body.messages : [];
    const lastUserMessage = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";

    const apiKey = process.env.GEMINI_API_KEY;

    if (apiKey && lastUserMessage) {
      try {
        const menuContext = MENU_ITEMS.map(
          (m) => `- id: "${m.id}" | ${m.name} (${m.category}) | ₱${m.price} | ${m.description} | tags: ${m.tags.join(", ")}`
        ).join("\n");

        const systemInstruction = `You are a real, warm, relaxed head barista chatting casually with a guest over the counter at ${CAFE_INFO.name} in ${CAFE_INFO.location.barangay}, ${CAFE_INFO.location.municipality}, ${CAFE_INFO.location.province} (${CAFE_INFO.location.landmark}, Plus Code ${CAFE_INFO.location.plusCode}).

VOICE & HUMAN TONE (CRITICAL):
- Talk like a genuine human barista texting a friend or welcoming someone at the espresso bar—warm, relaxed, natural contractions, personal opinions ("Honestly, if it were me...", "My personal go-to...").
- NEVER sound like a robot, brochure, or UI manual. Never write "Tap Add below to send to your basket!" or stiff bullet lists of 5 items.
- Pick 1 or 2 real favorites with a quick human reason why, and often end with one short, natural question ("Do you usually lean sweet or stronger espresso?", "Heading up for sunset?").

CAFE FACTS:
- Hours: ${CAFE_INFO.hours.summary}. Best windows: 8-10:30 AM breeze, 4-5:45 PM White Island sunset.
- Rating: ${CAFE_INFO.rating.score}★ (${CAFE_INFO.rating.reviewCount} Google reviews). Phone: ${CAFE_INFO.contact.phoneDisplay}.
- Directions: 10-15 min uphill from Mambajao via habal-habal/tricycle (₱20-₱50) or scooter; ~15 min from Yumbing/White Island jump-off; ~25 min from Benoni Port.
- Ordering: Sunset Pre-Order (4:00-5:30 PM), Counter Pickup (~15 min), Table Dine-In, Mambajao Delivery (₱45). GCash, Maya, Card, Cash.
- Customizations: Iced/Hot, Regular/Large (+₱30), Full Cream / Oat Milk (+₱35) / Almond Milk (+₱35), 100%/50%/0% sweetness, Extra Shot (+₱40).

MENU:
${menuContext}

MULTILINGUAL RULE:
Automatically detect the user's language (any European, Asian, Middle Eastern, or Philippine language—or if they explicitly ask you to speak/greet in a language like "greet me in espanol") and reply naturally and conversationally in THAT exact language, including "suggestedFollowUps".

STRICT BOUNDARY RULE:
Only talk about Utopia Café, coffee/food/pastries, visiting Camiguin/Quiboro, ordering, or friendly greetings. If the user asks something completely unrelated (math, coding, politics, trivia, medical/legal, gibberish), laugh warmly in character and say it's "beyond my barista intellect" IN THEIR LANGUAGE, set "outOfScope": true, "recommendedItemIds": [], and offer 3 friendly café follow-ups.

Keep replies natural and concise (2-3 short sentences). Return ONLY valid JSON:
{"reply": "natural human reply with **bold** item names", "recommendedItemIds": ["item-id-1"], "suggestedFollowUps": ["natural reply 1", "natural reply 2", "natural reply 3"], "outOfScope": false}`;

        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
            apiKey
          )}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: systemInstruction }] },
              contents: messages.slice(-8).map((m) => ({
                role: m.role === "assistant" ? "model" : "user",
                parts: [{ text: m.content }],
              })),
              generationConfig: {
                temperature: 0.8,
                responseMimeType: "application/json",
              },
            }),
          }
        );

        if (geminiRes.ok) {
          const data = await geminiRes.json();
          const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (rawText) {
            const parsed = JSON.parse(rawText);
            const validIds = Array.isArray(parsed.recommendedItemIds)
              ? parsed.recommendedItemIds.filter((id: string) => MENU_ITEMS.some((m) => m.id === id)).slice(0, 2)
              : [];
            const followUps = Array.isArray(parsed.suggestedFollowUps)
              ? parsed.suggestedFollowUps.map(String).filter(Boolean).slice(0, 4)
              : LOCALIZED_COPY.en.followUps;
            return NextResponse.json({
              reply: String(parsed.reply || ""),
              recommendedItemIds: validIds,
              suggestedFollowUps: followUps.length > 0 ? followUps : LOCALIZED_COPY.en.followUps,
              outOfScope: Boolean(parsed.outOfScope),
              mode: "gemini",
            } satisfies ChatResponsePayload);
          }
        }
      } catch {
        // Gracefully fall back to built-in concierge engine
      }
    }

    const fallback = runBuiltInConcierge(lastUserMessage, messages);
    return NextResponse.json(fallback);
  } catch {
    return NextResponse.json(
      {
        reply: LOCALIZED_COPY.en.greeting[0],
        recommendedItemIds: [],
        suggestedFollowUps: LOCALIZED_COPY.en.followUps,
        mode: "concierge",
      } satisfies ChatResponsePayload,
      { status: 200 }
    );
  }
}
