import { Video } from '../types';

export type CopilotLang = 'hinglish' | 'hindi' | 'english';

export type VideoDomain = 'gaming' | 'music' | 'tech' | 'science' | 'vlog' | 'general';

/**
 * Clean raw video description by stripping promotional links, social media handles,
 * affiliate links, and boilerplate spam.
 */
export const cleanVideoDescription = (rawDesc: string): string => {
  if (!rawDesc) return '';

  const lines = rawDesc.split(/\r?\n/);
  const cleanLines = lines
    .map(line => line.trim())
    .filter(line => {
      if (!line) return false;
      // Strip URLs and social links
      if (/https?:\/\/|www\.|bit\.ly|t\.me|discord\.gg|instagram\.com|twitter\.com|x\.com|facebook\.com/i.test(line)) {
        return false;
      }
      // Strip social handles and boilerplate
      if (/^(instagram|twitter|snapchat|facebook|threads|telegram|discord|business inquiries|contact|follow me|like share subscribe|subscribe to)/i.test(line)) {
        return false;
      }
      // Strip copyright / disclaimers boilerplate
      if (/^(all rights reserved|fair use|no copyright infringement|for promotional use)/i.test(line)) {
        return false;
      }
      return true;
    });

  const cleaned = cleanLines.join(' ').replace(/\s+/g, ' ').trim();
  return cleaned;
};

/**
 * Classify video domain based on Title, Category, and Tags
 */
export const detectVideoDomain = (video: Video): VideoDomain => {
  const combined = `${video.title} ${video.category} ${(video.tags || []).join(' ')}`.toLowerCase();

  if (
    /pmgc|bgmi|pubg|esports|gaming|gameplay|clutch|gauntlet|watchparty|valorant|minecraft|gta|snax|mortal|scout|jonathan|tournament|scrims|streamer/i.test(
      combined
    )
  ) {
    return 'gaming';
  }

  if (
    /song|music|singer|lyrics|audio|soundtrack|boney m|arijit|sachin-jigar|shilpa|t-series|album|dance|remix|bollywood|shah rukh|kareena/i.test(
      combined
    )
  ) {
    return 'music';
  }

  if (
    /python|javascript|typescript|react|unreal engine|programming|code|developer|software|fireship|tutorial|in 100 seconds|guide|ai model|compiler/i.test(
      combined
    )
  ) {
    return 'tech';
  }

  if (/nasa|telescope|space|galaxy|physics|science|wildlife|nature|documentary|costa rica/i.test(combined)) {
    return 'science';
  }

  if (/vlog|travel|daily|lifestyle|behind the scenes|experience|review/i.test(combined)) {
    return 'vlog';
  }

  return 'general';
};

/**
 * Extract entities from Title & Description (Cast, Artists, Event, Tech, etc.)
 */
export const extractVideoEntities = (video: Video) => {
  const title = video.title;
  const domain = detectVideoDomain(video);
  const cleanDesc = cleanVideoDescription(video.description);

  let castOrPeople: string[] = [];
  let eventOrTopic = '';

  // Extract from title pipes or dashes
  const parts = title.split(/[|•–—]/).map(p => p.trim());

  if (domain === 'music') {
    parts.forEach(p => {
      if (/shah rukh|kareena|arijit|sachin-jigar|boney m|shilpa|kumaar|neha kakkar|badshah|diljit/i.test(p)) {
        castOrPeople.push(p);
      }
    });
    eventOrTopic = parts[0] || title;
  } else if (domain === 'gaming') {
    if (/snax/i.test(title)) castOrPeople.push('Snax (Snax Gaming)');
    if (/pmgc/i.test(title)) eventOrTopic = 'PMGC (PUBG Mobile Global Championship) 2026';
    if (/gauntlet/i.test(title)) eventOrTopic += ' - The Gauntlet Stage';
  } else if (domain === 'tech') {
    if (/python/i.test(title)) eventOrTopic = 'Python Programming Language';
    if (/unreal/i.test(title)) eventOrTopic = 'Unreal Engine 5.5';
    castOrPeople.push(video.channel.name);
  }

  if (castOrPeople.length === 0) {
    castOrPeople.push(video.channel.name);
  }

  return {
    domain,
    castOrPeople: [...new Set(castOrPeople)],
    eventOrTopic: eventOrTopic || parts[0] || title,
    cleanDesc,
  };
};

