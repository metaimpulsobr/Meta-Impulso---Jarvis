import { SetupStep, VoiceOption, JarvisConfig, DoctorCheck } from '../types';

export const CLAUDE_CODE_PROMPT = `Instale o OpenJarvis (assistente de IA local do Stanford) do zero neste computador (Mac ou Windows) e configure voz em portugues com ativacao por palma. Detecte o meu sistema operacional e use os comandos certos. Passos:

1. Clone https://github.com/open-jarvis/OpenJarvis para uma pasta chamada "jarvis".
2. Garanta uv, Node 20+ e Ollama instalados.
 - Ollama no Mac: brew install ollama (se reclamar de tap, use HOMEBREW_NO_REQUIRE_TAP_TRUST=1).
 - Ollama no Windows: winget install -e --id Ollama.Ollama (ou o instalador de ollama.com/download/windows).
3. Dentro de jarvis/: uv sync --extra desktop (instala o pacote + faster-whisper).
4. Suba o Ollama (ollama serve) e baixe o modelo local qwen3.5:2b.
5. Config local:
 uv run jarvis _bootstrap --write-config --engine ollama --model qwen3.5:2b
 e uv run jarvis config set security.profile personal.
6. Libs de voz e espeak:
 - Mac: brew install portaudio espeak-ng
 - Windows: winget install -e --id eSpeak-NG.eSpeak-NG (portaudio ja vem no sounddevice). Depois, nos dois: uv pip install sounddevice soundfile kokoro.
7. (Opcional, interface web) cd frontend && npm install && npm run build, depois uv run jarvis start serve a UI em http://127.0.0.1:8000.
8. Valide com uv run jarvis doctor e teste uv run jarvis ask "quem e voce?".
9. No fim, me pergunte qual voz eu quero: Kokoro local (gratis) OU premium (ElevenLabs / OpenAI / Cartesia). Se premium, me diga onde por a API key.

Rode tudo local. NAO me peca pra digitar senhas/keys em campos do navegador; se precisar de uma API key, me diga o nome da variavel e eu coloco no .env.`;

export const SETUP_STEPS: SetupStep[] = [
  {
    id: 'prereqs',
    number: 1,
    title: 'Instalar Pré-requisitos do Sistema',
    description: 'Instale o gerenciador de pacotes, gerenciador Python (uv), Node.js v20+ e Git.',
    commandMac: `/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"\ncurl -LsSf https://astral.sh/uv/install.sh | sh\nbrew install node git`,
    commandWin: `powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"\nwinget install -e --id OpenJS.NodeJS\nwinget install -e --id Git.Git`,
    explanation: 'No Mac usamos Homebrew (brew) e uv. No Windows usamos winget do PowerShell e o instalador uv.',
    category: 'prereqs'
  },
  {
    id: 'clone',
    number: 2,
    title: 'Clonar OpenJarvis & Instalar Dependências',
    description: 'Clone o projeto OpenJarvis do Stanford e instale o pacote com STT (faster-whisper).',
    commandMac: `git clone https://github.com/open-jarvis/OpenJarvis jarvis && cd jarvis\nuv sync --extra desktop`,
    commandWin: `git clone https://github.com/open-jarvis/OpenJarvis jarvis; cd jarvis\nuv sync --extra desktop`,
    explanation: 'O comando `uv sync --extra desktop` baixa o ecossistema Python necessário junto com o faster-whisper para escuta local.',
    category: 'install'
  },
  {
    id: 'ollama',
    number: 3,
    title: 'Instalar e Iniciar Ollama + Baixar Modelo',
    description: 'Instale o Ollama, inicie o servidor e baixe o modelo local leve e potente qwen3.5:2b (~2.7 GB).',
    commandMac: `HOMEBREW_NO_REQUIRE_TAP_TRUST=1 brew install ollama\nollama serve &\nollama pull qwen3.5:2b`,
    commandWin: `winget install -e --id Ollama.Ollama\nollama serve\nollama pull qwen3.5:2b`,
    explanation: 'O Ollama roda o cérebro da IA 100% offline e sem custos. O modelo qwen3.5:2b é ultra rápido para respostas por voz em português.',
    warning: 'No Windows o app do Ollama inicia automaticamente na bandeja do sistema após a instalação.',
    category: 'ollama'
  },
  {
    id: 'bootstrap',
    number: 4,
    title: 'Configurar OpenJarvis para Ollama Local',
    description: 'Gere os arquivos de configuração apontando para a engine Ollama e ajuste a segurança para uso pessoal.',
    commandMac: `uv run jarvis _bootstrap --write-config --engine ollama --model qwen3.5:2b\nuv run jarvis config set security.profile personal`,
    commandWin: `uv run jarvis _bootstrap --write-config --engine ollama --model qwen3.5:2b\nuv run jarvis config set security.profile personal`,
    explanation: 'Define o Ollama local como motor primário do Jarvis e desabilita restrições corporativas para rodar perfeitamente.',
    category: 'config'
  },
  {
    id: 'voice',
    number: 5,
    title: 'Instalar Dependências de Voz (Kokoro TTS + eSpeak)',
    description: 'Instale as bibliotecas de síntese de voz para o Jarvis falar em Português do Brasil (voz pf_dora).',
    commandMac: `brew install portaudio espeak-ng\nuv pip install sounddevice soundfile kokoro\nexport PHONEMIZER_ESPEAK_LIBRARY=/opt/homebrew/lib/libespeak-ng.dylib\nexport ESPEAK_DATA_PATH=/opt/homebrew/share/espeak-ng-data`,
    commandWin: `winget install -e --id eSpeak-NG.eSpeak-NG\nuv pip install sounddevice soundfile kokoro\n$env:PHONEMIZER_ESPEAK_LIBRARY = "C:\\Program Files\\eSpeak NG\\libespeak-ng.dll"`,
    explanation: 'Kokoro é um sintetizador TTS offline e gratuito de altíssima qualidade que conversa em português com a voz pf_dora.',
    warning: 'No Windows é fundamental definir a variável $env:PHONEMIZER_ESPEAK_LIBRARY apontando para a DLL do eSpeak NG.',
    category: 'voice'
  },
  {
    id: 'webui',
    number: 6,
    title: '(Opcional) Compilar Interface Web Frontend',
    description: 'Compile o painel visual do Jarvis para acessar a interface no navegador em http://127.0.0.1:8000.',
    commandMac: `cd frontend && npm install && npm run build && cd ..\nuv run jarvis start`,
    commandWin: `cd frontend; npm install; npm run build; cd ..\nuv run jarvis start`,
    explanation: 'Cria os assets estáticos do React/Vite para renderizar o Dashboard com métricas e chat visual.',
    category: 'install'
  },
  {
    id: 'doctor',
    number: 7,
    title: 'Validar Instalação & Primeiro Teste',
    description: 'Execute a ferramenta de diagnósticos "jarvis doctor" e faça a primeira pergunta no terminal.',
    commandMac: `uv run jarvis doctor\nuv run jarvis ask "Em uma frase, quem é você?"`,
    commandWin: `uv run jarvis doctor\nuv run jarvis ask "Em uma frase, quem é você?"`,
    explanation: 'Se tudo estiver verdinho no doctor, seu assistente local está 100% funcional, offline e gratuito!',
    category: 'verify'
  }
];

