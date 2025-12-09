import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import ResumeUpload from './components/ResumeUpload';
import CandidateDetail from './components/CandidateDetail';
import AgentStatusDisplay from './components/AgentStatusDisplay';
import ComparisonView from './components/ComparisonView';
import PipelineView from './components/PipelineView';
import SettingsView from './components/SettingsView';
import { parseResumeAgent, marketResearchAgent, interviewQuestionsAgent } from './services/geminiService';
import { dbService } from './services/dbService';
import { CandidateProfile, AgentStatus, ViewState, CandidateStatus } from './types';

const App: React.FC = () => {
  // App State
  const [view, setView] = useState<ViewState>('dashboard');
  const [activeCandidateId, setActiveCandidateId] = useState<string | null>(null);
  const [candidates, setCandidates] = useState<CandidateProfile[]>([]);
  
  // Processing State
  const [agentStatus, setAgentStatus] = useState<AgentStatus>(AgentStatus.IDLE);

  // Initialize DB
  useEffect(() => {
    const init = async () => {
      try {
        await dbService.init(); // Initialize simple DB wrapper if needed
        const storedCandidates = await dbService.getAllCandidates();
        setCandidates(storedCandidates);
      } catch (error) {
        console.error("Failed to load candidates from DB", error);
      }
    };

    init();
  }, []);

  const handleStatusUpdate = async (id: string, status: CandidateStatus) => {
    const candidateToUpdate = candidates.find(c => c.id === id);
    if (!candidateToUpdate) return;

    const updatedCandidate = { ...candidateToUpdate, status };

    // Optimistic Update
    setCandidates(prev => prev.map(c => c.id === id ? updatedCandidate : c));

    // Save to DB
    try {
        await dbService.saveCandidate(updatedCandidate);
    } catch (e) {
        console.error("Failed to update status in DB", e);
    }
  };

  const handleClearData = async () => {
    await dbService.clearAllCandidates();
    setCandidates([]);
    setView('dashboard');
  };

  const handleStartProcessing = async (file: File, jobDesc: string) => {
    setAgentStatus(AgentStatus.PARSING);
    
    try {
      // 1. Convert File to Base64
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = error => reject(error);
      });
      
      // Remove data url prefix for API
      const base64Data = base64.split(',')[1];

      // 2. Call Parse Agent
      const parsedData = await parseResumeAgent(base64Data, file.type, jobDesc);
      
      setAgentStatus(AgentStatus.RESEARCHING);
      
      // 3. Call Research Agent
      const { insights, sources } = await marketResearchAgent(parsedData.skills || []);

      setAgentStatus(AgentStatus.GENERATING_QUESTIONS);

      // 4. Call Interview Agent
      const questions = await interviewQuestionsAgent(parsedData, jobDesc);

      // 5. Construct Final Profile
      const newCandidate: CandidateProfile = {
        id: crypto.randomUUID(),
        name: parsedData.name || 'Unknown Candidate',
        email: parsedData.email || 'N/A',
        phone: parsedData.phone || 'N/A',
        summary: parsedData.summary || '',
        skills: parsedData.skills || [],
        experience: parsedData.experience || [],
        education: parsedData.education || [],
        marketAnalysis: insights,
        interviewQuestions: questions,
        overallMatchScore: parsedData.overallMatchScore || 0,
        strengths: parsedData.strengths || [],
        weaknesses: parsedData.weaknesses || [],
        groundingMetadata: sources,
        createdAt: Date.now(),
        status: 'new' // Default status
      };

      // 6. Save to State and DB
      await dbService.saveCandidate(newCandidate);
      
      setCandidates(prev => [newCandidate, ...prev]);
      setActiveCandidateId(newCandidate.id);
      setAgentStatus(AgentStatus.COMPLETED);

      // Delay slightly to show completion state before navigating
      setTimeout(() => {
        setAgentStatus(AgentStatus.IDLE);
        setView('candidate-detail');
      }, 1500);

    } catch (error) {
      console.error("Processing workflow failed", error);
      setAgentStatus(AgentStatus.ERROR);
      alert("An error occurred while processing the resume. Please check the console or try again.");
      setAgentStatus(AgentStatus.IDLE);
    }
  };

  const activeCandidate = candidates.find(c => c.id === activeCandidateId);

  const renderContent = () => {
    switch (view) {
      case 'dashboard':
        return (
          <Dashboard 
            candidates={candidates} 
            onSelectCandidate={(id) => { setActiveCandidateId(id); setView('candidate-detail'); }}
            onNewScreening={() => setView('upload')}
          />
        );
      case 'pipeline':
        return (
            <PipelineView 
                candidates={candidates}
                onSelectCandidate={(id) => { setActiveCandidateId(id); setView('candidate-detail'); }}
            />
        );
      case 'upload':
        return (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold text-slate-900">New Candidate Screening</h1>
            <AgentStatusDisplay status={agentStatus} />
            <ResumeUpload 
                onStartProcessing={handleStartProcessing} 
                isProcessing={agentStatus !== AgentStatus.IDLE} 
            />
          </div>
        );
      case 'candidate-detail':
        return activeCandidate ? (
            <CandidateDetail 
                candidate={activeCandidate} 
                onStatusUpdate={handleStatusUpdate}
                onUploadNext={() => setView('upload')}
            />
        ) : <div>Candidate not found</div>;
      case 'comparison':
        return <ComparisonView candidates={candidates} />;
      case 'settings':
        return <SettingsView onClearData={handleClearData} />;
      default:
        return <div>View not found</div>;
    }
  };

  return (
    <Layout activeView={view} onChangeView={setView}>
      {renderContent()}
    </Layout>
  );
};

export default App;