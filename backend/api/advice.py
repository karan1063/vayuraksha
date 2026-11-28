import os
import logging
from typing import Dict, Any, List, Optional, Literal, Union
from pydantic import BaseModel, Field, ValidationError
import sys
from pathlib import Path

# Add backend directory to sys.path so we can import llm
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from llm import generate_json

logger = logging.getLogger(__name__)

# --- Pydantic Schema Definitions ---

class RoutineItem(BaseModel):
    title: str = Field(default="Health Protection", description="Short action-led headline (max 8 words)")
    action: str = Field(default="Take precautions", description="Actionable step for the user")
    why: str = Field(default="", description="Cites provided live pollution data and WHO guidelines")
    impact: str = Field(default="", description="Quantified or clearly described benefit")
    when: Optional[str] = Field(default=None, description="Optional time window (e.g. 11:30 AM - 4 PM)")
    impact_level: Optional[Literal["low", "medium", "high"]] = Field(default="medium", description="Optional impact level: low, medium, or high")
    icon: Optional[str] = Field(default=None, description="Optional icon name from: clock, bus, home, wind, filter, plant, mask, sun, leaf")

class MaskGuide(BaseModel):
    recommended: Union[str, bool] = Field(default="Not Required", description="Recommendation status or mask type")
    why: str = Field(default="", description="Reasoning referencing live particulate levels")

class AdviceResponse(BaseModel):
    risk_summary: str = Field(default="Follow air quality advisories.", description="One line risk summary for this persona")
    risk_level: Literal["good", "moderate", "unhealthy_sensitive", "unhealthy", "very_unhealthy", "hazardous"]
    daily_routine: List[RoutineItem] = Field(..., min_length=3, max_length=5)
    indoor_air: List[RoutineItem] = Field(..., min_length=3, max_length=5)
    sustainable_alternatives: List[RoutineItem] = Field(..., min_length=3, max_length=5)
    mask_guide: MaskGuide

# --- Helper to determine AQI Band ---

def get_aqi_band(aqi: Optional[int]) -> str:
    if aqi is None:
        return "unhealthy_sensitive"
    if aqi <= 50:
        return "good"
    elif aqi <= 100:
        return "moderate"
    elif aqi <= 150:
        return "unhealthy_sensitive"
    elif aqi <= 200:
        return "unhealthy"
    elif aqi <= 300:
        return "very_unhealthy"
    else:
        return "hazardous"

# --- High Quality Fallback Advice Engine ---

