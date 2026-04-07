import React, { useState } from 'react';
import { ShieldAlert, User, Lock, Eye, EyeOff, ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AdminAuthProps {
  onLogin: () => void;
  onBack: () => void;
}

export const AdminAuth: React.FC<AdminAuthProps> = ({ onLogin, onBack }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(false);

    // Hardcoded credentials
    if (username === 'votechain_admin' && password === 'Admin@2026') {
      await new Promise(resolve => setTimeout(resolve, 1500));
      setSuccess(true);
      await new Promise(resolve => setTimeout(resolve, 1000));
      onLogin();
    } else {
      await new Promise(resolve => setTimeout(resolve, 1000));
      setError(true);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center px-6 py-12 bg-navy-900 relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-gold-400/10 rounded-full blur-[120px] animate-pulse" />
      
      <button 
        onClick={onBack}
        className="absolute top-8 left-8 flex items-center gap-2 text-white/40 hover:text-white transition-colors group font-bold uppercase tracking-widest text-xs"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        Back to Selection
      </button>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-[420px] relative z-10"
      >
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-gold-400/10 rounded-[2rem] flex items-center justify-center border border-gold-400/20 mx-auto mb-6 shadow-2xl shadow-gold-400/10">
            <ShieldAlert className="w-12 h-12 text-gold-400" />
          </div>
          <h1 className="text-3xl font-black text-white mb-2">Admin Authentication</h1>
          <p className="text-white/50 text-sm">Enter admin credentials to access control panel</p>
        </div>

        <form onSubmit={handleLogin} className="glass-card !p-8 rounded-[32px] border border-gold-400/20 space-y-6">
          <AnimatePresence>
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0, x: [-10, 10, -10, 10, 0] }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-red-500/10 border border-red-500/30 rounded-2xl p-4 flex items-center gap-3 text-red-400 text-sm font-bold"
              >
                <ShieldAlert className="w-5 h-5 shrink-0" />
                Invalid credentials. Access denied.
              </motion.div>
            )}
            {success && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-green-500/10 border border-green-500/30 rounded-2xl p-4 flex items-center gap-3 text-green-400 text-sm font-bold"
              >
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                Access Granted. Redirecting...
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-4">
            <div className="relative group">
              <User className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors ${error ? 'text-red-400' : 'text-gold-400/50 group-focus-within:text-gold-400'}`} />
              <input
                type="text"
                placeholder="Admin Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className={`w-full h-14 bg-white/5 border-2 rounded-2xl pl-12 pr-4 text-white outline-none transition-all ${error ? 'border-red-500/50 bg-red-500/5' : 'border-white/10 focus:border-gold-400/50 focus:bg-gold-400/5'}`}
                required
              />
            </div>

            <div className="relative group">
              <Lock className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors ${error ? 'text-red-400' : 'text-gold-400/50 group-focus-within:text-gold-400'}`} />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Admin Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`w-full h-14 bg-white/5 border-2 rounded-2xl pl-12 pr-12 text-white outline-none transition-all ${error ? 'border-red-500/50 bg-red-500/5' : 'border-white/10 focus:border-gold-400/50 focus:bg-gold-400/5'}`}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || success}
            className="w-full h-14 rounded-2xl bg-gradient-to-r from-gold-500 to-gold-400 text-navy-900 font-black text-lg shadow-xl shadow-gold-400/20 flex items-center justify-center gap-2 hover:from-gold-400 hover:to-gold-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <Loader2 className="w-6 h-6 animate-spin" />
            ) : (
              <>
                <Lock className="w-5 h-5" />
                Access Admin Panel
              </>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
};
