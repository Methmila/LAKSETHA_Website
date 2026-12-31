import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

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
    "nav.home": "Home",
    "nav.booking": "Booking",
    "nav.labTests": "Lab Tests",
    "nav.about": "About",
    "nav.centers": "Centers",
    "nav.doctors": "Doctors",
    "nav.tests": "Tests",
    "nav.news": "News",
    "nav.newsFull": "News & Company Updates",
    "nav.bookNow": "Book Now",
    "nav.bookMobile": "Book Doctor or Test",

    // Hero
    "hero.badge": "Trusted pathology laboratory services",
    "hero.titleStart": "Reliable blood tests &",
    "hero.titleHighlight": "digital lab reports",
    "hero.titleEnd": "made convenient.",
    "hero.subtitle":
      "Accurate pathology testing, same-day digital reports and convenient home blood sample collection. Specialist appointments are also available at select centers.",
    "hero.ctaBook": "Channel Doctor / Book Test",
    "hero.ctaBranch": "Find a Branch",
    "hero.ctaNews": "Latest News",
    "hero.pill1Title": "ISO-Certified",
    "hero.pill1Sub": "Quality Assurance",
    "hero.pill2Title": "Same-Day",
    "hero.pill2Sub": "Digital Reports",
    "hero.pill3Title": "Home Collection",
    "hero.pill3Sub": "Blood samples at your door",
    "hero.deskTitle": "Instant WhatsApp Desk",
    "hero.deskSub": "Check doctor availability & test prep anytime",
    "hero.searchPlaceholder": "Search tests or biomarkers",
    "hero.testAccuracy": "Test accuracy",
    "hero.bookingTitle": "Smart WhatsApp Booking & Reports",
    "hero.bookingCopy":
      "Book blood collection, ask about test preparation, and receive digital reports through a helpful WhatsApp conversation.",
    "hero.bookingButton": "Book a test on WhatsApp",
    "hero.photoFallback": "Laksetha Laboratory",
    "hero.modernFacility": "Modern Diagnostic Facility",
    "search.submit": "Search",
    "search.clear": "Clear search",
    "search.noResults": "No matching tests found",

    // Diagnostic Tests
    "tests.pricing": "LKR pricing on request",
    "tests.free": "Free of Charge",
    "tests.available": "tests available",
    "tests.viewAll": "View All 331 Tests",
    "tests.backHome": "Back to Home",
    "tests.fullCatalogTitle": "Full Lab Test Catalog",
    "tests.fullCatalogSubtitle":
      "Search all laboratory tests, preparation notes and current prices.",
    "tests.catalogSearch": "Search tests, categories or test codes",
    "tests.categoryAll": "All",
    "tests.homeVisitAvailable": "Home Visit Available",
    "tests.matching": "matching tests",
    "tests.selectedTest": "Selected Test",
    "tests.noPreparation": "Preparation details available on request",
    "tests.loadMore": "Load More",
    "tests.bookNow": "Book Now",
    "tests.noResults":
      "No tests match your search. Try another test name or preparation note.",
    "compact.viewAll": "View All",
    "compact.viewMore": "View More",
    "compact.more": "more",
    "compact.showLess": "Show Less",

    // About & Highlights
    "about.eyebrow": "About Laksetha",
    "about.title": "Modern Diagnostics Built on Trust",
    "about.subtitle":
      "Laksetha Diagnostic Service combines accredited laboratory standards with accessible specialist doctor channeling so patients receive timely, accurate care.",
    "about.point1":
      "Strict daily internal & external laboratory quality assurance",
    "about.point2":
      "Multiple sample collection points & specialist channeling centers",
    "about.point3":
      "Direct WhatsApp report delivery & appointment confirmation",
    "about.h1Title": "Automated Precision Analyzers",
    "about.h1Desc":
      "Calibrated diagnostic equipment delivering high-accuracy pathology results.",
    "about.h2Title": "Qualified Medical Professionals",
    "about.h2Desc":
      "Experienced MLTs, phlebotomists, and visiting specialist consultants.",
    "about.h3Title": "Patient-First Convenience",
    "about.h3Desc":
      "Early morning sample collection hours across branches and instant WhatsApp reports.",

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
    "doctors.tba":
      "Schedule to be announced. Inquire via WhatsApp for next session.",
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
    "booking.locationLabel": "Preferred Center",
    "booking.locationPlaceholder": "Select a center",
    "booking.homeVisitOption": "Home Visit Blood Collection",
    "booking.nearestCenterLabel": "Nearest Center",
    "booking.nearestCenterPlaceholder": "Select the nearest center",
    "booking.travelChargeNotice":
      "Rs. 120 is charged per 1 km from the selected nearest center.",
    "booking.homeAddressLabel": "Home Address / Landmark",
    "booking.homeAddressPlaceholder":
      "House number, street, village or nearby landmark",
    "booking.phoneLabel": "Phone Number",
    "booking.phonePlaceholder": "Example: 071 234 5678",
    "booking.shareLocation": "Share My Live / Current Location",
    "booking.locationLoading": "Getting your location...",
    "booking.locationDenied":
      "Location permission was denied or unavailable. You can paste a Google Maps link instead.",
    "booking.locationUnavailable":
      "Live location sharing is unavailable in this browser. Paste a Google Maps link instead.",
    "booking.pasteLocationLabel": "Or paste Google Maps link",
    "booking.previewLocation": "Preview on Google Maps",
    "booking.clearLocation": "Clear",
    "booking.testLabel": "Required Test",
    "booking.testPlaceholder": "Select a test",
    "booking.dateLabel": "Preferred Date",
    "booking.nameLabel": "Patient Name",
    "booking.namePlaceholder": "Full name of the patient",
    "booking.submitBtn": "Send Request via WhatsApp",
    "booking.submittingBtn": "Saving & Opening WhatsApp...",
    "booking.nothingSent": "Nothing is sent until you press send in WhatsApp.",
    "booking.previewTitle": "Your message preview",
    "booking.previewSubtitle":
      "This is exactly what will be typed into WhatsApp for you.",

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
    "media.center": "Center",
    "media.hotline": "Hotline",
    "media.whatsappUnavailable": "WhatsApp unavailable",
    "media.photo": "Photo",
    "media.video": "Video",
    "footer.rights": "All rights reserved.",
  },

  si: {
    // Header & Nav
    "brand.tagline": "රෝග විනිශ්චය සේවාව",
    "nav.home": "මුල් පිටුව",
    "nav.booking": "වෙන්කරවා ගැනීම",
    "nav.labTests": "රසායනාගාර පරීක්ෂණ",
    "nav.about": "අප ගැන",
    "nav.centers": "මධ්‍යස්ථාන",
    "nav.doctors": "වෛද්‍යවරු",
    "nav.tests": "පරීක්ෂණ",
    "nav.news": "පුවත්",
    "nav.newsFull": "පුවත් සහ ආයතනික තොරතුරු",
    "nav.bookNow": "දැන් වෙන්කරන්න",
    "nav.bookMobile": "වෛද්‍යවරයෙකු හෝ පරීක්ෂණයක් වෙන්කරන්න",

    // Hero
    "hero.badge": "විශ්වාසදායක ව්‍යාධි රසායනාගාර සේවාව",
    "hero.titleStart": "විශ්වාසදායක රුධිර පරීක්ෂණ සහ",
    "hero.titleHighlight": "ඩිජිටල් රසායනාගාර වාර්තා",
    "hero.titleEnd": "ඔබට පහසුවෙන්.",
    "hero.subtitle":
      "නිවැරදි ව්‍යාධි පරීක්ෂණ, එදිනම ඩිජිටල් වාර්තා සහ නිවසේදී රුධිර සාම්පල ලබාගැනීම. තෝරාගත් මධ්‍යස්ථානවල විශේෂඥ වෛද්‍ය හමුවීම් ද ඇත.",
    "hero.ctaBook": "වෛද්‍ය චැනලින් / පරීක්ෂණ වෙන්කරන්න",
    "hero.ctaBranch": "ශාඛාවක් සොයන්න",
    "hero.ctaNews": "නවතම පුවත්",
    "hero.pill1Title": "ISO සහතික ලත්",
    "hero.pill1Sub": "තත්ත්ව සහතිකය",
    "hero.pill2Title": "එදිනම",
    "hero.pill2Sub": "ඩිජිටල් වාර්තා",
    "hero.pill3Title": "නිවසේ සාම්පල එකතු කිරීම",
    "hero.pill3Sub": "ඔබේ නිවසේදීම රුධිර සාම්පල",
    "hero.deskTitle": "ක්ෂණික WhatsApp සේවාව",
    "hero.deskSub": "වෛද්‍යවරුන්ගේ වේලාවන් සහ පරීක්ෂණ උපදෙස් ඕනෑම වේලාවක විමසන්න",
    "hero.searchPlaceholder": "පරීක්ෂණ හෝ දර්ශක සොයන්න",
    "hero.testAccuracy": "පරීක්ෂණ නිරවද්‍යතාව",
    "hero.bookingTitle": "WhatsApp වෙන්කිරීම් සහ වාර්තා",
    "hero.bookingCopy":
      "රුධිර සාම්පල එකතු කිරීම වෙන්කරවා ගන්න, පරීක්ෂණ සූදානම විමසන්න සහ ඩිජිටල් වාර්තා ලබාගන්න.",
    "hero.bookingButton": "WhatsApp මගින් පරීක්ෂණයක් වෙන්කරන්න",
    "hero.photoFallback": "Laksetha රසායනාගාරය",
    "hero.modernFacility": "නවීන රෝග විනිශ්චය මධ්‍යස්ථානය",
    "search.submit": "සොයන්න",
    "search.clear": "සෙවුම ඉවත් කරන්න",
    "search.noResults": "ගැළපෙන පරීක්ෂණ නොමැත",

    // Diagnostic Tests
    "tests.pricing": "LKR මිල විමසීම සඳහා",
    "tests.free": "ගාස්තු රහිත",
    "tests.available": "පරීක්ෂණ තිබේ",
    "tests.viewAll": "පරීක්ෂණ 331ම බලන්න",
    "tests.backHome": "මුල් පිටුවට ආපසු",
    "tests.fullCatalogTitle": "සම්පූර්ණ රසායනාගාර පරීක්ෂණ නාමාවලිය",
    "tests.fullCatalogSubtitle":
      "සියලු රසායනාගාර පරීක්ෂණ, සූදානම් කිරීම් සහ වත්මන් මිල සොයන්න.",
    "tests.catalogSearch": "පරීක්ෂණ, කාණ්ඩ හෝ කේත අංකය සොයන්න",
    "tests.categoryAll": "සියල්ල",
    "tests.homeVisitAvailable": "නිවසේ පරීක්ෂණ ලබාගත හැකි",
    "tests.matching": "ගැළපෙන පරීක්ෂණ",
    "tests.selectedTest": "තෝරාගත් පරීක්ෂණය",
    "tests.noPreparation": "සූදානම්කරණ තොරතුරු ඉල්ලුම මත ලබාදෙනු ලැබේ",
    "tests.loadMore": "තව පෙන්වන්න",
    "tests.bookNow": "දැන් වෙන්කරන්න",
    "tests.noResults": "ඔබේ සෙවුමට ගැළපෙන පරීක්ෂණ නැත. වෙනත් වචනයක් උත්සාහ කරන්න.",
    "compact.viewAll": "සියල්ල බලන්න",
    "compact.viewMore": "තව බලන්න",
    "compact.more": "තවත්",
    "compact.showLess": "අඩුවෙන් පෙන්වන්න",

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
    "booking.locationLabel": "කැමති මධ්‍යස්ථානය",
    "booking.locationPlaceholder": "මධ්‍යස්ථානයක් තෝරන්න",
    "booking.homeVisitOption": "නිවසේ රුධිර සාම්පල එකතු කිරීම",
    "booking.nearestCenterLabel": "ආසන්නම මධ්‍යස්ථානය",
    "booking.nearestCenterPlaceholder": "ආසන්නතම මධ්‍යස්ථානය තෝරන්න",
    "booking.travelChargeNotice":
      "තෝරාගත් ආසන්නතම මධ්‍යස්ථානයෙන් එක් කිලෝමීටරයකට රු. 120 ක් ගෙවිය යුතුය.",
    "booking.homeAddressLabel": "නිවාස ලිපිනය / අදාල ස්ථානය",
    "booking.homeAddressPlaceholder": "නිවහන අංකය, වීදිය, ගම හෝ ආසන්න සලකුණ",
    "booking.phoneLabel": "දුරකථන අංකය",
    "booking.phonePlaceholder": "උදා: 071 234 5678",
    "booking.shareLocation": "මගේ පවතින / සජීවී ස්ථානය බෙදාගන්න",
    "booking.locationLoading": "ස්ථානය ලබාගනිමින්...",
    "booking.locationDenied":
      "ස්ථාන අවසරය ප්‍රතික්ෂේප කරන ලදී හෝ නොමැත. Google Maps සබැඳියක් ඇතුළත් කරන්න.",
    "booking.locationUnavailable":
      "මෙම බ්‍රව්සරය සජීවී ස්ථාන බෙදාගැනීමට සහාය නොදක්වයි. Google Maps සබැඳියක් ඇතුළත් කරන්න.",
    "booking.pasteLocationLabel": "හෝ Google Maps සබැඳිය අලවන්න",
    "booking.previewLocation": "Google Maps හි පෙරදසුන්",
    "booking.clearLocation": "ඉවත් කරන්න",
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
    "media.center": "මධ්‍යස්ථානය",
    "media.hotline": "හොට්ලයින්",
    "media.whatsappUnavailable": "WhatsApp නොමැත",
    "media.photo": "ඡායාරූපය",
    "media.video": "වීඩියෝ",
    "footer.rights": "සියලුම හිමිකම් ඇවිරිණි.",
  },

  ta: {
    // Header & Nav
    "brand.tagline": "நோயறிதல் சேவை",
    "nav.home": "முகப்பு",
    "nav.booking": "முன்பதிவு",
    "nav.labTests": "ஆய்வக பரிசோதனைகள்",
    "nav.about": "எங்களைப் பற்றி",
    "nav.centers": "மையங்கள்",
    "nav.doctors": "மருத்துவர்கள்",
    "nav.tests": "பரிசோதனைகள்",
    "nav.news": "செய்திகள்",
    "nav.newsFull": "செய்திகள் & நிறுவன தகவல்கள்",
    "nav.bookNow": "முன்பதிவு செய்க",
    "nav.bookMobile": "மருத்துவர் அல்லது பரிசோதனை முன்பதிவு",

    // Hero
    "hero.badge": "நம்பகமான நோயியல் ஆய்வக சேவைகள்",
    "hero.titleStart": "நம்பகமான இரத்தப் பரிசோதனைகள் &",
    "hero.titleHighlight": "டிஜிட்டல் ஆய்வக அறிக்கைகள்",
    "hero.titleEnd": "இப்போது எளிதாக.",
    "hero.subtitle":
      "துல்லியமான நோயியல் பரிசோதனைகள், அதே நாளில் டிஜிட்டல் அறிக்கைகள் மற்றும் வீட்டிலேயே இரத்த மாதிரி சேகரிப்பு. தேர்ந்தெடுக்கப்பட்ட மையங்களில் நிபுணர் மருத்துவர் ஆலோசனையும் கிடைக்கும்.",
    "hero.ctaBook": "மருத்துவர் / பரிசோதனை முன்பதிவு",
    "hero.ctaBranch": "கிளையைக் கண்டறியவும்",
    "hero.ctaNews": "சமீபத்திய செய்திகள்",
    "hero.pill1Title": "ISO சான்றளிக்கப்பட்ட",
    "hero.pill1Sub": "தர உத்தரவாதம்",
    "hero.pill2Title": "அதே நாளில்",
    "hero.pill2Sub": "டிஜிட்டல் அறிக்கைகள்",
    "hero.pill3Title": "வீட்டு மாதிரி சேகரிப்பு",
    "hero.pill3Sub": "உங்கள் வீட்டிலேயே இரத்த மாதிரி",
    "hero.deskTitle": "உடனடி WhatsApp உதவி",
    "hero.deskSub": "மருத்துவர் நேரம் மற்றும் பரிசோதனை விவரங்களை எப்போதும் அறியலாம்",
    "hero.searchPlaceholder": "பரிசோதனைகள் அல்லது குறியீடுகளைத் தேடுங்கள்",
    "hero.testAccuracy": "பரிசோதனை துல்லியம்",
    "hero.bookingTitle": "WhatsApp முன்பதிவு & அறிக்கைகள்",
    "hero.bookingCopy":
      "இரத்த மாதிரி சேகரிப்பை முன்பதிவு செய்யவும், பரிசோதனை தயாரிப்பைக் கேட்கவும், டிஜிட்டல் அறிக்கைகளைப் பெறவும்.",
    "hero.bookingButton": "WhatsApp இல் பரிசோதனை முன்பதிவு",
    "hero.photoFallback": "Laksetha ஆய்வகம்",
    "hero.modernFacility": "நவீன நோயறிதல் வசதி",
    "search.submit": "தேடு",
    "search.clear": "தேடலை அழி",
    "search.noResults": "பொருந்தும் பரிசோதனைகள் இல்லை",

    // Diagnostic Tests
    "tests.pricing": "LKR விலை விவரங்களுக்கு தொடர்பு கொள்ளவும்",
    "tests.free": "கட்டணம் இல்லை",
    "tests.available": "பரிசோதனைகள் கிடைக்கின்றன",
    "tests.viewAll": "331 பரிசோதனைகளையும் பார்க்க",
    "tests.backHome": "முகப்புக்குத் திரும்ப",
    "tests.fullCatalogTitle": "முழு ஆய்வகப் பரிசோதனைப் பட்டியல்",
    "tests.fullCatalogSubtitle":
      "அனைத்து ஆய்வகப் பரிசோதனைகள், தயாரிப்பு குறிப்புகள் மற்றும் தற்போதைய விலைகளைத் தேடுங்கள்.",
    "tests.catalogSearch": "பரிசோதனை, வகை அல்லது குறியீட்டைக் தேடுங்கள்",
    "tests.categoryAll": "அனைத்தும்",
    "tests.homeVisitAvailable": "வீட்டு சேகரிப்பு கிடைக்கும்",
    "tests.matching": "பொருந்தும் பரிசோதனைகள்",
    "tests.selectedTest": "தேர்ந்தெடுக்கப்பட்ட பரிசோதனை",
    "tests.noPreparation": "தயாரிப்பு விவரங்களை கேட்டறியுங்கள்",
    "tests.loadMore": "மேலும் ஏற்று",
    "tests.bookNow": "முன்பதிவு செய்க",
    "tests.noResults":
      "உங்கள் தேடலுக்கு பொருந்தும் பரிசோதனைகள் இல்லை. வேறு சொல்லை முயற்சிக்கவும்.",
    "compact.viewAll": "அனைத்தையும் பார்க்க",
    "compact.viewMore": "மேலும் பார்க்க",
    "compact.more": "மேலும்",
    "compact.showLess": "குறைவாகக் காட்டு",

    // About & Highlights
    "about.eyebrow": "லக்செத பற்றி",
    "about.title": "நம்பிக்கையின் அடிப்படையில் நவீன நோயறிதல்",
    "about.subtitle":
      "லக்செத நோயறிதல் சேவை உயர்தர ஆய்வகத் தரங்களையும் எளிதான நிபுணர் மருத்துவ சேவையையும் இணைத்து துல்லியமான சிகிச்சையை வழங்குகிறது.",
    "about.point1": "தினசரி உள் மற்றும் வெளி ஆய்வக தர உத்தரவாதம்",
    "about.point2": "பல மாதிரி சேகரிப்பு மையங்கள் மற்றும் நிபுணர் மருத்துவ நிலையங்கள்",
    "about.point3":
      "நேரடி WhatsApp அறிக்கை அனுப்புதல் மற்றும் முன்பதிவு உறுதிப்படுத்தல்",
    "about.h1Title": "நவீன தானியங்கி பகுப்பாய்விகள்",
    "about.h1Desc": "துல்லியமான பரிசோதனை முடிவுகளை வழங்கும் நவீன ஆய்வக உபகரணங்கள்.",
    "about.h2Title": "தகுதிவாய்ந்த மருத்துவ நிபுணர்கள்",
    "about.h2Desc":
      "அனுபவம் வாய்ந்த ஆய்வக தொழில்நுட்ப வல்லுநர்கள் மற்றும் நிபுணர் மருத்துவர்கள்.",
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
    "doctors.tba":
      "நேர அட்டவணை விரைவில் அறிவிக்கப்படும். WhatsApp மூலம் விசாரிக்கவும்.",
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
    "booking.locationLabel": "விரும்பும் மையம்",
    "booking.locationPlaceholder": "மையத்தைத் தேர்ந்தெடுக்கவும்",
    "booking.homeVisitOption": "வீட்டு இரத்த மாதிரி சேகரிப்பு",
    "booking.nearestCenterLabel": "அருகிலுள்ள மையம்",
    "booking.nearestCenterPlaceholder": "அருகிலுள்ள மையத்தைத் தேர்ந்தெடுக்கவும்",
    "booking.travelChargeNotice":
      "தேர்ந்தெடுக்கப்பட்ட அருகிலுள்ள மையத்திலிருந்து 1 கி.மீக்கு ரூ. 120 வசூலிக்கப்படும்.",
    "booking.homeAddressLabel": "வீட்டு முகவரி / முக்கிய அடையாளம்",
    "booking.homeAddressPlaceholder":
      "வீட்டு எண், தெரு, கிராமம் அல்லது அருகிலுள்ள அடையாளம்",
    "booking.phoneLabel": "தொலைபேசி எண்",
    "booking.phonePlaceholder": "உதாரணம்: 071 234 5678",
    "booking.shareLocation": "எனது தற்போதைய / நேரலை இருப்பிடத்தைப் பகிரவும்",
    "booking.locationLoading": "இருப்பிடம் பெறப்படுகிறது...",
    "booking.locationDenied":
      "இருப்பிட அனுமதி மறுக்கப்பட்டது அல்லது கிடைக்கவில்லை. Google Maps இணைப்பை ஒட்டவும்.",
    "booking.locationUnavailable":
      "இந்த உலாவியில் நேரலை இருப்பிடப் பகிர்வு இல்லை. Google Maps இணைப்பை ஒட்டவும்.",
    "booking.pasteLocationLabel": "அல்லது Google Maps இணைப்பை ஒட்டவும்",
    "booking.previewLocation": "Google Maps இல் பார்க்க",
    "booking.clearLocation": "அகற்று",
    "booking.testLabel": "தேவையான பரிசோதனை",
    "booking.testPlaceholder": "பரிசோதனையைத் தேர்ந்தெடுக்கவும்",
    "booking.dateLabel": "விரும்பும் தேதி",
    "booking.nameLabel": "நோயாளியின் பெயர்",
    "booking.namePlaceholder": "நோயாளியின் முழுப் பெயர்",
    "booking.submitBtn": "WhatsApp மூலம் கோரிக்கை அனுப்புக",
    "booking.submittingBtn": "சேமித்து WhatsApp திறக்கிறது...",
    "booking.nothingSent":
      "நீங்கள் WhatsApp இல் Send அழுத்தும் வரை செய்தி அனுப்பப்படாது.",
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
    "media.center": "மையம்",
    "media.hotline": "ஹாட்லைன்",
    "media.whatsappUnavailable": "WhatsApp கிடைக்கவில்லை",
    "media.photo": "புகைப்படம்",
    "media.video": "வீடியோ",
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