def generate_fallback_advice(
    aqi_data: Dict[str, Any],
    persona: str,
    language: str = "en"
) -> Dict[str, Any]:
    """
    Deterministic rule-based fallback advice based on live AQI and WHO standards.
    Clearly labeled 'Basic advice (AI unavailable)'.
    """
    aqi = aqi_data.get("aqi") or 150
    pm25 = aqi_data.get("pm25")
    pm10 = aqi_data.get("pm10")
    band = get_aqi_band(aqi)
    is_hi = (language == "hi")

    # Ratio calculation against WHO 24-hr guideline (PM2.5: 15 µg/m³, PM10: 45 µg/m³)
    pm25_who_ratio = round(pm25 / 15.0, 1) if pm25 else round(aqi / 25.0, 1)
    pm25_str = f"{pm25} µg/m³" if pm25 is not None else f"AQI {aqi}"
    pm10_str = f"{pm10} µg/m³" if pm10 is not None else "45 µg/m³"

    mask_rec = "N95 / FFP2 Respirator" if aqi > 100 else ("Cloth Mask Optional" if aqi > 50 else "Not Required")
    if is_hi:
        mask_rec_text = "N95 या FFP2 मास्क आवश्यक" if aqi > 100 else ("साधारण मास्क" if aqi > 50 else "मास्क की आवश्यकता नहीं")
    else:
        mask_rec_text = mask_rec

    mask_why = (
        f"वर्तमान PM2.5 स्तर {pm25_str} है, जो WHO की सीमा (15 µg/m³) से लगभग {pm25_who_ratio}x गुना अधिक है (AQI {aqi})।"
        if is_hi else
        f"Current PM2.5 level is {pm25_str}, approximately {pm25_who_ratio}x the WHO 24-hour guideline of 15 µg/m³ (AQI {aqi})."
    )

    if is_hi:
        if band == "good":
            risk_summary = f"{persona.replace('_', ' ').capitalize()} के लिए वर्तमान हवा स्वच्छ और सुरक्षित है (AQI {aqi})।"
            routine = [
                RoutineItem(
                    title="खुली हवा में व्यायाम व खेलकूद",
                    action="पार्क में दौड़ें, साइकिल चलाएं या बच्चों के साथ खेलें। समय की कोई पाबंदी नहीं है।",
                    why=f"हवा में PM2.5 मात्र {pm25_str} है (WHO सीमा 15 µg/m³ के भीतर; AQI {aqi})। गहरी सांस लेना सुरक्षित और लाभदायक है।",
                    impact=f"AQI {aqi} पर प्राकृतिक रूप से फेफड़ों की कार्यक्षमता और ऑक्सीजन स्तर को बढ़ाने में सहायक।"
                ),
                RoutineItem(
                    title="प्राकृतिक वेंटिलेशन का पूरा लाभ लें",
                    action="घर और ऑफिस के खिड़की-दरवाजे दिनभर खुले रखें ताकि ताजी हवा का संचार बना रहे।",
                    why=f"वर्तमान AQI {aqi} है और PM2.5 {pm25_str} है; बाहरी हवा बंद कमरों की तुलना में शुद्ध है।",
                    impact=f"कमरों के भीतर ताजी हवा का संचार बनाए रखने और इनडोर PM2.5 को {pm25_str} के सुरक्षित स्तर पर रखने में मददगार।"
                ),
                RoutineItem(
                    title="सक्रिय व हरित आवागमन (पैदल/साइकिल)",
                    action="पास के कामों के लिए पैदल चलें या साइकिल का उपयोग करें।",
                    why=f"वर्तमान AQI {aqi} और PM2.5 {pm25_str} पर प्रदूषण का स्तर बहुत कम है, जिससे पैदल या साइकिल चलना सुरक्षित है।",
                    impact=f"AQI {aqi} पर सुबह के समय सक्रिय रहकर स्थानीय वाहन धुएं से बचाव में सहायक।"
                )
            ]
            indoor = [
                RoutineItem(
                    title="एयर प्यूरीफायर बंद रखें (बिजली बचत)",
                    action="इलेक्ट्रिक HEPA प्यूरीफायर को स्टैंडबाय पर रखें, इसे चलाने की आवश्यकता नहीं है।",
                    why=f"बाहरी PM2.5 मात्र {pm25_str} है (WHO सीमा 15 µg/m³; AQI {aqi})। हवा शुद्ध होने से प्यूरीफायर की जरूरत नहीं है।",
                    impact=f"बाहरी PM2.5 {pm25_str} रहने तक बिजली की बचत और फिल्टर की उम्र बढ़ाने में सहायक।"
                ),
                RoutineItem(
                    title="धूप और प्राकृतिक हवा का क्रॉस-ड्राफ्ट",
                    action="आमने-सामने की खिड़कियां खोलें ताकि कमरों से नमी और सीलन बाहर निकल जाए।",
                    why=f"हवा का स्तर AQI {aqi} और PM2.5 {pm25_str} पर स्वच्छ है; प्राकृतिक हवा कमरों से एलर्जेंस को बाहर करती है।",
                    impact=f"AQI {aqi} पर कमरे से सीलन और गंध को स्वाभाविक रूप से दूर करने में मददगार।"
                ),
                RoutineItem(
                    title="घरेलू पौधों को धूप दिखाएं",
                    action="इंडोर पौधों (स्नेक प्लांट, एरेका पाम) को पानी दें और खिड़की के पास धूप में रखें।",
                    why=f"बाहरी हवा AQI {aqi} और PM2.5 {pm25_str} पर सुरक्षित है; पौधे प्राकृतिक नमी का संतुलन बनाए रखते हैं।",
                    impact=f"PM2.5 {pm25_str} स्तर पर कमरे में प्राकृतिक नमी संतुलन बनाए रखकर श्वसन आराम देने में सहायक।"
                )
            ]
            sustainable = [
                RoutineItem(
                    title="नीले आसमान को बनाए रखने में सहयोग करें",
                    action="छोटे कामों के लिए निजी कार निकालने के बजाय पैदल चलें या मेट्रो चुनें।",
                    why=f"शहर का AQI {aqi} और PM2.5 {pm25_str} पर स्वच्छ है; सामूहिक संयम हवा को आगे भी साफ रखने में मदद करता है।",
                    impact=f"AQI {aqi} के स्वच्छ स्तर को बनाए रखने और पीक आवर्स में वाहन धुएं के संचय को रोकने में सहायक।"
                ),
                RoutineItem(
                    title="पौधारोपण और हरियाली की देखभाल",
                    action="घर के बाहर या बालकनी में छायादार व धूल सोखने वाले पौधे लगाएं।",
                    why=f"स्थानीय AQI {aqi} और PM2.5 {pm25_str} पर है; घने पत्ते भविष्य के प्रदूषण को रोकने के लिए प्राकृतिक फिल्टर का काम करते हैं।",
                    impact=f"PM10 ({pm10_str}) धूल के कणों को घर में आने से रोकने में मददगार।"
                ),
                RoutineItem(
                    title="सूखे पत्तों की खाद बनाएं",
                    action="बगीचे के पत्तों और कचरे को कभी न जलाएं, कंपोस्ट गड्ढे में डालें।",
                    why=f"पत्तियां जलाने से निकलने वाला धुआं साफ हवा (AQI {aqi}, PM2.5 {pm25_str}) में हानिकारक कणों को बढ़ा देता है।",
                    impact=f"धुएं से निकलने वाले अचानक PM2.5 स्पाइक्स को पड़ोस में फैलने से रोकने में सहायक जब AQI {aqi} है।"
                )
            ]
        elif band in ["moderate", "unhealthy_sensitive"]:
            risk_summary = f"{persona.replace('_', ' ').capitalize()} के लिए वर्तमान वायु गुणवत्ता '{band}' स्तर पर है (AQI {aqi})।"
            routine = [
                RoutineItem(
                    title="व्यायाम का समय दोपहर या धूप में रखें",
                    action="सुबह 6 से 8:30 बजे की धुंध से बचें; व्यायाम दोपहर 11:30 से 3:30 बजे के बीच धूप में करें।",
                    why=f"सुबह हल्की धुंध अक्सर जमीन के पास जमा रह सकती है (PM2.5: {pm25_str}, AQI {aqi})। दोपहर की धूप में प्रदूषण बिखर जाता है।",
                    impact=f"व्यायाम के दौरान फेफड़ों पर प्रदूषण के असर को कम करने में सहायक जब PM2.5 {pm25_str} है।"
                ),
                RoutineItem(
                    title="सड़क किनारे यात्रा में सावधानी बरतें",
                    action="गाड़ी का एसी रीसर्क्युलेशन मोड पर रखें; खुले ऑटो के बजाय मेट्रो या बंद वाहन चुनें।",
                    why=f"व्यस्त समय में सड़क किनारे NO2 और वाहनों का धुआं अधिक रहता है (वर्तमान AQI {aqi}, PM2.5 {pm25_str})।",
                    impact=f"सड़क किनारे सीधे ट्रैफिक धुएं से बचाव में मददगार जब AQI {aqi} है।"
                ),
                RoutineItem(
                    title="संवेदनशील समूह बाहरी मेहनत सीमित करें",
                    action="बच्चे, बुजुर्ग और सांस के मरीज बाहर भारी मेहनत वाले खेलकूद सीमित रखें और पानी पीते रहें।",
                    why=f"वर्तमान PM2.5 स्तर {pm25_str} है (WHO सीमा 15 µg/m³ से {pm25_who_ratio}x गुना; AQI {aqi})।",
                    impact=f"संवेदनशील लोगों में PM2.5 स्तर ({pm25_str}) के कारण सांस फूलने के जोखिम को कम करने में सहायक।"
                )
            ]
            indoor = [
                RoutineItem(
                    title="एयर प्यूरीफायर को ऑटो मोड पर चलाएं",
                    action="कमरे में HEPA प्यूरीफायर को ऑटो मोड पर चलाएं ताकि अंदर की हवा स्वच्छ बनी रहे।",
                    why=f"बाहरी PM2.5 स्तर {pm25_str} है ({pm25_who_ratio}x WHO सीमा; AQI {aqi}); प्यूरीफायर अंदर आए कणों को फिल्टर करता है।",
                    impact=f"कमरे के भीतर PM2.5 स्तर को बाहरी {pm25_str} स्तर की तुलना में कम रखने में सहायक।"
                ),
                RoutineItem(
                    title="घर में अगरबत्ती या धुआं करने से बचें",
                    action="कमरे में अगरबत्ती, धूप या मोमबत्ती न जलाएं और खाना बनाते समय एग्जॉस्ट फैन चलाएं।",
                    why=f"बाहरी AQI {aqi} (PM2.5 {pm25_str}) पर होने के कारण घर के अंदर धुआं करने से हवा में अतिरिक्त महीन कण बढ़ जाते हैं।",
                    impact=f"घर के बंद कमरों में अतिरिक्त कालिख और महीन कणों के जमाव को रोकने में सहायक जब PM2.5 {pm25_str} है।"
                ),
                RoutineItem(
                    title="दोपहर में संक्षिप्त वेंटिलेशन",
                    action="दोपहर 1 से 2:30 बजे के बीच केवल 15 मिनट के लिए खिड़की खोलें जब तेज धूप खिली हो।",
                    why=f"दोपहर में धूप निकलने से अक्सर जमीन के पास प्रदूषण घनत्व कम होता है (AQI {aqi}, PM2.5 {pm25_str})।",
                    impact=f"पीक प्रदूषण से बचते हुए दोपहर में बासी हवा को बदलने में सहायक जब AQI {aqi} है।"
                )
            ]
            sustainable = [
                RoutineItem(
                    title="कारपूल या सार्वजनिक परिवहन अपनाएं",
                    action="रोजाना ऑफिस के लिए कारपूलिंग करें या 2-3 दिन मेट्रो से यात्रा करें।",
                    why=f"वर्तमान AQI {aqi} (PM2.5 {pm25_str}, WHO से ~{pm25_who_ratio}x) है; निजी गाड़ियां कम करने से हवा गंभीर श्रेणी में जाने से बचती है।",
                    impact=f"पीक आवर्स में ट्रैफिक कॉरिडोर पर PM2.5 ({pm25_str}) के संचय को घटाने में सहायक।"
                ),
                RoutineItem(
                    title="ट्रैफिक सिग्नल पर इंजन बंद करें",
                    action="15 सेकंड से अधिक के रेड लाइट पर गाड़ी का इंजन तुरंत ऑफ करें।",
                    why=f"AQI {aqi} (PM2.5 {pm25_str}) पर आइडलिंग के दौरान गाड़ियां अधिक धुएं और गैसों का उत्सर्जन करती हैं।",
                    impact=f"लाल बत्ती पर खड़े रहने वाले यात्रियों के PM2.5 ({pm25_str}) एक्सपोजर को कम करने में सहायक।"
                ),
                RoutineItem(
                    title="धूल नियंत्रण हेतु पानी का छिड़काव",
                    action="घर के सामने या रास्ते की कच्ची जमीन पर हल्का पानी छिड़कें।",
                    why=f"हवा में PM10 स्तर {pm10_str} है (WHO सीमा 45 µg/m³; AQI {aqi}); पानी छिड़कने से धूल हवा में उड़ने से रुकती है।",
                    impact=f"सड़क किनारे चलने वालों के लिए PM10 ({pm10_str}) धूल को जमीन पर दबाने में मददगार।"
                )
            ]
        else:
            # AQI >= 151: Strict safety rules (No outdoor exercise, No midday outdoor activities, No opening windows)
            risk_summary = f"{persona.replace('_', ' ').capitalize()} के लिए वर्तमान वायु गुणवत्ता गंभीर स्मॉग स्तर पर है (AQI {aqi})।"
            routine = [
                RoutineItem(
                    title="घर के भीतर रहें और बाहरी व्यायाम से बचें",
                    action="सभी बाहरी व्यायाम, सैर और खेलकूद बंद रखें। वर्कआउट घर के अंदर ही करें और बाहर निकलने से बचें।",
                    why=f"वर्तमान AQI {aqi} और PM2.5 {pm25_str} है (WHO सीमा 15 µg/m³ से लगभग {pm25_who_ratio}x गुना)। इस स्तर पर बाहर व्यायाम फेफड़ों पर असर डालता है।",
                    impact=f"पीक स्मॉग में PM2.5 ({pm25_str}) कणों के सीधे इनहेलेशन से बचाव में मददगार।"
                ),
                RoutineItem(
                    title="आवश्यक आवागमन हेतु N95 रेस्पिरेटर की सलाह",
                    action="यदि बाहर निकलना बहुत जरूरी हो तो केवल टाइट-फिटिंग N95/FFP2 मास्क पहनकर ही निकलें और बंद वाहन चुनें।",
                    why=f"सड़क पर PM2.5 स्तर {pm25_str} और AQI {aqi} है (WHO से {pm25_who_ratio}x)। साधारण कपड़ा मास्क इतने बारीक PM2.5 कणों को प्रभावी रूप से नहीं रोक पाता।",
                    impact=f"फेफड़ों तक पहुंचने वाले अति-सूक्ष्म PM2.5 ({pm25_str}) कणों को घटाने में सहायक।"
                ),
                RoutineItem(
                    title="काम व गतिविधियां इनडोर रखें",
                    action="काम, पढ़ाई और जरूरी गतिविधियां घर के भीतर ही करें। सभी गैर-जरूरी बाहरी आवाजाही को टालें।",
                    why=f"वर्तमान AQI {aqi} (PM2.5 {pm25_str}, WHO से {pm25_who_ratio}x) के स्तर पर लंबे समय तक बाहर रहने से श्वसन तंत्र पर तनाव पड़ता है।",
                    impact=f"गंभीर स्मॉग (AQI {aqi}, PM2.5 {pm25_str}) में अनावश्यक बाहरी सांस लेने से फेफड़ों पर पड़ने वाले तनाव को कम करने में सहायक।"
                )
            ]
            indoor = [
                RoutineItem(
                    title="HEPA एयर प्यूरीफायर चालू रखें और कमरे सील करें",
                    action="कमरे के खिड़की-दरवाजे बंद रखकर एयर प्यूरीफायर को लगातार चलाएं और दरवाजों की दरारों को सील करें।",
                    why=f"बाहरी PM2.5 स्तर {pm25_str} है ({pm25_who_ratio}x WHO सीमा; AQI {aqi})। प्यूरीफायर कमरे की हवा को सुरक्षित रखता है।",
                    impact=f"कमरे के भीतर PM2.5 स्तर को बाहरी {pm25_str} स्तर की तुलना में कम रखने में सहायक।"
                ),
                RoutineItem(
                    title="अगरबत्ती और धुआं करने से बचें",
                    action="घर के भीतर अगरबत्ती, धूप या मोमबत्ती न जलाएं और खाना बनाते समय एग्जॉस्ट चलाएं।",
                    why=f"बाहरी हवा पहले से गंभीर (AQI {aqi}, PM2.5 {pm25_str}) है, घर के अंदर धुआं करने से प्रदूषण तुरंत अत्यधिक स्तर तक बढ़ जाता है।",
                    impact=f"कमरे में अतिरिक्त कालिख के निर्माण को रोकने में सहायक जब बाहरी PM2.5 {pm25_str} है।"
                ),
                RoutineItem(
                    title="खिड़कियां पूरी तरह बंद रखें (खोलने से बचें)",
                    action="दिन या रात में खिड़कियां व बालकनी के दरवाजे पूरी तरह बंद रखें। ताजी हवा के नाम पर खिड़कियां बिल्कुल न खोलें।",
                    why=f"बाहरी हवा अत्यधिक दूषित है (AQI {aqi}, PM2.5 {pm25_str}, WHO से ~{pm25_who_ratio}x)। खिड़की खोलने से बाहरी स्मॉग सीधा घर में प्रवेश कर सकता है।",
                    impact=f"बाहरी PM2.5 ({pm25_str}) कणों को घर में घुसने से रोकने में सहायक।"
                )
            ]
            sustainable = [
                RoutineItem(
                    title="निजी वाहन टालें / मेट्रो का प्रयोग करें",
                    action="निजी वाहन निकालने के बजाय इलेक्ट्रिक मेट्रो चुनें या गैर-जरूरी यात्रा टालें।",
                    why=f"वर्तमान AQI {aqi} और PM2.5 {pm25_str} ({pm25_who_ratio}x WHO सीमा) पर खुला आवागमन जोखिम भरा हो सकता है।",
                    impact=f"सड़क स्तर पर भारी धुएं के उत्सर्जन को घटाने और बंद मेट्रो में इनहेलेशन कम करने में सहायक जब AQI {aqi} है।"
                ),
                RoutineItem(
                    title="ट्रैफिक सिग्नल पर इंजन तुरंत बंद करें",
                    action="15 सेकंड से अधिक के रेड लाइट पर गाड़ी का इंजन तुरंत ऑफ करें।",
                    why=f"AQI {aqi} (PM2.5 {pm25_str}) के स्तर पर आइडलिंग के दौरान गाड़ियां प्रति मिनट अधिक गैसों और धुएं का उत्सर्जन करती हैं।",
                    impact=f"चौराहों पर रुकने वाले दोपहिया व ऑटो चालकों के PM2.5 ({pm25_str}) एक्सपोजर को घटाने में मददगार।"
                ),
                RoutineItem(
                    title="कचरा जलाने की तुरंत रिपोर्ट करें",
                    action="कहीं भी सूखा कचरा या पत्तियां जलते देखें तो नगर निगम ऐप (Sameer/311) पर रिपोर्ट करें।",
                    why=f"कचरा जलने से शहर के AQI {aqi} (PM2.5 {pm25_str}) से भी कहीं अधिक सघन धुआं हवा में घुलता है।",
                    impact=f"आवासीय क्षेत्रों में स्थानीय PM2.5 को शहर के {pm25_str} स्तर से अधिक बढ़ने से रोकने में सहायक।"
                )
            ]

    else:
        if band == "good":
            risk_summary = f"Air quality is clean and healthy (AQI {aqi}) for {persona.replace('_', ' ')}."
            routine = [
                RoutineItem(
                    title="Enjoy Safe Outdoor Physical Activity",
                    action="Run, cycle, or take morning walks in neighborhood parks at any convenient hour.",
                    why=f"Ambient PM2.5 is only {pm25_str} (well within WHO 24-hr guideline of 15 µg/m³; AQI {aqi}). Deep breathing is safe and recommended.",
                    impact=f"Can help support respiratory health while ambient PM2.5 is safely at {pm25_str}."
                ),
                RoutineItem(
                    title="Maximize Natural Air Exchange",
                    action="Keep house and workspace windows open throughout the day to circulate fresh air.",
                    why=f"Current AQI is clean at {aqi} (PM2.5 {pm25_str}), keeping outdoor air cleaner than closed indoor spaces.",
                    impact=f"Can help lower indoor carbon dioxide while outdoor PM2.5 is safely at {pm25_str}."
                ),
                RoutineItem(
                    title="Adopt Active Green Commuting",
                    action="Walk or bicycle for short trips under 3 km instead of using motorized vehicles.",
                    why=f"With AQI at {aqi} and PM2.5 at {pm25_str}, ambient air is very clean, making active green transit recommended.",
                    impact=f"May lower localized exhaust build-up while staying active in safe AQI {aqi} air."
                )
            ]
            indoor = [
                RoutineItem(
                    title="Power Down Air Purifiers (Save Energy)",
                    action="Keep electronic HEPA units in standby mode; do not waste electricity.",
                    why=f"Outdoor PM2.5 is {pm25_str} (below WHO limit 15 µg/m³; AQI {aqi}); mechanical filtration is not required.",
                    impact=f"Can help save household electricity while outdoor PM2.5 is safely at {pm25_str}."
                ),
                RoutineItem(
                    title="Sunlight & Fresh Air Cross-Draft",
                    action="Open cross-facing windows to allow gentle breeze to refresh living spaces.",
                    why=f"Ambient air quality is healthy at AQI {aqi} (PM2.5 {pm25_str}); natural breeze clears indoor moisture and allergens.",
                    impact=f"Can help flush indoor dampness and stale air while ambient AQI is {aqi}."
                ),
                RoutineItem(
                    title="Sun Outdoor & Indoor Plants",
                    action="Water indoor houseplants and place them near open windows with natural sunlight.",
                    why=f"Outdoor air is safe at AQI {aqi} (PM2.5 {pm25_str}); healthy indoor plants support natural humidity balance.",
                    impact=f"Can help maintain healthy indoor humidity while ambient PM2.5 is at {pm25_str}."
                )
            ]
            sustainable = [
                RoutineItem(
                    title="Maintain Blue Skies with Shared Transit",
                    action="Walk, bicycle, or use shared metro transit for daily trips.",
                    why=f"City AQI is currently clean at {aqi} (PM2.5 {pm25_str}); sustained collective transit choices prevent pollution spikes.",
                    impact=f"May lower your exposure during peak commute hours and help sustain clean AQI {aqi} air."
                ),
                RoutineItem(
                    title="Plant and Nurture Greenery",
                    action="Plant broad-leaf trees or maintain balcony shrubs to absorb dust and keep surroundings cool.",
                    why=f"Vegetation buffers urban heat while local AQI remains healthy at {aqi} (PM2.5 {pm25_str}).",
                    impact=f"Can help suppress localized coarse PM10 dust resuspension when local AQI is {aqi}."
                ),
                RoutineItem(
                    title="Compost Fallen Leaves & Garden Waste",
                    action="Place dry fallen leaves into compost pits; avoid burning garden waste.",
                    why=f"Burning biomass releases heavy particulate smoke that degrades clean AQI {aqi} (PM2.5 {pm25_str}) air.",
                    impact=f"Can help prevent acute localized PM2.5 smoke spikes when ambient PM2.5 is {pm25_str}."
                )
            ]
        elif band in ["moderate", "unhealthy_sensitive"]:
            risk_summary = f"Air quality is in the '{band.replace('_', ' ')}' zone (AQI {aqi}) for {persona.replace('_', ' ')}."
            routine = [
                RoutineItem(
                    title="Plan Outdoor Exercise during Clear Midday Hours",
                    action="Avoid early morning smog between 6:00 AM - 8:30 AM; schedule outdoor exercise during sunny midday hours (11:30 AM - 3:30 PM).",
                    why=f"Morning thermal inversion often holds PM2.5 near ground (PM2.5 {pm25_str}, AQI {aqi}); midday solar warming disperses boundary particulate.",
                    impact=f"Can help lower inhaled PM2.5 during workouts when ambient level is {pm25_str}."
                ),
                RoutineItem(
                    title="Protect Airways during Roadside Commute",
                    action="Set vehicle AC to internal recirculation; choose metro or sealed buses over open two-wheelers.",
                    why=f"Traffic corridors accumulate elevated particulate during rush hours (current AQI {aqi}, PM2.5 {pm25_str}).",
                    impact=f"May reduce direct roadside particulate inhalation when AQI is {aqi}."
                ),
                RoutineItem(
                    title="Limit Strenuous Outdoor Exertion for Sensitive Individuals",
                    action="Children and elderly should reduce prolonged heavy outdoor exertion and take regular hydration breaks.",
                    why=f"Ambient PM2.5 is {pm25_str} (~{pm25_who_ratio}x WHO guideline of 15 µg/m³; AQI {aqi}), which can irritate sensitive airways.",
                    impact=f"Can help lower cumulative outdoor exposure when PM2.5 is {pm25_str} (~{pm25_who_ratio}x WHO limit)."
                )
            ]
            indoor = [
                RoutineItem(
                    title="Run Air Purifier on Eco/Auto Mode",
                    action="Operate HEPA purifiers on auto mode in occupied bedrooms and living spaces.",
                    why=f"Outdoor PM2.5 is {pm25_str} ({pm25_who_ratio}x WHO limit; AQI {aqi}); purifiers capture fine particles entering through doorways.",
                    impact=f"Can help lower indoor PM2.5 compared with outdoor {pm25_str} µg/m³ levels."
                ),
                RoutineItem(
                    title="Avoid Indoor Smoke & Fragrance Sticks",
                    action="Avoid burning incense sticks, scented candles, or unventilated frying inside closed rooms.",
                    why=f"With ambient AQI at {aqi} (PM2.5 {pm25_str}), burning incense indoors adds heavy fine particulate.",
                    impact=f"Can help lower indoor particulate buildup while outdoor PM2.5 is {pm25_str}."
                ),
                RoutineItem(
                    title="Timed Midday Window Airing",
                    action="Briefly open windows for 15-20 minutes around 1:00 PM - 2:30 PM when the sun warms the air.",
                    why=f"Solar convection often thins ground-level pollutants (AQI {aqi}, PM2.5 {pm25_str}), allowing short ventilation without heavy dust.",
                    impact=f"Can help flush indoor stale air while minimizing particulate entry during midday AQI of {aqi}."
                )
            ]
            sustainable = [
                RoutineItem(
                    title="Carpooling and Public Metro Transit",
                    action="Share daily rides with colleagues or shift commute trips to the metro rail network.",
                    why=f"Current AQI is {aqi} (PM2.5 {pm25_str}, ~{pm25_who_ratio}x WHO guideline); shifting trips prevents air from slipping into severe smog.",
                    impact=f"May lower your inhaled PM2.5 during transit corridors when city AQI is {aqi}."
                ),
                RoutineItem(
                    title="Strict Engine Shutdown at Red Signals",
                    action="Turn off vehicle ignition whenever waiting at traffic lights longer than 15 seconds.",
                    why=f"At current AQI {aqi} (PM2.5 {pm25_str}), idling engines create concentrated roadside exhaust hotspots.",
                    impact=f"Can help reduce inhaled PM2.5 for queuing commuters when ambient level is {pm25_str}."
                ),
                RoutineItem(
                    title="Pavement Dust Suppression",
                    action="Sprinkle water on dry boundary pathways and unpaved driveway shoulders.",
                    why=f"Local PM10 is {pm10_str} (WHO limit 45 µg/m³; AQI {aqi}); moistening unpaved surfaces prevents mechanical dust resuspension.",
                    impact=f"Can help suppress localized coarse PM10 dust resuspension along walkways when PM10 is {pm10_str}."
                )
            ]
        else:
            # AQI >= 151: Strict safety rules (No outdoor exercise, No midday outdoor activities, No opening windows)
            risk_summary = f"Air quality is in the '{band.replace('_', ' ')}' zone (AQI {aqi}) for {persona.replace('_', ' ')}."
            routine = [
                RoutineItem(
                    title="Strictly Stay Indoors & Cancel Outdoor Workouts",
                    action="Remain indoors with windows and doors closed. Avoid all outdoor workouts, walks, running, and non-essential movement.",
                    why=f"Live AQI is {aqi} with PM2.5 at {pm25_str} (~{pm25_who_ratio}x the WHO 24-hr guideline of 15 µg/m³). Inhaling fine particles at these concentrations can irritate airways.",
                    impact=f"May cut inhaled PM2.5 compared with peak hours when PM2.5 is {pm25_str}."
                ),
                RoutineItem(
                    title="Recommended N95 / FFP2 Respirator for Necessary Transit",
                    action="If stepping outdoors for unavoidable travel, wear a sealed N95 or FFP2 respirator and travel in closed, air-conditioned transport.",
                    why=f"Roadside PM2.5 is at {pm25_str} and AQI is {aqi} (~{pm25_who_ratio}x WHO limit). Cloth masks cannot filter fine particles effectively at this elevated level.",
                    impact=f"Can help filter fine particles during transit when PM2.5 is {pm25_str} (~{pm25_who_ratio}x WHO limit)."
                ),
                RoutineItem(
                    title="Conduct Work & Errands Indoors",
                    action="Shift all work, study, and recreational activities indoors. Postpone outdoor social events and errands.",
                    why=f"Prolonged outdoor exposure at AQI {aqi} (PM2.5 {pm25_str}, ~{pm25_who_ratio}x WHO guideline) causes mucosal membrane stress.",
                    impact=f"May lower your inhaled particulate exposure while ambient PM2.5 is {pm25_str}."
                )
            ]
            indoor = [
                RoutineItem(
                    title="Continuous HEPA Air Purifier & Seal Room Drafts",
                    action="Operate HEPA air purifiers continuously on medium/high mode in occupied rooms. Seal door undercuts and window gaps with damp towels or sealing tape.",
                    why=f"Ambient outdoor PM2.5 is {pm25_str} ({pm25_who_ratio}x WHO limit; AQI {aqi}); outdoor smog penetrates unsealed micro-gaps.",
                    impact=f"Can help maintain indoor PM2.5 below outdoor levels when ambient PM2.5 is {pm25_str}."
                ),
                RoutineItem(
                    title="Avoid Indoor Combustion and Smoke",
                    action="Do not burn incense sticks (agarbatti), dhoop, candles, or mosquito coils indoors, and keep kitchen exhaust fans running.",
                    why=f"With outdoor air already at AQI {aqi} (PM2.5 {pm25_str}), indoor combustion causes immediate particulate spikes.",
                    impact=f"Can help avoid additional indoor particulate while ambient PM2.5 is {pm25_str}."
                ),
                RoutineItem(
                    title="Keep All Windows Firmly Closed (No Ventilation)",
                    action="Keep all windows, ventilators, and balcony doors tightly closed day and night. Do not open windows for ventilation.",
                    why=f"Ambient air is elevated (AQI {aqi}, PM2.5 {pm25_str}, ~{pm25_who_ratio}x WHO guideline). Opening windows directly introduces outdoor smog into your living spaces.",
                    impact=f"Can help prevent outdoor particulate entry when ambient PM2.5 is {pm25_str}."
                )
            ]
            sustainable = [
                RoutineItem(
                    title="Avoid Private Vehicles / Use Filtered Rail",
                    action="Avoid personal combustion vehicles and open transit; rely on underground electric metro or postpone non-urgent travel.",
                    why=f"Vehicular exhaust adds to particulate load when urban AQI reaches {aqi} (PM2.5 {pm25_str}, ~{pm25_who_ratio}x WHO limit).",
                    impact=f"May lower your inhaled particulate in transit corridors when AQI is {aqi}."
                ),
                RoutineItem(
                    title="Cut Engine Idling at Red Signals",
                    action="Cut off vehicle ignition whenever waiting at traffic lights longer than 15 seconds.",
                    why=f"At AQI {aqi} (PM2.5 {pm25_str}), idling engines operate at low efficiency, producing concentrated particulate at street junctions.",
                    impact=f"Can help reduce localized PM2.5 exposure at junctions when ambient PM2.5 is {pm25_str}."
                ),
                RoutineItem(
                    title="Report Open Waste & Leaf Burning",
                    action="Use municipal citizen grievance apps (e.g. Sameer or MCD 311) to immediately report biomass or trash burning.",
                    why=f"Open burning creates extreme localized PM2.5 spikes exceeding the current citywide AQI of {aqi} (PM2.5 {pm25_str}).",
                    impact=f"Can help prevent localized PM2.5 spikes from exceeding citywide PM2.5 of {pm25_str}."
                )
            ]

    return {
        "risk_summary": risk_summary,
        "risk_level": band,
        "daily_routine": [item.model_dump() for item in routine],
        "indoor_air": [item.model_dump() for item in indoor],
        "sustainable_alternatives": [item.model_dump() for item in sustainable],
        "mask_guide": {
            "recommended": mask_rec_text,
            "why": mask_why
        },
        "is_fallback": True,
        "advice_source": "fallback",
        "fallback_notice": "Basic advice (AI unavailable)"
    }

