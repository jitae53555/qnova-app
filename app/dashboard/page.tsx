"use client";

import React, { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  BookOpen, Upload, CheckCircle2, ChevronRight, ChevronLeft,
  Download, User, Settings, Loader2, Sparkles, PencilLine,
  Search, Target, Edit3, PenTool, Star, Wand2, ArrowRightCircle,
  Database, FileSearch, Info, FileUp, Camera, CheckSquare
} from 'lucide-react';

// -----------------------------------------------
// 상수
// -----------------------------------------------
const GEMINI_API_KEY = "여기에_Gemini_API_Key_입력";

const STEPS = ['자료 준비 및 분석', '출제 수준 및 라운드 설정', '최종 출력 및 저장'];

const ADMIN_PRESETS: Record<string, Record<string, string>> = {
  levels: {
    '예비고': "[Target: Pre-High School] Use foundational vocabulary and simple sentence structures. Keep the difficulty very easy.",
    '고1': "[Target: 1st-year High School] Use standard 1st-year curriculum vocabulary and moderate sentence complexity.",
    '고2': "[Target: 2nd-year High School] Introduce advanced vocabulary and complex syntax typical of 2nd-year mock exams.",
    '고3': "[Target: 3rd-year High School] Emphasize EBS-linked level vocabulary, highly complex abstract structures, and logical flow.",
    '수능만점': "[Target: Top-tier CSAT] Use extreme difficulty 'killer-question' logic, highly abstract concepts, and nuanced distractors."
  },
  rounds: {
    'Q': "[Task: 1-Q Round / 수업예비] Extract key vocabulary words, explain the background knowledge, and design an introductory multiple-choice question.",
    'N': "[Task: 2-N Round / 지문설명] Provide structural analysis. Create questions that test the student's understanding of sentence structure and syntax breakdown.",
    'O': "[Task: 3-O Round / 실전연습 I] Focus strictly on finding the main idea (대의파악), title, and paragraph summarization.",
    'V': "[Task: 4-V Round / 실전연습 II] Focus on grammar (어법), vocabulary in context (어휘), blank inference (빈칸추론), and indirect writing skills.",
    'A': "[Task: 5-A Round / 실전연습 III] Focus on sentence ordering (문장배열) and essay/short-answer writing concepts (영작서술형)."
  }
};

const LEVELS = ['예비고', '고1', '고2', '고3', '수능만점'];

interface Round {
  id: string;
  title: string;
  name: string;
  icon: React.ElementType;
  color: string;
  bg: string;
}

const ROUNDS: Round[] = [
  { id: 'Q', title: '1 - Q Round', name: '수업예비', icon: BookOpen, color: 'text-blue-500', bg: 'bg-blue-50' },
  { id: 'N', title: '2 - N Round', name: '지문설명', icon: Search, color: 'text-emerald-500', bg: 'bg-emerald-50' },
  { id: 'O', title: '3 - O Round', name: '실전연습 I', icon: Target, color: 'text-indigo-500', bg: 'bg-indigo-50' },
  { id: 'V', title: '4 - V Round', name: '실전연습 II', icon: Edit3, color: 'text-violet-500', bg: 'bg-violet-50' },
  { id: 'A', title: '5 - A Round', name: '실전연습 III', icon: PenTool, color: 'text-rose-500', bg: 'bg-rose-50' },
  { id: 'S', title: '6 - S Round', name: 'CORE PICK (직접 입력)', icon: Star, color: 'text-amber-500', bg: 'bg-amber-50' },
];

// -----------------------------------------------
// 타입 정의
// -----------------------------------------------
interface Section {
  id: number;
  subtitle?: string | null;
  text: string;
  checked: boolean;
  isFurther?: boolean;
}

