import React, { useState, useEffect } from 'react';
import { Fingerprint, Wallet, ChevronDown, ShieldCheck, ArrowRight, Check, Loader2, Smartphone, Lock, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { testVoters } from '../constants/testVoters';
import confetti from 'canvas-confetti';
import { sendOTP, verifyOTPCode } from '../services/otpService';

interface LoginPageProps {
  onLogin: (aadhaar: string, name: string) => void;
  connectWallet: () => Promise<void>;
  account: string | null;
  loading: boolean;
}

type Step = 1 | 2 | 3;

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin, connectWallet, account, loading }) => {
  const [aadhaar, setAadhaar] = useState('');
  const [step, setStep] = useState<Step>(1);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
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

  const selectedVoter = testVoters.find(v => v.aadhaarNumber === aadhaar.replace(/\s/g, ''));

  useEffect(() => {
    if (step === 3 && otpSent && timer > 0) {
      const interval = setInterval(() => setTimer(t => t - 1), 1000);
      return () => clearInterval(interval);
    }
  }, [step, otpSent, timer]);

  const handleVerifyAadhaar = async () => {
    if (aadhaar.replace(/\s/g, '').length !== 12) return;
    setIsVerifying(true);
    // Simulate blockchain verification
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsVerifying(false);
    setIsVerified(true);
  };

  const handleSendOtp = async () => {
    if (!selectedVoter) return;
    setIsSendingOtp(true);
    setErrorMsg(null);
    setDemoOtp(null);
    
    const result = await sendOTP(selectedVoter.mobile);
    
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
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
      setActiveOtpIndex(index + 1);
    }

    // Auto verify when all 6 are filled
    if (newOtp.every(d => d !== '') && newOtp.join('').length === 6 && !isVerifyingOtp && !isSuccess) {
      setTimeout(() => {
        handleVerifyOtp(newOtp.join(''));
      }, 300);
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
    if (!selectedVoter || isVerifyingOtp || isSuccess) return;
    setIsVerifyingOtp(true);
    setErrorMsg(null);
    
    try {
      const result = await verifyOTPCode(selectedVoter.mobile, enteredOtp);
      
      if (result.ok) {
        setIsSuccess(true);
        setTimeout(() => {
          handleLogin();
        }, 800);
      } else {
        setIsShake(true);
        setErrorMsg(result.msg);
        
        // Reset OTP fields immediately on failure so user can try again
        // but don't wait 1s to do it (which causes the typing bug)
        setOtp(['', '', '', '', '', '']);
        setActiveOtpIndex(0);
        
        setTimeout(() => {
          setIsShake(false);
          document.getElementById('otp-0')?.focus();
        }, 500);
      }
    } catch (err) {
      setErrorMsg("Verification failed. Please try again.");
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      prevInput?.focus();
      setActiveOtpIndex(index - 1);
    }
  };

  const handleLogin = () => {
    if (selectedVoter) {
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#42a5f5', '#ffd700', '#ffffff']
      });
      onLogin(aadhaar, selectedVoter.name);
    }
  };

  const Stepper = () => (
    <div className="flex items-center justify-between w-full max-w-[420px] h-[80px] mb-[28px] px-2 mx-auto box-border">
      {[1, 2, 3].map((s) => (
        <React.Fragment key={s}>
          <div className="flex flex-col items-center relative">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-500 z-10 ${
              step === s ? 'bg-blue-500 text-white ring-4 ring-blue-500/20' : 
              step > s ? 'bg-green-500 text-white' : 'bg-white/10 text-grey-500'
            }`}>
              {step > s ? <Check className="w-5 h-5" /> : s}
            </div>
            <span className={`text-[11px] uppercase tracking-[1.5px] font-bold mt-2 text-center ${step >= s ? 'text-white' : 'text-grey-500'}`}>
              {s === 1 ? 'Aadhaar' : s === 2 ? 'Wallet' : 'Security'}
            </span>
          </div>
          {s < 3 && (
            <div className={`flex-1 h-[2px] mb-6 mx-2 transition-all duration-500 ${step > s ? 'bg-blue-500' : 'bg-white/10'}`} />
          )}
        </React.Fragment>
      ))}
    </div>
  );

  return (
    <div className="w-full max-w-[420px] flex flex-col items-center box-border">
      {/* Logo Section */}
      <div className="w-full min-h-[180px] pt-12 pb-6 flex flex-col items-center gap-3 box-border">
        <div className="w-16 h-16 bg-gold-400/10 rounded-3xl flex items-center justify-center shield-pulse border border-gold-400/20 mx-auto block">
          <ShieldCheck className="w-10 h-10 text-gold-400" />
        </div>
        <h1 className="text-[32px] font-extrabold tracking-tighter bg-gradient-to-br from-white to-blue-400 bg-clip-text text-transparent m-0 text-center">
          VoteChain
        </h1>
        <p className="text-[12px] tracking-[3px] uppercase text-white/40 font-bold m-0 text-center">
          Secure • Transparent • Immutable
        </p>
      </div>

      <Stepper />

      <div className="glass-card w-full max-w-[420px] p-7 mx-auto box-border">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex flex-col"
            >
              <div>
                <span className="inline-block bg-blue-500/20 border border-blue-500/30 rounded-full px-3 py-1 text-[10px] font-bold text-blue-400 uppercase tracking-wider mb-4">
                  Step 1 of 3
                </span>
                <h2 className="text-[26px] font-bold text-white m-0 mb-2 leading-[1.2]">Aadhaar Verification</h2>
                <p className="text-[14px] text-white/50 m-0 mb-6 leading-[1.5]">Enter your 12-digit Aadhaar number to begin</p>
              </div>

              <div className="relative w-full mb-4">
                <Fingerprint className="absolute left-[18px] top-1/2 -translate-y-1/2 w-5 h-5 text-blue-400" />
                <input
                  type="text"
                  placeholder="XXXX  XXXX  XXXX"
                  className="input-field"
                  value={aadhaar}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '').slice(0, 12);
                    const formatted = val.match(/.{1,4}/g)?.join('  ') || val;
                    setAadhaar(formatted);
                  }}
                  disabled={isVerified}
                />
                
                <div className="mt-4">
                  <label className="text-[11px] font-bold text-white/40 uppercase tracking-[1.5px] mb-2 block">Quick Select (Demo Mode)</label>
                  <div className="relative">
                    <select 
                      className="w-full h-[52px] bg-white/5 border border-white/10 rounded-[14px] px-4 text-[14px] appearance-none outline-none focus:border-blue-500/50 mb-5 text-white"
                      onChange={(e) => setAadhaar(e.target.value)}
                      value={aadhaar.replace(/\s/g, '')}
                    >
                      <option value="" className="bg-navy-900">Select Test Voter...</option>
                      {testVoters.map(v => (
                        <option key={v.aadhaarNumber} value={v.aadhaarNumber} className="bg-navy-900">
                          {v.name} — {v.aadhaarNumber.slice(0, 4)} XXXX XXXX
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none" />
                  </div>
                </div>
              </div>

              {!isVerified ? (
                <button 
                  className="btn-primary mt-1"
                  onClick={handleVerifyAadhaar}
                  disabled={isVerifying || aadhaar.replace(/\s/g, '').length !== 12}
                >
                  {isVerifying ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Verifying on Blockchain...</span>
                    </>
                  ) : (
                    <>
                      <span>Verify Aadhaar</span>
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              ) : (
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex flex-col gap-6"
                >
                  <div className="bg-green-500/10 border border-green-500/30 rounded-2xl p-4">
                    <div className="flex items-center gap-3 text-green-400 font-bold mb-3">
                      <Check className="w-5 h-5" />
                      <span>Aadhaar Verified</span>
                    </div>
                    <div className="space-y-2 border-t border-green-500/20 pt-3">
                      <div className="flex justify-between text-xs">
                        <span className="text-white/40">Voter Name</span>
                        <span className="text-white font-medium">{selectedVoter?.name}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-white/40">Voter ID</span>
                        <span className="text-white font-medium">{selectedVoter?.voterID}</span>
                      </div>
                    </div>
                  </div>
                  <button className="btn-outline w-full" onClick={() => setStep(2)}>
                    <span>Continue to Wallet</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </motion.div>
              )}
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex flex-col"
            >
              <div className="flex flex-col items-center text-center">
                <span className="inline-block bg-orange-500/20 border border-orange-500/30 rounded-full px-3 py-1 text-[10px] font-bold text-orange-400 uppercase tracking-wider mb-4">
                  Step 2 of 3
                </span>
                <div className="w-16 h-16 mb-4 relative">
                  <img src="https://upload.wikimedia.org/wikipedia/commons/3/36/MetaMask_Logo.svg" alt="MetaMask" className="w-full h-full" />
                </div>
                <h2 className="text-[26px] font-bold text-white m-0 mb-2 leading-[1.2]">Wallet Verification</h2>
                <p className="text-[14px] text-white/50 m-0 mb-6 leading-[1.5]">Connect your MetaMask wallet to sign your vote</p>
              </div>

              <div className="relative w-full mb-4">
                <Wallet className="absolute left-[18px] top-1/2 -translate-y-1/2 w-5 h-5 text-orange-400" />
                <input
                  type="text"
                  placeholder="0x... Enter wallet address"
                  className="input-field font-mono !border-orange-500/20 focus:!border-orange-500"
                  value={account || ''}
                  readOnly
                />
              </div>

              {!account ? (
                <button className="btn-metamask mt-1" onClick={connectWallet} disabled={loading}>
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Wallet className="w-5 h-5" />}
                  <span>Connect MetaMask</span>
                </button>
              ) : (
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex flex-col gap-6"
                >
                  <div className="bg-orange-500/10 border border-orange-500/30 rounded-2xl p-4">
                    <div className="flex items-center gap-3 text-orange-400 font-bold mb-3">
                      <Check className="w-5 h-5" />
                      <span>Wallet Connected</span>
                    </div>
                    <div className="space-y-2 border-t border-orange-500/20 pt-3 font-mono text-[10px]">
                      <div className="flex justify-between">
                        <span className="text-white/40">Address</span>
                        <span className="text-white">{account.slice(0, 6)}...{account.slice(-4)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-white/40">Network</span>
                        <span className="text-white">Sepolia Testnet</span>
                      </div>
                    </div>
                  </div>
                  <button className="btn-outline w-full" onClick={() => setStep(3)}>
                    <span>Continue to Security</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </motion.div>
              )}
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex flex-col"
            >
              <div className="flex flex-col items-center text-center">
                <span className="inline-block bg-blue-500/20 border border-blue-500/30 rounded-full px-3 py-1 text-[10px] font-bold text-blue-400 uppercase tracking-wider mb-4">
                  Step 3 of 3
                </span>
                <div className="w-16 h-16 bg-blue-500/10 rounded-full flex items-center justify-center mb-4 relative">
                  <Smartphone className="w-8 h-8 text-blue-400" />
                  <div className="absolute inset-0 rounded-full border border-blue-400/30 signal-ring" />
                  <div className="absolute inset-0 rounded-full border border-blue-400/20 signal-ring" style={{ animationDelay: '0.5s' }} />
                </div>
                <h2 className="text-[26px] font-bold text-white m-0 mb-2 leading-[1.2]">OTP Verification</h2>
                <p className="text-[14px] text-white/50 m-0 mb-6 leading-[1.5]">
                  {otpSent ? `OTP sent to ••••••${selectedVoter?.mobile.slice(-4)}` : `Code will be sent to ••••••${selectedVoter?.mobile.slice(-4)}`}
                </p>
              </div>

              {!otpSent ? (
                <button 
                  className="btn-primary mt-1"
                  onClick={handleSendOtp}
                  disabled={isSendingOtp}
                >
                  {isSendingOtp ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Sending OTP...</span>
                    </>
                  ) : (
                    <>
                      <Smartphone className="w-5 h-5" />
                      <span>Send OTP to Mobile</span>
                    </>
                  )}
                </button>
              ) : (
                <>
                  {demoOtp && (
                    <div className="bg-amber-500/10 border border-amber-500/30 rounded-[14px] p-[14px_16px] mb-4 flex items-center gap-[10px]">
                      <span className="text-xl">⚠️</span>
                      <div className="flex flex-col flex-1">
                        <span className="text-[12px] text-amber-500/70 font-bold uppercase tracking-tight">Demo Mode — SMS unavailable</span>
                        <span className="text-[22px] font-extrabold text-amber-500 tracking-[4px] font-mono leading-none mt-1">{demoOtp}</span>
                      </div>
                    </div>
                  )}

                  <motion.div 
                    className="flex justify-between gap-2 mb-6"
                    animate={isShake ? { x: [-10, 10, -10, 10, 0] } : {}}
                    transition={{ duration: 0.4 }}
                  >
                    {otp.map((digit, idx) => (
                      <input
                        key={idx}
                        id={`otp-${idx}`}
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
                    <p className="text-center text-red-400 text-xs font-bold mb-4 animate-bounce">{errorMsg}</p>
                  )}

                  <div className="text-center mb-6">
                    {timer > 0 ? (
                      <p className="text-xs text-white/40">Resend OTP in <span className="text-white font-bold">0:{timer.toString().padStart(2, '0')}</span></p>
                    ) : (
                      <button 
                        className="text-xs text-blue-400 font-bold hover:underline flex items-center justify-center gap-1 mx-auto"
                        onClick={handleSendOtp}
                      >
                        <RefreshCw className="w-3 h-3" />
                        Resend OTP →
                      </button>
                    )}
                  </div>

                  <button 
                    className="btn-success mt-1" 
                    onClick={() => handleVerifyOtp(otp.join(''))}
                    disabled={otp.join('').length !== 6 || isVerifyingOtp}
                  >
                    {isVerifyingOtp ? <Loader2 className="w-5 h-5 animate-spin" /> : <Lock className="w-5 h-5" />}
                    <span>{isVerifyingOtp ? 'Verifying...' : 'Login Securely'}</span>
                  </button>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
