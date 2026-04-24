import { createGroq } from '@ai-sdk/groq';
import { LanguageModelV1 } from 'ai';
import { getModelById, type AIConfig } from '@/lib/ai-models';

// Re-export types for backward compatibility
export type { ApiKey, AIConfig } from '@/lib/ai-models';

/**
 * Initializes an AI client exclusively using Groq based on the provided configuration
 */
export function initializeAIClient(config?: AIConfig, isPro?: boolean): LanguageModelV1 {
  const modelId = config?.model || 'llama-3.3-70b-versatile';
  const modelData = getModelById(modelId);
  const resolvedModelId = modelData?.id || 'llama-3.3-70b-versatile';

  // Retrieve environment key (used as fallback or primary for Pro/Admin)
  const envKey = process.env.GROQ_API_KEY;
  
  // Retrieve user key if they provided one in the settings
  const userKey = config?.apiKeys?.find((k: { service: string, key: string }) => k.service === 'groq')?.key;
  
  // Determine which key to use:
  // If user is Pro, use envKey. Otherwise, try userKey. If userKey is missing, fallback to envKey.
  const apiKey = (isPro ? envKey : userKey) || envKey;

  if (!apiKey) {
    throw new Error('Groq API key is missing. Please add it to your settings or environment variables.');
  }

  // Create and return the Groq SDK client
  return createGroq({
    apiKey,
  })(resolvedModelId) as LanguageModelV1;
}