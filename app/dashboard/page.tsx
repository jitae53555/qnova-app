"use client";

import React, { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  BookOpen, Upload, CheckCircle2, ChevronRight, ChevronLeft,
  Download, User, Settings, Loader2, Sparkles, PencilLine,
  Search, Target, Edit3, PenTool, Star, Wand2, ArrowRightCircle,
  Database, FileSearch, Info, FileUp, Camera, CheckSquare,
  CreditCard, FileText, X
} from 'lucide-react';

// -----------------------------------------------
// 상수
// -----------------------------------------------
const STEPS = ['자료 준비 및 분석', '본문 유지/변형 선택', '출제 수준 및 라운드 설정', '최종 출력 및 저장'];

interface Round {
  id: string;
  title: string;
  titleColor: string;
  name: string;
  desc: string;
  icon: React.ElementType;
  color: string;
  bg: string;
}

const ROUNDS: Round[] = [
  { id: 'Q', title: '1 - Q Round', titleColor: 'text-black', name: '수업예비', desc: '강의 진행하기 전 예습 단계로, 지문 전체 주제와 전체 글 구조, 숙제용 내용이해 질문/답과 단어 리스트/테스트 자료가 제공됩니다.', icon: BookOpen, color: 'text-blue-500', bg: 'bg-blue-50' },
  { id: 'N', title: '2 - N Round', titleColor: 'text-orange-600', name: '지문설명', desc: '본격적인 강의를 위한 자료로써, 한줄해석/좌본문 우해석, 단락별 참고 어휘, 토익 유형을 활용한 문법의 한수, 어휘의 한수가 제공됩니다.', icon: Search, color: 'text-emerald-500', bg: 'bg-emerald-50' },
  { id: 'O', title: '3 - O Round', titleColor: 'text-yellow-600', name: '실전연습 I', desc: '실전연습 I 단계로, 주제, 제목, 주장, 요지, 문단요약 등의 대의파악 변형문제가 제공됩니다.', icon: Target, color: 'text-indigo-500', bg: 'bg-indigo-50' },
  { id: 'V', title: '4 - V Round', titleColor: 'text-green-800', name: '실전연습 II', desc: '실전연습 II 단계로, 어법, 어휘, 함축적의미, 빈칸, 글순서, 문장 삽입의 변형문제가 제공됩니다.', icon: Edit3, color: 'text-violet-500', bg: 'bg-violet-50' },
  { id: 'A', title: '5 - A Round', titleColor: 'text-blue-800', name: '실전연습 III', desc: '실전연습 III 서술형 연습 단계로, 선별된 문장의 배열 연습, 선별된 문장의 영작, 주제 관련 서술형, 세부내용에 관한 서술형 문제가 제공됩니다.', icon: PenTool, color: 'text-rose-500', bg: 'bg-rose-50' },
  { id: 'S', title: '6 - S Round', titleColor: 'text-red-600', name: 'CORE PICK', desc: 'Special 대비 단계로, 선생님이 예상하는 Core Extraction 부분의 문제가 제공됩니다. S Round는 형광펜으로 마킹한 이미지 파일(Marked Text)을 업로드 할 때에만 선택 가능합니다.', icon: Star, color: 'text-amber-500', bg: 'bg-amber-50' },
];

const LEVELS = ['예비고', '고1', '고2', '고3', '수능만점'];

const THEMES = {
  english: {
    primary: {
      textMain: 'text-indigo-600', textDark: 'text-indigo-900', textLight: 'text-indigo-400',
      bgMain: 'bg-indigo-600', bgHover: 'hover:bg-indigo-700', bgLight: 'bg-indigo-50',
      bgLightHover: 'hover:bg-indigo-100', bgLightTrans: 'bg-indigo-50/40',
      borderMain: 'border-indigo-600', borderLight: 'border-indigo-300', borderHover: 'hover:border-indigo-400',
      ring: 'focus:ring-indigo-500', ringLight: 'focus:ring-indigo-500/10',
      shadowMain: 'shadow-indigo-200', pointText: 'text-amber-500', pointBg: 'bg-amber-400',
      spinnerBorder: 'border-t-indigo-600',
      groupHoverBgMain: 'group-hover:bg-indigo-600', groupHoverTextDark: 'group-hover:text-indigo-900',
      groupHoverTextLight: 'group-hover:text-indigo-400',
      hoverTextDark: 'hover:text-indigo-900', hoverTextMain: 'hover:text-indigo-600',
    },
    secondary: {
      textMain: 'text-sky-500', textDark: 'text-sky-800', textLight: 'text-sky-400',
      bgMain: 'bg-sky-500', bgHover: 'hover:bg-sky-600', bgLight: 'bg-sky-50',
      bgLightHover: 'hover:bg-sky-100', bgLightTrans: 'bg-sky-50/40',
      borderMain: 'border-sky-500', borderLight: 'border-sky-200', borderHover: 'hover:border-sky-400',
      ring: 'focus:ring-sky-500', ringLight: 'focus:ring-sky-500/10',
      shadowMain: 'shadow-sky-200', pointText: 'text-amber-500', pointBg: 'bg-amber-400',
      spinnerBorder: 'border-t-sky-500',
      groupHoverBgMain: 'group-hover:bg-sky-500', groupHoverTextDark: 'group-hover:text-sky-800',
      groupHoverTextLight: 'group-hover:text-sky-400',
      hoverTextDark: 'hover:text-sky-800', hoverTextMain: 'hover:text-sky-500',
    }
  },
  korean: {
    primary: {
      textMain: 'text-[#4E342E]', textDark: 'text-[#2D1B17]', textLight: 'text-[#8D6E63]',
      bgMain: 'bg-[#4E342E]', bgHover: 'hover:bg-[#3E2723]', bgLight: 'bg-[#F5F0E6]',
      bgLightHover: 'hover:bg-[#EAE3D5]', bgLightTrans: 'bg-[#F5F0E6]/50',
      borderMain: 'border-[#4E342E]', borderLight: 'border-[#D7CCC8]', borderHover: 'hover:border-[#A1887F]',
      ring: 'focus:ring-[#4E342E]', ringLight: 'focus:ring-[#4E342E]/10',
      shadowMain: 'shadow-stone-300', pointText: 'text-[#C62828]', pointBg: 'bg-[#C62828]',
      spinnerBorder: 'border-t-[#4E342E]',
      groupHoverBgMain: 'group-hover:bg-[#4E342E]', groupHoverTextDark: 'group-hover:text-[#2D1B17]',
      groupHoverTextLight: 'group-hover:text-[#8D6E63]',
      hoverTextDark: 'hover:text-[#2D1B17]', hoverTextMain: 'hover:text-[#4E342E]',
    },
    secondary: {
      textMain: 'text-[#A68A6D]', textDark: 'text-[#5C4D3C]', textLight: 'text-[#D4C3B3]',
      bgMain: 'bg-[#C2A88D]', bgHover: 'hover:bg-[#A68A6D]', bgLight: 'bg-[#FDFBF7]',
      bgLightHover: 'hover:bg-[#F5F0E6]', bgLightTrans: 'bg-[#FDFBF7]/50',
      borderMain: 'border-[#C2A88D]', borderLight: 'border-[#EAE0D5]', borderHover: 'hover:border-[#A68A6D]',
      ring: 'focus:ring-[#C2A88D]', ringLight: 'focus:ring-[#C2A88D]/10',
      shadowMain: 'shadow-[#EAE0D5]', pointText: 'text-[#C62828]', pointBg: 'bg-[#C62828]',
      spinnerBorder: 'border-t-[#C2A88D]',
      groupHoverBgMain: 'group-hover:bg-[#C2A88D]', groupHoverTextDark: 'group-hover:text-[#5C4D3C]',
      groupHoverTextLight: 'group-hover:text-[#D4C3B3]',
      hoverTextDark: 'hover:text-[#5C4D3C]', hoverTextMain: 'hover:text-[#A68A6D]',
    }
  }
};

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