interface Question {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

interface AiResult {
  questions: Question[];
}

// -----------------------------------------------
// Gemini API 호출 함수
// -----------------------------------------------
async function callGemini(prompt: string, systemInstruction: string = "", isJson: boolean = false): Promise<string | undefined> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${GEMINI_API_KEY}`;
  const payload: Record<string, unknown> = {
    contents: [{ parts: [{ text: prompt }] }],
    systemInstruction: { parts: [{ text: systemInstruction }] }
  };

  if (isJson) {
    payload.generationConfig = {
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
    };
  }

  for (let i = 0; i < 5; i++) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error('API request failed');
      const result = await response.json();
      return result.candidates?.[0]?.content?.parts?.[0]?.text;
    } catch (error) {
      if (i === 4) throw error;
      await new Promise(resolve => setTimeout(resolve, Math.pow(2, i) * 1000));
    }
  }
}

// -----------------------------------------------
// 로고 컴포넌트
// -----------------------------------------------
const QnovaLogo = ({ className = "h-10", textColor = "#333333", onClick }: { className?: string; textColor?: string; onClick?: () => void }) => (
  <div className={`flex items-center cursor-pointer hover:opacity-80 transition-opacity ${className}`} onClick={onClick}>
    <svg viewBox="0 0 280 80" className="h-full" xmlns="http://www.w3.org/2000/svg">
      <g>
        <circle cx="72" cy="40" r="25" stroke="#FFCC00" strokeWidth="11" fill="none" />
        <circle cx="36" cy="40" r="25" stroke="#007AFF" strokeWidth="11" fill="none" />
        <path d="M 36 15 A 25 25 0 0 1 61 40" stroke="#007AFF" strokeWidth="11" fill="none" strokeLinecap="round" />
      </g>
      <text x="115" y="55" fill={textColor} style={{ font: 'bold 52px sans-serif', letterSpacing: '-2px' }}>Qnova</text>
    </svg>
  </div>
);

const QnovaSymbol = ({ className = "h-5" }: { className?: string }) => (
  <svg viewBox="0 0 110 80" className={className} xmlns="http://www.w3.org/2000/svg">
    <g>
      <circle cx="72" cy="40" r="25" stroke="#FFCC00" strokeWidth="11" fill="none" />
      <circle cx="36" cy="40" r="25" stroke="#007AFF" strokeWidth="11" fill="none" />
      <path d="M 36 15 A 25 25 0 0 1 61 40" stroke="#007AFF" strokeWidth="11" fill="none" strokeLinecap="round" />
    </g>
  </svg>
);

// -----------------------------------------------
// 메인 Dashboard 페이지
// -----------------------------------------------
export default function DashboardPage() {
  const router = useRouter();

  const [currentStep, setCurrentStep] = useState(1);
  const [subject, setSubject] = useState('english');
  const [isLoading, setIsLoading] = useState(false);

  const [materialName, setMaterialName] = useState("");
  const [userInputText, setUserInputText] = useState("");
  const [analyzedSections, setAnalyzedSections] = useState<Section[]>([]);
  const [documentType, setDocumentType] = useState<string | null>(null);
  const [documentTitle, setDocumentTitle] = useState<string | null>(null);

  const [selectedLevel, setSelectedLevel] = useState('고2');
  const [selectedRound, setSelectedRound] = useState('O');
  const [customSRoundPrompt, setCustomSRoundPrompt] = useState("");
  const [aiResult, setAiResult] = useState<AiResult | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const resetToStart = () => {
    setCurrentStep(1);
    setAiResult(null);
    setAnalyzedSections([]);
    setUserInputText("");
    setMaterialName("");
    setDocumentType(null);
    setDocumentTitle(null);
  };

  const resetToLanding = () => {
    router.push('/');
  };

  const handleAnalyze = () => {
    if (!documentType) return;
    if (userInputText.trim() === "") {
      alert("지문을 입력란에 직접 붙여넣거나 파일을 업로드해 주세요!");
      return;
    }
    setIsLoading(true);

    setTimeout(() => {
      let sourceText = userInputText;

      if (subject === 'english') {
        sourceText = sourceText.replace(/[ㄱ-ㅎ|ㅏ-ㅣ|가-힣]/g, '');
      }

      let blocks: Section[] = [];
      let rawLines: string[] = sourceText.split('\n').map((l: string) => l.trim()).filter((l: string) => l !== "");

      if (documentType === 'long') {
        if (rawLines.length > 0) {
          if (rawLines[0].length < 80 && !rawLines[0].endsWith('.')) {
            setDocumentTitle(rawLines[0]);
            rawLines.shift();
          } else {
            setDocumentTitle(null);
          }
        }

        const furtherKeywords = ["Further Reading", "Further Study", "Deep Learning", "Complementary Reading", "Additional Reading"];
        const mainLines: string[] = [];
        const furtherLines: string[] = [];
        let isFurtherSection = false;

        for (const line of rawLines) {
          if (!isFurtherSection && furtherKeywords.some(k => line.toLowerCase().includes(k.toLowerCase()))) {
            isFurtherSection = true;
          }
          if (isFurtherSection) furtherLines.push(line);
          else mainLines.push(line);
        }

        let currentContent: string[] = [];
        let currentSubtitle: string | null = null;
        let tempSections: { subtitle: string | null; content: string[] }[] = [];
        let hasSubtitles = false;

        for (const line of mainLines) {
          if (line.length < 60 && !line.endsWith('.') && !line.includes('  ')) {
            if (currentContent.length > 0) {
              tempSections.push({ subtitle: currentSubtitle, content: currentContent });
              currentContent = [];
            }
            currentSubtitle = line;
            hasSubtitles = true;
          } else {
            currentContent.push(line);
          }
        }
        if (currentContent.length > 0 || currentSubtitle) {
          tempSections.push({ subtitle: currentSubtitle, content: currentContent });
        }

        if (!hasSubtitles && tempSections.length > 0) {
          const allText = tempSections[0].content.join(' \n\n ');
          const paragraphs = allText.split(' \n\n ');
          const numChunks = Math.min(paragraphs.length, 4);
          if (numChunks > 1) {
            tempSections = [];
            const chunkSize = Math.ceil(paragraphs.length / numChunks);
            for (let i = 0; i < paragraphs.length; i += chunkSize) {
              tempSections.push({ subtitle: null, content: paragraphs.slice(i, i + chunkSize) });
            }
          }
        }

        let sectionId = 1;
        tempSections.forEach(sec => {
          if (sec.content.length > 0 || sec.subtitle) {
            blocks.push({ id: sectionId++, subtitle: sec.subtitle, text: sec.content.join('\n\n'), checked: true });
          }
        });

        if (furtherLines.length > 0) {
          blocks.push({ id: sectionId, subtitle: "Additional / Further Reading", text: furtherLines.join('\n\n'), checked: true, isFurther: true });
        }

      } else {
        setDocumentTitle(null);
        const rawBlocks = sourceText.split('\n\n').filter((t: string) => t.trim() !== "");
        blocks = rawBlocks.map((text: string, idx: number) => ({
          id: idx + 1,
          text: text.replace(/^\s*[\(\[]?\d+[\.\)\]]?\s*/, '').trim(),
          checked: true
        }));
      }

      setAnalyzedSections(blocks);
      setIsLoading(false);
    }, 1000);
  };

  const toggleSection = (id: number) => {
    setAnalyzedSections(prev => prev.map(sec => sec.id === id ? { ...sec, checked: !sec.checked } : sec));
  };

  const toggleAllSections = () => {
    const allChecked = analyzedSections.every(s => s.checked);
    setAnalyzedSections(prev => prev.map(s => ({ ...s, checked: !allChecked })));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.name.toLowerCase().endsWith('.txt')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        let extractedText = event.target?.result as string;
        if (subject === 'english') {
          extractedText = extractedText
            .split('\n')
            .filter((line: string) => !/[ㄱ-ㅎ|ㅏ-ㅣ|가-힣]/.test(line))
            .join('\n\n')
            .replace(/\n{3,}/g, '\n\n')
            .trim();
        }
        setUserInputText(prev => prev + (prev ? '\n\n' : '') + extractedText);
      };
      reader.readAsText(file);
    } else {
      const simulatedText = `[${file.name} 업로드 완료]\n실제 서비스에서는 백엔드 AI OCR을 통해 파일에서 텍스트를 자동 추출합니다.\n(현재 프로토타입에서는 직접 텍스트를 붙여넣거나 .txt 파일을 사용해 주세요.)`;
      setUserInputText(prev => prev + (prev ? '\n\n' : '') + simulatedText);
    }
    e.target.value = '';
  };

  const triggerFileInput = (acceptType: string) => {
    if (fileInputRef.current) {
      fileInputRef.current.accept = acceptType;
      fileInputRef.current.click();
    }
  };

  const triggerCameraInput = () => {
    if (cameraInputRef.current) cameraInputRef.current.click();
  };

  const handleGenerateQuestions = async () => {
    setCurrentStep(3);
    setIsLoading(true);

    const selectedTexts = analyzedSections.filter(s => s.checked).map(s => s.text).join("\n");
    const levelInstruction = ADMIN_PRESETS.levels[selectedLevel] || "";
    const roundInstruction = selectedRound === 'S'
      ? `[Task: Special CORE PICK] User Custom Instruction: ${customSRoundPrompt}`
      : ADMIN_PRESETS.rounds[selectedRound] || "";

    const prompt = `As an expert ${subject === 'english' ? 'English' : 'Korean'} teacher, process the following text.
    
Level Instruction: ${levelInstruction}
Round Instruction: ${roundInstruction}

Text to analyze: "${selectedTexts}"

IMPORTANT: Formulate the output to fit the provided JSON schema (questions, options, answer, explanation). 
The 'explanation' field MUST be written in Korean.`;

    const systemPrompt = "You are Qnova AI, a professional educational content generator. Adapt perfectly to the requested Level and Round presets.";

    try {
      const response = await callGemini(prompt, systemPrompt, true);
      setAiResult(JSON.parse(response ?? '{}'));
    } catch (error) {
      console.error("AI Generation Error", error);
      const fallbackRound = ROUNDS.find(r => r.id === selectedRound);
      setAiResult({
        questions: [{
          question: `[${selectedLevel} - ${fallbackRound?.name}] 다음 글의 요지로 가장 적절한 요지는?`,
          options: ["조직의 비즈니스 목표 설정이 중요하다.", "소셜 미디어 도구를 적극 활용해야 한다.", "새로운 트렌드에 민감해야 한다.", "목표보다 실행력이 우선이다."],
          answer: 0,
          explanation: `[관리자 Preset 적용 완료] 선택하신 '${selectedLevel}' 수준과 '${fallbackRound?.name}' 모드에 맞춰 생성된 시뮬레이션 결과입니다.`
        }]
      });
    } finally {
      setIsLoading(false);
    }
  };

  const currentRound = ROUNDS.find(r => r.id === selectedRound);

  return (
    <div className="flex flex-col h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden">

      {/* 헤더 */}
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 shadow-sm z-20">
        <div className="flex items-center gap-8">
          <QnovaLogo className="h-8" onClick={resetToLanding} />
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setSubject('english')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${subject === 'english' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <Wand2 className="w-4 h-4" /> 영어 마법사
            </button>
            <button
              onClick={() => setSubject('korean')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${subject === 'korean' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <Wand2 className="w-4 h-4" /> 국어 마법사
            </button>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center"><User className="w-4 h-4" /></div>
            <div className="text-right">
              <p className="text-sm font-bold leading-tight">김철수 선생님</p>
              <p className="text-[10px] text-indigo-600 font-black">PRO PLAN</p>
            </div>
          </div>
          <div className="w-px h-8 bg-slate-200 mx-2"></div>
          <button className="text-slate-400 hover:text-slate-600 transition-colors"><Settings className="w-5 h-5" /></button>
        </div>
      </header>

      {/* 단계 표시 바 */}
      <div className="h-12 bg-white border-b border-slate-200 flex items-center px-8 shrink-0">
        <div className="flex items-center gap-6">
          {STEPS.map((s, i) => (
            <React.Fragment key={s}>
              <div className={`flex items-center gap-2 ${currentStep >= i + 1 ? 'text-indigo-600' : 'text-slate-400'}`}>
                <span className={`w-5 h-5 flex items-center justify-center rounded-full text-[10px] font-bold ${currentStep >= i + 1 ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
                  {i + 1}
                </span>
                <span className="text-xs font-bold">{s}</span>
              </div>
              {i < 2 && <ChevronRight className="w-3 h-3 text-slate-300" />}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* 숨겨진 파일 입력 */}
      <input type="file" ref={fileInputRef} style={{ display: 'none' }} onChange={handleFileUpload} />
      <input type="file" accept="image/*" capture="environment" ref={cameraInputRef} style={{ display: 'none' }} onChange={handleFileUpload} />

