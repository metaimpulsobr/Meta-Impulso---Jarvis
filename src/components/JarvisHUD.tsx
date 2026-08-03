import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage } from '../types';
import { playJarvisSound, speakJarvisSpeech } from '../utils/audioSynth';
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  Radio,
  Zap,
  Terminal as TerminalIcon,
  Play,
  RotateCcw,
  Sparkles,
  Maximize2,
  Cpu,
  ShieldCheck,
  Activity,
  Layers,
  ChevronRight
} from 'lucide-react';

interface JarvisHUDProps {
  ollamaOnline: boolean;
}

export const JarvisHUD: React.FC<JarvisHUDProps> = ({ ollamaOnline }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'system',
      text: 'J.A.R.V.I.S. Core Inicializado • Ollama local: Qwen 3.5 2B • Voice STT: faster-whisper • Voice TTS: Kokoro (pf_dora)',
      timestamp: new Date().toLocaleTimeString()
    },
    {
      id: '2',
      sender: 'jarvis',
      text: 'Sistemas online e prontos, senhor. Como posso ajudá-lo hoje com o seu projeto OpenJarvis local?',
      timestamp: new Date().toLocaleTimeString()
    }
  ]);

  const [inputPrompt, setInputPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [showModeActive, setShowModeActive] = useState(false);
  const [clapCount, setClapCount] = useState(0);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([
    '[INIT] OpenJarvis framework loaded successfully',
    '[STT] faster-whisper model tiny.en/pt-BR initialized',
    '[TTS] Kokoro synthesizer ready on voice "pf_dora"',
    '[CLAP] Audio listener active on threshold 0.15',
    '[SYS] Waiting for user audio or terminal commands...'
  ]);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Setup Web Speech Recognition if available
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'pt-BR';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setIsListening(false);
        if (transcript) {
          handleSendMessage(transcript, true);
        }
      };

      recognitionRef.current.onerror = () => {
        setIsListening(false);
        playJarvisSound('error');
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, []);

  const addLog = (log: string) => {
    setTerminalLogs((prev) => [...prev.slice(-15), `[${new Date().toLocaleTimeString()}] ${log}`]);
  };

  const handleSendMessage = async (textToSend?: string, isVoice = false) => {
    const prompt = textToSend || inputPrompt;
    if (!prompt.trim() || loading) return;

    playJarvisSound('beep');
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: prompt,
      timestamp: new Date().toLocaleTimeString(),
      mode: isVoice ? 'voice' : 'text'
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputPrompt('');
    setLoading(true);

    addLog(`USER COMMAND: "${prompt}"`);

    try {
      // First try local Ollama if online, else fall back to server Gemini API
      let replyText = '';
      let sourceInfo = '';

      if (ollamaOnline) {
        try {
          addLog('Querying local Ollama http://127.0.0.1:11434 (qwen3.5:2b)...');
          const ollamaRes = await fetch('/api/ollama/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt, model: 'qwen3.5:2b' })
          });
          if (ollamaRes.ok) {
            const data = await ollamaRes.json();
            replyText = data.response;
            sourceInfo = 'Ollama Local (qwen3.5:2b)';
          }
        } catch (e) {
          console.warn('Ollama proxy call failed, falling back to Gemini:', e);
        }
      }

      if (!replyText) {
        addLog('Querying J.A.R.V.I.S. Cloud API (Gemini 3.6 Flash)...');
        const res = await fetch('/api/jarvis/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: prompt, voiceMode: isVoice })
        });
        const data = await res.json();
        replyText = data.response || 'Sistemas operacionais indisponíveis momento.';
        sourceInfo = data.source === 'gemini_api' ? 'Gemini AI Core' : 'Simulação Jarvis Local';
      }

      addLog(`JARVIS REPLY (${sourceInfo}): "${replyText.substring(0, 50)}..."`);

      const jarvisMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'jarvis',
        text: replyText,
        timestamp: new Date().toLocaleTimeString()
      };

      setMessages((prev) => [...prev, jarvisMsg]);
      playJarvisSound('scan');

      if (ttsEnabled) {
        speakJarvisSpeech(replyText);
      }
    } catch (err: any) {
      playJarvisSound('error');
      addLog(`ERROR: ${err.message}`);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          sender: 'jarvis',
          text: 'Erro ao processar instrução nos núcleos do sistema. Verifique a conexão com o Ollama local.',
          timestamp: new Date().toLocaleTimeString()
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const toggleMic = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      try {
        playJarvisSound('beep');
        setIsListening(true);
        recognitionRef.current?.start();
        addLog('Microphone listening active...');
      } catch (e) {
        setIsListening(false);
        alert('Reconhecimento de voz não suportado neste navegador. Use os botões de atalho abaixo!');
      }
    }
  };

  const handleSimulateClap = () => {
    playJarvisSound('clap');
    setClapCount((prev) => prev + 1);
    addLog('[CLAP_TRIGGER] Double-clap sound burst detected!');

    setTimeout(() => {
      setShowModeActive(true);
      playJarvisSound('online');
      addLog('[SHOW_MODE] J.A.R.V.I.S. Show Mode Launched!');

      const modeMsg: ChatMessage = {
        id: Date.now().toString(),
        sender: 'jarvis',
        text: '👏 👏 Ativação por palmas detectada! Executando jarvis-show. Tocando áudio de abertura e estendendo interface visual para telas primária e secundária.',
        timestamp: new Date().toLocaleTimeString(),
        mode: 'show'
      };
      setMessages((prev) => [...prev, modeMsg]);

      if (ttsEnabled) {
        speakJarvisSpeech('Ativação por palma confirmada, senhor! Inicializando telas do Jarvis Show!');
      }
    }, 400);
  };

  return (
    <div className="space-y-6">
      {/* HUD Visual Banner Header */}
      <div className="relative overflow-hidden rounded-2xl bg-[#050506] border border-white/10 p-6 shadow-2xl">
        {/* Background Radial Glow */}
        <div className="absolute -top-12 -left-12 w-80 h-80 bg-orange-500/10 rounded-full blur-[90px] pointer-events-none" />
        <div className="absolute -bottom-12 -right-12 w-80 h-80 bg-orange-500/10 rounded-full blur-[90px] pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          {/* Arc Reactor & Central Visualization */}
          <div className="flex flex-col items-center justify-center text-center md:col-span-1">
            <div
              onClick={handleSimulateClap}
              title="Clique para Simular 2 Palmas (Modo Show)"
              className="group cursor-pointer relative flex items-center justify-center w-36 h-36 rounded-full bg-white/[0.02] border border-orange-500/30 shadow-[0_0_35px_rgba(249,115,22,0.3)] transition-all hover:scale-105 active:scale-95"
            >
              {/* Outer spinning rings */}
              <div className="absolute inset-1 rounded-full border border-dashed border-orange-500/30 animate-[spin_12s_linear_infinite]" />
              <div className="absolute inset-3 rounded-full border border-white/10 animate-[spin_8s_linear_infinite_reverse]" />

              {/* Central Waveform / Arc Core */}
              <div className="w-16 h-16 rounded-full bg-orange-500/20 border border-orange-500 flex items-center justify-center shadow-[0_0_20px_rgba(249,115,22,0.8)] group-hover:bg-orange-500/40 transition-all">
                <Zap className="w-8 h-8 text-orange-400 animate-pulse" />
              </div>

              {/* Floating Status Ring Text */}
              <span className="absolute -bottom-2 px-3 py-0.5 rounded-full bg-black border border-orange-500 text-[10px] font-mono font-bold text-orange-400 uppercase tracking-widest shadow-md">
                CLAP: 2x CLICK
              </span>
            </div>
            <p className="text-[11px] text-gray-400 mt-3 font-mono uppercase tracking-wider">
              [ Clique no Reator para Simular Palmas ]
            </p>
          </div>

          {/* System Metrics HUD Panel */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <span className="text-xs font-mono text-orange-400 uppercase tracking-[0.2em] flex items-center gap-2">
                <Radio className="w-4 h-4 text-orange-500 animate-ping" />
                STATUS TÁTICO - OPENJARVIS STANFORD
              </span>
              <span className="text-[10px] font-mono text-green-400 bg-green-500/10 px-2 py-0.5 rounded border border-green-500/30 font-bold tracking-widest uppercase">
                STABLE : ONLINE
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
              <div className="bg-white/[0.03] p-2.5 rounded-xl border border-white/10">
                <span className="text-gray-500 block text-[9px] uppercase tracking-wider">CÉREBRO IA</span>
                <span className="text-orange-400 font-bold block truncate mt-0.5">
                  {ollamaOnline ? 'Ollama Qwen3.5 2B' : 'Gemini 3.6 Flash'}
                </span>
              </div>

              <div className="bg-white/[0.03] p-2.5 rounded-xl border border-white/10">
                <span className="text-gray-500 block text-[9px] uppercase tracking-wider">ESCUTA (STT)</span>
                <span className="text-green-400 font-bold block mt-0.5">faster-whisper</span>
              </div>

              <div className="bg-white/[0.03] p-2.5 rounded-xl border border-white/10">
                <span className="text-gray-500 block text-[9px] uppercase tracking-wider">SÍNTESE (TTS)</span>
                <span className="text-white font-bold block mt-0.5">Kokoro (pf_dora)</span>
              </div>

              <div className="bg-white/[0.03] p-2.5 rounded-xl border border-white/10">
                <span className="text-gray-500 block text-[9px] uppercase tracking-wider">EXIBIÇÃO</span>
                <span className="text-orange-400 font-bold block mt-0.5">
                  {showModeActive ? 'Modo Show Ativo' : 'Aguardando Palma'}
                </span>
              </div>
            </div>

            {/* Quick Action Simulator Toolbar */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                onClick={handleSimulateClap}
                className="px-3.5 py-1.5 rounded-full bg-orange-500 text-black font-mono text-[11px] font-bold uppercase tracking-widest shadow-[0_0_15px_rgba(249,115,22,0.5)] hover:bg-orange-400 transition-all flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Simular 2 Palmas (jarvis-show)
              </button>

              <button
                onClick={() => setTtsEnabled(!ttsEnabled)}
                className={`px-3.5 py-1.5 rounded-full font-mono text-[11px] font-bold uppercase tracking-widest transition-all flex items-center gap-1.5 border ${
                  ttsEnabled
                    ? 'bg-white/10 text-white border-white/20'
                    : 'bg-black text-gray-500 border-white/10'
                }`}
              >
                {ttsEnabled ? <Volume2 className="w-3.5 h-3.5 text-orange-400" /> : <VolumeX className="w-3.5 h-3.5" />}
                Voz PT-BR: {ttsEnabled ? 'Ativada' : 'Muda'}
              </button>

              <button
                onClick={() => {
                  setMessages([
                    {
                      id: Date.now().toString(),
                      sender: 'jarvis',
                      text: 'Terminal reinicializado, senhor. Sistemas prontos.',
                      timestamp: new Date().toLocaleTimeString()
                    }
                  ]);
                  setShowModeActive(false);
                }}
                className="px-3.5 py-1.5 rounded-full bg-white/[0.05] hover:bg-white/10 text-gray-300 border border-white/10 font-mono text-[11px] uppercase tracking-wider transition-all flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Limpar Log
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Interactive Grid: Chat & Terminal Console */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Jarvis Interactive Voice & Text Console */}
        <div className="lg:col-span-2 flex flex-col h-[520px] bg-[#050506] border border-white/10 rounded-2xl p-5 shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-orange-500" />
              <span className="font-mono text-xs font-bold text-gray-200 uppercase tracking-widest">
                CONSOLE DE COMANDOS J.A.R.V.I.S.
              </span>
            </div>
            <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider flex items-center gap-1">
              <Activity className="w-3.5 h-3.5 text-green-400 animate-pulse" />
              100% Local / Free Stack
            </span>
          </div>

          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-thumb-white/10">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div className="flex items-center gap-1.5 text-[10px] font-mono text-gray-500 uppercase tracking-wider mb-1">
                  <span>
                    {msg.sender === 'user'
                      ? 'USUÁRIO'
                      : msg.sender === 'jarvis'
                      ? 'J.A.R.V.I.S.'
                      : 'SISTEMA'}
                  </span>
                  <span>•</span>
                  <span>{msg.timestamp}</span>
                </div>

                <div
                  className={`p-3.5 rounded-xl max-w-[85%] font-sans text-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-orange-500/15 text-orange-200 border border-orange-500/40 rounded-br-none shadow-[0_0_15px_rgba(249,115,22,0.15)]'
                      : msg.sender === 'jarvis'
                      ? 'bg-white/[0.04] text-gray-100 border border-white/10 rounded-bl-none'
                      : 'bg-orange-950/20 text-orange-300 border border-orange-500/30 font-mono text-xs w-full text-center'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-xs font-mono text-orange-400 bg-white/[0.03] p-3 rounded-xl border border-orange-500/30 animate-pulse">
                <Cpu className="w-4 h-4 animate-spin text-orange-500" />
                J.A.R.V.I.S. está processando a resposta via Ollama local...
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Preset Voice Shortcut Suggestions */}
          <div className="my-3 flex flex-wrap gap-1.5 border-t border-white/10 pt-2.5">
            <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider flex items-center gap-1 mr-1">
              Atalhos:
            </span>
            <button
              onClick={() => handleSendMessage('Jarvis, qual o status completo do meu assistente local?')}
              className="px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-white/10 text-gray-300 text-xs font-mono border border-white/10 transition-all"
            >
              📊 Status do Sistema
            </button>
            <button
              onClick={() => handleSendMessage('Jarvis, como funciona o OpenJarvis do Stanford?')}
              className="px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-white/10 text-gray-300 text-xs font-mono border border-white/10 transition-all"
            >
              🎓 O que é OpenJarvis?
            </button>
            <button
              onClick={() => handleSendMessage('Jarvis, como ativo o modo show batendo palmas 2 vezes?')}
              className="px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-white/10 text-gray-300 text-xs font-mono border border-white/10 transition-all"
            >
              👏 Modo Palmas (2x)
            </button>
          </div>

          {/* Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2 bg-white/[0.04] p-2 rounded-2xl border border-white/10"
          >
            <button
              type="button"
              onClick={toggleMic}
              title={isListening ? 'Parar microfone' : 'Falar via microfone (PT-BR)'}
              className={`p-2.5 rounded-xl font-mono transition-all ${
                isListening
                  ? 'bg-rose-600 text-white animate-pulse shadow-[0_0_15px_rgba(225,29,72,0.5)]'
                  : 'bg-white/10 text-orange-400 hover:bg-white/20'
              }`}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            <input
              type="text"
              value={inputPrompt}
              onChange={(e) => setInputPrompt(e.target.value)}
              placeholder={
                isListening
                  ? 'Escutando sua voz em português...'
                  : 'Digite um comando para o Ollama ou Jarvis...'
              }
              className="flex-1 bg-transparent border-none text-white placeholder-gray-500 text-xs focus:outline-none font-sans"
            />

            <button
              type="submit"
              disabled={loading || !inputPrompt.trim()}
              className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-400 disabled:opacity-30 text-black font-mono text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1 uppercase tracking-wider"
            >
              <span>Execute</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>

        {/* Right 1 Col: Live OpenJarvis Terminal Stream */}
        <div className="flex flex-col h-[520px] bg-[#050506] border border-white/10 rounded-2xl p-5 shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
            <div className="flex items-center gap-2">
              <TerminalIcon className="w-4 h-4 text-green-400" />
              <span className="font-mono text-xs font-bold text-gray-300 uppercase tracking-widest">
                TERMINAL OPENJARVIS
              </span>
            </div>
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          </div>

          <div className="flex-1 bg-black rounded-xl p-3.5 font-mono text-[10px] text-green-500/90 overflow-y-auto space-y-1.5 border border-white/10 leading-relaxed">
            <div className="text-white/40 mb-2">$ tail -f /var/log/openjarvis.log</div>
            {terminalLogs.map((log, index) => (
              <div key={index} className="flex items-start gap-1.5">
                <span className="text-orange-500 select-none">&gt;</span>
                <span className="break-all">{log}</span>
              </div>
            ))}
          </div>

          {/* Quick CLI commands help */}
          <div className="mt-3 p-3 bg-white/[0.03] rounded-xl border border-white/10 text-xs font-mono text-gray-400 space-y-1">
            <div className="text-orange-400 font-bold mb-1 text-[10px] uppercase tracking-wider">
              Comandos de Terminal Reais:
            </div>
            <p className="truncate">
              <code className="text-green-400">uv run jarvis</code> - Chat terminal
            </p>
            <p className="truncate">
              <code className="text-green-400">jarvis-voz</code> - Voz (STT+TTS)
            </p>
            <p className="truncate">
              <code className="text-green-400">jarvis-show</code> - Modo Palma (2x)
            </p>
            <p className="truncate">
              <code className="text-green-400">uv run jarvis doctor</code> - Diagnóstico
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
