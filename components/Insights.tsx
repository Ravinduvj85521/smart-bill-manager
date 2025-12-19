
import React, { useState, useEffect } from 'react';
import { Bill } from '../types';
import { GeminiService } from '../services/geminiService';
import { BrainCircuit, Sparkles, Send, Loader2 } from 'lucide-react';

interface InsightsProps {
  bills: Bill[];
}

const Insights: React.FC<InsightsProps> = ({ bills }) => {
  const [analysis, setAnalysis] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [chatInput, setChatInput] = useState<string>('');
  const [chatHistory, setChatHistory] = useState<{role: 'user' | 'ai', content: string}[]>([]);
  const [chatLoading, setChatLoading] = useState<boolean>(false);

  useEffect(() => {
    generateAnalysis();
  }, []);

  const generateAnalysis = async () => {
    setLoading(true);
    try {
      const result = await GeminiService.analyzeSpending(bills);
      setAnalysis(result);
    } finally {
      setLoading(false);
    }
  };

  const handleChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput;
    setChatInput('');
    setChatHistory(prev => [...prev, { role: 'user', content: userMsg }]);
    setChatLoading(true);

    try {
      const aiResponse = await GeminiService.chatAboutBills(bills, userMsg);
      setChatHistory(prev => [...prev, { role: 'ai', content: aiResponse }]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto pb-10">
      {/* AI Summary Banner */}
      <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-6 text-white shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-xl">
              <BrainCircuit size={28} />
            </div>
            <div>
              <h2 className="text-xl font-bold">AI Assistant</h2>
              <p className="text-blue-100 text-xs">Based on {bills.length} records</p>
            </div>
          </div>
          <button 
            onClick={generateAnalysis}
            disabled={loading}
            className="p-2 bg-white/20 rounded-full hover:bg-white/30 transition-colors"
          >
            <Sparkles size={20} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
        
        <div className="bg-white/10 rounded-2xl p-4 backdrop-blur-sm">
          {loading ? (
            <div className="space-y-2 py-2">
              <div className="h-3 bg-white/20 animate-pulse rounded w-full"></div>
              <div className="h-3 bg-white/20 animate-pulse rounded w-5/6"></div>
              <div className="h-3 bg-white/20 animate-pulse rounded w-4/6"></div>
            </div>
          ) : (
            <div className="text-sm leading-relaxed whitespace-pre-line">
              {analysis || "Your monthly spending tips will appear here."}
            </div>
          )}
        </div>
      </div>

      {/* Chat Interface */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm flex flex-col h-[450px] md:h-[600px] overflow-hidden">
        <div className="p-4 border-b border-gray-50 flex items-center gap-3 bg-gray-50/50">
          <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
            <Send size={16} />
          </div>
          <h3 className="font-bold text-sm">Advisor Chat</h3>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
          {chatHistory.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 text-center px-4">
              <p className="text-sm">Ask me about your bills!</p>
              <div className="flex flex-wrap justify-center gap-2 mt-4">
                {["Total spent?", "Highest bill?", "Save money?"].map(q => (
                  <button 
                    key={q} 
                    onClick={() => setChatInput(q)}
                    className="text-xs py-1 px-3 bg-gray-50 border border-gray-100 rounded-full"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}
          {chatHistory.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] p-3 px-4 rounded-2xl text-sm ${
                msg.role === 'user' 
                  ? 'bg-blue-600 text-white rounded-tr-none shadow-md shadow-blue-100' 
                  : 'bg-gray-100 text-gray-800 rounded-tl-none'
              }`}>
                {msg.content}
              </div>
            </div>
          ))}
          {chatLoading && (
            <div className="flex justify-start">
              <div className="bg-gray-100 p-3 rounded-2xl rounded-tl-none flex gap-1.5">
                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleChat} className="p-4 bg-white">
          <div className="relative">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask a question..."
              className="w-full pl-4 pr-12 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
            <button 
              type="submit"
              disabled={chatLoading || !chatInput.trim()}
              className="absolute right-1.5 top-1.5 bottom-1.5 w-10 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center"
            >
              <Send size={18} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Insights;
