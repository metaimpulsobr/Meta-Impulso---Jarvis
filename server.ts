import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini AI Client (Server-Side)
const aiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;

if (aiKey) {
  try {
    aiClient = new GoogleGenAI({
      apiKey: aiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  } catch (err) {
    console.error("Error initializing GoogleGenAI client:", err);
  }
}

// 1. Health check
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
    timestamp: new Date().toISOString(),
  });
});

// 2. Local Ollama detector & model list proxy
app.get("/api/ollama/status", async (_req, res) => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);

    const response = await fetch("http://127.0.0.1:11434/api/tags", {
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      return res.json({
        online: true,
        models: data.models || [],
        url: "http://127.0.0.1:11434",
      });
    } else {
      return res.json({ online: false, models: [], error: `Status ${response.status}` });
    }
  } catch (error: any) {
    return res.json({
      online: false,
      models: [],
      error: error.message || "Ollama server not running on localhost:11434",
    });
  }
});

// 3. Local Ollama chat proxy
app.post("/api/ollama/chat", async (req, res) => {
  const { prompt, model = "qwen3.5:2b" } = req.body;
  try {
    const response = await fetch("http://127.0.0.1:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        prompt: `Você é o J.A.R.V.I.S., um assistente pessoal cortês, conciso e eficiente. Responda em Português do Brasil: ${prompt}`,
        stream: false,
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama returned status ${response.status}`);
    }

    const data = await response.json();
    return res.json({ response: data.response, source: 'ollama_local' });
  } catch (err: any) {
    return res.status(502).json({
      error: "Could not connect to local Ollama server",
      details: err.message,
    });
  }
});

// 4. J.A.R.V.I.S. AI Chat endpoint using Gemini 3.6 Flash
app.post("/api/jarvis/chat", async (req, res) => {
  try {
    const { message, systemPrompt, voiceMode } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "Message string is required." });
    }

    // Default fallback responses in case AI API key is missing or fails
    const fallbackResponses = [
      "Sistemas online, senhor. Todos os núcleos do OpenJarvis, Ollama e síntese Kokoro operando com estabilidade de 100%.",
      "Processando sua solicitação em tempo real. O modelo local Qwen 3.5 2B está pronto para executar novos scripts.",
      "Afirmativo, senhor. Monitorando os níveis de áudio do microfone e aguardando o sinal de palmas duplas para o modo apresentação.",
      "Diagnósticos concluídos. Não foram detectadas anomalias na biblioteca eSpeak NG nem nos conectores do PyAudio."
    ];

    if (!aiClient) {
      const randomIndex = Math.floor(Math.random() * fallbackResponses.length);
      return res.json({
        response: `${fallbackResponses[randomIndex]} (Modo Simulação local ativo - adicione GEMINI_API_KEY no painel de Segredos se desejar respostas dinâmicas adicionais na nuvem)`,
        source: "local_simulation",
      });
    }

    const systemInstruction =
      systemPrompt ||
      `Você é o J.A.R.V.I.S., o assistente inteligente pessoal baseado no OpenJarvis do Stanford (com suporte a Ollama, Kokoro PT-BR e ativação por palma).
      Sua personalidade é extremamente educada, sofisticada, concisa, técnica e elegante (estilo Jarvis do Homem de Ferro).
      Responda SEMPRE em Português do Brasil (pt-BR).
      ${voiceMode ? 'Como a resposta será lida por síntese de voz TTS, mantenha a resposta curta, direta (máximo 2 a 3 frases) e evite formatação markdown excessiva ou caracteres especiais complexos.' : ''}`;

    const geminiResponse = await aiClient.models.generateContent({
      model: "gemini-3.6-flash",
      contents: message,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const replyText = geminiResponse.text || "Sem resposta do sistema Jarvis.";

    return res.json({
      response: replyText,
      source: "gemini_api",
    });
  } catch (error: any) {
    console.error("Error in /api/jarvis/chat:", error);
    return res.status(500).json({
      error: "Falha ao processar solicitação no servidor do Jarvis.",
      details: error.message,
    });
  }
});

// Setup Vite or Static File Serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[OpenJarvis Control Server] Running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
