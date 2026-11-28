// AQI Bands and Categories matching Indian CPCB / international standards
export const AQI_BANDS = [
  {
    min: 0,
    max: 50,
    level: "good",
    labelEn: "Good",
    labelHi: "अच्छा (सुरक्षित)",
    color: "#10b981",
    bgColor: "rgba(16, 185, 129, 0.15)",
    borderColor: "#10b981",
    descriptionEn: "Air quality is satisfactory and poses little or no risk.",
    descriptionHi: "हवा साफ है और स्वास्थ्य के लिए कोई खतरा नहीं है।"
  },
  {
    min: 51,
    max: 100,
    level: "moderate",
    labelEn: "Moderate",
    labelHi: "मध्यम",
    color: "#eab308",
    bgColor: "rgba(234, 179, 8, 0.15)",
    borderColor: "#eab308",
    descriptionEn: "Acceptable quality; very sensitive individuals may experience mild discomfort.",
    descriptionHi: "हवा स्वीकार्य है; अत्यंत संवेदनशील लोगों को हल्की परेशानी हो सकती है।"
  },
  {
    min: 101,
    max: 150,
    level: "unhealthy_sensitive",
    labelEn: "Unhealthy for Sensitive Groups",
    labelHi: "संवेदनशील समूहों के लिए अस्वस्थ",
    color: "#f97316",
    bgColor: "rgba(249, 115, 22, 0.15)",
    borderColor: "#f97316",
    descriptionEn: "Children, elderly and people with respiratory illness should limit prolonged exertion.",
    descriptionHi: "बच्चों, बुजुर्गों और सांस के मरीजों को बाहर कम समय बिताना चाहिए।"
  },
  {
    min: 151,
    max: 200,
    level: "unhealthy",
    labelEn: "Unhealthy",
    labelHi: "अस्वस्थ (हानिकारक)",
    color: "#ef4444",
    bgColor: "rgba(239, 68, 68, 0.15)",
    borderColor: "#ef4444",
    descriptionEn: "Everyone may begin to experience health effects; sensitive members more seriously.",
    descriptionHi: "सभी लोगों को सांस लेने में कठिनाई हो सकती है; बाहर निकलना सीमित करें।"
  },
  {
    min: 201,
    max: 300,
    level: "very_unhealthy",
    labelEn: "Very Unhealthy",
    labelHi: "बहुत अस्वस्थ (गंभीर)",
    color: "#a855f7",
    bgColor: "rgba(168, 85, 247, 0.15)",
    borderColor: "#a855f7",
    descriptionEn: "Health alert: serious risk of respiratory symptoms for the entire population.",
    descriptionHi: "स्वास्थ्य चेतावनी: सभी व्यक्तियों के लिए गंभीर स्वास्थ्य जोखिम।"
  },
  {
    min: 301,
    max: 9999,
    level: "hazardous",
    labelEn: "Severe / Hazardous",
    labelHi: "अति गंभीर / आपातकालीन",
    color: "#dc2626",
    bgColor: "rgba(220, 38, 38, 0.25)",
    borderColor: "#b91c1c",
    descriptionEn: "Emergency warning: Entire population is likely to be significantly affected.",
    descriptionHi: "आपातकालीन स्थिति: घर के अंदर रहें, बाहर निकलना अत्यंत घातक है।"
  }
];

export function getAqiBand(aqi) {
  if (aqi === null || aqi === undefined || isNaN(aqi)) {
    return AQI_BANDS[2]; // default moderate/sensitive
  }
  const numericAqi = Number(aqi);
  for (const band of AQI_BANDS) {
    if (numericAqi >= band.min && numericAqi <= band.max) {
      return band;
    }
  }
  return AQI_BANDS[AQI_BANDS.length - 1];
}

export function formatTimeAgo(isoString, lang = "en") {
  if (!isoString) return lang === "hi" ? "हाल ही में" : "recently";
  try {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return lang === "hi" ? "अभी-अभी" : "just now";
    if (diffMins < 60) return lang === "hi" ? `${diffMins} मिनट पहले` : `${diffMins} min ago`;

    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return lang === "hi" ? `${diffHours} घंटे पहले` : `${diffHours} hr ago`;

    return date.toLocaleDateString();
  } catch {
    return lang === "hi" ? "हाल ही में" : "recently";
  }
}

// WHO 24-hr guideline constants
export const WHO_LIMITS = {
  pm25: 15, // µg/m³
  pm10: 45, // µg/m³
  no2: 25   // µg/m³
};

/**
 * 3 Scenes classification based on Live AQI:
 * 1) GOOD (0-50): 'GOOD (0-50)'
 * 2) AVERAGE (51-150): 'AVERAGE (51-150)'
 * 3) SERIOUS (151+): 'SERIOUS (151+)'
 */
