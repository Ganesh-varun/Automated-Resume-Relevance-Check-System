import React, { useState } from 'react';
import { Download, FileJson, FileText, Database, CheckCircle } from 'lucide-react';
import { RelevanceResult } from '../types';
import { api } from '../services/api';

interface ExportButtonsProps {
  results: RelevanceResult[];
  disabled?: boolean;
}

export default function ExportButtons({ results, disabled = false }: ExportButtonsProps) {
  const [exporting, setExporting] = useState<'csv' | 'json' | 'dashboard' | null>(null);
  const [dashboardStored, setDashboardStored] = useState(false);

  const handleExport = async (format: 'csv' | 'json') => {
    if (disabled || results.length === 0) return;
    
    setExporting(format);
    
    try {
      const blob = await api.exportResults(results, format);
      
      // Create download link
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `resume-relevance-results-${new Date().toISOString().split('T')[0]}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Export failed. Please try again.');
    } finally {
      setExporting(null);
    }
  };

  const handleStoreToDashboard = async () => {
    if (disabled || results.length === 0) return;
    
    setExporting('dashboard');
    
    try {
      await api.storeToDashboard(results);
      setDashboardStored(true);
      setTimeout(() => setDashboardStored(false), 3000);
    } catch (error) {
      console.error('Dashboard storage failed:', error);
      alert('Failed to store results to dashboard. Please try again.');
    } finally {
      setExporting(null);
    }
  };

  if (results.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
        <Download className="w-5 h-5 mr-2 text-blue-600" />
        Export & Store Results
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* CSV Export */}
        <button
          onClick={() => handleExport('csv')}
          disabled={disabled || exporting !== null}
          className="flex items-center justify-center space-x-2 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          <FileText className="w-4 h-4" />
          <span>{exporting === 'csv' ? 'Exporting...' : 'Export CSV'}</span>
        </button>
        
        {/* JSON Export */}
        <button
          onClick={() => handleExport('json')}
          disabled={disabled || exporting !== null}
          className="flex items-center justify-center space-x-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          <FileJson className="w-4 h-4" />
          <span>{exporting === 'json' ? 'Exporting...' : 'Export JSON'}</span>
        </button>

        {/* Dashboard Storage */}
        <button
          onClick={handleStoreToDashboard}
          disabled={disabled || exporting !== null}
          className={`flex items-center justify-center space-x-2 px-4 py-3 rounded-lg transition-colors ${
            dashboardStored 
              ? 'bg-green-600 text-white' 
              : 'bg-purple-600 text-white hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed'
          }`}
        >
          {dashboardStored ? (
            <>
              <CheckCircle className="w-4 h-4" />
              <span>Stored!</span>
            </>
          ) : (
            <>
              <Database className="w-4 h-4" />
              <span>{exporting === 'dashboard' ? 'Storing...' : 'Store to Dashboard'}</span>
            </>
          )}
        </button>
      </div>
      
      <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-800">
          📊 <strong>Export Options:</strong>
        </p>
        <ul className="text-sm text-blue-700 mt-2 space-y-1">
          <li>• <strong>CSV:</strong> Spreadsheet format with scores, skills, and feedback</li>
          <li>• <strong>JSON:</strong> Complete structured data for further processing</li>
          <li>• <strong>Dashboard:</strong> Store results for placement team access</li>
        </ul>
      </div>
      
      <p className="text-sm text-gray-600 mt-3">
        Export {results.length} candidate results with relevance scores, fit verdicts, matched/missing skills, and personalized feedback.
      </p>
    </div>
  );
}