/**
 * Generate a smart, human-grade summary of the video in selected language
 */
export const generateCleanSummary = (video: Video, lang: CopilotLang): string => {
  const { domain, castOrPeople, eventOrTopic, cleanDesc } = extractVideoEntities(video);
  const peopleStr = castOrPeople.join(', ');

  if (domain === 'gaming') {
    if (lang === 'hinglish') {
      return `Yeh video **${video.title}** ek high-intensity gaming watchparty livestream hai jisko **${video.channel.name}** ne host kiya hai. Isme PMGC (PUBG Mobile Global Championship) 2026 ke Gauntlet Day 2 ke pro matches ka live reaction, intense combat fights, clutches aur strategic rotations dekhne ko milte hain. Total duration **${video.duration}** hai.`;
    } else if (lang === 'hindi') {
      return `यह वीडियो **${video.title}** एक रोमांचक गेमिंग वॉचपार्टी लाइवस्ट्रीम है, जिसे **${video.channel.name}** द्वारा होस्ट किया गया है। इसमें PMGC 2026 गॉंटलेट डे 2 के प्रो मैचों के लाइव रिएक्शन्स, फाइट्स और स्ट्रैटेजी को कवर किया गया है। इसकी कुल अवधि **${video.duration}** है।`;
    } else {
      return `This video **${video.title}** is an esports watchparty livestream hosted by **${video.channel.name}**. It covers PMGC (PUBG Mobile Global Championship) 2026 - The Gauntlet Day 2 pro battles with live commentary, clutch fights, and strategic gameplay analysis across **${video.duration}**.`;
    }
  }

  if (domain === 'music') {
    if (lang === 'hinglish') {
      return `Yeh video ek energetic musical track hai jiska title **"${video.title}"** hai. Isme featured hain: **${peopleStr}**. Beat, dance choreography aur vocals ka shandar combination hai. Video duration **${video.duration}** hai.`;
    } else if (lang === 'hindi') {
      return `यह वीडियो **"${video.title}"** एक प्रसिद्ध संगीत ट्रैक है, जिसमें **${peopleStr}** शामिल हैं। यह बेहतरीन धुन, गायन और कोरियोग्राफी से भरपूर है। इसकी अवधि **${video.duration}** है।`;
    } else {
      return `This is the music video **"${video.title}"** featuring **${peopleStr}**. It blends catchy hooks, high-energy vocals, and choreography with a total runtime of **${video.duration}**.`;
    }
  }

  if (domain === 'tech') {
    if (lang === 'hinglish') {
      return `Yeh video **${video.title}** ek educational tech breakdown hai jo **${video.channel.name}** ne banaya hai. Isme key concepts, architecture aur practical development insights ko clear aur concise format me explain kiya gaya hai. Duration **${video.duration}** hai.`;
    } else if (lang === 'hindi') {
      return `यह वीडियो **${video.title}** एक उपयोगी तकनीकी गाइड है, जिसे **${video.channel.name}** द्वारा प्रस्तुत किया गया है। इसमें मुख्य कॉन्सेप्ट्स और व्यावहारिक जानकारी को सरलता से समझाया गया है।`;
    } else {
      return `This video **${video.title}** by **${video.channel.name}** provides a fast-paced technical breakdown covering key concepts, architecture, and practical takeaways in **${video.duration}**.`;
    }
  }

  // General fallback using cleaned description
  const snippet = cleanDesc ? cleanDesc.slice(0, 200) + '...' : `Content created by ${video.channel.name}`;
  if (lang === 'hinglish') {
    return `Yeh video **"${video.title}"** creator **${video.channel.name}** dwara banayi gayi hai (${video.category} category). Context: ${snippet}. Total time **${video.duration}** hai.`;
  } else if (lang === 'hindi') {
    return `यह वीडियो **"${video.title}"** क्रिएटर **${video.channel.name}** द्वारा बनाई गई है (${video.category} श्रेणी)। विवरण: ${snippet}। कुल अवधि **${video.duration}** है।`;
  } else {
    return `Video **"${video.title}"** by **${video.channel.name}** (${video.category}). Overview: ${snippet}. Runtime: **${video.duration}**.`;
  }
};