export function getSceneConfig(aqi) {
  const val = aqi !== null && aqi !== undefined && !isNaN(aqi) ? Number(aqi) : null;

  if (val === null) {
    return {
      sceneKey: 'average',
      sceneLabel: 'AVERAGE (51-150)',
      numberColor: '#f59e0b',
      statusText: 'Moderate',
      statusChip: 'Air Quality is Moderate'
    };
  }

  if (val <= 50) {
    return {
      sceneKey: 'good',
      sceneLabel: 'GOOD (0-50)',
      numberColor: '#196C42',
      statusText: 'Good',
      statusChip: 'Air Quality is Good'
    };
  }

  if (val <= 150) {
    const isSensitive = val > 100;
    const statusText = isSensitive ? 'Unhealthy for sensitive groups' : 'Moderate';
    return {
      sceneKey: 'average',
      sceneLabel: 'AVERAGE (51-150)',
      numberColor: isSensitive ? '#B93A47' : '#8A5300',
      statusText,
      statusChip: `Air Quality is ${statusText}`
    };
  }

  // 151+
  let statusText = 'Unhealthy';
  if (val > 300) {
    statusText = 'Hazardous';
  } else if (val > 200) {
    statusText = 'Very Unhealthy';
  }

  return {
    sceneKey: 'serious',
    sceneLabel: 'SERIOUS (151+)',
    numberColor: '#B93A47',
    statusText,
    statusChip: `Air Quality is ${statusText}`
  };
}

/**
 * Format timestamp in IST (Asia/Kolkata), e.g. "28 Nov 2026, 3:15 PM"
 */
export function formatISTDateTime(isoString) {
  if (!isoString) return '--';
  try {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }).format(date);
  } catch {
    return isoString;
  }
}

/**
 * Returns minute-based relative text e.g. "5 min ago", "just now"
 */
export function getRelativeTimeMinutes(isoString) {
  if (!isoString) return '';
  try {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const mins = Math.max(0, Math.floor(diffMs / 60000));
    if (mins < 1) return 'just now';
    if (mins === 1) return '1 min ago';
    if (mins < 60) return `${mins} min ago`;
    const hours = Math.floor(mins / 60);
    return `${hours} hr${hours > 1 ? 's' : ''} ago`;
  } catch {
    return '';
  }
}

/**
 * Calculate marker dot position on the 5-segment scale:
 * Segments:
 * 0 - 50: 0% -> 20%
 * 50 - 100: 20% -> 40%
 * 100 - 150: 40% -> 60%
 * 150 - 200: 60% -> 80%
 * 200 - 301+: 80% -> 100%
 */
export function calculateMarkerPercent(aqi) {
  if (aqi === null || aqi === undefined || isNaN(aqi)) return 0;
  const val = Math.max(0, Number(aqi));

  if (val <= 50) {
    return (val / 50) * 20;
  }
  if (val <= 100) {
    return 20 + ((val - 50) / 50) * 20;
  }
  if (val <= 150) {
    return 40 + ((val - 100) / 50) * 20;
  }
  if (val <= 200) {
    return 60 + ((val - 150) / 50) * 20;
  }
  if (val <= 301) {
    return 80 + ((val - 200) / 101) * 20;
  }
  // Clamp at max 100%
  return 100;
}


/**
 * Generates tailored, scientifically accurate advice matching the live or demo AQI,
 * user persona, and language.
 */
