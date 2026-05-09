/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Sword, Film, Activity, Loader2, Sparkles, ChevronRight } from 'lucide-react';
import { GoogleGenAI, Type } from "@google/genai";

interface BattleResult {
  winner: string;
  reason: string;
  movie1Score: number;
  movie2Score: number;
  movie1Poster: string;
  movie2Poster: string;
}

export default function App() {
  const [movie1, setMovie1] = useState('');
  const [movie2, setMovie2] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<BattleResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  const handleBattle = async () => {
    if (!movie1.trim() || !movie2.trim()) {
      setError('Please enter both movie names');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Compare the legacy, critical acclaim, and cultural impact of "${movie1}" vs "${movie2}". Decide which is the overall better movie. 
        Return:
        1. "winner": exact name of the winner.
        2. "reason": a brief punchy reason (max 2 sentences).
        3. "movie1Score" and "movie2Score": relative scores out of 100.
        4. "movie1Poster" and "movie2Poster": a high-quality, valid image URL for the movie poster (preferably from a reliable source like unsplash or a movie database public CDN).`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              winner: { type: Type.STRING },
              reason: { type: Type.STRING },
              movie1Score: { type: Type.NUMBER },
              movie2Score: { type: Type.NUMBER },
              movie1Poster: { type: Type.STRING },
              movie2Poster: { type: Type.STRING },
            },
            required: ["winner", "reason", "movie1Score", "movie2Score", "movie1Poster", "movie2Poster"],
          },
        },
      });

      const data = JSON.parse(response.text);
      setResult(data);
    } catch (err) {
      console.error(err);
      setError('The cinematic council could not reach a decision. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-white font-sans selection:bg-red-600 selection:text-white pb-20">
      {/* Navigation */}
      <nav className="h-16 flex items-center justify-between px-8 border-b border-white/10 bg-[#0F0F12] sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-red-600 rounded-sm flex items-center justify-center font-black text-xl italic shadow-lg shadow-red-900/20">C</div>
          <span className="text-xl font-black tracking-tighter uppercase italic">Cinema<span className="text-red-600">Showdown</span></span>
        </div>
        
        <div className="hidden md:flex items-center gap-4 border-l border-white/10 pl-6 h-full">
          <div className="flex items-center gap-2 text-gray-500 font-bold uppercase text-[10px] tracking-widest">
            <Activity className="w-4 h-4 text-red-500" />
            AI Decider Active
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto pt-16 px-6">
        <header className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-block px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[10px] font-bold uppercase tracking-[0.3em] text-red-500 mb-6"
          >
            Ultimate Cinematic Judgment
          </motion.div>
          <h1 className="text-6xl md:text-8xl font-black italic uppercase tracking-tighter mb-4 leading-none">
            The <span className="text-red-600">Showdown</span>
          </h1>
          <p className="text-gray-400 font-medium text-lg">Input any two movies and let the AI decide which one truly reigns supreme.</p>
        </header>

        {/* Input Section */}
        <section className="grid md:grid-cols-[1fr_auto_1fr] items-center gap-6 mb-12">
          <div className="space-y-2">
            <label className="text-[10px] uppercase font-bold text-gray-500 tracking-widest ml-4">Movie One</label>
            <input 
              type="text" 
              placeholder="e.g. The Godfather"
              value={movie1}
              onChange={(e) => setMovie1(e.target.value)}
              className="w-full bg-[#0F0F12] border-2 border-white/10 rounded-xl p-5 text-xl font-bold italic uppercase placeholder:text-white/10 focus:border-red-600 focus:outline-none transition-all"
            />
          </div>

          <div className="flex items-center justify-center pt-6">
            <div className="w-12 h-12 rounded-full bg-red-600 flex items-center justify-center font-black italic text-xl border-4 border-[#0A0A0B] shadow-lg">VS</div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] uppercase font-bold text-gray-500 tracking-widest ml-4">Movie Two</label>
            <input 
              type="text" 
              placeholder="e.g. Goodfellas"
              value={movie2}
              onChange={(e) => setMovie2(e.target.value)}
              className="w-full bg-[#0F0F12] border-2 border-white/10 rounded-xl p-5 text-xl font-bold italic uppercase placeholder:text-white/10 focus:border-white focus:outline-none transition-all"
            />
          </div>
        </section>

        <div className="flex justify-center mb-16">
          <button 
            onClick={handleBattle}
            disabled={loading}
            className="group relative px-12 py-5 bg-white text-black font-black uppercase italic text-xl tracking-tighter hover:bg-red-600 hover:text-white transition-all overflow-hidden flex items-center gap-3 disabled:opacity-50 disabled:cursor-wait"
          >
            {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Sword className="w-6 h-6" />}
            {loading ? 'Consulting Experts...' : 'Start Battle'}
          </button>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="text-center p-4 bg-red-900/20 border border-red-500/30 text-red-500 rounded-lg text-sm font-bold uppercase tracking-widest"
          >
            {error}
          </motion.div>
        )}

        {/* Result Section */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="space-y-12"
            >
              <div className="relative bg-[#0F0F12] p-12 border-2 border-red-600 shadow-2xl rounded-sm overflow-hidden min-h-[500px] flex flex-col md:flex-row gap-12">
                <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                  <Trophy className="w-64 h-64" />
                </div>
                
                {/* Posters Grid */}
                <div className="flex gap-4 h-[300px] md:h-auto md:w-1/2">
                  <div className="flex-1 relative group overflow-hidden border border-white/10 rounded-sm">
                    <img src={result.movie1Poster} alt={movie1} className="w-full h-full object-cover transition-transform group-hover:scale-110" onError={(e) => e.currentTarget.src = 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?q=80&w=800&auto=format&fit=crop'} />
                    <div className="absolute top-2 left-2 bg-red-600 text-white text-[10px] px-2 py-0.5 font-bold uppercase italic">{result.movie1Score}%</div>
                  </div>
                  <div className="flex-1 relative group overflow-hidden border border-white/10 rounded-sm">
                    <img src={result.movie2Poster} alt={movie2} className="w-full h-full object-cover transition-transform group-hover:scale-110" onError={(e) => e.currentTarget.src = 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?q=80&w=800&auto=format&fit=crop'} />
                    <div className="absolute top-2 right-2 bg-white text-black text-[10px] px-2 py-0.5 font-bold uppercase italic">{result.movie2Score}%</div>
                  </div>
                </div>

                <div className="relative z-10 flex-1 flex flex-col justify-center">
                  <div className="flex items-center gap-3 text-red-600 font-black uppercase text-xs tracking-[0.4em] mb-4">
                    <Sparkles className="w-4 h-4" /> Winner declared
                  </div>
                  <h2 className="text-4xl md:text-6xl font-black italic uppercase tracking-tighter mb-4 leading-tight">{result.winner}</h2>
                  <p className="text-gray-400 text-lg leading-relaxed max-w-xl font-medium">{result.reason}</p>
                </div>
              </div>

              {/* Scorecard */}
              <div className="bg-[#0F0F12] border border-white/10 p-10 rounded-sm">
                <div className="flex justify-between items-end mb-6">
                  <div className="text-left w-1/3">
                    <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">{movie1}</div>
                    <div className="text-4xl font-black italic">{result.movie1Score}%</div>
                  </div>
                  <div className="text-center text-red-600 font-bold uppercase text-[10px] tracking-[0.3em] pb-1">Battle Momentum</div>
                  <div className="text-right w-1/3">
                    <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">{movie2}</div>
                    <div className="text-4xl font-black italic">{result.movie2Score}%</div>
                  </div>
                </div>
                <div className="w-full h-8 bg-gray-900 rounded-sm overflow-hidden flex shadow-inner border border-white/10 p-1">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${result.movie1Score}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="h-full bg-red-600 rounded-sm"
                  />
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${result.movie2Score}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="h-full bg-white rounded-sm ml-auto"
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Background elements */}
      <div className="fixed inset-0 pointer-events-none z-[-1] opacity-5 overflow-hidden">
        <div className="absolute top-0 right-0 w-[50vw] h-screen bg-gradient-to-l from-red-600 to-transparent" />
        <div className="absolute bottom-0 left-0 w-full h-[50vh] bg-gradient-to-t from-red-600/20 to-transparent" />
        <div className="absolute grid grid-cols-12 gap-4 w-full h-full opacity-10">
          {Array.from({ length: 48 }).map((_, i) => (
            <div key={i} className="border-r border-b border-white h-40" />
          ))}
        </div>
      </div>

      <footer className="text-center py-20 px-6 opacity-20 hover:opacity-100 transition-opacity">
        <div className="flex items-center justify-center gap-4 mb-4">
          <Film className="w-5 h-5" />
          <span className="font-black italic uppercase tracking-widest text-xs">Decided by Cinema Intelligence</span>
        </div>
        <p className="text-[10px] font-mono tracking-widest uppercase">Proprietary Evaluation Algorithm v4.5 Active</p>
      </footer>
    </div>
  );
}
