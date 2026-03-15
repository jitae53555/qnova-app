"use client";

import Link from "next/link";

export default function Home() {
  return (
    <section className="relative w-full h-screen flex items-center justify-center overflow-hidden bg-[#00081C]">

      {/* 배경 (WebGLShader 대체) */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#001233] via-[#00081C] to-[#0a0a2e]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(23,120,243,0.15)_0%,_transparent_70%)]" />

      {/* 우측 상단 Login */}
      <div className="fixed top-10 right-10 z-[100] pointer-events-auto">
        <Link
          href="/auth"
          className="flex items-center gap-1 text-white text-sm font-bold tracking-widest opacity-90 hover:opacity-100 hover:scale-110 transition-all duration-300 cursor-pointer p-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14m-7-7l7 7-7 7" />
          </svg>
          <span>Login</span>
        </Link>
      </div>

      {/* 중앙 콘텐츠 */}
      <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">

        <div className="inline-block px-5 py-2 mb-8 border border-white/20 rounded-full bg-white/5 backdrop-blur-md shadow-lg">
          <span className="text-sm font-semibold tracking-wide">
            <span className="text-white">Qnova</span>{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FFB15F] to-[#FF841D]">AI</span>{" "}
            <span className="text-white/80">is Powered by Google Gemini</span>
          </span>
        </div>

        <h1 className="text-6xl md:text-8xl font-extrabold mb-8 tracking-tighter drop-shadow-lg">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#1778F3] via-[#00B4D8] via-[#FFB15F] to-[#FF841D]">
            Qnova AI
          </span>
        </h1>

        <p className="text-xl md:text-2xl text-white max-w-2xl mx-auto mb-12 leading-relaxed font-medium drop-shadow-md">
          <span className="font-semibold text-[#FFB15F]">생성형 AI</span>로 실현하는 맞춤형{" "}
          <span className="font-semibold text-[#00B4D8]">영어 문제 생성</span>.
          <br className="hidden md:block" />
          <span className="text-white/90">제미나이 기반 Qnova AI가 당신의 학습을 최적화합니다.</span>
        </p>

        <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
          <Link
            href="/auth"
            className="px-10 py-4 bg-[#1778F3] text-white font-bold rounded-2xl hover:scale-105 hover:bg-[#0F5CC7] transition-all active:scale-95 shadow-[0_0_15px_rgba(23,120,243,0.5)] w-full sm:w-auto text-center"
          >
            무료로 문제 생성하기
          </Link>

          <button className="px-10 py-4 bg-transparent border-2 border-[#FF841D] text-[#FF841D] font-bold rounded-2xl hover:bg-[#FF841D]/10 transition-all backdrop-blur-sm w-full sm:w-auto">
            학습 가이드 보기
          </button>
        </div>
      </div>

      {/* 오버레이 */}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-black/70 opacity-80 pointer-events-none" />
      <div className="absolute inset-0 bg-[#00081C]/50 pointer-events-none" />
    </section>
  );
}