export function getTailoredAdvice(aqiData, persona = 'daily_commuter', language = 'en') {
  const isHi = language === 'hi';
  const aqi = aqiData?.aqi !== null && aqiData?.aqi !== undefined ? Number(aqiData.aqi) : 100;
  const pm25 = aqiData?.pm25 !== null && aqiData?.pm25 !== undefined ? Number(aqiData.pm25) : Math.round(aqi * 0.6);
  const pm10 = aqiData?.pm10 !== null && aqiData?.pm10 !== undefined ? Number(aqiData.pm10) : Math.round(aqi * 0.9);

  const whoRatio = Math.max(1, (pm25 / 15.0).toFixed(1));

  // Determine Band
  let band = 'good';
  if (aqi > 300) band = 'hazardous';
  else if (aqi > 200) band = 'very_unhealthy';
  else if (aqi > 150) band = 'unhealthy';
  else if (aqi > 100) band = 'unhealthy_sensitive';
  else if (aqi > 50) band = 'moderate';

  // 1. GOOD (AQI 0 - 50)
  if (band === 'good') {
    const riskSummary = isHi
      ? `हवा पूरी तरह साफ और शुद्ध है (AQI ${aqi})। सभी बाहरी गतिविधियों और खेलकूद के लिए सुरक्षित।`
      : `Air quality is pristine and healthy (AQI ${aqi}). Safe for all outdoor activities and physical workouts.`;

    const dailyRoutine = isHi ? [
      {
        title: "खुली हवा में व्यायाम व खेलकूद",
        action: "पार्क में दौड़ें, साइकिल चलाएं या बच्चों के साथ खेलें। समय की कोई पाबंदी नहीं है।",
        why: `हवा में PM2.5 मात्र ${pm25} µg/m³ है (WHO मानक 15 µg/m³ के भीतर)। गहरी सांस लेने से फेफड़े मजबूत होते हैं।`,
        impact: "प्राकृतिक रूप से फेफड़ों की कार्यक्षमता और ऑक्सीजन स्तर बढ़ता है।"
      },
      {
        title: "प्राकृतिक वेंटिलेशन का पूरा लाभ लें",
        action: "घर और ऑफिस के खिड़की-दरवाजे दिनभर खुले रखें ताकि ताजी हवा का संचार बना रहे।",
        why: "बाहरी हवा घर के अंदर जमा कार्बन डाइऑक्साइड की तुलना में कई गुना अधिक शुद्ध है।",
        impact: "कमरों के भीतर CO2 स्तर को 600 ppm से नीचे बनाए रखता है।"
      },
      {
        title: "सक्रिय व हरित आवागमन (पैदल/साइकिल)",
        action: "पास के कामों के लिए पैदल चलें या साइकिल का उपयोग करें।",
        why: "शून्य प्रदूषण खतरा और कार्डियोवैस्कुलर स्वास्थ्य को सीधा लाभ मिलता है।",
        impact: "ईंधन की बचत और शहर की साफ हवा को बनाए रखने में योगदान।"
      }
    ] : [
      {
        title: "Enjoy Unrestricted Outdoor Workouts",
        action: "Run, cycle, or take morning walks in neighborhood parks at any convenient hour.",
        why: `Ambient PM2.5 is only ${pm25} µg/m³ (well within WHO 24-hr guideline of 15 µg/m³). Deep breathing strengthens lung capacity without toxic intake.`,
        impact: "Naturally boosts cardiovascular endurance and arterial oxygen saturation."
      },
      {
        title: "Maximize Natural Air Exchange",
        action: "Keep house and workspace windows open throughout the day to cycle fresh air.",
        why: "Outdoor ambient air is cleaner than indoor CO2 accumulation from closed spaces.",
        impact: "Flushes indoor stale carbon dioxide below 600 ppm."
      },
      {
        title: "Adopt Active Green Commuting",
        action: "Walk or bicycle for short trips under 3 km instead of using motorized vehicles.",
        why: "Zero respiratory hazard combined with active daily physical conditioning.",
        impact: "Prevents localized vehicle emissions while burning calories."
      }
    ];

    const indoorAir = isHi ? [
      {
        title: "एयर प्यूरीफायर बंद रखें (बिजली बचत)",
        action: "इलेक्ट्रिक HEPA प्यूरीफायर को स्टैंडबाय पर रखें, इसे चलाने की आवश्यकता नहीं है।",
        why: "बाहरी हवा पहले से शुद्ध है, कृत्रिम फिल्टरेशन पर बिजली खर्च करने की जरूरत नहीं।",
        impact: "प्रतिदिन 1.5–2 यूनिट बिजली की बचत और फिल्टर की उम्र बढ़ती है।"
      },
      {
        title: "धूप और प्राकृतिक हवा का क्रॉस-ड्राफ्ट",
        action: "आमने-सामने की खिड़कियां खोलें ताकि कमरों से नमी और सीलन बाहर निकल जाए।",
        why: "प्राकृतिक हवा का बहाव घर के अंदर के एलर्जेंस और गंध को स्वाभाविक रूप से दूर करता है।",
        impact: "घर में फफूंद और एलर्जी पैदा करने वाले धूल-कीटाणुओं का खात्मा।"
      },
      {
        title: "घरेलू पौधों को धूप दिखाएं",
        action: "इंडोर पौधों (स्नेक प्लांट, एरेका पाम) को पानी दें और खिड़की के पास धूप में रखें।",
        why: "स्वस्थ पौधे घर की हवा में प्राकृतिक नमी और ताजगी का संतुलन बनाए रखते हैं।",
        impact: "कमरे में प्राकृतिक नमी संतुलन बनाए रखने में सहायक।"
      }
    ] : [
      {
        title: "Power Down Air Purifiers (Save Energy)",
        action: "Keep electronic HEPA units in standby mode; do not waste electricity.",
        why: "Ambient PM2.5 is already below WHO limits; mechanical filtration is unnecessary.",
        impact: "Saves 1.5–2 kWh of daily household electricity and extends filter life."
      },
      {
        title: "Sunlight & Fresh Cross-Draft",
        action: "Open opposite windows to create a gentle natural cross-breeze through living spaces.",
        why: "Natural airflow flushes indoor volatile organic compounds (VOCs) and allergens.",
        impact: "Eliminates indoor mold spores and dust-mite concentrations."
      },
      {
        title: "Maintain Indoor Greenery",
        action: "Keep indoor plants (Areca Palm, Snake Plant) well-watered and placed near sunlight.",
        why: "Healthy houseplants naturally balance indoor humidity and ambient oxygen.",
        impact: "Supports natural indoor humidity balance."
      }
    ];

    const sustainableAlternatives = isHi ? [
      {
        title: "नीले आसमान को बनाए रखने में सहयोग करें",
        action: "छोटे कामों के लिए निजी कार निकालने के बजाय पैदल चलें या मेट्रो चुनें।",
        why: `वर्तमान में हवा साफ है (AQI ${aqi}, PM2.5: ${pm25} µg/m³); इस स्वच्छ स्थिति को बनाए रखने के लिए सार्वजनिक वाहनों का प्रयोग करें।`,
        impact: "कम आवागमन समय में भी स्वच्छ हवा बनाए रखने और व्यक्तिगत जोखिम को न्यूनतम रखने में सहायक।"
      },
      {
        title: "पौधारोपण और हरियाली की देखभाल",
        action: "घर के बाहर या बालकनी में छायादार व धूल सोखने वाले पौधे लगाएं।",
        why: `हवा में PM2.5 केवल ${pm25} µg/m³ है; पौधे भविष्य में सूक्ष्म धूल कणों को रोकने में प्राकृतिक कवच बनते हैं।`,
        impact: "आस-पास के तापमान को कम रखने और धूल कणों के जमाव को सीमित करने में मददगार।"
      },
      {
        title: "सूखे पत्तों की खाद बनाएं",
        action: "बगीचे के पत्तों और कचरे को कभी न जलाएं, कंपोस्ट गड्ढे में डालें।",
        why: `पत्तियां जलाने से निकलने वाला धुआं स्वच्छ AQI ${aqi} हवा में तुरंत हानिकारक कालिख घोल देता है।`,
        impact: "धुएं से पूरी मुक्ति और स्थानीय परिवेश में स्वच्छ वायु गुणवत्ता बनाए रखने में सहायक।"
      }
    ] : [
      {
        title: "Maintain Blue Skies with Green Mobility",
        action: "Choose walking, cycling, or electric metro for daily errands over personal cars.",
        why: `Preserving pristine air quality (AQI ${aqi}, PM2.5: ${pm25} µg/m³) requires continuous collective emission restraint.`,
        impact: "May lower personal exposure during peak hours and help sustain clean AQI " + aqi + " air."
      },
      {
        title: "Plant & Nurture Native Trees",
        action: "Plant neem, peepal, or bougainvillea along boundary walls and gardens.",
        why: `Ambient PM2.5 is currently safe at ${pm25} µg/m³; dense foliage acts as a natural particulate barrier for future seasons.`,
        impact: "Creates micro-climatic cooling and aids continuous particulate interception."
      },
      {
        title: "Home Composting Instead of Burning",
        action: "Convert dry leaves and kitchen scraps into compost; never burn waste.",
        why: `Open burning releases toxic soot and fine particulates directly into clean AQI ${aqi} air.`,
        impact: "Prevents localized soot plumes and protects neighborhood baseline air quality."
      }
    ];

    return {
      risk_summary: riskSummary,
      risk_level: 'good',
      daily_routine: dailyRoutine,
      indoor_air: indoorAir,
      sustainable_alternatives: sustainableAlternatives,
      mask_guide: {
        recommended: isHi ? "मास्क की आवश्यकता नहीं" : "Not Required",
        why: isHi
          ? `PM2.5 का स्तर (${pm25} µg/m³) WHO सीमा (15 µg/m³) के भीतर है। बाहर सामान्य सांस लेना पूरी तरह सुरक्षित है।`
          : `PM2.5 (${pm25} µg/m³) is well within WHO 24-hr guideline (15 µg/m³). Natural breathing is completely safe.`
      },
      is_fallback: false,
      fallback_notice: null
    };
  }

  // 2. AVERAGE (AQI 51 - 150)
  if (band === 'moderate' || band === 'unhealthy_sensitive') {
    const isSensitiveBand = band === 'unhealthy_sensitive';
    const riskSummary = isHi
      ? (isSensitiveBand
          ? `हवा मध्यम प्रदूषित है (AQI ${aqi})। संवेदनशील व्यक्तियों (दमा रोगी, बुजुर्ग, बच्चे) को बाहर अधिक मेहनत से बचना चाहिए।`
          : `वायु गुणवत्ता संतोषजनक है (AQI ${aqi})। अत्यंत संवेदनशील लोगों को हल्की सावधानी बरतनी चाहिए।`)
      : (isSensitiveBand
          ? `Air quality is moderately polluted (AQI ${aqi}). Sensitive groups (asthmatics, elderly, children) should limit prolonged outdoor exertion.`
          : `Air quality is acceptable (AQI ${aqi}). Unusually sensitive individuals should monitor outdoor exertion.`);

    const dailyRoutine = isHi ? [
      {
        title: "व्यायाम का समय दोपहर या धूप में रखें",
        action: "सुबह 6 से 8:30 बजे की धुंध से बचें; व्यायाम दोपहर 11:30 से 4:00 बजे के बीच धूप में करें।",
        why: `सुबह हल्की धुंध जमीन के पास जमा रहती है (PM2.5: ${pm25} µg/m³)। दोपहर की धूप में प्रदूषण बिखर जाता है।`,
        impact: "व्यायाम के दौरान फेफड़ों पर प्रदूषण के असर को कम करने में सहायक।"
      },
      {
        title: "सड़क किनारे यात्रा में सावधानी बरतें",
        action: "गाड़ी का एसी रीसर्क्युलेशन मोड पर रखें; खुले ऑटो के बजाय मेट्रो या बंद वाहन चुनें।",
        why: "व्यस्त समय में सड़क किनारे नाइट्रोजन डाइऑक्साइड (NO2) और वाहनों का धुआं अधिक रहता है।",
        impact: "सड़क किनारे सीधे ट्रैफिक धुएं के इनहेलेशन से बचाव में मददगार।"
      },
      {
        title: "कामों को एक ही चक्कर में पूरा करें (Trip Chaining)",
        action: "बाजार या बाहर के कामों को एक साथ पूरा करें ताकि बार-बार सड़क पर न निकलना पड़े।",
        why: "लंबे समय तक ट्रैफिक में रहने से गले और आंखों में हल्की जलन हो सकती है।",
        impact: "अनावश्यक बाहरी प्रदूषण के संपर्क को कम करने में सहायक।"
      }
    ] : [
      {
        title: "Schedule Outdoor Exercise around Midday",
        action: "Shift outdoor workouts between 11:30 AM and 4:00 PM; avoid early dawn (6:00–8:30 AM).",
        why: `Morning ground-level temperature inversion traps vehicular haze (PM2.5: ${pm25} µg/m³); solar warmth disperses it by noon.`,
        impact: "Can help lower direct particulate intake during physical exertion."
      },
      {
        title: "Filter Curbside Commute Exposure",
        action: "Keep vehicle AC in recirculate mode; choose metro or closed transit over open auto-rickshaws.",
        why: "Roadside curbs accumulate concentrated NO2 and coarse brake dust during rush hours.",
        impact: "Helps reduce acute roadside emissions intake during transit."
      },
      {
        title: "Trip Chaining for Outdoor Tasks",
        action: "Consolidate errands into a single efficient trip to limit time spent along dusty corridors.",
        why: "Cumulative time along traffic corridors increases mucosal respiratory stress.",
        impact: "Reduces cumulative outdoor exposure duration in polluted air."
      }
    ];

    const indoorAir = isHi ? [
      {
        title: "दोपहर में 20-30 मिनट वेंटिलेशन",
        action: "दोपहर 1 से 3 बजे के बीच 20 मिनट के लिए खिड़कियां खोलें ताकि ताजी हवा आ सके।",
        why: "दोपहर में धूप से प्रदूषण ऊपर उठता है, जिससे घर की हवा बिना धूल के बदल जाती है।",
        impact: "कमरे में CO2 स्तर सामान्य रखने और हवा बदलने में सहायक।"
      },
      {
        title: "रात को सोते समय प्यूरीफायर चलाएं",
        action: "सोते समय बेडरूम में HEPA प्यूरीफायर को स्लीप/लो मोड पर रखें।",
        why: "रात को ठंडक से खिड़की की दरारों से हल्की धूल अंदर आ सकती है।",
        impact: "सोते समय कमरे में सुरक्षित वायु स्तर बनाए रखने में सहायक।"
      },
      {
        title: "बंद कमरे में अगरबत्ती या कॉइल न जलाएं",
        action: "कमरे के अंदर अगरबत्ती, धूपबत्ती या मच्छर भगाने वाली कॉइल का धुआं न करें।",
        why: "अगरबत्ती जलाने से बंद कमरे में सूक्ष्म कण 120 µg/m³ तक बढ़ जाते हैं।",
        impact: "कमरे के अंदर अतिरिक्त जहरीले धुएं और कालिख से बचाव में सहायक।"
      }
    ] : [
      {
        title: "Timed Midday Cross-Ventilation (20–30 Mins)",
        action: "Open windows briefly around 1:30 PM for 20 minutes, then re-seal.",
        why: "Afternoon thermal lifting clears surface particulate, refreshing indoor air without heavy smog influx.",
        impact: "Helps maintain lower indoor CO2 while minimizing particle influx."
      },
      {
        title: "Nighttime Bedroom HEPA Filter on Low",
        action: "Run HEPA air purifier on quiet/sleep mode in bedrooms during sleeping hours.",
        why: "Night cooling brings modest particulate infiltration through window micro-gaps.",
        impact: "Maintains cleaner sleeping air quality throughout the night."
      },
      {
        title: "Avoid Unventilated Incense or Mosquito Coils",
        action: "Do not burn incense sticks (agarbatti) or chemical mosquito coils in closed rooms.",
        why: "One incense stick in an enclosed room generates PM2.5 exceeding 120 µg/m³.",
        impact: "Helps prevent secondary indoor particulate and VOC buildup."
      }
    ];

    const sustainableAlternatives = isHi ? [
      {
        title: "कारपूलिंग और मेट्रो अपनाएं",
        action: "दफ्तर के लिए कारपूलिंग करें या हफ्ते में 2-3 दिन मेट्रो का उपयोग करें।",
        why: `हवा में PM2.5 (${pm25} µg/m³) WHO मानक से ${whoRatio}x गुना है; वाहनों का कम उपयोग वायु गुणवत्ता को बिगड़ने से रोकता है।`,
        impact: "व्यस्त ट्रैफिक कॉरिडोर में रहने के समय और व्यक्तिगत पार्टिकुलेट इनहेलेशन को कम करने में सहायक।"
      },
      {
        title: "ट्रैफिक सिग्नल पर इंजन बंद करें",
        action: "15 सेकंड से अधिक की रेड लाइट पर गाड़ी का इंजन तुरंत बंद करें।",
        why: `रेड लाइट पर खड़ी गाड़ी का धुआं AQI ${aqi} स्तर में अतिरिक्त कार्बन और जहरीली गैसें बढ़ाता है।`,
        impact: "चौराहों पर सीधे जहरीले उत्सर्जन के संपर्क को कम करने में मददगार।"
      },
      {
        title: "धूल नियंत्रण के लिए हल्का पानी छिड़कें",
        action: "घर के सामने या रास्ते की कच्ची जमीन पर हल्का पानी छिड़कें।",
        why: `सड़क पर चलने वाले वाहनों से PM10 (${pm10} µg/m³) धूल हवा में लगातार दोबारा उड़ती है।`,
        impact: "सड़क किनारे हवा में तैरने वाले मोटे धूल-कणों को दबाने में सहायक।"
      }
    ] : [
      {
        title: "Carpooling and Public Transit Integration",
        action: "Share daily office rides or shift 2–3 transit days to the metro network.",
        why: `Ambient PM2.5 is ${pm25} µg/m³ (~${whoRatio}x WHO 24h limit); transit sharing reduces localized street-level plume concentration.`,
        impact: "May lower your exposure in congested transit corridors and reduce corridor-level PM2.5 accumulation."
      },
      {
        title: "Strict Engine Shutdown at Red Signals",
        action: "Switch off vehicle ignition whenever waiting at signals longer than 15 seconds.",
        why: `Idling engines produce concentrated CO and fine carbon soot that worsen current AQI ${aqi} levels at intersections.`,
        impact: "Helps lower acute intersection toxic exposure during daily commute."
      },
      {
        title: "Pavement Dust Suppression",
        action: "Sprinkle water on dry boundary pathways and unpaved driveway shoulders.",
        why: `Passing traffic mechanically resuspends coarse dust, compounding measured PM10 of ${pm10} µg/m³.`,
        impact: "Can help suppress localized coarse PM10 dust resuspension."
      }
    ];

    return {
      risk_summary: riskSummary,
      risk_level: band,
      daily_routine: dailyRoutine,
      indoor_air: indoorAir,
      sustainable_alternatives: sustainableAlternatives,
      mask_guide: {
        recommended: isHi ? "वैकल्पिक / संवेदनशील लोगों के लिए उपयुक्त" : "Optional / Cloth Mask for Sensitive Groups",
        why: isHi
          ? `हवा में मध्यम धुंध है (PM2.5: ${pm25} µg/m³, WHO सीमा से ${whoRatio}x गुना)। दमा रोगी व बुजुर्ग व्यस्त सड़क पर मास्क पहन सकते हैं।`
          : `Moderate particulate haze (PM2.5: ${pm25} µg/m³, ~${whoRatio}x WHO limit). Asthmatics, seniors, and young kids should wear a mask near busy roads.`
      },
      is_fallback: false,
      fallback_notice: null
    };
  }

  // 3. SERIOUS (AQI 151+)
  const riskSummary = isHi
    ? (aqi > 300
        ? `आपातकालीन स्थिति: जहरीला स्मॉग (AQI ${aqi})। पूरी तरह घर के अंदर रहें, खिड़कियां सील रखें और N95 मास्क अनिवार्य है।`
        : `स्वास्थ्य चेतावनी: गंभीर प्रदूषण (AQI ${aqi})। गैर-जरूरी बाहरी आवागमन से बचें और इनडोर एयर प्यूरीफायर चलाएं।`)
    : (aqi > 300
        ? `Emergency health warning: Toxic smog conditions (AQI ${aqi}). Stay indoors, seal windows, and strictly wear N95/FFP2 if going out.`
        : `Health alert: Significant respiratory risk (AQI ${aqi}). Avoid non-essential outdoor travel and run HEPA air purifiers.`);

  const dailyRoutine = isHi ? [
    {
      title: "पीक स्मॉग समय में बाहर जाने से बचें",
      action: "सुबह 6:00 से 9:30 बजे और शाम 7:30 के बाद बाहर न निकलें; जरूरी काम दोपहर में पूरे करें।",
      why: `सुबह भारी स्मॉग जमीन के ठीक ऊपर फंसा रहता है (PM2.5: ${pm25} µg/m³, WHO सीमा से ${whoRatio}x गुना)।`,
      impact: "जहरीले कणों के सीधे इनहेलेशन से बचाव में मददगार।"
    },
    {
      title: "सड़क पर खुली यात्रा बिल्कुल न करें",
      action: "दोपहिया वाहन या खुले ऑटो से बचें; केवल दिल्ली मेट्रो या बंद शीशे वाली एसी बस/कार चुनें।",
      why: `सड़क किनारे ट्रैफिक में जानलेवा NO2 और अल्ट्राफाइन धूल अत्यधिक रहती है (वर्तमान AQI ${aqi})।`,
      impact: "सड़क किनारे सीधे धुएं के इनहेलेशन से बचाव में सहायक।"
    },
    {
      title: "बाहर निकलते ही N95 मास्क सील करें",
      action: "मास्क की नाक वाली मेटल क्लिप को अच्छी तरह दबाएं ताकि किनारों से जहरीली हवा लीक न हो।",
      why: "ढीला मास्क पहनने से जहरीली हवा बिना फिल्टर सीधे फेफड़ों में चली जाती है।",
      impact: "सूक्ष्म हानिकारक कणों के प्रभावी फिल्टरेशन में सहायक।"
    }
  ] : [
    {
      title: "Reschedule Peak Smog Exposure Window",
      action: "Strictly avoid outdoor exposure between 6:00 AM – 9:30 AM and after 7:30 PM; defer non-urgent tasks.",
      why: `Intense nocturnal and dawn thermal inversion locks toxic particulate near breathing level (PM2.5: ${pm25} µg/m³, ~${whoRatio}x WHO limit).`,
      impact: "Significantly reduces acute toxic particulate inhalation."
    },
    {
      title: "Mandatory Sealed Transit Only",
      action: "Avoid two-wheelers, auto-rickshaws, and cycling; use underground metro or tightly sealed AC transit.",
      why: `Direct curbside exhaust contains toxic NO2, ultrafine soot, and benzene (current AQI ${aqi}).`,
      impact: "Can help filter toxic airborne particulate during necessary travel."
    },
    {
      title: "Mandatory N95 Respirator Fitting",
      action: "Press the metal nose clip firmly to ensure zero air gaps along cheeks and chin.",
      why: "A loose mask allows unfiltered toxic air to bypass the filter material completely.",
      impact: "Provides certified high-efficiency particulate air filtration."
    }
  ];

  const indoorAir = isHi ? [
    {
      title: "एयर प्यूरीफायर चालू रखें और दरवाजे सील करें",
      action: "प्यूरीफायर को ऑटो/मीडियम मोड पर लगातार चलाएं और दरवाजों के नीचे गीला तौलिया या सील लगाएं।",
      why: `बाहरी जहरीला PM2.5 (${pm25} µg/m³) खिड़कियों और दरवाजों की दरारों से घर में घुस आता है।`,
      impact: "कमरे के भीतर PM2.5 स्तर को बाहरी स्तर से कम रखने में सहायक।"
    },
    {
      title: "घर के अंदर अगरबत्ती या धुआं बिल्कुल न करें",
      action: "अगरबत्ती, धूपबत्ती, मोमबत्ती या तेल का भारी धुआं कमरे के अंदर पूरी तरह बंद रखें।",
      why: "बंद कमरे में अगरबत्ती जलाने से कैंसरकारक हाइड्रोकार्बन और जहर कई गुना बढ़ जाता है।",
      impact: "घर के भीतर अतिरिक्त जानलेवा धूल-कणों का निर्माण रोकता है।"
    },
    {
      title: "गुनगुने पानी से गरारे और चेहरा धोएं",
      action: "बाहर से आते ही गुनगुने पानी और नमक से गरारे करें और आंखों को साफ ठंडे पानी से धोएं।",
      why: "गले और श्वास नली में जमा जहरीला धुआं और कालिख तुरंत साफ हो जाती है।",
      impact: "गले की खराश, खांसी और आंखों की जलन में तुरंत राहत मिलती है।"
    }
  ] : [
    {
      title: "Continuous HEPA Air Purifier & Room Sealing",
      action: "Run HEPA purifiers continuously on auto/medium; use weather-stripping or rolled towels on door thresholds.",
      why: `Fine PM2.5 (${pm25} µg/m³) rapidly penetrates micro-gaps around doors and windows when atmospheric pressure drops.`,
      impact: "Helps maintain indoor PM2.5 substantially below hazardous outdoor levels."
    },
    {
      title: "Strict Zero Indoor Combustion Policy",
      action: "Zero incense sticks, dhoop, scented candles, or unventilated frying indoors.",
      why: "Burning incense in sealed rooms pushes indoor PM2.5 past 250 µg/m³ with cancer-causing VOCs.",
      impact: "Eliminates dangerous secondary indoor soot and benzene formation."
    },
    {
      title: "Emergency Saline Gargle & Nasal Rinse",
      action: "Gargle with warm saline water and splash water on face and eyes after returning from outdoors.",
      why: "Clears deposited coarse particulate and toxic soot from upper pharyngeal mucosa.",
      impact: "Mitigates acute throat irritation, coughing fits, and ocular burning."
    }
  ];

    const sustainableAlternatives = isHi ? [
      {
        title: "सार्वजनिक इलेक्ट्रिक मेट्रो का ही उपयोग करें",
        action: "अपनी कार या बाइक घर पर खड़ी रखें; केवल इलेक्ट्रिक मेट्रो या बस से यात्रा करें।",
        why: `गंभीर वायु गुणवत्ता (AQI ${aqi}) के दौरान निजी वाहनों का धुआं स्थिति को और जानलेवा बना देता है।`,
        impact: "पीक समय में व्यक्तिगत रूप से जहरीले धुएं के संपर्क में कमी लाने में सहायक।"
      },
      {
        title: "रेड लाइट पर इंजन तुरंत बंद करें",
        action: "सिग्नल पर 15 सेकंड से अधिक रुकते ही गाड़ी का इंजन तुरंत ऑफ करें।",
        why: `AQI ${aqi} और PM2.5 (${pm25} µg/m³) की गंभीर स्थिति में खड़ी गाड़ी का धुआं चौराहों पर जहरीला घेरा बना देता है।`,
        impact: "चौराहों पर सीधे जहरीले उत्सर्जन के संपर्क को कम करने में मददगार।"
      },
      {
        title: "कचरा या पत्तियां जलने की तुरंत रिपोर्ट करें",
        action: "सड़क किनारे कचरा या पत्तियां जलते देखें तो Sameer या नागरिक ऐप पर फोटो भेजें।",
        why: `कचरा जलने से निकलने वाले विषैले कण PM2.5 स्तर (${pm25} µg/m³) को स्थानीय स्तर पर कई गुना बढ़ा देते हैं।`,
        impact: "इलाके में गंभीर स्मॉग स्पाइक्स को रोकने में प्रभावी।"
      }
    ] : [
      {
        title: "Shift Entire Commute to Electric Metro",
        action: "Leave personal ICE cars and motorbikes parked; rely entirely on electric public rail.",
        why: `Under serious conditions (AQI ${aqi}, PM2.5 ${pm25} µg/m³), road-level combustion exacerbates particulate toxicity.`,
        impact: "May lower personal exposure during peak commute hours and help mitigate severe ambient particulate spikes."
      },
      {
        title: "Mandatory Engine Shutdown at Red Signals",
        action: "Turn off vehicle ignition whenever stopped longer than 15 seconds.",
        why: `Idling engines compound severe baseline pollution (AQI ${aqi}) with concentrated ultra-fine carbon black.`,
        impact: "Helps lower acute intersection toxic exposure during daily commute."
      },
      {
        title: "Report Open Waste & Biomass Burning Immediately",
        action: "Use citizen helpline apps (Sameer / MCD 311 / CPCB) to report trash or biomass fires.",
        why: `Open burning generates intense localized plumes of carcinogenic soot on top of high ambient PM2.5 (${pm25} µg/m³).`,
        impact: "Can help prevent localized PM2.5 spikes in residential zones."
      }
    ];

  return {
    risk_summary: riskSummary,
    risk_level: band,
    daily_routine: dailyRoutine,
    indoor_air: indoorAir,
    sustainable_alternatives: sustainableAlternatives,
    mask_guide: {
      recommended: isHi ? "N95 / FFP2 रेस्पिरेटर अनिवार्य" : "N95 / FFP2 Respirator Required",
      why: isHi
        ? `वर्तमान PM2.5 स्तर (${pm25} µg/m³) WHO सीमा से लगभग ${whoRatio}x गुना अधिक है। साधारण कपड़ा मास्क बारीक कणों को नहीं रोक सकता; केवल N95 ही सूक्ष्म जहरीले कणों को रोकता है।`
        : `Ambient PM2.5 level (${pm25} µg/m³) is approximately ${whoRatio}x the WHO 24-hr guideline (15 µg/m³). Certified N95 effectively captures fine toxic sub-micron particles.`
    },
    is_fallback: false,
    fallback_notice: null
  };
}