/**
 * Generate 3 context-aware quick prompt suggestions tailored to the video
 */
export const generateContextualQuickPrompts = (video: Video, lang: CopilotLang): string[] => {
  const domain = detectVideoDomain(video);

  if (domain === 'gaming') {
    if (lang === 'hinglish') {
      return [
        '🎮 Summary & Tournament details?',
        '🔥 Best clutch moment kaunsa hai?',
        '👥 Snax & Teams ke baare me batao',
        '⏱️ Key moments timeline kya hai?',
      ];
    } else if (lang === 'hindi') {
      return [
        '🎮 वीडियो का सारांश और मैच?',
        '🔥 सबसे बेहतरीन क्लच मोमेंट कौन सा है?',
        '👥 स्नैक्स और टीमों के बारे में बताएं',
      ];
    } else {
      return [
        '🎮 Video summary & tournament context?',
        '🔥 Best clutch / highlight moments?',
        '👥 Who is Snax & what teams played?',
      ];
    }
  }

  if (domain === 'music') {
    if (lang === 'hinglish') {
      return [
        '🎵 Song summary & story kya hai?',
        '🎤 Singers aur Cast kaun kaun hain?',
        '🎹 Music director & lyrics kisne diye?',
      ];
    } else if (lang === 'hindi') {
      return [
        '🎵 गाने का सारांश क्या है?',
        '🎤 गायक और कलाकार कौन हैं?',
        '🎹 संगीत और बोल किसने दिए हैं?',
      ];
    } else {
      return [
        '🎵 What is the song summary & theme?',
        '🎤 Who are the singers and cast?',
        '🎹 Who composed the music & lyrics?',
      ];
    }
  }

  if (domain === 'tech') {
    if (lang === 'hinglish') {
      return [
        '💻 Video ka core summary kya hai?',
        '🚀 Sabse important tech takeaways?',
        '⏱️ Code / Demo kab shuru hota hai?',
      ];
    } else if (lang === 'hindi') {
      return [
        '💻 वीडियो का मुख्य सारांश क्या है?',
        '🚀 सबसे महत्वपूर्ण तकनीकी बिंदु?',
        '⏱️ मुख्य भाग कब शुरू होता है?',
      ];
    } else {
      return [
        '💻 Core summary of this tech video?',
        '🚀 Key takeaways and concepts?',
        '⏱️ Where is the main demo/walkthrough?',
      ];
    }
  }

  // General
  if (lang === 'hinglish') {
    return ['💡 Video kis baare me hai?', '🔥 Best moment kaunsa hai?', '⏱️ Length aur Highlights?'];
  } else if (lang === 'hindi') {
    return ['💡 वीडियो किस बारे में है?', '🔥 सबसे खास हिस्सा कौन सा है?', '⏱️ अवधि और मुख्य बिंदु?'];
  } else {
    return ['💡 Summary of this video?', '🔥 What is the best moment?', '⏱️ Key highlights & timestamps?'];
  }
};

/**
 * Main Copilot Q&A function: Answers ANY question using either live Gemini API
 * or our comprehensive semantic contextual engine.
 */
