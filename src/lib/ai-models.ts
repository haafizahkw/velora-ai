/**
 * Centralized AI Model Management
 * This file contains all AI model and provider configurations used throughout the application
 */

import { ServiceName } from './types'

// ========================
// Type Definitions
// ========================

export interface AIProvider {
  id: ServiceName | 'groq'
  name: string
  apiLink: string
  logo?: string
  envKey: string
  sdkInitializer: string
  unstable?: boolean
}

export interface AIModel {
  id: string
  name: string
  provider: ServiceName | 'groq'
  features: {
    isFree?: boolean
    isRecommended?: boolean
    isUnstable?: boolean
    maxTokens?: number
    supportsVision?: boolean
    supportsTools?: boolean
    isPro?: boolean
  }
  availability: {
    requiresApiKey: boolean
    requiresPro: boolean
  }
}

export interface ApiKey {
  service: ServiceName | 'groq'
  key: string
  addedAt: string
}

export interface AIConfig {
  model: string
  apiKeys: ApiKey[]
  customPrompts?: any
}

export interface GroupedModels {
  provider: string
  name: string
  models: AIModel[]
}

// ========================
// Provider Configurations
// ========================

export const PROVIDERS: Record<string, AIProvider> = {
  groq: {
    id: 'groq' as any, // Cast to bypass strict type checking if 'groq' isn't in ServiceName yet
    name: 'Groq',
    apiLink: 'https://console.groq.com/keys',
    logo: '/logos/groq.png',
    envKey: 'GROQ_API_KEY',
    sdkInitializer: 'groq',
    unstable: false
  },
}

// ========================
// Model Configurations
// ========================

export const AI_MODELS: AIModel[] = [
  {
    id: 'llama-3.3-70b-versatile',
    name: 'Llama 3.3 70B',
    provider: 'groq' as any,
    features: {
      isRecommended: true,
      isFree: true,
      maxTokens: 32768,
      supportsVision: false,
      supportsTools: true
    },
    availability: {
      requiresApiKey: true,
      requiresPro: false
    }
  },
  {
    id: 'llama-3.1-8b-instant',
    name: 'Llama 3.1 8B',
    provider: 'groq' as any,
    features: {
      isFree: true,
      maxTokens: 8192,
      supportsVision: false,
      supportsTools: true
    },
    availability: {
      requiresApiKey: true,
      requiresPro: false
    }
  },
  {
    id: 'mixtral-8x7b-32768',
    name: 'Mixtral 8x7b',
    provider: 'groq' as any,
    features: {
      isFree: true,
      maxTokens: 32768,
      supportsVision: false,
      supportsTools: true
    },
    availability: {
      requiresApiKey: true,
      requiresPro: false
    }
  }
]

// ========================
// Default Assignments
// ========================

export const DEFAULT_MODELS = {
  PRO_USER: 'llama-3.3-70b-versatile',
  FREE_USER: 'llama-3.3-70b-versatile'
} as const

export const MODEL_DESIGNATIONS = {
  FAST_CHEAP: 'llama-3.1-8b-instant',
  FAST_CHEAP_FREE: 'llama-3.1-8b-instant',
  FRONTIER: 'llama-3.3-70b-versatile',
  FRONTIER_ALT: 'mixtral-8x7b-32768',
  BALANCED: 'mixtral-8x7b-32768',
  VISION: 'llama-3.3-70b-versatile',
  DEFAULT_PRO: 'llama-3.3-70b-versatile',
  DEFAULT_FREE: 'llama-3.3-70b-versatile'
} as const

export type ModelDesignation = keyof typeof MODEL_DESIGNATIONS

// ========================
// Utility Functions
// ========================

export function getProvidersArray(): AIProvider[] {
  return Object.values(PROVIDERS)
}

export function getModelById(id: string): AIModel | undefined {
  return AI_MODELS.find(model => model.id === id)
}

export function getProviderById(id: string): AIProvider | undefined {
  return PROVIDERS[id]
}

export function getProviderForModel(modelId: string): AIProvider | undefined {
  const model = getModelById(modelId)
  if (!model) return undefined
  return getProviderById(model.provider as string)
}

export function isModelAvailable(
  modelId: string,
  isPro: boolean,
  apiKeys: ApiKey[]
): boolean {
  if (isPro) return true
  const model = getModelById(modelId)
  if (!model) return false
  if (model.features.isFree) return true
  return apiKeys.some(key => key.service === model.provider)
}

export function getDefaultModel(isPro: boolean): string {
  return isPro ? DEFAULT_MODELS.PRO_USER : DEFAULT_MODELS.FREE_USER
}

/**
 * Group models by provider for display
 */
export function groupModelsByProvider(): GroupedModels[] {
  const providerOrder = ['groq']
  const grouped = new Map<string, AIModel[]>()

  // Group models by provider
  AI_MODELS.forEach(model => {
    const providerStr = model.provider as string
    if (!grouped.has(providerStr)) {
      grouped.set(providerStr, [])
    }
    grouped.get(providerStr)!.push(model)
  })

  // Return in ordered format
  return providerOrder
    .map(providerId => {
      const provider = getProviderById(providerId)
      if (!provider) return null
      
      return {
        provider: providerId,
        name: provider.name,
        models: grouped.get(providerId) || []
      }
    })
    .filter((group): group is GroupedModels => group !== null && group.models.length > 0)
}

/**
 * Get selectable models for a user
 */
export function getSelectableModels(isPro: boolean, apiKeys: ApiKey[]): AIModel[] {
  return AI_MODELS.filter(model => isModelAvailable(model.id, isPro, apiKeys))
}

/**
 * Determine which SDK to use for a model
 */
export function getModelSDK(modelId: string): string {
  const provider = getProviderForModel(modelId)
  return provider ? provider.sdkInitializer : 'groq'
}