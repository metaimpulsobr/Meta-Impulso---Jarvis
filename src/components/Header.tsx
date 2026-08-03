import React from 'react';
import { OperatingSystem, ActiveTab } from '../types';
import {
  Terminal,
  Cpu,
  Settings,
  Sparkles,
  Stethoscope,
  Volume2,
  HardDrive,
  Monitor,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

interface HeaderProps {
  os: OperatingSystem;
  setOs: (os: OperatingSystem) => void;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  ollamaOnline: boolean;
  checkingOllama: boolean;
  onRefreshOllama: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  os,
  setOs,
  activeTab,
  setActiveTab,
  ollamaOnline,
  checkingOllama,
  onRefreshOllama
}) => {
  return (
    <header className="bg-[#050506]/95 border-b border-white/10 backdrop-blur-md sticky top-0 z-50 text-white font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
        {/* Top row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Title & Badge */}
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center w-9 h-9 rounded-full bg-orange-500/10 border border-orange-500/40 shadow-[0_0_15px_rgba(249,115,22,0.5)]">
              <div className="w-3 h-3 rounded-full bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.9)] animate-pulse" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-mono font-bold tracking-[0.25em] text-white uppercase">
                  OPENJARVIS
                </h1>
                <span className="px-2 py-0.5 text-[10px] font-mono tracking-widest uppercase rounded bg-orange-500/20 text-orange-400 border border-orange-500/30 font-semibold">
                  LOCAL CORE v4.1
                </span>
              </div>
              <p className="text-[11px] font-mono text-gray-400">
                Stanford OpenJarvis • Ollama 127.0.0.1:11434 • Kokoro PT-BR
              </p>
            </div>
          </div>

          {/* Controls: OS Switcher & Local Ollama Status */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Ollama Status Badge */}
            <button
              onClick={onRefreshOllama}
              title="Clique para verificar se o Ollama está rodando no seu PC em http://localhost:11434"
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono transition-all border ${
                ollamaOnline
                  ? 'bg-green-500/10 text-green-400 border-green-500/30 hover:bg-green-500/20'
                  : 'bg-orange-500/10 text-orange-400 border-orange-500/30 hover:bg-orange-500/20'
              }`}
            >
              <HardDrive className="w-3.5 h-3.5 text-gray-400" />
              <span className="text-[11px] text-gray-400 uppercase">Ollama PC:</span>
              <span className="font-bold text-[11px]">
                {checkingOllama ? (
                  <span className="animate-pulse text-gray-400">Checando...</span>
                ) : ollamaOnline ? (
                  <span className="flex items-center gap-1 text-green-400">
                    <CheckCircle2 className="w-3 h-3 inline" /> STABLE : 11434
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-orange-400">
                    <AlertCircle className="w-3 h-3 inline" /> OFFLINE
                  </span>
                )}
              </span>
            </button>

            {/* OS Selector Toggle */}
            <div className="bg-white/[0.04] p-1 rounded-xl border border-white/10 flex items-center gap-1">
              <button
                onClick={() => setOs('windows')}
                className={`px-3 py-1 rounded-lg text-[11px] font-mono font-medium transition-all flex items-center gap-1.5 ${
                  os === 'windows'
                    ? 'bg-orange-500 text-black font-bold shadow-[0_0_10px_rgba(249,115,22,0.4)]'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                Win (PowerShell)
              </button>
              <button
                onClick={() => setOs('mac')}
                className={`px-3 py-1 rounded-lg text-[11px] font-mono font-medium transition-all flex items-center gap-1.5 ${
                  os === 'mac'
                    ? 'bg-orange-500 text-black font-bold shadow-[0_0_10px_rgba(249,115,22,0.4)]'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                macOS (Terminal)
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-2 overflow-x-auto mt-3 pt-2.5 border-t border-white/10 scrollbar-none">
          <button
            onClick={() => setActiveTab('hud')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-all whitespace-nowrap border ${
              activeTab === 'hud'
                ? 'bg-orange-500/15 text-orange-400 border-orange-500/50 shadow-[0_0_12px_rgba(249,115,22,0.3)] font-bold'
                : 'bg-white/[0.02] text-gray-400 border-white/5 hover:text-white hover:bg-white/5'
            }`}
          >
            <Cpu className="w-3.5 h-3.5 text-orange-400" />
            Simulador HUD Jarvis
          </button>

          <button
            onClick={() => setActiveTab('prompt')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-all whitespace-nowrap border ${
              activeTab === 'prompt'
                ? 'bg-orange-500/15 text-orange-400 border-orange-500/50 shadow-[0_0_12px_rgba(249,115,22,0.3)] font-bold'
                : 'bg-white/[0.02] text-gray-400 border-white/5 hover:text-white hover:bg-white/5'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-orange-400 animate-pulse" />
            Prompt Claude Code (Instalar Rápido)
          </button>

          <button
            onClick={() => setActiveTab('setup')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-all whitespace-nowrap border ${
              activeTab === 'setup'
                ? 'bg-orange-500/15 text-orange-400 border-orange-500/50 shadow-[0_0_12px_rgba(249,115,22,0.3)] font-bold'
                : 'bg-white/[0.02] text-gray-400 border-white/5 hover:text-white hover:bg-white/5'
            }`}
          >
            <Terminal className="w-3.5 h-3.5 text-orange-400" />
            Guia de Instalação Manual ({os === 'windows' ? 'Win' : 'Mac'})
          </button>

          <button
            onClick={() => setActiveTab('config')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-all whitespace-nowrap border ${
              activeTab === 'config'
                ? 'bg-orange-500/15 text-orange-400 border-orange-500/50 shadow-[0_0_12px_rgba(249,115,22,0.3)] font-bold'
                : 'bg-white/[0.02] text-gray-400 border-white/5 hover:text-white hover:bg-white/5'
            }`}
          >
            <Settings className="w-3.5 h-3.5 text-orange-400" />
            Gerador .env & Voz
          </button>

          <button
            onClick={() => setActiveTab('ollama')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-all whitespace-nowrap border ${
              activeTab === 'ollama'
                ? 'bg-orange-500/15 text-orange-400 border-orange-500/50 shadow-[0_0_12px_rgba(249,115,22,0.3)] font-bold'
                : 'bg-white/[0.02] text-gray-400 border-white/5 hover:text-white hover:bg-white/5'
            }`}
          >
            <HardDrive className="w-3.5 h-3.5 text-orange-400" />
            Testador Ollama Local
          </button>

          <button
            onClick={() => setActiveTab('doctor')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-all whitespace-nowrap border ${
              activeTab === 'doctor'
                ? 'bg-orange-500/15 text-orange-400 border-orange-500/50 shadow-[0_0_12px_rgba(249,115,22,0.3)] font-bold'
                : 'bg-white/[0.02] text-gray-400 border-white/5 hover:text-white hover:bg-white/5'
            }`}
          >
            <Stethoscope className="w-3.5 h-3.5 text-orange-400" />
            Jarvis Doctor (Solução de Problemas)
          </button>
        </nav>
      </div>
    </header>
  );
};
