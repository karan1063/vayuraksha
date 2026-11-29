import React from 'react';
import {
  CommuterIcon,
  FamilyIcon,
  ElderlyIcon,
  StudentIcon,
  WorkerIcon,
  CheckIcon
} from './Icons';

export const PERSONAS = [
  {
    id: "daily_commuter",
    icon: CommuterIcon,
    titleEn: "Daily Commuter",
    titleHi: "दैनिक यात्री",
    descEn: "Metro/road travel, peak smog hours",
    descHi: "सड़क/मेट्रो यात्रा, पीक स्मॉग समय"
  },
  {
    id: "family_with_toddlers",
    icon: FamilyIcon,
    titleEn: "Family with Toddlers",
    titleHi: "बच्चों वाला परिवार",
    descEn: "Nursery air seal, play timing",
    descHi: "कमरे की सुरक्षा, खेलने का समय"
  },
  {
    id: "elderly_at_home",
    icon: ElderlyIcon,
    titleEn: "Elderly at Home",
    titleHi: "घर पर वरिष्ठ नागरिक",
    descEn: "Respiratory defense, humidifier care",
    descHi: "श्वसन सुरक्षा, घरेलू उपाय"
  },
  {
    id: "student",
    icon: StudentIcon,
    titleEn: "Student",
    titleHi: "विद्यार्थी / छात्र",
    descEn: "Campus transit, study hours",
    descHi: "कैंपस यात्रा, खेल व अध्ययन समय"
  },
  {
    id: "outdoor_worker",
    icon: WorkerIcon,
    titleEn: "Outdoor Worker",
    titleHi: "बाहरी श्रमिक",
    descEn: "Particulate shield, N95 seal",
    descHi: "भारी धूल से बचाव, N95 सील"
  }
];

export function PersonaSelector({ selectedPersona, onSelectPersona, language }) {
  const isHi = language === 'hi';

  return (
    <div className="persona-section">
      <div className="control-title">
        <span className="step-badge">2</span>
        <span>{isHi ? "अपनी प्रोफ़ाइल चुनें" : "Select Your Persona"}</span>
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
              aria-pressed={isSelected}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onSelectPersona(p.id); }}
            >
              {isSelected && (
                <span className="persona-check-badge" aria-label="Selected">
                  <CheckIcon size={12} />
                </span>
              )}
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
