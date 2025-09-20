import React, { useState } from 'react';
import { computeFileHash, validateFile, formatFileSize, copyToClipboard } from '../utils/crypto';

const IssueCertificate = ({ onIssueCertificate, isLoading, isConnected }) => {
  const [file, setFile] = useState(null);
  const [metadata, setMetadata] = useState('');
  const [hash, setHash] = useState('');
  const [result, setResult] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');

  // Handle file selection
  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];
    setFile(selectedFile);
    setHash('');
    setResult(null);
    setError('');

    if (selectedFile) {
      const validation = validateFile(selectedFile);
      if (!validation.valid) {
        setError(validation.error);
        setFile(null);
      }
    }
  };

  // Compute hash
  const handleComputeHash = async () => {
    if (!file) return;

    try {
      setIsProcessing(true);
      setError('');
      const fileHash = await computeFileHash(file);
      setHash(fileHash);
    } catch (err) {
      setError('Failed to compute hash: ' + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  // Issue certificate
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!file || !metadata.trim() || !hash) {
      setError('Please select a file, compute hash, and enter metadata');
      return;
    }

    try {
      setError('');
      const result = await onIssueCertificate(hash, metadata.trim());
      setResult(result);
      
      // Clear form after successful submission
      setTimeout(() => {
        setFile(null);
        setMetadata('');
        setHash('');
        document.getElementById('issueFileInput').value = '';
      }, 2000);
    } catch (err) {