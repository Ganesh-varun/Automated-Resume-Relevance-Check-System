import React, { useState } from 'react';
import { Upload, FileText, X, Users, CheckCircle, XCircle, Loader, AlertTriangle } from 'lucide-react';
import { Resume } from '../types';
import { api } from '../services/api';

interface ResumeUploadProps {
  onResumesSet: (resumes: Resume[]) => void;
  currentResumes: Resume[];
  disabled?: boolean;
}

export default function ResumeUpload({ onResumesSet, currentResumes, disabled }: ResumeUploadProps) {
  const [dragOver, setDragOver] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState<string>('');

  const handleFileUpload = async (files: FileList) => {
    if (disabled) return;
    
    setProcessing(true);
    const newResumes: Resume[] = [...currentResumes];
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      setProcessingStatus(`Parsing resume ${i + 1} of ${files.length}...`);
      
      try {
        // Add resume with parsing status
        const tempResume: Resume = {
          id: Date.now().toString() + i,
          fileName: file.name,
          content: '',
          parseStatus: 'parsing',
          parsedData: {
            name: 'Parsing...',
            email: '',
            skills: [],
            experience: [],
            education: [],
            certifications: [],
            projects: [],
            workExperience: []
          },
          uploadedAt: new Date()
        };
        
        newResumes.push(tempResume);
        onResumesSet([...newResumes]);
        
        // Parse the resume
        const parsedResume = await api.parseResume(file);
        
        // Update the resume with parsed data
        const resumeIndex = newResumes.findIndex(r => r.id === tempResume.id);
        if (resumeIndex !== -1) {
          newResumes[resumeIndex] = parsedResume;
          onResumesSet([...newResumes]);
        }
        
      } catch (error) {
        console.error('Error processing resume:', file.name, error);
        // Update with error status
        const resumeIndex = newResumes.findIndex(r => r.fileName === file.name);
        if (resumeIndex !== -1) {
          newResumes[resumeIndex] = {
            ...newResumes[resumeIndex],
            parseStatus: 'failed',
            parseError: 'Processing failed'
          };
          onResumesSet([...newResumes]);
        }
      }
    }
    
    setProcessing(false);
    setProcessingStatus('');
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFileUpload(e.dataTransfer.files);
  };

  const removeResume = (id: string) => {
    onResumesSet(currentResumes.filter(resume => resume.id !== id));
  };

  const clearAllResumes = () => {
    onResumesSet([]);
  };

  const retryParsing = async (resume: Resume) => {
    const file = new File([resume.content], resume.fileName);
    await handleFileUpload(new FileList([file] as any));
  };

  const getStatusIcon = (resume: Resume) => {
    switch (resume.parseStatus) {
      case 'parsing':
        return <Loader className="w-4 h-4 text-blue-600 animate-spin" />;
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-600" />;
      default:
        return <FileText className="w-4 h-4 text-gray-600" />;
    }
  };

  const getStatusColor = (resume: Resume) => {
    switch (resume.parseStatus) {
      case 'parsing':
        return 'bg-blue-50 border-blue-200';
      case 'success':
        return 'bg-green-50 border-green-200';
      case 'failed':
        return 'bg-red-50 border-red-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  const successCount = currentResumes.filter(r => r.parseStatus === 'success').length;
  const failedCount = currentResumes.filter(r => r.parseStatus === 'failed').length;
  const parsingCount = currentResumes.filter(r => r.parseStatus === 'parsing').length;

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${disabled ? 'opacity-50' : ''}`}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-800">Step 2: Upload Resumes</h2>
        {currentResumes.length > 0 && (
          <button
            onClick={clearAllResumes}
            className="text-sm text-red-600 hover:text-red-800 transition-colors"
            disabled={disabled || processing}
          >
            Clear All
          </button>
        )}
      </div>

      {/* Processing Status */}
      {processing && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center space-x-2">
            <Loader className="w-4 h-4 animate-spin text-blue-600" />
            <span className="text-sm font-medium text-blue-800">{processingStatus}</span>
          </div>
        </div>
      )}

      {/* Summary Stats */}
      {currentResumes.length > 0 && (
        <div className="mb-6">
          <div className="flex items-center space-x-4 mb-3">
            <div className="flex items-center space-x-2">
              <Users className="w-5 h-5 text-gray-600" />
              <span className="font-medium text-gray-800">{currentResumes.length} Total</span>
            </div>
            {successCount > 0 && (
              <div className="flex items-center space-x-1">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-sm text-green-700">{successCount} Parsed</span>
              </div>
            )}
            {failedCount > 0 && (
              <div className="flex items-center space-x-1">
                <XCircle className="w-4 h-4 text-red-600" />
                <span className="text-sm text-red-700">{failedCount} Failed</span>
              </div>
            )}
            {parsingCount > 0 && (
              <div className="flex items-center space-x-1">
                <Loader className="w-4 h-4 text-blue-600 animate-spin" />
                <span className="text-sm text-blue-700">{parsingCount} Processing</span>
              </div>
            )}
          </div>
          
          {/* Resume List */}
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {currentResumes.map((resume) => (
              <div key={resume.id} className={`flex items-center justify-between p-3 rounded-lg border ${getStatusColor(resume)}`}>
                <div className="flex items-center space-x-3 flex-1">
                  {getStatusIcon(resume)}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800 truncate">{resume.parsedData.name}</p>
                    <p className="text-sm text-gray-600 truncate">{resume.fileName}</p>
                    {resume.parseStatus === 'failed' && resume.parseError && (
                      <p className="text-xs text-red-600 mt-1">{resume.parseError}</p>
                    )}
                    {resume.parseStatus === 'success' && (
                      <div className="flex items-center space-x-4 mt-1">
                        <span className="text-xs text-gray-500">
                          {resume.parsedData.skills.length} skills
                        </span>
                        <span className="text-xs text-gray-500">
                          {resume.parsedData.certifications.length} certs
                        </span>
                        <span className="text-xs text-gray-500">
                          {resume.parsedData.projects.length} projects
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {resume.parseStatus === 'failed' && (
                    <button
                      onClick={() => retryParsing(resume)}
                      className="p-1 text-blue-600 hover:text-blue-800 rounded transition-colors"
                      title="Retry parsing"
                      disabled={processing}
                    >
                      <AlertTriangle className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => removeResume(resume.id)}
                    className="p-1 text-gray-500 hover:text-red-500 rounded transition-colors"
                    disabled={disabled || processing}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upload Area */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled && !processing) setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          disabled || processing
            ? 'border-gray-200 bg-gray-50' 
            : dragOver 
            ? 'border-blue-400 bg-blue-50' 
            : 'border-gray-300 hover:border-gray-400'
        }`}
      >
        <Upload className={`w-12 h-12 mx-auto mb-4 ${disabled || processing ? 'text-gray-300' : 'text-gray-400'}`} />
        <p className={`mb-2 ${disabled || processing ? 'text-gray-400' : 'text-gray-600'}`}>
          {processing ? 'Processing resumes...' : 'Drop resume files here or click to upload'}
        </p>
        <p className={`text-sm ${disabled || processing ? 'text-gray-400' : 'text-gray-500'}`}>
          Supports PDF, DOCX, and TXT files • Multiple files allowed
        </p>
        
        <input
          type="file"
          multiple
          accept=".pdf,.doc,.docx,.txt"
          onChange={(e) => {
            if (e.target.files) handleFileUpload(e.target.files);
          }}
          className="hidden"
          id="resume-file-upload"
          disabled={disabled || processing}
        />
        <label
          htmlFor="resume-file-upload"
          className={`mt-4 inline-block px-4 py-2 rounded-lg cursor-pointer transition-colors ${
            disabled || processing
              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          {processing ? 'Processing...' : 'Choose Files'}
        </label>
      </div>

      {/* Help Text */}
      {!disabled && (
        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            💡 <strong>Tip:</strong> Upload multiple resumes at once for batch processing. 
            The system will extract candidate details, skills, certifications, and projects automatically.
          </p>
        </div>
      )}
    </div>
  );
}