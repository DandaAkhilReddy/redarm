import React, { useState } from 'react';

const systemData = {
  agents: [
    { id: 'sumana', name: 'Sumana', role: 'Primary Receptionist', color: '#00D4AA', description: 'Answers inbound calls, verifies identity, books appointments, handles FAQs', capabilities: ['24/7 Call Answering', 'Patient Verification', 'Appointment Booking', 'FAQ Handling'] },
    { id: 'veena', name: 'Veena', role: 'Callback Agent', color: '#635BFF', description: 'Handles missed calls and voicemails within 15 minutes', capabilities: ['Missed Call Processing', 'Voicemail Transcription', 'Proactive Callbacks', 'Patient Re-engagement'] },
    { id: 'satyam', name: 'Satyam', role: 'Notification Manager', color: '#FF7A5C', description: 'Sends SMS and email notifications for all appointment actions', capabilities: ['SMS Confirmations', 'Email Receipts', 'Reminders (24h, 2h)', 'Custom Templates'] },
    { id: 'vishnu', name: 'Vishnu', role: 'Escalation Handler', color: '#0A2540', description: 'Routes complex cases to human staff with full context', capabilities: ['Smart Routing', 'Context Preservation', 'Emergency Handling', 'Staff Coordination'] }
  ],
  infrastructure: [
    { id: 'vapi', name: 'Vapi', type: 'Voice AI', icon: '🎙️', description: 'Voice orchestration, STT/TTS handling' },
    { id: 'twilio', name: 'Twilio', type: 'Telephony', icon: '📞', description: 'Phone numbers, call routing, SMS' },
    { id: 'azure-sql', name: 'Azure SQL', type: 'Database', icon: '🗄️', description: 'Patient data, appointments, logs' },
    { id: 'make', name: 'Make.com', type: 'Orchestration', icon: '⚡', description: 'Workflow automation, intent routing' },
    { id: 'gpt4', name: 'GPT-4', type: 'LLM', icon: '🧠', description: 'Natural language understanding' },
    { id: 'elevenlabs', name: 'ElevenLabs', type: 'TTS', icon: '🔊', description: 'Natural voice synthesis' }
  ],
  intents: [
    { id: 'booking', name: 'Book Appointment', flow: ['Parse JSON', 'Validate Doctor', 'Check Schedule', 'Find Slot', 'Create Booking', 'Send Confirmation'] },
    { id: 'cancel', name: 'Cancel Appointment', flow: ['Verify Contact', 'Find Appointment', 'Confirm Cancel', 'Update Status', 'Send Notification'] },
    { id: 'reschedule', name: 'Reschedule', flow: ['Verify Identity', 'Find Appointment', 'Check New Slot', 'Update Booking', 'Send Update'] },
    { id: 'emergency', name: 'Emergency/Escalate', flow: ['Detect Urgency', 'Preserve Context', 'Route to Staff', 'Log Escalation'] }
  ],
  metrics: [
    { label: 'Call Answer Rate', value: '95%', target: '≥95%' },
    { label: 'Response Latency', value: '<500ms', target: '<500ms' },
    { label: 'Verification Success', value: '90%', target: '≥90%' },
    { label: 'Escalation Rate', value: '<5%', target: '<5%' },
    { label: 'System Uptime', value: '99.9%', target: '99.9%' },
    { label: 'Notification Delivery', value: '100%', target: '100%' }
  ]
};

