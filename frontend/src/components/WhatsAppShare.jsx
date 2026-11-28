import React from 'react';
import { Share2Icon } from './Icons';

export function WhatsAppShare({ aqiData, advice, persona, language }) {
  if (!aqiData || !advice) return null;

  const isHi = language === 'hi';
  const aqi = aqiData.aqi;
  const station = aqiData.station_name || "City";
  const pm25 = aqiData.pm25;

  // Build clean formatted share text
  const topAction = advice.daily_routine?.[0]?.action || "Stay protected against smog.";
  const maskRec = advice.mask_guide?.recommended || "N95";

  let shareText = "";
  if (isHi) {
    shareText = `⚠️ *वायु गुणवत्ता अलर्ट: ${station}*\n` +
      `📊 AQI: *${aqi}* | PM2.5: *${pm25} µg/m³*\n` +
      `🛡️ सलाह (${persona}): ${advice.risk_summary}\n` +
      `💡 मुख्य कार्यवाही: ${topAction}\n` +
      `😷 मास्क: ${maskRec}\n\n` +
      `अपने शहर की लाइव स्थिति और स्मार्ट प्लान देखें: ${window.location.origin}`;
  } else {
    shareText = `⚠️ *Air Quality Alert: ${station}*\n` +
      `📊 Live AQI: *${aqi}* | PM2.5: *${pm25} µg/m³*\n` +
      `🛡️ Advisory (${persona}): ${advice.risk_summary}\n` +
      `💡 Priority Action: ${topAction}\n` +
      `😷 Mask: ${maskRec}\n\n` +
      `Check your personalized smog plan: ${window.location.origin}`;
  }

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="whatsapp-btn"
      title={isHi ? "व्हाट्सएप पर शेयर करें" : "Share on WhatsApp"}
    >
      <Share2Icon size={18} />
      <span>{isHi ? "व्हाट्सएप पर साझा करें" : "Share on WhatsApp"}</span>
    </a>
  );
}
