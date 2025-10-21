'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth.store';
import { useGameStore } from '@/stores/game.store';
import { gameApi } from '@/lib/api/game';
import { getSocket } from '@/lib/socket/socket-client';
import { useSocket } from '@/hooks/useSocket';
import MyBoard from '@/components/board/MyBoard';
import OpponentBoard from '@/components/board/OpponentBoard';
import AiSuggestionPanel from '@/components/ai/AiSuggestionPanel';
import { Coord } from '@battleship/shared';

/**
 * Game Page
 * Reference: Game.tsx from SpringBoot version
 */
export default function GamePage() {
  const params = useParams();
  const gameId = params.gameId as string;
  const router = useRouter();
  const { userId } = useAuthStore();
  const { yourView, suggestion, roomId, setYourView, setGameId, setSuggestion, setRoomId } = useGameStore();
  const [actionMode, setActionMode] = useState<'attack' | 'move'>('attack');
  const { subscribe } = useSocket();

  // Load game state on mount and join WebSocket room
  useEffect(() => {
    if (!gameId || !userId) return;

    setGameId(gameId);
    loadGameState();
  }, [gameId, userId]);

  // Join WebSocket room when roomId is available
  useEffect(() => {
    if (!roomId) return;

    const socket = getSocket();
    
    console.log('[游戏] 加入WebSocket房间:', roomId);
    socket.emit('room:join', { roomId });

    return () => {
      console.log('[游戏] 离开WebSocket房间:', roomId);
      socket.emit('room:leave', { roomId });
    };
  }, [roomId]);

  // Subscribe to Socket.IO events
  useEffect(() => {
    if (!yourView) return;

    const unsubscribeStateUpdate = subscribe('game:state_updated', (event: any) => {
      console.log('[游戏] 收到状态更新事件:', event);
      loadGameState();
    });

    const unsubscribeSuggestion = subscribe('ai:suggestion', (event: any) => {
      console.log('[游戏] 收到AI建议事件:', event);
      const suggestion = event.payload?.suggestion;
      if (suggestion) {
        setSuggestion(suggestion);
      }
    });

    const unsubscribeGameEnded = subscribe('game:ended', (event: any) => {
      console.log('[游戏] 收到游戏结束事件:', event);
      const isWinner = event.payload?.winnerPlayerId === userId;
      alert(isWinner ? '🎉 恭喜你获胜！' : '😔 很遗憾你输了');
      setTimeout(() => router.push('/rooms'), 3000);
    });

    return () => {
      unsubscribeStateUpdate();
      unsubscribeSuggestion();
      unsubscribeGameEnded();
    };
  }, [yourView, userId, subscribe, setSuggestion, router]);

  // Handle page close/navigation - warn user if game is in progress
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (yourView && !yourView.winnerPlayerId) {
        // Game is still in progress, warn user
        e.preventDefault();
        e.returnValue = '游戏正在进行中，确定要离开吗？';
        console.log('[游戏] 用户尝试离开游戏页面');
        return e.returnValue;
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [yourView]);

  const loadGameState = async () => {
    if (!gameId) return;

    console.log('[DEBUG] Loading game state for gameId:', gameId);
    console.log('[DEBUG] Current userId from store:', userId);
    try {
      const response = await gameApi.getGameState(gameId);
      console.log('[DEBUG] Game state loaded:', {
        turn: response.yourView.turn,
        currentPlayerId: response.yourView.currentPlayerId,
        userId: userId,
        isMyTurn: response.yourView.currentPlayerId === userId,
        comparison: `"${response.yourView.currentPlayerId}" === "${userId}"`,
      });
      console.log('[DEBUG] Full yourView:', response.yourView);
      setYourView(response.yourView);
      setRoomId(response.roomId);
    } catch (error) {
      console.error('Failed to load game state:', error);
      alert('加载游戏状态失败');
    }
  };

  const handleAttack = useCallback(async (target: Coord) => {
    if (!gameId || !yourView || !userId) return;

    // 检查是否轮到当前玩家
    if (yourView.currentPlayerId !== userId) {
      console.log('[DEBUG] Not your turn!', {
        yourView_currentPlayerId: yourView.currentPlayerId,
        userId: userId,
        turn: yourView.turn
      });
      alert('现在不是你的回合！请等待对手完成操作。');
      return;
    }

    try {
      const actionId = crypto.randomUUID();
      console.log('[DEBUG] Sending attack:', {
        gameId,
        actionId,
        turn: yourView.turn,
        target,
        currentPlayerId: yourView.currentPlayerId
      });
      
      const response = await gameApi.attack(gameId, actionId, yourView.turn, target);

      console.log('[DEBUG] Attack response:', response);

      if (response.success) {
        // 立即更新状态，不等待Socket.IO事件
        if (response.yourView) {
          console.log('[DEBUG] Updating view after attack:', {
            oldTurn: yourView.turn,
            newTurn: response.yourView.turn,
            oldCurrentPlayerId: yourView.currentPlayerId,
            newCurrentPlayerId: response.yourView.currentPlayerId
          });
          setYourView(response.yourView);
        }
        
        alert(response.isHit ? '🎯 命中!' : '💦 未命中!');
        
        if (response.sunkShip) {
          alert(`🚢 击沉了 ${response.sunkShip.kind}!`);
        }
      }
    } catch (error: any) {
      console.error('Attack error:', error);
      const errorMessage = error.response?.data?.message || 'Attack failed';
      alert(`攻击失败: ${errorMessage}`);
    }
  }, [gameId, yourView, userId, setYourView]);

  const handleShipMove = useCallback(async (
    shipId: string,
    newPosition: Coord,
    isHorizontal: boolean
  ) => {
    if (!gameId || !yourView || !userId) return;

    // 检查是否轮到当前玩家
    if (yourView.currentPlayerId !== userId) {
      console.log('[DEBUG] Not your turn for move!', {
        yourView_currentPlayerId: yourView.currentPlayerId,
        userId: userId,
        turn: yourView.turn
      });
      alert('现在不是你的回合！请等待对手完成操作。');
      return;
    }

    try {
      const actionId = crypto.randomUUID();
      console.log('[DEBUG] Sending move:', {
        gameId,
        actionId,
        turn: yourView.turn,
        shipId,
        newPosition,
        isHorizontal,
        currentPlayerId: yourView.currentPlayerId
      });
      
      const response = await gameApi.moveShip(
        gameId,
        actionId,
        yourView.turn,
        shipId,
        newPosition,
        isHorizontal
      );

      console.log('[DEBUG] Move response:', response);

      if (response.success) {
        // 立即更新状态，不等待Socket.IO事件
        if (response.yourView) {
          console.log('[DEBUG] Updating view after move:', {
            oldTurn: yourView.turn,
            newTurn: response.yourView.turn,
            oldCurrentPlayerId: yourView.currentPlayerId,
            newCurrentPlayerId: response.yourView.currentPlayerId
          });
          setYourView(response.yourView);
        }
        
        alert('🚢 战舰移动成功！');
        setActionMode('attack');
      }
    } catch (error: any) {
      console.error('Move error:', error);
      const errorMessage = error.response?.data?.message || 'Move failed';
      alert(`移动失败: ${errorMessage}`);
    }
  }, [gameId, yourView, userId, setYourView]);

  const handleRequestSuggestion = useCallback(async (provider?: any) => {
    if (!gameId) return;

    try {
      console.log(`[AI] Requesting suggestion with provider: ${provider || 'default'}`);
      const result = await gameApi.requestSuggestion(gameId, provider);
      console.log('[AI] Suggestion request result:', result);
      alert(`正在使用 ${result.provider} 生成建议...`);
    } catch (error: any) {
      console.error('Suggestion request error:', error);
      const errorMessage = error.response?.data?.message || '请求AI建议失败';
      alert(errorMessage);
    }
  }, [gameId]);

  const handleApplySuggestion = useCallback(() => {
    if (suggestion && suggestion.detail?.target) {
      handleAttack(suggestion.detail.target);
      setSuggestion(null);
    }
  }, [suggestion, handleAttack, setSuggestion]);

  if (!yourView) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl">Loading game...</div>
      </div>
    );
  }

  const isMyTurn = yourView.currentPlayerId === userId;
  console.log('[DEBUG] Rendering game page - isMyTurn:', isMyTurn, 'currentPlayerId:', yourView.currentPlayerId, 'userId:', userId);

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4">🚢 战舰游戏</h1>
          <div className="flex justify-center gap-4 items-center flex-wrap">
            <div className={`px-6 py-3 rounded-lg ${isMyTurn ? 'bg-green-100 border-2 border-green-500' : 'bg-gray-100 border-2 border-gray-300'}`}>
              <span className={`text-2xl font-bold ${isMyTurn ? 'text-green-700' : 'text-gray-600'}`}>
                {isMyTurn ? '🎯 轮到你了！' : '⏳ 对手回合中...'}
              </span>
              {/* Debug info */}
              <div className="text-xs mt-1 text-gray-500">
                Turn: {yourView.turn} | Current: {yourView.currentPlayerId?.substring(0, 8)} | You: {userId?.substring(0, 8)}
              </div>
            </div>
            <div className="px-4 py-2 bg-blue-100 rounded-lg border-2 border-blue-400">
              <span className="text-xl font-semibold text-blue-700">回合: {yourView.turn}</span>
            </div>
          </div>
          <div className="mt-4 text-gray-600">
            <p className="text-sm">
              💡 游戏规则：每个玩家每回合可以进行一次动作（攻击或移动），然后轮到对手
            </p>
          </div>
        </div>

        {/* Action Selector */}
        {isMyTurn && !yourView.winnerPlayerId && (
          <div className="card mb-6 text-center bg-yellow-50 border-2 border-yellow-300">
            <h3 className="text-lg font-semibold mb-3 text-yellow-800">选择你的动作</h3>
            <div className="flex justify-center gap-4 mb-2">
              <button
                className={`btn ${actionMode === 'attack' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setActionMode('attack')}
              >
                ⚔️ 攻击
              </button>
              <button
                className={`btn ${actionMode === 'move' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setActionMode('move')}
              >
                🚢 移动战舰
              </button>
            </div>
            <p className="text-gray-700 font-medium">
              {actionMode === 'attack'
                ? '点击对手的棋盘进行攻击'
                : '拖动你的战舰来移动它们'}
            </p>
            <p className="text-sm text-gray-600 mt-2">
              ⚠️ 注意：每回合只能执行一次动作（攻击或移动），执行后将轮到对手
            </p>
          </div>
        )}

        {/* Boards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="card">
            <h2 className="text-2xl font-semibold mb-4 text-center text-blue-700">🛡️ 你的棋盘</h2>
            <MyBoard
              ships={yourView.me.board.ships}
              hits={yourView.me.board.hits}
              misses={yourView.me.board.misses}
              canMove={isMyTurn && actionMode === 'move' && !yourView.winnerPlayerId}
              onShipMove={handleShipMove}
            />
          </div>

          <div className="card">
            <h2 className="text-2xl font-semibold mb-4 text-center text-red-700">🎯 对手棋盘</h2>
            <OpponentBoard
              attacksByMe={yourView.opponent.revealed.attacksByMe}
              sunkShips={yourView.opponent.revealed.sunkShips}
              onAttack={handleAttack}
              disabled={!isMyTurn || !!yourView.winnerPlayerId || actionMode === 'move'}
            />
          </div>
        </div>

        {/* AI Panel */}
        <div className="max-w-2xl mx-auto">
          <AiSuggestionPanel
            suggestion={suggestion}
            onRequest={handleRequestSuggestion}
            onApply={handleApplySuggestion}
            disabled={!isMyTurn || !!yourView.winnerPlayerId}
          />
        </div>

        {/* Game Over */}
        {yourView.winnerPlayerId && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-8 text-center shadow-2xl">
              <h2 className="text-4xl font-bold mb-4">
                {yourView.winnerPlayerId === userId ? '🎉 恭喜你获胜！' : '😔 很遗憾你输了'}
              </h2>
              <p className="text-gray-600 mb-6">
                {yourView.winnerPlayerId === userId 
                  ? '你击沉了所有对手的战舰！' 
                  : '对手击沉了你的所有战舰！'}
              </p>
              <button onClick={() => router.push('/rooms')} className="btn btn-primary text-lg px-8">
                返回房间列表
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}


