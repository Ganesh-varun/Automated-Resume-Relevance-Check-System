import React, { useState } from 'react';
import { Brain, MessageSquare, X, Loader, TrendingUp, FileText, Lightbulb } from 'lucide-react';
import { JobDescription, RelevanceResult } from '../types';
import { api } from '../services/api';

interface LLMAssistanceProps {
  jobDescription: JobDescription | null;
  onSummarize?: () => void;
}

interface ExplanationModalProps {
  result: RelevanceResult;
  onClose: () => void;
}

function ExplanationModal({ result, onClose }: ExplanationModalProps) {
  const [explanation, setExplanation] = useState<string>('');
  const [improvements, setImprovements] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'explain' | 'improve'>('explain');

  React.useEffect(() => {
    const loadContent = async () => {
      try {
        const [exp, imp] = await Promise.all([
          api.explainResult(result),
          api.generateImprovementSuggestions(result)
        ]);
        setExplanation(exp);
        setImprovements(imp);
      } catch (error) {
        setExplanation('Failed to generate explanation. Please try again.');
        setImprovements('Failed to generate suggestions. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    loadContent();
  }, [result]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <Brain className="w-6 h-6 text-purple-600" />
            <h2 className="text-xl font-bold text-gray-800">AI Analysis</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <div className="mb-4">
            <h3 className="font-medium text-gray-800 mb-2">{result.candidateName}</h3>
            <div className="flex items-center space-x-4">
              <div className={`inline-block px-3 py-1 text-sm font-semibold rounded-full ${
                result.relevanceScore >= 80 
                  ? 'bg-green-100 text-green-800'
                  : result.relevanceScore >= 50
                  ? 'bg-yellow-100 text-yellow-800'
                  : 'bg-red-100 text-red-800'
              }`}>
                {result.relevanceScore}% Match
              </div>
              <div className={`inline-block px-3 py-1 text-sm font-semibold rounded-full ${
                result.fitVerdict === 'High' 
                  ? 'bg-green-100 text-green-800'
                  : result.fitVerdict === 'Medium'
                  ? 'bg-yellow-100 text-yellow-800'
                  : 'bg-red-100 text-red-800'
              }`}>
                {result.fitVerdict} Fit
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="border-b border-gray-200 mb-4">
            <nav className="flex space-x-8">
              <button
                onClick={() => setActiveTab('explain')}
                className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'explain'
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                <span>Explain Score</span>
              </button>
              <button
                onClick={() => setActiveTab('improve')}
                className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'improve'
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <Lightbulb className="w-4 h-4" />
                <span>Improvement Plan</span>
              </button>
            </nav>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader className="w-6 h-6 animate-spin text-purple-600" />
              <span className="ml-2 text-gray-600">Generating AI analysis...</span>
            </div>
          ) : (
            <div className="bg-gray-50 rounded-lg p-4 max-h-96 overflow-y-auto">
              <pre className="text-gray-700 leading-relaxed whitespace-pre-wrap font-sans text-sm">
                {activeTab === 'explain' ? explanation : improvements}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LLMAssistance({ jobDescription }: LLMAssistanceProps) {
  const [showSummary, setShowSummary] = useState(false);
  const [summary, setSummary] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const handleSummarize = async () => {
    if (!jobDescription) return;
    
    setLoading(true);
    setShowSummary(true);
    
    try {
      const summaryText = await api.summarizeJobDescription(jobDescription);
      setSummary(summaryText);
    } catch (error) {
      setSummary('Failed to generate summary. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
          <Brain className="w-5 h-5 mr-2 text-purple-600" />
          AI Assistance
        </h3>
        
        <div className="space-y-3">
          <button
            onClick={handleSummarize}
            disabled={!jobDescription || loading}
            className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors w-full"
          >
            <FileText className="w-4 h-4" />
            <span>{loading ? 'Analyzing...' : 'Summarize Job Requirements'}</span>
          </button>
          
          <div className="text-sm text-gray-600 space-y-2">
            <p>🎯 <strong>Available AI Features:</strong></p>
            <ul className="space-y-1 ml-4">
              <li>• Summarize key job requirements</li>
              <li>• Explain candidate scoring rationale</li>
              <li>• Generate personalized improvement plans</li>
              <li>• Provide skill development recommendations</li>
            </ul>
          </div>
        </div>
      </div>

      {showSummary && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <Brain className="w-6 h-6 text-purple-600" />
                <h2 className="text-xl font-bold text-gray-800">Job Requirements Summary</h2>
              </div>
              <button
                onClick={() => setShowSummary(false)}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader className="w-6 h-6 animate-spin text-purple-600" />
                  <span className="ml-2 text-gray-600">Analyzing job description...</span>
                </div>
              ) : (
                <div className="bg-gray-50 rounded-lg p-4">
                  <pre className="text-gray-700 leading-relaxed whitespace-pre-wrap font-sans text-sm">
                    {summary}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export { ExplanationModal };