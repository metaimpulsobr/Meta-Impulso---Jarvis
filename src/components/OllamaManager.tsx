import React, { useState } from 'react';
import { OllamaModelInfo } from '../types';
import {
  HardDrive,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Play,
  Send,
  Terminal,
  Cpu,
  Layers,
  Copy,
  Check
} from 'lucide-react';

interface OllamaManagerProps {
  ollamaOnline: boolean;
  checkingOllama: boolean;
  onRefreshOllama: () => void;
  models: OllamaModelInfo[];
}

export const OllamaManager: React.FC<OllamaManagerProps> = ({
  ollamaOnline,
  checkingOllama,
  onRefreshOllama,
  models
}) => {
  const [selectedModel, setSelectedModel] = useState<string>('qwen3.5:2b');
  const [testPrompt, setTestPrompt] = useState('Em uma frase, se apresente como o assistente J.A.R.V.I.S.');
  const [testResult, setTestResult] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState(false);

  const handleTestOllama = async () => {
    if (!testPrompt.trim() || loading) return;
    setLoading(true);
    setTestResult('');

    try {
      const res = await fetch('/api/ollama/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: testPrompt, model: selectedModel })
      });

      if (!res.ok) {
        throw new Error(`Falha na chamada ao Ollama local (HTTP ${res.status})`);
      }

      const data = await res.json();
      setTestResult(data.response || 'Sem resposta do modelo local.');
    } catch (err: any) {
      setTestResult(`Erro: O Ollama não respondeu no seu PC (http://127.0.0.1:11434). Verifique se você executou "ollama serve" no terminal.`);
    } finally {
      setLoading(false);
    }
  };

  const copyPullCommand = () => {
    navigator.clipboard.writeText(`ollama pull ${selectedModel}`);
    setCopiedCmd(true);
    setTimeout(() => setCopiedCmd(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Banner */}
      <div className="bg-[#050506] border border-white/10 rounded-2xl p-6 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <HardDrive className="w-5 h-5 text-orange-400" />
            <h2 className="text-xl font-light text-white tracking-tight">
              Testador do Ollama Local no seu PC
            </h2>
          </div>
          <p className="text-xs text-gray-400 font-sans">
            Conexão direta com o servidor Ollama rodando localmente em http://127.0.0.1:11434
          </p>
        </div>

        <button
          onClick={onRefreshOllama}
          disabled={checkingOllama}
          className="px-4 py-2 rounded-full bg-orange-500/20 hover:bg-orange-500/30 border border-orange-500/40 text-orange-400 font-mono text-xs font-bold transition-all flex items-center gap-2 shadow-md uppercase tracking-wider"
        >
          <RefreshCw className={`w-4 h-4 ${checkingOllama ? 'animate-spin' : ''}`} />
          {checkingOllama ? 'Verificando...' : 'Rechecar Ollama PC'}
        </button>
      </div>

      {/* Ollama Connection Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Status Card */}
        <div className="md:col-span-1 bg-[#050506] border border-white/10 rounded-2xl p-5 space-y-4 shadow-2xl">
          <div className="border-b border-white/10 pb-3 flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-gray-300 uppercase tracking-widest">
              STATUS DA CONEXÃO
            </span>
            {ollamaOnline ? (
              <span className="text-[10px] font-mono text-green-400 bg-green-500/10 px-2 py-0.5 rounded-full border border-green-500/30 flex items-center gap-1 font-bold uppercase tracking-wider">
                <CheckCircle2 className="w-3.5 h-3.5" /> ONLINE
              </span>
            ) : (
              <span className="text-[10px] font-mono text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded-full border border-orange-500/30 flex items-center gap-1 font-bold uppercase tracking-wider">
                <AlertCircle className="w-3.5 h-3.5" /> OFFLINE
              </span>
            )}
          </div>

          <div className="space-y-3 text-xs font-mono">
            <div>
              <span className="text-gray-500 block text-[10px] uppercase tracking-wider">ENDEREÇO LOCAL:</span>
              <span className="text-white font-bold block">http://127.0.0.1:11434</span>
            </div>

            <div>
              <span className="text-gray-500 block text-[10px] uppercase tracking-wider">MODELO RECOMENDADO:</span>
              <span className="text-orange-400 font-bold block">qwen3.5:2b (~2.7 GB)</span>
            </div>

            <div>
              <span className="text-gray-500 block text-[10px] uppercase tracking-wider">MODELOS DETECTADOS:</span>
              <span className="text-gray-200 font-bold block">
                {models.length > 0 ? `${models.length} modelo(s) no PC` : 'Nenhum ou servidor offline'}
              </span>
            </div>
          </div>

          {!ollamaOnline && (
            <div className="bg-orange-950/20 p-3 rounded-xl border border-orange-500/30 text-xs text-orange-300 space-y-2 font-mono">
              <span className="font-bold block flex items-center gap-1 text-[11px] uppercase tracking-wider">
                <Terminal className="w-3.5 h-3.5 text-orange-400" /> Para iniciar o Ollama:
              </span>
              <code className="bg-black px-2 py-1 rounded border border-white/10 block text-green-400 font-mono text-[11px]">
                ollama serve
              </code>
            </div>
          )}
        </div>

        {/* Interactive Prompt Tester */}
        <div className="md:col-span-2 bg-[#050506] border border-white/10 rounded-2xl p-5 space-y-4 shadow-2xl">
          <div className="border-b border-white/10 pb-3 flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-gray-200 uppercase tracking-widest flex items-center gap-2">
              <Cpu className="w-4 h-4 text-orange-400" />
              TESTAR PROMPT NO MODELO LOCAL OLLAMA
            </span>

            <button
              onClick={copyPullCommand}
              className="text-[10px] font-mono text-orange-400 hover:text-orange-300 bg-orange-500/10 px-2.5 py-1 rounded-full border border-orange-500/30 transition-all flex items-center gap-1 uppercase tracking-wider"
            >
              {copiedCmd ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
              {copiedCmd ? 'Copiado!' : `Copiar "ollama pull ${selectedModel}"`}
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-xs font-mono text-gray-400 uppercase tracking-wider block mb-1">
                Selecione o modelo:
              </label>
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-orange-400"
              >
                <option value="qwen3.5:2b">qwen3.5:2b (Recomendado pelo OpenJarvis Stanford)</option>
                <option value="llama3.2">llama3.2 (Meta Llama 3.2)</option>
                <option value="mistral">mistral (Mistral 7B)</option>
                <option value="gemma2">gemma2 (Google Gemma 2)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-mono text-gray-400 uppercase tracking-wider block mb-1">
                Prompt de teste:
              </label>
              <textarea
                rows={2}
                value={testPrompt}
                onChange={(e) => setTestPrompt(e.target.value)}
                className="w-full bg-white/[0.04] border border-white/10 rounded-xl p-3 text-xs font-sans text-white focus:outline-none focus:border-orange-400"
              />
            </div>

            <button
              onClick={handleTestOllama}
              disabled={loading}
              className="w-full py-2.5 rounded-full bg-orange-500 hover:bg-orange-400 disabled:opacity-50 text-black font-mono text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(249,115,22,0.4)] uppercase tracking-wider"
            >
              <Send className="w-4 h-4" />
              {loading ? 'Enviando ao Ollama...' : 'Enviar Pergunta para Ollama Local'}
            </button>

            {testResult && (
              <div className="p-4 rounded-xl bg-black border border-white/10 text-xs font-sans text-gray-200 leading-relaxed space-y-1">
                <span className="text-[10px] font-mono text-orange-400 font-bold block uppercase tracking-wider">
                  Resposta Gerada pelo Ollama ({selectedModel}):
                </span>
                <p className="font-sans text-gray-300">{testResult}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
