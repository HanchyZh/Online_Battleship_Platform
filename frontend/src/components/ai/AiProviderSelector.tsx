'use client';

import React, { useState, useEffect } from 'react';
import { AiProvider, gameApi } from '@/lib/api/game';

/**
 * AI Provider Selector Component
 * Allows users to switch between different AI providers
 */

interface AiProviderSelectorProps {
  onProviderChange?: (provider: AiProvider) => void;
  disabled?: boolean;
}

const providerInfo: Record<AiProvider, { name: string; icon: string; description: string }> = {
  local: {
    name: '本地算法',
    icon: '🧠',
    description: '快速启发式算法',
  },
  openai: {
    name: 'OpenAI GPT-4',
    icon: '🤖',
    description: '强大的AI助手',
  },
  deepseek: {
    name: 'DeepSeek',
    icon: '🔮',
    description: '深度思考AI',
  },
};

const AiProviderSelector: React.FC<AiProviderSelectorProps> = ({
  onProviderChange,
  disabled = false,
}) => {
  const [currentProvider, setCurrentProvider] = useState<AiProvider>('local');
  const [loading, setLoading] = useState(false);

  // Load current provider on mount
  useEffect(() => {
    const loadProvider = async () => {
      try {
        const result = await gameApi.getAiProvider();
        setCurrentProvider(result.provider);
      } catch (error) {
        console.error('Failed to load AI provider:', error);
      }
    };

    loadProvider();
  }, []);

  const handleProviderChange = async (provider: AiProvider) => {
    if (disabled || loading) return;

    setLoading(true);
    try {
      await gameApi.setAiProvider(provider);
      setCurrentProvider(provider);
      console.log(`[AI] Provider switched to: ${provider}`);
      
      if (onProviderChange) {
        onProviderChange(provider);
      }
    } catch (error: any) {
      console.error('Failed to switch AI provider:', error);
      const errorMessage = error.response?.data?.message || '切换AI提供商失败';
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-4 rounded-lg border-2 border-indigo-200">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-lg font-bold text-indigo-800">🎯 AI 提供商</h4>
        {loading && <span className="text-sm text-gray-500">切换中...</span>}
      </div>

      <div className="grid grid-cols-3 gap-2">
        {(Object.keys(providerInfo) as AiProvider[]).map((provider) => {
          const info = providerInfo[provider];
          const isActive = currentProvider === provider;
          
          return (
            <button
              key={provider}
              onClick={() => handleProviderChange(provider)}
              disabled={disabled || loading}
              className={`
                relative p-3 rounded-lg border-2 transition-all duration-200
                ${isActive 
                  ? 'border-indigo-500 bg-indigo-100 shadow-lg scale-105' 
                  : 'border-gray-300 bg-white hover:border-indigo-300 hover:bg-indigo-50'
                }
                ${disabled || loading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
              `}
            >
              {/* Active indicator */}
              {isActive && (
                <div className="absolute -top-2 -right-2 w-5 h-5 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
                  <span className="text-white text-xs">✓</span>
                </div>
              )}

              <div className="text-center">
                <div className="text-3xl mb-1">{info.icon}</div>
                <div className={`text-sm font-semibold mb-1 ${isActive ? 'text-indigo-700' : 'text-gray-700'}`}>
                  {info.name}
                </div>
                <div className="text-xs text-gray-500">{info.description}</div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-3 text-xs text-gray-600 text-center">
        当前使用: <span className="font-semibold text-indigo-600">{providerInfo[currentProvider].name}</span>
      </div>
    </div>
  );
};

export default React.memo(AiProviderSelector);

