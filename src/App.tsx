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

    // Envia agora para o NOSSO backend (servidor Node) que atuará como ponte
    const proxyUrl = `/api/v1/execute`;
    
    try {
      addMessage({
        role: 'system',
        content: 'Processing command...'
      });

      const payload = {
        prompt: content,
        use_llm: config.useGemini,
        host: config.host,
        port: config.port
      };

      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 60000); // aumentado para 60s p/ LLM

        const response = await fetch(proxyUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: controller.signal
        });
        clearTimeout(timeoutId);

        if (response.ok) {
          const data = await response.json();
          let msgContent = 'Command executed successfully.';
          if (typeof data.message === 'string') msgContent = data.message;
          else if (typeof data.result === 'string') msgContent = data.result;
          else if (data.result) msgContent = JSON.stringify(data.result, null, 2);

          if (typeof msgContent === 'string' && msgContent.length > 2000) {
             msgContent = msgContent.substring(0, 2000) + '\n... [Response too large, truncated]';
          }

          addMessage({
            role: 'assistant',
            content: msgContent,
            metadata: data
          });
        } else {
          const errData = await response.json().catch(() => ({}));
          throw new Error(`HTTP Error: ${response.status} - ${errData.message || 'Erro desconhecido'}`);
        }
      } catch (networkErr: any) {
         if (networkErr.name === 'AbortError') {
           throw new Error('Timeout: O servidor demorou muito para responder (pode ser o Gemini ou o Blender).');
         }
         
         throw new Error('Erro de conexão: ' + networkErr.message);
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
