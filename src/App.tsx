import React, { useState } from 'react';
import { Play, CheckCircle, AlertCircle, Loader, FileSearch, BarChart3 } from 'lucide-react';
import JobDescriptionInput from './components/JobDescriptionInput';
import ResumeUpload from './components/ResumeUpload';
import ResultsTable from './components/ResultsTable';
import CandidateDetail from './components/CandidateDetail';
import ExportButtons from './components/ExportButtons';
import LLMAssistance, { ExplanationModal } from './components/LLMAssistance';
import { JobDescription, Resume, RelevanceResult, ProcessingStep, ApiResponse } from './types';
import { api } from './services/api';

function App() {
  const [currentStep, setCurrentStep] = useState<ProcessingStep>('upload-jd');
  const [jobDescription, setJobDescription] = useState<JobDescription | null>(null);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [results, setResults] = useState<RelevanceResult[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<RelevanceResult | null>(null);
  const [explainCandidate, setExplainCandidate] = useState<RelevanceResult | null>(null);
  const [processing, setProcessing] = useState(false);
  const [apiResponse, setApiResponse] = useState<ApiResponse | null>(null);

  const handleJobDescriptionSet = (jd: JobDescription | null) => {
    setJobDescription(jd);
    if (jd && !jd.confirmed) {
      setCurrentStep('confirm-jd');
    } else if (jd && jd.confirmed) {
      setCurrentStep('upload-resumes');
    } else {
      setCurrentStep('upload-jd');
      setResults([]);
      setApiResponse(null);
    }
  };

  const handleConfirmJD = (jd: JobDescription) => {
    setJobDescription(jd);
    setCurrentStep('upload-resumes');
  };

  const handleResumesSet = (newResumes: Resume[]) => {
    setResumes(newResumes);
    if (newResumes.length === 0) {
      setResults([]);
      setApiResponse(null);
    }
  };

  const handleRunCheck = async () => {
    if (!jobDescription || resumes.length === 0) return;
    
    const successfulResumes = resumes.filter(r => r.parseStatus === 'success');
    if (successfulResumes.length === 0) {
      alert('No successfully parsed resumes found. Please upload valid resume files.');
      return;
    }
    
    setProcessing(true);
    setCurrentStep('processing');
    
    try {
      const response = await api.processRelevanceCheck(jobDescription, successfulResumes);
      setResults(response.results);
      setApiResponse(response);
      setCurrentStep('results');
    } catch (error) {
      console.error('Error processing relevance check:', error);
      alert('Failed to process relevance check. Please try again.');
      setCurrentStep('upload-resumes');
    } finally {
      setProcessing(false);
    }
  };

  const getStepStatus = (step: ProcessingStep) => {
    if (currentStep === step) return 'current';
    
    switch (step) {
      case 'upload-jd':
        return jobDescription ? 'completed' : 'pending';
      case 'confirm-jd':
        return jobDescription?.confirmed ? 'completed' : jobDescription ? 'current' : 'pending';
      case 'upload-resumes':
        return resumes.length > 0 ? 'completed' : jobDescription?.confirmed ? 'current' : 'pending';
      case 'processing':
        return processing ? 'current' : results.length > 0 ? 'completed' : 'pending';
      case 'results':
        return results.length > 0 ? 'completed' : 'pending';
      default:
        return 'pending';
    }
  };

  const StepIndicator = ({ step, title, status }: { step: number; title: string; status: 'completed' | 'current' | 'pending' }) => {
    const getIcon = () => {
      if (status === 'completed') return <CheckCircle className="w-5 h-5 text-green-600" />;
      if (status === 'current') return <AlertCircle className="w-5 h-5 text-blue-600" />;
      return <div className="w-5 h-5 rounded-full border-2 border-gray-300" />;
    };

    return (
      <div className={`flex items-center space-x-2 ${status === 'current' ? 'text-blue-600' : status === 'completed' ? 'text-green-600' : 'text-gray-400'}`}>
        {getIcon()}
        <span className="font-medium text-sm">{step}. {title}</span>
      </div>
    );
  };

  const canRunCheck = jobDescription?.confirmed && resumes.filter(r => r.parseStatus === 'success').length > 0;
  const successfulResumes = resumes.filter(r => r.parseStatus === 'success');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <FileSearch className="w-8 h-8 text-blue-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-800">Resume Relevance Check System</h1>
                <p className="text-sm text-gray-600">Automated resume evaluation with AI-powered insights</p>
              </div>
            </div>
            
            {/* Progress Steps */}
            <div className="flex items-center space-x-6">
              <StepIndicator step={1} title="Job Description" status={getStepStatus('upload-jd')} />
              <StepIndicator step={2} title="Confirm JD" status={getStepStatus('confirm-jd')} />
              <StepIndicator step={3} title="Upload Resumes" status={getStepStatus('upload-resumes')} />
              <StepIndicator step={4} title="Process" status={getStepStatus('processing')} />
              <StepIndicator step={5} title="Results" status={getStepStatus('results')} />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Job Description Input */}
            <JobDescriptionInput 
              onJobDescriptionSet={handleJobDescriptionSet}
              currentJD={jobDescription}
              onConfirmJD={handleConfirmJD}
            />

            {/* Resume Upload */}
            <ResumeUpload
              onResumesSet={handleResumesSet}
              currentResumes={resumes}
              disabled={!jobDescription?.confirmed}
            />

            {/* Run Check Button */}
            {canRunCheck && !processing && (
              <div className="bg-white rounded-lg shadow-md p-6 text-center">
                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Ready to Run Relevance Check</h3>
                  <p className="text-gray-600">
                    Analyze {successfulResumes.length} successfully parsed resumes against job requirements
                  </p>
                </div>
                
                <button
                  onClick={handleRunCheck}
                  className="flex items-center space-x-3 px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all transform hover:scale-105 mx-auto text-lg font-semibold shadow-lg"
                >
                  <Play className="w-6 h-6" />
                  <span>🚀 Run Relevance Check</span>
                </button>
                
                <div className="mt-4 text-sm text-gray-500">
                  This will generate relevance scores, fit verdicts, and personalized feedback for each candidate
                </div>
              </div>
            )}

            {/* Processing State */}
            {processing && (
              <div className="bg-white rounded-lg shadow-md p-8 text-center">
                <Loader className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-800 mb-2">Processing Resumes...</h3>
                <p className="text-gray-600 mb-4">
                  Analyzing {successfulResumes.length} candidates against job requirements. This may take a moment.
                </p>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-800">
                  🔍 Extracting skills, calculating relevance scores, and generating personalized feedback...
                </div>
              </div>
            )}

            {/* Results */}
            {results.length > 0 && (
              <>
                {/* Summary Stats */}
                {apiResponse && (
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                      <BarChart3 className="w-5 h-5 mr-2 text-blue-600" />
                      Analysis Summary
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">{apiResponse.summary.totalCandidates}</div>
                        <div className="text-sm text-gray-600">Total Candidates</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">{apiResponse.summary.highFitCount}</div>
                        <div className="text-sm text-gray-600">High Fit</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-yellow-600">{apiResponse.summary.mediumFitCount}</div>
                        <div className="text-sm text-gray-600">Medium Fit</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-red-600">{apiResponse.summary.lowFitCount}</div>
                        <div className="text-sm text-gray-600">Low Fit</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-purple-600">{apiResponse.summary.averageScore}%</div>
                        <div className="text-sm text-gray-600">Average Score</div>
                      </div>
                    </div>
                  </div>
                )}

                <ResultsTable
                  results={results}
                  onCandidateSelect={setSelectedCandidate}
                  onExplainResult={setExplainCandidate}
                  selectedCandidate={selectedCandidate || undefined}
                />

                <ExportButtons results={results} />
              </>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <LLMAssistance jobDescription={jobDescription} />
            
            {/* Quick Stats */}
            {jobDescription && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Job Requirements Overview</h3>
                <div className="space-y-3">
                  <div>
                    <span className="text-sm font-medium text-gray-600">Company:</span>
                    <p className="text-gray-800">{jobDescription.company}</p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-600">Experience Level:</span>
                    <p className="text-gray-800">{jobDescription.experience_level}</p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-600">Skills Required:</span>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {jobDescription.skills.slice(0, 5).map((skill, index) => (
                        <span key={index} className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                          {skill}
                        </span>
                      ))}
                      {jobDescription.skills.length > 5 && (
                        <span className="px-2 py-1 text-xs text-gray-500">+{jobDescription.skills.length - 5} more</span>
                      )}
                    </div>
                  </div>
                  {jobDescription.certifications && jobDescription.certifications.length > 0 && (
                    <div>
                      <span className="text-sm font-medium text-gray-600">Preferred Certifications:</span>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {jobDescription.certifications.slice(0, 3).map((cert, index) => (
                          <span key={index} className="px-2 py-1 text-xs bg-purple-100 text-purple-800 rounded-full">
                            {cert}
                          </span>
                        ))}
                        {jobDescription.certifications.length > 3 && (
                          <span className="px-2 py-1 text-xs text-gray-500">+{jobDescription.certifications.length - 3} more</span>
                        )}
                      </div>
                    </div>
                  )}
                  <div>
                    <span className="text-sm font-medium text-gray-600">Resumes Uploaded:</span>
                    <span className="ml-2 text-sm text-gray-800">
                      {resumes.length} total ({successfulResumes.length} parsed successfully)
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* System Info */}
            <div className="bg-gradient-to-br from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">🎯 System Objectives</h3>
              <ul className="text-sm text-gray-700 space-y-2">
                <li>• Automate resume evaluation at scale</li>
                <li>• Generate 0-100 relevance scores</li>
                <li>• Provide High/Medium/Low fit verdicts</li>
                <li>• Highlight skill and certification gaps</li>
                <li>• Offer personalized improvement feedback</li>
                <li>• Store results in web-based dashboard</li>
              </ul>
            </div>
          </div>
        </div>
      </main>

      {/* Modals */}
      {selectedCandidate && (
        <CandidateDetail
          candidate={selectedCandidate}
          onClose={() => setSelectedCandidate(null)}
        />
      )}

      {explainCandidate && (
        <ExplanationModal
          result={explainCandidate}
          onClose={() => setExplainCandidate(null)}
        />
      )}
    </div>
  );
}

export default App;