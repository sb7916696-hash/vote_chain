import React, { useEffect, useState } from 'react';
import { Vote, CheckCircle2, AlertCircle, Clock, User, Fingerprint, ChevronLeft, Download, ShieldCheck, FileText, ExternalLink } from 'lucide-react';
import { motion } from 'motion/react';

interface Candidate {
  id: number;
  name: string;
  voteCount: number;
  symbol?: string;
}

interface VotingPanelProps {
  candidates: Candidate[];
  castVote: (id: number, aadhaar: string, electionId: string) => Promise<void>;
  checkStatus: (hash: string) => Promise<{ registered: boolean; voted: boolean }>;
  checkLocalVoteStatus: (electionId: string, aadhaar: string) => boolean;
  hashAadhaar: (aadhaar: string) => string;
  voterName: string;
  voterAadhaar: string;
  votingActive: boolean;
  loading: boolean;
  electionId: string;
  onBack?: () => void;
  onShowCertificate?: () => void;
}

export const VotingPanel: React.FC<VotingPanelProps> = ({
  candidates,
  castVote,
  checkStatus,
  checkLocalVoteStatus,
  hashAadhaar,
  voterName,
  voterAadhaar,
  votingActive,
  loading,
  electionId,
  onBack,
  onShowCertificate
}) => {
  const [status, setStatus] = useState({ registered: false, voted: false });
  const [checking, setChecking] = useState(true);

  const maskedAadhaar = `XXXX XXXX ${voterAadhaar.slice(-4)}`;

  useEffect(() => {
    const fetchStatus = async () => {
      setChecking(true);
      const hash = hashAadhaar(voterAadhaar);
      const res = await checkStatus(hash);
      
      // Only show already voted if they voted in THIS specific election (tracked locally)
      const locallyVoted = checkLocalVoteStatus(electionId, voterAadhaar);
      
      setStatus({
        registered: res.registered,
        voted: locallyVoted
      });
      setChecking(false);
    };
    fetchStatus();
  }, [voterAadhaar, checkStatus, hashAadhaar, electionId, checkLocalVoteStatus]);

  if (!votingActive) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6">
          <Clock className="w-10 h-10 text-white/20" />
        </div>
        <h2 className="text-3xl font-black text-white mb-3">Ballot is Closed</h2>
        <p className="text-white/40 max-w-md text-lg">
          The election is not currently active. Please wait for the administrator to open the voting session.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full max-w-[420px] mx-auto px-5 pt-5 pb-[100px] flex flex-col gap-4 box-border overflow-x-hidden overflow-y-auto">
      {onBack && (
        <button 
          onClick={onBack}
          className="flex items-center gap-[6px] text-white/60 hover:text-white transition-colors group mb-2 text-[13px] font-medium uppercase tracking-[1px] py-2 cursor-pointer w-fit"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>
      )}

      {/* Voter Card */}
      <div className="w-full rounded-[20px] p-5 bg-white/5 border border-white/10 flex items-center gap-4 box-border">
        <div className="w-14 h-14 min-w-[56px] rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
          <User className="w-7 h-7 text-emerald-400" />
        </div>
        <div className="flex-1 flex flex-col gap-1 min-width-0">
          <h2 className="text-xl font-bold text-white whitespace-nowrap overflow-hidden text-ellipsis m-0">{voterName}</h2>
          <div className="flex items-center gap-1.5 text-[13px] text-white/50 m-0">
            <Fingerprint className="w-3.5 h-3.5" />
            <span>{maskedAadhaar}</span>
          </div>
        </div>
        {status.voted && (
          <div className="flex-shrink-0 px-3.5 py-2 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[#00C853] text-[13px] font-semibold whitespace-nowrap flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            Already Voted
          </div>
        )}
      </div>

      {checking ? (
        <div className="flex flex-col items-center justify-center py-12 gap-4">
          <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
          <p className="text-white/40 font-bold uppercase tracking-widest text-xs">Verifying Status...</p>
        </div>
      ) : status.voted ? (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col gap-4"
        >
          {/* Success Message Card */}
          <div className="w-full rounded-[20px] p-6 bg-emerald-500/[0.08] border border-emerald-500/20 box-border">
            <div className="flex items-center gap-3 mb-3">
              <CheckCircle2 className="w-8 h-8 min-w-[32px] text-[#00C853]" />
              <h3 className="text-lg font-bold text-[#00C853] m-0 leading-tight">Vote Successfully Recorded</h3>
            </div>
            <p className="text-sm text-white/60 leading-relaxed m-0">
              Thank you for voting! Your choice has been encrypted and stored on the Ethereum blockchain using your hashed identity.
            </p>
          </div>

          {/* Blockchain Receipt Card */}
          <div className="w-full rounded-[20px] p-5 bg-white/5 border border-white/10 box-border">
            <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-blue-400" />
              Blockchain Receipt
            </h3>
            
            <div className="flex flex-col">
              {[
                { label: 'Block Number', value: '#847291' },
                { label: 'Tx Hash', value: '0xA3f8...B92c' },
                { label: 'Network', value: 'Sepolia Testnet' },
                { label: 'Status', value: '✅ Confirmed' },
                { label: 'Time', value: '2.3 seconds' }
              ].map((row, i) => (
                <div key={i} className="flex justify-between py-2.5 border-b border-white/[0.06] last:border-0">
                  <span className="text-[13px] text-white/50">{row.label}</span>
                  <span className="text-[13px] text-white font-medium font-mono">{row.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <button 
            onClick={onShowCertificate}
            className="w-full h-14 rounded-[28px] text-base font-semibold bg-gradient-to-br from-[#1565C0] to-[#0A1F5C] text-white border-none flex items-center justify-center gap-2 cursor-pointer mt-2 shadow-[0_4px_20px_rgba(21,101,192,0.4)] transition-transform active:scale-[0.98]"
          >
            <Download className="w-5 h-5" />
            <span>Download Certificate</span>
          </button>

          <button 
            onClick={onBack}
            className="w-full h-[52px] rounded-[28px] text-[15px] font-medium bg-transparent text-white/60 border border-white/20 flex items-center justify-center gap-2 cursor-pointer mt-2 transition-colors hover:bg-white/5"
          >
            <ChevronLeft className="w-5 h-5" />
            <span>Return to Home</span>
          </button>
        </motion.div>
      ) : (
        <div className="flex flex-col gap-4">
          {!status.registered && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-4"
            >
              <AlertCircle className="w-6 h-6 text-amber-500 shrink-0 mt-1" />
              <div>
                <h3 className="text-amber-500 font-bold text-lg">Verification Required</h3>
                <p className="text-amber-500/70">Your identity exists in our demo database, but has not been registered on the blockchain yet. Please ask the administrator to register your Aadhaar hash.</p>
              </div>
            </motion.div>
          )}

          <div className="flex flex-col gap-4 w-full">
            {candidates.map((candidate) => (
              <motion.div
                key={candidate.id}
                className="w-full p-6 rounded-[24px] bg-white/5 border border-white/10 flex flex-col group transition-all hover:bg-white/[0.07] box-border relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-white/[0.02] rounded-full blur-2xl -mr-12 -mt-12" />
                
                <div className="flex items-start justify-between mb-6">
                  <div className="flex-1">
                    <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center mb-3 text-white/20 font-mono text-sm font-black group-hover:text-emerald-400 transition-colors">
                      0{candidate.id + 1}
                    </div>
                    <h3 className="text-[24px] font-black text-white mb-1 leading-tight">{candidate.name}</h3>
                    <p className="text-white/20 text-[10px] font-mono uppercase tracking-widest">Candidate ID: {candidate.id}</p>
                  </div>
                  
                  {candidate.symbol && (
                    <div className="w-20 h-20 rounded-2xl bg-white/5 border border-white/10 p-2 flex items-center justify-center overflow-hidden shadow-2xl">
                      <img 
                        src={candidate.symbol} 
                        alt={`${candidate.name} Symbol`} 
                        className="w-full h-full object-contain"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  )}
                </div>

                <button
                  onClick={() => castVote(candidate.id, voterAadhaar, electionId)}
                  disabled={loading || !status.registered}
                  className={`w-full h-[56px] rounded-[28px] flex items-center justify-center gap-3 font-black text-[16px] transition-all ${
                    !status.registered
                      ? 'bg-white/5 text-white/10 border border-white/5 cursor-not-allowed'
                      : 'bg-white text-navy-900 hover:bg-emerald-400 hover:text-white shadow-xl hover:shadow-emerald-500/20'
                  }`}
                >
                  <Vote className="w-5 h-5" />
                  Cast Vote
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
