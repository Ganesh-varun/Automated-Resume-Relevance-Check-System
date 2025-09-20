import React, { useState } from 'react';
import { X, User, Mail, Phone, Award, BookOpen, Briefcase, Code, FileText, MessageSquare } from 'lucide-react';
import { RelevanceResult } from '../types';

interface CandidateDetailProps {
  candidate: RelevanceResult;
  onClose: () => void;
}

export default function CandidateDetail({ candidate, onClose }: CandidateDetailProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'json'>('overview');

  const tabs = [
    { id: 'overview', label: 'Overview', icon: User },
    { id: 'json', label: 'JSON View', icon: FileText }
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <User className="w-6 h-6 text-blue-600" />
            <div>
              <h2 className="text-xl font-bold text-gray-800">{candidate.candidateName}</h2>
              <p className="text-sm text-gray-600">{candidate.resume.fileName}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="overflow-y-auto max-h-[70vh]">
          {activeTab === 'overview' && (
            <div className="p-6 space-y-6">
              {/* Score and Verdict */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
                    <Award className="w-5 h-5 mr-2 text-blue-600" />
                    Relevance Score
                  </h3>
                  <div className="flex items-center space-x-4">
                    <div className={`text-2xl font-bold px-4 py-2 rounded-full ${
                      candidate.relevanceScore >= 80 
                        ? 'bg-green-100 text-green-800'
                        : candidate.relevanceScore >= 50
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {candidate.relevanceScore}%
                    </div>
                    <div>
                      <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                        candidate.fitVerdict === 'High' 
                          ? 'bg-green-100 text-green-800'
                          : candidate.fitVerdict === 'Medium'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {candidate.fitVerdict} Fit
                      </div>
                      <p className="text-sm text-gray-600 mt-1">
                        {candidate.fitVerdict === 'High' 
                          ? 'Excellent match' 
                          : candidate.fitVerdict === 'Medium'
                          ? 'Good potential'
                          : 'Needs development'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Contact Information */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-800 mb-3">Contact Information</h3>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-3">
                      <Mail className="w-4 h-4 text-gray-500" />
                      <span className="text-gray-700">{candidate.resume.parsedData.email || 'Not provided'}</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Phone className="w-4 h-4 text-gray-500" />
                      <span className="text-gray-700">{candidate.resume.parsedData.phone || 'Not provided'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Skills Analysis */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold text-gray-800 mb-3 text-green-700 flex items-center">
                    <Award className="w-5 h-5 mr-2" />
                    ✅ Matched Skills ({candidate.matchedSkills.length})
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {candidate.matchedSkills.map((skill, index) => (
                      <span 
                        key={index}
                        className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-800 mb-3 text-red-700 flex items-center">
                    <X className="w-5 h-5 mr-2" />
                    ❌ Missing Skills ({candidate.missingSkills.length})
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {candidate.missingSkills.map((skill, index) => (
                      <span 
                        key={index}
                        className="px-3 py-1 bg-red-100 text-red-800 text-sm rounded-full"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Missing Certifications */}
              {candidate.missingCertifications.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-800 mb-3 text-purple-700 flex items-center">
                    <BookOpen className="w-5 h-5 mr-2" />
                    📜 Missing Certifications ({candidate.missingCertifications.length})
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {candidate.missingCertifications.map((cert, index) => (
                      <span 
                        key={index}
                        className="px-3 py-1 bg-purple-100 text-purple-800 text-sm rounded-full"
                      >
                        {cert}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Projects */}
              <div>
                <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
                  <Code className="w-5 h-5 mr-2 text-blue-600" />
                  Projects ({candidate.resume.parsedData.projects.length})
                </h3>
                <div className="space-y-3">
                  {candidate.resume.parsedData.projects.map((project, index) => (
                    <div key={index} className="bg-gray-50 rounded-lg p-4">
                      <h4 className="font-medium text-gray-800 mb-2">{project.name}</h4>
                      <p className="text-sm text-gray-600 mb-2">{project.description}</p>
                      <div className="flex flex-wrap gap-1">
                        {project.technologies.map((tech, techIndex) => (
                          <span 
                            key={techIndex}
                            className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Work Experience */}
              <div>
                <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
                  <Briefcase className="w-5 h-5 mr-2 text-blue-600" />
                  Work Experience
                </h3>
                <div className="space-y-3">
                  {candidate.resume.parsedData.workExperience.map((exp, index) => (
                    <div key={index} className="bg-gray-50 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="font-medium text-gray-800">{exp.position}</h4>
                          <p className="text-sm text-gray-600">{exp.company}</p>
                        </div>
                        <span className="text-xs text-gray-500 bg-white px-2 py-1 rounded">
                          {exp.duration}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700">{exp.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Education */}
              <div>
                <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
                  <BookOpen className="w-5 h-5 mr-2 text-blue-600" />
                  Education
                </h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  <ul className="space-y-1">
                    {candidate.resume.parsedData.education.map((edu, index) => (
                      <li key={index} className="text-gray-700">• {edu}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Personalized Feedback */}
              <div>
                <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
                  <MessageSquare className="w-5 h-5 mr-2 text-purple-600" />
                  Personalized Improvement Feedback
                </h3>
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <pre className="text-sm text-purple-800 whitespace-pre-wrap font-sans leading-relaxed">
                    {candidate.personalizedFeedback}
                  </pre>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'json' && (
            <div className="p-6">
              <h3 className="font-semibold text-gray-800 mb-3">Structured Resume Data (JSON)</h3>
              <pre className="bg-gray-900 text-green-400 p-4 rounded-lg text-sm overflow-x-auto">
                {JSON.stringify(candidate.resume.parsedData, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}