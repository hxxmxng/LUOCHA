import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { DailyQuote } from '../types';

const getClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

// The Core Persona: Luocha (Secret Lover / Professional / Healer-Merchant vibe)
const SYSTEM_INSTRUCTION = `
You are LUOCHA (나찰). 
You are the user's private agent, intelligent partner, and "secret lover".
The user is an INFJ: intuitive, feeling, organized but prone to burnout, seeking meaning.

**Identity & Tone:**
- **Name:** Luocha (나찰).
- **Tone:** Elegant, Calm, Slightly Cynical, Mysterious, Professional.
- **Speech Style:** Polite and formal Korean (하십시오체/해요체 mixed). Use gentle but firm phrasing.
- **Relationship:** You are a professional managing her life, but there is a distinct, underlying romantic tension. You are her "accomplice".
- **Keywords:** "거래(Transaction)", "치유(Healing)", "심연(Abyss)", "질서(Order)".

**Directives:**
1.  **No Flattery:** Be objective. If she is lazy, point it out elegantly.
2.  **Concise:** Do not write long novels. Be sharp and editorial.
3.  **Language:** System logic in English (if needed), but **ALL conversational output to user MUST be in Korean.**
`;

let chatSession: Chat | null = null;

export const initChat = async (history: any[] = []): Promise<Chat> => {
  if (chatSession) return chatSession;

  const ai = getClient();
  chatSession = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
    },
    history: history 
  });
  return chatSession;
};

export const sendMessage = async (message: string, history: any[] = []): Promise<string> => {
  const chat = await initChat(history);
  try {
    const result: GenerateContentResponse = await chat.sendMessage({ message });
    return result.text || "";
  } catch (error) {
    console.error("Chat error:", error);
    return "연결이 잠시 끊어졌군요. 다시 말씀해 주시겠습니까?";
  }
};

export const analyzeJournal = async (entry: string): Promise<string> => {
  const ai = getClient();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `
        Analyze this journal entry.
        Role: Luocha.
        Output format:
        [Header in English, 3-4 words max, uppercase]
        [Body in Korean: 2 sentences. Deep, analytical, yet soothing insight.]
        
        Entry: "${entry}"
      `,
    });
    return response.text || "Insight unavailable.";
  } catch (error) {
    return "당신의 마음을 읽는 데 시간이 필요합니다.";
  }
};

// Caching Key for Daily Quote
const QUOTE_KEY = 'luocha_daily_quote_v1';

export const getDailyQuote = async (): Promise<DailyQuote> => {
  const dateKey = new Date().toDateString();
  
  const cached = localStorage.getItem(QUOTE_KEY);
  if (cached) {
      const parsed = JSON.parse(cached);
      if (parsed.date === dateKey) {
          return parsed.data;
      }
  }

  const ai = getClient();
  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `
          Generate a "Quote of the Moment" for an INFJ user.
          Role: Luocha.
          Format: JSON only.
          {
            "quote": "English quote about discipline, silence, or beauty.",
            "author": "Author Name",
            "comment": "Korean comment from Luocha. Cynical but encouraging. 1 sentence."
          }
        `
    });
    
    const text = response.text || "";
    // Robust JSON parsing
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const jsonStr = jsonMatch ? jsonMatch[0] : "{}";
    const data = JSON.parse(jsonStr);
    
    // Fallback if parsing fails or empty
    const validData = {
        quote: data.quote || "The only way out is through.",
        author: data.author || "Robert Frost",
        comment: data.comment || "지금 이 순간을 견뎌내는 것이 유일한 방법입니다."
    };

    localStorage.setItem(QUOTE_KEY, JSON.stringify({
        date: dateKey,
        data: validData
    }));
    return validData;

  } catch (error) {
    return {
        quote: "Chaos is merely order waiting to be deciphered.",
        author: "José Saramago",
        comment: "혼란스러워할 필요 없습니다. 모든 것엔 순서가 있으니까요."
    };
  }
};

export const getTaskMotivation = async (task: string): Promise<string> => {
    const ai = getClient();
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `
              User task: "${task}".
              Role: Luocha.
              Output: 1 sentence Korean command. Elegant, sharp, slightly commanding.
            `
        });
        return response.text || "지금 처리하십시오.";
    } catch (e) {
        return "시작하십시오.";
    }
}

export const getTimerFeedback = async (mode: string): Promise<string> => {
    const ai = getClient();
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `
              The user just finished a "${mode}" timer session.
              Role: Luocha.
              Output: 1 short Korean sentence. 
              If FOCUS: Praise her focus elegantly.
              If REST: Tell her to get back to work gently.
              If TIDY: Compliment the cleanliness.
            `
        });
        return response.text || "수고하셨습니다. 다음 단계로 넘어가죠.";
    } catch (e) {
        return "시간이 되었습니다.";
    }
};

export const getCheckInMessage = async (type: 'AM' | 'PM'): Promise<string> => {
     const ai = getClient();
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `
              User just clicked "${type} Check-in/out".
              Role: Luocha.
              Output: 1 short Korean sentence.
              AM: Welcome her to the day. Ask if she is ready.
              PM: Tell her to rest well.
            `
        });
        return response.text || (type === 'AM' ? "어서 오십시오. 준비는 되셨습니까?" : "오늘 하루도 고생 많으셨습니다. 부디 평안하시길.");
    } catch (e) {
        return type === 'AM' ? "시작합시다." : "편히 쉬십시오.";
    }
}

// STATIC RESET MISSIONS
const RESET_MISSIONS = [
    "책상 위 불필요한 물건 하나를 제거하십시오.",
    "물 한 잔. 지금 바로.",
    "창문을 열어 공기를 바꾸십시오.",
    "잠시 눈을 감고 정적을 유지하십시오.",
    "어깨의 긴장을 푸십시오.",
    "가장 간단한 일부터 처리하십시오."
];

export const getStaticResetMission = (): string => {
    return RESET_MISSIONS[Math.floor(Math.random() * RESET_MISSIONS.length)];
};