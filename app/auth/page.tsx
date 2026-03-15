"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, ChevronLeft } from 'lucide-react';
import Link from 'next/link';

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

export default function AuthPage() {
  const [view, setView] = useState('login');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLogin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      router.push('/dashboard');
    }, 800);
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 font-sans">
      <header className="h-20 bg-white border-b border-slate-200 flex items-center px-10 shadow-sm z-10 w-full shrink-0">
        <Link href="/">
          <QnovaLogo className="h-10" />
        </Link>
        <nav className="ml-16 flex items-center gap-10">
          <button className="text-slate-600 font-bold hover:text-indigo-600 transition-colors">Qnova 소개</button>
          <button className="text-slate-600 font-bold hover:text-indigo-600 transition-colors">Round 활용법</button>
          <button className="text-slate-600 font-bold hover:text-indigo-600 transition-colors">API Key 설정</button>
        </nav>
      </header>

      <main className="flex-1 flex w-full max-w-7xl mx-auto items-center justify-between px-10 py-12">
        <div className="w-[55%] pr-12 flex flex-col justify-center animate-in fade-in slide-in-from-left-8 duration-700">
          <h1 className="text-5xl lg:text-6xl font-extrabold text-slate-800 mb-12 tracking-tight">환영합니다</h1>
          <div className="space-y-6 text-2xl lg:text-3xl text-slate-600 font-medium tracking-tight">
            <p>강의자료가 필요하시나요?</p>
            <p>변형문제가 필요하시나요?</p>
            <p className="text-indigo-600 font-bold pt-2">보조선생님을 대신 합니다.</p>
          </div>
        </div>

        <div className="w-[45%] flex flex-col justify-center items-center animate-in fade-in slide-in-from-right-8 duration-700 delay-150">
          <div className="bg-white p-10 lg:p-12 rounded-[2rem] shadow-2xl shadow-indigo-100/50 border border-slate-100 w-full max-w-md">
            {view === 'login' ? (
              <div className="animate-in fade-in zoom-in-95 duration-300">
                <h2 className="text-3xl font-bold mb-8 text-center text-slate-800">로그인</h2>
                <form onSubmit={handleLogin} className="space-y-4">
                  <input type="email" placeholder="이메일 주소" required className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500" />
                  <input type="password" placeholder="비밀번호" required className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500" />
                  <button disabled={isLoading} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 mt-2 rounded-2xl shadow-lg shadow-indigo-200 transition-all flex justify-center items-center gap-2 active:scale-95">
                    {isLoading ? <Loader2 className="animate-spin w-5 h-5" /> : "로그인"}
                  </button>
                </form>

                <div className="my-8 flex items-center">
                  <div className="flex-1 border-t border-slate-200"></div>
                  <span className="px-4 text-slate-400 text-sm font-medium">또는</span>
                  <div className="flex-1 border-t border-slate-200"></div>
                </div>

                <button className="w-full py-4 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 text-slate-700 font-bold rounded-2xl flex justify-center items-center gap-3 transition-all active:scale-95">
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  구글계정 로그인
                </button>

                <p className="mt-8 text-center text-slate-500">
                  계정이 없으신가요?
                  <button onClick={() => setView('signup')} className="text-indigo-600 font-bold hover:underline ml-2 transition-all">회원가입</button>
                </p>
              </div>
            ) : (
              <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                <div className="mb-8">
                  <button onClick={() => setView('login')} className="text-slate-400 hover:text-slate-700 mb-4 flex items-center gap-1 font-medium transition-colors">
                    <ChevronLeft className="w-4 h-4"/> 뒤로
                  </button>
                  <h2 className="text-3xl font-bold text-slate-800">회원가입</h2>
                  <p className="text-slate-500 mt-2">가입 유형을 선택해 주세요.</p>
                </div>
                <div className="space-y-4">
                  <button className="w-full p-6 border-2 border-indigo-100 rounded-2xl text-left hover:border-indigo-500 hover:bg-indigo-50 transition-all group active:scale-95">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xl font-bold text-indigo-900 group-hover:text-indigo-700">강사</span>
                      <span className="text-xs font-bold px-3 py-1.5 bg-indigo-100 text-indigo-600 rounded-full">유료구독</span>
                    </div>
                    <p className="text-sm text-slate-500 group-hover:text-indigo-800/80">Qnova의 모든 기능(Full service)을 무제한으로 사용합니다.</p>
                  </button>
                  <button className="w-full p-6 border-2 border-emerald-100 rounded-2xl text-left hover:border-emerald-500 hover:bg-emerald-50 transition-all group active:scale-95">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xl font-bold text-emerald-900 group-hover:text-emerald-700">학생</span>
                      <span className="text-xs font-bold px-3 py-1.5 bg-emerald-100 text-emerald-600 rounded-full">무료구독</span>
                    </div>
                    <p className="text-sm text-slate-500 group-hover:text-emerald-800/80">제한된 기능(Limited service)으로 학습 보조 도구를 사용합니다.</p>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}