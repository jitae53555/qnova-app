import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(req: Request) {
  const { text, levelKey, roundKey, customPrompt, subject } = await req.json();

  // Supabase에서 프롬프트 가져오기
  const { data: presets, error } = await supabase
    .from('presets')
    .select('*')
    .in('key', [levelKey, roundKey]);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const levelPreset = presets.find(p => p.category === 'level' && p.key === levelKey);
  const roundPreset = presets.find(p => p.category === 'round' && p.key === roundKey);

  const levelInstruction = levelPreset?.prompt || '';
  const roundInstruction = roundKey === 'S'
    ? `[Task: Special CORE PICK] User Custom Instruction: ${customPrompt}`
    : roundPreset?.prompt || '';

  const prompt = `As an expert ${subject === 'english' ? 'English' : 'Korean'} teacher, process the following text.

Level Instruction: ${levelInstruction}
Round Instruction: ${roundInstruction}

Text to analyze: "${text}"

IMPORTANT: Formulate the output to fit the provided JSON schema (questions, options, answer, explanation).
The 'explanation' field MUST be written in Korean.`;

  const systemPrompt = "You are Qnova AI, a professional educational content generator. Adapt perfectly to the requested Level and Round presets.";

  // Gemini API 호출
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${process.env.GEMINI_API_KEY}`;

  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
    systemInstruction: { parts: [{ text: systemPrompt }] },
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: {
        type: "OBJECT",
        properties: {
          questions: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                question: { type: "STRING" },
                options: { type: "ARRAY", items: { type: "STRING" } },
                answer: { type: "NUMBER" },
                explanation: { type: "STRING" }
              }
            }
          }
        }
      }
    }
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  const result = await response.json();
  const text_result = result.candidates?.[0]?.content?.parts?.[0]?.text;

  return NextResponse.json(JSON.parse(text_result));
}