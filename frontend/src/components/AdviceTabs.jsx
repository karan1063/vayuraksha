import React, { useState } from 'react';
import { RecommendationCard } from './RecommendationCard';

export function AdviceTabs({ advice, language }) {
  const [activeTab, setActiveTab] = useState('routine');
  const isHi = language === 'hi';

  if (!advice) return null;

  const routineItems = advice.daily_routine || [];
  const indoorItems = advice.indoor_air || [];
  const sustainableItems = advice.sustainable_alternatives || [];

  return (
    <div style={{ marginTop: '2rem' }}>
      {/* AI Provenance Tag */}
      {advice.advice_source === 'ai' && (
        <div style={{ marginBottom: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <span style={{
            fontSize: '0.74rem',
            fontWeight: 700,
            background: 'rgba(46, 158, 107, 0.15)',
            border: '1px solid rgba(46, 158, 107, 0.4)',
            color: 'var(--impact-title, #10b981)',
            padding: '2px 10px',
            borderRadius: '12px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px'
          }}>
            ✨ {isHi ? "लाइव AQI डेटा द्वारा AI-जनरेटेड" : "AI-generated using live AQI data"}
          </span>
        </div>
      )}

      {/* Tabs navigation */}
      <div className="tabs-nav">
        <button
          className={`tab-btn ${activeTab === 'routine' ? 'active' : ''}`}
          onClick={() => setActiveTab('routine')}
        >
          <span>{isHi ? "दैनिक दिनचर्या और आवागमन" : "Low-Emission Daily Routine"}</span>
          <span className="tab-count">{routineItems.length}</span>
        </button>

        <button
          className={`tab-btn ${activeTab === 'indoor' ? 'active' : ''}`}
          onClick={() => setActiveTab('indoor')}
        >
          <span>{isHi ? "घरेलू वायु सुरक्षा (इनडोर हैक्स)" : "Indoor Air Hacks"}</span>
          <span className="tab-count">{indoorItems.length}</span>
        </button>

        <button
          className={`tab-btn ${activeTab === 'sustainable' ? 'active' : ''}`}
          onClick={() => setActiveTab('sustainable')}
        >
          <span>{isHi ? "टिकाऊ पर्यावरण विकल्प" : "Sustainable Alternatives"}</span>
          <span className="tab-count">{sustainableItems.length}</span>
        </button>
      </div>

      {/* Tab Panels */}
      <div className="recommendation-list">
        {activeTab === 'routine' && routineItems.map((item, idx) => (
          <RecommendationCard
            key={idx}
            item={item}
            index={idx}
            defaultOpen={idx === 0}
            language={language}
          />
        ))}

        {activeTab === 'indoor' && indoorItems.map((item, idx) => (
          <RecommendationCard
            key={idx}
            item={item}
            index={idx}
            defaultOpen={idx === 0}
            language={language}
          />
        ))}

        {activeTab === 'sustainable' && sustainableItems.map((item, idx) => (
          <RecommendationCard
            key={idx}
            item={item}
            index={idx}
            defaultOpen={idx === 0}
            language={language}
          />
        ))}
      </div>
    </div>
  );
}