# --- Prompt Builder & Advice Orchestrator ---

def build_system_prompt(persona: str, language: str) -> str:
    lang_instruction = (
        "Write ALL fields strictly in simple, clear Hindi (Devanagari script)."
        if language == "hi"
        else "Write ALL fields in clear, concise English."
    )

    return f"""You are the Urban Air Quality Assistant for Indian cities during winter smog seasons.
Your job is to transform verified LIVE pollution measurements into highly personalized, practical, and actionable recommendations.

PERSONA: '{persona}'
LANGUAGE: '{language}' ({lang_instruction})

STRICT RULES YOU MUST FOLLOW:
1. USE ONLY THE PROVIDED DATA: Never hallucinate, invent, or guess AQI, PM2.5, PM10, or other pollutant values.
2. WORDING & TONE RULES (STRICTLY ENFORCED):
   - NEVER use "mandatory", "zero", "toxic", "significantly", or "guarantee" (or Hindi: "अनिवार्य", "शून्य", "जहरीला", "काफी हद तक", "गारंटी"). Outputs containing any of these words will be REJECTED.
   - Use hedged language: "recommended", "may reduce", "can help lower", "may cut".
   - Do NOT mention pollutants or causes not in the provided station data (no benzene, no named sources like coal plants or stubble burning).
   - Atmospheric causes like temperature inversion must be phrased as "often" or "may" (e.g. "temperature inversion often traps ground haze").
3. CITE REAL VALUES IN EVERY 'why': EVERY item in ALL three categories ('daily_routine', 'indoor_air', 'sustainable_alternatives') and 'mask_guide' MUST have a 'why' that quotes at least one real input value (AQI, PM2.5, PM10, dominant pollutant) or its WHO multiple, e.g. "PM2.5 is 36.8 µg/m³, about 2.5x the WHO 24h guideline of 15 µg/m³".
   - Your response will be REJECTED and RETRIED if even a single 'why' has no number from the input data.
4. IMPACT REQUIREMENTS:
   Every 'impact' field MUST be one specific hedged sentence tied to a real input value from the data (e.g. "may cut inhaled PM2.5 compared with peak hours when PM2.5 is 226.8 µg/m³", "can help lower indoor exposure while outdoor PM2.5 is 142.5 µg/m³").
   - Generic one-liners like "can help reduce emissions", "helps the environment", or "preserves clean air" are STRICTLY NOT ALLOWED.
   - Forbid invented percentages like "35%" or "50%". If a percentage is ever used, you MUST explicitly label it "approx., typical estimate".
5. CRITICAL SAFETY RULES BY AQI LEVEL:
   - If AQI >= 151 (or PM2.5 > 55.4 µg/m³):
     * NEVER recommend outdoor exercise, jogging, running, walking, or outdoor sports (even at midday).
     * NEVER recommend midday outdoor activity, outdoor errands, or stepping outside for fresh air.
     * NEVER recommend opening windows, airing out rooms, or natural cross-ventilation (even briefly).
     * MUST recommend staying strictly indoors with windows and doors closed.
     * MUST recommend using an N95 or FFP2 respirator for any unavoidable outdoor transit.
     * MUST recommend running a HEPA air purifier continuously indoors.
6. HEALTH CLAIMS MUST BE HEDGED: Use hedged wording ("may help", "can reduce", "aids in protecting"). NEVER give a medical diagnosis, prescribe drugs, or make definitive clinical promises.
7. PERSONA ADAPTATION:
   - 'daily_commuter': focus on commute timing, metro/AC routes, cabin air recirc, carpool.
   - 'family_with_toddlers': focus on nursery air, avoiding morning strolls, sealing floor drafts, indoor play.
   - 'elderly_at_home': focus on warm indoor environment, avoiding outdoor walks, humidifier/purifier balance.
   - 'student': focus on library/study room air, indoor study spaces.
   - 'outdoor_worker': focus on hydration, tight-fitting N95 rotation, barrier creams, eye rinsing, resting in filtered spots.
8. CATEGORIES:
   - Provide between 3 and 5 items in 'daily_routine'.
   - Provide between 3 and 5 items in 'indoor_air'.
   - Provide between 3 and 5 items in 'sustainable_alternatives'.
   - 'mask_guide': provide {{"recommended": "...", "why": "..."}}.
9. OUTPUT FORMAT: Output ONLY valid JSON matching the exact schema requested. No prose or markdown outside the JSON."""

