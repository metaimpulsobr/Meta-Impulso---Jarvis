import React, { useState } from 'react';
import { OperatingSystem } from '../types';
import { CLAUDE_CODE_PROMPT } from '../data/openJarvisData';
import {
  Sparkles,
  Copy,
  Check,
  Terminal,
  Zap,
  ShieldCheck,
  Cpu,
  ArrowRight
} from 'lucide-react';

interface ClaudePromptCardProps {
  os: OperatingSystem;
}

export const ClaudePromptCard: React.FC<ClaudePromptCardProps> = ({ os }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(CLAUDE_CODE_PROMPT);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-[#050506] border border-white/10 p-6 sm:p-8 shadow-2xl">
        <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
          <Sparkles className="w-64 h-64 text-orange-400" />
        </div>

        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-orange-500/20 text-orange-400 text-xs font-mono font-bold border border-orange-500/40 flex items-center gap-1.5 uppercase tracking-wider">
              <Zap className="w-3.5 h-3.5 text-orange-400" /> INSTALAÇÃO AUTOMÁTICA
            </span>
            <span className="text-xs font-mono text-gray-500 uppercase tracking-widest">
              [ Copie & Cole no Claude Code / Cursor ]
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-light text-white tracking-tight">
            Prompt de Instalação Automática Hands-Free
          </h2>

          <p className="text-xs sm:text-sm text-gray-400 max-w-2xl leading-relaxed font-sans">
            Abra o seu terminal com o <strong className="text-orange-400 font-bold">Claude Code</strong> ou seu assistente no IDE (Cursor/VS Code) e cole o prompt abaixo. O assistente detectará o seu sistema operacional ({os === 'windows' ? 'Windows PowerShell' : 'macOS Terminal'}), instalará o Ollama, baixará o modelo Qwen 3.5 2B, configurará as bibliotecas de voz PT-BR e deixará o J.A.R.V.I.S. pronto para rodar.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="bg-white/[0.03] p-3 rounded-xl border border-white/10 flex items-center gap-2 text-xs font-mono text-gray-300">
              <ShieldCheck className="w-4 h-4 text-green-400 flex-shrink-0" />
              <span>Zero Contas & Zero Cartão</span>
            </div>

            <div className="bg-white/[0.03] p-3 rounded-xl border border-white/10 flex items-center gap-2 text-xs font-mono text-gray-300">
              <Cpu className="w-4 h-4 text-orange-400 flex-shrink-0" />
              <span>Ollama Qwen 3.5 2B Local</span>
            </div>

            <div className="bg-white/[0.03] p-3 rounded-xl border border-white/10 flex items-center gap-2 text-xs font-mono text-gray-300">
              <Terminal className="w-4 h-4 text-orange-400 flex-shrink-0" />
              <span>Voz Kokoro PT-BR Integrada</span>
            </div>
          </div>
        </div>
      </div>

      {/* Copyable Prompt Box */}
      <div className="bg-[#050506] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
        <div className="bg-white/[0.03] px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-orange-400" />
            <span className="text-xs font-mono font-bold text-gray-200 uppercase tracking-widest">
              PROMPT PRONTO PARA CLAUDE CODE
            </span>
          </div>

          <button
            onClick={handleCopy}
            className={`px-4 py-2 rounded-full font-mono text-xs font-bold transition-all flex items-center gap-2 uppercase tracking-wider ${
              copied
                ? 'bg-green-500 text-black shadow-[0_0_15px_rgba(34,197,94,0.5)]'
                : 'bg-orange-500 hover:bg-orange-400 text-black shadow-[0_0_15px_rgba(249,115,22,0.4)]'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" /> COPIADO COM SUCESSO!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" /> COPIAR PROMPT
              </>
            )}
          </button>
        </div>

        <div className="p-6 bg-black">
          <pre className="font-mono text-xs sm:text-sm text-green-400/90 whitespace-pre-wrap leading-relaxed select-all bg-black p-5 rounded-xl border border-white/10 overflow-x-auto">
            {CLAUDE_CODE_PROMPT}
          </pre>
        </div>

        <div className="bg-white/[0.02] px-5 py-3.5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-400 font-mono">
          <span className="flex items-center gap-1.5">
            <ArrowRight className="w-4 h-4 text-orange-400" />
            Após colar no Claude Code, pressione Enter e o assistente fará tudo sozinho!
          </span>
          <span className="text-gray-500">Documentação Original: Stanford OpenJarvis</span>
        </div>
      </div>
    </div>
  );
};