interface ThemeConfig {
  textMain: string; textDark: string; textLight: string;
  bgMain: string; bgHover: string; bgLight: string;
  bgLightHover: string; bgLightTrans: string;
  borderMain: string; borderLight: string; borderHover: string;
  ring: string; ringLight: string;
  shadowMain: string; pointText: string; pointBg: string;
  spinnerBorder: string;
  groupHoverBgMain: string; groupHoverTextDark: string; groupHoverTextLight: string;
  hoverTextDark: string; hoverTextMain: string;
}

// -----------------------------------------------
// 로고 컴포넌트
// -----------------------------------------------
const QnovaLogo = ({ className = "h-10", textColor = "#333333", onClick }: { className?: string; textColor?: string; onClick?: () => void }) => (
  <div className={`flex items-center cursor-pointer hover:opacity-80 transition-opacity ${className}`} onClick={onClick}>
    <svg viewBox="0 0 280 80" className="h-full" xmlns="http://www.w3.org/2000/svg">
      <g>
        <circle cx="72" cy="40" r="25" stroke="#FFCC00" strokeWidth="11" fill="none" />
        <circle cx="36" cy="40" r="25" stroke="#303F9F" strokeWidth="11" fill="none" />
        <path d="M 36 15 A 25 25 0 0 1 61 40" stroke="#303F9F" strokeWidth="11" fill="none" strokeLinecap="round" />
      </g>
      <text x="115" y="55" fill={textColor} style={{ font: 'bold 52px sans-serif', letterSpacing: '-2px' }}>Qnova</text>
    </svg>
  </div>
);

const QnovaSymbol = ({ className = "h-5" }: { className?: string }) => (
  <svg viewBox="0 0 110 80" className={className} xmlns="http://www.w3.org/2000/svg">
    <g>
      <circle cx="72" cy="40" r="25" stroke="#FFCC00" strokeWidth="11" fill="none" />
      <circle cx="36" cy="40" r="25" stroke="#303F9F" strokeWidth="11" fill="none" />
      <path d="M 36 15 A 25 25 0 0 1 61 40" stroke="#303F9F" strokeWidth="11" fill="none" strokeLinecap="round" />
    </g>
  </svg>
);

