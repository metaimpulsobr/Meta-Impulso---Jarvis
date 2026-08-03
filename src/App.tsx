import React, { useState, useEffect } from 'react';
import { OperatingSystem, ActiveTab, OllamaModelInfo } from './types';
import { Header } from './components/Header';
import { JarvisHUD } from './components/JarvisHUD';
import { ClaudePromptCard } from './components/ClaudePromptCard';
import { SetupWizard } from './components/SetupWizard';
import { ConfigGenerator } from './components/ConfigGenerator';
import { OllamaManager } from './components/OllamaManager';
import { TroubleshootingDoctor } from './components/TroubleshootingDoctor';
import { Cpu, HardDrive, Terminal, Heart } from 'lucide-react';

export default function App() {
  const [os, setOs] = useState<OperatingSystem>('windows');
  const [activeTab, setActiveTab] = useState<ActiveTab>('hud');
  const [ollamaOnline, setOllamaOnline] = useState<boolean>(false);
  const [checkingOllama, setCheckingOllama] = useState<boolean>(false);
  const [ollamaModels, setOllamaModels] = useState<OllamaModelInfo[]>([]);

  // Auto detect user operating system
  useEffect(() => {
    const userAgent = window.navigator.userAgent.toLowerCase();
    if (userAgent.includes('mac')) {
      setOs('mac');
    } else {
      setOs('windows');
    }
  }, []);

  // Check Ollama status
  const checkOllamaStatus = async () => {
    setCheckingOllama(true);
    try {
      const res = await fetch('/api/ollama/status');
      const data = await res.json();
      setOllamaOnline(data.online);
      setOllamaModels(data.models || []);
    } catch (e) {
      setOllamaOnline(false);
      setOllamaModels([]);
    } finally {
      setCheckingOllama(false);
    }
  };

  useEffect(() => {
    checkOllamaStatus();
  }, []);

  return (
    <div className="min-h-screen bg-[#050506] text-white flex flex-col font-sans selection:bg-orange-500/30 selection:text-orange-200">
      {/* Header Bar */}
      <Header
        os={os}
        setOs={setOs}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        ollamaOnline={ollamaOnline}
        checkingOllama={checkingOllama}
        onRefreshOllama={checkOllamaStatus}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'hud' && <JarvisHUD ollamaOnline={ollamaOnline} />}
        {activeTab === 'prompt' && <ClaudePromptCard os={os} />}
        {activeTab === 'setup' && <SetupWizard os={os} setOs={setOs} />}
        {activeTab === 'config' && <ConfigGenerator os={os} />}
        {activeTab === 'ollama' && (
          <OllamaManager
            ollamaOnline={ollamaOnline}
            checkingOllama={checkingOllama}
            onRefreshOllama={checkOllamaStatus}
            models={ollamaModels}
          />
        )}
        {activeTab === 'doctor' && <TroubleshootingDoctor os={os} />}
      </main>

      {/* Footer */}
      <footer className="bg-[#050506] border-t border-white/10 py-6 text-center text-xs text-gray-500 font-mono">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-orange-400" />
            <span className="uppercase tracking-wider">OpenJarvis Control Center & HUD • Stanford OpenJarvis</span>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            <span className="text-gray-400">100% Grátis & Local</span>
            <span className="text-gray-600">•</span>
            <span className="text-gray-400">Ollama Qwen3.5 2B</span>
            <span className="text-gray-600">•</span>
            <span className="text-gray-400">Kokoro PT-BR</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
