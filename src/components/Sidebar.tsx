import React from 'react';
import { ConnectionConfig } from '../types';
import { Settings, Link, Unlink, Box } from 'lucide-react';

interface SidebarProps {
  config: ConnectionConfig;
  setConfig: React.Dispatch<React.SetStateAction<ConnectionConfig>>;
  isConnected: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
}

export function Sidebar({ config, setConfig, isConnected, onConnect, onDisconnect }: SidebarProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setConfig(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  return (
    <div className="w-72 bg-blender-panel border-r border-blender-border flex flex-col flex-shrink-0 select-none text-[#e0e0e0]">
      <div className="h-8 bg-blender-header border-b border-blender-border flex items-center px-3 gap-2 text-[11px] font-bold">
        <div className="flex items-center space-x-1">
          <div className="w-4 h-4 bg-blender-orange rounded-full flex items-center justify-center">
            <div className="w-2 h-2 bg-white rounded-full"></div>
          </div>
          <span className="font-bold text-white tracking-wide">Blender MCP</span>
        </div>
      </div>

      <div className="p-4 flex-1 overflow-y-auto space-y-6">
        <div>
          <h2 className="text-xs font-semibold text-blender-text-muted mb-3 flex items-center gap-2 uppercase tracking-wider">
            <Settings className="w-3.5 h-3.5" />
            Connection
          </h2>
          
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-blender-text-muted mb-1">Host</label>
              <input 
                type="text" 
                name="host"
                value={config.host}
                onChange={handleChange}
                disabled={isConnected}
                className="w-full bg-blender-input border border-blender-input-border rounded px-2 py-1.5 text-sm focus:outline-none focus:border-blender-blue text-white disabled:opacity-50"
              />
            </div>
            
            <div>
              <label className="block text-xs text-blender-text-muted mb-1">Port</label>
              <input 
                type="number" 
                name="port"
                value={config.port}
                onChange={handleChange}
                disabled={isConnected}
                className="w-full bg-blender-input border border-blender-input-border rounded px-2 py-1.5 text-sm focus:outline-none focus:border-blender-blue text-white disabled:opacity-50"
              />
            </div>

            <div>
              <label className="block text-xs text-blender-text-muted mb-1">Endpoint (MCP)</label>
              <input 
                type="text" 
                name="endpoint"
                value={config.endpoint}
                onChange={handleChange}
                disabled={isConnected}
                className="w-full bg-blender-input border border-blender-input-border rounded px-2 py-1.5 text-sm focus:outline-none focus:border-blender-blue text-white disabled:opacity-50"
              />
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-xs font-semibold text-blender-text-muted mb-3 uppercase tracking-wider">
            Processing
          </h2>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input 
              type="checkbox" 
              name="useGemini"
              checked={config.useGemini}
              onChange={handleChange}
              className="rounded bg-blender-input border-blender-border text-blender-blue focus:ring-0 focus:ring-offset-0 disabled:opacity-50"
            />
            <span className="text-blender-text">Use LLM to translate text</span>
          </label>
          <p className="text-[10px] text-blender-text-muted mt-1 leading-tight">
            Enable to translate natural language into MCP JSON-RPC format.
          </p>
        </div>
      </div>

      <div className="p-4 border-t border-blender-border">
        {isConnected ? (
          <button 
            onClick={onDisconnect}
            className="w-full flex items-center justify-center gap-2 bg-blender-bg border border-blender-border text-white py-1.5 rounded text-xs font-semibold transition-colors hover:bg-blender-hover"
          >
            <Unlink className="w-3.5 h-3.5" />
            Disconnect
          </button>
        ) : (
          <button 
            onClick={onConnect}
            className="w-full flex items-center justify-center gap-2 bg-blender-bg border border-blender-border text-white py-1.5 rounded text-xs font-semibold transition-colors hover:bg-blender-hover"
          >
            <Link className="w-3.5 h-3.5" />
            Connect Server
          </button>
        )}
      </div>
    </div>
  );
}