def build_user_prompt(aqi_data: Dict[str, Any], persona: str, language: str) -> str:
    aqi = aqi_data.get('aqi')
    pm25 = aqi_data.get('pm25')
    pm10 = aqi_data.get('pm10')

    who_info = []
    if pm25 is not None:
        try:
            ratio25 = round(float(pm25) / 15.0, 1)
            who_info.append(f"PM2.5 WHO multiple: ~{ratio25}x (WHO 24-hr guideline is 15 µg/m³)")
        except (ValueError, TypeError):
            pass
    if pm10 is not None:
        try:
            ratio10 = round(float(pm10) / 45.0, 1)
            who_info.append(f"PM10 WHO multiple: ~{ratio10}x (WHO 24-hr guideline is 45 µg/m³)")
        except (ValueError, TypeError):
            pass
    who_str = "\n".join(f"- {w}" for w in who_info)

    safety_notice = ""
    try:
        aqi_val = int(aqi) if aqi is not None else 0
        if aqi_val >= 151:
            safety_notice = "\nSAFETY MANDATE (AQI >= 151): NEVER recommend outdoor exercise, midday outdoor activity, or opening windows. Recommend staying indoors, N95 respirator, and HEPA air purifier."
    except Exception:
        pass

    return f"""Here is the LIVE air quality reading from the station:
- Station Name: {aqi_data.get('station_name')}
- Overall AQI: {aqi_data.get('aqi')}
- Dominant Pollutant: {aqi_data.get('dominant_pollutant')}
- PM2.5: {aqi_data.get('pm25')} µg/m³ (WHO 24-hour guideline is 15 µg/m³)
- PM10: {aqi_data.get('pm10')} µg/m³ (WHO 24-hour guideline is 45 µg/m³)
{who_str}
- NO2: {aqi_data.get('no2')} µg/m³
- O3: {aqi_data.get('o3')} µg/m³
- SO2: {aqi_data.get('so2')} µg/m³
- CO: {aqi_data.get('co')} mg/m³
- Temperature: {aqi_data.get('temperature')} °C
- Humidity: {aqi_data.get('humidity')} %
- Wind: {aqi_data.get('wind')} m/s
- Updated At: {aqi_data.get('updated_at')}
{safety_notice}

REMINDER:
1. WORDING RULES: NEVER use "mandatory", "zero", "toxic", "significantly", or "guarantee". Use hedged language ("recommended", "may reduce", "can help lower", "may cut"). Do not mention pollutants not in the data (no benzene) or named sources. Causes like temperature inversion must use "often" or "may".
2. EVERY 'impact' MUST be one specific hedged sentence tied to a real input value (e.g. "may cut inhaled PM2.5 compared with peak hours when PM2.5 is {pm25} µg/m³").
3. EVERY item in ALL three categories ('daily_routine', 'indoor_air', 'sustainable_alternatives') and 'mask_guide' MUST have a 'why' that quotes at least one real input value (AQI, PM2.5, PM10, dominant pollutant) or its WHO multiple.
4. If AQI >= 151, stay indoors, keep windows closed, use N95 and purifier.

Please produce the advice plan for persona '{persona}' in language '{language}' adhering strictly to the JSON schema:
{{
  "risk_summary": "one line summary for this persona",
  "risk_level": "good|moderate|unhealthy_sensitive|unhealthy|very_unhealthy|hazardous",
  "daily_routine": [
    {{"title": "...", "action": "...", "why": "...", "impact": "..."}}
  ],
  "indoor_air": [
    {{"title": "...", "action": "...", "why": "...", "impact": "..."}}
  ],
  "sustainable_alternatives": [
    {{"title": "...", "action": "...", "why": "...", "impact": "..."}}
  ],
  "mask_guide": {{
    "recommended": "...",
    "why": "..."
  }}
}}"""

