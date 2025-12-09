
import React, { useState } from 'react';
import { CandidateProfile, ComparisonAnalysis } from '../types';
import { comparisonAgent } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';
import { Loader2, Search, Trophy, AlertCircle } from 'lucide-react';
import { JOB_DESCRIPTION_DEFAULT } from '../constants';

interface Props {
  candidates: CandidateProfile[];
}

const ComparisonView: React.FC<Props> = ({ candidates }) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [analysis, setAnalysis] = useState<ComparisonAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const toggleCandidate = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(i => i !== id));
    } else {
      if (selectedIds.length < 3) {
        setSelectedIds([...selectedIds, id]);
      }
    }
  };

  const handleCompare = async () => {
    if (selectedIds.length < 2) return;
    setLoading(true);
    setAnalysis(null);
    setError(false);
    
    const selectedCandidates = candidates.filter(c => selectedIds.includes(c.id));
    
    try {
        const result = await comparisonAgent(selectedCandidates, JOB_DESCRIPTION_DEFAULT);
        if (result) {
            setAnalysis(result);
        } else {
            setError(true);
        }
    } catch (e) {
        setError(true);
    } finally {
        setLoading(false);
    }
  };

  const filteredCandidates = candidates.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Derive unique candidate names for table columns
  const tableCandidateNames = analysis && analysis.comparisonTable.length > 0 
    ? analysis.comparisonTable[0].assessments.map(a => a.candidateName)
    : [];

  return (
    <div className="space-y-6">
        <h1 className="text-2xl font-bold text-slate-900">Candidate Comparison</h1>
        
        <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 space-y-4">
                 <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col h-[calc(100vh-200px)] lg:h-auto">
                    <h3 className="font-bold text-slate-900 mb-4">Select Candidates (Max 3)</h3>
                    
                    <div className="relative mb-4">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-4 w-4 text-slate-400" />
                        </div>
                        <input
                            type="text"
                            placeholder="Search candidates..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg leading-5 bg-slate-50 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition duration-150 ease-in-out"
                        />
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                        {filteredCandidates.length === 0 ? (
                            <p className="text-sm text-slate-400 text-center py-4">No candidates found.</p>
                        ) : (
                            filteredCandidates.map(c => (
                                <label key={c.id} className={`flex items-center p-3 rounded-lg border cursor-pointer transition-all ${
                                    selectedIds.includes(c.id) ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:border-indigo-200'
                                }`}>
                                    <input 
                                        type="checkbox" 
                                        className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                                        checked={selectedIds.includes(c.id)}
                                        onChange={() => toggleCandidate(c.id)}
                                    />
                                    <div className="ml-3">
                                        <p className="text-sm font-medium text-slate-900">{c.name}</p>
                                        <div className="flex items-center gap-2">
                                            <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${
                                                (c.overallMatchScore || 0) > 75 ? 'bg-green-100 text-green-700' : 
                                                (c.overallMatchScore || 0) > 50 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                                            }`}>
                                                {c.overallMatchScore}%
                                            </span>
                                        </div>
                                    </div>
                                </label>
                            ))
                        )}
                    </div>

                    <button
                        onClick={handleCompare}
                        disabled={selectedIds.length < 2 || loading}
                        className={`w-full mt-4 py-3 rounded-lg font-semibold text-sm text-white transition-all shadow-sm ${
                            selectedIds.length < 2 || loading 
                            ? 'bg-slate-300 cursor-not-allowed' 
                            : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-md'
                        }`}
                    >
                        {loading ? <span className="flex items-center justify-center gap-2"><Loader2 className="animate-spin w-4 h-4"/> Analyzing...</span> : 'Compare Selected'}
                    </button>
                 </div>
            </div>

            <div className="lg:col-span-2">
                {analysis ? (
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-full animate-in fade-in slide-in-from-bottom-2">
                        {/* Analysis Header */}
                        <div className="p-6 border-b border-slate-100 bg-slate-50">
                            <h2 className="text-xl font-bold text-slate-900 mb-2">Comparative Analysis</h2>
                            <p className="text-slate-600 leading-relaxed text-sm">{analysis.executiveSummary}</p>
                        </div>

                        <div className="p-8 overflow-y-auto max-h-[calc(100vh-250px)]">
                             {/* Winner Banner */}
                             <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-8 flex items-start gap-4">
                                <div className="p-2 bg-green-100 rounded-full text-green-600 mt-1">
                                    <Trophy className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-green-900 text-lg">Winner: {analysis.winner}</h3>
                                    <p className="text-green-800 text-sm mt-1">Identified as the strongest fit based on the job requirements.</p>
                                </div>
                             </div>

                            {/* Comparison Table */}
                            <h3 className="font-bold text-slate-900 mb-4 text-lg">Feature Comparison</h3>
                            <div className="overflow-x-auto border rounded-xl border-slate-200 mb-8 shadow-sm">
                                <table className="min-w-full divide-y divide-slate-200">
                                    <thead className="bg-slate-50">
                                        <tr>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Feature</th>
                                            {tableCandidateNames.map((name, i) => (
                                                <th key={i} className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{name}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-slate-200">
                                        {analysis.comparisonTable.map((row, idx) => (
                                            <tr key={idx} className="hover:bg-slate-50 transition-colors">
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-slate-900 bg-slate-50/50">{row.feature}</td>
                                                {tableCandidateNames.map((name, i) => {
                                                     const assess = row.assessments.find(a => a.candidateName === name);
                                                     return (
                                                        <td key={i} className="px-6 py-4 whitespace-normal text-sm text-slate-600 leading-relaxed min-w-[200px]">
                                                            {assess?.assessment || '-'}
                                                        </td>
                                                     );
                                                })}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Detailed Analysis */}
                            <h3 className="font-bold text-slate-900 mb-4 text-lg">Detailed Breakdown</h3>
                            <div className="prose prose-slate max-w-none text-sm text-slate-600">
                                <ReactMarkdown>{analysis.detailedAnalysis}</ReactMarkdown>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="bg-slate-50 rounded-xl border-2 border-dashed border-slate-200 p-12 flex flex-col items-center justify-center text-slate-400 h-full min-h-[400px]">
                        {error ? (
                            <div className="text-center text-red-500">
                                <AlertCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                                <p>Failed to generate analysis. Please try again.</p>
                            </div>
                        ) : (
                            <p className="text-center max-w-sm leading-relaxed">
                                Select at least 2 candidates to generate an AI comparison.
                                <br/>
                                <span className="text-sm opacity-70">
                                    The analysis will highlight key strengths, gaps, and provide a recommendation.
                                </span>
                            </p>
                        )}
                    </div>
                )}
            </div>
        </div>
    </div>
  );
};

export default ComparisonView;
