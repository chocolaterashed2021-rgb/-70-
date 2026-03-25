import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'ar' | 'en';

interface Translations {
  [key: string]: {
    ar: string;
    en: string;
  };
}

export const translations: Translations = {
  admin: { ar: 'مسؤول', en: 'Admin' },
  user: { ar: 'مستخدم', en: 'User' },
  guest: { ar: 'ضيف', en: 'Guest' },
  advisorWelcome: { ar: 'مرحباً! أنا مدقق المستندات الذكي. كيف يمكنني مساعدتك اليوم؟', en: 'Welcome! I am your Smart Document Auditor. How can I help you today?' },
  advisorImageAttached: { ar: 'تم إرفاق صورة للتحليل.', en: 'Image attached for analysis.' },
  advisorAnalyzeImagePrompt: { ar: 'يرجى تحليل هذه الصورة وتقديم المشورة الجمركية.', en: 'Please analyze this image and provide customs advice.' },
  advisorTitle: { ar: 'مدقق المستندات الذكي', en: 'Smart Document Auditor' },
  advisorStatus: { ar: 'متصل', en: 'Online' },
  advisorConnected: { ar: 'متصل بالنظام', en: 'Connected' },
  advisorConfidence: { ar: 'مستوى الثقة', en: 'Confidence' },
  advisorSources: { ar: 'المصادر', en: 'Sources' },
  advisorImageReady: { ar: 'الصورة جاهزة', en: 'Image Ready' },
  emptyMessageError: { ar: 'يرجى إدخال رسالة أو إرفاق صورة.', en: 'Please enter a message or attach an image.' },
  advisorImagePlaceholder: { ar: 'تحليل المستند أو طرح سؤال...', en: 'Analyze document or ask a question...' },
  advisorPlaceholder: { ar: 'اسأل عن القوانين، الرسوم، أو الإجراءات...', en: 'Ask about laws, duties, or procedures...' },
  tradeTitle: { ar: 'مستشار التجارة العالمية', en: 'Global Trade Advisor' },
  tradeDesc: { ar: 'قارن بين الأسواق العالمية واكتشف الفرص والرسوم الجمركية لمنتجاتك.', en: 'Compare global markets and discover opportunities and customs duties for your products.' },
  tradeSearchPlaceholder: { ar: 'أدخل اسم المنتج (مثلاً: سيارات كهربائية، تمور، إلكترونيات)...', en: 'Enter product name (e.g., Electric cars, Dates, Electronics)...' },
  tradeSearching: { ar: 'جاري تحليل الأسواق...', en: 'Analyzing markets...' },
  tradeDiscover: { ar: 'استكشف الفرص', en: 'Discover Opportunities' },
  tradeAnalysisTitle: { ar: 'تحليل السوق العالمي', en: 'Global Market Analysis' },
  tradeLiveSearch: { ar: 'بحث مباشر في الأنظمة العالمية', en: 'Live Search in Global Systems' },
  tradeProactiveTip: { ar: 'نصيحة استباقية', en: 'Proactive Tip' },
  tradeTipContent: { ar: 'تأكد دائماً من مراجعة اتفاقيات التجارة الحرة (FTA) بين الإمارات والدول المستهدفة لتقليل الرسوم الجمركية.', en: 'Always check Free Trade Agreements (FTA) between UAE and target countries to reduce customs duties.' },
  
  auditorTitle: { ar: 'مدقق المستندات الذكي', en: 'Smart Document Auditor' },
  auditorDesc: { ar: 'تدقيق فوري للمستندات الجمركية باستخدام الذكاء الاصطناعي لاكتشاف الأخطاء قبل التقديم.', en: 'Instant audit of customs documents using AI to detect errors before submission.' },
  auditorAnalyze: { ar: 'تحليل المستند', en: 'Analyze Document' },
  auditorAnalyzing: { ar: 'جاري التحليل...', en: 'Analyzing...' },
  analyzingDocument: { ar: 'جاري تحليل المستند...', en: 'Analyzing Document...' },
  auditorDropzone: { ar: 'اسحب وأفلت المستند هنا أو انقر للاختيار', en: 'Drag and drop document here or click to select' },
  auditorCamera: { ar: 'استخدام الكاميرا', en: 'Use Camera' },
  auditorHistory: { ar: 'سجل التدقيق', en: 'Audit History' },
  auditorReport: { ar: 'تقرير التدقيق', en: 'Audit Report' },
  auditorScore: { ar: 'درجة الجاهزية', en: 'Readiness Score' },
  auditorCompliance: { ar: 'مستوى الامتثال', en: 'Compliance Level' },
  auditorSummary: { ar: 'ملخص المستند الذكي', en: 'Smart Document Summary' },
  auditorInconsistencies: { ar: 'التناقضات المكتشفة', en: 'Detected Inconsistencies' },
  auditorMissing: { ar: 'البيانات المفقودة', en: 'Missing Data' },
  auditorRecommendations: { ar: 'التوصيات', en: 'Recommendations' },
  auditorSavings: { ar: 'الوفورات والكفاءة', en: 'Savings & Efficiency' },
  auditorFinancial: { ar: 'الجانب المالي', en: 'Financial Aspect' },
  auditorOperational: { ar: 'الجانب التشغيلي', en: 'Operational Aspect' },
  auditorOCR: { ar: 'جاري استخراج البيانات النصية (OCR)...', en: 'Extracting text data (OCR)...' },
  auditorFinancialCheck: { ar: 'جاري التدقيق المالي وضريبة القيمة المضافة...', en: 'Performing financial and VAT audit...' },
  auditorWeightCheck: { ar: 'جاري فحص تناسق الأوزان والكميات...', en: 'Checking weight and quantity consistency...' },
  auditorHSCheck: { ar: 'جاري التحقق من صحة رموز النظام المنسق (HS)...', en: 'Validating HS codes...' },
  auditorComplianceCheck: { ar: 'جاري تحليل الامتثال للقوانين الجمركية...', en: 'Analyzing compliance with customs laws...' },
  auditorFinalizing: { ar: 'جاري إعداد التقرير النهائي...', en: 'Preparing final report...' },
  
  // Layout
  appName: { ar: 'مدقق المستندات الذكي', en: 'Smart Document Auditor' },
  tagline: { ar: 'نراجع. نحلل. نحمي.', en: 'Review. Analyze. Protect.' },
  taglineAlt: { ar: 'قبل ما تقدم البيان… خل الدرع يراجعه.', en: 'Before you submit... let the Shield review it.' },
  dashboard: { ar: 'لوحة التحكم', en: 'Dashboard' },
  chat: { ar: 'مدقق المستندات الذكي', en: 'Smart Document Auditor' },
  audit: { ar: 'مدقق المستندات الذكي', en: 'Smart Document Auditor' },
  files: { ar: 'الملفات', en: 'Files' },
  history: { ar: 'سجل العمليات', en: 'History' },
  pitchDeck: { ar: 'العرض الاستثماري', en: 'Pitch Deck' },
  login: { ar: 'تسجيل الدخول', en: 'Login' },
  logout: { ar: 'تسجيل الخروج', en: 'Logout' },
  copy: { ar: 'نسخ', en: 'Copy' },
  switchToEnglish: { ar: 'التحويل للإنجليزية', en: 'Switch to English' },
  switchToArabic: { ar: 'التحويل للعربية', en: 'Switch to Arabic' },
  
  // Personas
  khaledName: { ar: 'مدقق المستندات الذكي', en: 'Smart Document Auditor' },
  khaledDesc: { ar: 'تدقيق بدقة في فحص وتحليل البيان الجمركي - الفاتورة - بوليصة الشحن - شهادة الخروج - المانفيست.', en: 'Precise auditing in the inspection and analysis of the Customs Declaration - Invoice - Bill of Lading - Exit Certificate - Manifest.' },
  advisorName: { ar: 'المستشار الجمركي', en: 'Customs Advisor' },
  advisorDesc: { ar: 'مختص بحل القضايا والضبطيات والنزاعات القانونية.', en: 'Specialist in resolving cases, seizures, and legal disputes.' },
  hrAdvisorName: { ar: 'مستشار الموارد البشرية', en: 'HR Advisor' },
  hrAdvisorDesc: { ar: 'مختص في قوانين العمل، التوظيف، والتطوير المهني.', en: 'Specialist in labor laws, recruitment, and professional development.' },

  // Pitch Deck
  problemTitle: { ar: 'المشكلة', en: 'The Problem' },
  problem1: { ar: '35% من البيانات تحتوي أخطاء', en: '35% of declarations contain errors' },
  problem2: { ar: 'قضايا جمركية بسبب اختلاف القيمة أو HS Code', en: 'Customs cases due to value or HS Code discrepancies' },
  problem3: { ar: 'غرامات مالية كبيرة وضعف أدوات التدقيق', en: 'Heavy fines and weak pre-audit tools' },
  
  solutionTitle: { ar: 'الحل: CustomsShield AI', en: 'Solution: CustomsShield AI' },
  solutionDesc: { ar: 'منصة ذكاء اصطناعي لفحص المستندات + تقييم المخاطر + استشارات لحل القضايا.', en: 'AI platform for document auditing + risk assessment + case resolution.' },
  
  marketTitle: { ar: 'السوق (الإمارات)', en: 'Market (UAE)' },
  market1: { ar: 'أكثر من 25 مليون بيان سنوي', en: 'Over 25 million declarations annually' },
  market2: { ar: 'آلاف شركات التخليص والمناطق الحرة', en: 'Thousands of clearing companies and free zones' },
  
  productTitle: { ar: 'المنتج', en: 'The Product' },
  product1: { ar: 'فحص مستندات وتحليل HS Code', en: 'Document Audit & HS Code Analysis' },
  product2: { ar: 'تقرير فوري وتقييم مخاطر', en: 'Instant Reports & Risk Assessment' },
  product3: { ar: 'استشارات قضايا ومساعد صوتي', en: 'Case Consultation & Voice Assistant' },

  // Gold Prices
  goldPrices: { ar: 'أسعار الذهب', en: 'Gold Prices' },
  goldPricesTitle: { ar: 'أسعار الذهب في الإمارات', en: 'Gold Prices in UAE' },
  goldPricesSubtitle: { ar: 'تحديث مباشر لأسعار الذهب والسبائك (عيار 24، 22، 21، 18).', en: 'Live update of gold and bullion prices (24k, 22k, 21k, 18k).' },
  unit: { ar: 'الوحدة', en: 'Unit' },
  priceAED: { ar: 'السعر بالدرهم', en: 'Price (AED)' },
  priceUSD: { ar: 'السعر بالدولار', en: 'Price (USD)' },
  lastUpdate: { ar: 'آخر تحديث', en: 'Last Update' },
  gold24k: { ar: 'سعر جرام الذهب عيار 24', en: 'Gold 24K (per gram)' },
  gold22k: { ar: 'سعر جرام الذهب عيار 22', en: 'Gold 22K (per gram)' },
  gold21k: { ar: 'سعر جرام الذهب عيار 21', en: 'Gold 21K (per gram)' },
  gold18k: { ar: 'سعر جرام الذهب عيار 18', en: 'Gold 18K (per gram)' },
  gold14k: { ar: 'سعر جرام الذهب عيار 14', en: 'Gold 14K (per gram)' },
  ounceSell: { ar: 'سعر أونصة الذهب بيع', en: 'Gold Ounce (Sell)' },
  ounceBuy: { ar: 'سعر أونصة الذهب شراء', en: 'Gold Ounce (Buy)' },
  bullionTitle: { ar: 'أسعار سبائك الذهب 999.9', en: 'Gold Bullion Prices 999.9' },
  bullionSize: { ar: 'حجم السبيكة', en: 'Bullion Size' },
  gram1: { ar: 'سبيكة ذهب 1 جرام', en: '1g Gold Bar' },
  gram2_5: { ar: 'سبيكة ذهب 2.5 جرام', en: '2.5g Gold Bar' },
  gram5: { ar: 'سبيكة ذهب 5 جرام', en: '5g Gold Bar' },
  coin21k: { ar: 'جنية الذهب 8ج عيار 21', en: 'Gold Coin 8g 21K' },
  coin22k: { ar: 'جنية الذهب 8ج عيار 22', en: 'Gold Coin 8g 22K' },
  coin24k: { ar: 'جنية الذهب 8ج عيار 24', en: 'Gold Coin 8g 24K' },
  gram10: { ar: 'سبيكة ذهب 10 جرام', en: '10g Gold Bar' },
  gram20: { ar: 'سبيكة ذهب 20 جرام', en: '20g Gold Bar' },
  ounceBar: { ar: 'سبيكة ذهب أوقية', en: 'Ounce Gold Bar' },
  halfOunce: { ar: 'سبيكة ذهب نصف أونصة', en: 'Half Ounce Gold Bar' },
  ounceBarFull: { ar: 'سبيكة ذهب أونصة', en: 'Full Ounce Gold Bar' },
  gram50: { ar: 'سبيكة ذهب 50 جرام', en: '50g Gold Bar' },
  gram100: { ar: 'سبيكة ذهب 100 جرام', en: '100g Gold Bar' },
  tola: { ar: 'سبيكة ذهب تولة', en: 'Tola Gold Bar' },
  kilo1: { ar: 'سبيكة ذهب 1 كيلو', en: '1kg Gold Bar' },
  halfKilo: { ar: 'سبيكة ذهب نصف كيلو', en: 'Half kg Gold Bar' },
  
  // Dashboard
  welcome: { ar: 'أهلاً بك في مدقق المستندات الذكي', en: 'Welcome to Smart Document Auditor' },
  goodMorning: { ar: 'صباح الخير', en: 'Good Morning' },
  goodAfternoon: { ar: 'مساء الخير', en: 'Good Afternoon' },
  goodEvening: { ar: 'مساء الخير', en: 'Good Evening' },
  dashboardSubtitle: { 
    ar: 'مستشارك الجمركي الذكي لضمان سلاسة عملياتك والامتثال الكامل للقوانين.', 
    en: 'Your intelligent customs advisor for smooth operations and full legal compliance.' 
  },
  systemStatus: { ar: 'حالة النظام', en: 'System Status' },
  allSystemsOperational: { ar: 'جميع الأنظمة تعمل بكفاءة', en: 'All systems operational' },
  liveFeed: { ar: 'البث المباشر', en: 'Live Feed' },
  activeUsers: { ar: 'المستخدمون النشطون', en: 'Active Users' },
  totalAudits: { ar: 'إجمالي التدقيقات', en: 'Total Audits' },
  complianceRate: { ar: 'معدل الامتثال', en: 'Compliance Rate' },
  quickStats: { ar: 'إحصائيات سريعة', en: 'Quick Stats' },
  startChat: { ar: 'ابدأ استشارة', en: 'Start Consultation' },
  startAudit: { ar: 'افحص مستند', en: 'Audit Document' },
  viewFiles: { ar: 'عرض الملفات', en: 'View Files' },
  quickActions: { ar: 'إجراءات سريعة', en: 'Quick Actions' },
  askAdvisor: { ar: 'اسأل المستشار', en: 'Ask the Advisor' },
  askAdvisorDesc: { 
    ar: 'استشر النظام حول القوانين والرسوم الجمركية والاتفاقيات الدولية.', 
    en: 'Consult the system about laws, customs duties, and international agreements.' 
  },
  auditDesc: { 
    ar: 'ارفع الفواتير وبوالص الشحن للتدقيق الفوري واكتشاف المخاطر.', 
    en: 'Upload invoices and bills of lading for instant auditing and risk detection.' 
  },
  startNow: { ar: 'ابدأ الآن', en: 'Start Now' },
  recentActivity: { ar: 'آخر العمليات', en: 'Recent Activity' },
  noActivity: { ar: 'لا توجد عمليات سابقة', en: 'No previous activity' },
  search: { ar: 'بحث...', en: 'Search...' },
  noFilesFound: { ar: 'لم يتم العثور على ملفات', en: 'No files found' },
  fileName: { ar: 'اسم الملف', en: 'File Name' },
  date: { ar: 'التاريخ', en: 'Date' },
  status: { ar: 'الحالة', en: 'Status' },
  actions: { ar: 'الإجراءات', en: 'Actions' },
  ready: { ar: 'جاهز', en: 'Ready' },
  systemOnline: { ar: 'النظام متصل', en: 'System Online' },
  inspectedShipments: { ar: 'شحنات تم فحصها', en: 'Inspected Shipments' },
  riskLevel: { ar: 'مستوى المخاطر', en: 'Risk Level' },
  low: { ar: 'منخفض', en: 'Low' },
  aiConsultations: { ar: 'استشارات ذكية', en: 'AI Consultations' },
  excellent: { ar: 'ممتاز', en: 'Excellent' },
  needsAdjustment: { ar: 'يحتاج تعديل', en: 'Needs Adjustment' },
  today: { ar: 'اليوم', en: 'Today' },
  
  // Auth
  pleaseLogin: { ar: 'يرجى تسجيل الدخول', en: 'Please Login' },
  loginRequired: { 
    ar: 'يجب تسجيل الدخول للوصول إلى المستشار الذكي ومدقق المستندات.', 
    en: 'You must log in to access the AI Advisor and Document Auditor.' 
  },
  
  // Chat
  aiAdvisorTitle: { ar: 'المستشار الجمركي الذكي', en: 'Smart Customs Advisor' },
  activeNow: { ar: 'نشط الآن', en: 'Active Now' },
  newChat: { ar: 'محادثة جديدة', en: 'New Chat' },
  howCanIHelp: { ar: 'كيف يمكنني مساعدتك؟', en: 'How can I help you?' },
  chatWelcomeDesc: { 
    ar: 'أنا هنا لمساعدتك في فهم القوانين الجمركية وتبسيط إجراءاتك. اطرح أي سؤال!', 
    en: 'I am here to help you understand customs laws and simplify your procedures. Ask any question!' 
  },
  sampleQuestion1: { ar: 'ما هي رسوم استيراد السيارات؟', en: 'What are the car import duties?' },
  sampleQuestion2: { ar: 'هل يسمح بدخول الأجهزة الطبية؟', en: 'Are medical devices allowed?' },
  sampleQuestion3: { ar: 'كيف أحصل على رقم جمركي؟', en: 'How do I get a customs number?' },
  typeQuestion: { ar: 'اكتب سؤالك هنا...', en: 'Type your question here...' },
  chatErrorResponse: { ar: 'عذراً، لم أتمكن من معالجة طلبك.', en: 'Sorry, I could not process your request.' },
  chatConnectionError: { ar: 'حدث خطأ أثناء التواصل مع المستشار. يرجى المحاولة مرة أخرى.', en: 'An error occurred while communicating with the advisor. Please try again.' },
  audioOutput: { ar: 'مخرج الصوت', en: 'Audio Output' },
  volume: { ar: 'مستوى الصوت', en: 'Volume' },
  mute: { ar: 'كتم الصوت', en: 'Mute' },
  unmute: { ar: 'تشغيل الصوت', en: 'Unmute' },
  readingAloud: { ar: 'جاري القراءة...', en: 'Reading aloud...' },

  // Auditor
  auditorSubtitle: { 
    ar: 'تدقيق بدقة في فحص وتحليل البيان الجمركي، الفاتورة، بوليصة الشحن، شهادة الخروج، والمانفيست باستخدام الذكاء الاصطناعي.', 
    en: 'Precise auditing in the inspection and analysis of the Customs Declaration, Invoice, Bill of Lading, Exit Certificate, and Manifest using AI.' 
  },
  loadingStep1: { ar: 'جاري قراءة البيانات...', en: 'Reading data...' },
  loadingStep2: { ar: 'التحقق من الرموز الجمركية...', en: 'Verifying HS codes...' },
  loadingStep3: { ar: 'تحليل المخاطر المحتملة...', en: 'Analyzing potential risks...' },
  loadingStep4: { ar: 'إعداد التوصيات النهائية...', en: 'Preparing final recommendations...' },
  analyzingFilesCount: { ar: 'جاري تحليل {count} ملف...', en: 'Analyzing {count} files...' },
  dropFilesHere: { ar: 'اسحب الملفات هنا أو انقر للرفع', en: 'Drop files here or click to upload' },
  supportedFormats: { ar: 'يدعم PDF, PNG, JPG, TXT', en: 'Supports PDF, PNG, JPG, TXT' },
  invalidFileType: { ar: 'نوع الملف غير مدعوم. يرجى رفع ملفات PDF أو PNG أو JPG أو TXT.', en: 'File type not supported. Please upload PDF, PNG, JPG, or TXT files.' },
  auditorTip: { 
    ar: 'تأكد من وضوح البيانات في المستند المرفوع لضمان دقة التحليل والتدقيق الجمركي.', 
    en: 'Ensure the data in the uploaded document is clear to ensure the accuracy of the analysis and customs audit.' 
  },
  documentReadiness: { ar: 'جاهزية المستند', en: 'Document Readiness' },
  riskLevelLabel: { ar: 'مستوى المخاطر', en: 'Risk Level' },
  safe: { ar: 'آمن', en: 'Safe' },
  high: { ar: 'مرتفع', en: 'High' },
  riskAnalysis: { ar: 'تحليل المخاطر', en: 'Risk Analysis' },
  aiRecommendation: { ar: 'توصية المستشار الذكي', en: 'AI Advisor Recommendation' },
  compliant: { ar: 'مطابق', en: 'Compliant' },
  suspicious: { ar: 'مشبوه', en: 'Suspicious' },
  nonCompliant: { ar: 'غير مطابق', en: 'Non-Compliant' },
  missing: { ar: 'مفقود: ', en: 'Missing: ' },
  reason: { ar: 'السبب: ', en: 'Reason: ' },
  description: { ar: 'الوصف: ', en: 'Description: ' },
  searchHSCode: { ar: 'البحث عن رمز منسق (HS Code)', en: 'Search HS Code' },
  enterHSCode: { ar: 'أدخل الرمز المنسق...', en: 'Enter HS Code...' },
  searching: { ar: 'جاري البحث...', en: 'Searching...' },
  noSuggestions: { ar: 'لا توجد اقتراحات', en: 'No suggestions found' },
  suggestedDescriptions: { ar: 'الأوصاف المقترحة', en: 'Suggested Descriptions' },
  detailedNotes: { ar: 'الملاحظات التفصيلية', en: 'Detailed Notes' },
  waitingForUpload: { ar: 'بانتظار رفع المستند', en: 'Waiting for document upload' },
  waitingForUploadDesc: { 
    ar: 'بمجرد رفع المستند، سيقوم النظام بفحصه وتقديم تقرير مفصل حول الجاهزية والمخاطر الجمركية.', 
    en: 'Once the document is uploaded, the system will inspect it and provide a detailed report on readiness and customs risks.' 
  },

  // History
  historyTitle: { ar: 'سجل العمليات', en: 'Operation History' },
  historySubtitle: { 
    ar: 'تتبع جميع استشاراتك وعمليات فحص المستندات السابقة للرجوع إليها في أي وقت.', 
    en: 'Track all your previous consultations and document inspections for reference at any time.' 
  },
  chatHistory: { ar: 'سجل الاستشارات', en: 'Consultation History' },
  chatCount: { ar: 'محادثة', en: 'chats' },
  noChatHistory: { ar: 'لا يوجد سجل محادثات حتى الآن', en: 'No chat history yet' },
  auditHistory: { ar: 'سجل فحص المستندات', en: 'Document Audit History' },
  auditCount: { ar: 'مستند', en: 'documents' },
  noAuditHistory: { ar: 'لا يوجد سجل فحص مستندات حتى الآن', en: 'No document audit history yet' },
  messagesCount: { ar: 'رسائل', en: 'messages' },
  readinessLabel: { ar: 'جاهزية', en: 'Readiness' },
  
  // Error Boundary
  unexpectedError: { ar: 'حدث خطأ غير متوقع', en: 'An unexpected error occurred' },
  errorSubtitle: { 
    ar: 'نعتذر عن هذا الخلل. يرجى المحاولة مرة أخرى أو التواصل مع الدعم.', 
    en: 'We apologize for this inconvenience. Please try again or contact support.' 
  },
  reloadApp: { ar: 'إعادة تحميل التطبيق', en: 'Reload Application' },
  splashTitle: { ar: 'مدقق المستندات الذكي', en: 'Smart Document Auditor' },
  splashSubtitle: { ar: 'بوابتك للتميز الجمركي والتدقيق الذكي', en: 'Your Gateway to Customs Excellence & Smart Auditing' },
  getStarted: { ar: 'ابدأ الرحلة', en: 'Get Started' },
  skip: { ar: 'تخطي', en: 'Skip' },
  next: { ar: 'التالي', en: 'Next' },
  back: { ar: 'السابق', en: 'Back' },
  onboarding1Title: { ar: 'تدقيق ذكي', en: 'Smart Auditing' },
  onboarding1Desc: { ar: 'افحص مستنداتك الجمركية بدقة متناهية باستخدام الذكاء الاصطناعي.', en: 'Audit your customs documents with extreme precision using AI.' },
  onboarding2Title: { ar: 'استشارات فورية', en: 'Instant Consultation' },
  onboarding2Desc: { ar: 'احصل على إجابات فورية حول القوانين واللوائح الجمركية في أي وقت.', en: 'Get instant answers about customs laws and regulations anytime.' },

  // Dubai Customs Home
  customsDeclaration: { ar: 'التصريح الجمركي الذكي', en: 'Smart Customs Declaration' },
  declarationSubmission: { ar: 'تقديم تصريح جمركي جديد', en: 'Submit New Declaration' },
  declarationDrafts: { ar: 'مسودات التصاريح', en: 'Declaration Drafts' },
  declarationHistory: { ar: 'سجل التصاريح', en: 'Declaration History' },
  consigneeInfo: { ar: 'معلومات المرسل إليه', en: 'Consignee Information' },
  shipperInfo: { ar: 'معلومات الشاحن', en: 'Shipper Information' },
  shipmentDetails: { ar: 'تفاصيل الشحنة', en: 'Shipment Details' },
  itemDescription: { ar: 'وصف البضاعة', en: 'Item Description' },
  hsCode: { ar: 'الرمز المنسق (HS Code)', en: 'HS Code' },
  quantity: { ar: 'الكمية', en: 'Quantity' },
  unitPrice: { ar: 'سعر الوحدة', en: 'Unit Price' },
  totalValue: { ar: 'القيمة الإجمالية', en: 'Total Value' },
  currency: { ar: 'العملة', en: 'Currency' },
  originCountry: { ar: 'بلد المنشأ', en: 'Country of Origin' },
  submitDeclaration: { ar: 'إرسال التصريح الجمركي', en: 'Submit Customs Declaration' },
  saveDraft: { ar: 'حفظ كمسودة', en: 'Save as Draft' },
  declarationSuccess: { ar: 'تم تقديم التصريح الجمركي بنجاح', en: 'Customs Declaration submitted successfully' },
  declarationError: { ar: 'فشل في تقديم التصريح، يرجى التحقق من البيانات', en: 'Failed to submit declaration, please check data' },
  smartAssist: { ar: 'المساعد الذكي', en: 'Smart Assist' },
  aiFill: { ar: 'تعبئة تلقائية بالذكاء الاصطناعي', en: 'AI Auto-Fill' },
  shipmentTracking: { ar: 'تتبع الشحنات', en: 'Shipment Tracking' },
  feesAndTaxes: { ar: 'الرسوم والضرائب', en: 'Fees and Taxes' },
  legalAuditTitle: { ar: 'تدقيق المستندات القانونية الذكي', en: 'Smart Legal Document Audit' },
  legalAuditDesc: { ar: 'تحليل تلقائي للرخص التجارية، بطاقات المندوبين، وتصاريح النشاط لضمان الامتثال.', en: 'Automatic analysis of trade licenses, representative cards, and activity permits to ensure compliance.' },
  legalAuditStatus: { ar: 'الحالة العامة', en: 'Overall Status' },
  legalAuditCompliance: { ar: 'نسبة الامتثال', en: 'Compliance Score' },
  legalAuditAccepted: { ar: 'مقبول', en: 'Accepted' },
  legalAuditNeedsCompletion: { ar: 'يحتاج استكمال', en: 'Needs Completion' },
  legalAuditRejected: { ar: 'مرفوض', en: 'Rejected' },
  legalAuditTradeLicense: { ar: 'الرخصة التجارية', en: 'Trade License' },
  legalAuditRepCard: { ar: 'بطاقة المندوب', en: 'Representative Card' },
  legalAuditPermit: { ar: 'تصاريح مزاولة النشاط', en: 'Activity Permits' },
  legalAuditValid: { ar: 'صالح', en: 'Valid' },
  legalAuditExpiring: { ar: 'قريب الانتهاء', en: 'Expiring Soon' },
  legalAuditExpired: { ar: 'منتهي', en: 'Expired' },
  legalAuditMissing: { ar: 'مفقود', en: 'Missing' },
  legalAuditRequirements: { ar: 'المستندات المطلوبة لإكمال الطلب', en: 'Required Documents to Complete Application' },
  legalAuditRecommendations: { ar: 'التوصيات', en: 'Recommendations' },
  legalAuditAnalyze: { ar: 'بدء التدقيق الذكي', en: 'Start Smart Audit' },
  legalAuditAnalyzing: { ar: 'جاري تحليل المستندات القانونية...', en: 'Analyzing legal documents...' },
  legalAuditExpiry: { ar: 'تنتهي خلال', en: 'Expires in' },
  legalAuditDays: { ar: 'يوم', en: 'days' },
  legalAuditNotes: { ar: 'ملاحظات', en: 'Notes' },
  legalAuditRequired: { ar: 'المطلوب', en: 'Required' },
  legalAuditStepReading: { ar: 'جاري قراءة الملف...', en: 'Reading file...' },
  legalAuditStepExtracting: { ar: 'جاري استخراج البيانات...', en: 'Extracting data...' },
  legalAuditStepVerifying: { ar: 'جاري التحقق من الصلاحية...', en: 'Verifying validity...' },
  legalAuditStepFinalizing: { ar: 'جاري إعداد التقرير...', en: 'Finalizing report...' },
  legalAuditAlerts: { ar: 'تنبيهات ذكية', en: 'Smart Alerts' },
  legalAuditLocation: { ar: 'تحليل الموقع', en: 'Location Analysis' },
  legalAuditLocationVerified: { ar: 'تم التحقق من الموقع', en: 'Location Verified' },
  legalAuditLocationMismatch: { ar: 'عدم تطابق الموقع', en: 'Location Mismatch' },
  legalAuditLocationUncertain: { ar: 'الموقع غير مؤكد', en: 'Location Uncertain' },
  hsCodeManualInput: { ar: 'إدخال يدوي', en: 'Manual Input' },
  hsCodeManualDesc: { ar: 'إذا لم تجد الرمز، يمكنك إدخاله يدوياً هنا.', en: 'If you cannot find the code, you can enter it manually here.' },
  hsCodeManualCode: { ar: 'الرمز المنسق', en: 'HS Code' },
  hsCodeManualDescription: { ar: 'وصف المنتج', en: 'Product Description' },
  hsCodeManualAdd: { ar: 'إضافة الرمز', en: 'Add Code' },
  
  // GICS & MSVE
  gicsTitle: { ar: 'نظام تحليل شحنات الذهب المتكامل (GICS)', en: 'Gold Intelligence & Compliance System (GICS)' },
  msveTitle: { ar: 'نظام التحقق متعدد المصادر (MSVE)', en: 'Multi-Source Verification Engine (MSVE)' },
  msveDesc: { ar: 'مقارنة بيانات الشحنة مع مصادر خارجية وداخلية لكشف التلاعب المخفي.', en: 'Compare shipment data with external and internal sources to detect hidden manipulation.' },
  msveTrustScore: { ar: 'مؤشر الموثوقية (Trust Score)', en: 'Trust Score' },
  msveTrusted: { ar: 'موثوق', en: 'Trusted' },
  msveNeedsReview: { ar: 'يحتاج مراجعة', en: 'Needs Review' },
  msveHighSuspicion: { ar: 'عالي الاشتباه', en: 'High Suspicion' },
  msveSupplierCheck: { ar: 'التحقق من المورد', en: 'Supplier Verification' },
  msvePriceCheck: { ar: 'مقارنة الأسعار العالمية', en: 'Global Price Comparison' },
  msvePatternCheck: { ar: 'تحليل نمط الشحن', en: 'Shipping Pattern Analysis' },
  msveMarketCheck: { ar: 'بصمة السوق الذكية', en: 'Smart Market Fingerprint' },
  msveNetworkCheck: { ar: 'الربط بين التجار (Network)', en: 'Network Detection' },
  msveDeepInvestigation: { ar: 'وضع التحقيق العميق', en: 'Deep Investigation Mode' },
  msveNetworkGraph: { ar: 'شبكة العلاقات التجارية', en: 'Trade Relationship Network' },
  msveTraderHistory: { ar: 'تاريخ التاجر والامتثال', en: 'Trader History & Compliance' },
  msveSimilarShipments: { ar: 'شحنات مشابهة مشبوهة', en: 'Similar Suspicious Shipments' },
  msveAlertSupplier: { ar: 'مورد غير معتاد لهذا النوع من الشحنات', en: 'Unusual supplier for this type of shipment' },
  msveAlertPattern: { ar: 'اشتباه في تجزئة الشحنات للتهرب', en: 'Suspicion of shipment fragmentation for evasion' },
  msveAlertNetwork: { ar: 'ارتباط بشبكة تجارية مشبوهة', en: 'Linked to a suspicious trade network' },
  msveAlertPrice: { ar: 'المصنعية لا تتوافق مع بلد المنشأ', en: 'Making charges inconsistent with origin country' },
  msveResults: { ar: 'نتائج التحقق متعدد المصادر', en: 'Multi-Source Verification Results' },
  gicsObjective: { ar: 'تمكين المفتش الجمركي من تحليل بيانات الشحنة وكشف التلاعب.', en: 'Enable customs inspectors to analyze shipment data and detect manipulation.' },
  gicsSmartUpload: { ar: 'رفع المستندات الذكي', en: 'Smart Document Upload' },
  gicsManualSmartAssist: { ar: 'إدخال البيانات والمساعدة الذكية', en: 'Data Entry & Smart Assist' },
  gicsGoodsDescription: { ar: 'الوصف التفصيلي للبضاعة', en: 'Detailed Goods Description' },
  gicsHSCode: { ar: 'رمز التعرفة الجمركية (HS Code)', en: 'Customs Tariff Code (HS Code)' },
  gicsNetWeight: { ar: 'الوزن الصافي', en: 'Net Weight' },
  gicsGrossWeight: { ar: 'الوزن الإجمالي', en: 'Gross Weight' },
  gicsDeclaredValue: { ar: 'القيمة المصرح بها', en: 'Declared Value' },
  gicsCurrency: { ar: 'العملة', en: 'Currency' },
  gicsPurity: { ar: 'العيار', en: 'Purity' },
  gicsMakingCharges: { ar: 'المصنعية', en: 'Making Charges' },
  gicsAnalyze: { ar: 'بدء التحليل الذكي', en: 'Start Smart Analysis' },
  gicsExpertReport: { ar: 'تقرير الخبير الجمركي الذكي', en: 'Smart Customs Expert Report' },
  gicsExecutiveSummary: { ar: 'ملخص تنفيذي', en: 'Executive Summary' },
  gicsObservations: { ar: 'الملاحظات المكتشفة', en: 'Detected Observations' },
  gicsFinancialAnalysis: { ar: 'تحليل مالي دقيق', en: 'Precise Financial Analysis' },
  gicsTraderBehavior: { ar: 'تحليل سلوك التاجر', en: 'Trader Behavior Analysis' },
  gicsRiskScore: { ar: 'مستوى الخطورة', en: 'Risk Score' },
  gicsCorrectiveActions: { ar: 'الإجراءات التصحيحية المقترحة', en: 'Proposed Corrective Actions' },
  gicsExpertRecommendation: { ar: 'توصية الخبير الجمركي الذكي', en: 'Smart Customs Expert Recommendation' },
  gicsDecisionSupport: { ar: 'دعم اتخاذ القرار', en: 'Decision Support' },
  gicsSmartFile: { ar: 'ملف الشحنة الذكي', en: 'Smart Shipment File' },
  gicsEstimatedValue: { ar: 'القيمة التقديرية الفعلية', en: 'Actual Estimated Value' },
  gicsFinancialDiff: { ar: 'الفرق المالي', en: 'Financial Difference' },
  gicsDeviationPercent: { ar: 'نسبة الانحراف', en: 'Deviation Percentage' },
  gicsRiskHigh: { ar: 'مرتفع', en: 'High' },
  gicsRiskMedium: { ar: 'متوسط', en: 'Medium' },
  gicsRiskLow: { ar: 'منخفض', en: 'Low' },
  gicsConfirmDecision: { ar: 'تأكيد القرار', en: 'Confirm Decision' },
  gicsSaveAnalysis: { ar: 'حفظ التحليل', en: 'Save Analysis' },
  gicsReportTitle: { ar: 'تقرير تحليل شحنة ذهب – تقييم جمركي ذكي', en: 'Gold Shipment Analysis Report – Smart Customs Valuation' },
  gicsExecutiveSummaryText: { ar: 'تم تحليل الشحنة وتحديد مستوى الخطورة بناءً على عدة عوامل تشمل القيمة، المصنعية، والتصنيف الجمركي.', en: 'The shipment was analyzed and the risk level determined based on several factors including value, making charges, and customs classification.' },
  gicsExpertRecommendationText: { ar: 'بناءً على التحليل، يُوصى بعدم اعتماد البيانات الحالية قبل إعادة تقييم المصنعية والتأكد من صحة التصنيف الجمركي، نظرًا لوجود مؤشرات على تقليل القيمة للتهرب من الرسوم.', en: 'Based on the analysis, it is recommended not to approve the current data before re-evaluating the making charges and ensuring the correctness of the customs classification, given indicators of value reduction to evade duties.' },
  gicsWaitingForUpload: { ar: 'في انتظار رفع البيانات', en: 'Waiting for data upload' },
  gicsWaitingForUploadDesc: { ar: 'يرجى رفع المستندات أو إدخال البيانات يدوياً لبدء التحليل الذكي.', en: 'Please upload documents or enter data manually to start smart analysis.' },

  supportInquiries: { ar: 'الاستفسارات والدعم', en: 'Inquiries and Support' },
  home: { ar: 'الرئيسية', en: 'Home' },
  services: { ar: 'الخدمات', en: 'Services' },
  statistics: { ar: 'الإحصائيات', en: 'Statistics' },
  notifications: { ar: 'الإشعارات', en: 'Notifications' },
  profile: { ar: 'الملف الشخصي', en: 'Profile' },
  settings: { ar: 'الإعدادات', en: 'Settings' },
  serviceDetails: { ar: 'تفاصيل الخدمة', en: 'Service Details' },
  requestService: { ar: 'طلب خدمة', en: 'Request Service' },
  myAccount: { ar: 'حسابي', en: 'My Account' },
  systemActive: { ar: 'النظام نشط', en: 'System Active' },
  welcomeBack: { ar: 'أهلاً بك مجدداً', en: 'Welcome Back' },
  auditScore: { ar: 'درجة التدقيق', en: 'Audit Score' },
  lastMonth: { ar: 'الشهر الماضي', en: 'Last Month' },
  riskAlerts: { ar: 'تنبيهات المخاطر', en: 'Risk Alerts' },
  aiInteractions: { ar: 'تفاعلات الذكاء الاصطناعي', en: 'AI Interactions' },
  complianceTrends: { ar: 'اتجاهات الامتثال', en: 'Compliance Trends' },
  monthlyOverview: { ar: 'نظرة عامة شهرية', en: 'Monthly Overview' },
  viewAll: { ar: 'عرض الكل', en: 'View All' },
  hsCodeAudit: { ar: 'تدقيق رمز النظام المنسق', en: 'HS Code Audit' },
  riskDetected: { ar: 'تم اكتشاف مخاطر', en: 'Risk Detected' },
  aiConsultation: { ar: 'استشارة الذكاء الاصطناعي', en: 'AI Consultation' },
  globalSync: { ar: 'مزامنة عالمية', en: 'Global Sync' },
  systemBackup: { ar: 'نسخ احتياطي للنظام', en: 'System Backup' },
  minsAgo: { ar: 'منذ دقيقتين', en: '2 mins ago' },
  hoursAgo: { ar: 'منذ ساعتين', en: '2 hours ago' },
  performanceAnalysis: { ar: 'تحليل الأداء ومعدلات الامتثال الجمركي', en: 'Performance analysis and customs compliance rates' },
  monthlyAuditActivity: { ar: 'نشاط التدقيق الشهري', en: 'Monthly Audit Activity' },
  complianceDistribution: { ar: 'توزيع الامتثال', en: 'Compliance Distribution' },
  aiPerformance: { ar: 'أداء الذكاء الاصطناعي', en: 'AI Performance' },
  accuracyRate: { ar: 'معدل الدقة', en: 'Accuracy Rate' },
  processingSpeed: { ar: 'سرعة المعالجة', en: 'Processing Speed' },
  monthlyComplianceRate: { ar: 'معدل الامتثال الشهري', en: 'Monthly Compliance Rate' },
  last6Months: { ar: 'آخر 6 أشهر', en: 'Last 6 Months' },
  lastYear: { ar: 'آخر سنة', en: 'Last Year' },
  docPerSec: { ar: 'ثانية / مستند', en: 's / doc' },
  smartServicesPortal: { ar: 'بوابة الخدمات الذكية', en: 'Smart Services Portal' },
  languageSetting: { ar: 'اللغة / Language', en: 'Language / اللغة' },
  changeLanguage: { ar: 'تغيير لغة التطبيق', en: 'Change application language' },
  darkMode: { ar: 'الوضع الليلي', en: 'Dark Mode' },
  comingSoon: { ar: 'قريباً', en: 'Coming Soon' },
  appNotifications: { ar: 'تنبيهات التطبيق', en: 'App Notifications' },
  initializingAi: { ar: 'جاري تشغيل نظام الذكاء الاصطناعي...', en: 'Initializing AI Core...' },
  precisionCompliance: { ar: 'الدقة والامتثال', en: 'Precision & Compliance' },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  dir: 'rtl' | 'ltr';
  isRtl: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>('ar');

  useEffect(() => {
    const savedLang = localStorage.getItem('app_lang') as Language;
    if (savedLang) setLanguage(savedLang);
  }, []);

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('app_lang', lang);
  };

  const t = (key: string) => {
    return translations[key]?.[language] || key;
  };

  const isRtl = language === 'ar';
  const dir = isRtl ? 'rtl' : 'ltr';

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t, dir, isRtl }}>
      <div dir={dir} className={language === 'ar' ? 'font-arabic' : 'font-sans'}>
        {children}
      </div>
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
