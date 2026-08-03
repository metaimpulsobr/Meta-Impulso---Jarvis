import React, { useState } from 'react';
import { OperatingSystem } from '../types';
import { DOCTOR_CHECKS } from '../data/openJarvisData';
import {
  Stethoscope,
  AlertTriangle,
  Check,
  Copy,
  Terminal,
  Search,
  CheckCircle2,
  HelpCircle,
  Zap,
  Wrench
} from 'lucide-react';

interface TroubleshootingDoctorProps {
  os: OperatingSystem;
}

export const TroubleshootingDoctor: React.FC<TroubleshootingDoctorProps> = ({ os }) => {
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyFix = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredChecks = DOCTOR_CHECKS.filter((check) => {
    const matchesCategory = filterCategory === 'all' || check.category === filterCategory;
    const matchesSearch =
      check.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      check.symptom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      check.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Banner */}
      <div className="bg-[#050506] border border-white/10 rounded-2xl p-6 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Stethoscope className="w-5 h-5 text-orange-400" />
            <h2 className="text-xl font-light text-white tracking-tight">
              Jarvis Doctor • Diagnóstico de Problemas
            </h2>
          </div>
          <p className="text-xs text-gray-400 font-sans">
            Soluções instantâneas para eSpeak NG no Windows/Mac, permissões de microfone e calibração de palmas.
          </p>
        </div>

        <div className="bg-orange-500/10 border border-orange-500/30 px-3.5 py-1.5 rounded-full font-mono text-xs text-orange-400 font-bold flex items-center gap-1.5 uppercase tracking-wider">
          <Wrench className="w-4 h-4 text-orange-400" />
          <span>Comando CLI: <code className="text-green-400">uv run jarvis doctor</code></span>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#050506] p-3 rounded-2xl border border-white/10">
        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-gray-500 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar erro (ex: espeak, mic, ollama)..."
            className="w-full bg-white/[0.04] border border-white/10 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-orange-400 font-sans"
          />
        </div>

        {/* Category buttons */}
        <div className="flex items-center gap-1 overflow-x-auto w-full sm:w-auto text-xs font-mono">
          {['all', 'voice', 'ollama', 'microphone', 'system'].map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1.5 rounded-full font-bold transition-all uppercase tracking-wider text-[11px] whitespace-nowrap ${
                filterCategory === cat
                  ? 'bg-orange-500 text-black shadow-[0_0_10px_rgba(249,115,22,0.5)]'
                  : 'bg-white/[0.03] text-gray-400 hover:text-white'
              }`}
            >
              {cat === 'all'
                ? 'Todos'
                : cat === 'voice'
                ? 'Voz (eSpeak/Kokoro)'
                : cat === 'ollama'
                ? 'Ollama'
                : cat === 'microphone'
                ? 'Microfone'
                : 'Sistema'}
            </button>
          ))}
        </div>
      </div>

      {/* Doctor Cards */}
      <div className="space-y-4">
        {filteredChecks.map((check) => {
          const fixText = os === 'windows' ? check.fixWin : check.fixMac;
          const isApplicable = fixText !== 'N/A';

          return (
            <div
              key={check.id}
              className="bg-[#050506] border border-white/10 hover:border-white/20 rounded-2xl p-5 space-y-3 transition-all shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-orange-500/10 border border-orange-500/30 text-orange-400 mt-0.5">
                    <AlertTriangle className="w-5 h-5" />
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-white">{check.title}</h3>
                    <p className="text-xs text-gray-400 mt-0.5 font-sans">{check.description}</p>
                  </div>
                </div>

                <span className="text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded-full bg-white/[0.04] border border-white/10 text-orange-400 font-bold">
                  {check.category}
                </span>
              </div>

              {/* Symptom */}
              <div className="bg-black p-2.5 rounded-xl border border-white/10 font-mono text-[11px] text-orange-300">
                <span className="text-gray-500 font-bold mr-1 uppercase">SINTOMA:</span>
                <code>{check.symptom}</code>
              </div>

              {/* Fix Command */}
              {isApplicable ? (
                <div className="bg-black rounded-xl border border-white/10 overflow-hidden">
                  <div className="px-3.5 py-2 bg-white/[0.03] border-b border-white/10 flex items-center justify-between text-[11px] font-mono">
                    <span className="text-orange-400 font-bold flex items-center gap-1.5 uppercase tracking-wider">
                      <Terminal className="w-3.5 h-3.5" />
                      COMANDO DE SOLUÇÃO ({os === 'windows' ? 'PowerShell' : 'Mac Terminal'}):
                    </span>

                    <button
                      onClick={() => copyFix(check.id, fixText)}
                      className={`px-2.5 py-1 rounded-full font-mono text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-1 ${
                        copiedId === check.id
                          ? 'bg-green-500 text-black'
                          : 'bg-orange-500 hover:bg-orange-400 text-black'
                      }`}
                    >
                      {copiedId === check.id ? (
                        <>
                          <Check className="w-3 h-3" /> COPIADO
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" /> COPIAR FIX
                        </>
                      )}
                    </button>
                  </div>

                  <pre className="p-3.5 font-mono text-xs text-green-400/90 whitespace-pre-wrap select-all leading-relaxed">
                    {fixText}
                  </pre>
                </div>
              ) : (
                <div className="text-xs text-gray-500 font-mono italic">
                  Este item refere-se apenas ao sistema oposto ({os === 'windows' ? 'macOS' : 'Windows'}).
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
