import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Language = "si" | "en" | "ta";

export const LANGUAGES: { code: Language; label: string }[] = [
  { code: "si", label: "සිංහල" },
  { code: "en", label: "EN" },
  { code: "ta", label: "தமிழ்" },
];

const TRANSLATIONS = {
  en: {
    // Header & Nav
    "brand.tagline": "Diagnostic Service",
    "nav.about": "About",
    "nav.centers": "Centers",
    "nav.doctors": "Doctors",
    "nav.tests": "Tests",
    "nav.news": "News",
    "nav.newsFull": "News & Company Updates",
    "nav.bookNow": "Book Now",
    "nav.bookMobile": "Book Doctor or Test",

    // Hero
    "hero.badge": "Trusted Diagnostic & Specialist Channeling Network",
    "hero.titleStart": "Accurate Lab Diagnostics &",
    "hero.titleHighlight": "Specialist Channeling",
    "hero.titleEnd": "Near You.",
    "hero.subtitle":
      "Fast, reliable blood testing and convenient specialist doctor appointments across our branches—book directly on WhatsApp in seconds.",
    "hero.ctaBook": "Channel Doctor / Book Test",
    "hero.ctaBranch": "Find a Branch",
    "hero.ctaNews": "Latest News",
    "hero.pill1Title": "ISO-Grade",
    "hero.pill1Sub": "Quality Control",
    "hero.pill2Title": "Same-Day",
    "hero.pill2Sub": "Digital Reports",
    "hero.pill3Title": "Our Centers",
    "hero.pill3Sub": "Convenient Branches",
    "hero.deskTitle": "Instant WhatsApp Desk",
    "hero.deskSub": "Check doctor availability & test prep anytime",

    // About & Highlights
    "about.eyebrow": "About Laksetha",
    "about.title": "Modern Diagnostics Built on Trust",
    "about.subtitle":
      "Laksetha Diagnostic Service combines accredited laboratory standards with accessible specialist doctor channeling so patients receive timely, accurate care.",
    "about.point1": "Strict daily internal & external laboratory quality assurance",
    "about.point2": "Multiple sample collection points & specialist channeling centers",
    "about.point3": "Direct WhatsApp report delivery & appointment confirmation",
    "about.h1Title": "Automated Precision Analyzers",
    "about.h1Desc": "Calibrated diagnostic equipment delivering high-accuracy pathology results.",
    "about.h2Title": "Qualified Medical Professionals",
    "about.h2Desc": "Experienced MLTs, phlebotomists, and visiting specialist consultants.",
    "about.h3Title": "Patient-First Convenience",
    "about.h3Desc": "Early morning sample collection hours across branches and instant WhatsApp reports.",

    // News Spotlight & Socials
    "spotlight.eyebrow": "Latest Weekly Highlights & Pinned Updates",
    "spotlight.title": "Inside Laksetha & Community News",
    "spotlight.allNews": "All News",
    "spotlight.pinned": "Pinned",
    "spotlight.switchesEvery": "Switches every 1 min",
    "spotlight.readMore": "Read full story & view gallery",
    "spotlight.empty": "No new or pinned announcements this week.",
    "spotlight.archive": "Browse past posts in News Archive",
    "social.eyebrow": "Connect With Us Online",
    "social.title": "Follow Laksetha Diagnostic Service on Social Media",
    "social.subtitle":
      "Stay updated on health awareness camps, new specialist visits & wellness tips.",

    // Doctors
    "doctors.eyebrow": "Specialist Channeling",
    "doctors.title": "Visiting Doctors & Timetables",
    "doctors.subtitle":
      "Filter by branch, medical specialty, or day of the week to check session hours and book your appointment via WhatsApp.",
    "doctors.allCenters": "All channeling centers",
    "doctors.allSpecialties": "All specialties",
    "doctors.dayLabel": "Day of the Week",
    "doctors.allDays": "All Days",
    "doctors.reset": "Reset Filters",
    "doctors.foundOne": "doctor found",
    "doctors.foundMany": "doctors found",
    "doctors.tba": "Schedule to be announced. Inquire via WhatsApp for next session.",
    "doctors.bookBtn": "Book via WhatsApp",
    "doctors.empty": "No doctors match the selected center, specialty, or day.",
    "doctors.showAll": "Show all doctors",

    // Days
    "day.monday": "Monday",
    "day.tuesday": "Tuesday",
    "day.wednesday": "Wednesday",
    "day.thursday": "Thursday",
    "day.friday": "Friday",
    "day.saturday": "Saturday",
    "day.sunday": "Sunday",

    // Booking
    "booking.eyebrow": "Book in a minute",
    "booking.title": "WhatsApp Inquiry & Booking",
    "booking.subtitle":
      "Fill in a few details and we will open WhatsApp with your request ready to send. Our team replies to confirm your time.",
    "booking.tabChanneling": "Doctor Channeling",
    "booking.tabTest": "Diagnostic / Blood Test",
    "booking.centerLabel": "Preferred Channeling Center",
    "booking.centerPlaceholder": "Select a center",
    "booking.doctorLabel": "Doctor",
    "booking.doctorPlaceholder": "Select a doctor",
    "booking.doctorHint": "Choose a center first to see its doctors.",
    "booking.locationLabel": "Preferred Center / Home Visit",
    "booking.locationPlaceholder": "Select a center or home visit",
    "booking.homeVisitOption": "Home Visit (sample collected at your home)",
    "booking.testLabel": "Required Test",
    "booking.testPlaceholder": "Select a test",
    "booking.dateLabel": "Preferred Date",
    "booking.nameLabel": "Patient Name",
    "booking.namePlaceholder": "Full name of the patient",
    "booking.submitBtn": "Send Request via WhatsApp",
    "booking.submittingBtn": "Saving & Opening WhatsApp...",
    "booking.nothingSent": "Nothing is sent until you press send in WhatsApp.",
    "booking.previewTitle": "Your message preview",
    "booking.previewSubtitle": "This is exactly what will be typed into WhatsApp for you.",

    // News Page
    "news.badge": "News, Health Articles & Photo Gallery",
    "news.title": "Laksetha News & Community Updates",
    "news.subtitle":
      "Explore our latest announcements, specialist clinic updates, health awareness posts, and facility photos.",
    "news.all": "All",
    "news.searchPlaceholder": "Search posts...",
    "news.readMore": "Read full post →",
    "news.empty": "No news posts found matching your filter.",

    // Footer
    "footer.tagline":
      "Accurate diagnostic laboratory testing and specialist doctor channeling across Sri Lanka.",
    "footer.quickLinks": "Quick Links",
    "footer.aboutGallery": "About & Gallery",
    "footer.centers": "Channeling Centers",
    "footer.doctors": "Doctor Timetables",
    "footer.tests": "Diagnostic Tests",
    "footer.newsPosts": "News & Company Posts",
    "footer.workingHours": "Working Hours",
    "footer.contactDesk": "Contact Desk",
    "footer.chatWa": "Chat on WhatsApp",
    "footer.rights": "All rights reserved.",
  },

  si: {
    // Header & Nav
    "brand.tagline": "රෝග විනිශ්චය සේවාව",
    "nav.about": "අප ගැන",
    "nav.centers": "මධ්‍යස්ථාන",
    "nav.doctors": "වෛද්‍යවරු",
    "nav.tests": "පරීක්ෂණ",
    "nav.news": "පුවත්",
    "nav.newsFull": "පුවත් සහ ආයතනික තොරතුරු",
    "nav.bookNow": "දැන් වෙන්කරන්න",
    "nav.bookMobile": "වෛද්‍යවරයෙකු හෝ පරීක්ෂණයක් වෙන්කරන්න",

    // Hero
    "hero.badge": "විශ්වාසනීය රෝග විනිශ්චය සහ විශේෂඥ වෛද්‍ය චැනලින් ජාලය",
    "hero.titleStart": "නිවැරදි රසායනාගාර පරීක්ෂණ සහ",
    "hero.titleHighlight": "විශේෂඥ වෛද්‍ය සේවාව",
    "hero.titleEnd": "ඔබට සමීපයෙන්.",
    "hero.subtitle":
      "වේගවත් හා විශ්වාසනීය රුධිර පරීක්ෂණ සහ විශේෂඥ වෛද්‍ය හමුවීම් අපගේ ශාඛා හරහා තත්පර කිහිපයකින් WhatsApp මගින් වෙන්කරවා ගන්න.",
    "hero.ctaBook": "වෛද්‍ය චැනලින් / පරීක්ෂණ වෙන්කරන්න",
    "hero.ctaBranch": "ශාඛාවක් සොයන්න",
    "hero.ctaNews": "නවතම පුවත්",
    "hero.pill1Title": "උසස් ප්‍රමිතිය",
    "hero.pill1Sub": "තත්ත්ව පාලනය",
    "hero.pill2Title": "එදිනම",
    "hero.pill2Sub": "ඩිජිටල් වාර්තා",
    "hero.pill3Title": "අපගේ ශාඛා",
    "hero.pill3Sub": "පහසු මධ්‍යස්ථාන",
    "hero.deskTitle": "ක්ෂණික WhatsApp සේවාව",
    "hero.deskSub": "වෛද්‍යවරුන්ගේ වේලාවන් සහ පරීක්ෂණ උපදෙස් ඕනෑම වේලාවක විමසන්න",

    // About & Highlights
    "about.eyebrow": "ලක්සෙත අප ගැන",
    "about.title": "විශ්වාසය මත ගොඩනැගුණු නවීන රෝග විනිශ්චය සේවාව",
    "about.subtitle":
      "ලක්සෙත රෝග විනිශ්චය සේවාව උසස් රසායනාගාර ප්‍රමිතීන් සහ පහසු විශේෂඥ වෛද්‍ය චැනලින් සේවාවන් එක් කරමින් රෝගීන්ට නිවැරදි සත්කාර ලබා දෙයි.",
    "about.point1": "දෛනික අභ්‍යන්තර හා බාහිර රසායනාගාර තත්ත්ව පරීක්ෂාව",
    "about.point2": "සාම්පල එකතු කිරීමේ මධ්‍යස්ථාන සහ විශේෂඥ වෛද්‍ය චැනලින් සේවා",
    "about.point3": "WhatsApp හරහා වාර්තා ලබා දීම සහ හමුවීම් තහවුරු කිරීම",
    "about.h1Title": "නවීන ස්වයංක්‍රීය රසායනාගාර උපකරණ",
    "about.h1Desc": "ඉහළ නිරවද්‍යතාවයකින් යුත් රසායනාගාර පරීක්ෂණ වාර්තා ලබා දීම.",
    "about.h2Title": "පළපුරුදු වෛද්‍ය කාර්ය මණ්ඩලය",
    "about.h2Desc": "සුදුසුකම් ලත් රසායනාගාර තාක්ෂණවේදීන් සහ විශේෂඥ වෛද්‍යවරුන්.",
    "about.h3Title": "රෝගීන්ට පහසු සේවාව",
    "about.h3Desc": "උදෑසන සාම්පල ලබා ගැනීමේ පහසුකම සහ ක්ෂණික WhatsApp වාර්තා.",

    // News Spotlight & Socials
    "spotlight.eyebrow": "සතියේ විශේෂ පුවත් සහ වැදගත් නිවේදන",
    "spotlight.title": "ලක්සෙත තොරතුරු සහ ප්‍රජා සත්කාර පුවත්",
    "spotlight.allNews": "සියලුම පුවත්",
    "spotlight.pinned": "විශේෂ",
    "spotlight.switchesEvery": "විනාඩියකට වරක් මාරු වේ",
    "spotlight.readMore": "සම්පූර්ණ විස්තරය සහ ඡායාරූප බලන්න",
    "spotlight.empty": "මෙම සතියේ නව නිවේදන නොමැත.",
    "spotlight.archive": "පැරණි පුවත් බැලීමට මෙතැන ක්ලික් කරන්න",
    "social.eyebrow": "සමාජ මාධ්‍ය හරහා සම්බන්ධ වන්න",
    "social.title": "ලක්සෙත රෝග විනිශ්චය සේවාව සමඟ එක්වන්න",
    "social.subtitle":
      "සෞඛ්‍ය කඳවුරු, විශේෂඥ වෛද්‍ය සේවා සහ සෞඛ්‍ය උපදෙස් පිළිබඳව දැනුවත් වන්න.",

    // Doctors
    "doctors.eyebrow": "විශේෂඥ වෛද්‍ය චැනලින්",
    "doctors.title": "පැමිණෙන වෛද්‍යවරුන් සහ කාලසටහන්",
    "doctors.subtitle":
      "ශාඛාව, විශේෂඥ ක්ෂේත්‍රය හෝ දිනය අනුව වෛද්‍යවරුන් සොයා WhatsApp හරහා වෙන්කරවා ගන්න.",
    "doctors.allCenters": "සියලුම චැනලින් මධ්‍යස්ථාන",
    "doctors.allSpecialties": "සියලුම විශේෂඥ ක්ෂේත්‍ර",
    "doctors.dayLabel": "සතියේ දිනය",
    "doctors.allDays": "සියලුම දින",
    "doctors.reset": "පෙරහන් ඉවත් කරන්න",
    "doctors.foundOne": "වෛද්‍යවරයෙකු හමුවිය",
    "doctors.foundMany": "වෛද්‍යවරුන් හමුවිය",
    "doctors.tba": "කාලසටහන ඉදිරියේදී දැනුම් දෙනු ලැබේ. WhatsApp හරහා විමසන්න.",
    "doctors.bookBtn": "WhatsApp හරහා වෙන්කරන්න",
    "doctors.empty": "තෝරාගත් තොරතුරු වලට ගැලපෙන වෛද්‍යවරුන් නොමැත.",
    "doctors.showAll": "සියලුම වෛද්‍යවරුන් පෙන්වන්න",

    // Days
    "day.monday": "සඳුදා",
    "day.tuesday": "අඟහරුවාදා",
    "day.wednesday": "බදාදා",
    "day.thursday": "බ්‍රහස්පතින්දා",
    "day.friday": "සිකුරාදා",
    "day.saturday": "සෙනසුරාදා",
    "day.sunday": "ඉරිදා",

    // Booking
    "booking.eyebrow": "විනාඩියකින් වෙන්කරන්න",
    "booking.title": "WhatsApp විමසීම් සහ වෙන්කරවා ගැනීම්",
    "booking.subtitle":
      "පහත විස්තර පුරවන්න. ඔබගේ පණිවිඩය සූදානම් කර WhatsApp විවෘත වනු ඇත. අපගේ කණ්ඩායම වේලාව තහවුරු කරනු ඇත.",
    "booking.tabChanneling": "වෛද්‍ය චැනලින්",
    "booking.tabTest": "රසායනාගාර / රුධිර පරීක්ෂණ",
    "booking.centerLabel": "කැමති චැනලින් මධ්‍යස්ථානය",
    "booking.centerPlaceholder": "මධ්‍යස්ථානයක් තෝරන්න",
    "booking.doctorLabel": "වෛද්‍යවරයා",
    "booking.doctorPlaceholder": "වෛද්‍යවරයෙකු තෝරන්න",
    "booking.doctorHint": "වෛද්‍යවරුන් බැලීමට පළමුව මධ්‍යස්ථානයක් තෝරන්න.",
    "booking.locationLabel": "මධ්‍යස්ථානය / නිවසට පැමිණීම",
    "booking.locationPlaceholder": "මධ්‍යස්ථානයක් හෝ නිවසට පැමිණීම තෝරන්න",
    "booking.homeVisitOption": "නිවසට පැමිණීම (නිවසේදී සාම්පල ලබා ගැනීම)",
    "booking.testLabel": "අවශ්‍ය පරීක්ෂණය",
    "booking.testPlaceholder": "පරීක්ෂණයක් තෝරන්න",
    "booking.dateLabel": "දිනය",
    "booking.nameLabel": "රෝගියාගේ නම",
    "booking.namePlaceholder": "රෝගියාගේ සම්පූර්ණ නම",
    "booking.submitBtn": "WhatsApp හරහා ඉල්ලීම යවන්න",
    "booking.submittingBtn": "සුරකිමින් WhatsApp විවෘත වේ...",
    "booking.nothingSent": "ඔබ WhatsApp හි Send ඔබන තෙක් පණිවිඩය යවනු නොලැබේ.",
    "booking.previewTitle": "පණිවිඩයේ පෙරදසුන",
    "booking.previewSubtitle": "WhatsApp හි ස්වයංක්‍රීයව සටහන් වන පණිවිඩය මෙයයි.",

    // News Page
    "news.badge": "පුවත්, සෞඛ්‍ය ලිපි සහ ඡායාරූප එකතුව",
    "news.title": "ලක්සෙත පුවත් සහ ප්‍රජා යාවත්කාලීන",
    "news.subtitle":
      "අපගේ නවතම නිවේදන, විශේෂඥ සායන තොරතුරු, සෞඛ්‍ය ලිපි සහ ඡායාරූප බලන්න.",
    "news.all": "සියල්ල",
    "news.searchPlaceholder": "පුවත් සොයන්න...",
    "news.readMore": "සම්පූර්ණ ලිපිය කියවන්න →",
    "news.empty": "ගැලපෙන පුවත් කිසිවක් හමු නොවීය.",

    // Footer
    "footer.tagline":
      "ශ්‍රී ලංකාව පුරා නිවැරදි රසායනාගාර පරීක්ෂණ සහ විශේෂඥ වෛද්‍ය චැනලින් සේවාව.",
    "footer.quickLinks": "ඉක්මන් සබැඳි",
    "footer.aboutGallery": "අප ගැන සහ ඡායාරූප",
    "footer.centers": "චැනලින් මධ්‍යස්ථාන",
    "footer.doctors": "වෛද්‍ය කාලසටහන්",
    "footer.tests": "රසායනාගාර පරීක්ෂණ",
    "footer.newsPosts": "පුවත් සහ ලිපි",
    "footer.workingHours": "විවෘත වේලාවන්",
    "footer.contactDesk": "සම්බන්ධ වන්න",
    "footer.chatWa": "WhatsApp හරහා කතා කරන්න",
    "footer.rights": "සියලුම හිමිකම් ඇවිරිණි.",
  },

  ta: {
    // Header & Nav
    "brand.tagline": "நோயறிதல் சேவை",
    "nav.about": "எங்களைப் பற்றி",
    "nav.centers": "மையங்கள்",
    "nav.doctors": "மருத்துவர்கள்",
    "nav.tests": "பரிசோதனைகள்",
    "nav.news": "செய்திகள்",
    "nav.newsFull": "செய்திகள் & நிறுவன தகவல்கள்",
    "nav.bookNow": "முன்பதிவு செய்க",
    "nav.bookMobile": "மருத்துவர் அல்லது பரிசோதனை முன்பதிவு",

    // Hero
    "hero.badge": "நம்பகமான நோயறிதல் & நிபுணர் மருத்துவ சேவை",
    "hero.titleStart": "துல்லியமான ஆய்வக பரிசோதனைகள் &",
    "hero.titleHighlight": "நிபுணர் மருத்துவ சேவை",
    "hero.titleEnd": "உங்கள் அருகில்.",
    "hero.subtitle":
      "விரைவான, நம்பகமான இரத்தப் பரிசோதனைகள் மற்றும் நிபுணர் மருத்துவர் முன்பதிவுகளை எங்கள் கிளைகள் மூலம் WhatsApp இல் நொடிகளில் மேற்கொள்ளுங்கள்.",
    "hero.ctaBook": "மருத்துவர் / பரிசோதனை முன்பதிவு",
    "hero.ctaBranch": "கிளையைக் கண்டறியவும்",
    "hero.ctaNews": "சமீபத்திய செய்திகள்",
    "hero.pill1Title": "உயர் தரம்",
    "hero.pill1Sub": "தரக் கட்டுப்பாடு",
    "hero.pill2Title": "அதே நாளில்",
    "hero.pill2Sub": "டிஜிட்டல் அறிக்கைகள்",
    "hero.pill3Title": "எங்கள் கிளைகள்",
    "hero.pill3Sub": "வசதியான மையங்கள்",
    "hero.deskTitle": "உடனடி WhatsApp உதவி",
    "hero.deskSub": "மருத்துவர் நேரம் மற்றும் பரிசோதனை விவரங்களை எப்போதும் அறியலாம்",

    // About & Highlights
    "about.eyebrow": "லக்செத பற்றி",
    "about.title": "நம்பிக்கையின் அடிப்படையில் நவீன நோயறிதல்",
    "about.subtitle":
      "லக்செத நோயறிதல் சேவை உயர்தர ஆய்வகத் தரங்களையும் எளிதான நிபுணர் மருத்துவ சேவையையும் இணைத்து துல்லியமான சிகிச்சையை வழங்குகிறது.",
    "about.point1": "தினசரி உள் மற்றும் வெளி ஆய்வக தர உத்தரவாதம்",
    "about.point2": "பல மாதிரி சேகரிப்பு மையங்கள் மற்றும் நிபுணர் மருத்துவ நிலையங்கள்",
    "about.point3": "நேரடி WhatsApp அறிக்கை அனுப்புதல் மற்றும் முன்பதிவு உறுதிப்படுத்தல்",
    "about.h1Title": "நவீன தானியங்கி பகுப்பாய்விகள்",
    "about.h1Desc": "துல்லியமான பரிசோதனை முடிவுகளை வழங்கும் நவீன ஆய்வக உபகரணங்கள்.",
    "about.h2Title": "தகுதிவாய்ந்த மருத்துவ நிபுணர்கள்",
    "about.h2Desc": "அனுபவம் வாய்ந்த ஆய்வக தொழில்நுட்ப வல்லுநர்கள் மற்றும் நிபுணர் மருத்துவர்கள்.",
    "about.h3Title": "நோயாளிகளுக்கு எளிதான சேவை",
    "about.h3Desc": "காலை மாதிரி சேகரிப்பு மற்றும் உடனடி WhatsApp அறிக்கைகள்.",

    // News Spotlight & Socials
    "spotlight.eyebrow": "வாராந்திர முக்கிய செய்திகள் & அறிவிப்புகள்",
    "spotlight.title": "லக்செத தகவல்கள் & சமூக செய்திகள்",
    "spotlight.allNews": "அனைத்து செய்திகள்",
    "spotlight.pinned": "முக்கியமானது",
    "spotlight.switchesEvery": "நிமிடத்திற்கு ஒருமுறை மாறும்",
    "spotlight.readMore": "முழு விவரம் & புகைப்படங்களைப் பார்க்க",
    "spotlight.empty": "இந்த வாரம் புதிய அறிவிப்புகள் எதுவுமில்லை.",
    "spotlight.archive": "பழைய செய்திகளைப் பார்க்க இங்கே கிளிக் செய்க",
    "social.eyebrow": "சமூக வலைத்தளங்களில் இணையுங்கள்",
    "social.title": "லக்செத நோயறிதல் சேவையைப் பின்தொடரவும்",
    "social.subtitle":
      "மருத்துவ முகாம்கள், புதிய நிபுணர் வருகைகள் மற்றும் ஆரோக்கிய குறிப்புகளை அறிந்து கொள்ளுங்கள்.",

    // Doctors
    "doctors.eyebrow": "நிபுணர் மருத்துவ சேவை",
    "doctors.title": "வருகை தரும் மருத்துவர்கள் & நேர அட்டவணை",
    "doctors.subtitle":
      "கிளை, மருத்துவத் துறை அல்லது வாரத்தின் நாள் அடிப்படையில் தேடி WhatsApp மூலம் முன்பதிவு செய்யுங்கள்.",
    "doctors.allCenters": "அனைத்து மருத்துவ மையங்கள்",
    "doctors.allSpecialties": "அனைத்து துறைகள்",
    "doctors.dayLabel": "வாரத்தின் நாள்",
    "doctors.allDays": "அனைத்து நாட்கள்",
    "doctors.reset": "வடிகட்டிகளை மீட்டமை",
    "doctors.foundOne": "மருத்துவர் உள்ளார்",
    "doctors.foundMany": "மருத்துவர்கள் உள்ளனர்",
    "doctors.tba": "நேர அட்டவணை விரைவில் அறிவிக்கப்படும். WhatsApp மூலம் விசாரிக்கவும்.",
    "doctors.bookBtn": "WhatsApp மூலம் முன்பதிவு",
    "doctors.empty": "தேர்ந்தெடுத்த விவரங்களுக்குப் பொருந்தும் மருத்துவர்கள் இல்லை.",
    "doctors.showAll": "அனைத்து மருத்துவர்களையும் காட்டு",

    // Days
    "day.monday": "திங்கள்",
    "day.tuesday": "செவ்வாய்",
    "day.wednesday": "புதன்",
    "day.thursday": "வியாழன்",
    "day.friday": "வெள்ளி",
    "day.saturday": "சனி",
    "day.sunday": "ஞாயிறு",

    // Booking
    "booking.eyebrow": "ஒரு நிமிடத்தில் முன்பதிவு",
    "booking.title": "WhatsApp விசாரணை & முன்பதிவு",
    "booking.subtitle":
      "கீழே உள்ள விவரங்களை நிரப்பவும். உங்கள் செய்தி தயாராக WhatsApp திறக்கப்படும். எங்கள் குழு நேரத்தை உறுதிப்படுத்தும்.",
    "booking.tabChanneling": "மருத்துவர் முன்பதிவு",
    "booking.tabTest": "ஆய்வக / இரத்தப் பரிசோதனை",
    "booking.centerLabel": "விரும்பும் மருத்துவ மையம்",
    "booking.centerPlaceholder": "மையத்தைத் தேர்ந்தெடுக்கவும்",
    "booking.doctorLabel": "மருத்துவர்",
    "booking.doctorPlaceholder": "மருத்துவரைத் தேர்ந்தெடுக்கவும்",
    "booking.doctorHint": "மருத்துவர்களைப் பார்க்க முதலில் மையத்தைத் தேர்ந்தெடுக்கவும்.",
    "booking.locationLabel": "மையம் / வீட்டு வருகை",
    "booking.locationPlaceholder": "மையம் அல்லது வீட்டு வருகையைத் தேர்ந்தெடுக்கவும்",
    "booking.homeVisitOption": "வீட்டு வருகை (வீட்டிலேயே மாதிரி சேகரிப்பு)",
    "booking.testLabel": "தேவையான பரிசோதனை",
    "booking.testPlaceholder": "பரிசோதனையைத் தேர்ந்தெடுக்கவும்",
    "booking.dateLabel": "விரும்பும் தேதி",
    "booking.nameLabel": "நோயாளியின் பெயர்",
    "booking.namePlaceholder": "நோயாளியின் முழுப் பெயர்",
    "booking.submitBtn": "WhatsApp மூலம் கோரிக்கை அனுப்புக",
    "booking.submittingBtn": "சேமித்து WhatsApp திறக்கிறது...",
    "booking.nothingSent": "நீங்கள் WhatsApp இல் Send அழுத்தும் வரை செய்தி அனுப்பப்படாது.",
    "booking.previewTitle": "உங்கள் செய்தி முன்னோட்டம்",
    "booking.previewSubtitle": "இதுவே WhatsApp இல் தானாகத் தட்டச்சு செய்யப்படும்.",

    // News Page
    "news.badge": "செய்திகள், மருத்துவக் கட்டுரைகள் & புகைப்படங்கள்",
    "news.title": "லக்செத செய்திகள் & சமூக தகவல்கள்",
    "news.subtitle":
      "எங்கள் சமீபத்திய அறிவிப்புகள், மருத்துவ முகாம் விவரங்கள், ஆரோக்கிய கட்டுரைகள் மற்றும் புகைப்படங்களைப் பாருங்கள்.",
    "news.all": "அனைத்தும்",
    "news.searchPlaceholder": "செய்திகளைத் தேடுங்கள்...",
    "news.readMore": "முழு கட்டுரையைப் படிக்க →",
    "news.empty": "உங்கள் தேடலுக்குப் பொருந்தும் செய்திகள் இல்லை.",

    // Footer
    "footer.tagline":
      "இலங்கை முழுவதும் துல்லியமான ஆய்வகப் பரிசோதனைகள் மற்றும் நிபுணர் மருத்துவ சேவை.",
    "footer.quickLinks": "விரைவு இணைப்புகள்",
    "footer.aboutGallery": "எங்களைப் பற்றி & புகைப்படங்கள்",
    "footer.centers": "மருத்துவ மையங்கள்",
    "footer.doctors": "மருத்துவர் நேர அட்டவணை",
    "footer.tests": "ஆய்வக பரிசோதனைகள்",
    "footer.newsPosts": "செய்திகள் & பதிவுகள்",
    "footer.workingHours": "வேலை நேரங்கள்",
    "footer.contactDesk": "தொடர்பு கொள்ள",
    "footer.chatWa": "WhatsApp இல் உரையாடுங்கள்",
    "footer.rights": "அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.",
  },
} as const;

export type TranslationKey = keyof typeof TRANSLATIONS.en;

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => {},
  t: (key) => TRANSLATIONS.en[key],
});

const STORAGE_KEY = "laksetha_lang";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>("en");

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "si" || saved === "en" || saved === "ta") {
      setLangState(saved);
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (next: Language) => {
    setLangState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  };

  const t = (key: TranslationKey): string => {
    return TRANSLATIONS[lang][key] ?? TRANSLATIONS.en[key];
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}