import React, { useRef } from 'react';
import { UserPlus, PlusCircle, Play, Square, ExternalLink, Users, ChevronLeft, CheckCircle2, Trash2, Clock, Trophy, Upload, Image as ImageIcon, Sparkles, BarChart3 as ChartIcon, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { testVoters } from '../constants/testVoters';
import { Election } from '../hooks/useVoting';

interface AdminPanelProps {
  bulkRegister: (hashes: string[]) => Promise<void>;
  addCandidate: (name: string) => Promise<void>;
  toggleVoting: (status: boolean) => Promise<void>;
  votingActive: boolean;
  txHash: string | null;
  loading: boolean;
  onBack?: () => void;
  onLogout?: () => void;
  account: string | null;
  connectWallet: () => Promise<void>;
  elections: Election[];
  createElection: (name: string, duration: number, candidates: { name: string, symbol: string }[]) => void;
  startElection: (id: string) => Promise<void>;
  stopElection: (id: string) => Promise<void>;
  clearElections: () => void;
  resetAllData: () => void;
  fetchData: () => Promise<void>;
}

const COLORS = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444'];

const CountdownTimer = ({ endTime }: { endTime: number }) => {
  const [timeLeft, setTimeLeft] = React.useState(endTime - Date.now());

  React.useEffect(() => {
    const timer = setInterval(() => {
      const remaining = endTime - Date.now();
      if (remaining <= 0) {
        clearInterval(timer);
        setTimeLeft(0);
      } else {
        setTimeLeft(remaining);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [endTime]);

  if (timeLeft <= 0) return <span className="text-red-500 font-bold text-xs uppercase tracking-wider">Election Ended</span>;

  const hours = Math.floor(timeLeft / (1000 * 60 * 60));
  const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);

  return (
    <div className="flex items-center gap-1.5 font-mono text-gold-400 text-sm font-bold">
      <Clock className="w-3.5 h-3.5" />
      <span>
        {hours.toString().padStart(2, '0')}:
        {minutes.toString().padStart(2, '0')}:
        {seconds.toString().padStart(2, '0')}
      </span>
    </div>
  );
};

export const AdminPanel: React.FC<AdminPanelProps> = ({
  bulkRegister,
  addCandidate,
  toggleVoting,
  votingActive,
  txHash,
  loading,
  onBack,
  onLogout,
  account,
  connectWallet,
  elections,
  createElection,
  startElection,
  stopElection,
  clearElections,
  resetAllData,
  fetchData
}) => {
  const [electionName, setElectionName] = React.useState('');
  const [duration, setDuration] = React.useState('');
  const [candidates, setCandidates] = React.useState<{ name: string, symbol: string }[]>([]);
  const [newCandidateName, setNewCandidateName] = React.useState('');
  const [newCandidateSymbol, setNewCandidateSymbol] = React.useState('');
  const [isDragging, setIsDragging] = React.useState(false);
  const [showResetConfirm, setShowResetConfirm] = React.useState(false);
  const [notification, setNotification] = React.useState<{ message: string, type: 'success' | 'error' | 'info' } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showNotify = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement> | React.DragEvent) => {
    let file: File | null = null;
    
    if ('files' in e.target && e.target.files) {
      file = e.target.files[0];
    } else if ('dataTransfer' in e && e.dataTransfer.files) {
      file = e.dataTransfer.files[0];
    }

    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewCandidateSymbol(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileSelect(e);
  };

  const seedCartoonElection = () => {
    if (!account) {
      showNotify("Please connect your wallet first!", 'error');
      return;
    }

    const cartoonCandidates = [
      { name: 'BEN10', symbol: 'https://picsum.photos/seed/ben10/200' },
      { name: 'POKEMON', symbol: 'https://picsum.photos/seed/pokemon/200' },
      { name: 'DORA BUJI', symbol: 'https://picsum.photos/seed/dora/200' },
      { name: 'SHINCHAN', symbol: 'https://picsum.photos/seed/shinchan/200' }
    ];
    
    // Actually create the election instead of just setting form state
    createElection('Cartoon Election 2026', 10, cartoonCandidates);
    showNotify("Cartoon Election template (10 Hours) has been initialized successfully!", 'success');
  };

  const handleBulkRegister = async () => {
    if (!account) {
      showNotify("Please connect your wallet first!", 'error');
      return;
    }
    const aadhaarNumbers = testVoters.map(v => v.aadhaarNumber);
    await bulkRegister(aadhaarNumbers);
  };

  const handleAddCandidateToForm = () => {
    if (newCandidateName && newCandidateSymbol) {
      setCandidates([...candidates, { name: newCandidateName, symbol: newCandidateSymbol }]);
      setNewCandidateName('');
      setNewCandidateSymbol('');
    }
  };

  const removeCandidateFromForm = (index: number) => {
    setCandidates(candidates.filter((_, i) => i !== index));
  };

  const handleCreateElection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!account) {
      showNotify("Please connect your wallet first!", 'error');
      return;
    }
    if (candidates.length < 2) {
      showNotify("Please add at least 2 candidates.", 'error');
      return;
    }
    createElection(electionName, Number(duration), candidates);
    setElectionName('');
    setDuration('');
    setCandidates([]);
    showNotify("Election draft created successfully!", 'success');
  };

  return (
    <div className="p-5 max-w-[480px] mx-auto flex flex-col gap-6 pb-20">
      <div className="flex items-center justify-between">
        {onBack && (
          <button 
            onClick={onBack}
            className="inline-flex items-center gap-[6px] text-white/60 hover:text-white transition-colors group text-[13px] font-medium uppercase tracking-[1px] py-2 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
        )}
        {onLogout && (
          <button 
            onClick={onLogout}
            className="ml-auto inline-flex items-center gap-[6px] text-red-400 hover:text-red-300 transition-colors group text-[13px] font-bold uppercase tracking-[1px] py-2 cursor-pointer"
          >
            <span>🚪 Logout</span>
          </button>
        )}
      </div>

      {!account && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full p-6 rounded-[24px] bg-orange-500/10 border border-orange-500/30 box-border"
        >
          <h2 className="text-[18px] font-bold text-orange-400 mb-2">Wallet Not Connected</h2>
          <p className="text-white/60 text-[14px] mb-4 leading-relaxed">You must connect your MetaMask wallet (Owner account) to perform administrative actions.</p>
          <button
            onClick={connectWallet}
            className="w-full h-[52px] rounded-[26px] bg-orange-500 hover:bg-orange-600 text-white font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20"
          >
            <ExternalLink className="w-5 h-5" />
            Connect Admin Wallet
          </button>
        </motion.div>
      )}
      
      <div className="flex flex-col gap-6 w-full">
        {/* Create Election */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full p-8 rounded-[32px] bg-white/5 border border-white/10 box-border relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl -mr-16 -mt-16" />
          
          <h2 className="text-[24px] font-black text-white mb-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <PlusCircle className="w-6 h-6 text-blue-400" />
              Create New Election
            </div>
            <button 
              type="button"
              onClick={seedCartoonElection}
              className="text-[10px] font-black text-blue-400 bg-blue-400/10 px-3 py-1.5 rounded-full border border-blue-400/20 hover:bg-blue-400/20 transition-all flex items-center gap-1.5"
            >
              <Sparkles className="w-3 h-3" />
              Quick Seed
            </button>
          </h2>
          
          <form onSubmit={handleCreateElection} className="space-y-6">
            <div className="space-y-4">
              <div>
                <label className="text-[11px] font-bold text-white/40 uppercase tracking-[0.2em] mb-2 block">Election Title</label>
                <input
                  type="text"
                  placeholder="e.g. 2026 General Assembly"
                  value={electionName}
                  onChange={(e) => setElectionName(e.target.value)}
                  className="w-full h-[54px] rounded-[16px] bg-black/40 border border-white/10 text-white px-5 text-[15px] focus:border-blue-500/50 outline-none transition-all"
                  required
                />
              </div>
              
              <div>
                <label className="text-[11px] font-bold text-white/40 uppercase tracking-[0.2em] mb-2 block">Duration (Hours)</label>
                <input
                  type="number"
                  placeholder="e.g. 10"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full h-[54px] rounded-[16px] bg-black/40 border border-white/10 text-white px-5 text-[15px] focus:border-blue-500/50 outline-none transition-all"
                  required
                />
              </div>
            </div>

            <div className="pt-4 border-t border-white/5">
              <label className="text-[11px] font-bold text-white/40 uppercase tracking-[0.2em] mb-4 block">Add Candidates</label>
              
              <div className="space-y-3 mb-4">
                <div className="flex flex-col gap-3">
                  <input
                    type="text"
                    placeholder="Candidate Name"
                    value={newCandidateName}
                    onChange={(e) => setNewCandidateName(e.target.value)}
                    className="w-full h-[48px] rounded-[12px] bg-white/5 border border-white/10 text-white px-4 text-[13px] outline-none focus:border-blue-500/30 transition-all"
                  />
                  
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={onDragOver}
                    onDragLeave={onDragLeave}
                    onDrop={onDrop}
                    className={`relative w-full h-[100px] rounded-[16px] border-2 border-dashed transition-all flex flex-col items-center justify-center gap-2 cursor-pointer overflow-hidden ${
                      isDragging ? 'border-blue-500 bg-blue-500/10' : 'border-white/10 bg-white/5 hover:bg-white/[0.08]'
                    }`}
                  >
                    <input 
                      type="file" 
                      ref={fileInputRef}
                      onChange={handleFileSelect}
                      className="hidden" 
                      accept="image/*"
                    />
                    
                    {newCandidateSymbol ? (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/60 group">
                        <img src={newCandidateSymbol} alt="Preview" className="w-full h-full object-contain" />
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
                          <Upload className="w-6 h-6 text-white" />
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
                          <ImageIcon className="w-5 h-5 text-white/30" />
                        </div>
                        <p className="text-[11px] font-bold text-white/40 uppercase tracking-wider">Drag & Drop Symbol or Click</p>
                      </>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleAddCandidateToForm}
                  disabled={!newCandidateName || !newCandidateSymbol}
                  className="w-full h-[44px] rounded-[12px] bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 text-[13px] font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-30"
                >
                  <PlusCircle className="w-4 h-4" />
                  Add Candidate to Election
                </button>
              </div>

              <div className="space-y-2 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                <AnimatePresence>
                  {candidates.map((c, i) => (
                    <motion.div 
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      className="flex items-center justify-between p-3 rounded-[12px] bg-white/5 border border-white/5"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-white/10 overflow-hidden border border-white/10">
                          <img src={c.symbol} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        </div>
                        <span className="text-[13px] font-medium text-white">{c.name}</span>
                      </div>
                      <button 
                        type="button"
                        onClick={() => removeCandidateFromForm(i)}
                        className="text-white/20 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !electionName || !duration || candidates.length < 2 || !account}
              className="w-full h-[56px] rounded-[28px] bg-blue-500 hover:bg-blue-600 text-white font-black text-[16px] shadow-xl shadow-blue-500/20 disabled:opacity-50 transition-all mt-4"
            >
              Initialize Election
            </button>
          </form>
        </motion.div>

        {/* Election Control List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-[20px] font-black text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-gold-400" />
              Active & Draft Elections
            </h2>
            <button 
              onClick={() => fetchData()}
              className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-white/60 transition-all"
              title="Refresh Data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
          
          <div className="space-y-4">
            {elections.length === 0 ? (
              <div className="p-10 text-center rounded-[32px] border-2 border-dashed border-white/5">
                <p className="text-white/30 text-sm">No elections created yet.</p>
              </div>
            ) : (
              elections.map((election) => (
                <motion.div 
                  key={election.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={`p-6 rounded-[32px] border transition-all ${
                    election.status === 'active' 
                      ? 'bg-emerald-500/5 border-emerald-500/20' 
                      : election.status === 'ended'
                      ? 'bg-white/2 border-white/5 opacity-60'
                      : 'bg-white/5 border-white/10'
                  }`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-[18px] font-bold text-white">{election.name}</h3>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                          election.status === 'active' ? 'bg-emerald-500/20 text-emerald-400' : 
                          election.status === 'ended' ? 'bg-red-500/20 text-red-400' : 'bg-white/10 text-white/40'
                        }`}>
                          {election.status}
                        </span>
                      </div>
                      <p className="text-white/40 text-xs">{election.candidates.length} Candidates • {election.duration}h Duration</p>
                    </div>
                    
                    {election.status === 'active' && election.endTime && (
                      <CountdownTimer endTime={election.endTime} />
                    )}
                  </div>

                  {/* Live Standings / Results Preview with BarChart */}
                  <div className="mb-6 space-y-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <ChartIcon className="w-3 h-3 text-blue-400" />
                        <span className="text-[10px] font-bold text-white/30 uppercase tracking-widest">Live Standings</span>
                      </div>
                      <span className="text-[10px] font-bold text-white/30 uppercase tracking-widest">
                        Total: {election.candidates.reduce((sum, c) => sum + c.voteCount, 0)}
                      </span>
                    </div>
                    
                    <div className="h-[120px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={election.candidates.map(c => ({ name: c.name, votes: c.voteCount }))}>
                          <XAxis dataKey="name" hide />
                          <YAxis hide />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: '#0a1628', 
                              border: '1px solid #ffffff10',
                              borderRadius: '8px',
                              fontSize: '10px'
                            }}
                          />
                          <Bar dataKey="votes" radius={[4, 4, 0, 0]}>
                            {election.candidates.map((_, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {election.candidates.map((c, i) => (
                        <div key={c.id} className="flex items-center justify-between p-2 rounded-lg bg-white/5 border border-white/5">
                          <span className="text-[10px] font-bold text-white/60 truncate max-w-[60px]">{c.name}</span>
                          <span className="text-[10px] font-black text-white">{c.voteCount}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-3">
                    {election.status === 'draft' && (
                      <button
                        onClick={() => startElection(election.id)}
                        disabled={loading || !account}
                        className="flex-1 h-[48px] rounded-[16px] bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 disabled:opacity-50"
                      >
                        <Play className="w-4 h-4 fill-current" />
                        Start Voting
                      </button>
                    )}
                    
                    {election.status === 'active' && (
                      <div className="flex flex-col gap-2 flex-1">
                        <button
                          onClick={() => stopElection(election.id)}
                          disabled={loading || !account}
                          className="w-full h-[48px] rounded-[16px] bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 font-bold text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                          <Square className="w-4 h-4 fill-current" />
                          End Election
                        </button>
                      </div>
                    )}

                    {election.status === 'ended' && (
                      <div className="flex-1 h-[48px] rounded-[16px] bg-white/5 border border-white/5 flex items-center justify-center text-white/40 text-xs font-bold uppercase tracking-widest">
                        Election Completed
                      </div>
                    )}
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>

        {/* Voter Management (Bulk Register) */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full p-6 rounded-[32px] bg-white/5 border border-white/10 box-border"
        >
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-[18px] font-bold text-white">Global Voter Registry</h2>
            <div className="px-2 py-1 rounded-md bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-black uppercase">
              {testVoters.length} Identities
            </div>
          </div>
          <p className="text-white/40 text-[13px] leading-relaxed mb-5">
            Register all {testVoters.length} pre-defined test identities to the blockchain. This ensures they are eligible to vote in any active election.
          </p>
          <button
            onClick={handleBulkRegister}
            disabled={loading || !account}
            className="w-full h-[56px] rounded-[28px] bg-blue-500 hover:bg-blue-600 text-white font-black text-[16px] shadow-xl shadow-blue-500/20 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
            ) : (
              <UserPlus className="w-5 h-5" />
            )}
            {loading ? 'Processing Registration...' : 'Bulk Register Voters'}
          </button>
          {txHash && (
            <p className="text-[10px] text-blue-400 font-mono mt-3 text-center truncate">
              TX: {txHash}
            </p>
          )}
        </motion.div>

        {/* Reset System */}
        <div className="pt-4 pb-10">
          <AnimatePresence>
            {showResetConfirm ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="p-6 rounded-[24px] bg-red-500/10 border border-red-500/30 flex flex-col gap-4"
              >
                <div className="flex items-center gap-3 text-red-500">
                  <Trash2 className="w-6 h-6" />
                  <h3 className="text-sm font-black uppercase tracking-widest">Confirm System Reset</h3>
                </div>
                <p className="text-xs text-red-400/80 font-bold leading-relaxed">
                  This will clear ALL elections and voting history. This action is irreversible.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => resetAllData()}
                    className="flex-1 h-[44px] rounded-[12px] bg-red-500 text-white text-[12px] font-black uppercase tracking-widest hover:bg-red-600 transition-all"
                  >
                    Yes, Reset All
                  </button>
                  <button
                    onClick={() => setShowResetConfirm(false)}
                    className="flex-1 h-[44px] rounded-[12px] bg-white/5 text-white/60 text-[12px] font-bold uppercase tracking-widest hover:bg-white/10 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </motion.div>
            ) : (
              <button
                onClick={() => setShowResetConfirm(true)}
                className="w-full h-[44px] rounded-[12px] bg-red-500/10 hover:bg-red-500/20 text-red-500 text-[12px] font-bold uppercase tracking-widest transition-all border border-red-500/20"
              >
                Reset System Data
              </button>
            )}
          </AnimatePresence>
        </div>

        {/* Global Notification */}
        <AnimatePresence>
          {notification && (
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className={`fixed bottom-24 left-6 right-6 z-[200] p-4 rounded-2xl border backdrop-blur-xl flex items-center gap-3 shadow-2xl ${
                notification.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' :
                notification.type === 'error' ? 'bg-red-500/10 border-red-500/30 text-red-400' :
                'bg-blue-500/10 border-blue-500/30 text-blue-400'
              }`}
            >
              {notification.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : 
               notification.type === 'error' ? <Trash2 className="w-5 h-5" /> : 
               <Sparkles className="w-5 h-5" />}
              <span className="text-xs font-bold">{notification.message}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
