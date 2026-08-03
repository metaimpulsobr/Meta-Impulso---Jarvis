import React, { useState } from 'react';
import { OperatingSystem } from '../types';
import { SETUP_STEPS } from '../data/openJarvisData';
import {
  CheckCircle2,
  Circle,
  Copy,
  Check,
  Terminal,
  AlertTriangle,
  Info,
  Monitor,
  ExternalLink
} from 'lucide-react';

interface SetupWizardProps {
  os: OperatingSystem;
  setOs: (os: OperatingSystem) => void;
}

export const SetupWizard: React.FC<SetupWizardProps> = ({ os, setOs }) => {
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const toggleStep = (id: string) => {
    setCompletedSteps((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const copyCommand = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const completedCount = Object.values(completedSteps).filter(Boolean).length;
  const progressPercent = Math.round((completedCount / SETUP_STEPS.length) * 100);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* OS Banner & Progress Bar */}
      <div className="bg-[#050506] border border-white/10 rounded-2xl p-6 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono font-bold text-orange-400 uppercase tracking-widest">
              PASSO A PASSO MANUAL
            </span>
            <span className="text-gray-600">•</span>
            <span className="text-xs font-mono text-gray-400">
              {os === 'windows' ? 'Windows 10/11 (PowerShell)' : 'macOS (Homebrew Terminal)'}
            </span>
          </div>

          <h2 className="text-xl font-light text-white tracking-tight">
            Instalação Manual do OpenJarvis ({os === 'windows' ? 'Windows' : 'Mac'})
          </h2>
          <p className="text-xs text-gray-400 mt-1 font-sans">
            Siga os 7 passos abaixo para configurar o ecossistema local do Jarvis em poucos minutos.
          </p>
        </div>

        {/* Progress Circle & OS Toggle */}
        <div className="flex flex-col items-center md:items-end gap-3 w-full md:w-auto">
          {/* Progress Bar */}
          <div className="flex items-center gap-3 bg-white/[0.03] p-2.5 rounded-xl border border-white/10 w-full sm:w-auto">
            <div className="w-28 bg-white/10 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-orange-500 h-full transition-all duration-300 shadow-[0_0_10px_rgba(249,115,22,0.8)]"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="text-xs font-mono font-bold text-orange-400 whitespace-nowrap">
              {completedCount} / {SETUP_STEPS.length} ({progressPercent}%)
            </span>
          </div>

          {/* OS Selector */}
          <div className="flex items-center gap-2 bg-white/[0.03] p-1 rounded-xl border border-white/10 text-xs font-mono">
            <button
              onClick={() => setOs('windows')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 uppercase ${
                os === 'windows'
                  ? 'bg-orange-500 text-black shadow-md'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" /> Windows
            </button>
            <button
              onClick={() => setOs('mac')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 uppercase ${
                os === 'mac'
                  ? 'bg-orange-500 text-black shadow-md'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" /> macOS
            </button>
          </div>
        </div>
      </div>

      {/* Steps List */}
      <div className="space-y-4">
        {SETUP_STEPS.map((step) => {
          const isDone = Boolean(completedSteps[step.id]);
          const commandText =
            os === 'windows' ? step.commandWin || step.commandMac || '' : step.commandMac || '';

          return (
            <div
              key={step.id}
              className={`p-5 rounded-2xl border transition-all ${
                isDone
                  ? 'bg-white/[0.02] border-green-500/30'
                  : 'bg-[#050506] border-white/10 hover:border-white/20'
              }`}
            >
              {/* Step Header */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => toggleStep(step.id)}
                    title={isDone ? 'Marcar como não concluído' : 'Marcar como concluído'}
                    className="mt-0.5 text-gray-500 hover:text-orange-400 transition-colors"
                  >
                    {isDone ? (
                      <CheckCircle2 className="w-6 h-6 text-green-400" />
                    ) : (
                      <Circle className="w-6 h-6 text-gray-600" />
                    )}
                  </button>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-orange-500/10 text-orange-400 border border-orange-500/30 text-[10px] font-mono font-bold uppercase tracking-widest">
                        PASSO {step.number}
                      </span>
                      <h3
                        className={`text-base font-bold ${
                          isDone ? 'line-through text-gray-500' : 'text-white'
                        }`}
                      >
                        {step.title}
                      </h3>
                    </div>
                    <p className="text-xs text-gray-400 mt-1 leading-relaxed font-sans">
                      {step.description}
                    </p>
                  </div>
                </div>
              </div>

              {/* Terminal Command Box */}
              {commandText && (
                <div className="mt-4 rounded-xl bg-black border border-white/10 overflow-hidden">
                  <div className="px-4 py-2 bg-white/[0.03] border-b border-white/10 flex items-center justify-between">
                    <span className="text-[11px] font-mono text-gray-400 flex items-center gap-1.5 uppercase tracking-wider">
                      <Terminal className="w-3.5 h-3.5 text-orange-400" />
                      {os === 'windows' ? 'PowerShell (Windows)' : 'Terminal (Mac)'}
                    </span>

                    <button
                      onClick={() => copyCommand(step.id, commandText)}
                      className={`px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
                        copiedId === step.id
                          ? 'bg-green-500 text-black'
                          : 'bg-orange-500 hover:bg-orange-400 text-black shadow-sm'
                      }`}
                    >
                      {copiedId === step.id ? (
                        <>
                          <Check className="w-3.5 h-3.5" /> COPIADO
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" /> COPIAR COMANDO
                        </>
                      )}
                    </button>
                  </div>

                  <pre className="p-4 font-mono text-xs text-green-400/90 overflow-x-auto whitespace-pre-wrap select-all leading-relaxed">
                    {commandText}
                  </pre>
                </div>
              )}

              {/* Explanation & Warning Note */}
              <div className="mt-3 space-y-2 text-xs font-mono">
                {step.explanation && (
                  <div className="flex items-start gap-2 text-gray-300 bg-white/[0.02] p-2.5 rounded-xl border border-white/10">
                    <Info className="w-4 h-4 text-orange-400 flex-shrink-0 mt-0.5" />
                    <span>{step.explanation}</span>
                  </div>
                )}

                {step.warning && (
                  <div className="flex items-start gap-2 text-orange-300 bg-orange-950/20 p-2.5 rounded-xl border border-orange-500/30">
                    <AlertTriangle className="w-4 h-4 text-orange-400 flex-shrink-0 mt-0.5" />
                    <span>{step.warning}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
