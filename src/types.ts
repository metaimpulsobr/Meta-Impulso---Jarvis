export type OperatingSystem = 'windows' | 'mac';

export type ActiveTab = 'hud' | 'setup' | 'prompt' | 'config' | 'ollama' | 'doctor';

export interface SetupStep {
  id: string;
  number: number;
  title: string;
  description: string;
  commandMac?: string;
  commandWin?: string;
  explanation: string;
  warning?: string;
  category: 'prereqs' | 'install' | 'ollama' | 'config' | 'voice' | 'verify';
}

export interface VoiceOption {
  id: string;
  name: string;
  type: 'free' | 'premium' | 'system';
  provider: 'Kokoro (Local)' | 'ElevenLabs' | 'OpenAI' | 'Cartesia' | 'Native OS';
  description: string;
  ptBrVoice: string;
  requiresKey: boolean;
  envVar?: string;
}

export interface JarvisConfig {
  engine: string;
  model: string;
  clapThreshold: number;
  micDevice: string;
  screenFront: string;
  screenDash: string;
  ttsBackend: string;
  sttBackend: string;
  elevenlabsKey: string;
  openaiKey: string;
  cartesiaKey: string;
  phonemizerPathWin: string;
  phonemizerPathMac: string;
  espeakDataPathMac: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'jarvis' | 'system';
  text: string;
  timestamp: string;
  audioUrl?: string;
  mode?: 'text' | 'voice' | 'show';
}

export interface DoctorCheck {
  id: string;
  title: string;
  description: string;
  symptom: string;
  fixMac: string;
  fixWin: string;
  category: 'system' | 'ollama' | 'voice' | 'microphone';
}

export interface OllamaModelInfo {
  name: string;
  modified_at?: string;
  size?: number;
  digest?: string;
}
