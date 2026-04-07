import React, { useState, useEffect, useRef } from 'react';
import html2canvas from 'html2canvas';
import { useVoting } from './hooks/useVoting';
import { AdminPanel } from './components/AdminPanel';
import { VotingPanel } from './components/VotingPanel';
import { ResultsPanel } from './components/ResultsPanel';
import { LoginPage } from './components/LoginPage';
import { AdminAuth } from './components/AdminAuth';
import { LoginSelection } from './components/LoginSelection';
import { 
  LayoutDashboard, 
  Vote, 
  BarChart3, 
  ShieldAlert, 
  Loader2, 
  XCircle, 
  LogOut, 
  Info, 
  ExternalLink,
  Home,
  History,
  User,
  X,
  MapPin,
  ShieldCheck,
  ChevronRight,
  ChevronLeft,
  Fingerprint,
  Wallet,
  Globe,
  Smartphone,
  Download,
  Award,
  Calendar,
  Hash,
  RefreshCw,
  Users,
  CheckCircle2,
  Sparkles,
  Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { sendOTP, verifyOTPCode } from './services/otpService';
import { testVoters } from './constants/testVoters';

type Tab = 'home' | 'history' | 'profile' | 'results' | 'admin' | 'voters';

const DisclaimerBanner = () => (
  <div className="bg-gold-400 text-navy-900 py-[10px] px-5 text-center font-bold text-[12px] flex items-center justify-center gap-2 sticky top-0 z-[999] shadow-lg box-border w-full tracking-[0.5px]">
    <Info className="w-3 h-3" />
    <span className="uppercase tracking-wider">⚠️ DEMO PROJECT — All voter data is fictional and created for demonstration only.</span>
  </div>
);

const CertificateModal = ({ isOpen, onClose, voterName, voterId, txHash, date, electionName }: { isOpen: boolean; onClose: () => void; voterName: string; voterId: string; txHash: string; date: string; electionName: string }) => {
  const certificateRef = useRef<HTMLDivElement>(null);

  const downloadCertificate = async () => {
    if (certificateRef.current) {
      const canvas = await html2canvas(certificateRef.current, {
        backgroundColor: '#0a192f',
        scale: 2
      });
      const link = document.createElement('a');
      link.download = `VoteChain_Certificate_${voterName.replace(/\s/g, '_')}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-[300]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed inset-4 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-[500px] z-[310] flex flex-col gap-6"
          >
            <div 
              ref={certificateRef}
              style={{ 
                backgroundColor: '#0A1628', 
                borderColor: 'rgba(255, 215, 0, 0.3)',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
              }}
              className="relative aspect-[1.4/1] border-4 rounded-3xl p-8 overflow-hidden"
            >
              {/* Decorative Elements */}
              <div style={{ borderColor: '#FFD700' }} className="absolute top-0 left-0 w-32 h-32 border-l-4 border-t-4 rounded-tl-2xl" />
              <div style={{ borderColor: '#FFD700' }} className="absolute top-0 right-0 w-32 h-32 border-r-4 border-t-4 rounded-tr-2xl" />
              <div style={{ borderColor: '#FFD700' }} className="absolute bottom-0 left-0 w-32 h-32 border-l-4 border-b-4 rounded-bl-2xl" />
              <div style={{ borderColor: '#FFD700' }} className="absolute bottom-0 right-0 w-32 h-32 border-r-4 border-b-4 rounded-br-2xl" />
              <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '24px 24px' }} />
              
              <div className="relative z-10 flex flex-col items-center text-center h-full justify-between py-4">
                <div className="flex flex-col items-center gap-2">
                  <div style={{ backgroundColor: '#FFD700', boxShadow: '0 10px 15px -3px rgba(255, 215, 0, 0.2)' }} className="w-12 h-12 rounded-xl flex items-center justify-center mb-2">
                    <ShieldCheck style={{ color: '#0A1628' }} className="w-7 h-7" />
                  </div>
                  <h2 style={{ color: '#FFD700' }} className="font-black tracking-[0.2em] uppercase text-sm">Certificate of Participation</h2>
                  <div style={{ backgroundColor: 'rgba(255, 215, 0, 0.3)' }} className="h-[1px] w-24" />
                </div>

                <div className="space-y-4">
                  <p style={{ color: 'rgba(255, 255, 255, 0.6)' }} className="text-xs italic">This is to certify that</p>
                  <h1 style={{ color: '#FFFFFF' }} className="text-4xl font-black tracking-tight">{voterName}</h1>
                  <p style={{ color: 'rgba(255, 255, 255, 0.6)' }} className="text-xs max-w-[300px] mx-auto leading-relaxed">
                    has successfully exercised their democratic right in the 
                    <span style={{ color: '#FFD700' }} className="font-bold"> {electionName} </span>
                    via the VoteChain Decentralized Protocol.
                  </p>
                </div>

                <div className="grid grid-cols-2 w-full gap-8 mt-4">
                  <div className="text-left space-y-1">
                    <p style={{ color: 'rgba(255, 255, 255, 0.3)' }} className="text-[8px] uppercase font-bold tracking-widest">Voter ID</p>
                    <p style={{ color: '#FFFFFF' }} className="text-[10px] font-mono">{voterId}</p>
                  </div>
                  <div className="text-right space-y-1">
                    <p style={{ color: 'rgba(255, 255, 255, 0.3)' }} className="text-[8px] uppercase font-bold tracking-widest">Date Issued</p>
                    <p style={{ color: '#FFFFFF' }} className="text-[10px] font-mono">{date}</p>
                  </div>
                </div>

                <div style={{ borderTopColor: 'rgba(255, 255, 255, 0.1)' }} className="w-full pt-4 border-t flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div style={{ backgroundColor: 'rgba(66, 165, 245, 0.1)' }} className="w-8 h-8 rounded-lg flex items-center justify-center">
                      <Globe style={{ color: '#42A5F5' }} className="w-4 h-4" />
                    </div>
                    <span style={{ color: 'rgba(255, 255, 255, 0.4)' }} className="text-[8px] font-bold uppercase tracking-widest">Verified on Ethereum</span>
                  </div>
                  <div className="text-right">
                    <p style={{ color: 'rgba(255, 255, 255, 0.2)' }} className="text-[6px] font-mono truncate max-w-[150px]">{txHash}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <button 
                onClick={downloadCertificate}
                className="flex-1 h-14 bg-gold-400 text-navy-900 rounded-2xl font-black flex items-center justify-center gap-2 hover:bg-gold-300 transition-colors shadow-xl shadow-gold-400/20"
              >
                <Download className="w-5 h-5" />
                Download PNG
              </button>
              <button 
                onClick={onClose}
                className="w-14 h-14 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center hover:bg-white/10 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default function App() {
  const {
    account,
    candidates,
    isOwner,
    votingActive,
    loading,
    error,
    txHash,
    connectWallet,
    bulkRegister,
    addCandidate,
    castVote,
    toggleVoting,
    checkStatus,
    hashAadhaar,
    fetchData,
    elections,
    createElection,
    startElection,
    stopElection,
    clearElections,
    resetAllData,
    checkLocalVoteStatus,
    setError,
    activeElection
  } = useVoting();

  const [loginType, setLoginType] = useState<'none' | 'voter' | 'admin'>('none');
  const [adminAuthenticated, setAdminAuthenticated] = useState(false);
  const [voter, setVoter] = useState<{ aadhaar: string; name: string } | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isCertificateOpen, setIsCertificateOpen] = useState(false);
  const [lastTxHash, setLastTxHash] = useState<string | null>(null);
  const [selectedElectionId, setSelectedElectionId] = useState<string | null>(null);

  // OTP State for Election Entry
  const [isOtpModalOpen, setIsOtpModalOpen] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [activeOtpIndex, setActiveOtpIndex] = useState(0);
  const [timer, setTimer] = useState(45);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [demoOtp, setDemoOtp] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [isShake, setIsShake] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const loggedInVoter = voter ? testVoters.find(v => v.aadhaarNumber === voter.aadhaar.replace(/\s/g, '')) : null;

  const handleLogin = (aadhaar: string, name: string) => {
    setVoter({ aadhaar, name });
    setActiveTab('home');
  };

  const handleAdminLogin = () => {
    setAdminAuthenticated(true);
    setActiveTab('admin');
  };

  const handleLogout = () => {
    setVoter(null);
    setAdminAuthenticated(false);
    setLoginType('none');
    setActiveTab('home');
    setIsProfileOpen(false);
  };

  useEffect(() => {
    if (account) {
      fetchData();
    }
  }, [account, fetchData]);

  // Handle successful voting celebration
  useEffect(() => {
    if (txHash) {
      setLastTxHash(txHash);
    } else if (lastTxHash && !loading && !error) {
      // Transaction finished successfully
      confetti({
        particleCount: 200,
        spread: 100,
        origin: { y: 0.6 },
        colors: ['#10b981', '#3b82f6', '#ffffff']
      });
      setLastTxHash(null);
    }
  }, [txHash, loading, error, lastTxHash]);

  useEffect(() => {
    if (isOtpModalOpen && otpSent && timer > 0) {
      const interval = setInterval(() => setTimer(t => t - 1), 1000);
      return () => clearInterval(interval);
    }
  }, [isOtpModalOpen, otpSent, timer]);

  const handleProceedToVote = async () => {
    if (!loggedInVoter) return;
    setIsSendingOtp(true);
    setErrorMsg(null);
    setDemoOtp(null);
    setIsOtpModalOpen(true);
    
    const result = await sendOTP(loggedInVoter.mobile);
    
    setIsSendingOtp(false);
    if (result.success) {
      setOtpSent(true);
      setTimer(45);
    } else {
      setOtpSent(true);
      setTimer(45);
      setDemoOtp(result.demoOTP || null);
    }
  };

  const handleOtpChange = (val: string, index: number) => {
    const cleanVal = val.replace(/\D/g, '').slice(-1);
    if (!cleanVal && val !== '') return;
    
    const newOtp = [...otp];
    newOtp[index] = cleanVal;
    setOtp(newOtp);
    
    if (cleanVal && index < 5) {
      const nextInput = document.getElementById(`modal-otp-${index + 1}`);
      nextInput?.focus();
      setActiveOtpIndex(index + 1);
    }

    if (newOtp.every(d => d !== '') && newOtp.join('').length === 6 && !isVerifyingOtp && !isSuccess) {
      setTimeout(() => {
        handleVerifyOtp(newOtp.join(''));
      }, 300);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`modal-otp-${index - 1}`);
      prevInput?.focus();
      setActiveOtpIndex(index - 1);
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pastedData.length === 6) {
      const newOtp = pastedData.split('');
      setOtp(newOtp);
      handleVerifyOtp(pastedData);
    }
  };

  const handleVerifyOtp = async (enteredOtp: string) => {
    if (!loggedInVoter || isVerifyingOtp || isSuccess) return;
    setIsVerifyingOtp(true);
    setErrorMsg(null);
    
    try {
      const result = await verifyOTPCode(loggedInVoter.mobile, enteredOtp);
      
      if (result.ok) {
        setIsSuccess(true);
        setTimeout(() => {
          setIsOtpModalOpen(false);
          setActiveTab('vote');
          // Reset OTP state
          setOtp(['', '', '', '', '', '']);
          setOtpSent(false);
          setIsSuccess(false);
        }, 800);
      } else {
        setIsShake(true);
        setErrorMsg(result.msg);
        
        // Reset OTP fields immediately on failure
        setOtp(['', '', '', '', '', '']);
        setActiveOtpIndex(0);
        
        setTimeout(() => {
          setIsShake(false);
          document.getElementById('modal-otp-0')?.focus();
        }, 500);
      }
    } catch (err) {
      setErrorMsg("Verification failed. Please try again.");
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning! 🌅";
    if (hour < 17) return "Good Afternoon! ☀️";
    if (hour < 21) return "Good Evening! 🌇";
    return "Good Night! 🌙";
  };

  return (
    <div className="min-h-screen text-white selection:bg-blue-400/30">
      <DisclaimerBanner />
      
      {/* Floating Orbs */}
      <div className="floating-orb top-[-100px] left-[-100px]" />
      <div className="floating-orb bottom-[-100px] right-[-100px]" style={{ animationDelay: '2s', background: 'rgba(66,165,245,0.1)' }} />
      <div className="floating-orb top-[40%] left-[60%]" style={{ animationDelay: '4s', width: '300px', height: '300px' }} />

      {loginType === 'none' && (
        <LoginSelection 
          onSelectVoter={() => setLoginType('voter')}
          onSelectAdmin={() => setLoginType('admin')}
        />
      )}

      {loginType === 'voter' && !voter && (
        <div className="min-h-screen flex flex-col items-center justify-start px-5 pb-10 overflow-y-auto overflow-x-hidden box-border relative z-[1]">
          <LoginPage 
            onLogin={handleLogin} 
            connectWallet={connectWallet} 
            account={account} 
            loading={loading} 
          />
          <button 
            onClick={() => setLoginType('none')}
            className="mt-4 text-white/40 hover:text-white transition-colors font-bold uppercase tracking-widest text-[10px] flex items-center gap-2"
          >
            <ChevronLeft className="w-3 h-3" />
            Back to Selection
          </button>
        </div>
      )}

      {loginType === 'admin' && !adminAuthenticated && (
        <AdminAuth 
          onLogin={handleAdminLogin}
          onBack={() => setLoginType('none')}
        />
      )}

      {((loginType === 'voter' && voter) || (loginType === 'admin' && adminAuthenticated)) && (
        <div className="relative z-[1] pb-[88px]">
          {/* Top Navigation */}
          <nav className="h-16 bg-navy-900/80 backdrop-blur-xl border-b border-white/5 sticky top-[32px] sm:top-[40px] z-50 px-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
                <Vote className="text-white w-5 h-5" />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-extrabold tracking-tighter">VoteChain</span>
                <div className="live-indicator" />
              </div>
            </div>

            {loginType === 'admin' ? (
              <div className="flex items-center gap-3">
                <div className="bg-gold-400/10 border border-gold-400/30 rounded-full px-3 py-1 flex items-center gap-1.5 text-gold-400 font-black text-[10px] uppercase tracking-wider">
                  <span>👑 Admin</span>
                </div>
                <button 
                  onClick={handleLogout}
                  className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/60 hover:text-white transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <button 
                onClick={() => setIsProfileOpen(true)}
                className="w-10 h-10 rounded-full bg-gradient-to-br from-gold-400 to-gold-300 p-[2px] shadow-lg shadow-gold-400/20 hover:scale-105 transition-transform"
              >
                <div className="w-full h-full rounded-full bg-navy-900 flex items-center justify-center text-gold-400 font-bold text-sm">
                  {voter?.name?.split(' ').map(n => n[0]).join('')}
                </div>
              </button>
            )}
          </nav>

          <main className="max-w-[420px] mx-auto px-5 pt-8 pb-[88px]">
            <AnimatePresence mode="wait">
              {activeTab === 'home' && loginType === 'voter' && voter && (
                <motion.div
                  key="home"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="flex flex-col gap-4"
                >
                  {/* Welcome Banner */}
                  <div className="relative rounded-[2rem] p-6 overflow-hidden bg-gradient-to-br from-blue-600 to-navy-800 shadow-2xl">
                    <div className="absolute top-[-50px] right-[-50px] w-48 h-48 rounded-full bg-white/5" />
                    <div className="relative z-10">
                      <p className="text-xs font-medium text-white/70 mb-1">{getGreeting()}</p>
                      <h2 className="text-3xl font-extrabold mb-1">{voter.name}</h2>
                      <div className="flex items-center gap-2 text-white/60 text-sm mb-6">
                        <MapPin className="w-4 h-4" />
                        <span>Chennai Central</span>
                      </div>
                      <div className="bg-black/20 rounded-xl p-3 flex items-center justify-between">
                        <span className="text-[10px] font-bold tracking-widest uppercase">🪪 {loggedInVoter?.voterID}</span>
                        <div className="flex items-center gap-1.5 text-green-400 text-[10px] font-bold uppercase">
                          <ShieldCheck className="w-3 h-3" />
                          <span>Verified Voter</span>
                        </div>
                      </div>
                    </div>
                  </div>

                    {/* Active Elections Section */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between px-2">
                        <h3 className="text-lg font-bold flex items-center gap-2">
                          <Vote className="w-5 h-5 text-blue-400" />
                          Active Elections
                        </h3>
                        <span className="bg-blue-500/20 text-blue-400 text-[10px] font-black px-2 py-0.5 rounded-full uppercase">
                          {elections.filter(e => e.status === 'active').length} Live
                        </span>
                      </div>

                      {elections.filter(e => e.status === 'active').length === 0 ? (
                        <div className="glass-card !p-8 text-center rounded-[20px] border-dashed border-white/10">
                          <p className="text-white/30 text-sm italic">No active elections at the moment.</p>
                        </div>
                      ) : (
                        elections.filter(e => e.status === 'active').map(election => (
                          <div key={election.id} className="glass-card !p-6 rounded-[20px] relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-2xl -mr-12 -mt-12 group-hover:bg-blue-500/10 transition-all" />
                            
                            <div className="flex justify-between items-start mb-4">
                              <div>
                                <h4 className="text-lg font-bold text-white mb-1">{election.name}</h4>
                                <p className="text-white/40 text-[10px] uppercase tracking-widest font-bold">
                                  {election.candidates.length} Candidates Participating
                                </p>
                              </div>
                              {election.endTime && (
                                <div className="bg-black/40 rounded-lg px-2 py-1 border border-white/5">
                                  <div className="flex items-center gap-1.5 text-gold-400 text-[10px] font-mono font-bold">
                                    <Clock className="w-3 h-3" />
                                    <span>
                                      {(() => {
                                        const diff = election.endTime - Date.now();
                                        if (diff <= 0) return "00:00:00";
                                        const h = Math.floor(diff / (1000 * 60 * 60));
                                        const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                                        const s = Math.floor((diff % (1000 * 60)) / 1000);
                                        return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
                                      })()}
                                    </span>
                                  </div>
                                </div>
                              )}
                            </div>

                            {voter && checkLocalVoteStatus(election.id, voter.aadhaar) ? (
                              <div className="flex flex-col gap-2">
                                <div className="w-full p-3 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-green-400" />
                                    <span className="text-green-400 font-bold text-xs">Already Voted</span>
                                  </div>
                                  <button 
                                    onClick={() => {
                                      setSelectedElectionId(election.id);
                                      setIsCertificateOpen(true);
                                    }}
                                    className="text-[10px] font-black text-white/60 hover:text-white uppercase tracking-widest flex items-center gap-1"
                                  >
                                    <Award className="w-3 h-3" />
                                    Certificate
                                  </button>
                                </div>
                                <button 
                                  onClick={() => {
                                    setSelectedElectionId(election.id);
                                    setActiveTab('results');
                                  }}
                                  className="w-full h-[40px] rounded-[12px] bg-white/5 border border-white/10 text-white/60 hover:text-white font-bold text-[12px] transition-all flex items-center justify-center gap-2"
                                >
                                  <BarChart3 className="w-4 h-4" />
                                  <span>View Live Results</span>
                                </button>
                              </div>
                            ) : (
                              <div className="flex flex-col gap-2">
                                <button 
                                  onClick={() => {
                                    setSelectedElectionId(election.id);
                                    handleProceedToVote();
                                  }}
                                  className="w-full h-[48px] rounded-[14px] bg-blue-500 hover:bg-blue-600 text-white font-bold text-[14px] transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20"
                                >
                                  <span>Vote Now</span>
                                  <ChevronRight className="w-4 h-4" />
                                </button>
                                <button 
                                  onClick={() => {
                                    setSelectedElectionId(election.id);
                                    setActiveTab('results');
                                  }}
                                  className="w-full h-[40px] rounded-[12px] bg-white/5 border border-white/10 text-white/60 hover:text-white font-bold text-[12px] transition-all flex items-center justify-center gap-2"
                                >
                                  <BarChart3 className="w-4 h-4" />
                                  <span>View Live Results</span>
                                </button>
                              </div>
                            )}
                          </div>
                        ))
                      )}
                    </div>

                    {/* Recent Activity */}
                    <div className="glass-card !p-6 rounded-[20px]">
                      <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                        <History className="w-5 h-5 text-blue-400" />
                        Recent Activity
                      </h3>
                      <div className="flex flex-col gap-3">
                        {elections.filter(e => voter && checkLocalVoteStatus(e.id, voter.aadhaar)).map(election => (
                          <div key={election.id} className="flex items-center justify-between p-3 rounded-xl bg-green-500/5 border border-green-500/10">
                            <div className="flex items-center gap-3">
                              <div className="w-2 h-2 bg-green-500 rounded-full shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
                              <div>
                                <p className="text-sm font-bold">{election.name}</p>
                                <p className="text-[10px] text-green-400 font-bold uppercase">✅ Participated</p>
                              </div>
                            </div>
                            <span className="text-[10px] text-white/30 font-bold">
                              {election.startTime ? new Date(election.startTime).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'N/A'}
                            </span>
                          </div>
                        ))}
                        {elections.filter(e => voter && checkLocalVoteStatus(e.id, voter.aadhaar)).length === 0 && (
                          <p className="text-center text-white/20 text-xs italic py-4">No recent voting activity.</p>
                        )}
                      </div>
                    </div>
                </motion.div>
              )}

              {activeTab === 'vote' && voter && selectedElectionId && (
                <motion.div
                  key="vote"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <VotingPanel 
                    candidates={elections.find(e => e.id === selectedElectionId)?.candidates || []} 
                    castVote={(candidateId, aadhaar) => castVote(candidateId, aadhaar, selectedElectionId)} 
                    checkStatus={checkStatus}
                    checkLocalVoteStatus={checkLocalVoteStatus}
                    hashAadhaar={hashAadhaar}
                    voterName={voter.name}
                    voterAadhaar={voter.aadhaar}
                    votingActive={votingActive}
                    loading={loading}
                    electionId={selectedElectionId}
                    onBack={() => setActiveTab('home')}
                    onShowCertificate={() => setIsCertificateOpen(true)}
                  />
                </motion.div>
              )}

              {activeTab === 'profile' && loginType === 'voter' && voter && (
                <motion.div
                  key="profile"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="flex flex-col items-center mb-8">
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-gold-400 to-gold-300 p-[3px] shadow-2xl shadow-gold-400/30 mb-4">
                      <div className="w-full h-full rounded-full bg-navy-900 flex items-center justify-center text-gold-400 font-bold text-3xl">
                        {voter.name.split(' ').map(n => n[0]).join('')}
                      </div>
                    </div>
                    <h3 className="text-2xl font-bold">{voter.name}</h3>
                    <div className="mt-2 bg-green-500/20 border border-green-500/30 rounded-full px-3 py-0.5 text-[10px] font-bold text-green-400 uppercase tracking-widest">
                      Verified Voter
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="glass-card !p-4 flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                        <Fingerprint className="w-5 h-5 text-blue-400" />
                      </div>
                      <div>
                        <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest">Voter ID</p>
                        <p className="text-sm font-bold">{loggedInVoter?.voterID}</p>
                      </div>
                    </div>
                    <div className="glass-card !p-4 flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
                        <MapPin className="w-5 h-5 text-purple-400" />
                      </div>
                      <div>
                        <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest">Constituency</p>
                        <p className="text-sm font-bold">Chennai Central</p>
                      </div>
                    </div>
                    <div className="glass-card !p-4 flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center">
                        <Smartphone className="w-5 h-5 text-green-400" />
                      </div>
                      <div>
                        <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest">Aadhaar</p>
                        <p className="text-sm font-bold">XXXX XXXX 9012</p>
                      </div>
                    </div>
                    <div className="glass-card !p-4 flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center">
                        <Wallet className="w-5 h-5 text-orange-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest">Wallet</p>
                        <p className="text-sm font-bold truncate font-mono">{account}</p>
                      </div>
                    </div>
                  </div>

                  <button 
                    onClick={handleLogout}
                    className="w-full h-14 rounded-full bg-red-500/10 border border-red-500/30 text-red-500 font-bold flex items-center justify-center gap-2 hover:bg-red-500 hover:text-white transition-all mt-8"
                  >
                    <LogOut className="w-5 h-5" />
                    <span>Logout Securely</span>
                  </button>
                </motion.div>
              )}
              {activeTab === 'results' && (
                <motion.div
                  key="results"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="flex flex-col gap-4"
                >
                  {selectedElectionId ? (
                    <ResultsPanel 
                      candidates={elections.find(e => e.id === selectedElectionId)?.candidates || candidates} 
                      onBack={() => setSelectedElectionId(null)}
                      electionName={elections.find(e => e.id === selectedElectionId)?.name}
                      startTime={elections.find(e => e.id === selectedElectionId)?.startTime}
                      status={elections.find(e => e.id === selectedElectionId)?.status}
                      duration={elections.find(e => e.id === selectedElectionId)?.duration}
                    />
                  ) : (
                    <div className="space-y-6">
                      <div className="flex items-center justify-between px-2">
                        <h2 className="text-2xl font-bold flex items-center gap-2">
                          <BarChart3 className="w-6 h-6 text-blue-400" />
                          Election Results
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
                          <div className="glass-card !p-8 text-center rounded-[20px] border-dashed border-white/10">
                            <p className="text-white/30 text-sm italic">No elections found.</p>
                          </div>
                        ) : (
                          elections.map(election => (
                            <button 
                              key={election.id}
                              onClick={() => setSelectedElectionId(election.id)}
                              className="w-full glass-card !p-5 rounded-[20px] flex items-center justify-between group hover:bg-white/[0.08] transition-all text-left"
                            >
                              <div className="flex items-center gap-4">
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${election.status === 'active' ? 'bg-blue-500/10 text-blue-400' : 'bg-green-500/10 text-green-400'}`}>
                                  <BarChart3 className="w-6 h-6" />
                                </div>
                                <div>
                                  <h4 className="font-bold text-white">{election.name}</h4>
                                  <div className="flex items-center gap-2 mt-1">
                                    <span className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest ${election.status === 'active' ? 'bg-blue-500/20 text-blue-400' : 'bg-green-500/20 text-green-400'}`}>
                                      {election.status}
                                    </span>
                                    <span className="text-[10px] text-white/30 font-bold">
                                      {election.candidates.reduce((sum, c) => sum + c.voteCount, 0)} Votes
                                    </span>
                                  </div>
                                </div>
                              </div>
                              <ChevronRight className="w-5 h-5 text-white/20 group-hover:text-white transition-colors" />
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === 'admin' && (loginType === 'admin' || isOwner) && (
                <motion.div
                  key="admin"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <AdminPanel 
                    bulkRegister={bulkRegister}
                    addCandidate={addCandidate}
                    toggleVoting={toggleVoting}
                    votingActive={votingActive}
                    txHash={txHash}
                    loading={loading}
                    account={account}
                    connectWallet={connectWallet}
                    elections={elections}
                    createElection={createElection}
                    startElection={startElection}
                    stopElection={stopElection}
                    clearElections={clearElections}
                    resetAllData={resetAllData}
                    fetchData={fetchData}
                    onBack={loginType === 'voter' ? () => setActiveTab('home') : undefined}
                    onLogout={loginType === 'admin' ? handleLogout : undefined}
                  />
                </motion.div>
              )}

              {activeTab === 'voters' && loginType === 'admin' && (
                <motion.div
                  key="voters"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <h2 className="text-2xl font-bold px-2">Registered Voters</h2>
                  <div className="space-y-3">
                    {testVoters.map((v, idx) => (
                      <div key={idx} className="glass-card !p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400 font-bold">
                            {v.name[0]}
                          </div>
                          <div>
                            <p className="font-bold text-sm">{v.name}</p>
                            <p className="text-[10px] text-white/40 font-mono">{v.voterID}</p>
                          </div>
                        </div>
                        <div className="bg-green-500/10 border border-green-500/20 rounded-full px-2 py-0.5 text-[8px] font-bold text-green-500 uppercase">
                          Verified
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {activeTab === 'history' && (
                <motion.div
                  key="history"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <button 
                    onClick={() => setActiveTab('home')}
                    className="inline-flex items-center gap-[6px] text-white/60 hover:text-white transition-colors group mb-5 text-[13px] font-medium uppercase tracking-[1px] py-2 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Back to Home</span>
                  </button>
                  <h2 className="text-2xl font-bold px-2">Voting History</h2>
                  <div className="relative pl-8 space-y-8 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-[2px] before:bg-white/10">
                    {elections.filter(e => voter && checkLocalVoteStatus(e.id, voter.aadhaar)).length === 0 ? (
                      <div className="glass-card !p-8 text-center rounded-[20px] border-dashed border-white/10">
                        <p className="text-white/30 text-sm italic">You haven't participated in any elections yet.</p>
                      </div>
                    ) : (
                      elections.filter(e => voter && checkLocalVoteStatus(e.id, voter.aadhaar)).map(election => (
                        <div key={election.id} className="relative">
                          <div className="absolute -left-[25px] top-1.5 w-3 h-3 rounded-full bg-green-500 shadow-[0_0_12px_rgba(0,200,83,0.5)]" />
                          <div className="glass-card !p-4">
                            <div className="flex justify-between items-start mb-2">
                              <h4 className="font-bold">{election.name}</h4>
                              <span className="bg-green-500/20 text-green-400 text-[8px] font-bold px-2 py-0.5 rounded-full uppercase">Voted</span>
                            </div>
                            <p className="text-[10px] text-white/40 mb-3">
                              {election.startTime ? new Date(election.startTime).toLocaleString() : 'N/A'}
                            </p>
                            <div className="flex items-center justify-between border-t border-white/5 pt-3">
                              <span className="text-[8px] font-mono text-white/20">Verified on VoteChain</span>
                              <div className="flex items-center gap-4">
                                <button 
                                  onClick={() => {
                                    setSelectedElectionId(election.id);
                                    setActiveTab('results');
                                  }}
                                  className="text-[10px] font-bold text-emerald-400 hover:underline"
                                >
                                  View Results
                                </button>
                                <button 
                                  onClick={() => {
                                    setSelectedElectionId(election.id);
                                    setIsCertificateOpen(true);
                                  }}
                                  className="text-[10px] font-bold text-blue-400 hover:underline"
                                >
                                  View Certificate
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </main>

          {/* Bottom Navigation */}
          <nav className="fixed bottom-0 left-0 right-0 h-[68px] bg-[#0A1628]/95 backdrop-blur-2xl border-t border-white/[0.08] z-[100] flex items-center justify-around px-4">
            {loginType === 'voter' ? (
              <>
                <button 
                  onClick={() => setActiveTab('home')}
                  className={`flex flex-col items-center gap-1 flex-1 transition-all duration-300 ${activeTab === 'home' ? 'text-blue-400 scale-110' : 'text-white/40'}`}
                >
                  <Home className={`w-6 h-6 ${activeTab === 'home' ? 'fill-blue-400/20' : ''}`} />
                  <span className="text-[11px] font-bold uppercase tracking-wider">Home</span>
                </button>
                <button 
                  onClick={() => {
                    fetchData();
                    setActiveTab('results');
                  }}
                  className={`flex flex-col items-center gap-1 flex-1 transition-all duration-300 ${activeTab === 'results' ? 'text-blue-400 scale-110' : 'text-white/40'}`}
                >
                  <BarChart3 className={`w-6 h-6 ${activeTab === 'results' ? 'fill-blue-400/20' : ''}`} />
                  <span className="text-[11px] font-bold uppercase tracking-wider">Results</span>
                </button>
                <button 
                  onClick={() => setActiveTab('history')}
                  className={`flex flex-col items-center gap-1 flex-1 transition-all duration-300 ${activeTab === 'history' ? 'text-blue-400 scale-110' : 'text-white/40'}`}
                >
                  <History className={`w-6 h-6 ${activeTab === 'history' ? 'fill-blue-400/20' : ''}`} />
                  <span className="text-[11px] font-bold uppercase tracking-wider">History</span>
                </button>
                <button 
                  onClick={() => setActiveTab('profile')}
                  className={`flex flex-col items-center gap-1 flex-1 transition-all duration-300 ${activeTab === 'profile' ? 'text-blue-400 scale-110' : 'text-white/40'}`}
                >
                  <User className={`w-6 h-6 ${activeTab === 'profile' ? 'fill-blue-400/20' : ''}`} />
                  <span className="text-[11px] font-bold uppercase tracking-wider">Profile</span>
                </button>
              </>
            ) : (
              <>
                <button 
                  onClick={() => setActiveTab('results')}
                  className={`flex flex-col items-center gap-1 flex-1 transition-all duration-300 ${activeTab === 'results' ? 'text-gold-400 scale-110' : 'text-white/40'}`}
                >
                  <BarChart3 className={`w-6 h-6 ${activeTab === 'results' ? 'fill-gold-400/20 text-gold-400' : ''}`} />
                  <span className="text-[11px] font-bold uppercase tracking-wider">Results</span>
                </button>
                <button 
                  onClick={() => setActiveTab('voters')}
                  className={`flex flex-col items-center gap-1 flex-1 transition-all duration-300 ${activeTab === 'voters' ? 'text-gold-400 scale-110' : 'text-white/40'}`}
                >
                  <Users className={`w-6 h-6 ${activeTab === 'voters' ? 'fill-gold-400/20 text-gold-400' : ''}`} />
                  <span className="text-[11px] font-bold uppercase tracking-wider">Voters</span>
                </button>
                <button 
                  onClick={() => setActiveTab('admin')}
                  className={`flex flex-col items-center gap-1 flex-1 transition-all duration-300 ${activeTab === 'admin' ? 'text-gold-400 scale-110' : 'text-white/40'}`}
                >
                  <LayoutDashboard className={`w-6 h-6 ${activeTab === 'admin' ? 'fill-gold-400/20 text-gold-400' : ''}`} />
                  <span className="text-[11px] font-bold uppercase tracking-wider">Admin</span>
                </button>
              </>
            )}
          </nav>

          {/* OTP Modal for Election Entry */}
          <AnimatePresence>
            {isOtpModalOpen && (
              <>
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setIsOtpModalOpen(false)}
                  className="fixed inset-0 bg-black/80 backdrop-blur-md z-[400]"
                />
                <motion.div
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  exit={{ y: '100%' }}
                  className="fixed bottom-0 left-0 right-0 bg-navy-900 border-t border-white/10 rounded-t-[32px] p-8 z-[410] max-w-[420px] mx-auto"
                >
                  <div className="w-12 h-1.5 bg-white/10 rounded-full mx-auto mb-8" />
                  
                  <div className="flex flex-col items-center text-center mb-8">
                    <div className="w-16 h-16 bg-blue-500/10 rounded-full flex items-center justify-center mb-4 relative">
                      <Smartphone className="w-8 h-8 text-blue-400" />
                      <div className="absolute inset-0 rounded-full border border-blue-400/30 signal-ring" />
                    </div>
                    <h2 className="text-2xl font-bold mb-2">OTP Verification</h2>
                    <p className="text-sm text-white/50">
                      {otpSent ? `OTP sent to ••••••${loggedInVoter?.mobile.slice(-4)}` : `Sending OTP to ••••••${loggedInVoter?.mobile.slice(-4)}`}
                    </p>
                  </div>

                  {!otpSent || isSendingOtp ? (
                    <div className="flex flex-col items-center py-10">
                      <Loader2 className="w-10 h-10 text-blue-500 animate-spin mb-4" />
                      <p className="text-blue-400 font-bold tracking-widest uppercase text-xs">Sending OTP...</p>
                    </div>
                  ) : (
                    <>
                      {demoOtp && (
                        <div className="bg-amber-500/10 border border-amber-500/30 rounded-[14px] p-[14px_16px] mb-6 flex items-center gap-[10px]">
                          <span className="text-xl">⚠️</span>
                          <div className="flex flex-col flex-1">
                            <span className="text-[12px] text-amber-500/70 font-bold uppercase tracking-tight">Demo Mode — SMS unavailable</span>
                            <span className="text-[22px] font-extrabold text-amber-500 tracking-[4px] font-mono leading-none mt-1">{demoOtp}</span>
                          </div>
                        </div>
                      )}

                      <motion.div 
                        className="flex justify-between gap-2 mb-8"
                        animate={isShake ? { x: [-10, 10, -10, 10, 0] } : {}}
                        transition={{ duration: 0.4 }}
                      >
                        {otp.map((digit, idx) => (
                          <input
                            key={idx}
                            id={`modal-otp-${idx}`}
                            type="text"
                            maxLength={1}
                            className={`w-full h-16 rounded-2xl bg-white/5 border-2 text-center text-2xl font-bold transition-all duration-200 outline-none ${
                              isSuccess ? 'border-green-500 bg-green-500/10' :
                              isShake ? 'border-red-500 bg-red-500/10' :
                              activeOtpIndex === idx ? 'border-blue-400 bg-blue-400/10 scale-105 shadow-[0_0_0_4px_rgba(66,165,245,0.2)]' : 
                              digit ? 'border-blue-600 bg-blue-600/30' : 'border-white/15'
                            }`}
                            value={digit}
                            onPaste={handlePaste}
                            onChange={(e) => handleOtpChange(e.target.value, idx)}
                            onKeyDown={(e) => handleKeyDown(e, idx)}
                            onFocus={() => setActiveOtpIndex(idx)}
                          />
                        ))}
                      </motion.div>

                      {errorMsg && (
                        <p className="text-center text-red-400 text-xs font-bold mb-6 animate-bounce">{errorMsg}</p>
                      )}

                      <div className="text-center mb-8">
                        {timer > 0 ? (
                          <p className="text-xs text-white/40">Resend OTP in <span className="text-white font-bold">0:{timer.toString().padStart(2, '0')}</span></p>
                        ) : (
                          <button 
                            className="text-xs text-blue-400 font-bold hover:underline flex items-center justify-center gap-1 mx-auto"
                            onClick={handleProceedToVote}
                          >
                            <RefreshCw className="w-3 h-3" />
                            Resend OTP →
                          </button>
                        )}
                      </div>

                      <button 
                        className="w-full h-14 rounded-full bg-green-500 text-white font-bold flex items-center justify-center gap-2 shadow-lg shadow-green-500/20"
                        onClick={() => handleVerifyOtp(otp.join(''))}
                        disabled={otp.join('').length !== 6 || isVerifyingOtp}
                      >
                        {isVerifyingOtp ? <Loader2 className="w-5 h-5 animate-spin" /> : <ShieldCheck className="w-5 h-5" />}
                        <span>{isVerifyingOtp ? 'Verifying...' : 'Verify & Proceed'}</span>
                      </button>
                    </>
                  )}
                </motion.div>
              </>
            )}
          </AnimatePresence>

          {/* Profile Drawer */}
          <AnimatePresence>
            {isProfileOpen && voter && (
              <>
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setIsProfileOpen(false)}
                  className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200]"
                />
                <motion.div
                  initial={{ x: '100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '100%' }}
                  transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                  className="fixed right-0 top-0 bottom-0 w-[85%] max-w-[380px] bg-navy-800 border-l border-white/10 z-[210] shadow-[-20px_0_60px_rgba(0,0,0,0.5)] flex flex-col"
                >
                  <div className="h-48 bg-gradient-to-br from-blue-600 to-navy-900 p-8 relative overflow-hidden">
                    <div className="absolute top-[-20px] left-[-20px] w-32 h-32 rounded-full bg-white/5" />
                    <button 
                      onClick={() => setIsProfileOpen(false)}
                      className="absolute top-6 right-6 w-8 h-8 rounded-full bg-black/20 flex items-center justify-center hover:bg-black/40 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    
                    <div className="flex flex-col items-center mt-4">
                      <div className="w-20 h-20 rounded-full bg-gradient-to-br from-gold-400 to-gold-300 p-[3px] shadow-2xl shadow-gold-400/30 mb-4">
                        <div className="w-full h-full rounded-full bg-navy-900 flex items-center justify-center text-gold-400 font-bold text-2xl">
                          {voter.name.split(' ').map(n => n[0]).join('')}
                        </div>
                      </div>
                      <h3 className="text-xl font-bold">{voter.name}</h3>
                      <div className="mt-2 bg-green-500/20 border border-green-500/30 rounded-full px-3 py-0.5 text-[10px] font-bold text-green-400 uppercase">
                        Verified Voter
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 p-6 space-y-4 overflow-y-auto">
                    <div className="glass-card !p-4 flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                        <Fingerprint className="w-5 h-5 text-blue-400" />
                      </div>
                      <div>
                        <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest">Voter ID</p>
                        <p className="text-sm font-bold">{loggedInVoter?.voterID}</p>
                      </div>
                    </div>
                    <div className="glass-card !p-4 flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
                        <MapPin className="w-5 h-5 text-purple-400" />
                      </div>
                      <div>
                        <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest">Constituency</p>
                        <p className="text-sm font-bold">Chennai Central</p>
                      </div>
                    </div>
                    <div className="glass-card !p-4 flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center">
                        <Smartphone className="w-5 h-5 text-green-400" />
                      </div>
                      <div>
                        <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest">Aadhaar</p>
                        <p className="text-sm font-bold">XXXX XXXX 9012</p>
                      </div>
                    </div>
                    <div className="glass-card !p-4 flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center">
                        <Wallet className="w-5 h-5 text-orange-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest">Wallet</p>
                        <p className="text-sm font-bold truncate font-mono">{account}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 border-t border-white/5">
                    <button 
                      onClick={handleLogout}
                      className="w-full h-14 rounded-full bg-red-500/10 border border-red-500/30 text-red-500 font-bold flex items-center justify-center gap-2 hover:bg-red-500 hover:text-white transition-all"
                    >
                      <LogOut className="w-5 h-5" />
                      <span>Logout Securely</span>
                    </button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>

          {/* Certificate Modal */}
          {voter && (
            <CertificateModal 
              isOpen={isCertificateOpen}
              onClose={() => setIsCertificateOpen(false)}
              voterName={voter.name}
              voterId={loggedInVoter?.voterID || "TN/2026/00123"}
              txHash={txHash || "0xA3f87B92c4D1E5F6G7H8I9J0K1L2M3N4O5P6Q7R8"}
              date={new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              electionName={elections.find(e => e.id === selectedElectionId)?.name || "MLA Election 2026"}
            />
          )}

          {/* Error Display */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: 50, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 50, scale: 0.9 }}
                className="fixed bottom-24 left-6 right-6 z-[150] p-5 bg-red-500/10 border border-red-500/30 backdrop-blur-2xl rounded-[24px] shadow-2xl shadow-red-500/20"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center shrink-0">
                    <ShieldAlert className="w-6 h-6 text-red-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-black text-red-500 uppercase tracking-widest mb-1">System Error</h4>
                    <p className="text-xs font-bold text-red-400/80 leading-relaxed">{error}</p>
                    {error.includes("NEW TAB") && (
                      <button 
                        onClick={() => window.open(window.location.href, '_blank')}
                        className="mt-3 px-4 py-2 bg-red-500 text-white text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-red-600 transition-all"
                      >
                        Open in New Tab
                      </button>
                    )}
                  </div>
                  <button 
                    onClick={() => setError(null)}
                    className="p-2 hover:bg-red-500/20 rounded-xl transition-colors text-red-500/40 hover:text-red-500"
                  >
                    <XCircle className="w-5 h-5" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Global Loading Overlay */}
          <AnimatePresence>
            {loading && !txHash && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-navy-950/90 backdrop-blur-md z-[300] flex flex-col items-center justify-center"
              >
                <div className="relative">
                  <div className="w-24 h-24 border-4 border-blue-500/20 rounded-full" />
                  <Loader2 className="w-24 h-24 text-blue-500 animate-spin absolute top-0 left-0" />
                </div>
                <p className="text-white font-black text-xl mt-8 tracking-widest uppercase animate-pulse">Processing</p>
                <p className="text-white/40 text-sm mt-2">Please confirm in MetaMask</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
