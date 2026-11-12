export type SupportedLlmProvider = string;

export interface ProviderPreset {
  provider: string;
  name: string;
  baseUrl: string;
  placeholder: string;
  modelHint: string;
  docsUrl?: string;
}

export const PROVIDER_PRESETS: ProviderPreset[] = [
  {
    provider: "openai",
    name: "OpenAI",
    baseUrl: "https://api.openai.com/v1",
    placeholder: "sk-proj-...",
    modelHint: "gpt-4o-mini",
    docsUrl: "https://platform.openai.com/api-keys",
  },
  {
    provider: "anthropic",
    name: "Anthropic",
    baseUrl: "https://api.anthropic.com/v1",
    placeholder: "sk-ant-...",
    modelHint: "claude-3-7-sonnet-20250219",
    docsUrl: "https://console.anthropic.com/settings/keys",
  },
  {
    provider: "google",
    name: "Google Gemini",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta",
    placeholder: "AIzaSy...",
    modelHint: "gemini-2.5-flash",
    docsUrl: "https://aistudio.google.com/app/apikey",
  },
  {
    provider: "openrouter",
    name: "OpenRouter",
    baseUrl: "https://openrouter.ai/api/v1",
    placeholder: "sk-or-v1-...",
    modelHint: "openai/gpt-4o-mini",
    docsUrl: "https://openrouter.ai/settings/keys",
  },
  {
    provider: "deepseek",
    name: "DeepSeek",
    baseUrl: "https://api.deepseek.com/v1",
    placeholder: "sk-...",
    modelHint: "deepseek-chat",
    docsUrl: "https://platform.deepseek.com/api_keys",
  },
  {
    provider: "groq",
    name: "Groq",
    baseUrl: "https://api.groq.com/openai/v1",
    placeholder: "gsk_...",
    modelHint: "llama-3.3-70b-versatile",
    docsUrl: "https://console.groq.com/keys",
  },
  {
    provider: "xai",
    name: "xAI Grok",
    baseUrl: "https://api.x.ai/v1",
    placeholder: "xai-...",
    modelHint: "grok-2-latest",
    docsUrl: "https://console.x.ai/",
  },
  {
    provider: "ollama",
    name: "Ollama (Local)",
    baseUrl: "http://localhost:11434/v1",
    placeholder: "Optional for local Ollama",
    modelHint: "llama3.2",
  },
  {
    provider: "azure",
    name: "Azure AI Foundry",
    baseUrl: "https://your-resource.services.ai.azure.com/openai/v1",
    placeholder: "Azure API key",
    modelHint: "your-deployment-name",
  },
];

export interface ProviderKeyMeta {
  provider: string;
  name: string;
  description: string;
  docsUrl: string;
  placeholder: string;
  envFallbackName: string;
}

export const LLM_PROVIDERS: ProviderKeyMeta[] = PROVIDER_PRESETS.filter(
  (p) => p.docsUrl,
).map((p) => ({
  provider: p.provider,
  name: p.name,
  description: p.baseUrl,
  docsUrl: p.docsUrl ?? "",
  placeholder: p.placeholder,
  envFallbackName: `${p.provider.toUpperCase()}_API_KEY`,
}));

export interface ConfiguredKeyInfo {
  provider: string;
  displayName?: string | null;
  baseUrl?: string | null;
  defaultModel?: string | null;
  keyHint?: string;
  updatedAt?: string | Date;
}

export interface FetchedModelOption {
  id: string;
  displayName: string;
}
