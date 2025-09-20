import React from "react";
import { formatAddress } from "../utils/crypto";

const Header = ({
  account,
  networkStatus,
  isConnected,
  onConnect,
  isLoading,
}) => {
  const getStatusColor = () => {
    if (networkStatus.includes("Connected")) return "status-success";
    if (networkStatus.includes("switch") || networkStatus.includes("Chain ID"))
      return "status-warning";
    return "status-error";
  };

  const getStatusIcon = () => {
    if (networkStatus.includes("Connected")) return "✅";
    if (networkStatus.includes("switch") || networkStatus.includes("Chain ID"))
      return "⚠️";
    return "❌";
  };

  return (
    <header className="app-header animate-fade-in">
      <div className="flex flex-col items-center">
        {/* Main Title */}
        <div className="flex items-center justify-center space-x-3 mb-3">
          <span className="text-4xl animate-bounce-gentle">📜</span>
          <h1 className="text-5xl font-bold text-gradient hover-lift cursor-default">
            CertVerify
          </h1>
        </div>

        {/* Subtitle */}
        <p className="text-xl text-gray-600 mb-2">
          Secure Document Verification on Shardeum
        </p>

        {/* Tagline */}
        <p className="text-sm text-gray-500 mb-6">
          Low gas fees • Fast transactions • Tamper-proof certificates
        </p>

        {/* Connection Status */}
        <div className="flex flex-col items-center space-y-3">
          {/* Network Status */}
          {networkStatus && (
            <div className={`network-status ${getStatusColor()}`}>
              <span className="mr-2">{getStatusIcon()}</span>
              {networkStatus}
            </div>
          )}

          {/* Account Info */}
          {account && (
            <div className="flex items-center space-x-4 bg-white px-6 py-3 rounded-full shadow-lg border border-gray-100">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-600">Connected:</span>
              <code className="text-sm font-mono text-shardeum-600 bg-shardeum-50 px-2 py-1 rounded">
                {formatAddress(account)}
              </code>
            </div>
          )}

          {/* Connect Button */}
          {!isConnected && (
            <button
              onClick={onConnect}
              disabled={isLoading}
              className="btn-primary max-w-xs flex items-center justify-center space-x-2 hover-lift"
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
        </div>

        {/* Features Banner */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl">
          <div className="flex items-center space-x-2 bg-white px-4 py-2 rounded-lg shadow-sm">
            <span className="text-green-500">⚡</span>
            <span className="text-sm text-gray-600">Instant Verification</span>
          </div>
          <div className="flex items-center space-x-2 bg-white px-4 py-2 rounded-lg shadow-sm">
            <span className="text-blue-500">🔒</span>
            <span className="text-sm text-gray-600">Tamper-Proof</span>
          </div>
          <div className="flex items-center space-x-2 bg-white px-4 py-2 rounded-lg shadow-sm">
            <span className="text-purple-500">💰</span>
            <span className="text-sm text-gray-600">Low Cost</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
