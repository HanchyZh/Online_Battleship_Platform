'use client';

import React, { useState } from 'react';
import { AISuggestion } from '@battleship/shared';
import AiProviderSelector from './AiProviderSelector';
import { AiProvider } from '@/lib/api/game';

/**
 * AI Suggestion Panel Component
 * Reference: AiSuggestionPanel.tsx from SpringBoot version
 */

interface AiSuggestionPanelProps {
  suggestion: AISuggestion | null;
  onRequest: (provider?: AiProvider) => void;
  onApply: () => void;
  disabled: boolean;
}

const AiSuggestionPanel: React.FC<AiSuggestionPanelProps> = ({
  suggestion,
  onRequest,
  onApply,
  disabled,
}) => {
  const [selectedProvider, setSelectedProvider] = useState<AiProvider | undefined>(undefined);

  const handleProviderChange = (provider: AiProvider) => {
    setSelectedProvider(provider);
    console.log(`[AI Panel] Provider changed to: ${provider}`);
  };

  const handleRequestClick = () => {
    onRequest(selectedProvider);
  };

  return (
    <div className="card bg-gradient-to-br from-purple-50 to-blue-50 border-2 border-purple-200">
      <h3 className="text-2xl font-bold mb-4 text-center text-purple-800">
        🤖 AI 助手
      </h3>

      {/* AI Provider Selector */}
      <AiProviderSelector 
        onProviderChange={handleProviderChange}
        disabled={disabled}
      />

      {!suggestion ? (
        <div className="text-center mt-4">
          <p className="text-gray-700 mb-4">
            请求AI提供攻击建议
          </p>
          <button
            onClick={handleRequestClick}
            disabled={disabled}
            className="btn btn-primary px-8 py-3"
          >
            🎯 获取AI建议
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {suggestion.detail?.target ? (
            <>
              <div className="bg-white p-4 rounded-lg border border-gray-300">
                <p className="text-lg mb-2">
                  <span className="font-semibold">Target:</span>{' '}
                  <strong className="text-blue-600">
                    Row {suggestion.detail.target.r}, Column {suggestion.detail.target.c}
                  </strong>
                </p>
                <p className="text-lg">
                  <span className="font-semibold">Confidence:</span>{' '}
                  <span className="text-green-600 font-bold">
                    {(suggestion.confidence * 100).toFixed(0)}%
                  </span>
                </p>
                {suggestion.source && (
                  <p className="text-sm text-gray-600 mt-2">
                    Source: {suggestion.source}
                  </p>
                )}
              </div>

              {/* Full suggestion details */}
              {suggestion.fullSuggestion && (
                <div className="bg-gray-50 p-4 rounded-lg text-sm space-y-2">
                  <div>
                    <strong className="text-purple-700">Offense:</strong>
                    <p className="text-gray-700">{suggestion.fullSuggestion.offense.reasoning}</p>
                  </div>
                  <div>
                    <strong className="text-purple-700">Defense:</strong>
                    <p className="text-gray-700">{suggestion.fullSuggestion.defense.reasoning}</p>
                  </div>
                  <div>
                    <strong className="text-purple-700">Strategy:</strong>{' '}
                    <span className="text-gray-700">{suggestion.fullSuggestion.overallStrategy}</span>
                  </div>
                </div>
              )}

              <div className="flex gap-4">
                <button
                  onClick={onApply}
                  disabled={disabled}
                  className="flex-1 btn btn-primary py-3"
                >
                  ⚔️ 应用建议
                </button>
                <button
                  onClick={handleRequestClick}
                  disabled={disabled}
                  className="flex-1 btn btn-secondary py-3"
                >
                  🔄 获取新建议
                </button>
              </div>
            </>
          ) : (
            <div className="text-center">
              <p className="text-red-600 mb-4">无效的建议格式</p>
              <button onClick={handleRequestClick} disabled={disabled} className="btn btn-secondary">
                重试
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default React.memo(AiSuggestionPanel);