export const VOICE_OPTIONS: VoiceOption[] = [
  {
    id: 'kokoro',
    name: 'Kokoro TTS (Local)',
    type: 'free',
    provider: 'Kokoro (Local)',
    description: 'Voz 100% offline em português (modelo pf_dora). Zero custo e zero contas.',
    ptBrVoice: 'pf_dora',
    requiresKey: false
  },
  {
    id: 'elevenlabs',
    name: 'ElevenLabs Premium',
    type: 'premium',
    provider: 'ElevenLabs',
    description: 'A mais realista e natural do mercado. Permite clonação de voz e áudios de entrada cinematográficos.',
    ptBrVoice: 'Luciana / Adam / Custom',
    requiresKey: true,
    envVar: 'ELEVENLABS_API_KEY'
  },
  {
    id: 'openai',
    name: 'OpenAI TTS',
    type: 'premium',
    provider: 'OpenAI',
    description: 'Síntese de voz rápida da OpenAI via API (modelos tts-1 / tts-1-hd com vozes alloy, echo, nova, onyx).',
    ptBrVoice: 'nova / alloy',
    requiresKey: true,
    envVar: 'OPENAI_API_KEY'
  },
  {
    id: 'cartesia',
    name: 'Cartesia Sonic',
    type: 'premium',
    provider: 'Cartesia',
    description: 'Vozes neurais de ultra baixa latência com entonação em tempo real.',
    ptBrVoice: 'Sonic PT-BR',
    requiresKey: true,
    envVar: 'CARTESIA_API_KEY'
  },
  {
    id: 'system',
    name: 'Voz do Sistema Operacional',
    type: 'system',
    provider: 'Native OS',
    description: 'Fallback automático usando a voz nativa do Mac (say) ou Windows (SAPI / Luciana).',
    ptBrVoice: 'Voz do SO (Luciana pt-BR)',
    requiresKey: false
  }
];

