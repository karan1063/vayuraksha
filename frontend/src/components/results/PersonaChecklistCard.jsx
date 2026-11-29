import React, { useState, useEffect } from 'react';
import { CHECKLIST_ADVICE } from '../../config/checklistAdvice';
import { translate } from '../../utils/i18n';
import { CheckCircleIcon, XIcon, CheckIcon } from '../Icons';
import {
  getTodayDateKey,
  getChecklistStorageKey,
  loadChecklistState,
  saveChecklistState
} from '../../utils/checklistStorage';

export function PersonaChecklistCard({
  persona = 'daily_commuter',
  aqiTier = 'moderate',
  language = 'en'
}) {
  const isHi = language === 'hi';
  const t = (k, p) => translate(language, k, p);

  // Normalize tier key (e.g. 'very_poor', 'moderate', etc.)
  const tierKey = typeof aqiTier === 'object' ? aqiTier.tier || 'moderate' : aqiTier || 'moderate';

  // Get advice set from config
  const personaAdvice = CHECKLIST_ADVICE[persona] || CHECKLIST_ADVICE.daily_commuter;
  const currentAdvice = personaAdvice[tierKey] || personaAdvice.moderate;

  const doList = isHi ? currentAdvice.doHi : currentAdvice.doEn;
  const avoidList = isHi ? currentAdvice.avoidHi : currentAdvice.avoidEn;

  // Today's date string for daily reset (e.g., '2026-11-29')
  const todayKey = getTodayDateKey();
  const storageKey = getChecklistStorageKey(todayKey, persona, tierKey);

  // Checked state storage (safely wrapped in try/catch)
  const [checkedItems, setCheckedItems] = useState(() => loadChecklistState(storageKey));

  // Save to localStorage when updated
  useEffect(() => {
    saveChecklistState(storageKey, checkedItems);
  }, [checkedItems, storageKey]);

  const toggleCheck = (itemId) => {
    setCheckedItems(prev => ({
      ...prev,
      [itemId]: !prev[itemId]
    }));
  };

  const totalItems = doList.length + avoidList.length;
  const completedCount = Object.keys(checkedItems).filter(
    k => checkedItems[k] && (k.startsWith('do_') || k.startsWith('avoid_'))
  ).length;

  const progressPct = totalItems > 0 ? Math.round((completedCount / totalItems) * 100) : 0;
  const personaName = t(`personas.${persona}.title`);

  return (
    <div className="results-card checklist-card">
      {/* Header & Progress Bar */}
      <div className="checklist-header">
        <div>
          <h3 className="checklist-title">
            {t('checklist.title')} <span className="highlight-persona">{personaName}</span>
          </h3>
          <p className="checklist-subtitle">{t('checklist.subtitle')}</p>
        </div>

        <div className="checklist-progress-wrap">
          <div className="progress-label-row">
            <span className="progress-count-text">
              {t('checklist.progress', { done: completedCount, total: totalItems })}
            </span>
            <span className="progress-pct-text">{progressPct}%</span>
          </div>
          <div className="checklist-bar-track">
            <div
              className="checklist-bar-fill"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {completedCount === totalItems && totalItems > 0 && (
        <div className="all-completed-banner">
          🎉 {t('checklist.completed')}
        </div>
      )}

      {/* Two Columns: DO and AVOID */}
      <div className="checklist-columns-grid">
        {/* DO Column */}
        <div className="checklist-col do-col">
          <div className="col-heading do-heading">
            <span className="col-icon-circle green">
              <CheckCircleIcon size={16} />
            </span>
            <span>{t('checklist.doCol')}</span>
          </div>

          <div className="checklist-items-list" role="group" aria-label="Do items">
            {doList.map((item, idx) => {
              const id = `do_${idx}`;
              const isChecked = Boolean(checkedItems[id]);

              return (
                <label
                  key={id}
                  htmlFor={id}
                  className={`checklist-item-row ${isChecked ? 'checked' : ''}`}
                  tabIndex={0}
                  role="checkbox"
                  aria-checked={isChecked}
                  onKeyDown={(e) => {
                    if (e.key === ' ' || e.key === 'Enter') {
                      e.preventDefault();
                      toggleCheck(id);
                    }
                  }}
                >
                  <input
                    type="checkbox"
                    id={id}
                    checked={isChecked}
                    onChange={() => toggleCheck(id)}
                    tabIndex={-1}
                    aria-hidden="true"
                    className="visually-hidden-checkbox"
                  />
                  <span className={`custom-checkbox ${isChecked ? 'active' : ''}`}>
                    {isChecked && <CheckIcon size={12} />}
                  </span>
                  <span className="checklist-item-text">{item}</span>
                </label>
              );
            })}
          </div>
        </div>

        {/* AVOID Column */}
        <div className="checklist-col avoid-col">
          <div className="col-heading avoid-heading">
            <span className="col-icon-circle red">
              <XIcon size={16} />
            </span>
            <span>{t('checklist.avoidCol')}</span>
          </div>

          <div className="checklist-items-list" role="group" aria-label="Avoid items">
            {avoidList.map((item, idx) => {
              const id = `avoid_${idx}`;
              const isChecked = Boolean(checkedItems[id]);

              return (
                <label
                  key={id}
                  htmlFor={id}
                  className={`checklist-item-row ${isChecked ? 'checked' : ''}`}
                  tabIndex={0}
                  role="checkbox"
                  aria-checked={isChecked}
                  onKeyDown={(e) => {
                    if (e.key === ' ' || e.key === 'Enter') {
                      e.preventDefault();
                      toggleCheck(id);
                    }
                  }}
                >
                  <input
                    type="checkbox"
                    id={id}
                    checked={isChecked}
                    onChange={() => toggleCheck(id)}
                    tabIndex={-1}
                    aria-hidden="true"
                    className="visually-hidden-checkbox"
                  />
                  <span className={`custom-checkbox avoid-check ${isChecked ? 'active' : ''}`}>
                    {isChecked && <CheckIcon size={12} />}
                  </span>
                  <span className="checklist-item-text">{item}</span>
                </label>
              );
            })}
          </div>
        </div>
      </div>

      <div className="checklist-footer-note">
        <small>⏱️ {t('checklist.resetNotice')}</small>
      </div>
    </div>
  );
}
