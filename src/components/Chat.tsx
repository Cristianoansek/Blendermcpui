import React, { useRef, useEffect, useState } from 'react';
import { Message } from '../types';
import { Send, Terminal, AlertTriangle, Play } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ChatProps {
  messages: Message[];
  isConnected: boolean;
  onSendMessage: (content: string) => void;
}

export function Chat({ messages, isConnected, onSendMessage }: ChatProps) {
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !isConnected) return;
    onSendMessage(input);
    setInput('');
  };

  const handleQuickCommand = (cmd: string) => {
    if (!isConnected) return;
    onSendMessage(cmd);
  };

  return (
    <div className="flex-1 flex flex-col bg-blender-viewport h-screen relative overflow-hidden select-none">
      {/* Grid Lines SVG Background */}
      <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#666 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>

      {!isConnected && (
        <div className="absolute inset-0 z-10 bg-blender-bg/60 backdrop-blur-sm flex items-center justify-center">
          <div className="bg-blender-panel border border-blender-border p-6 rounded-lg shadow-xl shadow-black/50 text-center max-w-sm">
            <AlertTriangle className="w-8 h-8 text-blender-orange mx-auto mb-3" />
            <h3 className="text-white font-medium mb-1">Not Connected</h3>
            <p className="text-sm text-blender-text-muted">
              Connect to the Blender MCP server using the sidebar to start sending commands.
            </p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="h-8 border-b border-blender-border flex items-center px-4 shrink-0 bg-blender-header relative z-10 text-[11px]">
        <h2 className="font-semibold text-white flex items-center gap-2">
          <Terminal className="w-3.5 h-3.5 text-blender-text-muted" />
          Command Execution Log
        </h2>
        
        <div className="ml-auto flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
          <span className="text-blender-orange font-mono uppercase tracking-tighter">
            {isConnected ? `MCP: CONNECTED` : 'OFFLINE'}
          </span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2 relative z-10">
        <AnimatePresence initial={false}>
          {messages.length === 0 && (
            <div className="h-full flex items-center justify-center text-blender-text-muted text-sm">
              Console clear. Waiting for inputs...
            </div>
          )}
          
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-3 rounded border font-mono text-sm shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-blender-input border-blender-input-border text-white ml-8' 
                  : msg.role === 'error'
                  ? 'bg-red-950/30 border-red-900/50 text-red-400 mr-8'
                  : 'bg-blender-panel border-blender-border text-blender-text mr-8'
              }`}
            >
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs opacity-50 uppercase tracking-wider font-sans">
                  {msg.role === 'user' ? 'You' : msg.role === 'error' ? 'Error' : 'Server'}
                </span>
                <span className="text-[10px] opacity-40 font-sans">
                  {msg.timestamp.toLocaleTimeString()}
                </span>
              </div>
              <div className="whitespace-pre-wrap">{msg.content}</div>
              
              {/* Optional metadata display (like raw JSON sent) */}
              {msg.metadata && typeof msg.metadata === 'object' && (
                <div className="mt-2 text-xs text-blender-text-muted opacity-60">
                  <pre>{JSON.stringify(msg.metadata, null, 2)}</pre>
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={bottomRef} />
      </div>

      {/* Quick Action Bar */}
      <div className="px-4 py-2 flex gap-2 overflow-x-auto border-t border-blender-border shrink-0 bg-blender-panel relative z-10">
        {[
          "Add Cube", 
          "Add Monkey", 
          "Clear Scene", 
          "Setup basic lighting",
          "Render current frame"
        ].map(cmd => (
          <button
            key={cmd}
            onClick={() => handleQuickCommand(cmd)}
            disabled={!isConnected}
            className="whitespace-nowrap px-3 py-1.5 bg-blender-panel hover:bg-blender-hover border border-blender-border rounded text-xs text-blender-text hover:text-white transition-colors disabled:opacity-50"
          >
            {cmd}
          </button>
        ))}
      </div>

      {/* Input Area */}
      <div className="h-12 bg-blender-panel flex items-center px-3 border-t border-blender-border-light shrink-0 relative z-10">
        <form onSubmit={handleSubmit} className="flex-1 flex items-center bg-blender-input rounded-lg border border-blender-input-border px-3 py-1.5 focus-within:border-blender-orange transition-colors">
          <span className="text-blender-orange font-mono mr-3 text-sm">blender-mcp &gt;</span>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 'Create a landscape with low-poly mountains'"
            disabled={!isConnected}
            className="bg-transparent border-none outline-none flex-1 text-sm text-white placeholder-blender-text-muted disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!input.trim() || !isConnected}
            className="bg-blender-orange hover:bg-blender-orange-hover text-black text-[10px] font-bold px-2 py-1 rounded ml-2 cursor-pointer disabled:opacity-50 transition-colors"
          >
            EXECUTE [↵]
          </button>
        </form>
      </div>
    </div>
  );
}
