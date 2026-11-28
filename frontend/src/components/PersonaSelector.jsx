import React from 'react';
import {
  CommuterIcon,
  FamilyIcon,
  ElderlyIcon,
  StudentIcon,
  WorkerIcon,
  SparklesIcon
} from './Icons';

export const PERSONAS = [
  {
    id: "daily_commuter",
    icon: CommuterIcon,
    titleEn: "Daily Commuter",
    titleHi: "दैनिक यात्री (कम्यूटर)",
    descEn: "Metro/road travel, peak smog hours, cabin filtration",
    descHi: "सड़क/मेट्रो यात्रा, पीक स्मॉग समय, कैबिन एयर"
  },
  {
    id: "family_with_toddlers",
    icon: FamilyIcon,
    titleEn: "Family with Toddlers",
    titleHi: "बच्चों वाला परिवार",
    descEn: "Nursery air seal, play timing, zero early strolls",
    descHi: "कमरे की सुरक्षा, खेलने का सुरक्षित समय, वेंटिलेशन"
  },
  {
    id: "elderly_at_home",
    icon: ElderlyIcon,
    titleEn: "Elderly at Home",
    titleHi: "घर पर वरिष्ठ नागरिक",
    descEn: "Respiratory defense, morning walk delay, humidifier care",
    descHi: "श्वसन सुरक्षा, सुबह की सैर का सही समय, घरेलू उपाय"
  },
  {
    id: "student",
    icon: StudentIcon,
    titleEn: "Student",
    titleHi: "विद्यार्थी / छात्र",
    descEn: "Campus transit, library air, sports & study hours",
    descHi: "कैंपस यात्रा, खेलकूद का सही समय, लाइब्रेरी एयर"
  },
  {
    id: "outdoor_worker",
    icon: WorkerIcon,
    titleEn: "Outdoor Worker",
    titleHi: "बाहरी श्रमिक / डिलीवरी पार्टनर",
    descEn: "Heavy particulate shield, tight N95 seal, hydration",
    descHi: "भारी धूल से बचाव, N95 मास्क सील, हाइड्रेशन"
  }
];

export function PersonaSelector({ selectedPersona, onSelectPersona, language }) {
  const isHi = language === 'hi';

  return (
    <div className="persona-section">
      <div className="control-title">
        <SparklesIcon size={18} style={{ color: 'var(--accent-color)' }} />
        <span>{isHi ? "आपकी प्रोफ़ाइल (व्यक्तिगत योजना के लिए)" : "Select Your Persona"}</span>
      </div>

      <div className="persona-grid">
        {PERSONAS.map((p) => {
          const isSelected = selectedPersona === p.id;
          const IconComp = p.icon;
          return (
            <div
              key={p.id}
              className={`persona-card ${isSelected ? 'selected' : ''}`}
              onClick={() => onSelectPersona(p.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter') onSelectPersona(p.id); }}
            >
              <div className="persona-card-header">
                <div className="persona-icon-wrap">
                  <IconComp size={20} />
                </div>
                <div className="persona-title">
                  {isHi ? p.titleHi : p.titleEn}
                </div>
              </div>
              <div className="persona-desc">
                {isHi ? p.descHi : p.descEn}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
