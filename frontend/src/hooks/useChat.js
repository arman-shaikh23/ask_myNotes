import { useState, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';

export const useChat = () => {
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const abortControllerRef = useRef(null);

  const sendMessage = useCallback(async (question) => {
    if (!question.trim()) return;

    // Add user message immediately
    const userMsg = { id: Date.now().toString(), role: 'user', content: question };
    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);

    // Cancel previous request if any
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    const assistantMsgId = (Date.now() + 1).toString();
    
    // Add empty assistant message that will be updated
    setMessages(prev => [...prev, { id: assistantMsgId, role: 'assistant', content: '', sources: [], telemetry: null }]);

    try {
      const response = await fetch('http://localhost:5000/api/chat/ask', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ question }),
        signal: abortControllerRef.current.signal
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let done = false;
      let buffer = '';

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        if (value) {
          buffer += decoder.decode(value, { stream: true });
          
          // Process chunks
          const lines = buffer.split('\n');
          buffer = lines.pop() || ''; // keep the last partial line in buffer

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const dataStr = line.replace('data: ', '').trim();
              if (dataStr === '[DONE]') continue;
              
              try {
                const data = JSON.parse(dataStr);
                
                if (data.type === 'sources') {
                  setMessages(prev => prev.map(msg => 
                    msg.id === assistantMsgId ? { ...msg, sources: data.sources } : msg
                  ));
                } else if (data.type === 'telemetry') {
                  setMessages(prev => prev.map(msg => 
                    msg.id === assistantMsgId ? { ...msg, telemetry: { tokens: data.tokens, cost: data.cost } } : msg
                  ));
                } else if (data.type === 'error') {
                  throw new Error(data.error);
                } else if (data.choices && data.choices[0].delta.content) {
                  const content = data.choices[0].delta.content;
                  setMessages(prev => prev.map(msg => 
                    msg.id === assistantMsgId ? { ...msg, content: msg.content + content } : msg
                  ));
                }
              } catch (e) {
                // Ignore parse errors for incomplete chunks
              }
            }
          }
        }
      }
    } catch (error) {
      if (error.name !== 'AbortError') {
        toast.error('Failed to get answer: ' + error.message);
        setMessages(prev => prev.map(msg => 
          msg.id === assistantMsgId && !msg.content ? { ...msg, content: 'Error: Could not retrieve answer.' } : msg
        ));
      }
    } finally {
      setIsTyping(false);
    }
  }, []);

  const clearChat = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setMessages([]);
    setIsTyping(false);
  }, []);

  return { messages, isTyping, sendMessage, clearChat };
};
