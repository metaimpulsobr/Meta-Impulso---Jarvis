import React, { useState } from 'react';
import { OperatingSystem, JarvisConfig } from '../types';
import { DEFAULT_JARVIS_CONFIG, VOICE_OPTIONS } from '../data/openJarvisData';
import {
  Settings,
  Copy,
  Check,
  Download,
  Sliders,
  Volume2,
  Key,
  Monitor,
  Mic,
  ShieldCheck,
  FileCode
} from 'lucide-react';

interface ConfigGeneratorProps {
  os: OperatingSystem;
}

export const ConfigGenerator: React.FC<ConfigGeneratorProps> = ({ os }) => {
  const [config, setConfig] = useState<JarvisConfig>(DEFAULT_JARVIS_CONFIG);
  const [copied, setCopied] = useState(false);

  const generateEnvString = (): string => {
    return `# ARCHIVE .env OPENJARVIS LOCAL CONFIG
# Gerado via OpenJarvis Control Center

# Engine & Modelo IA
JARVIS_ENGINE=${config.engine}
JARVIS_MODEL=${config.model}

# Voz & Sintese (TTS / STT)
JARVIS_TTS_BACKEND=${config.ttsBackend}
JARVIS_STT_BACKEND=${config.sttBackend}

# Sensibilidade do Detector de Palmas (2x)
JARVIS_CLAP_THRESH=${config.clapThreshold}

# Dispositivo de Microfone & Telas do Modo Show
JARVIS_MIC=${config.micDevice}
JARVIS_SCREEN_FRONT=${config.screenFront}
JARVIS_SCREEN_DASH=${config.screenDash}

# Caminhos do eSpeak NG (${os === 'windows' ? 'Windows' : 'macOS'})
${
  os === 'windows'
    ? `PHONEMIZER_ESPEAK_LIBRARY=${config.phonemizerPathWin}`
    : `PHONEMIZER_ESPEAK_LIBRARY=${config.phonemizerPathMac}\nESPEAK_DATA_PATH=${config.espeakDataPathMac}`
}

# Variaveis de Vozes Premium (Opcionais)
ELEVENLABS_API_KEY=${config.elevenlabsKey || 'sua_chave_aqui'}
OPENAI_API_KEY=${config.openaiKey || 'sua_chave_aqui'}
CARTESIA_API_KEY=${config.cartesiaKey || 'sua_chave_aqui'}
`;
  };

  const handleCopyEnv = () => {
    navigator.clipboard.writeText(generateEnvString());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadEnv = () => {
    const element = document.createElement('a');
    const file = new Blob([generateEnvString()], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = '.env';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="bg-[#050506] border border-white/10 rounded-2xl p-6 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Settings className="w-5 h-5 text-orange-400" />
            <h2 className="text-xl font-light text-white tracking-tight">
              Gerador de Configuração `.env` do OpenJarvis
            </h2>
          </div>
          <p className="text-xs text-gray-400 font-sans">
            Ajuste a sensibilidade de palmas, escolha o motor de voz (Kokoro vs ElevenLabs) e exporte o arquivo .env.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyEnv}
            className={`px-4 py-2 rounded-full font-mono text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 shadow-md ${
              copied
                ? 'bg-green-500 text-black'
                : 'bg-orange-500 hover:bg-orange-400 text-black shadow-[0_0_15px_rgba(249,115,22,0.4)]'
            }`}
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copiado!' : 'Copiar .env'}
          </button>

          <button
            onClick={handleDownloadEnv}
            className="px-4 py-2 rounded-full bg-white/[0.05] hover:bg-white/10 border border-white/10 text-white font-mono text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 shadow-md"
          >
            <Download className="w-4 h-4 text-orange-400" />
            Baixar .env
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Form Config Options */}
        <div className="lg:col-span-2 space-y-6">
          {/* Section 1: Voice Engine Selection */}
          <div className="bg-[#050506] border border-white/10 rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2 border-b border-white/10 pb-3">
              <Volume2 className="w-4 h-4 text-orange-400" />
              <h3 className="text-xs font-bold text-gray-200 uppercase font-mono tracking-widest">
                1. Módulo de Síntese de Voz (TTS)
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {VOICE_OPTIONS.map((v) => (
                <button
                  key={v.id}
                  onClick={() => setConfig({ ...config, ttsBackend: v.id })}
                  className={`p-3.5 rounded-xl border text-left transition-all ${
                    config.ttsBackend === v.id
                      ? 'bg-orange-500/15 border-orange-500/60 shadow-[0_0_15px_rgba(249,115,22,0.2)]'
                      : 'bg-white/[0.02] border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold font-mono text-white">
                      {v.name}
                    </span>
                    <span
                      className={`text-[9px] px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider ${
                        v.type === 'free'
                          ? 'bg-green-500/10 text-green-400 border border-green-500/30'
                          : v.type === 'premium'
                          ? 'bg-orange-500/10 text-orange-400 border border-orange-500/30'
                          : 'bg-white/10 text-gray-300'
                      }`}
                    >
                      {v.type === 'free' ? 'Grátis / Local' : v.type === 'premium' ? 'Premium (API)' : 'Sistema'}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-400 leading-snug font-sans">{v.description}</p>
                </button>
              ))}
            </div>

            {/* Premium Key Input if selected */}
            {config.ttsBackend === 'elevenlabs' && (
              <div className="bg-black p-4 rounded-xl border border-orange-500/30 space-y-2">
                <label className="text-xs font-mono text-orange-400 font-bold block flex items-center gap-1.5 uppercase tracking-wider">
                  <Key className="w-3.5 h-3.5" /> ELEVENLABS_API_KEY:
                </label>
                <input
                  type="password"
                  value={config.elevenlabsKey}
                  onChange={(e) => setConfig({ ...config, elevenlabsKey: e.target.value })}
                  placeholder="sk_..."
                  className="w-full bg-white/[0.05] border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-orange-400"
                />
              </div>
            )}
          </div>

          {/* Section 2: Clap Sensitivity & Audio Devices */}
          <div className="bg-[#050506] border border-white/10 rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2 border-b border-white/10 pb-3">
              <Sliders className="w-4 h-4 text-orange-400" />
              <h3 className="text-xs font-bold text-gray-200 uppercase font-mono tracking-widest">
                2. Sensibilidade do Detector de Palmas (2x)
              </h3>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-gray-400 uppercase tracking-wider">JARVIS_CLAP_THRESH (Limiar):</span>
                <span className="text-orange-400 font-bold">{config.clapThreshold}</span>
              </div>

              <input
                type="range"
                min="0.05"
                max="0.50"
                step="0.01"
                value={config.clapThreshold}
                onChange={(e) =>
                  setConfig({ ...config, clapThreshold: parseFloat(e.target.value) })
                }
                className="w-full accent-orange-500 cursor-pointer"
              />

              <div className="flex justify-between text-[10px] font-mono text-gray-500">
                <span>0.05 (Mais sensível)</span>
                <span>0.50 (Menos sensível)</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-1">
                <label className="text-xs font-mono text-gray-400 uppercase tracking-wider block">
                  Dispositivo de Microfone (JARVIS_MIC):
                </label>
                <input
                  type="text"
                  value={config.micDevice}
                  onChange={(e) => setConfig({ ...config, micDevice: e.target.value })}
                  className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-orange-400"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-mono text-gray-400 uppercase tracking-wider block">
                  Modelo Ollama (JARVIS_MODEL):
                </label>
                <input
                  type="text"
                  value={config.model}
                  onChange={(e) => setConfig({ ...config, model: e.target.value })}
                  className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-orange-400"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Live .env Preview */}
        <div className="bg-[#050506] border border-white/10 rounded-2xl p-5 flex flex-col h-full shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
            <div className="flex items-center gap-2">
              <FileCode className="w-4 h-4 text-green-400" />
              <span className="font-mono text-xs font-bold text-gray-200 uppercase tracking-widest">
                PRÉVIA DO ARQUIVO `.env`
              </span>
            </div>
            <span className="text-[10px] font-mono text-gray-500 uppercase">
              {os === 'windows' ? 'PowerShell' : 'macOS'}
            </span>
          </div>

          <pre className="flex-1 bg-black p-4 rounded-xl border border-white/10 font-mono text-[11px] text-green-400/90 overflow-y-auto leading-relaxed whitespace-pre-wrap select-all">
            {generateEnvString()}
          </pre>
        </div>
      </div>
    </div>
  );
};