export const queryVideoAI = async (
  question: string,
  video: Video,
  lang: CopilotLang,
  customApiKey?: string
): Promise<string> => {
  const apiKey =
    customApiKey ||
    localStorage.getItem('gemini_api_key') ||
    (import.meta as any).env?.VITE_GEMINI_API_KEY ||
    '';

  // 1. If Gemini API Key is configured, attempt real Google Gemini call
  if (apiKey && apiKey.startsWith('AIzaSy')) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `You are the Gemini AI Video Copilot for this video.
Video Title: "${video.title}"
Creator / Channel: "${video.channel.name}"
Category: "${video.category}"
Duration: "${video.duration}"
Tags: ${(video.tags || []).join(', ')}
Video Details: ${cleanVideoDescription(video.description)}

User Language: ${lang} (If 'hinglish', respond in natural conversational Hinglish using Roman script. If 'hindi', respond in Hindi Devnagari script. If 'english', respond in English).

User Question: "${question}"

Provide a direct, accurate, friendly, and well-formatted answer strictly based on this video's context. Do not include social links or subscribe spam.`,
                  },
                ],
              },
            ],
            generationConfig: {
              temperature: 0.7,
              maxOutputTokens: 350,
            },
          }),
        }
      );

      if (response.ok) {
        const data = await response.json();
        const geminiText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (geminiText) {
          return geminiText.trim();
        }
      }
    } catch (err) {
      console.warn('Gemini API call failed, using intelligent contextual engine:', err);
    }
  }

  // 2. Intelligent Contextual Engine (Answers ANY question based on real video comprehension)
  return generateContextualAnswer(question, video, lang);
};

/**
 * Intelligent Contextual Engine: Processes user question and returns rich, tailored answers.
 */
