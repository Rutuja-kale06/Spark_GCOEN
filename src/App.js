import React, { useState, useEffect } from "react";
import { ethers } from "ethers";
import "./index.css";

// Contract Configuration
const CONTRACT_ADDRESS = "PASTE_YOUR_DEPLOYED_CONTRACT_ADDRESS_HERE";
const CONTRACT_ABI = [
  "function issueCertificate(string _documentHash, string _metadata) public",
  "function verifyCertificate(string _documentHash) public view returns (string, string, address, uint256)",
  "function certificateExists(string _documentHash) public view returns (bool)",
  "event CertificateIssued(string indexed documentHash, string metadata, address indexed issuer, uint256 issuedAt)",
];

// Utility Functions
const computeFileHash = async (file) => {
  const buffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
};

const validateFile = (file) => {
  const maxSize = 10 * 1024 * 1024; // 10MB
  if (!file) return { valid: false, error: "No file selected" };
  if (file.size > maxSize)
    return { valid: false, error: "File size must be less than 10MB" };
  return { valid: true, error: null };
};

const formatAddress = (address, chars = 6) => {
  if (!address) return "";
  if (address.length <= chars * 2) return address;
  return `${address.slice(0, chars)}...${address.slice(-chars)}`;
};

const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    return false;
  }
};

// Header Component
const Header = ({
  account,
  networkStatus,
  isConnected,
  onConnect,
  isLoading,
}) => {
  const getStatusColor = () => {
    if (networkStatus.includes("Connected")) return "status-success";
    if (networkStatus.includes("switch")) return "status-warning";
    return "status-error";
  };

  return (
    <header className="text-center mb-8 animate-fade-in">
      <div className="flex items-center justify-center space-x-3 mb-3">
        <span className="text-4xl animate-bounce-gentle">📜</span>
        <h1 className="text-5xl font-bold text-gradient hover-lift cursor-default">
          CertVerify
        </h1>
      </div>

      <p className="text-xl text-gray-600 mb-2">
        Secure Document Verification on Shardeum
      </p>

      <p className="text-sm text-gray-500 mb-6">
        Low gas fees • Fast transactions • Tamper-proof certificates
      </p>

      {networkStatus && (
        <div className={`inline-block mb-4 ${getStatusColor()}`}>
          <span className="mr-2">
            {networkStatus.includes("Connected")
              ? "✅"
              : networkStatus.includes("switch")
              ? "⚠️"
              : "❌"}
          </span>
          {networkStatus}
        </div>
      )}

      {account && (
        <div className="flex items-center justify-center space-x-4 bg-white px-6 py-3 rounded-full shadow-lg border border-gray-100 mb-4 max-w-md mx-auto">
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-gray-600">Connected:</span>
          <code className="text-sm font-mono text-blue-600 bg-blue-50 px-2 py-1 rounded">
            {formatAddress(account)}
          </code>
        </div>
      )}

      {!isConnected && (
        <button
          onClick={onConnect}
          disabled={isLoading}
          className="btn-primary max-w-xs mx-auto flex items-center justify-center space-x-2"
        >
          {isLoading ? (
            <>
              <div className="loading-spinner"></div>
              <span>Connecting...</span>
            </>
          ) : (
            <>
              <span>🦊</span>
              <span>Connect MetaMask</span>
            </>
          )}
        </button>
      )}
    </header>
  );
};

