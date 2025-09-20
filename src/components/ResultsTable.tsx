import React, { useState } from 'react';
import { ChevronDown, ChevronRight, User, Award, CheckCircle, XCircle, HelpCircle, Filter, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { RelevanceResult } from '../types';

interface ResultsTableProps {
  results: RelevanceResult[];
  onCandidateSelect: (result: RelevanceResult) => void;
  onExplainResult: (result: RelevanceResult) => void;
  selectedCandidate?: RelevanceResult;
}

export default function ResultsTable({ 
  results, 
  onCandidateSelect, 
  onExplainResult, 
  selectedCandidate 
}: ResultsTableProps) {
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [filterVerdict, setFilterVerdict] = useState<'All' | 'High' | 'Medium' | 'Low'>('All');
  const [sortBy, setSortBy] = useState<'score' | 'name' | 'verdict'>('score');

  const toggleRow = (candidateId: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(candidateId)) {
      newExpanded.delete(candidateId);
    } else {
      newExpanded.add(candidateId);
    }
    setExpandedRows(newExpanded);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'bg-green-100 text-green-800 border-green-200';
    if (score >= 50) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    return 'bg-red-100 text-red-800 border-red-200';
  };

  const getVerdictColor = (verdict: string) => {
    switch (verdict) {
      case 'High': return 'bg-green-100 text-green-800 border-green-200';
      case 'Medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Low': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getVerdictIcon = (verdict: string) => {
    switch (verdict) {
      case 'High': return <TrendingUp className="w-4 h-4 text-green-600" />;
      case 'Medium': return <Minus className="w-4 h-4 text-yellow-600" />;
      case 'Low': return <TrendingDown className="w-4 h-4 text-red-600" />;
      default: return <User className="w-4 h-4 text-gray-600" />;
    }
  };

  // Filter and sort results
  const filteredResults = results
    .filter(result => filterVerdict === 'All' || result.fitVerdict === filterVerdict)
    .sort((a, b) => {
      switch (sortBy) {
        case 'score':
          return b.relevanceScore - a.relevanceScore;
        case 'name':
          return a.candidateName.localeCompare(b.candidateName);
        case 'verdict':
          const verdictOrder = { 'High': 3, 'Medium': 2, 'Low': 1 };
          return verdictOrder[b.fitVerdict] - verdictOrder[a.fitVerdict];
        default:
          return 0;
      }
    });

  if (results.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <User className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600">No results to display. Run the relevance check first.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Relevance Check Results</h2>
            <p className="text-gray-600 mt-1">{results.length} candidates analyzed</p>
          </div>
          
          {/* Filters and Sort */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <select
                value={filterVerdict}
                onChange={(e) => setFilterVerdict(e.target.value as any)}
                className="text-sm border border-gray-300 rounded-lg px-3 py-1 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="All">All Candidates</option>
                <option value="High">High Fit Only</option>
                <option value="Medium">Medium Fit Only</option>
                <option value="Low">Low Fit Only</option>
              </select>
            </div>
            
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="text-sm border border-gray-300 rounded-lg px-3 py-1 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="score">Sort by Score</option>
              <option value="name">Sort by Name</option>
              <option value="verdict">Sort by Verdict</option>
            </select>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-lg font-bold text-green-600">
              {results.filter(r => r.fitVerdict === 'High').length}
            </div>
            <div className="text-xs text-gray-600">High Fit</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-yellow-600">
              {results.filter(r => r.fitVerdict === 'Medium').length}
            </div>
            <div className="text-xs text-gray-600">Medium Fit</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-red-600">
              {results.filter(r => r.fitVerdict === 'Low').length}
            </div>
            <div className="text-xs text-gray-600">Low Fit</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-blue-600">
              {Math.round(results.reduce((sum, r) => sum + r.relevanceScore, 0) / results.length)}%
            </div>
            <div className="text-xs text-gray-600">Avg Score</div>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Candidate</th>
              <th className="px-6 py-4 text-center text-sm font-medium text-gray-700">Score</th>
              <th className="px-6 py-4 text-center text-sm font-medium text-gray-700">Fit Verdict</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Matched Skills</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Missing Skills</th>
              <th className="px-6 py-4 text-center text-sm font-medium text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredResults.map((result) => {
              const isExpanded = expandedRows.has(result.candidateId);
              const isSelected = selectedCandidate?.candidateId === result.candidateId;
              
              return (
                <React.Fragment key={result.candidateId}>
                  <tr 
                    className={`hover:bg-gray-50 transition-colors ${
                      isSelected ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                    }`}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <button
                          onClick={() => toggleRow(result.candidateId)}
                          className="text-gray-400 hover:text-gray-600 transition-colors"
                        >
                          {isExpanded ? (
                            <ChevronDown className="w-4 h-4" />
                          ) : (
                            <ChevronRight className="w-4 h-4" />
                          )}
                        </button>
                        <div>
                          <p className="font-medium text-gray-800">{result.candidateName}</p>
                          <p className="text-sm text-gray-600">{result.resume.fileName}</p>
                        </div>
                      </div>
                    </td>
                    
                    <td className="px-6 py-4 text-center">
                      <span 
                        className={`px-3 py-1 text-sm font-semibold rounded-full border ${
                          getScoreColor(result.relevanceScore)
                        }`}
                      >
                        {result.relevanceScore}%
                      </span>
                    </td>
                    
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center space-x-2">
                        {getVerdictIcon(result.fitVerdict)}
                        <span 
                          className={`px-3 py-1 text-sm font-semibold rounded-full border ${
                            getVerdictColor(result.fitVerdict)
                          }`}
                        >
                          {result.fitVerdict}
                        </span>
                      </div>
                    </td>
                    
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {result.matchedSkills.slice(0, 3).map((skill, index) => (
                          <span 
                            key={index}
                            className="inline-flex items-center px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full"
                          >
                            <CheckCircle className="w-3 h-3 mr-1" />
                            {skill}
                          </span>
                        ))}
                        {result.matchedSkills.length > 3 && (
                          <span className="text-xs text-gray-500 px-2 py-1">
                            +{result.matchedSkills.length - 3} more
                          </span>
                        )}
                      </div>
                    </td>
                    
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {result.missingSkills.slice(0, 2).map((skill, index) => (
                          <span 
                            key={index}
                            className="inline-flex items-center px-2 py-1 text-xs bg-red-100 text-red-800 rounded-full"
                          >
                            <XCircle className="w-3 h-3 mr-1" />
                            {skill}
                          </span>
                        ))}
                        {result.missingSkills.length > 2 && (
                          <span className="text-xs text-gray-500 px-2 py-1">
                            +{result.missingSkills.length - 2} more
                          </span>
                        )}
                      </div>
                    </td>
                    
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center space-x-2">
                        <button
                          onClick={() => onCandidateSelect(result)}
                          className={`px-3 py-1 text-sm rounded-lg transition-colors ${
                            isSelected 
                              ? 'bg-blue-600 text-white' 
                              : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                          }`}
                        >
                          View Details
                        </button>
                        <button
                          onClick={() => onExplainResult(result)}
                          className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Explain Result"
                        >
                          <HelpCircle className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                  
                  {isExpanded && (
                    <tr className="bg-gray-50">
                      <td colSpan={6} className="px-6 py-4">
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <h4 className="font-medium text-gray-800 mb-2">✅ Matched Skills ({result.matchedSkills.length})</h4>
                              <div className="flex flex-wrap gap-2">
                                {result.matchedSkills.map((skill, index) => (
                                  <span 
                                    key={index}
                                    className="inline-flex items-center px-2 py-1 text-sm bg-green-100 text-green-800 rounded-full"
                                  >
                                    <CheckCircle className="w-3 h-3 mr-1" />
                                    {skill}
                                  </span>
                                ))}
                              </div>
                            </div>
                            
                            <div>
                              <h4 className="font-medium text-gray-800 mb-2">❌ Missing Skills ({result.missingSkills.length})</h4>
                              <div className="flex flex-wrap gap-2">
                                {result.missingSkills.map((skill, index) => (
                                  <span 
                                    key={index}
                                    className="inline-flex items-center px-2 py-1 text-sm bg-red-100 text-red-800 rounded-full"
                                  >
                                    <XCircle className="w-3 h-3 mr-1" />
                                    {skill}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                          
                          {result.missingCertifications.length > 0 && (
                            <div>
                              <h4 className="font-medium text-gray-800 mb-2">📜 Missing Certifications</h4>
                              <div className="flex flex-wrap gap-2">
                                {result.missingCertifications.map((cert, index) => (
                                  <span 
                                    key={index}
                                    className="px-2 py-1 text-sm bg-purple-100 text-purple-800 rounded-full"
                                  >
                                    {cert}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                          
                          <div>
                            <h4 className="font-medium text-gray-800 mb-2">📞 Contact Information</h4>
                            <div className="text-sm text-gray-600 space-y-1">
                              <p><span className="font-medium">Email:</span> {result.resume.parsedData.email || 'Not found'}</p>
                              <p><span className="font-medium">Phone:</span> {result.resume.parsedData.phone || 'Not found'}</p>
                            </div>
                          </div>
                          
                          <div>
                            <h4 className="font-medium text-gray-800 mb-2">💡 Overall Feedback</h4>
                            <p className="text-sm text-gray-700 bg-white p-3 rounded-lg border">
                              {result.overallFeedback}
                            </p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
      
      {filteredResults.length === 0 && filterVerdict !== 'All' && (
        <div className="p-8 text-center">
          <p className="text-gray-600">No candidates match the selected filter: {filterVerdict} Fit</p>
          <button
            onClick={() => setFilterVerdict('All')}
            className="mt-2 text-blue-600 hover:text-blue-800 text-sm"
          >
            Show all candidates
          </button>
        </div>
      )}
    </div>
  );
}