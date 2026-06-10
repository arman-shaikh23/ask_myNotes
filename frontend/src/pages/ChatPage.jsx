import React from 'react';
import ChatWindow from '../components/ChatWindow';

const ChatPage = () => {
  return (
    <div className="flex-1 bg-white dark:bg-gray-950 flex flex-col h-[calc(100vh-4rem)]">
      <ChatWindow />
    </div>
  );
};

export default ChatPage;
