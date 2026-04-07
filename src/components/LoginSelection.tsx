import React from 'react';
import { ShieldCheck, Vote, Lock } from 'lucide-react';
import { motion } from 'motion/react';

interface LoginSelectionProps {
  onSelectVoter: () => void;
  onSelectAdmin: () => void;
}

export const LoginSelection: React.FC<LoginSelectionProps> = ({ onSelectVoter, onSelectAdmin }) => {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center px-6 py-12 bg-navy-900 relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[120px] animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-gold-400/10 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }} />

      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12 relative z-10"
      >
        <div className="w-20 h-20 bg-gold-400/10 rounded-[2rem] flex items-center justify-center border border-gold-400/20 mx-auto mb-6 shadow-2xl shadow-gold-400/10">
          <ShieldCheck className="w-12 h-12 text-gold-400" />
        </div>
        <h1 className="text-5xl font-black tracking-tighter bg-gradient-to-br from-white to-blue-400 bg-clip-text text-transparent mb-2">
          VoteChain
        </h1>
        <p className="text-sm tracking-[0.3em] uppercase text-white/40 font-bold">
          Select Login Type
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-[800px] relative z-10">
        {/* Voter Card */}
        <motion.div
          whileHover={{ scale: 1.03, y: -5 }}
          whileTap={{ scale: 0.98 }}
          onClick={onSelectVoter}
          className="glass-card !p-8 rounded-[32px] border border-blue-500/30 cursor-pointer group transition-all duration-300 hover:shadow-[0_20px_50px_rgba(21,101,192,0.2)]"
        >
          <div className="flex flex-col items-center text-center">
            <div className="w-20 h-20 bg-blue-500/10 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-blue-500/20 transition-colors">
              <span className="text-5xl">🗳️</span>
            </div>
            <h2 className="text-2xl font-bold text-white mb-3">Voter Login</h2>
            <p className="text-white/50 text-sm leading-relaxed mb-8">
              Cast your vote securely using Aadhaar + MetaMask wallet verification.
            </p>
            <button className="w-full h-14 rounded-2xl bg-[#1565C0] text-white font-bold text-lg shadow-lg shadow-blue-900/20 flex items-center justify-center gap-2 group-hover:bg-[#1976D2] transition-all">
              <Vote className="w-5 h-5" />
              Login as Voter
            </button>
          </div>
        </motion.div>

        {/* Admin Card */}
        <motion.div
          whileHover={{ scale: 1.03, y: -5 }}
          whileTap={{ scale: 0.98 }}
          onClick={onSelectAdmin}
          className="glass-card !p-8 rounded-[32px] border border-gold-400/30 cursor-pointer group transition-all duration-300 hover:shadow-[0_20px_50px_rgba(255,215,0,0.15)]"
        >
          <div className="flex flex-col items-center text-center">
            <div className="w-20 h-20 bg-gold-400/10 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-gold-400/20 transition-colors">
              <span className="text-5xl">🔐</span>
            </div>
            <h2 className="text-2xl font-bold text-white mb-3">Admin Login</h2>
            <p className="text-white/50 text-sm leading-relaxed mb-8">
              Manage elections, register voters, and add candidates to the blockchain.
            </p>
            <button className="w-full h-14 rounded-2xl bg-[#FFD700] text-navy-900 font-bold text-lg shadow-lg shadow-gold-400/10 flex items-center justify-center gap-2 group-hover:bg-[#FFC107] transition-all">
              <Lock className="w-5 h-5" />
              Login as Admin
            </button>
          </div>
        </motion.div>
      </div>

      <div className="mt-12 text-white/20 text-[10px] font-bold uppercase tracking-[0.2em] relative z-10">
        Decentralized Voting Protocol v2.0
      </div>
    </div>
  );
};