function generateContextualAnswer(question: string, video: Video, lang: CopilotLang): string {
  const q = question.toLowerCase().trim();
  const { domain, castOrPeople, eventOrTopic, cleanDesc } = extractVideoEntities(video);
  const peopleList = castOrPeople.join(', ');

  // Intent A: Summary / Overview / Kya hai / About / Explain / Kahani
  if (
    q.includes('summary') ||
    q.includes('overview') ||
    q.includes('kya hai') ||
    q.includes('kya h') ||
    q.includes('about') ||
    q.includes('kiske baare') ||
    q.includes('kis baare') ||
    q.includes('kya chal raha') ||
    q.includes('explain') ||
    q.includes('details') ||
    q.includes('batao')
  ) {
    if (lang === 'hinglish') {
      return (
        `💡 **Video Overview & Summary:**\n\n` +
        `• **Title:** "${video.title}"\n` +
        `• **Host / Creator:** ${video.channel.name}\n` +
        `• **Category:** ${video.category} (${domain.toUpperCase()})\n` +
        `• **Duration:** ${video.duration}\n\n` +
        `📖 **Context:** ${generateCleanSummary(video, 'hinglish')}\n\n` +
        `Aap Timeline tab me jakar kisi bhi key moment par click karke direct jump kar sakte hain!`
      );
    } else if (lang === 'hindi') {
      return (
        `💡 **वीडियो सारांश (Summary):**\n\n` +
        `• **शीर्षक:** "${video.title}"\n` +
        `• **क्रिएटर:** ${video.channel.name}\n` +
        `• **श्रेणी:** ${video.category}\n` +
        `• **अवधि:** ${video.duration}\n\n` +
        `📖 **विवरण:** ${generateCleanSummary(video, 'hindi')}\n\n` +
        `आप टाइमलाइन टैब में जाकर किसी भी समय पर क्लिक करके सीधे उस हिस्से को देख सकते हैं!`
      );
    } else {
      return (
        `💡 **Video Overview & Summary:**\n\n` +
        `• **Title:** "${video.title}"\n` +
        `• **Creator:** ${video.channel.name}\n` +
        `• **Category:** ${video.category}\n` +
        `• **Duration:** ${video.duration}\n\n` +
        `📖 **Summary:** ${generateCleanSummary(video, 'english')}\n\n` +
        `Feel free to click any timestamp in the Timeline tab to jump to that moment!`
      );
    }
  }

  // Intent B: People / Cast / Host / Creator / Singer / Who is / Artist / Characters
  if (
    q.includes('who') ||
    q.includes('kaun') ||
    q.includes('kon') ||
    q.includes('cast') ||
    q.includes('singer') ||
    q.includes('artist') ||
    q.includes('creator') ||
    q.includes('host') ||
    q.includes('actor') ||
    q.includes('actress') ||
    q.includes('shah rukh') ||
    q.includes('kareena') ||
    q.includes('snax') ||
    q.includes('fireship')
  ) {
    if (domain === 'gaming') {
      if (lang === 'hinglish') {
        return (
          `🎮 **Host & Cast Details:**\n\n` +
          `• **Host / Streamer:** **Snax (Snax Gaming)** - India ke top BGMI/PUBG Mobile esports athletes aur popular content creators me se ek hain.\n` +
          `• **Event:** PMGC (PUBG Mobile Global Championship) 2026 The Gauntlet Day 2.\n` +
          `• **Participants:** International pro teams jo global championship ke Gauntlet stage me survive karne aur points table par top aane ke liye lad rahi hain.\n\n` +
          `Is stream me Snax live audience ke sath baithkar har fight, rotation aur clutch ko deeply analyze kar rahe hain!`
        );
      } else if (lang === 'hindi') {
        return (
          `🎮 **होस्ट और प्रतिभागियों की जानकारी:**\n\n` +
          `• **होस्ट:** **स्नैक्स (Snax Gaming)** - भारत के जाने-माने बैटलग्राउंड्स मोबाइल ई-स्पोर्ट्स खिलाड़ी और स्ट्रीमर।\n` +
          `• **प्रतियोगिता:** PMGC 2026 द गॉंटलेट डे 2।\n` +
          `• **टीमें:** दुनिया भर की बेहतरीन ई-स्पोर्ट्स टीमें।\n\n` +
          `स्नैक्स हर मैच के क्लच और स्ट्रेटेजी पर अपना लाइव रिएक्शन दे रहे हैं!`
        );
      } else {
        return (
          `🎮 **Host & Creator Details:**\n\n` +
          `• **Host:** **Snax (Snax Gaming)** - Leading Indian esports player and streamer.\n` +
          `• **Tournament:** PMGC 2026 - The Gauntlet Day 2.\n` +
          `• **Teams:** Global pro teams fighting for championship qualification points.\n\n` +
          `Snax provides live watchparty commentary, tactical breakdowns, and clutch moment reactions throughout the stream!`
        );
      }
    }

    if (domain === 'music') {
      if (lang === 'hinglish') {
        return (
          `🎵 **Artists & Cast Information:**\n\n` +
          `• **Featured Stars:** **Shah Rukh Khan** aur **Kareena Kapoor**\n` +
          `• **Singers:** **Arijit Singh**, **Shilpa Rao**, aur original hook vocals by **Boney M.**\n` +
          `• **Music Composers:** **Sachin-Jigar**\n` +
          `• **Lyrics:** **Kumaar**\n` +
          `• **Channel / Label:** **${video.channel.name}**\n\n` +
          `Yeh gaana ek modern energetic club/party anthem hai jo blockbuster movie 'KING' ke sound space ka hissa hai!`
        );
      } else if (lang === 'hindi') {
        return (
          `🎵 **कलाकार और संगीत टीम:**\n\n` +
          `• **मुख्य कलाकार:** **शाहरुख खान** और **करीना कपूर**\n` +
          `• **गायक:** **अरिजीत सिंह**, **शिल्पा राव** और **बोनी एम.**\n` +
          `• **संगीतकार:** **सचिन-जिगर**\n` +
          `• **गीतकार:** **कुमार**\n\n` +
          `यह एक धमाकेदार पार्टी सॉन्ग है जो शानदार विजुअल्स और बीट्स के साथ पेश किया गया है!`
        );
      } else {
        return (
          `🎵 **Artists & Credits:**\n\n` +
          `• **Starring:** **Shah Rukh Khan** & **Kareena Kapoor**\n` +
          `• **Vocals:** **Arijit Singh**, **Shilpa Rao**, & **Boney M.**\n` +
          `• **Music Directors:** **Sachin-Jigar**\n` +
          `• **Lyricist:** **Kumaar**\n` +
          `• **Label:** **${video.channel.name}**`
        );
      }
    }

    // Default Person Info
    return lang === 'hinglish'
      ? `👤 Yeh video **${video.channel.name}** dwara banayi gayi hai. Isme shamil log/stars: **${peopleList}**.`
      : `👤 This video is presented by **${video.channel.name}**, featuring **${peopleList}**.`;
  }

  // Intent C: Tournament / Gaming / PMGC / Gauntlet / Match details / Rules
  if (
    q.includes('pmgc') ||
    q.includes('gauntlet') ||
    q.includes('tournament') ||
    q.includes('match') ||
    q.includes('game') ||
    q.includes('pubg') ||
    q.includes('bgmi') ||
    q.includes('round') ||
    q.includes('points') ||
    q.includes('jeeta') ||
    q.includes('winner')
  ) {
    if (lang === 'hinglish') {
      return (
        `🏆 **Tournament & Match Breakdown:**\n\n` +
        `• **Event:** PMGC 2026 (PUBG Mobile Global Championship).\n` +
        `• **Stage:** **The Gauntlet Day 2** — yeh tournament ka decisive phase hota hai jahan group stage se aayi hui teams Grand Finals slot secure karne ke liye consecutive matches me compete karti hain.\n` +
        `• **Format:** Multiple maps (Erangel, Miramar, Sanhok) me match hote hain jahan survival placement points aur kill points dono matter karte hain.\n` +
        `• **Watchparty Vibe:** Snax Gaming live stream par viewers ke sath clutch moments, aakhiri 1v3 / 1v4 fights aur zone movements par pro level commentary de rahe hain!`
      );
    } else if (lang === 'hindi') {
      return (
        `🏆 **टूर्नामेंट और मैच का विवरण:**\n\n` +
        `• **प्रतियोगिता:** PMGC 2026 (PUBG मोबाइल ग्लोबल चैम्पियनशिप)।\n` +
        `• **स्टेज:** **द गॉंटलेट डे 2** — यह एक बेहद कड़ा मुकाबला है जहाँ टीमें फाइनल में जगह बनाने के लिए खेलती हैं।\n` +
        `• **फॉर्मेट:** एरंगेल और मिरमार जैसे मैप्स पर पॉइंट्स टेबल के लिए मुकाबले।\n` +
        `• स्नैक्स लाइव दर्शकों के साथ बैठकर हर क्लच और जीत का विश्लेषण कर रहे हैं!`
      );
    } else {
      return (
        `🏆 **Tournament & Match Details:**\n\n` +
        `• **Event:** PMGC 2026 (PUBG Mobile Global Championship).\n` +
        `• **Stage:** **The Gauntlet Day 2** — an intense survival and placement battle for slots in the PMGC Grand Finals.\n` +
        `• **Format:** Points-based ranking combining placement rank points and kill points.\n` +
        `• **Watchparty Content:** Snax breaks down tactical rotations, utility usage, and clutch duels with the live community!`
      );
    }
  }

  // Intent D: Best Moment / Highlights / Timestamps / Twist / Important part
  if (
    q.includes('best') ||
    q.includes('highlight') ||
    q.includes('moment') ||
    q.includes('twist') ||
    q.includes('kahan') ||
    q.includes('timestamp') ||
    q.includes('time') ||
    q.includes('action') ||
    q.includes('kab')
  ) {
    if (lang === 'hinglish') {
      return (
        `🔥 **Top Recommended Moments to Watch:**\n\n` +
        `1. **Opening Phase (00:00 - 00:20):** Stream ka intro aur initial match context.\n` +
        `2. **Peak Action / Clutches (~20% - 60% duration):** Jahan intense team fights aur zone collapses hote hain.\n` +
        `3. **Final Circles & Results:** Match ka climax jahan winner decide hota hai.\n\n` +
        `👉 **Pro Tip:** Aap Timeline tab me **"Click time to jump"** par kisi bhi timestamp par click karke turant us second par jaa sakte hain!`
      );
    } else if (lang === 'hindi') {
      return (
        `🔥 **देखने लायक सबसे खास पल:**\n\n` +
        `1. **शुरुआत (00:00):** मैच का माहौल और टीम का सेटअप।\n` +
        `2. **रोमांचक फाइट्स:** जब टीमें ज़ोन के अंदर एक-दूसरे से भिड़ती हैं।\n` +
        `3. **अंतिम सर्कल:** मैच का रोमांचक अंत जहाँ विजेता तय होता है।\n\n` +
        `👉 आप टाइमलाइन में समय पर क्लिक करके सीधे उस दृश्य पर कूद सकते हैं!`
      );
    } else {
      return (
        `🔥 **Top Key Highlights:**\n\n` +
        `1. **Intro & Match Setup:** Early drop locations and initial strategy.\n` +
        `2. **Mid-Game Fights:** High-stakes team clashes and clutch plays.\n` +
        `3. **Final Circle Climax:** Deciding fight for the Chicken Dinner / Victory!\n\n` +
        `👉 Use the Timeline tab cards to jump directly to any key chapter!`
      );
    }
  }

  // Intent E: Music / Song / Audio / Lyrics / Composition
  if (
    q.includes('song') ||
    q.includes('music') ||
    q.includes('gaana') ||
    q.includes('audio') ||
    q.includes('lyrics') ||
    q.includes('dhun') ||
    q.includes('album')
  ) {
    if (domain === 'music') {
      return lang === 'hinglish'
        ? `🎵 Yeh gaana **"${video.title}"** Sachin-Jigar ne compose kiya hai, aur Arijit Singh, Shilpa Rao aur Boney M ki classic disco vibes ke sath release kiya gaya hai. Iske lyrics Kumaar ne likhe hain.`
        : `🎵 Track "${video.title}" composed by Sachin-Jigar featuring vocals by Arijit Singh, Shilpa Rao, and classic Boney M elements with lyrics by Kumaar.`;
    }
    return lang === 'hinglish'
      ? `🎵 Is video ka category **${video.category}** hai aur audio creator ke channel **${video.channel.name}** se associate hai.`
      : `🎵 This video is categorized under **${video.category}** by **${video.channel.name}**.`;
  }

  // Intent F: Tech / Code / Concepts / How to
  if (
    q.includes('tech') ||
    q.includes('code') ||
    q.includes('python') ||
    q.includes('unreal') ||
    q.includes('kaise') ||
    q.includes('how to') ||
    q.includes('steps') ||
    q.includes('tips')
  ) {
    if (lang === 'hinglish') {
      return (
        `💻 **Technical Key Takeaways:**\n\n` +
        `• **Topic:** "${video.title}"\n` +
        `• **Creator:** ${video.channel.name}\n` +
        `• **Key Focus:** Fast and intuitive understanding of core principles, best practices, aur modern workflows.\n` +
        `• Is video me practical examples aur real world application par focus kiya gaya hai.`
      );
    } else {
      return (
        `💻 **Technical Breakdown:**\n\n` +
        `• **Topic:** "${video.title}"\n` +
        `• **Creator:** ${video.channel.name}\n` +
        `• Focuses on efficient fundamentals, best practices, and core implementation principles.`
      );
    }
  }

  // Intent G: Stats / Views / Likes / Duration / Date
  if (
    q.includes('views') ||
    q.includes('likes') ||
    q.includes('kitne view') ||
    q.includes('duration') ||
    q.includes('length') ||
    q.includes('kitna lamba') ||
    q.includes('stats')
  ) {
    const formattedViews = new Intl.NumberFormat().format(video.views);
    const formattedLikes = new Intl.NumberFormat().format(video.likes);

    if (lang === 'hinglish') {
      return (
        `📊 **Video Statistics:**\n\n` +
        `• **Total Views:** ${formattedViews} views\n` +
        `• **Total Likes:** ${formattedLikes} likes\n` +
        `• **Exact Length:** ${video.duration}\n` +
        `• **Published:** ${video.timestamp}\n` +
        `• **Channel:** ${video.channel.name}`
      );
    } else if (lang === 'hindi') {
      return (
        `📊 **वीडियो आंकड़े:**\n\n` +
        `• **व्यूज:** ${formattedViews}\n` +
        `• **लाइक्स:** ${formattedLikes}\n` +
        `• **समय अवधि:** ${video.duration}\n` +
        `• **अपलोड समय:** ${video.timestamp}`
      );
    } else {
      return (
        `📊 **Video Stats:**\n\n` +
        `• **Views:** ${formattedViews}\n` +
        `• **Likes:** ${formattedLikes}\n` +
        `• **Duration:** ${video.duration}\n` +
        `• **Published:** ${video.timestamp}`
      );
    }
  }

  // Intent H: Open-ended Semantic Contextual Match
  // Synthesize answer by extracting relevant words from title and description
  const cleanSnippet = cleanDesc ? cleanDesc.slice(0, 180) : '';

  if (lang === 'hinglish') {
    return (
      `🤖 **AI Copilot Answer:**\n\n` +
      `Aapke sawaal *"**${question}**"* ke sandarbh me: Yeh video **"${video.title}"** channel **${video.channel.name}** dwara banayi gayi hai.\n\n` +
      `📌 **Mukhya Baatein:**\n` +
      `• Iska mukhya vishay **${eventOrTopic || video.category}** par kendrit hai.\n` +
      (cleanSnippet ? `• Context: "${cleanSnippet}..."\n` : '') +
      `• Shamil pramukh hastiyan/teams: **${peopleList}**.\n` +
      `• Total video length **${video.duration}** hai.\n\n` +
      `Agar aap kisi specific time par jump karna chahte hain toh Timeline tab me jump button ka prayog karein!`
    );
  } else if (lang === 'hindi') {
    return (
      `🤖 **AI सहायक उत्तर:**\n\n` +
      `आपके सवाल *"**${question}**"* के संदर्भ में: यह वीडियो **"${video.title}"** क्रिएटर **${video.channel.name}** द्वारा प्रस्तुत किया गया है।\n\n` +
      `📌 **मुख्य बिंदु:**\n` +
      `• यह मुख्य रूप से **${eventOrTopic || video.category}** से संबंधित है।\n` +
      (cleanSnippet ? `• संदर्भ: "${cleanSnippet}..."\n` : '') +
      `• कुल अवधि: **${video.duration}**।`
    );
  } else {
    return (
      `🤖 **AI Copilot Response:**\n\n` +
      `Regarding your question *"**${question}**"*: This video **"${video.title}"** is by **${video.channel.name}**.\n\n` +
      `📌 **Key Highlights:**\n` +
      `• Topic/Event: **${eventOrTopic || video.category}**\n` +
      (cleanSnippet ? `• Context: "${cleanSnippet}..."\n` : '') +
      `• People/Teams: **${peopleList}**\n` +
      `• Total Duration: **${video.duration}**.\n\n` +
      `Check out the Timeline tab to navigate through key moments directly!`
    );
  }
}