      {/* 메인 콘텐츠 */}
      <main className="flex-1 overflow-hidden relative">

        {/* Step 1 */}
        {currentStep === 1 && (
          <div className="flex w-full h-full p-6 gap-4">
            <div className="flex flex-col gap-4 shrink-0" style={{ width: 'calc(40% + 90px + 1rem)' }}>
              <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm shrink-0">
                <label className="flex items-center gap-2 font-extrabold text-indigo-700 text-sm mb-2">
                  <QnovaSymbol className="h-4" /> 만들 자료의 이름 붙이기
                </label>
                <input
                  type="text"
                  maxLength={30}
                  value={materialName}
                  onChange={(e) => setMaterialName(e.target.value)}
                  placeholder="예) OO년 OO고1 중간고사 외부지문"
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition-all"
                />
              </div>

              <div className="flex gap-4 flex-1 min-h-0">
                <div className="flex-1 flex flex-col gap-4 min-h-0">
                  <div className="flex gap-3 shrink-0 h-24">
                    <div className="w-[55%] border border-dashed border-indigo-300 rounded-2xl flex items-center px-4 bg-indigo-50/30 transition-colors">
                      <Upload className="w-5 h-5 text-indigo-400 shrink-0 mr-3" />
                      <div className="flex flex-col items-start flex-1">
                        <span className="text-sm font-bold text-slate-700">파일 업로드</span>
                        <span className="text-[10px] text-slate-400 mt-0.5">우측 메뉴 선택</span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1.5 w-[45%] shrink-0">
                      <button onClick={() => triggerFileInput('.hwp,.hwpx,.doc,.docx,.txt')} className="flex-1 bg-white border border-slate-200 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700 text-slate-600 text-[10px] font-bold rounded-lg flex items-center justify-center gap-1 transition-all shadow-sm">
                        <FileUp className="w-3 h-3" /> HWP / Word
                      </button>
                      <button onClick={() => triggerFileInput('.pdf')} className="flex-1 bg-white border border-slate-200 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700 text-slate-600 text-[10px] font-bold rounded-lg flex items-center justify-center gap-1 transition-all shadow-sm">
                        <FileUp className="w-3 h-3" /> PDF
                      </button>
                      <button onClick={triggerCameraInput} className="flex-1 bg-white border border-slate-200 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700 text-slate-600 text-[10px] font-bold rounded-lg flex items-center justify-center gap-1 transition-all shadow-sm">
                        <Camera className="w-3 h-3" /> 카메라 촬영
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 flex flex-col bg-white border border-slate-200 rounded-2xl p-4 shadow-sm min-h-0">
                    <label className="flex items-center gap-2 text-xs font-bold text-indigo-600 mb-3">
                      <PencilLine className="w-4 h-4" /> 지문 직접입력
                    </label>
                    <textarea
                      className="flex-1 w-full p-4 bg-slate-50 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-sm resize-none custom-scrollbar"
                      placeholder="텍스트를 여기에 붙여넣으세요..."
                      value={userInputText}
                      onChange={(e) => setUserInputText(e.target.value)}
                    />
                  </div>
                </div>

                <div className="w-[90px] shrink-0 flex flex-col justify-center items-center gap-3">
                  <div className="relative group w-full">
                    <button onClick={() => setDocumentType('long')} className={`w-full py-2.5 px-2 rounded-xl flex items-center justify-between transition-all border-2 ${documentType === 'long' ? 'bg-emerald-800 text-white border-emerald-800 shadow-md' : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'}`}>
                      <span className="text-[11px] font-bold text-left leading-tight">하나의<br />긴 글</span>
                      <Info size={14} className={documentType === 'long' ? 'text-emerald-200' : 'text-slate-400'} />
                    </button>
                    <div className="absolute left-full ml-3 top-0 w-56 p-3 bg-slate-800 text-white text-xs rounded-xl opacity-0 group-hover:opacity-100 pointer-events-none z-50 transition-opacity shadow-xl">
                      저널이나 교과서 본문 같이 하나의 주제가 이어지는 긴 글을 말합니다.
                    </div>
                  </div>

                  <button
                    onClick={handleAnalyze}
                    disabled={!documentType}
                    className={`flex flex-col items-center justify-center gap-2 w-full h-32 rounded-2xl transition-all group ${documentType ? 'bg-emerald-800 hover:bg-emerald-900 text-white shadow-xl active:scale-95 cursor-pointer' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}
                  >
                    {isLoading ? <Loader2 className="animate-spin w-6 h-6" /> : <ArrowRightCircle className={`w-8 h-8 ${documentType ? 'text-amber-400 group-hover:translate-x-1 transition-transform' : 'text-slate-400'}`} />}
                    <span className="text-[14px] font-bold text-center leading-snug whitespace-pre-line">{"올린\n지문\n분석"}</span>
                  </button>

                  <div className="relative group w-full">
                    <button onClick={() => setDocumentType('short')} className={`w-full py-2.5 px-2 rounded-xl flex items-center justify-between transition-all border-2 ${documentType === 'short' ? 'bg-emerald-800 text-white border-emerald-800 shadow-md' : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'}`}>
                      <span className="text-[11px] font-bold text-left leading-tight">짧은 글<br />여러 개</span>
                      <Info size={14} className={documentType === 'short' ? 'text-emerald-200' : 'text-slate-400'} />
                    </button>
                    <div className="absolute left-full ml-3 bottom-0 w-56 p-3 bg-slate-800 text-white text-xs rounded-xl opacity-0 group-hover:opacity-100 pointer-events-none z-50 transition-opacity shadow-xl">
                      수능 문제처럼 각 단락이 모두 다른 주제를 포함하고 있는 짧은 글을 말합니다.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className={`flex-1 flex flex-col bg-white border-2 rounded-2xl shadow-sm overflow-hidden transition-colors duration-500 ${analyzedSections.length > 0 ? 'border-emerald-800' : 'border-slate-200'}`}>
              <div className={`p-4 border-b flex justify-between items-center shrink-0 ${analyzedSections.length > 0 ? 'bg-emerald-50 border-emerald-100' : 'bg-slate-50 border-slate-100'}`}>
                <h3 className={`font-bold text-sm flex items-center gap-2 ${analyzedSections.length > 0 ? 'text-emerald-900' : 'text-slate-800'}`}>
                  <Database className={`w-4 h-4 ${analyzedSections.length > 0 ? 'text-emerald-700' : 'text-indigo-600'}`} /> AI 단락 분석 결과
                </h3>
                {analyzedSections.length > 0 && (
                  <div className="flex items-center gap-4">
                    <button onClick={toggleAllSections} className="flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-900 transition-colors">
                      <CheckSquare className="w-3 h-3" />
                      {analyzedSections.every(s => s.checked) ? '전체 해제' : '전체 선택'}
                    </button>
                    <span className="text-xs font-bold px-2 py-1 rounded bg-emerald-200 text-emerald-800">
                      {analyzedSections.filter(s => s.checked).length}개 선택됨
                    </span>
                  </div>
                )}
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50/50 custom-scrollbar">
                {analyzedSections.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-slate-400">
                    <FileSearch className="w-10 h-10 mb-3 opacity-50" />
                    {documentType ? <p className="text-sm">가운데 &apos;분석&apos; 버튼을 눌러주세요.</p> : <p className="text-sm">먼저 글 종류(긴 글/짧은 글)를 선택해주세요.</p>}
                  </div>
                ) : (
                  <>
                    {documentTitle && (
                      <div className="mb-4 p-4 bg-indigo-50 border-l-4 border-indigo-600 rounded-r-xl shadow-sm">
                        <p className="text-[11px] text-indigo-500 font-bold uppercase tracking-wider mb-1">Document Title</p>
                        <p className="text-sm font-bold text-indigo-900">{documentTitle}</p>
                      </div>
                    )}
                    {analyzedSections.map(sec => (
                      <div key={sec.id} onClick={() => toggleSection(sec.id)} className={`p-4 rounded-xl border-2 border-emerald-800 cursor-pointer transition-all flex flex-col ${sec.checked ? 'bg-white shadow-md' : 'bg-slate-100 opacity-60'}`}>
                        <div className="flex items-center gap-3 mb-2 shrink-0">
                          <div className={`w-5 h-5 rounded flex items-center justify-center border ${sec.checked ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-emerald-800'}`}>
                            {sec.checked && <CheckCircle2 className="w-3 h-3" />}
                          </div>
                          <span className="text-sm font-bold text-emerald-900">
                            {documentType === 'short' ? 'Question' : 'Section'} {sec.id}
                          </span>
                        </div>
                        {sec.subtitle && (
                          <div className="mb-2 pb-2 border-b border-slate-100">
                            <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">{sec.subtitle}</span>
                          </div>
                        )}
                        <div className="overflow-y-auto max-h-32 custom-scrollbar mt-1">
                          <p className="text-sm text-slate-700 leading-relaxed pr-2 whitespace-pre-wrap">{sec.text}</p>
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Step 2 */}
        {currentStep === 2 && (
          <div className="flex flex-col h-full p-8 max-w-5xl mx-auto animate-in slide-in-from-right-8 duration-500">
            <div className="text-center mb-10 shrink-0">
              <h2 className="text-3xl font-extrabold text-slate-800">Qnova 맞춤 출제 설정</h2>
              <p className="text-slate-500 mt-2">대상 수준과 학습 목적(Round)을 선택하면, AI가 관리자 방의 프롬프트를 호출하여 최적화된 문제를 생성합니다.</p>
            </div>

            <div className="flex-1 overflow-y-auto space-y-10 pr-4 custom-scrollbar">
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <span className="w-6 h-6 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-xs">1</span>
                  대상 수준 설정
                </h3>
                <div className="flex gap-3">
                  {LEVELS.map(level => (
                    <button key={level} onClick={() => setSelectedLevel(level)} className={`flex-1 py-4 rounded-2xl font-bold border-2 transition-all active:scale-95 ${selectedLevel === level ? 'border-indigo-600 bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-300'}`}>
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <span className="w-6 h-6 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-xs">2</span>
                  QNOVAS 라운드 설정
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {ROUNDS.map(round => {
                    const Icon = round.icon;
                    const isSelected = selectedRound === round.id;
                    return (
                      <div key={round.id} onClick={() => setSelectedRound(round.id)} className={`relative p-5 rounded-2xl border-2 cursor-pointer transition-all ${isSelected ? 'border-indigo-600 bg-indigo-50/50 shadow-md' : 'border-slate-200 bg-white hover:border-indigo-300'}`}>
                        <div className="flex items-center gap-3 mb-2">
                          <div className={`p-2 rounded-lg ${isSelected ? 'bg-indigo-600 text-white' : round.bg + ' ' + round.color}`}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <p className={`font-black text-sm ${isSelected ? 'text-indigo-900' : 'text-slate-800'}`}>{round.title}</p>
                        </div>
                        <p className="font-bold text-xs text-slate-600">{round.name}</p>
                      </div>
                    );
                  })}
                </div>

                {selectedRound === 'S' && (
                  <div className="mt-4 p-5 bg-amber-50 border-2 border-amber-200 rounded-2xl animate-in zoom-in-95 duration-300">
                    <label className="block text-sm font-bold text-amber-800 mb-2 flex items-center gap-2">
                      <Star className="w-4 h-4" /> S Round 특별 지시사항 (직접 입력)
                    </label>
                    <textarea
                      className="w-full p-4 rounded-xl border border-amber-200 focus:ring-2 focus:ring-amber-500 outline-none text-sm resize-none h-24 custom-scrollbar"
                      placeholder="예: 지문에서 가장 까다로운 어법 요소 3가지를 활용하여 킬러 문항을 생성해 줘."
                      value={customSRoundPrompt}
                      onChange={(e) => setCustomSRoundPrompt(e.target.value)}
                    />
                  </div>
                )}
              </div>

              <div className="bg-slate-800 text-white p-5 rounded-2xl flex items-center justify-between shadow-lg">
                <div>
                  <p className="font-bold text-amber-400 flex items-center gap-2 text-sm">
                    <Settings className="w-4 h-4" /> 관리자 방 (Prompt Preset) 호출 대기 중
                  </p>
                  <p className="text-xs text-slate-300 mt-1">
                    현재 <strong>[{selectedLevel}]</strong> 수준과 <strong>[{currentRound?.name}]</strong> 프롬프트가 결합되어 대기 중입니다.
                  </p>
                </div>
                <div className="w-12 h-6 bg-slate-600 rounded-full relative">
                  <div className="absolute right-1 top-1 w-4 h-4 bg-amber-400 rounded-full shadow-[0_0_10px_rgba(251,191,36,0.8)]"></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 3 */}
        {currentStep === 3 && (
          <div className="h-full flex flex-col p-8">
            {isLoading ? (
              <div className="flex-1 flex flex-col items-center justify-center">
                <div className="relative mb-6">
                  <div className="w-20 h-20 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
                  <Sparkles className="w-8 h-8 text-amber-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                </div>
                <h2 className="text-2xl font-bold text-slate-800">✨ Gemini AI가 문제를 구성하고 있습니다</h2>
                <p className="text-slate-500 mt-2">[{selectedLevel}] 수준의 [{currentRound?.name}] 관리자 프롬프트를 적용 중입니다...</p>
              </div>
            ) : (
              <div className="flex-1 bg-white rounded-3xl shadow-xl p-10 overflow-y-auto border border-slate-100 relative custom-scrollbar">
                <div className="absolute top-6 left-8">
                  {materialName && <span className="text-sm font-bold text-slate-800">{materialName}</span>}
                </div>
                <div className="absolute top-6 right-8 bg-indigo-50 px-4 py-2 rounded-lg font-bold text-indigo-700 text-xs flex gap-2">
                  <span>{selectedLevel}</span> | <span>{currentRound?.name}</span>
                </div>
                <div className="text-center mb-10 border-b pb-8 pt-4">
                  <h1 className="text-4xl font-serif font-bold italic mb-2">Qnova Generated Result</h1>
                </div>
                <div className="max-w-3xl mx-auto space-y-10">
                  {aiResult?.questions?.map((q, qIdx) => (
                    <div className="space-y-4" key={qIdx}>
                      <p className="font-bold text-lg flex gap-3">
                        <span className="text-indigo-600 font-black">{qIdx + 1}.</span> {q.question}
                      </p>
                      {q.options && q.options.length > 0 && (
                        <div className="grid gap-2 pl-8">
                          {q.options.map((opt, oIdx) => (
                            <div key={oIdx} className="flex items-center gap-3 p-2 hover:bg-slate-50 rounded-lg">
                              <span className="w-6 h-6 flex items-center justify-center border border-slate-300 rounded-full text-xs font-bold">{oIdx + 1}</span>
                              <span className="text-slate-600">{opt}</span>
                            </div>
                          ))}
                        </div>
                      )}
                      <div className="mt-6 p-4 bg-slate-50 rounded-2xl border-l-4 border-indigo-400">
                        <p className="text-xs font-bold text-indigo-600 mb-2">✨ AI 해설 (Korean)</p>
                        <p className="text-sm text-slate-700 leading-relaxed">{q.explanation}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* 푸터 */}
      <footer className="h-20 bg-white border-t border-slate-200 flex items-center justify-between px-10 shrink-0 z-10">
        <div className="flex items-center gap-4">
          <button onClick={resetToStart} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-8 py-3 rounded-xl shadow-lg shadow-indigo-200 transition-all active:scale-95">
            처음부터 새로 만들기
          </button>
          <button onClick={() => setCurrentStep(prev => prev - 1)} disabled={currentStep === 1 || isLoading} className="flex items-center gap-2 font-bold text-slate-500 hover:text-slate-800 disabled:opacity-0 transition-all px-4 py-3">
            <ChevronLeft className="w-5 h-5" /> 이전 단계
          </button>
        </div>

        {currentStep === 1 && (
          <button onClick={() => { if (analyzedSections.length === 0) { alert('먼저 지문을 분석해 주세요.'); return; } setCurrentStep(2); }} className="bg-slate-800 hover:bg-slate-900 text-white px-8 py-3 rounded-xl font-bold shadow-md flex items-center gap-2 transition-all active:scale-95">
            다음 단계 <ChevronRight className="w-5 h-5" />
          </button>
        )}
        {currentStep === 2 && (
          <button onClick={handleGenerateQuestions} className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-indigo-200 flex items-center gap-2 transition-all active:scale-95">
            <Wand2 className="w-5 h-5" /> AI 문제 출제 시작
          </button>
        )}
        {currentStep === 3 && !isLoading && (
          <button className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-emerald-200 flex items-center gap-2 transition-all active:scale-95">
            <Download className="w-5 h-5" /> 파일 다운로드
          </button>
        )}
      </footer>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
      `}</style>
    </div>
  );
}