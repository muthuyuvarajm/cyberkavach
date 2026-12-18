import type { SupportedLanguage, ScanType } from '../types/cyberkavach.ts';

export interface AwarenessScamExample {
  id: string;
  scamType: string;
  scamTypeTa: string;
  title: string;
  titleTa: string;
  channel: 'SMS' | 'WhatsApp' | 'UPI QR' | 'Phone Call';
  channelTa: string;
  exampleText: string;
  whyRisky: string;
  whyRiskyTa: string;
  safetyTips: string[];
  safetyTipsTa: string[];
  checkChannel: ScanType;
}

export const INDIAN_AWARENESS_SCAMS: AwarenessScamExample[] = [
  {
    id: 'kyc-scam',
    scamType: 'KYC scam',
    scamTypeTa: 'KYC மோசடி',
    title: 'Fake Bank / PAN KYC Update Threat',
    titleTa: 'போலி வங்கி / PAN KYC புதுப்பிப்பு மிரட்டல்',
    channel: 'SMS',
    channelTa: 'SMS',
    exampleText:
      'URGENT: Dear SBI customer, your account will be blocked in 24 hours because PAN KYC is pending. Update now at http://sbi-kyc-verify-update.xyz/login',
    whyRisky:
      'Scammers create panic by claiming your bank account will close tonight. The link goes to a fake lookalike site (.xyz) to steal your netbanking password and OTP.',
    whyRiskyTa:
      'உங்கள் வங்கி கணக்கு இன்று இரவு முடக்கப்படும் என பயமுறுத்துகிறார்கள். போலி இணையதளத்தில் (.xyz) உங்கள் பாஸ்வேர்டு மற்றும் OTP-ஐ திருட முயற்சிக்கிறார்கள்.',
    safetyTips: [
      'Banks never send .xyz, .top, or shortened links to update KYC.',
      'Always open your official bank app directly or visit your branch.',
    ],
    safetyTipsTa: [
      'வங்கிகள் ஒருபோதும் .xyz அல்லது சுருக்கப்பட்ட லிங்க் மூலம் KYC கேட்காது.',
      'எப்போதும் அதிகாரப்பூர்வ வங்கி செயலியை மட்டுமே பயன்படுத்தவும்.',
    ],
    checkChannel: 'message',
  },
  {
    id: 'upi-collect-fraud',
    scamType: 'UPI collect fraud',
    scamTypeTa: 'UPI பண மோசடி',
    title: 'Fake Refund or "Enter UPI PIN to Receive Money"',
    titleTa: 'பணம் பெற UPI PIN உள்ளிடச் சொல்லும் மோசடி',
    channel: 'UPI QR',
    channelTa: 'UPI QR',
    exampleText:
      'upi://pay?pa=cashback.refund99@okaxis&pn=Official%20Refund&am=4999&cu=INR&tn=Scan%20to%20receive%20refund',
    whyRisky:
      'Fraudulent buyers or fake support callers send a UPI collect request or QR code claiming you will receive cashback or payment. Entering your UPI PIN ALWAYS sends money out.',
    whyRiskyTa:
      'பணம் அல்லது கேஷ்பேக் வரப்போவதாகக் கூறி QR ஸ்கேன் செய்யச் சொல்வார்கள். UPI PIN உள்ளிட்டால் உங்கள் கணக்கில் இருந்து பணம் கழிக்கப்படும்.',
    safetyTips: [
      'You NEVER need to enter your UPI PIN or scan a QR code to receive money.',
      'Decline unknown collect requests on PhonePe, GPay, or Paytm immediately.',
    ],
    safetyTipsTa: [
      'பணம் பெறுவதற்கு ஒருபோதும் UPI PIN உள்ளிடவோ QR ஸ்கேன் செய்யவோ தேவையில்லை.',
      'தெரியாத பணக் கோரிக்கைகளை உடனே நிராகரிக்கவும் (Decline).',
    ],
    checkChannel: 'qr',
  },
  {
    id: 'fake-job-offer',
    scamType: 'Fake job offer',
    scamTypeTa: 'போலி வேலை வாய்ப்பு',
    title: 'Part-Time "Like Videos & Earn Daily" Trap',
    titleTa: 'தினமும் ₹5,000 சம்பாதிக்கலாம் என்ற போலி வேலை',
    channel: 'WhatsApp',
    channelTa: 'WhatsApp',
    exampleText:
      'Congrats! Earn Rs 5000 daily from home by rating hotels or liking YouTube videos. Join VIP task group and claim Rs 500 bonus: https://bit.ly/daily-bonus-claim99',
    whyRisky:
      'Scammers pay ₹150–₹300 initially to gain trust, especially targeting college students. Soon they demand large "prepaid task deposits" and vanish with your money.',
    whyRiskyTa:
      'முதலில் சிறிய தொகையைக் கொடுத்து நம்பிக்கையை ஏற்படுத்துவார்கள். பின்னர் "முதலீடு" என பெரிய தொகையைக் கேட்டு ஏமாற்றுவார்கள்.',
    safetyTips: [
      'Real employers never ask you to pay a registration or task fee to get salaried.',
      'Ignore unknown WhatsApp or Telegram messages promising easy daily income.',
    ],
    safetyTipsTa: [
      'உண்மையான வேலைக்கு முன்பணம் அல்லது டாஸ்க் கட்டணம் கேட்க மாட்டார்கள்.',
      'எளிதாக அதிக பணம் தருவதாகக் கூறும் WhatsApp/Telegram செய்திகளை நம்பாதீர்கள்.',
    ],
    checkChannel: 'message',
  },
  {
    id: 'parcel-delivery-scam',
    scamType: 'Parcel/delivery scam',
    scamTypeTa: 'போலி பார்சல் / சுங்க மோசடி',
    title: 'Fake Courier / Customs Fee & "Digital Arrest"',
    titleTa: 'போலி கூரியர் கட்டணம் / "டிஜிட்டல் கைது" மிரட்டல்',
    channel: 'SMS',
    channelTa: 'SMS',
    exampleText:
      'India Post: Your parcel could not be delivered due to incomplete address. Pay Rs 49 redelivery fee within 24 hours at http://indiapost-parcel-help.live/track',
    whyRisky:
      'Asking for a tiny ₹25–₹50 fee tricks people into entering debit card details and OTPs on phishing pages. Another variant claims police/customs seized an illegal parcel.',
    whyRiskyTa:
      'சிறிய கட்டணம் ₹49 செலுத்தச் சொல்லி போலி பக்கத்தில் உங்கள் கார்டு விவரம் மற்றும் OTP-ஐ திருடுவார்கள். காவல்துறை என மிரட்டும் மோசடியும் இதில் அடங்கும்.',
    safetyTips: [
      'Check tracking numbers only on the courier’s official website or app.',
      'Indian police and courts never conduct "Digital Arrests" or demand money via video call.',
    ],
    safetyTipsTa: [
      'கூரியர் நிறுவனத்தின் அதிகாரப்பூர்வ செயலியில் மட்டுமே பார்சலைச் சரிபார்க்கவும்.',
      'காவல்துறை ஒருபோதும் வீடியோ காலில் "டிஜிட்டல் கைது" செய்து பணம் கேட்காது.',
    ],
    checkChannel: 'message',
  },
  {
    id: 'lottery-prize-scam',
    scamType: 'Lottery/prize scam',
    scamTypeTa: 'போலி லாட்டரி / பரிசு மோசடி',
    title: 'Unexpected Prize, Cashback & Electricity Cut Alert',
    titleTa: 'எதிர்பாராத பரிசு மற்றும் மின்சார துண்டிப்பு மிரட்டல்',
    channel: 'WhatsApp',
    channelTa: 'WhatsApp',
    exampleText:
      'Congratulations! Your mobile number won ₹25,00,000 Diwali KBC Lottery! Pay Rs 2,500 processing fee or install QuickSupport app to claim your reward.',
    whyRisky:
      'You cannot win a lottery or prize you never entered. Scammers also send fake "power cut tonight" messages asking seniors to install screen-sharing apps like AnyDesk.',
    whyRiskyTa:
      'நீங்கள் பங்கேற்காத போட்டியில் பரிசு கிடைக்காது. மின்சாரம் துண்டிக்கப்படும் எனக் கூறி AnyDesk போன்ற செயலிகளை நிறுவச் சொல்வதும் பெரிய ஆபத்து.',
    safetyTips: [
      'Never pay a "processing fee" or "GST" to claim a prize, and never install screen-sharing apps for strangers.',
      'If scammed, immediately call the National Cyber Helpline 1930 or report at cybercrime.gov.in.',
    ],
    safetyTipsTa: [
      'பரிசு பெற முன்பணம் கட்டாதீர்கள்; முன்பின் தெரியாதவர்களுக்காக screen-sharing செயலிகளை நிறுவாதீர்கள்.',
      'மோசடியில் சிக்கினால் உடனே 1930 என்ற எண்ணை அழைக்கவும் அல்லது cybercrime.gov.in-ல் புகார் செய்யவும்.',
    ],
    checkChannel: 'message',
  },
];

