"use client";

import { useState, useEffect } from "react";
import {
  LiveKitRoom,
  RoomAudioRenderer,
  VoiceAssistantControlBar,
  useVoiceAssistant,
  BarVisualizer,
} from "@livekit/components-react";
import "@livekit/components-styles";

export default function CallPage() {
  const [token, setToken] = useState<string | null>(null);
  const [url, setUrl] = useState<string | null>(null);

  const [isAuthenticated, setIsAuthenticated] = useState(false); // Placeholder

  useEffect(() => {
    // In a real app, you would check for a valid session here
    setIsAuthenticated(true);
  }, []);

  const startCall = async () => {
    try {
      const resp = await fetch("/api/voice/token", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-tenant-id": "demo-tenant" },
        body: JSON.stringify({
          roomName: "demo-room",
          participantName: "User-" + Math.floor(Math.random() * 1000),
        }),
      });
      const data = await resp.json();
      setToken(data.token);
      setUrl(data.wsUrl);
    } catch (e) {
      console.error(e);
    }
  };

  const [selectedAgent, setSelectedAgent] = useState('default');

  if (!token || !url) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <h1 className="text-4xl font-bold mb-8">Dukat Voice AI</h1>
        <div className="mb-4">
          <select 
            value={selectedAgent} 
            onChange={(e) => setSelectedAgent(e.target.value)}
            className="bg-gray-700 text-white px-4 py-2 rounded"
          >
            <option value="default">Default Agent</option>
            <option value="support">Support Agent</option>
          </select>
        </div>
        <button
          onClick={startCall}
          className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-full text-xl font-semibold transition-all shadow-lg"
        >
          Start Conversation
        </button>
        <div className="mt-8">
          <CallHistory />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white">
      <LiveKitRoom
        token={token}
        serverUrl={url}
        connect={true}
        onDisconnected={() => {
          setToken(null);
        }}
        className="flex flex-col items-center"
      >
        <div className="mb-12">
          <Visualizer />
        </div>
        
        <VoiceAssistantControlBar />
        <RoomAudioRenderer />
      </LiveKitRoom>
    </div>
  );
}

function Visualizer() {
  const { state, audioTrack } = useVoiceAssistant();
  return (
    <div className="flex flex-col items-center space-y-4">
      <BarVisualizer trackRef={audioTrack} className="h-24 w-64" />
      <p className="text-lg font-medium text-gray-400">
        {state === "speaking" ? "Agent is speaking..." : "Listening..."}
      </p>
    </div>
  );
}

function CallHistory() {
  const [calls, setCalls] = useState<any[]>([]);

  useEffect(() => {
    const fetchCalls = async () => {
      try {
        // In a real app, you would fetch this from the backend
        setCalls([
          { id: 1, date: '2026-01-08', duration: '5m 32s' },
          { id: 2, date: '2026-01-07', duration: '12m 15s' },
        ]);
      } catch (error) {
        console.error('Failed to fetch call history:', error);
      }
    };

    fetchCalls();
  }, []);

  return (
    <div className="w-full max-w-md p-4 bg-gray-800 rounded-lg">
      <h2 className="text-xl font-bold mb-4">Call History</h2>
      <ul>
        {calls.map(call => (
          <li key={call.id} className="flex justify-between py-2 border-b border-gray-700">
            <span>{call.date}</span>
            <span>{call.duration}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