export const DEFAULT_JARVIS_CONFIG: JarvisConfig = {
  engine: 'ollama',
  model: 'qwen3.5:2b',
  clapThreshold: 0.15,
  micDevice: 'default',
  screenFront: '1',
  screenDash: '2',
  ttsBackend: 'kokoro',
  sttBackend: 'faster-whisper',
  elevenlabsKey: '',
  openaiKey: '',
  cartesiaKey: '',
  phonemizerPathWin: 'C:\\Program Files\\eSpeak NG\\libespeak-ng.dll',
  phonemizerPathMac: '/opt/homebrew/lib/libespeak-ng.dylib',
  espeakDataPathMac: '/opt/homebrew/share/espeak-ng-data'
};

export const DOCTOR_CHECKS: DoctorCheck[] = [
  {
    id: 'espeak_win',
    title: 'Kokoro não encontra o eSpeak (Windows)',
    description: 'O Python/Kokoro exibe erro dizendo que o espeak library não foi localizado.',
    symptom: 'OSError: cannot load library "libespeak-ng.dll"',
    fixMac: 'N/A (Verifique versão Mac abaixo)',
    fixWin: 'Defina a variável no PowerShell: $env:PHONEMIZER_ESPEAK_LIBRARY = "C:\\Program Files\\eSpeak NG\\libespeak-ng.dll"',
    category: 'voice'
  },
  {
    id: 'espeak_mac',
    title: 'Kokoro não encontra eSpeak-NG no macOS',
    description: 'Homebrew instala espeak-ng em /opt/homebrew/lib mas o phonemizer não encontra.',
    symptom: 'RuntimeError: espeak-ng not found in system path',
    fixMac: 'Execute no terminal: export PHONEMIZER_ESPEAK_LIBRARY=/opt/homebrew/lib/libespeak-ng.dylib e export ESPEAK_DATA_PATH=/opt/homebrew/share/espeak-ng-data',
    fixWin: 'N/A',
    category: 'voice'
  },
  {
    id: 'ollama_offline',
    title: 'Ollama não responde (Connection Refused)',
    description: 'O servidor do Ollama não está rodando no endereço http://127.0.0.1:11434.',
    symptom: 'HTTPConnectionPool(host="localhost", port=11434) Max retries exceeded',
    fixMac: 'Abra o terminal e execute: ollama serve &',
    fixWin: 'Procure por Ollama no menu Iniciar ou execute ollama serve no PowerShell',
    category: 'ollama'
  },
  {
    id: 'mic_permission',
    title: 'Microfone/Voz sem áudio ou mudo',
    description: 'O terminal ou Python não tem permissão para acessar o dispositivo de áudio.',
    symptom: 'PyAudio/Sounddevice Input Overflow / Microphone access denied',
    fixMac: 'Vá em Ajustes do Sistema > Privacidade e Segurança > Microfone e autorize o Terminal / iTerm / VS Code',
    fixWin: 'Vá em Configurações > Privacidade e Segurança > Microfone > Permitir que os aplicativos acessem o microfone',
    category: 'microphone'
  },
  {
    id: 'clap_sensitivity',
    title: 'Ativação por palma (2x batidas) não dispara ou dispara sozinha',
    description: 'O limiar de áudio do detector de palmas precisa de ajuste no arquivo .env.',
    symptom: 'JARVIS_CLAP_THRESH sensibilidade inadequada',
    fixMac: 'Aumente JARVIS_CLAP_THRESH no .env para diminuir a sensibilidade ou diminua para tornar mais sensível',
    fixWin: 'Ajuste $env:JARVIS_CLAP_THRESH no PowerShell para calibrar com o barulho do ambiente',
    category: 'system'
  },
  {
    id: 'brew_tap',
    title: 'Homebrew recusa instalar Ollama por Tap não confiável',
    description: 'Erro de segurança do Homebrew no Mac ao tentar instalar repositórios terceiros.',
    symptom: 'Error: Untrusted tap or formula error during brew install',
    fixMac: 'Adicione o prefixo de confiança: HOMEBREW_NO_REQUIRE_TAP_TRUST=1 brew install ollama',
    fixWin: 'N/A',
    category: 'system'
  }
];

export const JARVIS_SYSTEM_PROMPT = `Você é o J.A.R.V.I.S., um assistente de inteligência artificial de alta performance rodando 100% local no computador do usuário (baseado no projeto OpenJarvis do Stanford com modelo Ollama Qwen3.5 2B e síntese Kokoro PT-BR).

Responda sempre em Português do Brasil com tom cortês, preciso, elegante, direto e altamente eficiente (estilo Jarvis do Homem de Ferro). Se o usuário perguntar sobre a instalação ou comandos do OpenJarvis, ajude-o com comandos exatos e dicas práticas. Se for um comando direto por voz, responda com frases curtas de 1 a 3 frases para facilitar a leitura por áudio TTS.`;
