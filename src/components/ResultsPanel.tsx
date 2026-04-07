import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Trophy, BarChart3, ChevronLeft } from 'lucide-react';
import { motion } from 'motion/react';

interface Candidate {
  id: number;
  name: string;
  voteCount: number;
  symbol?: string;
}

interface ResultsPanelProps {
  candidates: Candidate[];
  onBack?: () => void;
  electionName?: string;
  startTime?: number | null;
  status?: string;
  duration?: number;
}

export const ResultsPanel: React.FC<ResultsPanelProps> = ({ candidates, onBack, electionName, startTime, status, duration = 24 }) => {
  const [now, setNow] = React.useState(Date.now());

  React.useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const data = candidates.map(c => ({
    name: c.name,
    votes: c.voteCount
  }));

  const totalVotes = candidates.reduce((sum, c) => sum + c.voteCount, 0);
  const winner = [...candidates].sort((a, b) => b.voteCount - a.voteCount)[0];

  const announcementTime = startTime ? startTime + (duration * 60 * 60 * 1000) : null;
  const isAnnounced = !announcementTime || now >= announcementTime;

  const COLORS = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444'];

  return (
    <div className="p-5 max-w-[420px] mx-auto flex flex-col gap-4">
      {onBack && (
        <button 
          onClick={onBack}
          className="inline-flex items-center gap-[6px] text-white/60 hover:text-white transition-colors group mb-5 text-[13px] font-medium uppercase tracking-[1px] py-2 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>
      )}

      <div className="flex flex-col gap-4 w-full">
        {electionName && (
          <div className="px-2 mb-2">
            <p className="text-[10px] font-black text-blue-400 uppercase tracking-[0.2em] mb-1">Current Election</p>
            <h1 className="text-2xl font-black text-white">{electionName}</h1>
          </div>
        )}

        {/* Live Standings */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full p-6 rounded-[32px] bg-white/5 border border-white/10 box-border"
        >
          <div className="flex items-center gap-2 mb-6">
            <BarChart3 className="w-5 h-5 text-blue-400" />
            <h2 className="text-[18px] font-bold text-white">Live Standings</h2>
          </div>
          
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="#ffffff50" 
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  interval={0}
                />
                <YAxis 
                  stroke="#ffffff50" 
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip 
                  cursor={{ fill: '#ffffff05' }}
                  contentStyle={{ 
                    backgroundColor: '#0a1628', 
                    border: '1px solid #ffffff10',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px'
                  }}
                />
                <Bar dataKey="votes" radius={[6, 6, 0, 0]}>
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Current Leader */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="w-full p-8 rounded-[32px] bg-gradient-to-br from-gold-400/10 to-transparent border border-gold-400/20 box-border relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-gold-400/5 rounded-full blur-3xl -mr-16 -mt-16" />
          
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-4">
              <Trophy className="w-5 h-5 text-gold-400" />
              <h2 className="text-[14px] font-black text-gold-400 uppercase tracking-widest">
                {isAnnounced ? 'Election Winner' : 'Winner Announcement'}
              </h2>
            </div>
            
            {!isAnnounced ? (
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-end">
                  <p className="text-white/40 text-sm font-bold uppercase tracking-wider">Revealing in</p>
                  {announcementTime && (
                    <p className="text-blue-400 text-[10px] font-black uppercase tracking-widest">
                      Ends: {new Date(announcementTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  )}
                </div>
                <div className="text-[32px] font-black text-white font-mono">
                  {(() => {
                    const diff = announcementTime! - now;
                    const h = Math.floor(diff / (1000 * 60 * 60));
                    const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                    const s = Math.floor((diff % (1000 * 60)) / 1000);
                    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
                  })()}
                </div>
                {announcementTime && (
                  <p className="text-white/20 text-[10px] font-bold uppercase tracking-[0.2em] mt-2">
                    Scheduled for {new Date(announcementTime).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                  </p>
                )}
              </div>
            ) : totalVotes > 0 ? (
              <div className="flex items-center gap-6">
                {winner.symbol && (
                  <div className="w-20 h-20 rounded-2xl bg-white/5 border border-white/10 p-2 flex items-center justify-center shadow-2xl">
                    <img src={winner.symbol} alt="" className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                  </div>
                )}
                <div>
                  <p className="text-[32px] font-black text-white mb-1 leading-tight">{winner.name}</p>
                  <div className="flex items-baseline gap-2">
                    <p className="text-[20px] text-emerald-400 font-black">{winner.voteCount}</p>
                    <p className="text-[14px] text-white/40 font-bold uppercase tracking-wider">Votes Received</p>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-white/30 italic">No votes cast yet</p>
            )}
          </div>

          <div className="mt-8 pt-6 border-t border-white/10 flex justify-between items-center">
            <p className="text-white/40 text-[12px] font-bold uppercase tracking-widest">Total Participation</p>
            <p className="text-white font-black text-[20px]">{totalVotes}</p>
          </div>
        </motion.div>

        {/* Detailed Breakdown */}
        <div className="w-full p-8 rounded-[32px] bg-white/5 border border-white/10 box-border">
          <h3 className="text-white font-black mb-6 text-[18px]">Detailed Breakdown</h3>
          <div className="space-y-6">
            {candidates.map((c, i) => (
              <div key={c.id} className="flex flex-col gap-3">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    {c.symbol && (
                      <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/5 p-1 flex items-center justify-center">
                        <img src={c.symbol} alt="" className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                      </div>
                    )}
                    <span className="text-white font-bold text-[15px]">{c.name}</span>
                  </div>
                  <span className="text-white/40 text-[12px] font-mono">{c.voteCount} votes</span>
                </div>
                <div className="w-full h-2.5 bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${totalVotes > 0 ? (c.voteCount / totalVotes) * 100 : 0}%` }}
                    className="h-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]"
                    style={{ backgroundColor: COLORS[i % COLORS.length] }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>

  );
};