const ParaphraseIcon = ({ className = "w-8 h-8" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h5.5" />
    <path d="M20 11.5V8l-6-6" />
    <path d="M14 2v6h6" />
    <line x1="8" y1="13" x2="10.5" y2="13" />
    <line x1="8" y1="17" x2="10.5" y2="17" />
    <circle cx="17.5" cy="17.5" r="5" />
    <path d="M16 15.5v4" />
    <path d="M16 15.5h1.5a1.2 1.2 0 0 1 0 2.4H16" />
  </svg>
);

// -----------------------------------------------
// 메인 Dashboard 페이지
// -----------------------------------------------
export default function DashboardPage() {
  const router = useRouter();

  const [currentStep, setCurrentStep] = useState(1);
  const [subject, setSubject] = useState<'english' | 'korean'>('english');
  const [isLoading, setIsLoading] = useState(false);
  const [textModification, setTextModification] = useState<'original' | 'paraphrased'>('original');

  const tPrimary: ThemeConfig = THEMES[subject].primary;
  const tSecondary: ThemeConfig = THEMES[subject].secondary;
  const t: ThemeConfig = textModification === 'paraphrased' ? tSecondary : tPrimary;

  const [materialName, setMaterialName] = useState('');
  const [userInputText, setUserInputText] = useState('');
  const [analyzedSections, setAnalyzedSections] = useState<Section[]>([]);
  const [documentType, setDocumentType] = useState<string | null>(null);
  const [documentTitle, setDocumentTitle] = useState<string | null>(null);

  const [selectedLevel, setSelectedLevel] = useState('고2');
  const [selectedRound, setSelectedRound] = useState('Q');
  const [customSRoundPrompt, setCustomSRoundPrompt] = useState('');
  const [isImageUploaded, setIsImageUploaded] = useState(false);

  const [showPaymentPopup, setShowPaymentPopup] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showPageSelectPopup, setShowPageSelectPopup] = useState(false);
  const [showCameraPopup, setShowCameraPopup] = useState(false);

  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [targetPage, setTargetPage] = useState('');

  const [aiResult, setAiResult] = useState<{ questions: { question: string; options: string[]; answer: number; explanation: string }[] } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const userInfo = {
    affiliation: '한국고등학교', name: '김철수 선생님', id: 'qnova_pro_1',
    email: 'teacher_kim@gmail.com', apiKey: 'AIzaSyB************************',
    contact: '010-1234-5678', plan: 'PRO PLAN', planStart: '25년03월01일', planEnd: '26년03월01일'
  };

  const resetToStart = () => {
    setCurrentStep(1); setAiResult(null); setAnalyzedSections([]);
    setUserInputText(''); setMaterialName(''); setDocumentType(null);
    setDocumentTitle(null); setTextModification('original');
    setIsImageUploaded(false); setPendingFile(null); setTargetPage('');
  };

  const getRoundTitle = (title: string) => {
    if (textModification === 'paraphrased') return title.replace(/([A-Z]) Round/, '$1p Round');
    return title;
  };

  const getRoundHeaderDetails = (roundId: string) => {
    const map: Record<string, { tag: string; desc: string }> = {
      'Q': { tag: "[ 예습 단계 ]", desc: "지문 전체 주제  |  전체 글 구조  |  내용 이해를 위한 질문과 답 (우리말)  |  단어 리스트 & 테스트" },
      'N': { tag: "[ 지문 설명 ]", desc: "한줄해석 / 좌본문 우해석  |  단락별 참고 어휘  |  문법의 한수  |  어휘의 한수" },
      'O': { tag: "[ 실전연습 I ]", desc: "주제  |  제목  |  주장  |  요지  |  문단요약" },
      'V': { tag: "[ 실전연습 II ]", desc: "어법  |  어휘  |  함축적의미  |  빈칸  |  글순서  |  문장 삽입" },
      'A': { tag: "[ 실전연습 III ]", desc: "문장 배열  |  문장 영작  |  주제 관련 서술형  |  세부내용 서술형" },
      'S': { tag: "[ CORE PICK ]", desc: "선생님 예상 Core Extraction  |  특별 지시사항 반영" },
    };
    return map[roundId] || { tag: '', desc: '' };
  };

  const handleAnalyze = () => {
    if (!documentType) return;
    if (userInputText.trim() === '') { alert('지문을 입력란에 직접 붙여넣거나 파일을 업로드해 주세요!'); return; }
    setIsLoading(true);

    setTimeout(() => {
      let sourceText = userInputText;
      if (subject === 'english') sourceText = sourceText.replace(/[ㄱ-ㅎ|ㅏ-ㅣ|가-힣]/g, '');

      let blocks: Section[] = [];
      let rawLines: string[] = sourceText.split('\n').map((l: string) => l.trim()).filter((l: string) => l !== '');

      if (documentType === 'long') {
        if (rawLines.length > 0) {
          if (rawLines[0].length < 80 && !rawLines[0].endsWith('.')) {
            setDocumentTitle(rawLines[0]); rawLines.shift();
          } else { setDocumentTitle(null); }
        }

        const furtherKeywords = ["Further Reading", "Further Study", "Deep Learning", "Complementary Reading", "Additional Reading"];
        const mainLines: string[] = [], furtherLines: string[] = [];
        let isFurtherSection = false;

        for (const line of rawLines) {
          if (!isFurtherSection && furtherKeywords.some(k => line.toLowerCase().includes(k.toLowerCase()))) isFurtherSection = true;
          if (isFurtherSection) furtherLines.push(line); else mainLines.push(line);
        }

        let currentContent: string[] = [], currentSubtitle: string | null = null;
        let tempSections: { subtitle: string | null; content: string[] }[] = [];
        let hasSubtitles = false;

        for (const line of mainLines) {
          if (line.length < 60 && !line.endsWith('.') && !line.includes('  ')) {
            if (currentContent.length > 0) { tempSections.push({ subtitle: currentSubtitle, content: currentContent }); currentContent = []; }
            currentSubtitle = line; hasSubtitles = true;
          } else { currentContent.push(line); }
        }
        if (currentContent.length > 0 || currentSubtitle) tempSections.push({ subtitle: currentSubtitle, content: currentContent });

        if (!hasSubtitles && tempSections.length > 0) {
          const allText = tempSections[0].content.join(' \n\n ');
          const paragraphs = allText.split(' \n\n ');
          const numChunks = Math.min(paragraphs.length, 4);
          if (numChunks > 1) {
            tempSections = [];
            const chunkSize = Math.ceil(paragraphs.length / numChunks);
            for (let i = 0; i < paragraphs.length; i += chunkSize)
              tempSections.push({ subtitle: null, content: paragraphs.slice(i, i + chunkSize) });
          }
        }

        let sectionId = 1;
        tempSections.forEach(sec => {
          if (sec.content.length > 0 || sec.subtitle)
            blocks.push({ id: sectionId++, subtitle: sec.subtitle, text: sec.content.join('\n\n'), checked: true });
        });
        if (furtherLines.length > 0)
          blocks.push({ id: sectionId, subtitle: "Additional / Further Reading", text: furtherLines.join('\n\n'), checked: true, isFurther: true });

      } else {
        setDocumentTitle(null);
        const normalizedText = sourceText.replace(/\n(?=\s*(?:Q(?:uestion)?\.?\s*)?(?:문항\s*)?[\(\[]?\d+[\.\)\]번]*\s+)/gi, '\n\n');
        const rawBlocks = normalizedText.split(/\n\n+/).filter((txt: string) => txt.trim() !== '');
        const validBlocks: string[] = [];
        rawBlocks.forEach((text: string) => {
          const cleanedText = text.replace(/^\s*(?:Q(?:uestion)?\.?\s*)?(?:문항\s*)?[\(\[]?\d+[\.\)\]번]*\s*/i, '').trim();
          if (cleanedText.length > 3) validBlocks.push(cleanedText);
        });
        blocks = validBlocks.map((text: string, idx: number) => ({ id: idx + 1, text, checked: true }));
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
          extractedText = extractedText.split('\n').filter((line: string) => !/[ㄱ-ㅎ|ㅏ-ㅣ|가-힣]/.test(line)).join('\n\n').replace(/\n{3,}/g, '\n\n').trim();
        }
        setUserInputText(prev => prev + (prev ? '\n\n' : '') + extractedText);
      };
      reader.readAsText(file);
    } else {
      setIsImageUploaded(false);
      if (selectedRound === 'S') setSelectedRound('Q');
      setIsLoading(true);
      setTimeout(() => { setIsLoading(false); setPendingFile(file); setShowPageSelectPopup(true); }, 1000);
    }
    e.target.value = '';
  };

  const handlePageExtract = () => {
    if (!targetPage) { alert('페이지 번호를 입력해 주세요.'); return; }
    const extractedText = `[${pendingFile?.name} - ${targetPage}페이지 추출 내용]\n\n실제 서비스에서는 백엔드 AI OCR 엔진을 통해 지정된 페이지의 텍스트만 정확하게 추출하여 이곳에 표시합니다.\n\n이 텍스트는 프로토타입 UI 시뮬레이션 결과입니다.`;
    setUserInputText(prev => prev + (prev ? '\n\n' : '') + extractedText);
    setShowPageSelectPopup(false); setPendingFile(null); setTargetPage('');
  };

  const triggerFileInput = (acceptType: string) => {
    if (fileInputRef.current) { fileInputRef.current.accept = acceptType; fileInputRef.current.click(); }
  };

  const handleGenerateQuestions = async () => {
    setCurrentStep(4);
    setIsLoading(true);

    const selectedTexts = analyzedSections.filter(s => s.checked).map(s => s.text).join('\n');

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: selectedTexts,
          levelKey: selectedLevel,
          roundKey: selectedRound,
          customPrompt: customSRoundPrompt,
          subject
        })
      });
      const data = await response.json();
      setAiResult(data);
    } catch (error) {
      console.error('AI Generation Error', error);
      const fallbackRound = ROUNDS.find(r => r.id === selectedRound);
      setAiResult({
        questions: [{
          question: `[${selectedLevel} - ${fallbackRound?.name}] 다음 글의 요지로 가장 적절한 것은?`,
          options: ['조직의 비즈니스 목표 설정이 중요하다.', '소셜 미디어 도구를 적극 활용해야 한다.', '새로운 트렌드에 민감해야 한다.', '목표보다 실행력이 우선이다.'],
          answer: 0,
          explanation: `시뮬레이션 결과입니다.`
        }]
      });
    } finally {
      setIsLoading(false);
    }
  };

  const currentRound = ROUNDS.find(r => r.id === selectedRound);
  const isPara = textModification === 'paraphrased';

  return (
    <div className="flex flex-col h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden relative transition-colors duration-500">

      {/* 헤더 */}
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 shadow-sm z-20">
        <div className="flex items-center gap-8">
          <QnovaLogo className="h-8" onClick={() => router.push('/')} />
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button onClick={() => setSubject('english')} className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${subject === 'english' ? `bg-white ${THEMES.english.primary.textMain} shadow-sm` : 'text-slate-500 hover:text-slate-700'}`}>
              <Wand2 className="w-4 h-4" /> 영어 마법사
            </button>
            <button onClick={() => setSubject('korean')} className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${subject === 'korean' ? `bg-white ${THEMES.korean.primary.textMain} shadow-sm` : 'text-slate-500 hover:text-slate-700'}`}>
              <Wand2 className="w-4 h-4" /> 국어 마법사
            </button>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${t.bgLight} ${t.textMain}`}><User className="w-4 h-4" /></div>
            <div className="text-right">
              <p className="text-sm font-bold leading-tight">{userInfo.name}</p>
              <p className={`text-[10px] font-black ${t.textMain}`}>PRO PLAN</p>
            </div>
          </div>
          <div className="w-px h-8 bg-slate-200 mx-2"></div>
          <button onClick={() => setShowSettings(true)} className={`text-slate-400 ${t.hoverTextMain} transition-colors`}><Settings className="w-5 h-5" /></button>
        </div>
      </header>

      {/* 단계 표시 바 */}
      <div className="h-12 bg-white border-b border-slate-200 flex items-center px-8 shrink-0">
        <div className="flex items-center gap-4 text-sm">
          {STEPS.map((s, i) => (
            <React.Fragment key={s}>
              <div className={`flex items-center gap-2 ${currentStep >= i + 1 ? t.textMain : 'text-slate-400'}`}>
                <span className={`w-5 h-5 flex items-center justify-center rounded-full text-[10px] font-bold ${currentStep >= i + 1 ? `${t.bgMain} text-white` : 'bg-slate-100 text-slate-400'}`}>{i + 1}</span>
                <span className="font-bold">{s}</span>
              </div>
              {i < 3 && <ChevronRight className="w-4 h-4 text-slate-300" />}
            </React.Fragment>
          ))}
        </div>
      </div>

      <input type="file" ref={fileInputRef} style={{ display: 'none' }} onChange={handleFileUpload} />

      {/* 메인 콘텐츠 */}
      <main className="flex-1 overflow-hidden relative">

        {/* Step 1 */}
        {currentStep === 1 && (
          <div className="flex w-full h-full p-6 gap-4">
            <div className="flex flex-col gap-4 shrink-0" style={{ width: 'calc(40% + 90px + 1rem)' }}>
              <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm shrink-0">
                <label className={`flex items-center gap-2 font-extrabold ${t.textDark} text-sm mb-2`}>
                  <QnovaSymbol className="h-4" /> 만들 자료의 이름 붙이기
                </label>
                <input type="text" maxLength={30} value={materialName} onChange={e => setMaterialName(e.target.value)} placeholder="예) OO년 OO고1 중간고사 외부지문" className={`w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 ${t.ring} text-sm transition-all`} />
              </div>

              <div className="flex gap-4 flex-1 min-h-0">
                <div className="flex-1 flex flex-col gap-4 min-h-0">
                  <div className="flex gap-3 shrink-0 h-24 relative">
                    {isLoading && (
                      <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex items-center justify-center rounded-2xl border border-slate-200">
                        <Loader2 className={`animate-spin w-6 h-6 ${t.textMain} mr-2`} />
                        <span className={`text-sm font-bold ${t.textDark}`}>대용량 문서 분석 중...</span>
                      </div>
                    )}
                    <div className={`w-[40%] border border-dashed ${t.borderLight} rounded-2xl flex items-center px-4 ${t.bgLightTrans} transition-colors`}>
                      <Upload className={`w-5 h-5 ${t.textLight} shrink-0 mr-3`} />
                      <div className="flex flex-col items-start flex-1">
                        <span className="text-sm font-bold text-slate-700">파일 업로드</span>
                        <span className="text-[10px] text-slate-400 mt-0.5">우측 메뉴 선택</span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1.5 w-[60%] shrink-0">
                      <button onClick={() => triggerFileInput('.hwp,.hwpx,.doc,.docx,.txt')} className={`group flex-1 bg-white border border-slate-200 ${t.bgLightHover} ${t.borderHover} text-slate-600 ${t.hoverTextDark} rounded-lg flex items-center justify-between px-3 transition-all shadow-sm`}>
                        <div className="flex items-center gap-2"><FileUp className="w-3.5 h-3.5" /><span className="text-[11px] font-bold">HWP / Word</span></div>
                        <span className={`text-[10px] font-medium text-slate-400 ${t.groupHoverTextLight} transition-colors`}>(최대 12페이지)</span>
                      </button>
                      <button onClick={() => triggerFileInput('.pdf')} className={`group flex-1 bg-white border border-slate-200 ${t.bgLightHover} ${t.borderHover} text-slate-600 ${t.hoverTextDark} rounded-lg flex items-center justify-between px-3 transition-all shadow-sm`}>
                        <div className="flex items-center gap-2"><FileUp className="w-3.5 h-3.5" /><span className="text-[11px] font-bold">PDF / Scan Image</span></div>
                        <span className={`text-[10px] font-medium text-slate-400 ${t.groupHoverTextLight} transition-colors`}>(최대 12페이지)</span>
                      </button>
                      <button onClick={() => setShowCameraPopup(true)} className={`group flex-1 bg-white border border-slate-200 ${t.bgLightHover} ${t.borderHover} text-slate-600 ${t.hoverTextDark} rounded-lg flex items-center justify-between px-3 transition-all shadow-sm`}>
                        <div className="flex items-center gap-2"><Camera className="w-3.5 h-3.5" /><span className="text-[11px] font-bold">카메라 촬영</span></div>
                        <span className={`text-[10px] font-medium text-slate-400 ${t.groupHoverTextLight} transition-colors`}>(최대 12장)</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 flex flex-col bg-white border border-slate-200 rounded-2xl p-4 shadow-sm min-h-0">
                    <label className={`flex items-center gap-2 text-xs font-bold ${t.textMain} mb-3`}>
                      <PencilLine className="w-4 h-4" /> 지문 직접입력
                    </label>
                    <textarea className={`flex-1 w-full p-4 bg-slate-50 rounded-xl outline-none focus:ring-2 ${t.ring} text-sm resize-none custom-scrollbar`} placeholder="텍스트를 여기에 붙여넣으세요..." value={userInputText} onChange={e => setUserInputText(e.target.value)} />
                  </div>
                </div>

                <div className="w-[90px] shrink-0 flex flex-col justify-center items-center gap-3">
                  <div className="relative group w-full">
                    <button onClick={() => setDocumentType('long')} className={`w-full py-2.5 px-2 rounded-xl flex items-center justify-between transition-all border-2 ${documentType === 'long' ? `${t.bgMain} text-white ${t.borderMain} shadow-md` : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'}`}>
                      <span className="text-[11px] font-bold text-left leading-tight">하나의<br />긴 글</span>
                      <Info size={14} className={documentType === 'long' ? 'text-white/70' : 'text-slate-400'} />
                    </button>
                    <div className="absolute left-full ml-3 top-0 w-56 p-3 bg-slate-800 text-white text-xs rounded-xl opacity-0 group-hover:opacity-100 pointer-events-none z-50 transition-opacity shadow-xl">저널이나 교과서 본문 같이 하나의 주제가 이어지는 긴 글을 말합니다.</div>
                  </div>

                  <button onClick={handleAnalyze} disabled={!documentType || isLoading} className={`flex flex-col items-center justify-center gap-2 w-full h-32 rounded-2xl transition-all group ${documentType && !isLoading ? `${t.bgMain} ${t.bgHover} text-white shadow-xl active:scale-95 cursor-pointer` : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}>
                    {isLoading ? <Loader2 className="animate-spin w-6 h-6" /> : <ArrowRightCircle className={`w-8 h-8 ${documentType ? `${t.pointText} group-hover:translate-x-1 transition-transform` : 'text-slate-400'}`} />}
                    <span className="text-[14px] font-bold text-center leading-snug whitespace-pre-line">{'올린\n지문\n분석'}</span>
                  </button>

                  <div className="relative group w-full">
                    <button onClick={() => setDocumentType('short')} className={`w-full py-2.5 px-2 rounded-xl flex items-center justify-between transition-all border-2 ${documentType === 'short' ? `${t.bgMain} text-white ${t.borderMain} shadow-md` : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'}`}>
                      <span className="text-[11px] font-bold text-left leading-tight">짧은 글<br />여러 개</span>
                      <Info size={14} className={documentType === 'short' ? 'text-white/70' : 'text-slate-400'} />
                    </button>
                    <div className="absolute left-full ml-3 bottom-0 w-56 p-3 bg-slate-800 text-white text-xs rounded-xl opacity-0 group-hover:opacity-100 pointer-events-none z-50 transition-opacity shadow-xl">수능 문제처럼 각 단락이 모두 다른 주제를 포함하고 있는 짧은 글을 말합니다.</div>
                  </div>
                </div>
              </div>
            </div>

            <div className={`flex-1 flex flex-col bg-white border-2 rounded-2xl shadow-sm overflow-hidden transition-colors duration-500 ${analyzedSections.length > 0 ? t.borderMain : 'border-slate-200'}`}>
              <div className={`p-4 border-b flex justify-between items-center shrink-0 ${analyzedSections.length > 0 ? `${t.bgLight} ${t.borderLight}` : 'bg-slate-50 border-slate-100'}`}>
                <h3 className={`font-bold text-sm flex items-center gap-2 ${analyzedSections.length > 0 ? t.textDark : 'text-slate-800'}`}>
                  <Database className={`w-4 h-4 ${analyzedSections.length > 0 ? t.textMain : 'text-slate-400'}`} /> AI 단락 분석 결과
                </h3>
                {analyzedSections.length > 0 && (
                  <div className="flex items-center gap-4">
                    <button onClick={toggleAllSections} className={`flex items-center gap-1 text-xs font-bold ${t.textMain} ${t.hoverTextDark} transition-colors`}>
                      <CheckSquare className="w-3 h-3" />{analyzedSections.every(s => s.checked) ? '전체 해제' : '전체 선택'}
                    </button>
                    <span className={`text-xs font-bold px-2 py-1 rounded ${t.bgLightHover} ${t.textDark}`}>{analyzedSections.filter(s => s.checked).length}개 선택됨</span>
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
                      <div className={`mb-4 p-4 ${t.bgLight} border-l-4 ${t.borderMain} rounded-r-xl shadow-sm`}>
                        <p className={`text-[11px] ${t.textMain} font-bold uppercase tracking-wider mb-1`}>Document Title</p>
                        <p className={`text-sm font-bold ${t.textDark}`}>{documentTitle}</p>
                      </div>
                    )}
                    {analyzedSections.map(sec => (
                      <div key={sec.id} onClick={() => toggleSection(sec.id)} className={`p-4 rounded-xl border-2 ${t.borderMain} cursor-pointer transition-all flex flex-col ${sec.checked ? 'bg-white shadow-md' : 'bg-slate-100 opacity-60'}`}>
                        <div className="flex items-center gap-3 mb-2 shrink-0">
                          <div className={`w-5 h-5 rounded flex items-center justify-center border ${sec.checked ? `${t.bgMain} ${t.borderMain} text-white` : t.borderMain}`}>
                            {sec.checked && <CheckCircle2 className="w-3 h-3" />}
                          </div>
                          <span className={`text-sm font-bold ${t.textDark}`}>{documentType === 'short' ? 'Question' : 'Section'} {sec.id}</span>
                        </div>
                        {sec.subtitle && (
                          <div className="mb-2 pb-2 border-b border-slate-100">
                            <span className={`text-xs font-bold ${t.textDark} ${t.bgLight} px-2 py-0.5 rounded`}>{sec.subtitle}</span>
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
          <div className="h-full w-full overflow-y-auto custom-scrollbar">
            <div className="flex flex-col min-h-full p-8 max-w-5xl mx-auto animate-in slide-in-from-right-8 duration-500 justify-center">
              <div className="text-center mb-10 shrink-0">
                <h2 className="text-3xl font-extrabold text-slate-800">본문 처리 방식 선택</h2>
                <p className="text-slate-500 mt-4 text-base">업로드한 지문을 <strong className="font-bold text-slate-700">원본 그대로</strong> 사용할지, 아니면 AI를 통해 <strong className="font-bold text-slate-700">변형(Paraphrasing)</strong> 할지 선택해 주세요.</p>
              </div>
              <div className="flex flex-wrap justify-center gap-8 pb-8">
                <button onClick={() => setTextModification('original')} className={`flex flex-col items-center justify-center p-8 w-72 h-72 rounded-[2rem] border-4 transition-all duration-300 group ${textModification === 'original' ? `${tPrimary.borderMain} ${tPrimary.bgLight} ${tPrimary.shadowMain} scale-105` : `border-slate-200 bg-white ${tPrimary.borderHover} ${tPrimary.bgLightHover}`}`}>
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 transition-colors ${textModification === 'original' ? `${tPrimary.bgMain} text-white shadow-lg ${tPrimary.shadowMain}` : `bg-slate-100 text-slate-400 ${tPrimary.groupHoverBgMain} group-hover:text-white`}`}>
                    <FileText className="w-8 h-8" />
                  </div>
                  <h3 className={`text-xl font-bold mb-3 text-center transition-colors ${textModification === 'original' ? tPrimary.textDark : `text-slate-700 ${tPrimary.groupHoverTextDark}`}`}>분석한 본문<br />그대로 사용</h3>
                  <p className="text-sm text-center text-slate-500 leading-relaxed font-medium">원본 지문의 훼손 없이<br />원문 그대로 문제를 생성합니다.</p>
                </button>

                <button onClick={() => setTextModification('paraphrased')} className={`flex flex-col items-center justify-center p-8 w-72 h-72 rounded-[2rem] border-4 transition-all duration-300 group ${textModification === 'paraphrased' ? `${tSecondary.borderMain} ${tSecondary.bgLight} ${tSecondary.shadowMain} scale-105` : `border-slate-200 bg-white ${tSecondary.borderHover} ${tSecondary.bgLightHover}`}`}>
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 transition-colors ${textModification === 'paraphrased' ? `${tSecondary.bgMain} text-white shadow-lg ${tSecondary.shadowMain}` : `bg-slate-100 text-slate-400 ${tSecondary.groupHoverBgMain} group-hover:text-white`}`}>
                    <ParaphraseIcon className="w-8 h-8" />
                  </div>
                  <h3 className={`text-xl font-bold mb-3 text-center transition-colors ${textModification === 'paraphrased' ? tSecondary.textDark : `text-slate-700 ${tSecondary.groupHoverTextDark}`}`}>분석한 본문 변형<br />(Paraphrasing)</h3>
                  <p className="text-sm text-center text-slate-500 leading-relaxed font-medium">AI가 어휘와 구문을 재구성하여<br />새로운 변형 지문을 생성합니다.</p>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 3 */}
        {currentStep === 3 && (
          <div className="flex flex-col h-full p-8 max-w-6xl mx-auto animate-in slide-in-from-right-8 duration-500">
            <div className="mb-8 shrink-0 flex items-end gap-4 border-b border-slate-200 pb-4">
              <h2 className="text-2xl font-extrabold text-slate-800 leading-none whitespace-nowrap">맞춤 자료 설정</h2>
              <p className="text-slate-500 text-sm mb-1">학습 수준과 학습 목적(Round)을 선택하면, AI를 통해 업로드 된 지문에 대해 최적화 문제를 생성합니다.</p>
            </div>
            <div className="flex-1 overflow-y-auto flex gap-10 custom-scrollbar pr-4 pb-10">
              <div className="w-1/3 flex flex-col gap-4">
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-2">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${t.bgLightHover} ${t.textDark}`}>1</span>학습 수준 설정
                </h3>
                <div className="flex flex-col gap-3">
                  {LEVELS.map(level => (
                    <button key={level} onClick={() => setSelectedLevel(level)} className={`w-full py-4 px-6 rounded-2xl font-bold border-2 transition-all text-left flex justify-between items-center active:scale-95 ${selectedLevel === level ? `${t.borderMain} ${t.bgMain} text-white shadow-lg ${t.shadowMain}` : `border-slate-200 bg-white text-slate-600 ${t.borderHover} ${t.bgLightHover}`}`}>
                      {level}{selectedLevel === level && <CheckCircle2 className="w-5 h-5" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="w-2/3 flex flex-col gap-4">
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-2">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${t.bgLightHover} ${t.textDark}`}>2</span>
                  <span>QNOVA(S) 라운드 설정<span className={`ml-2 text-sm font-extrabold ${t.textMain}`}>- {isPara ? '변형된 본문' : '업로드 원문'}</span></span>
                </h3>
                <div className="flex flex-col gap-4">
                  {ROUNDS.map(round => {
                    const Icon = round.icon;
                    const isSRound = round.id === 'S';
                    const isDisabled = isSRound && !isImageUploaded;
                    const isSelected = selectedRound === round.id && !isDisabled;
                    const displayTitle = getRoundTitle(round.title);
                    return (
                      <div key={round.id} onClick={() => { if (!isDisabled) setSelectedRound(round.id); }} className={`relative p-5 rounded-2xl border-2 transition-all flex items-start gap-4 group ${isDisabled ? 'border-slate-200 bg-slate-50 opacity-60 cursor-not-allowed' : isSelected ? `${t.borderMain} ${t.bgLight} shadow-md` : `border-slate-200 bg-white ${t.borderHover} cursor-pointer`}`}>
                        <div className={`p-3 rounded-xl shrink-0 transition-colors ${isDisabled ? 'bg-slate-200 text-slate-400' : isSelected ? `${t.bgMain} text-white` : round.bg + ' ' + round.color + ` ${t.groupHoverBgMain} group-hover:text-white`}`}>
                          <Icon className="w-6 h-6" />
                        </div>
                        <div className="flex-1 pr-8">
                          <div className="flex items-center gap-2 mb-1.5">
                            <h4 className={`font-black text-lg ${isDisabled ? 'text-slate-400' : round.titleColor}`}>{displayTitle}</h4>
                            <span className={`text-sm font-bold ${isDisabled ? 'text-slate-300' : 'text-slate-400'}`}>| {round.name}</span>
                            {isDisabled && <span className="text-[10px] font-bold text-rose-500 bg-rose-50 px-2 py-0.5 rounded border border-rose-200 ml-2">이미지 업로드 전용</span>}
                          </div>
                          <p className={`text-sm leading-relaxed ${isDisabled ? 'text-slate-400' : isSelected ? `${t.textDark} opacity-80 font-medium` : 'text-slate-500'}`}>{round.desc}</p>
                          {isSelected && round.id === 'S' && (
                            <div className="mt-4 p-4 bg-white border border-slate-200 rounded-xl animate-in fade-in duration-300 shadow-sm" onClick={e => e.stopPropagation()}>
                              <label className={`block text-xs font-bold ${t.textDark} mb-2 flex items-center gap-1`}><Star className="w-3 h-3" /> 특별 지시사항 직접 입력</label>
                              <textarea className={`w-full p-3 rounded-lg border ${t.borderLight} bg-white focus:ring-2 ${t.ring} outline-none text-sm resize-none h-20 custom-scrollbar`} placeholder="예: 지문에서 가장 까다로운 어법 요소 3가지를 활용하여 킬러 문항을 생성해 줘." value={customSRoundPrompt} onChange={e => setCustomSRoundPrompt(e.target.value)} />
                            </div>
                          )}
                        </div>
                        {isSelected && <div className={`absolute top-5 right-5 ${t.textMain}`}><CheckCircle2 className="w-6 h-6" /></div>}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 4 */}
        {currentStep === 4 && (
          <div className="h-full flex flex-col p-8">
            {isLoading ? (
              <div className="flex-1 flex flex-col items-center justify-center">
                <div className="relative mb-6">
                  <div className={`w-20 h-20 border-4 ${t.borderLight} ${t.spinnerBorder} rounded-full animate-spin`}></div>
                  <Sparkles className={`w-8 h-8 ${t.pointText} absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2`} />
                </div>
                <h2 className="text-2xl font-bold text-slate-800">✨ Gemini AI가 맞춤 자료를 생성하고 있습니다</h2>
                <p className="text-slate-500 mt-2">선택된 관리자 프롬프트 설정값에 따라 자료를 구성 중입니다...</p>
              </div>
            ) : (
              <div className="flex-1 bg-white rounded-3xl shadow-xl p-10 overflow-y-auto border border-slate-100 relative custom-scrollbar">
                <div className="absolute top-6 right-8 bg-gray-50 px-4 py-2 rounded-lg font-bold text-gray-600 text-xs flex gap-2 border border-gray-200">
                  <span>{selectedLevel} 수준</span> |
                  <span className={currentRound?.titleColor}>{getRoundTitle(currentRound?.title || '')}</span>
                </div>
                <div className="absolute top-6 left-8 flex items-center gap-3">
                  {materialName && <><span className="text-sm font-bold text-slate-800 bg-slate-100 px-3 py-1 rounded-md">{materialName}</span><div className="w-px h-4 bg-gray-300"></div></>}
                  <span className="text-xs font-medium text-gray-500 tracking-wide">{userInfo.name} | {userInfo.contact}</span>
                </div>
                <div className="mb-10 border-b border-gray-200 pb-6 pt-12 flex items-baseline justify-start gap-4 flex-wrap">
                  <span className={`text-4xl font-black tracking-tight ${currentRound?.titleColor}`}>{getRoundTitle(currentRound?.title || '')}</span>
                  {(() => {
                    const details = getRoundHeaderDetails(selectedRound);
                    return (
                      <div className="text-gray-500 text-sm">
                        <span className="font-extrabold mr-2">{details.tag}</span>
                        <span className="font-medium tracking-wide">{details.desc}</span>
                      </div>
                    );
                  })()}
                </div>

                {/* AI 결과 또는 플레이스홀더 */}
                {aiResult?.questions ? (
                  <div className="max-w-3xl mx-auto space-y-10">
                    {aiResult.questions.map((q, qIdx) => (
                      <div className="space-y-4" key={qIdx}>
                        <p className="font-bold text-lg flex gap-3">
                          <span className={`${t.textMain} font-black`}>{qIdx + 1}.</span> {q.question}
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
                        <div className={`mt-6 p-4 ${t.bgLight} rounded-2xl border-l-4 ${t.borderMain}`}>
                          <p className={`text-xs font-bold ${t.textMain} mb-2`}>✨ AI 해설</p>
                          <p className="text-sm text-slate-700 leading-relaxed">{q.explanation}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="max-w-3xl mx-auto mt-16 p-12 border-2 border-dashed border-gray-300 rounded-[2rem] text-center bg-gray-50/50">
                    <div className="flex justify-center mb-6"><Settings className="w-12 h-12 text-gray-400" /></div>
                    <h3 className="text-2xl font-bold text-gray-700 mb-4">AI 맞춤 자료 생성 결과 영역</h3>
                    <p className="text-gray-500 leading-relaxed text-lg font-medium">
                      헤더 아래쪽 Body에 나타날 결과값은<br />
                      <strong className="text-gray-700">&apos;관리자 메뉴 - 프롬프트 Preset&apos;</strong>에 저장된 내용에 따라 출력됩니다.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* 대용량 문서 팝업 */}
      {showPageSelectPopup && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-[2rem] p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-200 border border-slate-100">
            <h3 className="text-xl font-extrabold text-slate-800 mb-2 flex items-center gap-3">
              <div className={`${t.bgLightHover} ${t.textMain} p-2 rounded-xl`}><FileText className="w-6 h-6" /></div>
              문서 분석 완료
            </h3>
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl mt-4 mb-6">
              <p className="text-sm text-slate-600 leading-relaxed">업로드하신 파일은 13페이지 이상의 <span className={`font-bold ${t.textMain}`}>대용량 문서</span>입니다. 문제 출제에 활용할 추출 페이지 번호를 아래에 입력해 주세요.</p>
            </div>
            <div className="mb-8">
              <label className="block text-xs font-bold text-slate-500 mb-2 tracking-wide">추출할 페이지 지정 (예: 250, 15-18)</label>
              <input type="text" value={targetPage} onChange={e => setTargetPage(e.target.value)} placeholder="페이지 번호를 입력해 주세요" className={`w-full p-4 bg-white border-2 border-slate-200 rounded-xl outline-none focus:ring-4 ${t.ringLight} text-base font-bold text-slate-700 transition-all placeholder:font-normal`} />
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => { setShowPageSelectPopup(false); setPendingFile(null); setTargetPage(''); }} className="px-6 py-3 rounded-xl font-bold text-slate-500 hover:bg-slate-100 transition-colors">취소</button>
              <button onClick={handlePageExtract} className={`px-6 py-3 rounded-xl font-bold text-white ${t.bgMain} ${t.bgHover} transition-colors shadow-md flex items-center gap-2`}><CheckCircle2 className="w-5 h-5" /> 텍스트 추출하기</button>
            </div>
          </div>
        </div>
      )}

      {/* 카메라 팝업 */}
      {showCameraPopup && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-[2rem] p-10 max-w-sm w-full shadow-2xl relative animate-in zoom-in-95 duration-200">
            <div className="text-center">
              <div className={`w-20 h-20 ${t.bgLight} ${t.textMain} rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner border ${t.borderLight}`}>
                <Camera className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-extrabold text-slate-800 mb-3">카메라 촬영</h3>
              <p className="text-slate-500 font-medium leading-relaxed mb-8">모바일 앱을 열어<br />학습 자료를 직접 촬영해 주세요.<br /><span className={`text-sm ${t.textMain} font-bold mt-2 block`}>(최대 12장)</span></p>
              <button onClick={() => setShowCameraPopup(false)} className={`w-full px-6 py-3 rounded-xl font-bold text-white ${t.bgMain} ${t.bgHover} transition-colors shadow-md`}>확인</button>
            </div>
          </div>
        </div>
      )}

      {/* 결제 팝업 */}
      {showPaymentPopup && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-8 max-w-lg w-full shadow-2xl animate-in zoom-in-95 duration-200 border border-slate-100">
            <h3 className="text-2xl font-extrabold text-slate-800 mb-4 flex items-center gap-3">
              <CreditCard className={`${t.textMain} w-8 h-8`} /> 결제 및 생성 확인
            </h3>
            <div className={`${t.bgLight} p-5 rounded-2xl mb-6`}>
              <p className="text-slate-700 leading-relaxed text-[15px]">자료 생성을 시작하면, 귀하의 Google API Key와 연결된 계좌 혹은 카드에서 결제가 이뤄지게 됩니다.</p>
            </div>
            <div className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border border-slate-200 mb-8">
              <span className="font-bold text-slate-600">예상 결제 금액</span>
              <span className={`text-xl font-extrabold ${t.textDark}`}>500원</span>
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setShowPaymentPopup(false)} className="px-6 py-3 rounded-xl font-bold text-slate-500 hover:bg-slate-100 transition-colors">취소</button>
              <button onClick={() => { setShowPaymentPopup(false); handleGenerateQuestions(); }} className={`px-6 py-3 rounded-xl font-bold text-white ${t.bgMain} ${t.bgHover} transition-colors shadow-md flex items-center gap-2`}>
                <Sparkles className="w-4 h-4" /> 확인 (생성 시작)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 설정 팝업 */}
      {showSettings && (
        <div className="fixed inset-0 bg-slate-900/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-[2rem] p-8 max-w-2xl w-full shadow-2xl animate-in zoom-in-95 duration-200 border border-slate-100">
            <div className="flex justify-between items-center mb-8 border-b border-slate-100 pb-5">
              <h3 className="text-2xl font-extrabold text-slate-800 flex items-center gap-3">
                <Settings className={`${t.textMain} w-7 h-7`} /> 개인 설정
              </h3>
              <button onClick={() => setShowSettings(false)} className="text-slate-400 hover:text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-full p-2 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-6">
              {[
                { label: '소속', value: userInfo.affiliation },
                { label: '이름', value: userInfo.name },
                { label: '아이디', value: userInfo.id },
                { label: '전화번호 (휴대전화)', value: userInfo.contact },
              ].map(item => (
                <div key={item.label} className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 tracking-wider">{item.label}</label>
                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-bold text-sm">{item.value}</div>
                </div>
              ))}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 tracking-wider">이메일 (구글계정)</label>
                <div className="px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-3 h-[54px]">
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  <span className="truncate text-slate-800 font-bold text-sm">{userInfo.email}</span>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 tracking-wider">이용중인 상품</label>
                <div className="px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl flex justify-between items-center h-[54px]">
                  <div className="flex flex-col justify-center">
                    <span className={`font-black text-sm leading-tight ${t.textDark}`}>{userInfo.plan}</span>
                    <span className="text-[10px] text-slate-500 font-bold leading-tight tracking-tight mt-0.5">({userInfo.planStart} ~ {userInfo.planEnd})</span>
                  </div>
                  <button className={`${t.textMain} text-xs font-bold px-3 py-1.5 ${t.bgLight} ${t.bgLightHover} rounded-md transition-colors shrink-0`}>옵션 변경</button>
                </div>
              </div>
              <div className="space-y-2 col-span-2">
                <label className="text-xs font-bold text-slate-500 tracking-wider">등록된 API Key</label>
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-mono text-sm flex justify-between items-center">
                  <span>{userInfo.apiKey}</span>
                  <button className={`${t.textMain} text-xs font-bold px-3 py-1 ${t.bgLight} ${t.bgLightHover} rounded-md transition-colors`}>변경</button>
                </div>
              </div>
            </div>
            <div className="mt-10 flex gap-4 justify-end border-t border-slate-100 pt-6">
              <button className="px-6 py-3 rounded-xl font-bold text-slate-600 bg-white border-2 border-slate-200 hover:bg-slate-50 transition-all flex items-center gap-2">
                <User className="w-5 h-5" /> 계정 추가
              </button>
              <button className={`px-6 py-3 rounded-xl font-bold text-white ${t.bgMain} ${t.bgHover} shadow-md ${t.shadowMain} transition-all flex items-center gap-2`}>
                <Edit3 className="w-5 h-5" /> 수정하기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 푸터 */}
      <footer className="h-20 bg-white border-t border-slate-200 flex items-center justify-between px-10 shrink-0 z-10">
        <div className="flex items-center gap-4">
          <button onClick={resetToStart} className={`flex items-center gap-2 ${t.bgMain} ${t.bgHover} text-white font-bold px-8 py-3 rounded-xl shadow-lg ${t.shadowMain} transition-all active:scale-95`}>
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
          <button onClick={() => setCurrentStep(3)} className="bg-slate-800 hover:bg-slate-900 text-white px-8 py-3 rounded-xl font-bold shadow-md flex items-center gap-2 transition-all active:scale-95">
            다음 단계 <ChevronRight className="w-5 h-5" />
          </button>
        )}
        {currentStep === 3 && (
          <button onClick={() => setShowPaymentPopup(true)} className={`${t.bgMain} ${t.bgHover} text-white px-8 py-3 rounded-xl font-bold shadow-lg ${t.shadowMain} flex items-center gap-2 transition-all active:scale-95`}>
            <Wand2 className="w-5 h-5" /> AI 문제 출제 시작
          </button>
        )}
        {currentStep === 4 && !isLoading && (
          <button className={`${t.bgMain} ${t.bgHover} text-white px-8 py-3 rounded-xl font-bold shadow-lg ${t.shadowMain} flex items-center gap-2 transition-all active:scale-95`}>
            <Download className="w-5 h-5" /> 파일 다운로드
          </button>
        )}
      </footer>

      <style>{`
        @import url("https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable.min.css");
        body, .font-sans, * { font-family: "Pretendard Variable", Pretendard, -apple-system, sans-serif !important; }
        .font-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace !important; }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
        .thick-scrollbar::-webkit-scrollbar { width: 9px; }
        .thick-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .thick-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        .thick-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
      `}</style>
    </div>
  );
}