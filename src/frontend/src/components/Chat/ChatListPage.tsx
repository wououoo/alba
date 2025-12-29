import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

interface ChatRoomData {
  chatRoomId: number;
  roomName: string;
  type: string;
  hostUserId?: number;
  guestUserId?: number;
  hostName?: string;
  hostNickname?: string;
  hostProfileImage?: string;
  guestName?: string;
  guestNickname?: string;
  guestProfileImage?: string;
  lastMessageAt?: string;
  unreadMessageCount?: number;
  lastMessage?: string;
  lastMessageSender?: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

const ChatListPage: React.FC = () => {
  const navigate = useNavigate();
  const [chatRooms, setChatRooms] = useState<ChatRoomData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 현재 사용자 ID (실제로는 인증 상태에서 가져와야 함)
  const currentUserId = 1; // 테스트용

  useEffect(() => {
    fetchChatRooms();
  }, []);

  const fetchChatRooms = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/chat/rooms/user/${currentUserId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          // 필요시 인증 헤더 추가
          // 'Authorization': `Bearer ${token}`
        },
      });

      if (!response.ok) {
        throw new Error('채팅방 목록을 불러오는데 실패했습니다.');
      }

      const result: ApiResponse<ChatRoomData[]> = await response.json();
      
      if (result.success) {
        setChatRooms(result.data);
      } else {
        setError(result.message);
      }
    } catch (err) {
      console.error('채팅방 목록 조회 실패:', err);
      setError('채팅방 목록을 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const formatLastMessageTime = (lastMessageAt?: string) => {
    if (!lastMessageAt) return '';
    
    const messageDate = new Date(lastMessageAt);
    const now = new Date();
    const diff = now.getTime() - messageDate.getTime();
    
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (minutes < 1) return '방금';
    if (minutes < 60) return `${minutes}분 전`;
    if (hours < 24) return `${hours}시간 전`;
    if (days < 7) return `${days}일 전`;
    
    return messageDate.toLocaleDateString('ko-KR', {
      month: 'short',
      day: 'numeric'
    });
  };

  const getOtherUserInfo = (chatRoom: ChatRoomData) => {
    if (chatRoom.type === 'PERSONAL') {
      // 1:1 채팅인 경우 상대방 정보 반환
      if (chatRoom.hostUserId === currentUserId) {
        return {
          name: chatRoom.guestName || '알 수 없음',
          nickname: chatRoom.guestNickname || '',
          profileImage: chatRoom.guestProfileImage
        };
      } else {
        return {
          name: chatRoom.hostName || '알 수 없음',
          nickname: chatRoom.hostNickname || '',
          profileImage: chatRoom.hostProfileImage
        };
      }
    } else {
      // 그룹 채팅인 경우 방 이름 사용
      return {
        name: chatRoom.roomName || '그룹 채팅',
        nickname: '',
        profileImage: null
      };
    }
  };

  const handleChatRoomClick = (chatRoomId: number) => {
    navigate(`/chats/${chatRoomId}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">채팅방 목록을 불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button 
            onClick={fetchChatRooms}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
          >
            다시 시도
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 헤더 */}
      <div className="bg-white border-b border-gray-200 px-4 py-3 sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold text-gray-900">채팅</h1>
          <div className="flex items-center space-x-2">
            <button className="p-2 text-gray-400 hover:text-gray-600">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
            <button className="p-2 text-gray-400 hover:text-gray-600">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* 탭 메뉴 */}
      <div className="bg-white border-b border-gray-200">
        <div className="flex">
          <button className="flex-1 py-3 text-center text-purple-600 border-b-2 border-purple-600 font-medium">
            전체 (6)
          </button>
          <button className="flex-1 py-3 text-center text-gray-500 hover:text-gray-700">
            단체 (3)
          </button>
          <button className="flex-1 py-3 text-center text-gray-500 hover:text-gray-700">
            개인 (3)
          </button>
        </div>
      </div>

      {/* 채팅방 목록 */}
      <div className="bg-white">
        {chatRooms.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-gray-400 mb-4">
              <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <p className="text-gray-500 text-lg">채팅방이 없습니다</p>
            <p className="text-gray-400 text-sm mt-2">새로운 대화를 시작해보세요</p>
          </div>
        ) : (
          chatRooms.map((chatRoom) => {
            const otherUser = getOtherUserInfo(chatRoom);
            return (
              <div
                key={chatRoom.chatRoomId}
                onClick={() => handleChatRoomClick(chatRoom.chatRoomId)}
                className="flex items-center px-4 py-3 border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
              >
                {/* 프로필 이미지 */}
                <div className="relative flex-shrink-0">
                  {otherUser.profileImage ? (
                    <img
                      src={otherUser.profileImage}
                      alt="프로필"
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center">
                      <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                  )}
                  
                  {/* 안읽은 메시지 카운트 배지 */}
                  {chatRoom.unreadMessageCount && chatRoom.unreadMessageCount > 0 && (
                    <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full min-w-[20px] h-5 flex items-center justify-center px-1">
                      {chatRoom.unreadMessageCount > 99 ? '99+' : chatRoom.unreadMessageCount}
                    </div>
                  )}
                </div>

                {/* 채팅방 정보 */}
                <div className="flex-1 ml-3 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium text-gray-900 truncate">
                      {otherUser.name}
                      {otherUser.nickname && (
                        <span className="text-gray-500 ml-1">({otherUser.nickname})</span>
                      )}
                    </h3>
                    <span className="text-xs text-gray-400 ml-2 flex-shrink-0">
                      {formatLastMessageTime(chatRoom.lastMessageAt)}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-sm text-gray-500 truncate">
                      {chatRoom.lastMessage || '새로운 대화를 시작해보세요'}
                    </p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* 새 채팅 시작 버튼 */}
      <div className="fixed bottom-20 right-4">
        <button className="w-14 h-14 bg-purple-600 text-white rounded-full shadow-lg hover:bg-purple-700 flex items-center justify-center">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default ChatListPage;
