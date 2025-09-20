import React, { useState } from 'react';
import { Upload, FileText, X, CheckCircle, Edit, Loader, AlertCircle } from 'lucide-react';
import { JobDescription } from '../types';
import { api } from '../services/api';

interface JobDescriptionInputProps {
  onJobDescriptionSet: (jd: JobDescription) => void;
  currentJD: JobDescription | null;
  onConfirmJD: (jd: JobDescription) => void;
}

export default function JobDescriptionInput({ onJobDescriptionSet, currentJD, onConfirmJD }: JobDescriptionInputProps) {
  const [textInput, setTextInput] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [editing, setEditing] = useState(false);

  const handleTextSubmit = async () => {
    if (!textInput.trim()) return;
    
    setParsing(true);
    try {
      const jd = await api.parseJobDescription(textInput);
      onJobDescriptionSet(jd);
      setTextInput('');
    } catch (error) {
      console.error('Error parsing job description:', error);
      alert('Failed to parse job description. Please try again.');
    } finally {
      setParsing(false);
    }
  };

  const handleFileUpload = async (file: File) => {
    setParsing(true);
    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const content = e.target?.result as string;
        const jd = await api.parseJobDescription(content, file.name);
        onJobDescriptionSet(jd);
      };
      reader.readAsText(file);
    } catch (error) {
      console.error('Error processing file:', error);
      alert('Failed to process file. Please try again.');
      setParsing(false);
    }
  };

  const handleConfirm = () => {
    if (currentJD) {
      const confirmedJD = { ...currentJD, confirmed: true };
      onConfirmJD(confirmedJD);
    }
  };

  const handleEdit = () => {
    setEditing(true);
    setTextInput(currentJD?.content || '');
  };

  const handleSaveEdit = async () => {
    if (!textInput.trim()) return;
    
    setParsing(true);
    try {
      const jd = await api.parseJobDescription(textInput, currentJD?.title);
      onJobDescriptionSet(jd);
      setTextInput('');
      setEditing(false);
    } catch (error) {
      console.error('Error updating job description:', error);
      alert('Failed to update job description. Please try again.');
    } finally {
      setParsing(false);
    }
  };

  const clearJD = () => {
    onJobDescriptionSet(null as any);
    setEditing(false);
    setTextInput('');
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    
    const file = e.dataTransfer.files[0];
    if (file && (file.type === 'text/plain' || file.name.endsWith('.txt'))) {
      handleFileUpload(file);
    }
  };

  if (parsing) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 border border-blue-200">
        <div className="flex items-center justify-center py-8">
          <Loader className="w-8 h-8 animate-spin text-blue-600 mr-3" />
          <div>
            <h3 className="text-lg font-semibold text-gray-800">Parsing Job Description...</h3>
            <p className="text-gray-600">Extracting requirements, skills, and certifications</p>
          </div>
        </div>
      </div>
    );
  }

  if (currentJD && !editing) {
    return (
      <div className={`bg-white rounded-lg shadow-md p-6 border ${
        currentJD.confirmed ? 'border-green-200 bg-green-50' : 'border-yellow-200 bg-yellow-50'
      }`}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            {currentJD.confirmed ? (
              <CheckCircle className="w-5 h-5 text-green-600" />
            ) : (
              <AlertCircle className="w-5 h-5 text-yellow-600" />
            )}
            <h3 className="text-lg font-semibold text-gray-800">
              {currentJD.confirmed ? 'Job Description Confirmed ✅' : 'Job Description Parsed - Please Review & Confirm'}
            </h3>
          </div>
          <div className="flex items-center space-x-2">
            {!currentJD.confirmed && (
              <button
                onClick={handleEdit}
                className="p-2 text-gray-500 hover:text-blue-500 rounded-lg hover:bg-blue-50 transition-colors"
                title="Edit Job Description"
              >
                <Edit className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={clearJD}
              className="p-2 text-gray-500 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
              title="Remove Job Description"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <span className="text-sm font-medium text-gray-600">Company:</span>
            <p className="text-gray-800">{currentJD.company}</p>
          </div>
          <div>
            <span className="text-sm font-medium text-gray-600">Experience Level:</span>
            <p className="text-gray-800">{currentJD.experience_level}</p>
          </div>
          <div>
            <span className="text-sm font-medium text-gray-600">Location:</span>
            <p className="text-gray-800">{currentJD.location}</p>
          </div>
          <div>
            <span className="text-sm font-medium text-gray-600">Skills Required:</span>
            <p className="text-gray-800">{currentJD.skills.length} skills identified</p>
          </div>
        </div>

        <div className="space-y-3 mb-4">
          <div>
            <span className="text-sm font-medium text-gray-600">Key Skills:</span>
            <div className="mt-1 flex flex-wrap gap-1">
              {currentJD.skills.slice(0, 8).map((skill, index) => (
                <span key={index} className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                  {skill}
                </span>
              ))}
              {currentJD.skills.length > 8 && (
                <span className="px-2 py-1 text-xs text-gray-500">+{currentJD.skills.length - 8} more</span>
              )}
            </div>
          </div>
          
          {currentJD.certifications && currentJD.certifications.length > 0 && (
            <div>
              <span className="text-sm font-medium text-gray-600">Preferred Certifications:</span>
              <div className="mt-1 flex flex-wrap gap-1">
                {currentJD.certifications.slice(0, 4).map((cert, index) => (
                  <span key={index} className="px-2 py-1 text-xs bg-purple-100 text-purple-800 rounded-full">
                    {cert}
                  </span>
                ))}
                {currentJD.certifications.length > 4 && (
                  <span className="px-2 py-1 text-xs text-gray-500">+{currentJD.certifications.length - 4} more</span>
                )}
              </div>
            </div>
          )}

          <div>
            <span className="text-sm font-medium text-gray-600">Content Preview:</span>
            <p className="text-sm text-gray-700 mt-1 line-clamp-2">{currentJD.content.substring(0, 200)}...</p>
          </div>
        </div>

        {!currentJD.confirmed && (
          <div className="flex space-x-3">
            <button
              onClick={handleConfirm}
              className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
            >
              ✅ Confirm Job Description
            </button>
            <button
              onClick={handleEdit}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Edit
            </button>
          </div>
        )}
      </div>
    );
  }

  if (editing) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Edit Job Description</h2>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Job Description Content
          </label>
          <textarea
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Edit the job description content..."
            rows={12}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          />
          <div className="mt-3 flex space-x-3">
            <button
              onClick={handleSaveEdit}
              disabled={!textInput.trim() || parsing}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              {parsing ? 'Saving...' : 'Save Changes'}
            </button>
            <button
              onClick={() => {
                setEditing(false);
                setTextInput('');
              }}
              className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-bold text-gray-800 mb-4">Step 1: Job Description Input</h2>
      
      <div className="space-y-6">
        {/* Text Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Paste Job Description
          </label>
          <textarea
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Paste the complete job description here..."
            rows={8}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          />
          <button
            onClick={handleTextSubmit}
            disabled={!textInput.trim() || parsing}
            className="mt-3 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            {parsing ? 'Parsing...' : 'Parse Job Description'}
          </button>
        </div>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-gray-500">OR</span>
          </div>
        </div>

        {/* File Upload */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            dragOver ? 'border-blue-400 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
          }`}
        >
          <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-2">Drop a job description file here or click to upload</p>
          <p className="text-sm text-gray-500">Supports .txt, .pdf, .docx files</p>
          <input
            type="file"
            accept=".txt,.pdf,.doc,.docx,text/plain"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFileUpload(file);
            }}
            className="hidden"
            id="jd-file-upload"
          />
          <label
            htmlFor="jd-file-upload"
            className="mt-4 inline-block px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 cursor-pointer transition-colors"
          >
            Choose File
          </label>
        </div>
      </div>
    </div>
  );
}