export default function SystemArchitecture() {
  const [activeAgent, setActiveAgent] = useState(null);
  const [activeIntent, setActiveIntent] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 font-sans">
      {/* Header */}
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-400 px-4 py-2 rounded-full text-sm font-semibold mb-4">
            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
            System Architecture
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-white via-emerald-200 to-emerald-400 bg-clip-text text-transparent mb-3">
            ReddyTalk.ai Platform
          </h1>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Multi-agent voice AI system for healthcare clinic communications
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex justify-center gap-2 mb-8">
          {['overview', 'agents', 'workflow', 'metrics'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 rounded-xl font-medium transition-all ${
                activeTab === tab
                  ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
                  : 'bg-slate-800/50 text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Main Architecture Diagram */}
            <div className="bg-slate-900/50 rounded-3xl p-8 border border-slate-800">
              <h2 className="text-xl font-semibold text-center mb-8 text-slate-300">High-Level Architecture</h2>
              
              {/* Agents Row */}
              <div className="flex justify-center gap-4 mb-8">
                {systemData.agents.map(agent => (
                  <div
                    key={agent.id}
                    onClick={() => setActiveAgent(activeAgent === agent.id ? null : agent.id)}
                    className={`relative p-4 rounded-2xl cursor-pointer transition-all duration-300 ${
                      activeAgent === agent.id ? 'scale-105 shadow-2xl' : 'hover:scale-102'
                    }`}
                    style={{ 
                      backgroundColor: `${agent.color}15`,
                      borderWidth: 2,
                      borderColor: activeAgent === agent.id ? agent.color : 'transparent'
                    }}
                  >
                    <div 
                      className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl font-bold text-white mb-2 mx-auto"
                      style={{ backgroundColor: agent.color }}
                    >
                      {agent.name[0]}
                    </div>
                    <p className="font-semibold text-center text-white text-sm">{agent.name}</p>
                    <p className="text-xs text-slate-400 text-center">{agent.role}</p>
                    
                    {activeAgent === agent.id && (
                      <div className="absolute top-full left-1/2 -translate-x-1/2 mt-4 w-64 bg-slate-800 rounded-xl p-4 z-10 shadow-2xl border border-slate-700">
                        <p className="text-sm text-slate-300 mb-3">{agent.description}</p>
                        <ul className="space-y-1">
                          {agent.capabilities.map((cap, i) => (
                            <li key={i} className="text-xs text-slate-400 flex items-center gap-2">
                              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: agent.color }}></span>
                              {cap}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Connection Lines */}
              <div className="flex justify-center mb-8">
                <div className="w-px h-12 bg-gradient-to-b from-emerald-500 to-transparent"></div>
              </div>

              {/* Orchestration Layer */}
              <div className="flex justify-center mb-8">
                <div className="bg-gradient-to-r from-emerald-500/20 via-emerald-500/30 to-emerald-500/20 rounded-2xl px-12 py-4 border border-emerald-500/30">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">⚡</span>
                    <div>
                      <p className="font-semibold text-emerald-400">Make.com Orchestration</p>
                      <p className="text-xs text-slate-400">Intent Routing • Workflow Automation</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Connection Lines */}
              <div className="flex justify-center mb-8">
                <div className="w-px h-12 bg-gradient-to-b from-emerald-500/50 to-transparent"></div>
              </div>

              {/* Infrastructure Row */}
              <div className="grid grid-cols-6 gap-4">
                {systemData.infrastructure.map(infra => (
                  <div key={infra.id} className="bg-slate-800/50 rounded-xl p-4 text-center hover:bg-slate-800 transition-all border border-slate-700/50 hover:border-slate-600">
                    <div className="text-3xl mb-2">{infra.icon}</div>
                    <p className="font-medium text-sm text-white">{infra.name}</p>
                    <p className="text-xs text-slate-500">{infra.type}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-6 gap-4">
              {systemData.metrics.map((metric, i) => (
                <div key={i} className="bg-slate-900/50 rounded-2xl p-4 text-center border border-slate-800">
                  <p className="text-2xl font-bold text-emerald-400">{metric.value}</p>
                  <p className="text-xs text-slate-500 mt-1">{metric.label}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Agents Tab */}
        {activeTab === 'agents' && (
          <div className="grid grid-cols-2 gap-6">
            {systemData.agents.map(agent => (
              <div 
                key={agent.id}
                className="bg-slate-900/50 rounded-3xl p-6 border border-slate-800 hover:border-slate-700 transition-all"
              >
                <div className="flex items-start gap-4">
                  <div 
                    className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl font-bold text-white shadow-lg"
                    style={{ backgroundColor: agent.color, boxShadow: `0 10px 40px ${agent.color}40` }}
                  >
                    {agent.name[0]}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-white">{agent.name}</h3>
                    <p className="text-sm font-medium" style={{ color: agent.color }}>{agent.role}</p>
                    <p className="text-slate-400 text-sm mt-2">{agent.description}</p>
                  </div>
                </div>
                <div className="mt-6 grid grid-cols-2 gap-3">
                  {agent.capabilities.map((cap, i) => (
                    <div key={i} className="bg-slate-800/50 rounded-lg px-3 py-2 text-sm text-slate-300 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: agent.color }}></span>
                      {cap}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Workflow Tab */}
        {activeTab === 'workflow' && (
          <div className="space-y-6">
            {systemData.intents.map(intent => (
              <div 
                key={intent.id}
                onClick={() => setActiveIntent(activeIntent === intent.id ? null : intent.id)}
                className={`bg-slate-900/50 rounded-2xl p-6 border cursor-pointer transition-all ${
                  activeIntent === intent.id ? 'border-emerald-500' : 'border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-white">{intent.name}</h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    activeIntent === intent.id ? 'bg-emerald-500 text-white' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {intent.flow.length} steps
                  </span>
                </div>
                <div className="flex items-center gap-2 overflow-x-auto pb-2">
                  {intent.flow.map((step, i) => (
                    <React.Fragment key={i}>
                      <div className={`shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                        activeIntent === intent.id 
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                          : 'bg-slate-800 text-slate-400'
                      }`}>
                        {step}
                      </div>
                      {i < intent.flow.length - 1 && (
                        <svg className="shrink-0 w-5 h-5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Metrics Tab */}
        {activeTab === 'metrics' && (
          <div className="grid grid-cols-3 gap-6">
            {systemData.metrics.map((metric, i) => (
              <div key={i} className="bg-slate-900/50 rounded-3xl p-6 border border-slate-800">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-slate-400 font-medium">{metric.label}</p>
                  <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-full text-xs font-medium">
                    Target: {metric.target}
                  </span>
                </div>
                <p className="text-4xl font-bold text-white">{metric.value}</p>
                <div className="mt-4 h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full"
                    style={{ width: metric.value.includes('%') ? metric.value : '100%' }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tech Stack */}
        <div className="mt-12 bg-slate-900/30 rounded-2xl p-6 border border-slate-800/50">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Technology Stack</h3>
          <div className="flex flex-wrap gap-3">
            {['Vapi', 'Twilio', 'Azure SQL', 'Make.com', 'GPT-4', 'ElevenLabs', 'Deepgram', 'Azure Container Apps', 'Next.js', 'FastAPI'].map(tech => (
              <span key={tech} className="px-4 py-2 bg-slate-800/50 rounded-lg text-sm text-slate-400 border border-slate-700/50">
                {tech}
              </span>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-12 text-slate-600 text-sm">
          <p>ReddyTalk.ai System Architecture • HIPAA Compliant • Built for Healthcare</p>
        </div>
      </div>
    </div>
  );
}
