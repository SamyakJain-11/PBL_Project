"use client";

import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload as UploadIcon, Loader2, Image as ImageIcon, ScanSearch, X } from 'lucide-react';
import axios from 'axios';

interface UploadProps {
  onUploadSuccess: (results: any[]) => void;
}

export default function Upload({ onUploadSuccess }: UploadProps) {
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    // Show preview
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    setSelectedFile(file);
    // Clear previous results by passing empty array (parent handles this logic if needed, 
    // but here we just wait for user to click analyze)
  }, []);

  const handleAnalyze = async () => {
    if (!selectedFile) return;

    setLoading(true);
    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('top_k', '5');

    try {
      // Assuming backend runs on port 8000
      const response = await axios.post('http://localhost:8000/analyze', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      // Pass top_matches to the parent
      onUploadSuccess(response.data.top_5_matches);
    } catch (error) {
      console.error('Error uploading file:', error);
      alert('Failed to analyze image. Ensure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const clearSelection = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPreview(null);
    setSelectedFile(null);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp']
    },
    maxFiles: 1,
    disabled: loading
  });

  return (
    <div className="w-full max-w-xl mx-auto mb-8">
      <div
        {...getRootProps()}
        className={`relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-300
          ${isDragActive ? 'border-amber-500 bg-amber-50' : 'border-stone-300 hover:border-amber-400 hover:bg-stone-50'}
          ${preview ? 'bg-white border-solid border-stone-200' : ''}
        `}
      >
        <input {...getInputProps()} />

        {preview ? (
          <div className="flex flex-col items-center relative">
            <button
              onClick={clearSelection}
              className="absolute -top-4 -right-4 bg-white rounded-full p-1 shadow-md border border-stone-200 hover:bg-red-50 hover:text-red-500 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <img src={preview} alt="Preview" className="h-64 object-contain rounded-lg mb-6 shadow-sm" />

            {loading ? (
              <button disabled className="px-8 py-3 bg-stone-100 text-stone-400 rounded-full font-bold flex items-center gap-2 cursor-not-allowed">
                <Loader2 className="w-5 h-5 animate-spin" />
                Analyzing...
              </button>
            ) : (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleAnalyze();
                }}
                className="px-8 py-3 bg-stone-900 text-amber-50 rounded-full font-bold text-lg hover:bg-stone-800 hover:scale-105 transition-all shadow-lg flex items-center gap-2"
              >
                <ScanSearch className="w-5 h-5" />
                Analyze Symbol
              </button>
            )}
            <p className="text-xs text-stone-400 mt-4">Click area to change image</p>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-10">
            <div className="bg-amber-100 p-5 rounded-full mb-4">
              <UploadIcon className="w-8 h-8 text-amber-900" />
            </div>
            <p className="text-xl font-bold text-stone-800 mb-2">
              {isDragActive ? "Drop the artifact here" : "Upload Artifact Image"}
            </p>
            <p className="text-stone-500">
              Drag & drop or click to select
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