def validate_advice_quality(data: Dict[str, Any], aqi_data: Dict[str, Any]) -> tuple[bool, Optional[str]]:
    """
    Validates:
    1. Every 'why' in daily_routine, indoor_air, sustainable_alternatives, and mask_guide
       must quote at least one real value (digit) from the input data (AQI, PM2.5, PM10, pollutants,
       or WHO guidelines 15/45 or multiples).
    2. If AQI >= 151, ensures no recommendations suggest opening windows or outdoor exercise.
    """
    import re
    devanagari_trans = str.maketrans('०१२३४५६७८९', '0123456789')

    # Collect valid numbers and digits from input data
    valid_numbers = set()
    input_digits = set()
    for k in ["aqi", "pm25", "pm10", "no2", "o3", "so2", "co", "temperature", "humidity", "wind"]:
        val = aqi_data.get(k)
        if val is not None:
            try:
                f_val = float(val)
                int_str = str(int(round(f_val)))
                valid_numbers.add(int_str)
                valid_numbers.add(str(f_val))
                valid_numbers.add(f"{f_val:.1f}")
                for ch in int_str:
                    input_digits.add(ch)
            except (ValueError, TypeError):
                pass

    valid_numbers.add("15")  # WHO PM2.5 limit
    valid_numbers.add("45")  # WHO PM10 limit
    for ch in "154":
        input_digits.add(ch)

    if aqi_data.get("pm25"):
        try:
            r = round(float(aqi_data["pm25"]) / 15.0, 1)
            valid_numbers.add(str(r))
            valid_numbers.add(str(int(round(r))))
        except Exception:
            pass

    if aqi_data.get("pm10"):
        try:
            r = round(float(aqi_data["pm10"]) / 45.0, 1)
            valid_numbers.add(str(r))
            valid_numbers.add(str(int(round(r))))
        except Exception:
            pass

    items_to_check = []
    for cat in ["daily_routine", "indoor_air", "sustainable_alternatives"]:
        items = data.get(cat) or []
        for idx, it in enumerate(items):
            items_to_check.append((f"{cat}[{idx}] ({it.get('title', '')})", it.get("why", ""), it.get("action", "")))

    mask_guide = data.get("mask_guide") or {}
    items_to_check.append(("mask_guide", mask_guide.get("why", ""), ""))

    for name, why_text, action_text in items_to_check:
        norm_why = (why_text or "").translate(devanagari_trans)
        # 1. Must contain at least one digit
        digits_found = re.findall(r'\d+', norm_why)
        if not digits_found:
            return False, f"Item '{name}' contains no digits in 'why' field: '{why_text}'. Every 'why' must quote at least one real value from the data."

        # 2. Check if at least one number or digit comes from the input data
        matched = any(num in norm_why for num in valid_numbers if num)
        if not matched:
            # Check individual digits from input
            digit_matched = any(any(d in chunk for d in input_digits) for chunk in digits_found)
            if not digit_matched:
                return False, f"Item '{name}' why field '{why_text}' does not contain any value/digit from the input data (AQI {aqi_data.get('aqi')}, PM2.5 {aqi_data.get('pm25')}, PM10 {aqi_data.get('pm10')})."

    # AQI >= 151 safety check: never recommend outdoor exercise, midday outdoor activity, or opening windows
    aqi_num = aqi_data.get("aqi")
    if aqi_num is not None:
        try:
            if float(aqi_num) >= 151:
                for name, why_text, action_text in items_to_check:
                    action_lower = (action_text or "").lower()
                    
                    # 1. Opening windows check (flag only if positive recommendation)
                    if re.search(r"\b(open\s+(all\s+|the\s+)?windows?|cross[- ]ventilat(e|ion))\b", action_lower):
                        if not re.search(r"\b(do not|don't|avoid|never|refrain from|keep all windows (firmly )?closed)\b", action_lower):
                            return False, f"Safety violation for AQI >= 151 in '{name}': Never recommend opening windows when AQI is {aqi_num}."

                    # 2. Outdoor exercise or midday outdoor activity check
                    if re.search(r"\b(jogging|morning walk|run in the park|outdoor (workout|exercise|running|sports|task|tasks|activity|activities)|midday outdoor)\b", action_lower):
                        if not re.search(r"\b(do not|don't|avoid|never|cancel|postpone|refrain from|remain indoors)\b", action_lower):
                            return False, f"Safety violation for AQI >= 151 in '{name}': Never recommend outdoor exercise or midday outdoor activity when AQI is {aqi_num}."

                    # 3. Hindi check
                    if "खिड़की खोलें" in action_lower and "न खोलें" not in action_lower and "बचें" not in action_lower:
                        return False, f"Safety violation for AQI >= 151 in '{name}': Never recommend opening windows when AQI is {aqi_num}."
                    if ("बाहरी व्यायाम" in action_lower or "पार्क में दौड़ें" in action_lower or "सुबह की सैर" in action_lower) and "बचें" not in action_lower and "न करें" not in action_lower and "बंद रखें" not in action_lower:
                        return False, f"Safety violation for AQI >= 151 in '{name}': Never recommend outdoor exercise when AQI is {aqi_num}."
        except Exception:
            pass

    # 3. Reject any impact containing a % sign not present in the input
    for cat in ["daily_routine", "indoor_air", "sustainable_alternatives"]:
        items = data.get(cat) or []
        for idx, it in enumerate(items):
            impact_text = it.get("impact", "")
            if "%" in impact_text:
                return False, (
                    f"Item '{cat}[{idx}] ({it.get('title', '')})' impact contains forbidden percentage '{impact_text}'. "
                    f"Percentages not derivable from the input must not appear. Replace with hedged wording ('may reduce exposure') or a WHO-multiple."
                )

    # 4. Reject generic one-liners in impact
    generic_impact_patterns = [
        r"\bcan help reduce emissions\b",
        r"\bhelps reduce emissions\b",
        r"\breduce emissions\b",
        r"\breduce vehicular emissions\b",
        r"\bcan help reduce vehicular emissions\b",
        r"\breduce emissions per trip\b",
        r"\bcan help preserve clean ambient air quality\b",
        r"\bpreserve clean ambient air\b",
        r"\bhelps the environment\b",
        r"\bhelps keep air clean\b",
        r"\bgood for the environment\b",
        r"साफ हवा को बनाए रखने में व्यक्तिगत सहयोग",
        r"वाहन उत्सर्जन में कटौती करने में सहायक"
    ]
    for cat in ["daily_routine", "indoor_air", "sustainable_alternatives"]:
        items = data.get(cat) or []
        for idx, it in enumerate(items):
            imp_lower = (it.get("impact") or "").lower()
            for pat in generic_impact_patterns:
                if re.search(pat, imp_lower, re.IGNORECASE):
                    return False, (
                        f"Item '{cat}[{idx}] ({it.get('title', '')})' impact '{it.get('impact')}' is a forbidden generic one-liner. "
                        f"'impact' must be a hedged, specific statement tied to the data (e.g. 'may lower your exposure during peak PM2.5 hours') or a value derivable from the input; generic one-liners like 'can help reduce emissions' are not allowed."
                    )

    # 5. Forbidden words check: never use "mandatory", "zero", "toxic", "significantly" or "guarantee"
    forbidden_words = ["mandatory", "zero", "toxic", "significantly", "guarantee"]
    hindi_forbidden = ["अनिवार्य", "शून्य", "जहरीला", "जहरीले", "विषाक्त", "गारंटी"]

    for cat in ["daily_routine", "indoor_air", "sustainable_alternatives"]:
        items = data.get(cat) or []
        for idx, it in enumerate(items):
            combined_text = f"{it.get('title', '')} {it.get('action', '')} {it.get('why', '')} {it.get('impact', '')}".lower()
            for fw in forbidden_words:
                if re.search(r'\b' + re.escape(fw) + r'\b', combined_text):
                    return False, f"Forbidden word '{fw}' found in {cat}[{idx}] ({it.get('title', '')}). Never use 'mandatory', 'zero', 'toxic', 'significantly', or 'guarantee'."
            for hfw in hindi_forbidden:
                if hfw in combined_text:
                    return False, f"Forbidden Hindi word '{hfw}' found in {cat}[{idx}] ({it.get('title', '')})."

            # Causes like temperature inversion must be phrased as 'often' or 'may'
            why_lower = (it.get('why', '')).lower()
            if "inversion" in why_lower and not ("often" in why_lower or "may" in why_lower or "अक्सर" in it.get('why', '') or "सकती" in it.get('why', '')):
                return False, f"Inversion in {cat}[{idx}] must be phrased as 'often' or 'may'."

            # Do not mention unprovided pollutants (no benzene)
            if "benzene" in combined_text and "benzene" not in aqi_data:
                return False, f"Unprovided pollutant 'benzene' found in {cat}[{idx}]."

            # 6. Every 'impact' must be one specific hedged sentence tied to a real input value
            impact_text = it.get("impact", "")
            norm_imp = (impact_text or "").translate(devanagari_trans)
            imp_digits = re.findall(r'\d+', norm_imp)
            if not imp_digits:
                return False, f"Item '{cat}[{idx}] ({it.get('title', '')})' impact '{impact_text}' has no number from input. Every 'impact' must be one specific hedged sentence tied to a real input value."
            imp_matched = any(num in norm_imp for num in valid_numbers if num)
            if not imp_matched:
                imp_digit_matched = any(any(d in chunk for d in input_digits) for chunk in imp_digits)
                if not imp_digit_matched:
                    return False, f"Item '{cat}[{idx}] ({it.get('title', '')})' impact '{impact_text}' does not quote any real value or digit from input data."

    mg_text = f"{mask_guide.get('recommended', '')} {mask_guide.get('why', '')}".lower()
    for fw in forbidden_words:
        if re.search(r'\b' + re.escape(fw) + r'\b', mg_text):
            return False, f"Forbidden word '{fw}' found in mask_guide."
    for hfw in hindi_forbidden:
        if hfw in mg_text:
            return False, f"Forbidden Hindi word '{hfw}' found in mask_guide."

    return True, None

