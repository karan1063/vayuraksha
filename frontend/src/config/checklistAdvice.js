/**
 * Persona-Specific Action Plan Matrix
 * Keyed by: Persona ID x AQI Category (good, satisfactory, moderate, poor, very_poor, severe)
 * Rules:
 * - Every tip strictly under 12 words
 * - Covers mask type, windows/ventilation, outdoor activity, air purifier, hydration/diet, and persona-specific needs
 */

export const CHECKLIST_ADVICE = {
  daily_commuter: {
    good: {
      doEn: [
        "Enjoy open travel by walking or cycling.",
        "Keep car ventilation open for fresh air intake.",
        "Drink standard water during your commute."
      ],
      doHi: [
        "पैदल या साइकिल से खुली हवा में यात्रा करें।",
        "ताजी हवा के लिए गाड़ी की खिड़कियाँ खुली रखें।",
        "यात्रा के दौरान सामान्य पानी पिएं।"
      ],
      avoidEn: [
        "No mask needed in clean conditions.",
        "Do not leave vehicle idling in parking zones."
      ],
      avoidHi: [
        "साफ मौसम में मास्क की आवश्यकता नहीं है।",
        "पार्किंग में गाड़ी चालू न छोड़ें।"
      ]
    },
    satisfactory: {
      doEn: [
        "Commute normally via road or metro transit.",
        "Keep windows down during midday off-peak hours.",
        "Stay hydrated with citrus water."
      ],
      doHi: [
        "सड़क या मेट्रो से सामान्य यात्रा करें।",
        "दोपहर के समय खिड़कियाँ खोल सकते हैं।",
        "नींबू पानी पीकर हाइड्रेटेड रहें।"
      ],
      avoidEn: [
        "Avoid trailing directly behind smoking heavy diesels.",
        "Avoid unnecessary rush-hour engine idling."
      ],
      avoidHi: [
        "धुआं छोड़ते भारी वाहनों के ठीक पीछे न चलें।",
        "व्यस्त समय में बेवजह इंजन चालू न रखें।"
      ]
    },
    moderate: {
      doEn: [
        "Wear surgical mask if dust sensitive on roads.",
        "Set car AC to cabin internal recirculation mode.",
        "Prefer AC metro or closed bus routes.",
        "Rinse eyes and face right after reaching work."
      ],
      doHi: [
        "धूल से एलर्जी हो तो सर्जिकल मास्क पहनें।",
        "कार एसी को आंतरिक रीसर्कुलेशन मोड पर रखें।",
        "एसी मेट्रो या बंद बसों को प्राथमिकता दें।",
        "दफ्तर पहुँचते ही आँखें और चेहरा धोएं।"
      ],
      avoidEn: [
        "Avoid traveling during peak morning smoke hours.",
        "Avoid opening windows while stuck in traffic jams."
      ],
      avoidHi: [
        "सुबह अत्यधिक धुएँ वाले समय यात्रा से बचें।",
        "ट्रैफिक जाम में खिड़कियाँ न खोलें।"
      ]
    },
    poor: {
      doEn: [
        "Wear tight N95 mask during every outdoor commute.",
        "Run vehicle cabin HEPA air filter on high.",
        "Travel during midday when smog dispersion improves.",
        "Drink warm ginger water to soothe airway irritation."
      ],
      doHi: [
        "बाहरी यात्रा में फिट N95 मास्क अवश्य पहनें।",
        "गाड़ी का कैबिन एयर फिल्टर चालू रखें।",
        "दोपहर में यात्रा करें जब स्मॉग कम होता है।",
        "गले की सुरक्षा के लिए अदरक-गुड़ का सेवन करें।"
      ],
      avoidEn: [
        "Avoid open two-wheeler travel in rush hours.",
        "Avoid standing near dusty bus stops and intersections."
      ],
      avoidHi: [
        "पीक घंटों में खुले दोपहिया वाहन से बचें।",
        "धूल भरे बस स्टॉप या चौराहों पर खड़े न रहें।"
      ]
    },
    very_poor: {
      doEn: [
        "Wear sealed N95 or N99 mask without fail.",
        "Shift commute to work-from-home if employer allows.",
        "Keep car windows fully sealed with HEPA recirculation.",
        "Steam inhale right after returning home from transit."
      ],
      doHi: [
        "सील N95 या N99 मास्क पहनना अनिवार्य है।",
        "संभव हो तो वर्क-फ्रॉम-होम का विकल्प चुनें।",
        "गाड़ी के शीशे पूरी तरह बंद रखें।",
        "घर लौटते ही गर्म पानी की भाप लें।"
      ],
      avoidEn: [
        "Avoid bike or scooter commuting completely today.",
        "Avoid walking along heavy freight and highway corridors."
      ],
      avoidHi: [
        "आज बाइक या स्कूटर से यात्रा बिल्कुल न करें।",
        "हाईवे और भारी ट्रैफिक वाले रास्तों पर पैदल न चलें।"
      ]
    },
    severe: {
      doEn: [
        "Wear tight N99 respirator mask for emergency travel.",
        "Reschedule all non-critical travel and meetings.",
        "Keep cabin air filter on max recirculation.",
        "Wash eyes with clean saline upon reaching indoors."
      ],
      doHi: [
        "आपातकालीन यात्रा में टाइट N99 रेस्पिरेटर पहनें।",
        "सभी गैर-जरूरी यात्राएं और बैठकें टाल दें।",
        "कार में एयर प्यूरीफायर लगातार चलाएं।",
        "घर पहुँचकर आँखों को ठंडे साफ पानी से धोएं।"
      ],
      avoidEn: [
        "Avoid all outdoor travel; strictly stay inside.",
        "Avoid open auto-rickshaw or two-wheeler travel entirely."
      ],
      avoidHi: [
        "बाहर किसी भी तरह की यात्रा से पूरी तरह बचें।",
        "ऑटो या बाइक की खुली यात्रा बिल्कुल न करें।"
      ]
    }
  },

  family_with_toddlers: {
    good: {
      doEn: [
        "Take toddlers for morning park outdoor play.",
        "Open home windows for complete natural cross ventilation.",
        "Ensure normal toddler outdoor exploration."
      ],
      doHi: [
        "बच्चों को सुबह पार्क में खेलने ले जाएं।",
        "कमरे की खिड़कियाँ खुली रखकर ताजी हवा आने दें।",
        "बच्चों की सामान्य शारीरिक गतिविधियों को बढ़ावा दें।"
      ],
      avoidEn: [
        "No special air restrictions needed today.",
        "Avoid keeping nursery excessively stuffy."
      ],
      avoidHi: [
        "आज किसी विशेष प्रतिबंध की आवश्यकता नहीं है।",
        "कमरे को बेवजह बंद न रखें।"
      ]
    },
    satisfactory: {
      doEn: [
        "Let toddlers play outdoors in shaded garden areas.",
        "Ventilate home during afternoon sunny hours.",
        "Offer fresh seasonal fruit juices."
      ],
      doHi: [
        "बच्चों को बगीचे में खेलने दें।",
        "दोपहर की धूप में खिड़कियाँ खोलें।",
        "बच्चों को ताजे फलों का रस पिलाएं।"
      ],
      avoidEn: [
        "Avoid roadside strollers near morning diesel traffic.",
        "Avoid burning incense sticks inside closed nursery."
      ],
      avoidHi: [
        "सड़क किनारे सुबह बच्चों को स्ट्रॉलर में न घुमाएं।",
        "कमरे में अगरबत्ती या धूपबत्ती न जलाएं।"
      ]
    },
    moderate: {
      doEn: [
        "Move toddler playtime to well-ventilated indoor spaces.",
        "Open windows only between 1 PM and 3 PM.",
        "Wipe toys with damp cloth to remove fine dust.",
        "Give warm soups and maintain room hydration."
      ],
      doHi: [
        "बच्चों का खेल समय इनडोर कमरे में रखें।",
        "खिड़कियाँ केवल दोपहर 1 से 3 बजे ही खोलें।",
        "खिलौनों को गीले कपड़े से पोंछकर साफ रखें।",
        "गर्म सूप पिलाएं और कमरे में नमी बनाए रखें।"
      ],
      avoidEn: [
        "Avoid morning stroller walks before 10 AM.",
        "Avoid frying food indoors without exhaust running."
      ],
      avoidHi: [
        "सुबह 10 बजे से पहले बच्चों को बाहर न टहलाएं।",
        "बिना एग्जॉस्ट के घर में तला-भुना खाना न बनाएं।"
      ]
    },
    poor: {
      doEn: [
        "Run nursery HEPA air purifier continuously on auto.",
        "Seal door and window gaps with weather foam.",
        "Engage kids in indoor puzzles and creative games.",
        "Offer warm milk with turmeric before bedtime."
      ],
      doHi: [
        "बच्चों के कमरे में HEPA एयर प्यूरीफायर चालू रखें।",
        "खिड़कियों और दरवाजों के गैप को सील रखें।",
        "बच्चों को घर के अंदर रचनात्मक खेल खिलाएं।",
        "रात को हल्दी वाला गुनगुना दूध दें।"
      ],
      avoidEn: [
        "Avoid outdoor playground visits and school sports today.",
        "Avoid open windows during foggy morning inversion."
      ],
      avoidHi: [
        "पार्क या स्कूल के बाहरी खेलों से दूर रखें।",
        "सुबह के स्मॉग के समय खिड़कियाँ बिल्कुल न खोलें।"
      ]
    },
    very_poor: {
      doEn: [
        "Keep toddler strictly indoors inside sealed nursery.",
        "Run HEPA purifier with humidifier to ease dry airways.",
        "Fit child-size certified N95 mask if pediatrician approves.",
        "Keep pediatric bronchodilator on standby if prescribed."
      ],
      doHi: [
        "बच्चों को पूरी तरह सील कमरे के अंदर रखें।",
        "सूखी खाँसी से बचाव के लिए प्यूरीफायर संग ह्यूमिडिफायर चलाएं।",
        "जरूरी बाहर निकलने पर बाल-आकार का N95 मास्क लगाएं।",
        "डॉक्टर द्वारा सुझाई गई इनहेलर दवा पास रखें।"
      ],
      avoidEn: [
        "Avoid any outdoor strolls, balconies, or open patios.",
        "Avoid mosquito coils, incense, or harsh aerosol sprays."
      ],
      avoidHi: [
        "बालकनी या बाहर किसी भी खुली जगह पर न जाएं।",
        "मच्छर की अगरबत्ती या रूम फ्रेशनर का इस्तेमाल न करें।"
      ]
    },
    severe: {
      doEn: [
        "Create sealed clean air quarantine room with HEPA.",
        "Consult pediatrician immediately on breathing distress or cough.",
        "Feed warm fluids, jaggery, and honey frequently.",
        "Keep indoor air particulate below 15 ug/m3."
      ],
      doHi: [
        "घर में एक कमरा पूरी तरह सील कर प्यूरीफायर चलाएं।",
        "खाँसी या सांस फूलने पर तुरंत डॉक्टर से संपर्क करें।",
        "गर्म पानी, शहद और गुड़ का थोड़ा सेवन कराएं।",
        "कमरे की हवा में धूल कण न्यूनतम रखें।"
      ],
      avoidEn: [
        "Zero outdoor exposure; do not open exterior doors.",
        "Avoid dry sweeping that kicks up settled floor dust."
      ],
      avoidHi: [
        "बाहर बिल्कुल न जाएं; मुख्य दरवाजे बंद रखें।",
        "सूखी झाड़ू न लगाएं जिससे धूल हवा में उड़े।"
      ]
    }
  },

  elderly_at_home: {
    good: {
      doEn: [
        "Take regular brisk morning walk in nearby park.",
        "Open windows wide for fresh home air circulation.",
        "Engage in normal outdoor gardening activities."
      ],
      doHi: [
        "सुबह पार्क में नियमित सैर का आनंद लें।",
        "घर की खिड़कियाँ खोलकर ताजी हवा का संचार होने दें।",
        "बगीचे या बालकनी में सामान्य गतिविधियाँ करें।"
      ],
      avoidEn: [
        "No air restrictions; enjoy clean natural weather.",
        "Avoid skipping regular daily hydration."
      ],
      avoidHi: [
        "मौसम साफ है, बिना चिंता के दिनचर्या जारी रखें।",
        "पानी पीने में लापरवाही न करें।"
      ]
    },
    satisfactory: {
      doEn: [
        "Walk in greenery after sun rises around 8 AM.",
        "Aerate living room during warm sunny midday.",
        "Take prescribed blood pressure medications on time."
      ],
      doHi: [
        "सुबह 8 बजे धूप निकलने के बाद ही टहलें।",
        "दोपहर में घर की खिड़कियाँ थोड़ी देर खोलें।",
        "ब्लड प्रेशर और नियमित दवाएं समय पर लें।"
      ],
      avoidEn: [
        "Avoid walking along busy vehicular roadways.",
        "Avoid sudden temperature drops in early dawn."
      ],
      avoidHi: [
        "व्यस्त सड़कों के किनारे टहलने से बचें।",
        "भोर की अचानक ठंड से खुद को बचाएं।"
      ]
    },
    moderate: {
      doEn: [
        "Delay morning walks until bright afternoon sun appears.",
        "Practice deep breathing pranayama indoors in clean room.",
        "Keep pulse oximeter handy to verify SpO2.",
        "Sip warm herbal tulsi tea throughout the day."
      ],
      doHi: [
        "सुबह की सैर टालकर दोपहर की धूप में टहलें।",
        "कमरे के अंदर ही हल्का प्राणायाम करें।",
        "पल्स ऑक्सीमीटर से ऑक्सीजन स्तर पर नजर रखें।",
        "दिन भर गर्म तुलसी-अदरक की चाय पिएं।"
      ],
      avoidEn: [
        "Avoid early morning dawn walks before sunrise.",
        "Avoid sweeping dust without a wet mop."
      ],
      avoidHi: [
        "सूरज उगने से पहले भोर में बाहर टहलने न निकलें।",
        "सूखी झाड़ू लगाने की जगह गीले पोछे का प्रयोग करें।"
      ]
    },
    poor: {
      doEn: [
        "Substitute outdoor walking with indoor corridor pacing.",
        "Run bedroom HEPA air purifier 24 hours.",
        "Wear snug N95 mask if visiting clinic or market.",
        "Inhale warm steam before sleeping to clear throat."
      ],
      doHi: [
        "बाहर सैर के बजाय घर के बरामदे में ही चलें।",
        "शयनकक्ष में HEPA एयर प्यूरीफायर लगातार चलाएं।",
        "बाहर जाने पर N95 मास्क कसकर पहनें।",
        "सोने से पहले गर्म पानी की भाप लें।"
      ],
      avoidEn: [
        "Avoid all morning walks; winter air traps toxins.",
        "Avoid cold drinks or chilled refrigerated food."
      ],
      avoidHi: [
        "सुबह टहलने बिल्कुल न जाएं; स्मॉग फेफड़ों को नुकसान पहुंचाता है।",
        "ठंडा पानी या फ्रिज का खाना खाने से बचें।"
      ]
    },
    very_poor: {
      doEn: [
        "Strictly remain indoors inside purified clean room.",
        "Keep emergency inhalers and oxygen nebulizer within reach.",
        "Seal windows and run humidifier to prevent airway dryness.",
        "Consult pulmonologist if chest tightness or wheezing occurs."
      ],
      doHi: [
        "कमरे में बंद रहें और प्यूरीफायर लगातार चलाएं।",
        "इनहेलर या जरूरी दवाइयाँ हमेशा पास रखें।",
        "हवा में नमी के लिए ह्यूमिडिफायर का उपयोग करें।",
        "सीने में जकड़न होने पर तुरंत डॉक्टर को दिखाएं।"
      ],
      avoidEn: [
        "Avoid stepping onto balcony or terrace during smog peaks.",
        "Avoid burning mosquito repellent coils or agarbatti indoors."
      ],
      avoidHi: [
        "स्मॉग के समय बालकनी या छत पर न जाएं।",
        "कमरे में मच्छर अगरबत्ती या धुआं पैदा करने वाली चीजें न जलाएं।"
      ]
    },
    severe: {
      doEn: [
        "Maintain strict room quarantine with continuous HEPA filtering.",
        "Wear medical N99 respirator if opening front door.",
        "Monitor blood oxygen saturation level 3 times daily.",
        "Drink warm ginger-honey water every 2 hours."
      ],
      doHi: [
        "कमरा बंद रखें और एयर प्यूरीफायर उच्चतम स्तर पर चलाएं।",
        "दरवाजा खोलते समय भी N99 मास्क पहनें।",
        "दिन में 3 बार ऑक्सीजन लेवल (SpO2) जांचें।",
        "हर 2 घंटे में गुनगुना पानी या काढ़ा पिएं।"
      ],
      avoidEn: [
        "Zero outdoor exposure; keep windows bolted shut.",
        "Avoid any physical exertion or heavy household chores."
      ],
      avoidHi: [
        "बाहर बिल्कुल कदम न रखें; खिड़कियाँ बंद रखें।",
        "थका देने वाले घरेलू कामों से पूरी तरह परहेज करें।"
      ]
    }
  },

  student: {
    good: {
      doEn: [
        "Play outdoor campus sports like football or cricket.",
        "Study in campus green zones with fresh airflow.",
        "Maintain healthy hydration with water bottle."
      ],
      doHi: [
        "मैदान में फुटबॉल, क्रिकेट आदि खेल खेलें।",
        "कैंपस के हरे-भरे पेड़ों के नीचे पढ़ाई करें।",
        "भरपूर पानी पीकर खुद को तरोताजा रखें।"
      ],
      avoidEn: [
        "No limitations on sports or physical training today.",
        "Avoid littering sports grounds."
      ],
      avoidHi: [
        "आज खेलकूद पर कोई रोक नहीं है।",
        "खेल के मैदान में कचरा न फैलाएं।"
      ]
    },
    satisfactory: {
      doEn: [
        "Attend classes and outdoor practical sessions normally.",
        "Ventilate hostel room during afternoon sunny hours.",
        "Stay energized with fresh fruits."
      ],
      doHi: [
        "क्लास और बाहरी गतिविधियों में सामान्य रूप से भाग लें।",
        "दोपहर की धूप में हॉस्टल का कमरा खुला रखें।",
        "ताजे फल खाकर ऊर्जावान बने रहें।"
      ],
      avoidEn: [
        "Avoid studying next to smoking campus generators.",
        "Avoid skipping afternoon hydration."
      ],
      avoidHi: [
        "चलते हुए जनरेटर के पास बैठकर न पढ़ें।",
        "पानी पीने में कमी न करें।"
      ]
    },
    moderate: {
      doEn: [
        "Shift vigorous athletics to indoor sports complex.",
        "Study inside air-conditioned or filtered library halls.",
        "Wash face after cycling across campus roads.",
        "Wear surgical mask in crowded transit corridors."
      ],
      doHi: [
        "भारी खेलकूद इनडोर स्पोर्ट्स हॉल में करें।",
        "लाइब्रेरी के एयर-कूल्ड हॉल में बैठकर पढ़ाई करें।",
        "साइकिल चलाने के बाद चेहरा अच्छी तरह धोएं।",
        "भीड़भाड़ वाली बसों में सर्जिकल मास्क लगाएं।"
      ],
      avoidEn: [
        "Avoid intense outdoor cardio during early mornings.",
        "Avoid sitting near traffic entry gates of campus."
      ],
      avoidHi: [
        "सुबह जल्दी तेज दौड़ने या भारी कसरत से बचें।",
        "कैंपस के मुख्य ट्रैफिक गेट के पास न बैठें।"
      ]
    },
    poor: {
      doEn: [
        "Wear snug N95 mask while walking to lectures.",
        "Study inside centralized library with air filtration.",
        "Replace outdoor running with indoor yoga and stretches.",
        "Keep water bottle full; sip warm fluids frequently."
      ],
      doHi: [
        "क्लास जाते समय चेहरे पर N95 मास्क लगाएं।",
        "लाइब्रेरी के स्वच्छ वातावरण में अध्ययन करें।",
        "दौड़ने की जगह कमरे में योग और स्ट्रेचिंग करें।",
        "गर्म पानी की बोतल साथ रखें और बार-बार पिएं।"
      ],
      avoidEn: [
        "Avoid all outdoor team sports like football or marathon.",
        "Avoid riding bikes without eye and mouth protection."
      ],
      avoidHi: [
        "मैदान में फुटबॉल, दौड़ या क्रिकेट खेलने से बचें।",
        "बिना चश्मे और मास्क के खुली बाइक न चलाएं।"
      ]
    },
    very_poor: {
      doEn: [
        "Wear tight N95 mask during every campus transit.",
        "Request online lecture streaming from professors if possible.",
        "Keep hostel windows firmly closed with door seal.",
        "Take warm steam inhalation after evening classes."
      ],
      doHi: [
        "कैंपस में आते-जाते समय टाइट N95 मास्क पहनें।",
        "संभव हो तो ऑनलाइन क्लास की मांग करें।",
        "हॉस्टल के कमरे की खिड़की और दरवाजे बंद रखें।",
        "शाम को पढ़ाई के बाद गर्म पानी की भाप लें।"
      ],
      avoidEn: [
        "Avoid hanging out outdoors in food courts and lawns.",
        "Avoid early morning cycling or jogging sessions."
      ],
      avoidHi: [
        "कैंपस के खुले लॉन या कैंटीन में देर तक न बैठें।",
        "सुबह जल्दी दौड़ने या साइकिल चलाने से पूरी तरह बचें।"
      ]
    },
    severe: {
      doEn: [
        "Wear sealed N99 respirator mask for mandatory exams.",
        "Stay confined inside air-filtered library or closed room.",
        "Sip herbal green tea with honey throughout study hours.",
        "Rinse eyes with sterile drops after outdoor exposure."
      ],
      doHi: [
        "जरूरी परीक्षा के लिए जाते समय N99 मास्क पहनें।",
        "फिल्टर्ड लाइब्रेरी या बंद कमरे में ही अध्ययन करें।",
        "पढ़ाई के दौरान गर्म हर्बल चाय या काढ़ा पिएं।",
        "आँखों में जलन हो तो गुलाबजल या आई ड्रॉप्स डालें।"
      ],
      avoidEn: [
        "Zero outdoor physical sports or festival gatherings.",
        "Avoid opening dormitory windows even for an hour."
      ],
      avoidHi: [
        "बाहरी खेल या उत्सवों में बिल्कुल भाग न लें।",
        "हॉस्टल की खिड़कियाँ एक घंटे के लिए भी न खोलें।"
      ]
    }
  },

  outdoor_worker: {
    good: {
      doEn: [
        "Perform field work and deliveries comfortably in daylight.",
        "Take advantage of clear air for structural outdoor jobs.",
        "Drink regular fresh water on duty."
      ],
      doHi: [
        "दिन में डिलीवरी या फील्ड वर्क आराम से करें।",
        "मौसम साफ है, निर्माण और मरम्मत कार्य पूरा करें।",
        "ड्यूटी के दौरान पर्याप्त पानी पिएं।"
      ],
      avoidEn: [
        "No respirator required in clean air index.",
        "Avoid leaving trash uncovered."
      ],
      avoidHi: [
        "मास्क की आवश्यकता नहीं है।",
        "कार्यस्थल पर कचरा खुला न छोड़ें।"
      ]
    },
    satisfactory: {
      doEn: [
        "Wear light dust bandana or cap while working roads.",
        "Take shaded rest breaks during noon heat.",
        "Stay hydrated with electral or lemon water."
      ],
      doHi: [
        "सड़क पर काम करते समय सिर और मुंह पर सूती कपड़ा रखें।",
        "दोपहर में छायादार जगह पर थोड़ा विश्राम करें।",
        "नींबू पानी या ओआरएस पीकर पसीना संतुलन बनाए रखें।"
      ],
      avoidEn: [
        "Avoid standing in diesel generator exhaust plumes.",
        "Avoid skipping water intervals on long delivery shifts."
      ],
      avoidHi: [
        "डीजल जनरेटर के धुएँ के सीधे संपर्क में न आएं।",
        "डिलीवरी के दौरान लंबे समय तक प्यासे न रहें।"
      ]
    },
    moderate: {
      doEn: [
        "Wear dual-strap surgical or particulate mask on duty.",
        "Take 10-minute rest breaks inside air-conditioned shops.",
        "Wear safety goggles to shield eyes from grit.",
        "Rinse mouth and nose during shift breaks."
      ],
      doHi: [
        "ड्यूटी के दौरान दोहरे पट्टे वाला मास्क पहनें।",
        "हर 2 घंटे में किसी दुकान के अंदर 10 मिनट रुकें।",
        "धूल से आँखों के बचाव के लिए चश्मा पहनें।",
        "ब्रेक के दौरान कुल्ला करके नाक-मुंह साफ करें।"
      ],
      avoidEn: [
        "Avoid dry concrete cutting without water suppression.",
        "Avoid eating uncovered roadside food during traffic."
      ],
      avoidHi: [
        "बिना पानी छिड़के सूखी धूल या सीमेंट कटाई न करें।",
        "सड़क किनारे खुला खाना खाने से बचें।"
      ]
    },
    poor: {
      doEn: [
        "Wear certified N95 mask with tight nose wire seal.",
        "Rotate shift duties with co-workers to lower exposure.",
        "Drink 3-4 liters of water with jaggery to clear throat.",
        "Wash face and arms with soap right after shift ends."
      ],
      doHi: [
        "नाक पर कसकर फिट होने वाला N95 मास्क पहनें।",
        "साथी कर्मचारियों के साथ ड्यूटी बदलकर बाहर समय घटाएं।",
        "गला साफ रखने के लिए 3-4 लीटर पानी व गुड़ खाएं।",
        "काम खत्म होते ही हाथ-मुंह साबुन से धोएं।"
      ],
      avoidEn: [
        "Avoid working without continuous mask seal on roads.",
        "Avoid burning garbage or leaves to stay warm."
      ],
      avoidHi: [
        "सड़क पर बिना मास्क के एक मिनट भी काम न करें।",
        "कचरा, प्लास्टिक या पत्तियां जलाकर हाथ न सेकें।"
      ]
    },
    very_poor: {
      doEn: [
        "Wear valved N95 or N99 respirator mask for heavy exertion.",
        "Cap continuous outdoor shift time to maximum 3-4 hours.",
        "Rest in sealed indoor break rooms with air purifier.",
        "Consume tulsi-ginger herbal brew to combat toxic inflammation."
      ],
      doHi: [
        "कठिन मेहनत के दौरान वॉल्व वाला N95 या N99 रेस्पिरेटर लगाएं।",
        "लगातार बाहर काम करने का समय 3-4 घंटे तक सीमित करें।",
        "विश्राम के लिए प्यूरीफायर वाले बंद कमरे में बैठें।",
        "तुलसी-अदरक का काढ़ा पीकर फेफड़ों को राहत दें।"
      ],
      avoidEn: [
        "Avoid working overtime shifts during hazardous smog alerts.",
        "Avoid tobacco smoking which compounds airway toxic load."
      ],
      avoidHi: [
        "गंभीर स्मॉग के दौरान अतिरिक्त ओवर-टाइम काम से बचें।",
        "बीड़ी या सिगरेट न पिएं, यह फेफड़ों को दोगुना नुकसान पहुंचाती है।"
      ]
    },
    severe: {
      doEn: [
        "Wear industrial N99 respirator with silicone face seal.",
        "Demand employer-provided indoor relief stations and clean air.",
        "Report severe chest tightness or dizziness to site medic.",
        "Take hot shower and thorough steam inhalation after shift."
      ],
      doHi: [
        "सिलिकॉन सील वाला औद्योगिक N99 रेस्पिरेटर पहनें।",
        "कंपनी से इनडोर रेस्ट स्टेशन और साफ हवा की मांग करें।",
        "सीने में दर्द या चक्कर आने पर तुरंत डॉक्टर को दिखाएं।",
        "ड्यूटी के बाद गर्म पानी से नहाएं और भाप लें।"
      ],
      avoidEn: [
        "Avoid all non-essential outdoor physical tasks today.",
        "Do not work without continuous respirator protection."
      ],
      avoidHi: [
        "आज के दिन गैर-जरूरी बाहरी काम बिल्कुल न करें।",
        "बिना रेस्पिरेटर मास्क के बाहर काम करना जानलेवा हो सकता है।"
      ]
    }
  }
};
