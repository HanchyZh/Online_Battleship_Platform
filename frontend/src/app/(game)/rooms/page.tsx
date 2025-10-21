'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth.store';
import { useGameStore } from '@/stores/game.store';
import { roomApi } from '@/lib/api/room';
import { getSocket, joinRoom as joinSocketRoom } from '@/lib/socket/socket-client';
import { Room } from '@battleship/shared';

/**
 * Rooms Page
 * Reference: Rooms.tsx from SpringBoot version
 */
export default function RoomsPage() {
  const router = useRouter();
  const { userId, email, logout } = useAuthStore();
  const { setGameId, setRoomId } = useGameStore();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(false);
  const [subscribedRoom, setSubscribedRoom] = useState<string | null>(null);

  // Redirect if not authenticated
  useEffect(() => {
    if (!userId) {
      router.push('/login');
    }
  }, [userId, router]);

  // Load rooms on mount
  useEffect(() => {
    loadRooms();
    const interval = setInterval(loadRooms, 5000);
    return () => clearInterval(interval);
  }, []);

  // Setup Socket.IO
  useEffect(() => {
    const socket = getSocket();
    
    socket.on('game:started', (event: any) => {
      console.log('[房间] 收到游戏开始事件:', event);
      const gameId = event.payload?.gameId;
      const roomId = event.payload?.roomId;
      if (gameId) {
        setGameId(gameId);
        if (roomId) {
          setRoomId(roomId);
        }
        // 游戏开始后清除订阅的房间（已经不在等待房间了）
        setSubscribedRoom(null);
        router.push(`/game/${gameId}`);
      }
    });

    return () => {
      socket.off('game:started');
    };
  }, [setGameId, setRoomId, router]);

  // Leave room when page closes, refreshes, or navigates away
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (subscribedRoom) {
        console.log('[房间] 页面关闭/刷新，退出房间:', subscribedRoom);
        // Use sendBeacon with JSON data
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
        const data = JSON.stringify({});
        const blob = new Blob([data], { type: 'application/json' });
        navigator.sendBeacon(`${apiUrl}/api/rooms/${subscribedRoom}/leave`, blob);
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden' && subscribedRoom) {
        console.log('[房间] 页面隐藏，尝试退出房间:', subscribedRoom);
        // Try to leave room when page becomes hidden
        roomApi.leaveRoom(subscribedRoom).catch(() => {});
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      
      // Also leave room on component unmount (navigation)
      if (subscribedRoom) {
        console.log('[房间] 组件卸载，退出房间:', subscribedRoom);
        roomApi.leaveRoom(subscribedRoom).catch((error) => {
          console.log('[房间] 退出房间失败（可能已删除）:', error);
        });
      }
    };
  }, [subscribedRoom]);

  const loadRooms = async () => {
    try {
      console.log('[房间] 正在加载房间列表...');
      const data = await roomApi.getRooms();
      console.log('[房间] 收到房间数据:', data);
      setRooms(data);
    } catch (error) {
      console.error('[房间] 加载房间失败:', error);
    }
  };

  const handleCreateRoom = async () => {
    setLoading(true);
    try {
      const { roomId } = await roomApi.createRoom();
      
      // Subscribe to room
      joinSocketRoom(roomId);
      setSubscribedRoom(roomId);
      setRoomId(roomId);
      
      await loadRooms();
      // Don't show alert - user can see they're waiting in the room list
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to create room');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinRoom = async (roomId: string) => {
    // Check if user is already in this room
    const room = rooms.find(r => r.id === roomId);
    if (room && room.playerIds.includes(userId!)) {
      // User is already in room, navigate to game if available
      if (room.gameId) {
        router.push(`/game/${room.gameId}`);
      }
      return;
    }

    setLoading(true);
    try {
      console.log('[房间] 尝试加入房间:', roomId);
      
      // Subscribe to room via WebSocket first
      joinSocketRoom(roomId);
      setSubscribedRoom(roomId);
      
      const result = await roomApi.joinRoom(roomId);
      console.log('[房间] 加入房间API响应:', JSON.stringify(result, null, 2));
      console.log('[房间] result.gameId:', result.gameId);
      console.log('[房间] result.room:', result.room);
      
      // If game already started, navigate directly
      if (result.gameId) {
        setGameId(result.gameId);
        setRoomId(roomId);
        console.log('[房间] 游戏已开始，立即跳转到游戏页面:', result.gameId);
        router.push(`/game/${result.gameId}`);
      } else {
        // Wait for game to start via WebSocket
        setRoomId(roomId);
        console.log('[房间] 已加入房间，等待游戏开始（等待WebSocket事件）');
      }
      
      // Refresh rooms list to show updated state
      await loadRooms();
    } catch (error: any) {
      console.error('[房间] 加入房间失败:', error);
      const errorMessage = error.response?.data?.message || '加入房间失败';
      alert(errorMessage);
      
      // 如果加入失败，强制刷新房间列表
      await loadRooms();
    } finally {
      setLoading(false);
    }
  };

  const handleLeaveRoom = async (roomId: string) => {
    try {
      await roomApi.leaveRoom(roomId);
      setSubscribedRoom(null);
      await loadRooms();
      console.log('[房间] 主动退出房间:', roomId);
    } catch (error: any) {
      console.error('[房间] 退出房间失败:', error);
      alert(error.response?.data?.message || '退出房间失败');
    }
  };

  const handleLogout = async () => {
    // Leave room before logout if in one
    if (subscribedRoom) {
      await roomApi.leaveRoom(subscribedRoom).catch(() => {});
    }
    await logout();
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800">
            🚢 战舰游戏房间
          </h1>
          <div className="flex items-center gap-4">
            <span className="text-gray-700">{email}</span>
            <button onClick={handleLogout} className="btn btn-secondary">
              退出登录
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-4 mb-6">
          <button
            onClick={handleCreateRoom}
            disabled={loading}
            className="btn btn-primary"
          >
            ➕ 创建新房间
          </button>
          <button 
            onClick={() => {
              console.log('[房间] 手动刷新房间列表');
              loadRooms();
            }} 
            className="btn btn-secondary"
            disabled={loading}
          >
            🔄 刷新
          </button>
          <button 
            onClick={() => {
              console.log('[房间] 强制刷新（清除缓存）');
              setRooms([]);
              setTimeout(() => loadRooms(), 100);
            }} 
            className="btn btn-secondary"
            disabled={loading}
          >
            🔄 强制刷新
          </button>
        </div>

        {/* Rooms List */}
        <div className="card">
          <h2 className="text-2xl font-semibold mb-4">可用房间</h2>
          
          {rooms.length === 0 ? (
            <p className="text-gray-600 text-center py-8">
              暂无可用房间。创建一个开始游戏吧！
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {rooms.map((room) => (
                <div
                  key={room.id}
                  className="border border-gray-300 rounded-lg p-4 hover:shadow-lg transition-shadow"
                >
                  <h3 className="text-lg font-semibold mb-2">
                    房间 {room.id.slice(0, 8)}
                  </h3>
                  <p className="text-gray-600">
                    玩家: {room.playerIds.length}/2
                  </p>
                  <p className="text-gray-600 mb-4">
                    状态: {room.status === 'WAITING' ? '等待中' : room.status === 'IN_GAME' ? '游戏中' : room.status}
                  </p>
                  {room.playerIds.includes(userId!) ? (
                    <div className="w-full">
                      <div className="text-center mb-2">
                        <span className="text-green-600 font-semibold">✓ 你在这个房间</span>
                      </div>
                      {room.gameId ? (
                        <button
                          onClick={() => router.push(`/game/${room.gameId}`)}
                          className="w-full btn btn-primary"
                        >
                          进入游戏
                        </button>
                      ) : (
                        <div className="space-y-2">
                          <div className="text-center text-sm text-gray-600">
                            等待对手加入...
                          </div>
                          <button
                            onClick={() => handleLeaveRoom(room.id)}
                            disabled={loading}
                            className="w-full btn btn-secondary"
                          >
                            退出房间
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <button
                      onClick={() => handleJoinRoom(room.id)}
                      disabled={loading || room.playerIds.length >= 2}
                      className="w-full btn btn-primary"
                    >
                      {room.playerIds.length >= 2 ? '房间已满' : '加入房间'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