_advice_cache: Dict[str, Dict[str, Any]] = {}

def get_personalized_advice(
    aqi_data: Dict[str, Any],
    persona: str,
    language: str = "en"
) -> Dict[str, Any]:
    """
    Coordinates LLM generation with Pydantic validation, quality validation
    (real data in every 'why' + AQI >= 151 safety check), 1 retry with explicit feedback,
    and graceful fallback to deterministic rule-based advice on failure.
    Includes memory caching for sub-millisecond repeat hits.
    """
    station = aqi_data.get("station_name", "station")
    aqi_num = aqi_data.get("aqi", 0) or 0
    # Group AQI into bands of 15 points for caching
    aqi_bucket = round(aqi_num / 15) * 15
    cache_key = f"{station}_{persona}_{language}_{aqi_bucket}"

    if cache_key in _advice_cache:
        logger.info(f"Serving advice from memory cache for {cache_key}")
        return _advice_cache[cache_key]

    system_prompt = build_system_prompt(persona, language)
    user_prompt = build_user_prompt(aqi_data, persona, language)

    # Attempt 1 & 2: Call LLM with validation and quality check
    for attempt in range(2):
        try:
            logger.info(f"Generating personalized advice (attempt {attempt + 1})...")
            raw_json = generate_json(system_prompt, user_prompt)
            validated = AdviceResponse.model_validate(raw_json)
            result = validated.model_dump()

            # Quality validation check (digits in every why + safety rules)
            is_valid, reason = validate_advice_quality(result, aqi_data)
            if not is_valid:
                logger.warning(f"Advice quality check failed on attempt {attempt + 1}: {reason}")
                if attempt == 0:
                    user_prompt += (
                        f"\n\nCRITICAL FIX REQUIRED: {reason}\n"
                        f"Every single 'why' MUST quote at least one real value from the provided data "
                        f"(AQI {aqi_data.get('aqi')}, PM2.5 {aqi_data.get('pm25')}, PM10 {aqi_data.get('pm10')}) "
                        f"or WHO guideline (15 / 45). If AQI >= 151, stay indoors with windows shut."
                    )
                    continue
                else:
                    raise ValueError(f"Quality validation failed after retry: {reason}")

            result["advice_source"] = "ai"
            result["is_fallback"] = False
            result["fallback_notice"] = None
            _advice_cache[cache_key] = result
            return result
        except (ValidationError, ValueError, Exception) as exc:
            logger.error(f"Advice generation attempt {attempt + 1} failed with {type(exc).__name__}: {exc}")
            if attempt == 0:
                user_prompt += f"\nNote: The previous attempt failed validation: {str(exc)[:160]}. Please return valid JSON adhering strictly to all rules."
            continue

    # Fallback to deterministic rule-based advice if LLM is unavailable or failed validation
    logger.info("Using high-quality rule-based fallback advice.")
    fallback_res = generate_fallback_advice(aqi_data, persona, language)
    fallback_res["advice_source"] = "fallback"
    fallback_res["is_fallback"] = True
    fallback_res["fallback_notice"] = "Basic advice (AI unavailable)"
    _advice_cache[cache_key] = fallback_res
    return fallback_res