// Issue Certificate Component
const IssueCertificate = ({ onIssueCertificate, isLoading, isConnected }) => {
  const [file, setFile] = useState(null);
  const [metadata, setMetadata] = useState("");
  const [hash, setHash] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];
    setFile(selectedFile);
    setHash("");
    setResult(null);
    setError("");

    if (selectedFile) {
      const validation = validateFile(selectedFile);
      if (!validation.valid) {
        setError(validation.error);
        setFile(null);
      }
    }
  };

  const handleComputeHash = async () => {
    if (!file) return;
    try {
      setIsProcessing(true);
      setError("");
      const fileHash = await computeFileHash(file);
      setHash(fileHash);
    } catch (err) {
      setError("Failed to compute hash: " + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file || !metadata.trim() || !hash) {
      setError("Please select a file, compute hash, and enter metadata");
      return;
    }

    try {
      setError("");
      const result = await onIssueCertificate(hash, metadata.trim());
      setResult(result);
      setTimeout(() => {
        setFile(null);
        setMetadata("");
        setHash("");
        document.getElementById("issueFileInput").value = "";
      }, 2000);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="cert-card hover-lift animate-slide-up">
      <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center">
        <span className="mr-2 animate-bounce-gentle">🏆</span>
        Issue Certificate
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Upload Document
          </label>
          <input
            type="file"
            id="issueFileInput"
            onChange={handleFileChange}
            className="file-input"
            disabled={isLoading}
          />
          {file && (
            <p className="mt-1 text-sm text-gray-600">
              Selected: {file.name} ({(file.size / 1024).toFixed(1)} KB)
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Certificate Metadata
          </label>
          <input
            type="text"
            value={metadata}
            onChange={(e) => setMetadata(e.target.value)}
            placeholder="e.g., Computer Science Degree - John Doe"
            className="cert-input"
            disabled={isLoading}
          />
        </div>

        {file && !hash && (
          <button
            type="button"
            onClick={handleComputeHash}
            disabled={isProcessing}
            className="btn-secondary"
          >
            {isProcessing ? (
              <>
                <div className="loading-spinner mr-2"></div>
                Computing Hash...
              </>
            ) : (
              "Compute Document Hash"
            )}
          </button>
        )}

        {hash && (
          <div className="hash-display">
            <div className="flex justify-between items-center mb-1">
              <p className="text-sm text-gray-600">Document Hash:</p>
              <button
                type="button"
                onClick={() => copyToClipboard(hash)}
                className="text-xs text-blue-600 hover:text-blue-800"
              >
                Copy
              </button>
            </div>
            <span className="hash-text">{hash}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={!isConnected || isLoading || !file || !metadata || !hash}
          className="btn-primary"
        >
          {isLoading ? (
            <>
              <div className="loading-spinner mr-2"></div>
              Issuing Certificate...
            </>
          ) : (
            "Issue Certificate on Blockchain"
          )}
        </button>

        {error && (
          <div className="mt-4 p-3 border border-red-200 bg-red-50 rounded-lg text-sm text-red-600">
            ❌ {error}
          </div>
        )}

        {result && (
          <div className="verification-success">
            <div className="font-semibold text-green-600 mb-2">
              ✅ Certificate Issued Successfully!
            </div>
            <div className="text-sm space-y-1">
              <p>
                <strong>Transaction:</strong> {result.transactionHash}
              </p>
              <p>
                <strong>Hash:</strong>{" "}
                <span className="font-mono text-xs">{hash}</span>
              </p>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

// Verify Certificate Component
const VerifyCertificate = ({ onVerifyCertificate, isLoading, isConnected }) => {
  const [file, setFile] = useState(null);
  const [hash, setHash] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];
    setFile(selectedFile);
    setHash("");
    setResult(null);
    setError("");

    if (selectedFile) {
      const validation = validateFile(selectedFile);
      if (!validation.valid) {
        setError(validation.error);
        setFile(null);
      }
    }
  };

  const handleComputeHash = async () => {
    if (!file) return;
    try {
      setIsProcessing(true);
      setError("");
      const fileHash = await computeFileHash(file);
      setHash(fileHash);
    } catch (err) {
      setError("Failed to compute hash: " + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleVerify = async () => {
    if (!hash) {
      setError("Please compute hash first");
      return;
    }

    try {
      setError("");
      const verifyResult = await onVerifyCertificate(hash);
      setResult(verifyResult);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="cert-card hover-lift animate-slide-up">
      <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center">
        <span className="mr-2 animate-bounce-gentle">🔍</span>
        Verify Certificate
      </h2>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Upload Document to Verify
          </label>
          <input
            type="file"
            onChange={handleFileChange}
            className="file-input"
            disabled={isLoading}
          />
          {file && (
            <p className="mt-1 text-sm text-gray-600">
              Selected: {file.name} ({(file.size / 1024).toFixed(1)} KB)
            </p>
          )}
        </div>

        {file && !hash && (
          <button
            onClick={handleComputeHash}
            disabled={isProcessing}
            className="btn-secondary"
          >
            {isProcessing ? (
              <>
                <div className="loading-spinner mr-2"></div>
                Computing Hash...
              </>
            ) : (
              "Compute Hash"
            )}
          </button>
        )}

        {hash && (
          <div className="hash-display">
            <div className="flex justify-between items-center mb-1">
              <p className="text-sm text-gray-600">Document Hash:</p>
              <button
                onClick={() => copyToClipboard(hash)}
                className="text-xs text-blue-600 hover:text-blue-800"
              >
                Copy
              </button>
            </div>
            <span className="hash-text">{hash}</span>
          </div>
        )}

        <button
          onClick={handleVerify}
          disabled={!isConnected || isLoading || !hash}
          className="btn-success"
        >
          {isLoading ? (
            <>
              <div className="loading-spinner mr-2"></div>
              Verifying...
            </>
          ) : (
            "Verify on Blockchain"
          )}
        </button>

        {error && (
          <div className="mt-4 p-3 border border-red-200 bg-red-50 rounded-lg text-sm text-red-600">
            ❌ {error}
          </div>
        )}

        {result && (
          <div
            className={
              result.exists ? "verification-success" : "verification-failure"
            }
          >
            <div
              className={`font-semibold mb-2 ${
                result.exists ? "text-green-600" : "text-red-600"
              }`}
            >
              {result.exists
                ? "✅ CERTIFICATE VERIFIED"
                : "❌ CERTIFICATE NOT FOUND"}
            </div>
            {result.exists && (
              <div className="text-sm space-y-1">
                <p>
                  <strong>📋 Metadata:</strong> {result.metadata}
                </p>
                <p>
                  <strong>👤 Issuer:</strong> {formatAddress(result.issuer)}
                </p>
                <p>
                  <strong>📅 Issued:</strong> {result.issuedAt.toLocaleString()}
                </p>
              </div>
            )}
            {!result.exists && (
              <p className="text-sm text-gray-600">
                This document is not verified on the blockchain.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// Main App Component
const App = () => {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [contract, setContract] = useState(null);
  const [account, setAccount] = useState("");
  const [networkStatus, setNetworkStatus] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const initializeContract = async () => {
    try {
      setIsLoading(true);
      setError("");

      if (typeof window.ethereum === "undefined") {
        throw new Error("MetaMask not detected. Please install MetaMask.");
      }

      await window.ethereum.request({ method: "eth_requestAccounts" });

      // For ethers v5
      const web3Provider = new ethers.providers.Web3Provider(window.ethereum);
      const web3Signer = web3Provider.getSigner();

      setProvider(web3Provider);
      setSigner(web3Signer);

      // Get account directly from MetaMask to avoid ENS issues
      const accounts = await window.ethereum.request({
        method: "eth_accounts",
      });
      const userAccount = accounts[0];
      setAccount(userAccount);

      const network = await web3Provider.getNetwork();
      if (network.chainId !== 8080) {
        setNetworkStatus(
          "Please switch to Shardeum Unstablenet (Chain ID: 8080)"
        );
        await switchToShardeum();
        return;
      }

      const contractInstance = new ethers.Contract(
        CONTRACT_ADDRESS,
        CONTRACT_ABI,
        web3Signer
      );
      setContract(contractInstance);
      setNetworkStatus("Connected to Shardeum Unstablenet");
    } catch (err) {
      console.error("Error initializing contract:", err);
      setError(err.message);
      setNetworkStatus("Connection failed");
    } finally {
      setIsLoading(false);
    }
  };

  const switchToShardeum = async () => {
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: "0x1F90" }], // 8080 in hex
      });
    } catch (switchError) {
      if (switchError.code === 4902) {
        await addShardeumNetwork();
      }
    }
  };

  const addShardeumNetwork = async () => {
    try {
      await window.ethereum.request({
        method: "wallet_addEthereumChain",
        params: [
          {
            chainId: "0x1F90",
            chainName: "Shardeum Unstablenet",
            rpcUrls: ["https://api-unstable.shardeum.org"],
            blockExplorerUrls: ["https://explorer-unstable.shardeum.org"],
            nativeCurrency: { name: "SHM", symbol: "SHM", decimals: 18 },
          },
        ],
      });
      setTimeout(initializeContract, 1000);
    } catch (addError) {
      throw new Error("Failed to add Shardeum network");
    }
  };

  const issueCertificate = async (documentHash, metadata) => {
    if (!contract) throw new Error("Contract not initialized");

    setIsLoading(true);
    try {
      const tx = await contract.issueCertificate(documentHash, metadata);
      const receipt = await tx.wait();

      return {
        success: true,
        transactionHash: tx.hash,
        blockNumber: receipt.blockNumber,
      };
    } finally {
      setIsLoading(false);
    }
  };

  const verifyCertificate = async (documentHash) => {
    if (!contract) throw new Error("Contract not initialized");

    setIsLoading(true);
    try {
      const [docHash, metadata, issuer, issuedAt] =
        await contract.verifyCertificate(documentHash);

      if (!docHash || docHash === "") {
        return {
          exists: false,
          message: "Certificate not found on blockchain",
        };
      }

      return {
        exists: true,
        documentHash: docHash,
        metadata,
        issuer,
        issuedAt: new Date(Number(issuedAt) * 1000),
        message: "Certificate verified successfully",
      };
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on("accountsChanged", (accounts) => {
        if (accounts.length > 0) {
          initializeContract();
        } else {
          setAccount("");
          setContract(null);
          setNetworkStatus("Please connect your wallet");
        }
      });

      window.ethereum.on("chainChanged", () => {
        window.location.reload();
      });
    }

    return () => {
      if (window.ethereum) {
        window.ethereum.removeAllListeners("accountsChanged");
        window.ethereum.removeAllListeners("chainChanged");
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <Header
          account={account}
          networkStatus={networkStatus}
          isConnected={!!contract}
          onConnect={initializeContract}
          isLoading={isLoading}
        />

        {contract ? (
          <div className="grid md:grid-cols-2 gap-6">
            <IssueCertificate
              onIssueCertificate={issueCertificate}
              isLoading={isLoading}
              isConnected={!!contract}
            />
            <VerifyCertificate
              onVerifyCertificate={verifyCertificate}
              isLoading={isLoading}
              isConnected={!!contract}
            />
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🔗</div>
            <h2 className="text-2xl font-semibold text-gray-700 mb-2">
              Connect to Get Started
            </h2>
            <p className="text-gray-600">
              Please connect your MetaMask wallet to use the Certificate
              Verification dApp
            </p>
          </div>
        )}

        <footer className="mt-12 text-center text-gray-500 text-sm">
          <p>
            Built for Shardeum Hackathon | Powered by Shardeum Unstablenet 🚀
          </p>
          <p className="mt-1">
            Low gas fees • Fast transactions • Secure verification
          </p>
        </footer>
      </div>
    </div>
  );
};

export default App;
