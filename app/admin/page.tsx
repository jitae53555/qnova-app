"use client";

import { useState } from 'react';
import {
  Database, Settings, Users, MessageSquare, LayoutDashboard,
  Save, Play, History, AlertCircle, FileText, Terminal,
  ChevronRight, Bot, Loader2, Lock, Code2, CheckCircle2, X
} from 'lucide-react';
import Link from 'next/link';

interface Preset {
  id: string;
  category: string;
  key: string;
  label: string;
  prompt: string;
  updated_at: string;
}

export default function AdminPage() {
  const [password, setPassword] = useState('');
  const [isAuth, setIsAuth] = useState(false);
  const [authError, setAuthError] = useState('');
  const [presets, setPresets] = useState<Preset[]>([]);

  // UI 상태
  const [activeTab, setActiveTab] = useState('round');
  const [selectedItem, setSelectedItem] = useState('');
  const [currentPrompt, setCurrentPrompt] = useState('');
  const [currentLabel, setCurrentLabel] = useState('');
  const [selectedId, setSelectedId] = useState('');

  // 저장 상태
  const [saving, setSaving] = useState(false);
  const [showJsonModal, setShowJsonModal] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');

  // Playground 상태
  const [testInput, setTestInput] = useState('여기에 테스트할 원문 지문을 입력하세요...');
  const [testOutput, setTestOutput] = useState('');
  const [isTesting, setIsTesting] = useState(false);

  // -----------------------------------------------
  // 인증 (Supabase 연동 유지)
  // -----------------------------------------------
  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();

    const verifyRes = await fetch('/api/presets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password, verifyOnly: true })
    });

    if (!verifyRes.ok) {
      setAuthError('비밀번호가 틀렸습니다.');
      return;
    }

    const res = await fetch('/api/presets');
    if (res.ok) {
      const data: Preset[] = await res.json();
      setPresets(data);
      setIsAuth(true);

      // 첫 번째 항목 자동 선택
      const firstRound = data.find(p => p.category === 'round');
      if (firstRound) {
        setActiveTab('round');
        setSelectedItem(firstRound.key);
        setCurrentPrompt(firstRound.prompt);
        setCurrentLabel(firstRound.label);
        setSelectedId(firstRound.id);
      }
    } else {
      setAuthError('접근 실패');
    }
  };

  // -----------------------------------------------
  // 저장 (Supabase 연동 유지)
  // -----------------------------------------------
  const handleSave = async () => {
    if (!selectedId) return;
    setSaving(true);

    const res = await fetch('/api/presets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        password,
        id: selectedId,
        prompt: currentPrompt,
        label: currentLabel
      })
    });

    const data = await res.json();
    if (res.ok) {
      // 로컬 state도 업데이트
      setPresets(prev => prev.map(p =>
        p.id === selectedId
          ? { ...p, prompt: currentPrompt, label: currentLabel, updated_at: new Date().toISOString() }
          : p
      ));
      setSaveMsg('저장 완료!');
      setShowJsonModal(true);
    } else {
      setSaveMsg(data.error || '저장 실패');
    }
    setSaving(false);
  };

  // -----------------------------------------------
  // 항목 선택
  // -----------------------------------------------
  const handleItemSelect = (preset: Preset) => {
    setSelectedItem(preset.key);
    setCurrentPrompt(preset.prompt);
    setCurrentLabel(preset.label);
    setSelectedId(preset.id);
    setTestOutput('');
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    const first = presets.find(p => p.category === tab);
    if (first) {
      setSelectedItem(first.key);
      setCurrentPrompt(first.prompt);
      setCurrentLabel(first.label);
      setSelectedId(first.id);
    }
    setTestOutput('');
  };

  // -----------------------------------------------
  // Playground 테스트 (시뮬레이션)
  // -----------------------------------------------
  const handleTest = () => {
    if (!currentPrompt) return;
    setIsTesting(true);
    setTestOutput('');
    setTimeout(() => {
      setTestOutput(`[시스템 안내: 관리자 Playground 테스트 결과]\n\n적용된 프롬프트 지시어에 따라 AI가 생성한 결과물 시뮬레이션입니다.\n\n입력하신 지문에 대해 '${selectedItem}' 설정값이 올바르게 작동하고 있습니다.\n\n1. Vocabulary: [단어 목록]\n2. Analysis: [문장 구조 분석]\n3. Generated Question: ...`);
      setIsTesting(false);
    }, 1500);
  };

  const filteredPresets = presets.filter(p => p.category === activeTab);
  const selectedPreset = presets.find(p => p.id === selectedId);

  // -----------------------------------------------
  // 로그인 화면
  // -----------------------------------------------
  if (!isAuth) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="bg-white p-10 rounded-3xl shadow-2xl w-full max-w-md">
          <div className="flex items-center gap-3 mb-8">
            <Lock className="w-6 h-6 text-indigo-600" />
            <h1 className="text-2xl font-bold text-slate-800">관리자 방</h1>
          </div>
          <form onSubmit={handleAuth} className="space-y-4">
            <input
              type="password"
              placeholder="관리자 비밀번호"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full p-4 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {authError && <p className="text-red-500 text-sm">{authError}</p>}
            <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-2xl transition-all">
              입장
            </button>
          </form>
        </div>
      </div>
    );
  }

  // -----------------------------------------------
  // 메인 관리자 UI
  // -----------------------------------------------
  return (
    <div className="flex h-screen bg-slate-100 font-sans text-slate-800 relative">

      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0 z-10">
        <div className="h-16 flex items-center px-6 bg-slate-950 border-b border-slate-800">
          <div className="text-xl font-black text-white tracking-tight flex items-center gap-2">
            <span className="text-indigo-500">Qnova</span> Admin
          </div>
        </div>

        <nav className="flex-1 py-6 px-4 space-y-2 overflow-y-auto">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 pl-2">Main Menu</div>

          <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-slate-800 hover:text-white transition-colors">
            <LayoutDashboard className="w-4 h-4" /> 대시보드 통계
          </button>

          <button disabled className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium opacity-50 cursor-not-allowed">
            <Users className="w-4 h-4" /> 회원/매출 관리 <Lock className="w-3 h-3 ml-auto text-slate-600" />
          </button>

          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-8 mb-2 pl-2">Engine System</div>

          <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-bold bg-indigo-600 text-white shadow-md">
            <Terminal className="w-4 h-4" /> 프롬프트 설정 (Core)
          </button>
          <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-slate-800 hover:text-white transition-colors">
            <Database className="w-4 h-4" /> 학습 지문 DB 관리
          </button>

          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-8 mb-2 pl-2">Support</div>

          <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-slate-800 hover:text-white transition-colors">
            <MessageSquare className="w-4 h-4" /> 고객 1:1 문의
          </button>
          <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-slate-800 hover:text-white transition-colors">
            <FileText className="w-4 h-4" /> 공지/게시판 관리
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800 bg-slate-950">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-indigo-400">
              <Settings className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">일반 관리자</p>
              <p className="text-[10px] text-slate-500">운영팀</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">

        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center px-8 shrink-0 justify-between">
          <div className="flex items-center gap-2 text-sm">
            <span className="font-bold text-slate-800">Engine System</span>
            <ChevronRight className="w-4 h-4 text-slate-400" />
            <span className="font-bold text-indigo-600">프롬프트 설정 (Core)</span>
          </div>
          <Link href="/" className="text-sm font-bold text-slate-500 hover:text-slate-800 transition-colors">
            ← 홈으로
          </Link>
        </header>

        {/* Content Body */}
        <div className="flex-1 overflow-hidden p-6 flex gap-4">

          {/* 좌측: 에디터 */}
          <div className="flex-[7] flex flex-col bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">

            {/* 탭 */}
            <div className="flex border-b border-slate-200 bg-slate-50 shrink-0">
              <button
                onClick={() => handleTabChange('level')}
                className={`flex-1 py-3 text-sm font-bold border-b-2 transition-all ${activeTab === 'level' ? 'border-indigo-600 text-indigo-700 bg-white' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
              >
                학습 수준별 프롬프트
              </button>
              <button
                onClick={() => handleTabChange('round')}
                className={`flex-1 py-3 text-sm font-bold border-b-2 transition-all ${activeTab === 'round' ? 'border-indigo-600 text-indigo-700 bg-white' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
              >
                Round 프롬프트
              </button>
            </div>

            <div className="flex flex-1 min-h-0">

              {/* 항목 리스트 */}
              <div className="w-[120px] shrink-0 border-r border-slate-200 bg-slate-50/50 flex flex-col overflow-y-auto">
                {filteredPresets.map(preset => (
                  <button
                    key={preset.id}
                    onClick={() => handleItemSelect(preset)}
                    className={`text-left px-3 py-3 text-[13px] font-bold transition-all border-l-4 truncate ${selectedId === preset.id ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700' : 'border-transparent text-slate-600 hover:bg-slate-100'}`}
                    title={preset.label}
                  >
                    {preset.key}
                  </button>
                ))}
              </div>

              {/* 프롬프트 에디터 */}
              <div className="flex-1 flex flex-col p-6 overflow-hidden">
                <div className="flex justify-between items-end mb-4 shrink-0">
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-800">시스템 지시어 (System Instruction)</h2>
                    <p className="text-xs text-slate-500 mt-1">이 프롬프트는 AI 모델(Gemini)에 전송되는 핵심 룰셋입니다.</p>
                  </div>
                  <div className="flex gap-2">
                    <button className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-100 text-slate-600 hover:bg-slate-200 text-xs font-bold transition-colors">
                      <History className="w-3.5 h-3.5" /> 복원
                    </button>
                    <button
                      onClick={handleSave}
                      disabled={saving}
                      className="flex items-center gap-1.5 px-4 py-1.5 rounded bg-indigo-600 text-white hover:bg-indigo-700 text-xs font-bold shadow-sm transition-all disabled:opacity-80"
                    >
                      {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                      {saving ? '저장 중...' : '반영 저장'}
                    </button>
                  </div>
                </div>

                {/* label 편집 */}
                <div className="mb-3 shrink-0">
                  <input
                    value={currentLabel}
                    onChange={e => setCurrentLabel(e.target.value)}
                    className="text-sm font-bold text-slate-700 border border-slate-200 rounded-lg px-3 py-1.5 outline-none focus:border-indigo-500 bg-slate-50 w-full"
                    placeholder="라벨명"
                  />
                </div>

                {/* 프롬프트 에디터 (코드 에디터 스타일) */}
                <div className="flex-1 relative rounded-xl border border-slate-300 bg-[#1E1E1E] shadow-inner flex flex-col min-h-0">
                  <div className="h-8 bg-[#2D2D2D] rounded-t-xl border-b border-[#404040] flex items-center px-4">
                    <div className="flex gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-red-500/80"></div>
                      <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/80"></div>
                      <div className="w-2.5 h-2.5 rounded-full bg-green-500/80"></div>
                    </div>
                    <span className="ml-4 text-[10px] font-mono text-slate-400">{activeTab}/{selectedItem}.prompt</span>
                    {selectedPreset && (
                      <span className="ml-auto text-[10px] text-slate-500">
                        마지막 수정: {new Date(selectedPreset.updated_at).toLocaleString('ko-KR')}
                      </span>
                    )}
                  </div>
                  <textarea
                    value={currentPrompt}
                    onChange={e => setCurrentPrompt(e.target.value)}
                    className="flex-1 w-full bg-transparent text-slate-300 p-4 font-mono text-[13px] leading-relaxed resize-none outline-none focus:ring-1 focus:ring-indigo-500/50"
                    spellCheck={false}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 우측: Playground */}
          <div className="flex-[3] flex flex-col bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-indigo-50/50 flex justify-between items-center shrink-0">
              <h3 className="font-bold text-indigo-900 flex items-center gap-2 text-sm">
                <Bot className="w-4 h-4 text-indigo-600" /> Playground 테스트
              </h3>
              <button
                onClick={handleTest}
                disabled={isTesting}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-slate-800 text-white hover:bg-slate-900 text-xs font-bold transition-all disabled:opacity-50"
              >
                {isTesting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5 fill-white" />}
                테스트 실행
              </button>
            </div>

            <div className="flex flex-col flex-1 p-4 gap-4 overflow-y-auto bg-slate-50/50">
              <div className="flex flex-col min-h-[150px]">
                <label className="text-xs font-bold text-slate-500 mb-1.5">가상 지문 입력 (Simulation Data)</label>
                <textarea
                  value={testInput}
                  onChange={e => setTestInput(e.target.value)}
                  className="flex-1 w-full p-3 text-sm bg-white border border-slate-200 rounded-lg outline-none focus:border-indigo-400 resize-none"
                />
              </div>

              <div className="flex flex-col flex-1 min-h-[250px]">
                <label className="text-xs font-bold text-slate-500 mb-1.5">AI 생성 결과 (Output)</label>
                <div className={`flex-1 w-full p-4 rounded-lg border text-sm font-medium leading-relaxed overflow-y-auto ${testOutput ? 'bg-white border-indigo-200 text-slate-700 shadow-inner' : 'bg-slate-100 border-slate-200 text-slate-400 flex items-center justify-center'}`}>
                  {isTesting ? (
                    <div className="flex flex-col items-center gap-2 text-indigo-500 w-full h-full justify-center">
                      <Loader2 className="w-6 h-6 animate-spin" />
                      <span className="text-xs font-bold">LLM 처리 중...</span>
                    </div>
                  ) : testOutput ? (
                    <div className="whitespace-pre-wrap">{testOutput}</div>
                  ) : (
                    "우측 상단의 '테스트 실행' 버튼을 눌러주세요."
                  )}
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg flex items-start gap-2 shrink-0">
                <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                <p className="text-[11px] text-amber-800 leading-snug font-medium">
                  수정한 프롬프트는 &apos;반영 저장&apos;을 눌러야 실제 서비스에 적용됩니다.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* 저장 완료 모달 */}
      {showJsonModal && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-[2rem] p-8 max-w-md w-full shadow-2xl border border-slate-100">
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-3">
                <div className="bg-emerald-100 text-emerald-600 p-2.5 rounded-2xl">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-xl font-extrabold text-slate-800">저장 완료</h3>
                  <p className="text-sm text-slate-500 mt-1">Supabase DB에 프롬프트가 저장되었습니다.</p>
                </div>
              </div>
              <button
                onClick={() => setShowJsonModal(false)}
                className="text-slate-400 hover:text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-full p-2 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 mb-6">
              <p className="text-sm text-slate-600 font-medium">
                <span className="font-bold text-indigo-600">[{activeTab}/{selectedItem}]</span> 프롬프트가 업데이트되었습니다.
                다음 문제 생성 요청부터 즉시 반영됩니다.
              </p>
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => setShowJsonModal(false)}
                className="px-8 py-3 rounded-xl font-bold text-white bg-slate-800 hover:bg-slate-900 transition-colors"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
      `}</style>
    </div>
  );
}