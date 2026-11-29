import React, { useState, useRef, useEffect } from 'react';
import { translate } from '../../utils/i18n';
import { CHECKLIST_ADVICE } from '../../config/checklistAdvice';
import {
  XIcon,
  DownloadIcon,
  CopyIcon,
  Share2Icon,
  CheckCircleIcon
} from '../Icons';

export function ShareCardModal({
  isOpen,
  onClose,
  aqiData,
  persona = 'daily_commuter',
  language = 'en'
}) {
  const [format, setFormat] = useState('square'); // 'square' (1080x1080) or 'story' (1080x1920)
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef(null);
  const isHi = language === 'hi';
  const t = (k, p) => translate(language, k, p);

  const aqi = aqiData?.aqi || 180;
  const tier = aqiData?.tier || {
    labelEn: 'Moderate',
    labelHi: 'मध्यम',
    color: '#F4B400',
    tier: 'moderate'
  };

  // Privacy & Security: Strip raw GPS coordinates so card shows city name only
  const location = (() => {
    const raw = aqiData?.locationName || 'Delhi NCR, India';
    const stripped = raw
      .replace(/\(?[-+]?\d{1,3}\.\d+,\s*[-+]?\d{1,3}\.\d+\)?/g, '')
      .replace(/\s*\([^)]*Open-Meteo[^)]*\)/gi, '')
      .replace(/\s*\([^)]*Station[^)]*\)/gi, '')
      .replace(/(,\s*India)+/gi, '')
      .trim();
    if (!stripped || stripped.toLowerCase().includes('current location') || stripped.toLowerCase().includes('वर्तमान')) {
      return isHi ? 'आपका शहर' : 'Local City Area';
    }
    return `${stripped}, India`;
  })();

  const personaName = t(`personas.${persona}.title`);
  const tierKey = tier.tier || 'moderate';

  // Top 3 action tips from config
  const adviceConfig = CHECKLIST_ADVICE[persona]?.[tierKey] || CHECKLIST_ADVICE.daily_commuter.moderate;
  const topTips = (isHi ? adviceConfig.doHi : adviceConfig.doEn).slice(0, 3);

  // Generate crisp high-res Canvas card
  useEffect(() => {
    if (!isOpen) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const width = 1080;
    const height = format === 'story' ? 1920 : 1080;
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 1. Fixed Light Clean Background (Cream / Soft Snow Gradient)
    const bgGradient = ctx.createLinearGradient(0, 0, 0, height);
    bgGradient.addColorStop(0, '#FFFFFF');
    bgGradient.addColorStop(0.5, '#F9FBFB');
    bgGradient.addColorStop(1, '#F3EFE6');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, width, height);

    // Decorative top border strip
    ctx.fillStyle = tier.color || '#2F6F68';
    ctx.fillRect(0, 0, width, 16);

    // 2. Header Brand
    ctx.fillStyle = '#2F3B39';
    ctx.font = 'bold 36px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('VayuRaksha | वायु रक्षा', 80, 90);

    ctx.fillStyle = '#4A6662';
    ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Urban Air Quality Assistant', 80, 130);

    // Date
    const todayStr = new Date().toLocaleDateString(isHi ? 'hi-IN' : 'en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
    ctx.textAlign = 'right';
    ctx.fillStyle = '#686963';
    ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(todayStr, width - 80, 100);
    ctx.textAlign = 'left';

    // 3. Location Box
    const locationY = 190;
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#D1DCD9';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(80, locationY, width - 160, 80, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#2F3B39';
    ctx.font = 'bold 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`📍 ${location}`, 110, locationY + 50);

    // 4. Hero AQI Badge Card
    const aqiCardY = 300;
    const aqiCardH = format === 'story' ? 380 : 310;
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = tier.color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(80, aqiCardY, width - 160, aqiCardH, 24);
    ctx.fill();
    ctx.stroke();

    // Large AQI Number
    ctx.fillStyle = tier.color;
    ctx.font = 'bold 120px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`${aqi}`, 120, aqiCardY + 160);

    ctx.font = 'bold 34px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#686963';
    ctx.fillText('LIVE AQI', 125, aqiCardY + 220);

    // Category Badge
    const catLabel = isHi ? tier.labelHi : tier.labelEn;
    ctx.fillStyle = tier.color;
    ctx.beginPath();
    ctx.roundRect(460, aqiCardY + 80, 480, 80, 40);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 38px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(catLabel.toUpperCase(), 700, aqiCardY + 135);
    ctx.textAlign = 'left';

    // Dominant pollutant tag
    ctx.fillStyle = '#4A6662';
    ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Dominant Pollutant: PM2.5 • Indian NAQI Standard`, 470, aqiCardY + 215);

    // 5. Persona Action Tips Section
    const tipsY = aqiCardY + aqiCardH + 40;
    ctx.fillStyle = '#2F3B39';
    ctx.font = 'bold 36px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`🎯 ${isHi ? 'सुरक्षा योजना:' : "Today's Action Plan:"} ${personaName}`, 80, tipsY + 40);

    topTips.forEach((tip, idx) => {
      const tipRowY = tipsY + 80 + (idx * (format === 'story' ? 140 : 95));

      // Tip Card container
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#E3EBE8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(80, tipRowY, width - 160, format === 'story' ? 110 : 80, 16);
      ctx.fill();
      ctx.stroke();

      // Green check circle
      ctx.fillStyle = '#2E9E6B';
      ctx.beginPath();
      ctx.arc(125, tipRowY + (format === 'story' ? 55 : 40), 20, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 24px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✓', 125, tipRowY + (format === 'story' ? 63 : 48));
      ctx.textAlign = 'left';

      // Tip text
      ctx.fillStyle = '#2F3B39';
      ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(tip, 170, tipRowY + (format === 'story' ? 62 : 50));
    });

    // 6. Footer Watermark & Trust
    const footerY = height - 70;
    ctx.fillStyle = '#4A6662';
    ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(t('share.watermark'), width / 2, footerY);
    ctx.textAlign = 'left';

  }, [isOpen, format, aqi, tier, location, personaName, topTips, isHi, language]);

  if (!isOpen) return null;

  // Text summary for copy / WhatsApp
  const textSummary = t('share.summaryTemplate', {
    location,
    aqi,
    category: isHi ? tier.labelHi : tier.labelEn,
    persona: personaName,
    tips: topTips.map((tip, i) => `${i + 1}. ${tip}`).join('\n'),
    url: typeof window !== 'undefined' ? window.location.origin : ''
  });

  // Action 1: Download Image
  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `VayuRaksha-${location.split(',')[0].trim()}-AQI${aqi}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  // Action 2: Share via WhatsApp
  const handleShareWhatsApp = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Try Web Share API with image file if supported on mobile
    if (navigator.share && navigator.canShare) {
      try {
        canvas.toBlob(async (blob) => {
          if (!blob) return;
          const file = new File([blob], `VayuRaksha-AQI.png`, { type: 'image/png' });
          if (navigator.canShare({ files: [file] })) {
            await navigator.share({
              files: [file],
              title: `VayuRaksha Air Quality Report`,
              text: textSummary
            });
            return;
          }
          // Fallback to wa.me link
          window.open(`https://wa.me/?text=${encodeURIComponent(textSummary)}`, '_blank');
        }, 'image/png');
        return;
      } catch {
        // Fallback below
      }
    }

    // Direct wa.me link
    window.open(`https://wa.me/?text=${encodeURIComponent(textSummary)}`, '_blank');
  };

  // Action 3: Copy Text Summary
  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(textSummary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore
    }
  };

  return (
    <div className="share-modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="share-modal-dialog" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="share-modal-header">
          <h3 className="share-modal-title">{t('share.modalTitle')}</h3>
          <button
            type="button"
            className="icon-btn-compact"
            onClick={onClose}
            aria-label={t('common.close')}
          >
            <XIcon size={18} />
          </button>
        </div>

        {/* Format Selector: Square (1:1) vs Story (9:16) */}
        <div className="share-format-selector">
          <button
            type="button"
            className={`format-pill-btn ${format === 'square' ? 'active' : ''}`}
            onClick={() => setFormat('square')}
          >
            {t('share.formatSquare')}
          </button>
          <button
            type="button"
            className={`format-pill-btn ${format === 'story' ? 'active' : ''}`}
            onClick={() => setFormat('story')}
          >
            {t('share.formatStory')}
          </button>
        </div>

        {/* Canvas Preview Container (Fixed Light Design) */}
        <div className="share-canvas-preview-wrap">
          <canvas
            ref={canvasRef}
            className={`share-preview-canvas ${format}`}
          />
        </div>

        {/* Action Buttons */}
        <div className="share-modal-actions">
          <button
            type="button"
            className="btn-share-whatsapp"
            onClick={handleShareWhatsApp}
          >
            <Share2Icon size={18} />
            <span>{t('share.shareWhatsApp')}</span>
          </button>

          <button
            type="button"
            className="btn-share-secondary"
            onClick={handleDownload}
          >
            <DownloadIcon size={18} />
            <span>{t('share.downloadPng')}</span>
          </button>

          <button
            type="button"
            className="btn-share-secondary"
            onClick={handleCopyText}
          >
            {copied ? <CheckCircleIcon size={18} style={{ color: '#2E9E6B' }} /> : <CopyIcon size={18} />}
            <span>{copied ? t('share.copied') : t('share.copySummary')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
