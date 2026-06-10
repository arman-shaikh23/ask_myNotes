import React, { useRef, useEffect } from 'react';
import { Send, Trash2 } from 'lucide-react';
import MessageBubble from './MessageBubble';
import Loader from './Loader';
import { useChat } from '../hooks/useChat';

const ChatWindow = () => {
  const { messages, isTyping, sendMessage, clearChat } = useChat();
  const [input, setInput] = React.useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;
    
    sendMessage(input);
    setInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="flex flex-col h-full relative">
      {/* Header */}
      <div className="absolute top-0 inset-x-0 h-16 bg-gradient-to-b from-white dark:from-gray-900 to-transparent z-10 pointer-events-none"></div>
      
      <div className="absolute top-4 right-4 z-20">
        <button 
          onClick={clearChat}
          className="bg-white/80 dark:bg-gray-800/80 backdrop-blur shadow-sm border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:text-red-500 dark:hover:text-red-400 p-2 rounded-lg transition-colors focus:outline-none flex items-center space-x-2 text-sm"
          title="Clear Chat"
        >
          <Trash2 size={16} />
          <span className="hidden md:inline">Clear Chat</span>
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto pt-16 pb-32 px-4 md:px-8">
        <div className="max-w-3xl mx-auto flex flex-col space-y-2">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[50vh] text-center text-gray-500 dark:text-gray-400">
              <div className="bg-primary/10 p-4 rounded-full mb-4">
                <Send className="w-8 h-8 text-primary" />
              </div>
              <h2 className="text-xl font-semibold mb-2 text-gray-800 dark:text-gray-200">How can I help you today?</h2>
              <p className="text-sm max-w-sm">
                Ask any question based on the PDF notes you've uploaded.
              </p>
            </div>
          ) : (
            messages.map((msg, index) => (
              <MessageBubble key={msg.id || index} message={msg} />
            ))
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-white via-white dark:from-gray-900 dark:via-gray-900 to-transparent">
        <div className="max-w-3xl mx-auto relative">
          <form 
            onSubmit={handleSubmit}
            className="relative flex items-center bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-xl shadow-lg focus-within:ring-2 focus-within:ring-primary/50 focus-within:border-primary transition-all overflow-hidden"
          >
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a question about your notes..."
              className="w-full max-h-32 min-h-[56px] py-4 pl-4 pr-12 bg-transparent border-none focus:ring-0 resize-none text-gray-900 dark:text-gray-100 placeholder-gray-400 scrollbar-hide"
              rows={1}
              style={{ overflowY: 'auto' }}
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className="absolute right-2 bottom-2 p-2 rounded-lg bg-primary text-white hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isTyping ? <Loader className="w-5 h-5 text-white" /> : <Send size={20} />}
            </button>
          </form>
          <div className="text-center mt-2 text-xs text-gray-500 dark:text-gray-400">
            Ask My Notes AI can make mistakes. Check your original notes.
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatWindow;
