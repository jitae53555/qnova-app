"use client";

import { useState, useEffect } from 'react';
import { Settings, Save, Lock, ChevronLeft } from 'lucide-react';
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
  const [saving, setSaving] = useState<string | null>(null);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/presets');
    if (res.ok) {
      // 비밀번호 검증은 POST에서 하므로 일단 프리셋 로드
      const data = await res.json();
      setPresets(data);
      setIsAuth(true);
    } else {
      setAuthError('접근 실패');
    }
  };

  const handleSave = async (preset: Preset) => {
    setSaving(preset.id);
    const res = await fetch('/api/presets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        password,
        id: preset.id,
        prompt: preset.prompt,
        label: preset.label
      })
    });

    const data = await res.json();
    if (res.ok) {
      setSaveMsg('저장 완료!');
      setTimeout(() => setSaveMsg(null), 2000);
    } else {
      setSaveMsg(data.error);
    }
    setSaving(null);
  };

  const updatePreset = (id: string, field: 'prompt' | 'label', value: string) => {
    setPresets(prev => prev.map(p => p.id === id ? { ...p, [field]: value } : p));
  };

  const levelPresets = presets.filter(p => p.category === 'level');
  const roundPresets = presets.filter(p => p.category === 'round');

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

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shadow-sm">
        <div className="flex items-center gap-3">
          <Settings className="w-5 h-5 text-indigo-600" />
          <h1 className="text-lg font-bold text-slate-800">관리자 방 — 프롬프트 편집</h1>
        </div>
        <div className="flex items-center gap-4">
          {saveMsg && <span className="text-sm font-bold text-emerald-600">{saveMsg}</span>}
          <Link href="/" className="flex items-center gap-1 text-slate-500 hover:text-slate-800 text-sm font-bold">
            <ChevronLeft className="w-4 h-4" /> 홈으로
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-8 space-y-10">

        {/* 수준별 프롬프트 */}
        <section>
          <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
            <span className="w-7 h-7 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-sm">1</span>
            수준별 프롬프트 (Level)
          </h2>
          <div className="space-y-4">
            {levelPresets.map(preset => (
              <div key={preset.id} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <input
                    value={preset.label}
                    onChange={e => updatePreset(preset.id, 'label', e.target.value)}
                    className="text-lg font-bold text-slate-800 border-b border-transparent hover:border-slate-300 focus:border-indigo-500 outline-none bg-transparent"
                  />
                  <button
                    onClick={() => handleSave(preset)}
                    disabled={saving === preset.id}
                    className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold px-4 py-2 rounded-xl transition-all"
                  >
                    <Save className="w-4 h-4" />
                    {saving === preset.id ? '저장 중...' : '저장'}
                  </button>
                </div>
                <textarea
                  value={preset.prompt}
                  onChange={e => updatePreset(preset.id, 'prompt', e.target.value)}
                  rows={3}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-sm resize-none"
                />
                <p className="text-[10px] text-slate-400 mt-2">마지막 수정: {new Date(preset.updated_at).toLocaleString('ko-KR')}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 라운드별 프롬프트 */}
        <section>
          <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
            <span className="w-7 h-7 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-sm">2</span>
            라운드별 프롬프트 (Round)
          </h2>
          <div className="space-y-4">
            {roundPresets.map(preset => (
              <div key={preset.id} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <input
                    value={preset.label}
                    onChange={e => updatePreset(preset.id, 'label', e.target.value)}
                    className="text-lg font-bold text-slate-800 border-b border-transparent hover:border-slate-300 focus:border-indigo-500 outline-none bg-transparent"
                  />
                  <button
                    onClick={() => handleSave(preset)}
                    disabled={saving === preset.id}
                    className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold px-4 py-2 rounded-xl transition-all"
                  >
                    <Save className="w-4 h-4" />
                    {saving === preset.id ? '저장 중...' : '저장'}
                  </button>
                </div>
                <textarea
                  value={preset.prompt}
                  onChange={e => updatePreset(preset.id, 'prompt', e.target.value)}
                  rows={4}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-sm resize-none"
                />
                <p className="text-[10px] text-slate-400 mt-2">마지막 수정: {new Date(preset.updated_at).toLocaleString('ko-KR')}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}