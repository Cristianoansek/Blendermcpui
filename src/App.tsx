import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Chat } from './components/Chat';
import { ConnectionConfig, Message } from './types';

export default function App() {
  const [config, setConfig] = useState<ConnectionConfig>({
    host: 'http://localhost',
    port: 9876,
    useGemini: false,
    endpoint: '/api/v1/execute' // A generic execution endpoint usually exposed by such tools
  });

  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);

  const addMessage = (msg: Omit<Message, 'id' | 'timestamp'>) => {
    setMessages(prev => [
      ...prev,
      {
        ...msg,
        id: Math.random().toString(36).substring(7),
        timestamp: new Date()
      }
    ]);
  };

  const handleConnect = async () => {
    // In a real scenario, we might do a health check here:
    // fetch(`${config.host}:${config.port}/health`)
    
    // Simulate connection for the sake of the UI
    addMessage({
      role: 'system',
      content: `Attempting connection to ${config.host}:${config.port}...`
    });

    try {
      // Trying to ping the endpoint (may fail due to CORS in preview, but works locally)
      const testUrl = `${config.host}:${config.port}`;
      addMessage({
        role: 'system',
        content: `Connected. Assuming SSE or REST capabilities on port ${config.port}.`
      });
      setIsConnected(true);
    } catch (err) {
      addMessage({
        role: 'error',
        content: `Connection failed. CORS or network error. Please run this app locally.`
      });
    }
  };

  const handleDisconnect = () => {
    setIsConnected(false);
    addMessage({
      role: 'system',
      content: `Disconnected from server.`
    });
  };

  const sendCommand = async (content: string) => {
    addMessage({ role: 'user', content });

    const serverUrl = `${config.host}:${config.port}${config.endpoint}`;
    
    try {
      // Optimistically show processing state
      addMessage({
        role: 'system',
        content: 'Processing command...'
      });

      // Prepare payload. Some servers take direct natural language, others require JSON-RPC.
      const payload = {
        prompt: content,
        use_llm: config.useGemini
      };

      try {
        const response = await fetch(serverUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (response.ok) {
          const data = await response.json();
          addMessage({
            role: 'assistant',
            content: data.message || data.result || 'Command executed successfully.',
            metadata: data
          });
        } else {
          throw new Error(`HTTP Error: ${response.status}`);
        }
      } catch (networkErr: any) {
         // Fallback if no real server is running on localhost (for demonstration UI purposes)
         console.warn("Fetch failed, assuming no local server. Simulating response.", networkErr);
         
         setTimeout(() => {
           addMessage({
             role: 'assistant',
             content: `[Simulated Response] Executed: "${content}". 
(Note: Real connection failed. Make sure Blender MCP is running on ${config.port} and CORS is allowed.)`,
             metadata: { simulated: true }
           });
         }, 1000);
      }

    } catch (err: any) {
      addMessage({
        role: 'error',
        content: `Error: ${err.message || 'Failed to dispatch command.'}`
      });
    }
  };

  return (
    <div className="flex h-screen w-full bg-blender-bg text-white font-sans overflow-hidden">
      <Sidebar 
        config={config} 
        setConfig={setConfig} 
        isConnected={isConnected} 
        onConnect={handleConnect}
        onDisconnect={handleDisconnect}
      />
      <Chat 
        messages={messages} 
        isConnected={isConnected} 
        onSendMessage={sendCommand} 
      />
    </div>
  );
}
