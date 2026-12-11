const en = {
  appName: 'KisanMandi Live', tagline: 'Connect Farmers. Share Prices. Grow Together.', home: 'Home', mandi: 'Mandi', create: 'Create', chat: 'Chat', profile: 'Profile',
  search: 'Search crops, farmers, mandis...', recent: 'Recent updates', seeAll: 'See all', noPosts: 'No crop posts yet', noPostsHint: 'Be the first to share a crop update with your community.', retry: 'Try again', loading: 'Loading...', login: 'Login', signup: 'Create account', email: 'Email address', password: 'Password', fullName: 'Full name', phone: 'Mobile number',
  forgotPassword: 'Forgot password?', logout: 'Log out', notifications: 'Notifications', settings: 'Settings', aiAssistant: 'AI Farming Assistant', save: 'Save', cancel: 'Cancel', publish: 'Publish post',
  cropName: 'Crop name', description: 'Description', price: 'Price', priceUnit: 'Price unit', quantity: 'Quantity (optional)', location: 'Village / District / State', addPhotos: 'Add crop photos', noMandi: 'No mandis found', chatEmpty: 'Your conversations will appear here.', follow: 'Follow', following: 'Following', followers: 'Followers', posts: 'Posts',
  signInHeading: 'Welcome back', signInSub: 'Sign in to your farming community.', registerHeading: 'Join the community', registerSub: 'Create your KisanMandi Live account.', role: 'I am a', farmer: 'Farmer', buyer: 'Buyer', state: 'State', district: 'District', send: 'Send', message: 'Type a message...', askAI: 'Ask your farming question...', noNotifications: 'You are all caught up.'
};
const hi: Record<keyof typeof en, string> = {
  appName: 'किसान मंडी लाइव', tagline: 'किसानों को जोड़ें। भाव साझा करें। साथ बढ़ें।', home: 'होम', mandi: 'मंडी', create: 'पोस्ट', chat: 'चैट', profile: 'प्रोफ़ाइल',
  search: 'फसल, किसान या मंडी खोजें...', recent: 'हाल की पोस्ट', seeAll: 'सभी देखें', noPosts: 'अभी कोई फसल पोस्ट नहीं है', noPostsHint: 'अपनी पहली फसल की जानकारी साझा करें।', retry: 'फिर कोशिश करें', loading: 'लोड हो रहा है...', login: 'लॉग इन', signup: 'खाता बनाएं', email: 'ईमेल पता', password: 'पासवर्ड', fullName: 'पूरा नाम', phone: 'मोबाइल नंबर',
  forgotPassword: 'पासवर्ड भूल गए?', logout: 'लॉग आउट', notifications: 'सूचनाएं', settings: 'सेटिंग्स', aiAssistant: 'AI कृषि सहायक', save: 'सेव करें', cancel: 'रद्द करें', publish: 'पोस्ट प्रकाशित करें',
  cropName: 'फसल का नाम', description: 'विवरण', price: 'भाव', priceUnit: 'भाव की इकाई', quantity: 'मात्रा (वैकल्पिक)', location: 'गाँव / जिला / राज्य', addPhotos: 'फसल की फोटो जोड़ें', noMandi: 'कोई मंडी नहीं मिली', chatEmpty: 'आपकी बातचीत यहाँ दिखाई देगी।', follow: 'फॉलो करें', following: 'फॉलो कर रहे हैं', followers: 'फॉलोअर्स', posts: 'पोस्ट',
  signInHeading: 'वापस स्वागत है', signInSub: 'अपने किसान समुदाय में लॉग इन करें।', registerHeading: 'समुदाय से जुड़ें', registerSub: 'अपना किसान मंडी लाइव खाता बनाएं।', role: 'मैं हूँ', farmer: 'किसान', buyer: 'खरीदार', state: 'राज्य', district: 'जिला', send: 'भेजें', message: 'संदेश लिखें...', askAI: 'अपना कृषि प्रश्न पूछें...', noNotifications: 'अभी कोई नई सूचना नहीं है।'
};
export type TranslationKey = keyof typeof en;
export function t(key: TranslationKey, language: 'en' | 'hi' = 'en'): string { return (language === 'hi' ? hi[key] : en[key]) ?? en[key]; }
