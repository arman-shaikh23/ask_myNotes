import React, { useState } from 'react';
import { User, Bot, Copy, Check, ChevronDown, ChevronUp, DollarSign } from 'lucide-react';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';
import ReactMarkdown from 'react-markdown';

const MessageBubble = ({ message }) => {
  const [copied, setCopied] = useState(false);
  const [showSources, setShowSources] = useState(false);
  const isUser = message.role === 'user';

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={twMerge('py-6 flex gap-4 w-full px-4 md:px-0', isUser ? 'bg-transparent' : 'bg-gray-50 dark:bg-gray-800/50 rounded-lg')}>
      <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1">
        {isUser ? (
          <div className="bg-primary text-white w-full h-full rounded-full flex items-center justify-center shadow-sm">
            <User size={18} />
          </div>
        ) : (
          <div className="bg-emerald-500 text-white w-full h-full rounded-full flex items-center justify-center shadow-sm">
            <Bot size={18} />
          </div>
        )}
      </div>
      
      <div className="flex-1 overflow-hidden">
        <div className="font-semibold text-sm mb-1 text-gray-800 dark:text-gray-200">
          {isUser ? 'You' : 'Ask My Notes'}
        </div>
        
        <div className="text-gray-700 dark:text-gray-300 leading-relaxed max-w-none">
          {message.content ? (
            <div className="prose dark:prose-invert max-w-none text-sm break-words">
              <ReactMarkdown>
                {message.content}
              </ReactMarkdown>
            </div>
          ) : (!isUser && (
            <span className="animate-pulse flex space-x-1 mt-2">
              <span className="w-2 h-2 bg-gray-400 rounded-full"></span>
              <span className="w-2 h-2 bg-gray-400 rounded-full"></span>
              <span className="w-2 h-2 bg-gray-400 rounded-full"></span>
            </span>
          ))}
        </div>

        {!isUser && message.sources && message.sources.length > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <button 
              onClick={() => setShowSources(!showSources)}
              className="flex items-center text-xs text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 font-medium transition-colors"
            >
              {showSources ? <ChevronUp size={14} className="mr-1"/> : <ChevronDown size={14} className="mr-1"/>}
              {showSources ? 'Hide Sources' : `${message.sources.length} Sources`}
            </button>
            
            {showSources && (
              <div className="mt-3 flex flex-col gap-2">
                {message.sources.map((source, idx) => (
                  <div key={idx} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded p-3 text-xs shadow-sm">
                    <span className="font-semibold text-primary block mb-1">
                      File: {source.fileName} {source.page && source.page !== 'Unknown' ? `| Page: ${source.page}` : ''}
                    </span>
                    <span className="text-gray-600 dark:text-gray-400">"{source.text}"</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {!isUser && message.telemetry && (
          <div className="mt-3 flex items-center text-[11px] text-gray-400 dark:text-gray-500 gap-3">
            <div className="flex items-center" title="Tokens used for this response">
              <span className="font-medium mr-1">Tokens:</span> {message.telemetry.tokens}
            </div>
            <div className="flex items-center" title="Estimated cost via NVIDIA NIM API">
              <DollarSign size={12} className="mr-0.5" />
              <span className="font-medium mr-1">Cost:</span> ${message.telemetry.cost}
            </div>
          </div>
        )}
      </div>

      {!isUser && message.content && (
        <div className="shrink-0 pt-1">
          <button 
            onClick={handleCopy} 
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors focus:outline-none"
            title="Copy answer"
          >
            {copied ? <Check size={16} className="text-green-500" /> : <Copy size={16} />}
          </button>
        </div>
      )}
    </div>
  );
};

export default MessageBubble;