export interface LocalizedUiExtras {
  awarenessTitle: string;
  awarenessSubtitle: string;
  awarenessNav: string;
  recentReportsNav: string;
  tryExampleBtn: string;
  whyRiskyHeading: string;
  whatToDoHeading: string;
  ruleChecklistHeading: string;
  noTriggeredRules: string;
  reportThisScamBtn: string;
  reportedSavedLabel: string;
  disclaimerText: string;
  gaugeSafe: string;
  gaugeSuspicious: string;
  gaugeDangerous: string;
  checkThisExampleBtn: string;
  tipsLabel: string;
  helplineNote: string;
  totalReportsUnit: string;
  addManualReportBtn: string;
}

export function getLocalizedUiExtras(language: SupportedLanguage): LocalizedUiExtras {
  if (language === 'ta') {
    return {
      awarenessTitle: 'மோசடிகளை அடையாளம் காணுங்கள் (Spot the Scam)',
      awarenessSubtitle:
        'இந்தியாவில் மாணவர்கள், மூத்த குடிமக்கள் மற்றும் முதல்முறை இணைய பயனர்களைக் குறிவைக்கும் 5 பொதுவான மோசடிகள் மற்றும் பாதுகாப்பு குறிப்புகள்.',
      awarenessNav: 'விழிப்புணர்வு',
      recentReportsNav: 'புகார்கள்',
      tryExampleBtn: 'உதாரணத்தை முயற்சி செய்',
      whyRiskyHeading: 'இது ஏன் ஆபத்தானது',
      whatToDoHeading: 'அடுத்து என்ன செய்ய வேண்டும்',
      ruleChecklistHeading: 'விதி-அடிப்படையிலான சோதனை பட்டியல்',
      noTriggeredRules: 'தனிப்பட்ட ஆபத்து விதிகள் எதுவும் தூண்டப்படவில்லை.',
      reportThisScamBtn: 'இந்த மோசடியைப் புகாரளிக்கவும்',
      reportedSavedLabel: 'சமீபத்திய புகார்களில் சேமிக்கப்பட்டது',
      disclaimerText:
        'CyberKavach வழிகாட்டுதலை மட்டுமே வழங்குகிறது, உத்தரவாதம் அல்ல. சந்தேகம் இருந்தால் கிளிக் செய்யாதீர்கள்.',
      gaugeSafe: 'குறைந்த ஆபத்து (Low Risk)',
      gaugeSuspicious: 'சந்தேகத்திற்குரியது (Suspicious)',
      gaugeDangerous: 'ஆபத்தானது (Dangerous)',
      checkThisExampleBtn: 'இதை இப்போது சோதித்துப் பார்',
      tipsLabel: 'பாதுகாப்பு குறிப்புகள்',
      helplineNote: 'சைபர் மோசடி உதவி: cybercrime.gov.in அல்லது 1930-ஐ அழைக்கவும்',
      totalReportsUnit: 'புகார்கள்',
      addManualReportBtn: 'புதிய மோசடியைப் புகாரளிக்கவும்',
    };
  }

  return {
    awarenessTitle: 'Spot the Scam — 5 Common Indian Scams',
    awarenessSubtitle:
      'Learn how scammers trick students, senior citizens, and everyday UPI users—and test any example safely with one click.',
    awarenessNav: 'Awareness',
    recentReportsNav: 'Recent Reports',
    tryExampleBtn: 'Try an example',
    whyRiskyHeading: 'Why this is risky',
    whatToDoHeading: 'What to do next',
    ruleChecklistHeading: 'Rule-based check checklist',
    noTriggeredRules: 'No warning rules were triggered for this web address.',
    reportThisScamBtn: 'Report this scam',
    reportedSavedLabel: 'Saved to Recent Reports',
    disclaimerText:
      "CyberKavach gives guidance, not a guarantee. When in doubt, don't click.",
    gaugeSafe: 'Low Observed Risk',
    gaugeSuspicious: 'Suspicious',
    gaugeDangerous: 'Dangerous',
    checkThisExampleBtn: 'Check this example',
    tipsLabel: 'Safety tips',
    helplineNote: 'Report cyber fraud in India at cybercrime.gov.in or call 1930',
    totalReportsUnit: 'reports',
    addManualReportBtn: 'Report a Scam',
  };
}
