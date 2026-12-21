/**
 * Centralized 6-language backend localization service (en, ta, hi, bn, mr, te).
 * Reads Accept-Language header or explicit lang parameter.
 */
const SUPPORTED_LANGS = ["en", "ta", "hi", "bn", "mr", "te"];

const MESSAGES = {
  en: {
    auth_required: "Please login first.",
    access_denied: "You do not have permission to access this resource.",
    invalid_credentials: "Invalid email or password.",
    server_error: "An unexpected server error occurred.",
    cors_blocked: "Origin is not allowed by CORS policy.",
    not_found: "API endpoint not found.",
    db_connected: "MySQL database connected successfully",
    db_failed: "Database connection failed"
  },
  ta: {
    auth_required: "தயவுசெய்து முதலில் உள்நுழையவும்.",
    access_denied: "இந்தப் பக்கத்தை அணுக உங்களுக்கு அனுமதி இல்லை.",
    invalid_credentials: "தவறான மின்னஞ்சல் அல்லது கடவுச்சொல்.",
    server_error: "எதிர்பாராத சர்வர் பிழை ஏற்பட்டது.",
    cors_blocked: "இந்த இணைய முகவரிக்கு CORS அனுமதி இல்லை.",
    not_found: "API முகவரி கிடைக்கவில்லை.",
    db_connected: "MySQL தரவுத்தளம் வெற்றிகரமாக இணைக்கப்பட்டது",
    db_failed: "தரவுத்தள இணைப்பு தோல்வியடைந்தது"
  },
  hi: {
    auth_required: "कृपया पहले लॉग इन करें।",
    access_denied: "आपको इस संसाधन तक पहुँचने की अनुमति नहीं है।",
    invalid_credentials: "गलत ईमेल या पासवर्ड।",
    server_error: "सर्वर में अप्रत्याशित त्रुटि हुई।",
    cors_blocked: "CORS नीति के अनुसार यह ओरिजिन अनुमत नहीं है।",
    not_found: "API एंडपॉइंट नहीं मिला।",
    db_connected: "MySQL डेटाबेस सफलतापूर्वक कनेक्ट हुआ",
    db_failed: "डेटाबेस कनेक्शन विफल रहा"
  },
  bn: {
    auth_required: "অনুগ্রহ করে প্রথমে লগ ইন করুন।",
    access_denied: "এই রিসোর্সটি অ্যাক্সেস করার অনুমতি আপনার নেই।",
    invalid_credentials: "ভুল ইমেল বা পাসওয়ার্ড।",
    server_error: "একটি অপ্রত্যাশিত সার্ভার ত্রুটি ঘটেছে।",
    cors_blocked: "CORS নীতি অনুযায়ী এই অরিজিন অনুমোদিত নয়।",
    not_found: "API এন্ডপয়েন্ট পাওয়া যায়নি।",
    db_connected: "MySQL ডাটাবেস সফলভাবে সংযুক্ত হয়েছে",
    db_failed: "ডাটাবেস সংযোগ ব্যর্থ হয়েছে"
  },
  mr: {
    auth_required: "कृपया आधी लॉग इन करा.",
    access_denied: "तुम्हाला या संसाधनात प्रवेश करण्याची परवानगी नाही.",
    invalid_credentials: "चुकीचा ईमेल किंवा पासवर्ड.",
    server_error: "अनपेक्षित सर्व्हर त्रुटी आली.",
    cors_blocked: "CORS धोरणानुसार या ओरिजिनला परवानगी नाही.",
    not_found: "API एंडपॉइंट सापडला नाही.",
    db_connected: "MySQL डेटाबेस यशस्वीरित्या जोडला गेला",
    db_failed: "डेटाबेस कनेक्शन अयशस्वी झाले"
  },
  te: {
    auth_required: "దయచేసి ముందుగా లాగిన్ అవ్వండి.",
    access_denied: "ఈ వనరును యాక్సెస్ చేయడానికి మీకు అనుమతి లేదు.",
    invalid_credentials: "చెల్లని ఇమెయిల్ లేదా పాస్‌వర్డ్.",
    server_error: "అనుకోని సర్వర్ లోపం సంభవించింది.",
    cors_blocked: "CORS విధానం ప్రకారం ఈ ఒరిజిన్‌కు అనుమతి లేదు.",
    not_found: "API ఎండ్‌పాయింట్ కనుగొనబడలేదు.",
    db_connected: "MySQL డేటాబేస్ విజయవంతంగా కనెక్ట్ చేయబడింది",
    db_failed: "డేటాబేస్ కనెక్షన్ విఫలమైంది"
  }
};

function resolveLang(headerValue) {
  const raw = String(headerValue || "en").split(",")[0].trim().toLowerCase();
  const base = raw.split("-")[0];
  return SUPPORTED_LANGS.includes(base) ? base : "en";
}

function translate(lang, key) {
  const safeLang = SUPPORTED_LANGS.includes(lang) ? lang : "en";
  return MESSAGES[safeLang]?.[key] || MESSAGES.en[key] || key;
}

function i18nMiddleware(req, _res, next) {
  const lang = resolveLang(req.headers?.["accept-language"] || req.query?.lang);
  req.lang = lang;
  req.t = (key) => translate(lang, key);
  next();
}

module.exports = { SUPPORTED_LANGS, MESSAGES, resolveLang, translate, i18nMiddleware };
