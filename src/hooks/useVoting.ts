import { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';

declare global {
  interface Window {
    ethereum?: any;
  }
}

// Replace with your deployed contract address
const CONTRACT_ADDRESS = "0x3182Dd4747E519e8a0Abea2Ee895Ad98F9ea4707";

const ABI = [
	{
		"inputs": [],
		"stateMutability": "nonpayable",
		"type": "constructor"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "uint256",
				"name": "id",
				"type": "uint256"
			},
			{
				"indexed": false,
				"internalType": "string",
				"name": "name",
				"type": "string"
			}
		],
		"name": "CandidateAdded",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "bytes32",
				"name": "aadhaarHash",
				"type": "bytes32"
			},
			{
				"indexed": true,
				"internalType": "uint256",
				"name": "candidateId",
				"type": "uint256"
			}
		],
		"name": "VoteCast",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "bytes32",
				"name": "aadhaarHash",
				"type": "bytes32"
			}
		],
		"name": "VoterRegistered",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": false,
				"internalType": "bool",
				"name": "active",
				"type": "bool"
			}
		],
		"name": "VotingStatusChanged",
		"type": "event"
	},
	{
		"inputs": [
			{
				"internalType": "string",
				"name": "_name",
				"type": "string"
			}
		],
		"name": "addCandidate",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "bytes32[]",
				"name": "_aadhaarHashes",
				"type": "bytes32[]"
			}
		],
		"name": "bulkRegisterVoters",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"name": "candidates",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "id",
				"type": "uint256"
			},
			{
				"internalType": "string",
				"name": "name",
				"type": "string"
			},
			{
				"internalType": "uint256",
				"name": "voteCount",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_candidateId",
				"type": "uint256"
			},
			{
				"internalType": "bytes32",
				"name": "_aadhaarHash",
				"type": "bytes32"
			}
		],
		"name": "castVote",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "getResults",
		"outputs": [
			{
				"components": [
					{
						"internalType": "uint256",
						"name": "id",
						"type": "uint256"
					},
					{
						"internalType": "string",
						"name": "name",
						"type": "string"
					},
					{
						"internalType": "uint256",
						"name": "voteCount",
						"type": "uint256"
					}
				],
				"internalType": "struct Voting.Candidate[]",
				"name": "",
				"type": "tuple[]"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "bytes32",
				"name": "_aadhaarHash",
				"type": "bytes32"
			}
		],
		"name": "hasVoted",
		"outputs": [
			{
				"internalType": "bool",
				"name": "",
				"type": "bool"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "bytes32",
				"name": "_aadhaarHash",
				"type": "bytes32"
			}
		],
		"name": "isRegistered",
		"outputs": [
			{
				"internalType": "bool",
				"name": "",
				"type": "bool"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "owner",
		"outputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "bytes32",
				"name": "_aadhaarHash",
				"type": "bytes32"
			}
		],
		"name": "registerVoter",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "bool",
				"name": "_active",
				"type": "bool"
			}
		],
		"name": "setVotingStatus",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "bytes32",
				"name": "",
				"type": "bytes32"
			}
		],
		"name": "voters",
		"outputs": [
			{
				"internalType": "bool",
				"name": "isRegistered",
				"type": "bool"
			},
			{
				"internalType": "bool",
				"name": "hasVoted",
				"type": "bool"
			},
			{
				"internalType": "uint256",
				"name": "votedCandidateId",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "votingActive",
		"outputs": [
			{
				"internalType": "bool",
				"name": "",
				"type": "bool"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"name": "walletToAadhaar",
		"outputs": [
			{
				"internalType": "bytes32",
				"name": "",
				"type": "bytes32"
			}
		],
		"stateMutability": "view",
		"type": "function"
	}
];

export interface Candidate {
  id: number;
  name: string;
  symbol?: string;
  voteCount: number;
}

export interface Election {
  id: string;
  name: string;
  duration: number; // in hours
  startTime: number | null;
  endTime: number | null;
  candidates: Candidate[];
  status: 'draft' | 'active' | 'ended';
}

export const useVoting = () => {
  const [account, setAccount] = useState<string | null>(null);
  const [contract, setContract] = useState<ethers.Contract | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [isOwner, setIsOwner] = useState(false);
  const [votingActive, setVotingActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [txHash, setTxHash] = useState<string | null>(null);
  
  // Multi-election state
  const [elections, setElections] = useState<Election[]>(() => {
    const saved = localStorage.getItem('votechain_elections');
    return saved ? JSON.parse(saved) : [];
  });

  // Sync elections across tabs
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'votechain_elections' && e.newValue) {
        setElections(JSON.parse(e.newValue));
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  useEffect(() => {
    localStorage.setItem('votechain_elections', JSON.stringify(elections));
  }, [elections]);

  const SEPOLIA_CHAIN_ID = '0xaa36a7';

  const connectWallet = async () => {
    if (!window.ethereum) {
      setError("MetaMask not detected. If you are using a mobile browser, please open this app inside the MetaMask app's browser. If you are on desktop, please ensure MetaMask is installed and enabled.");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Check if we are in an iframe
      const isIframe = window.self !== window.top;
      
      try {
        // Request accounts
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        
        if (!accounts || accounts.length === 0) {
          throw new Error("No accounts found. Please unlock your MetaMask.");
        }

        // Check network and switch if necessary
        const chainId = await window.ethereum.request({ method: 'eth_chainId' });
        if (chainId !== SEPOLIA_CHAIN_ID) {
          try {
            await window.ethereum.request({
              method: 'wallet_switchEthereumChain',
              params: [{ chainId: SEPOLIA_CHAIN_ID }],
            });
          } catch (switchError: any) {
            // This error code indicates that the chain has not been added to MetaMask.
            if (switchError.code === 4902) {
              try {
                await window.ethereum.request({
                  method: 'wallet_addEthereumChain',
                  params: [
                    {
                      chainId: SEPOLIA_CHAIN_ID,
                      chainName: 'Sepolia Test Network',
                      nativeCurrency: {
                        name: 'Sepolia Ether',
                        symbol: 'SEP',
                        decimals: 18,
                      },
                      rpcUrls: ['https://sepolia.infura.io/v3/'],
                      blockExplorerUrls: ['https://sepolia.etherscan.io'],
                    },
                  ],
                });
              } catch (addError) {
                throw new Error("Failed to add Sepolia network to MetaMask.");
              }
            } else {
              throw new Error("Please switch to Sepolia Testnet in MetaMask.");
            }
          }
        }

        setAccount(accounts[0]);
        
        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        const votingContract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);
        setContract(votingContract);
        
        setError(null);
      } catch (requestError: any) {
        console.error("MetaMask request error:", requestError);
        if (requestError.code === 4001) {
          throw new Error("Connection request rejected by user.");
        } else if (isIframe) {
          throw new Error("Connection failed. Since the app is running in a preview window, MetaMask might be blocked. Please try opening the app in a NEW TAB using the button in the top right.");
        } else {
          throw new Error(requestError.message || "Failed to connect to MetaMask.");
        }
      }
    } catch (err: any) {
      setError(err.message || "Failed to connect wallet.");
    } finally {
      setLoading(false);
    }
  };

  const fetchData = useCallback(async () => {
    if (!contract || !account) return;

    try {
      const [results, ownerAddr, active] = await Promise.all([
        contract.getResults(),
        contract.owner(),
        contract.votingActive()
      ]);

      const blockchainCandidates = results.map((c: any) => ({
        id: Number(c.id),
        name: c.name,
        voteCount: Number(c.voteCount)
      }));

      setCandidates(blockchainCandidates);
      setIsOwner(ownerAddr.toLowerCase() === account.toLowerCase());
      setVotingActive(active);

      // Sync local elections state with blockchain counts
      setElections(prev => prev.map(election => {
        const updatedCandidates = election.candidates.map(cand => {
          // Find matching candidate by name (since IDs might differ between local and blockchain)
          const bcCand = blockchainCandidates.find((bc: any) => bc.name === cand.name);
          return bcCand ? { ...cand, voteCount: bcCand.voteCount } : cand;
        });
        return { ...election, candidates: updatedCandidates };
      }));
    } catch (err: any) {
      console.error("Error fetching data:", err);
    }
  }, [contract, account]);

  useEffect(() => {
    if (contract && account) {
      fetchData();

      const onVoteCast = () => fetchData();
      const onCandidateAdded = () => fetchData();
      const onStatusChanged = (active: boolean) => {
        setVotingActive(active);
        fetchData();
      };

      contract.on("VoteCast", onVoteCast);
      contract.on("CandidateAdded", onCandidateAdded);
      contract.on("VotingStatusChanged", onStatusChanged);

      return () => {
        contract.removeAllListeners();
      };
    }
  }, [contract, account, fetchData]);

  const hashAadhaar = (aadhaar: string) => {
    const cleanAadhaar = aadhaar.replace(/\s/g, '');
    return ethers.keccak256(ethers.toUtf8Bytes(cleanAadhaar));
  };

  const checkStatus = async (aadhaarHash: string) => {
    if (!contract) return { registered: false, voted: false };
    try {
      const [registered, voted] = await Promise.all([
        contract.isRegistered(aadhaarHash),
        contract.hasVoted(aadhaarHash)
      ]);
      return { registered, voted };
    } catch (err) {
      return { registered: false, voted: false };
    }
  };

  const bulkRegister = async (aadhaarNumbers: string[]) => {
    if (!contract) return;
    try {
      setLoading(true);
      setError(null);
      const hashes = aadhaarNumbers.map(n => hashAadhaar(n));
      const tx = await contract.bulkRegisterVoters(hashes);
      setTxHash(tx.hash);
      await tx.wait();
      setTxHash(null);
    } catch (err: any) {
      setError(err.reason || err.message || "Bulk registration failed");
    } finally {
      setLoading(false);
    }
  };

  const createElection = (name: string, duration: number, candidatesList: { name: string, symbol: string }[]) => {
    const newElection: Election = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      duration,
      startTime: null,
      endTime: null,
      candidates: candidatesList.map((c, i) => ({ id: i, name: c.name, symbol: c.symbol, voteCount: 0 })),
      status: 'draft'
    };
    setElections(prev => [...prev, newElection]);
  };

  const startElection = async (electionId: string) => {
    const election = elections.find(e => e.id === electionId);
    if (!election || !contract) return;

    try {
      setLoading(true);
      setError(null);

      // 1. Sync candidates to blockchain first
      const blockchainResults = await contract.getResults();
      const blockchainCandidateNames = blockchainResults.map((c: any) => c.name);
      
      for (const candidate of election.candidates) {
        if (!blockchainCandidateNames.includes(candidate.name)) {
          console.log(`Syncing candidate to blockchain: ${candidate.name}`);
          const tx = await contract.addCandidate(candidate.name);
          setTxHash(tx.hash);
          await tx.wait();
          setTxHash(null);
        }
      }

      // 2. Set status to active on blockchain
      const tx = await contract.setVotingStatus(true);
      setTxHash(tx.hash);
      await tx.wait();
      setTxHash(null);

      // Update local state
      const startTime = Date.now();
      const endTime = startTime + (election.duration * 60 * 60 * 1000);
      
      setElections(prev => prev.map(e => 
        e.id === electionId 
          ? { ...e, status: 'active', startTime, endTime } 
          : e
      ));
      
      setVotingActive(true);
      await fetchData(); // Refresh to get correct IDs/counts
    } catch (err: any) {
      setError(err.reason || err.message || "Failed to start election");
    } finally {
      setLoading(false);
    }
  };

  const stopElection = async (electionId: string) => {
    if (!contract) return;
    try {
      setLoading(true);
      setError(null);
      const tx = await contract.setVotingStatus(false);
      setTxHash(tx.hash);
      await tx.wait();
      setTxHash(null);

      setElections(prev => prev.map(e => 
        e.id === electionId ? { ...e, status: 'ended' } : e
      ));
      setVotingActive(false);
    } catch (err: any) {
      setError(err.reason || err.message || "Failed to stop election");
    } finally {
      setLoading(false);
    }
  };

  const addCandidate = async (name: string) => {
    if (!contract) return;
    try {
      setLoading(true);
      setError(null);
      const tx = await contract.addCandidate(name);
      setTxHash(tx.hash);
      await tx.wait();
      setTxHash(null);
    } catch (err: any) {
      setError(err.reason || err.message || "Failed to add candidate");
    } finally {
      setLoading(false);
    }
  };

  const castVote = async (localCandidateId: number, aadhaar: string, electionId: string) => {
    if (!contract) return;
    try {
      setLoading(true);
      setError(null);

      // Find the correct blockchain candidate ID by matching the name
      const election = elections.find(e => e.id === electionId);
      if (!election) throw new Error("Election not found");
      
      const localCandidate = election.candidates[localCandidateId];
      if (!localCandidate) throw new Error("Candidate not found");

      // Fetch fresh results to ensure we have the latest candidate list
      const blockchainResults = await contract.getResults();
      let blockchainCandidate = blockchainResults.find((c: any) => c.name === localCandidate.name);
      
      // If still not found, it means the candidate was never synced
      if (!blockchainCandidate) {
        throw new Error(`Candidate "${localCandidate.name}" is not registered on the blockchain. Please contact the administrator to start the election properly.`);
      }

      const blockchainId = Number(blockchainCandidate.id);
      const hash = hashAadhaar(aadhaar);
      
      // Check if voter is registered on blockchain
      const isReg = await contract.isRegistered(hash);
      if (!isReg) {
        throw new Error("Your identity is not registered on the blockchain. Please contact the administrator to perform 'Bulk Register Voters' in the Admin Panel.");
      }

      console.log(`Casting vote for ${localCandidate.name} (Blockchain ID: ${blockchainId})`);
      const tx = await contract.castVote(blockchainId, hash);
      setTxHash(tx.hash);
      await tx.wait();
      setTxHash(null);
      
      // Refresh data from blockchain to get updated counts
      await fetchData();

      // Track local voting status per election for demo purposes
      const votedKey = `voted_${electionId}_${hash}`;
      localStorage.setItem(votedKey, 'true');
      
      // Trigger a refresh of the elections state to ensure UI updates
      setElections(prev => [...prev]);
    } catch (err: any) {
      setError(err.reason || err.message || "Voting failed");
    } finally {
      setLoading(false);
    }
  };

  const toggleVoting = async (status: boolean) => {
    if (!contract) return;
    try {
      setLoading(true);
      setError(null);
      const tx = await contract.setVotingStatus(status);
      setTxHash(tx.hash);
      await tx.wait();
      setTxHash(null);
    } catch (err: any) {
      setError(err.reason || err.message || "Failed to change status");
    } finally {
      setLoading(false);
    }
  };

  return {
    account,
    candidates,
    isOwner,
    votingActive,
    loading,
    error,
    txHash,
    elections,
    connectWallet,
    bulkRegister,
    addCandidate,
    castVote,
    toggleVoting,
    createElection,
    startElection,
    stopElection,
    clearElections: () => {
      localStorage.removeItem('votechain_elections');
      setElections([]);
    },
    resetAllData: () => {
      // Clear all votechain related keys
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('votechain_') || key.startsWith('voted_')) {
          localStorage.removeItem(key);
        }
      });
      setElections([]);
      window.location.reload(); // Reload to clear all states
    },
    hashAadhaar,
    checkStatus,
    checkLocalVoteStatus: (electionId: string, aadhaar: string) => {
      const hash = hashAadhaar(aadhaar);
      return localStorage.getItem(`voted_${electionId}_${hash}`) === 'true';
    },
    fetchData,
    setError,
    activeElection: elections.find(e => e.status === 'active')
  };
};
