export type Language = 'en' | 'bn' | 'hi';

export const LANGUAGE_OPTIONS: { code: Language; nativeName: string; shortLabel: string }[] = [
  { code: 'en', nativeName: 'English', shortLabel: 'EN' },
  { code: 'bn', nativeName: 'বাংলা', shortLabel: 'বাং' },
  { code: 'hi', nativeName: 'हिन्दी', shortLabel: 'हि' },
];

export interface UIStrings {
  nav: {
    discover: string;
    smartphones: string;
    laptops: string;
    tablets: string;
    comparisons: string;
    buyingGuides: string;
    searchLabel: string;
    themeToLight: string;
    themeToDark: string;
    languageLabel: string;
  };
  hero: {
    kicker: string;
    headline: string;
    description: string;
    ctaPrimary: string;
    ctaSecondary: string;
    pipeline: string;
    verified: string;
    mobileCaption: string;
  };
  discovery: {
    kicker: string;
    headline: string;
    cta: string;
    gaming: { title: string; desc: string };
    photography: { title: string; desc: string };
    battery: { title: string; desc: string };
    value: { title: string; desc: string };
  };
  trending: {
    kicker: string;
    headline: string;
    updated: string;
    by: string;
  };
  showcase: {
    kicker: string;
    headline: string;
    viewAll: string;
    exploreBtn: string;
    compareBtn: string;
    chipset: string;
    display: string;
    battery: string;
  };
  comparePreview: {
    kicker: string;
    headline: string;
    specHeader: string;
    whyHeader: string;
    openFull: string;
  };
  editorPicks: {
    kicker: string;
    headline: string;
    subtitle: string;
    limitation: string;
    valueIndex: string;
    scoringMethod: string;
  };
  explainer: {
    kicker: string;
    headline: string;
    takeawayLabel: string;
  };
  latestGuides: {
    kicker: string;
    headline: string;
    browseAll: string;
  };
  newsletter: {
    headline: string;
    description: string;
    placeholder: string;
    subscribe: string;
    consent: string;
    success: string;
    errEmail: string;
    errConsent: string;
  };
  search: {
    placeholder: string;
    devices: string;
    guides: string;
    emptyPrefix: string;
    emptyHint: string;
  };
  article: {
    backHome: string;
    onThisGuide: string;
    keyTakeaways: string;
    quickVerdictKicker: string;
    quickVerdictHeadline: string;
    breakdownKicker: string;
    breakdownHeadline: string;
    compareDevice: string;
    advantages: string;
    disadvantages: string;
    bestFor: string;
    explore3dKicker: string;
    explore3dHeadline: string;
    tab3d: string;
    tabMacro: string;
    whyMatters: string;
    visualKicker: string;
    visualHeadline: string;
    adviceKicker: string;
    adviceHeadline: string;
    relatedHeadline: string;
    readGuide: string;
    faqKicker: string;
    faqHeadline: string;
    author: string;
    reviewedBy: string;
    published: string;
    updated: string;
  };
  compare: {
    backHome: string;
    title: string;
    subtitle: string;
    deviceA: string;
    deviceB: string;
    category: string;
    impact: string;
    gaming: string;
    camera: string;
    battery: string;
    value: string;
  };
  buyer: {
    backHome: string;
    kicker: string;
    title: string;
    subtitle: string;
    maxBudget: string;
    countryCurrency: string;
    brand: string;
    deviceType: string;
    mainUsage: string;
    gamingPriority: string;
    cameraPriority: string;
    batteryPriority: string;
    matchScore: string;
    withinBudget: string;
    overBudget: string;
    whyRanks: string;
    tradeoff: string;
    viewFormula: string;
    compare: string;
    usageLabels: { gaming: string; photography: string; battery: string; value: string };
  };
  category: {
    backHome: string;
    featuredDevices: string;
    relatedGuides: string;
    compareSpecs: string;
    all: string;
  };
  trust: {
    backHome: string;
    kicker: string;
    feedbackTitle: string;
    name: string;
    email: string;
    message: string;
    submit: string;
    sent: string;
    err: string;
  };
  footer: {
    tagline: string;
    domainNote: string;
    explore: string;
    editorial: string;
    legal: string;
    smartBuyer: string;
    directory: string;
    about: string;
    contact: string;
    editorialPolicy: string;
    methodology: string;
    privacy: string;
    cookie: string;
    terms: string;
    affiliate: string;
    copyright: string;
    separationNote: string;
  };
}

export const TRANSLATIONS: Record<Language, UIStrings> = {
  en: {
    nav: {
      discover: 'Discover',
      smartphones: 'Smartphones',
      laptops: 'Laptops',
      tablets: 'Tablets',
      comparisons: 'Comparisons',
      buyingGuides: 'Buying Guides',
      searchLabel: 'Search devices and guides',
      themeToLight: 'Switch to light theme',
      themeToDark: 'Switch to dark theme',
      languageLabel: 'Change language',
    },
    hero: {
      kicker: 'Technology Discovery & Buying Guides · ahadex.fun',
      headline: 'Technology, Explored Beyond the Ordinary.',
      description:
        'Discover smarter devices, understand the technology inside them, and find what truly deserves your money.',
      ctaPrimary: 'Explore Technology',
      ctaSecondary: 'Compare Devices',
      pipeline: 'Discover → Explore → Understand → Compare → Decide',
      verified: 'Spec & Benchmark Verified',
      mobileCaption: 'Interactive 3D inspection available on larger displays and inside our Buying Guides.',
    },
    discovery: {
      kicker: 'Smart Discovery',
      headline: 'Find Technology That Fits Your Life.',
      cta: 'Open Smart Buyer Engine',
      gaming: {
        title: 'Gaming',
        desc: 'Sustained frame pacing, vapor chamber cooling, and high-refresh OLED responsiveness.',
      },
      photography: {
        title: 'Photography',
        desc: 'Optical stabilization, natural skin tones, and reliable low-light computational processing.',
      },
      battery: {
        title: 'Battery Life',
        desc: 'High-density silicon-carbon cells, 4nm chip efficiency, and safe fast-charging behavior.',
      },
      value: {
        title: 'Budget & Value',
        desc: 'Balanced memory speeds, durable frames, and multi-year security update commitments.',
      },
    },
    trending: {
      kicker: 'Editorial Features',
      headline: 'What Everyone Is Exploring.',
      updated: 'Updated',
      by: 'By',
    },
    showcase: {
      kicker: 'Hardware Showcase',
      headline: 'Explore the Technology Inside.',
      viewAll: 'View all devices',
      exploreBtn: 'Explore Inside',
      compareBtn: 'Compare',
      chipset: 'Chipset',
      display: 'Display',
      battery: 'Battery',
    },
    comparePreview: {
      kicker: 'Side-by-Side Analysis',
      headline: "Don't Just Guess. Compare.",
      specHeader: 'Specification',
      whyHeader: 'Why It Matters',
      openFull: 'Open Full 11-Point Comparison',
    },
    editorPicks: {
      kicker: 'Research-Backed Picks',
      headline: 'Ahadex Recommendations.',
      subtitle:
        'Compiled from official hardware specifications and public benchmark records verified December 2026. No hands-on lab claims are made without physical unit testing.',
      limitation: 'Limitation',
      valueIndex: 'Value index',
      scoringMethod: 'Scoring method →',
    },
    explainer: {
      kicker: 'Hardware Visual Storytelling',
      headline: "Understand What's Inside Your Device.",
      takeawayLabel: 'Practical Takeaway',
    },
    latestGuides: {
      kicker: 'Primary Content Pillars',
      headline: 'Latest Buying Guides.',
      browseAll: 'Browse all guides',
    },
    newsletter: {
      headline: 'Stay Ahead of Technology.',
      description:
        'Get smarter buying guides, technology insights, and important hardware updates. No promotional email is ever sent without your explicit consent.',
      placeholder: 'you@example.com',
      subscribe: 'Subscribe',
      consent: 'I consent to receive AHADEX buying guides and editorial updates. I can unsubscribe at any time.',
      success: 'Thank you for subscribing. Your consent preference has been recorded.',
      errEmail: 'Please enter a valid email address.',
      errConsent: 'Please confirm consent to receive technology updates.',
    },
    search: {
      placeholder: 'Search devices, chipsets, or buying guides...',
      devices: 'Devices',
      guides: 'Buying Guides & Research',
      emptyPrefix: 'No matches found for',
      emptyHint: 'Try searching for gaming, camera, battery, Snapdragon, POCO, Pixel, or laptop.',
    },
    article: {
      backHome: 'Back to AHADEX Home',
      onThisGuide: 'On This Guide',
      keyTakeaways: 'Key Takeaways',
      quickVerdictKicker: 'Quick Verdict',
      quickVerdictHeadline: 'Which Phone Should You Choose?',
      breakdownKicker: 'In-Depth Breakdown',
      breakdownHeadline: 'Detailed Hardware Analysis',
      compareDevice: 'Compare Device',
      advantages: 'Advantages',
      disadvantages: 'Disadvantages',
      bestFor: 'Best suited for',
      explore3dKicker: 'Interactive Architecture',
      explore3dHeadline: "Explore What's Inside a Modern Gaming Phone",
      tab3d: 'Interactive 3D',
      tabMacro: 'Real Macro Photo',
      whyMatters: 'Why it matters',
      visualKicker: 'Public Reference Data',
      visualHeadline: 'Visual Hardware Comparison',
      adviceKicker: 'Decision Matrix',
      adviceHeadline: 'Which One Is Right for You?',
      relatedHeadline: 'Related Buying Guides',
      readGuide: 'Read guide',
      faqKicker: 'Reader Questions',
      faqHeadline: 'Frequently Asked Questions',
      author: 'Author',
      reviewedBy: 'Reviewed by',
      published: 'Published',
      updated: 'Updated',
    },
    compare: {
      backHome: 'Back to Home',
      title: 'Side-by-Side Device Comparison',
      subtitle:
        'Specs only matter when you know how they affect daily use. Compare verified specifications and read what each hardware difference actually means.',
      deviceA: 'Device A',
      deviceB: 'Device B',
      category: 'Category',
      impact: 'Real-World Impact',
      gaming: 'Gaming',
      camera: 'Camera',
      battery: 'Battery',
      value: 'Value',
    },
    buyer: {
      backHome: 'Back to Home',
      kicker: 'Transparent Recommendation Engine',
      title: 'Smart Buyer Decision Engine',
      subtitle:
        'Adjust your budget, region, and hardware priorities. Rankings recalculate instantly with explicit component scoring weights, supporting evidence, and honest trade-offs.',
      maxBudget: 'Maximum Budget',
      countryCurrency: 'Country / Currency',
      brand: 'Preferred Brand',
      deviceType: 'Device Type',
      mainUsage: 'Main Usage',
      gamingPriority: 'Gaming Priority',
      cameraPriority: 'Camera Priority',
      batteryPriority: 'Battery Priority',
      matchScore: 'Match Score',
      withinBudget: 'Within budget',
      overBudget: 'Over budget',
      whyRanks: 'Why it ranks here',
      tradeoff: 'Trade-off',
      viewFormula: 'View scoring formula',
      compare: 'Compare',
      usageLabels: {
        gaming: 'Gaming',
        photography: 'Photography',
        battery: 'Battery',
        value: 'Budget & Value',
      },
    },
    category: {
      backHome: 'Back to Home',
      featuredDevices: 'Featured Devices',
      relatedGuides: 'Related Buying Guides',
      compareSpecs: 'Compare Specs',
      all: 'All',
    },
    trust: {
      backHome: 'Back to Home',
      kicker: 'AHADEX Trust & Editorial Standards',
      feedbackTitle: 'Send Editorial Feedback',
      name: 'Name',
      email: 'Email',
      message: 'Message or Specification Correction',
      submit: 'Submit Message',
      sent: 'Your message has been logged for editorial review. Thank you for helping keep AHADEX accurate.',
      err: 'Please enter your name, a valid email address, and a message of at least 10 characters.',
    },
    footer: {
      tagline:
        'Discover Better Technology. Make Smarter Decisions. Independent research, 3D hardware exploration, and transparent buying guides.',
      domainNote: 'Domain: ahadex.fun · Technology Discovery & Buying Guides',
      explore: 'Explore',
      editorial: 'Editorial & Standards',
      legal: 'Legal & Sitemap',
      smartBuyer: 'Smart Buyer Engine',
      directory: 'Buying Guide Directory',
      about: 'About Ahadex',
      contact: 'Contact',
      editorialPolicy: 'Editorial Policy',
      methodology: 'Review Methodology',
      privacy: 'Privacy Policy',
      cookie: 'Cookie Policy',
      terms: 'Terms of Service',
      affiliate: 'Affiliate Disclosure',
      copyright: '© 2026 AHADEX (ahadex.fun). Independent technology research & buying guides.',
      separationNote: 'Not affiliated with ahadex.online utility tools. Specifications verified December 2026.',
    },
  },
  bn: {
    nav: {
      discover: 'ডিসকভার',
      smartphones: 'স্মার্টফোন',
      laptops: 'ল্যাপটপ',
      tablets: 'ট্যাবলেট',
      comparisons: 'তুলনা',
      buyingGuides: 'বাইং গাইড',
      searchLabel: 'ডিভাইস ও গাইড খুঁজুন',
      themeToLight: 'লাইট থিম চালু করুন',
      themeToDark: 'ডার্ক থিম চালু করুন',
      languageLabel: 'ভাষা পরিবর্তন করুন',
    },
    hero: {
      kicker: 'টেকনোলজি ডিসকভারি ও বাইং গাইড · ahadex.fun',
      headline: 'প্রযুক্তিকে জানুন, সাধারণের চেয়ে গভীরভাবে।',
      description:
        'আরও ভালো ডিভাইস খুঁজে নিন, ভেতরের হার্ডওয়্যার প্রযুক্তি বুঝুন এবং আপনার বাজেটে আসলেই সেরা সিদ্ধান্ত নিন।',
      ctaPrimary: 'টেকনোলজি এক্সপ্লোর করুন',
      ctaSecondary: 'ডিভাইস তুলনা করুন',
      pipeline: 'খুঁজুন → জানুন → বুঝুন → তুলনা করুন → সিদ্ধান্ত নিন',
      verified: 'স্পেক ও বেঞ্চমার্ক যাচাইকৃত',
      mobileCaption: 'ইন্টারঅ্যাক্টিভ 3D ভিউ বড় স্ক্রিন এবং বাইং গাইড আর্টিকেলে পাওয়া যাবে।',
    },
    discovery: {
      kicker: 'স্মার্ট ডিসকভারি',
      headline: 'আপনার প্রয়োজনের সাথে মানানসই প্রযুক্তি খুঁজুন।',
      cta: 'স্মার্ট বায়ার ইঞ্জিন খুলুন',
      gaming: {
        title: 'গেমিং',
        desc: 'দীর্ঘক্ষণ স্থায়ী ফ্রেম রেট, ভেপার চেম্বার কুলিং এবং হাই-রিফ্রেশ OLED ডিসপ্লে।',
      },
      photography: {
        title: 'ফটোগ্রাফি',
        desc: 'অপটিক্যাল স্ট্যাবিলাইজেশন, স্বাভাবিক স্কিন টোন ও নির্ভরযোগ্য লো-লাইট প্রসেসিং।',
      },
      battery: {
        title: 'ব্যাটারি লাইফ',
        desc: 'উচ্চ-ক্ষমতার সিলিকন-কার্বন ব্যাটারি, ৪ ন্যানোমিটার এফিশিয়েন্সি ও নিরাপদ ফাস্ট চার্জিং।',
      },
      value: {
        title: 'বাজেট ও ভ্যালু',
        desc: 'দ্রুত মেমোরি, টেকসই ফ্রেম এবং দীর্ঘমেয়াদী সিকিউরিটি আপডেটের নিশ্চয়তা।',
      },
    },
    trending: {
      kicker: 'এডিটোরিয়াল ফিচার',
      headline: 'সবাই এখন যা এক্সপ্লোর করছে।',
      updated: 'আপডেট',
      by: 'লেখক',
    },
    showcase: {
      kicker: 'হার্ডওয়্যার শোকেস',
      headline: 'ডিভাইসের ভেতরের প্রযুক্তি দেখুন।',
      viewAll: 'সব ডিভাইস দেখুন',
      exploreBtn: 'ভেতরে দেখুন',
      compareBtn: 'তুলনা',
      chipset: 'চিপসেট',
      display: 'ডিসপ্লে',
      battery: 'ব্যাটারি',
    },
    comparePreview: {
      kicker: 'পাশাপাশি বিশ্লেষণ',
      headline: 'শুধু অনুমান নয়, তুলনা করে সিদ্ধান্ত নিন।',
      specHeader: 'স্পেসিফিকেশন',
      whyHeader: 'কেন গুরুত্বপূর্ণ',
      openFull: 'সম্পূর্ণ ১১-পয়েন্ট তুলনা দেখুন',
    },
    editorPicks: {
      kicker: 'গবেষণা-ভিত্তিক বাছাই',
      headline: 'AHADEX রেকমেন্ডেশন।',
      subtitle:
        'ডিসেম্বর ২০২৬ পর্যন্ত যাচাইকৃত অফিসিয়াল স্পেসিফিকেশন ও পাবলিক বেঞ্চমার্কের ওপর ভিত্তি করে তৈরি। বাস্তবে পরীক্ষা ছাড়া হ্যান্ডস-অন দাবি করা হয় না।',
      limitation: 'সীমাবদ্ধতা',
      valueIndex: 'ভ্যালু ইনডেক্স',
      scoringMethod: 'স্কোরিং পদ্ধতি →',
    },
    explainer: {
      kicker: 'সহজ হার্ডওয়্যার ব্যাখ্যা',
      headline: 'আপনার ডিভাইসের ভেতরে কী আছে বুঝুন।',
      takeawayLabel: 'বাস্তব পরামর্শ',
    },
    latestGuides: {
      kicker: 'প্রধান কনটেন্ট পিলার',
      headline: 'সর্বশেষ বাইং গাইড।',
      browseAll: 'সব গাইড দেখুন',
    },
    newsletter: {
      headline: 'প্রযুক্তির আপডেটে এগিয়ে থাকুন।',
      description:
        'স্মার্ট বাইং গাইড, হার্ডওয়্যার বিশ্লেষণ ও গুরুত্বপূর্ণ আপডেট পান। আপনার সম্মতি ছাড়া কখনোই প্রোমোশনাল ইমেইল পাঠানো হবে না।',
      placeholder: 'you@example.com',
      subscribe: 'সাবস্ক্রাইব',
      consent: 'আমি AHADEX-এর বাইং গাইড ও এডিটোরিয়াল আপডেট পেতে সম্মতি দিচ্ছি। যেকোনো সময় আনসাবস্ক্রাইব করা যাবে।',
      success: 'সাবস্ক্রাইব করার জন্য ধন্যবাদ। আপনার সম্মতি সংরক্ষিত হয়েছে।',
      errEmail: 'অনুগ্রহ করে একটি সঠিক ইমেইল ঠিকানা লিখুন।',
      errConsent: 'আপডেট পেতে সম্মতি বক্সটি টিক দিন।',
    },
    search: {
      placeholder: 'ডিভাইস, চিপসেট বা বাইং গাইড খুঁজুন...',
      devices: 'ডিভাইসসমূহ',
      guides: 'বাইং গাইড ও গবেষণা',
      emptyPrefix: 'কোনো ফলাফল পাওয়া যায়নি:',
      emptyHint: 'gaming, camera, battery, Snapdragon, POCO, Pixel বা laptop লিখে খুঁজুন।',
    },
    article: {
      backHome: 'হোমপেজে ফিরে যান',
      onThisGuide: 'এই গাইডের সূচিপত্র',
      keyTakeaways: 'মূল পয়েন্ট',
      quickVerdictKicker: 'সংক্ষিপ্ত রায়',
      quickVerdictHeadline: 'কোন ফোনটি বেছে নেবেন?',
      breakdownKicker: 'বিস্তারিত বিশ্লেষণ',
      breakdownHeadline: 'হার্ডওয়্যারের গভীর পর্যালোচনা',
      compareDevice: 'ডিভাইস তুলনা করুন',
      advantages: 'সুবিধাসমূহ',
      disadvantages: 'সীমাবদ্ধতা',
      bestFor: 'কাদের জন্য সেরা',
      explore3dKicker: 'ইন্টারঅ্যাক্টিভ আর্কিটেকচার',
      explore3dHeadline: 'আধুনিক গেমিং ফোনের ভেতরের অংশ দেখুন',
      tab3d: 'ইন্টারঅ্যাক্টিভ 3D',
      tabMacro: 'রিয়েল ম্যাক্রো ছবি',
      whyMatters: 'কেন এটি গুরুত্বপূর্ণ',
      visualKicker: 'পাবলিক রেফারেন্স ডেটা',
      visualHeadline: 'ভিজ্যুয়াল হার্ডওয়্যার তুলনা',
      adviceKicker: 'সিদ্ধান্ত গাইড',
      adviceHeadline: 'কোনটি আপনার জন্য সঠিক?',
      relatedHeadline: 'সম্পর্কিত বাইং গাইড',
      readGuide: 'গাইড পড়ুন',
      faqKicker: 'পাঠকদের প্রশ্নোত্তর',
      faqHeadline: 'সাধারণ জিজ্ঞাসা (FAQ)',
      author: 'লেখক',
      reviewedBy: 'পর্যালোচনা',
      published: 'প্রকাশিত',
      updated: 'আপডেট',
    },
    compare: {
      backHome: 'হোমে ফিরে যান',
      title: 'পাশাপাশি ডিভাইস তুলনা',
      subtitle:
        'শুধু স্পেসিফিকেশন নয়, দৈনন্দিন ব্যবহারে কোন পার্থক্য আসলেই গুরুত্বপূর্ণ তা সহজেই তুলনা করুন।',
      deviceA: 'ডিভাইস A',
      deviceB: 'ডিভাইস B',
      category: 'বিভাগ',
      impact: 'বাস্তব প্রভাব',
      gaming: 'গেমিং',
      camera: 'ক্যামেরা',
      battery: 'ব্যাটারি',
      value: 'ভ্যালু',
    },
    buyer: {
      backHome: 'হোমে ফিরে যান',
      kicker: 'স্বচ্ছ রেকমেন্ডেশন ইঞ্জিন',
      title: 'স্মার্ট বায়ার ডিসিশন ইঞ্জিন',
      subtitle:
        'আপনার বাজেট, দেশ ও চাহিদা নির্বাচন করুন। প্রতিটি স্কোরের প্রমাণ ও সীমাবদ্ধতাসহ সেরা ডিভাইসের তালিকা তাৎক্ষণিকভাবে দেখাবে।',
      maxBudget: 'সর্বোচ্চ বাজেট',
      countryCurrency: 'দেশ / কারেন্সি',
      brand: 'পছন্দের ব্র্যান্ড',
      deviceType: 'ডিভাইসের ধরন',
      mainUsage: 'প্রধান ব্যবহার',
      gamingPriority: 'গেমিং অগ্রাধিকার',
      cameraPriority: 'ক্যামেরা অগ্রাধিকার',
      batteryPriority: 'ব্যাটারি অগ্রাধিকার',
      matchScore: 'ম্যাচ স্কোর',
      withinBudget: 'বাজেটের মধ্যে',
      overBudget: 'বাজেটের বাইরে',
      whyRanks: 'কেন এই র‍্যাঙ্কে',
      tradeoff: 'সীমাবদ্ধতা',
      viewFormula: 'স্কোরিং ফর্মুলা দেখুন',
      compare: 'তুলনা',
      usageLabels: {
        gaming: 'গেমিং',
        photography: 'ফটোগ্রাফি',
        battery: 'ব্যাটারি',
        value: 'বাজেট ও ভ্যালু',
      },
    },
    category: {
      backHome: 'হোমে ফিরে যান',
      featuredDevices: 'নির্বাচিত ডিভাইস',
      relatedGuides: 'সম্পর্কিত বাইং গাইড',
      compareSpecs: 'তুলনা করুন',
      all: 'সবগুলো',
    },
    trust: {
      backHome: 'হোমে ফিরে যান',
      kicker: 'AHADEX নীতিমালা ও স্বচ্ছতা',
      feedbackTitle: 'এডিটোরিয়াল মতামত পাঠান',
      name: 'নাম',
      email: 'ইমেইল',
      message: 'বার্তা বা তথ্যের সংশোধন',
      submit: 'বার্তা পাঠান',
      sent: 'আপনার বার্তাটি এডিটোরিয়াল রিভিউয়ের জন্য জমা হয়েছে। ধন্যবাদ!',
      err: 'অনুগ্রহ করে নাম, সঠিক ইমেইল এবং অন্তত ১০ অক্ষরের বার্তা লিখুন।',
    },
    footer: {
      tagline:
        'ভালো প্রযুক্তি জানুন, আরও স্মার্ট সিদ্ধান্ত নিন। স্বাধীন গবেষণা, 3D হার্ডওয়্যার এক্সপ্লোরেশন এবং স্বচ্ছ বাইং গাইড।',
      domainNote: 'ডোমেইন: ahadex.fun · টেকনোলজি ডিসকভারি ও বাইং গাইড',
      explore: 'এক্সপ্লোর',
      editorial: 'নীতিমালা ও মানদণ্ড',
      legal: 'আইনি তথ্য ও সাইটম্যাপ',
      smartBuyer: 'স্মার্ট বায়ার ইঞ্জিন',
      directory: 'বাইং গাইড ডিরেক্টরি',
      about: 'আমাদের সম্পর্কে',
      contact: 'যোগাযোগ',
      editorialPolicy: 'এডিটোরিয়াল পলিসি',
      methodology: 'রিভিউ মেথডোলজি',
      privacy: 'প্রাইভেসি পলিসি',
      cookie: 'কুকি পলিসি',
      terms: 'টার্মস অব সার্ভিস',
      affiliate: 'অ্যাফিলিয়েট ডিসক্লোজার',
      copyright: '© ২০২৬ AHADEX (ahadex.fun)। স্বাধীন টেকনোলজি গবেষণা ও বাইং গাইড।',
      separationNote: 'ahadex.online টুলস ওয়েবসাইট থেকে সম্পূর্ণ আলাদা। তথ্য যাচাই ডিসেম্বর ২০২৬।',
    },
  },
  hi: {
    nav: {
      discover: 'डिस्कवर',
      smartphones: 'स्मार्टफोन',
      laptops: 'लैपटॉप',
      tablets: 'टैबलेट',
      comparisons: 'तुलना',
      buyingGuides: 'बाइंग गाइड',
      searchLabel: 'डिवाइस और गाइड खोजें',
      themeToLight: 'लाइट थीम चालू करें',
      themeToDark: 'डार्क थीम चालू करें',
      languageLabel: 'भाषा बदलें',
    },
    hero: {
      kicker: 'टेक्नोलॉजी डिस्कवरी और बाइंग गाइड · ahadex.fun',
      headline: 'तकनीक को समझें, सामान्य से कहीं आगे।',
      description:
        'बेहतर डिवाइस खोजें, उनके अंदर की तकनीक समझें और अपने बजट में सचमुच सही फैसला लें।',
      ctaPrimary: 'टेक्नोलॉजी एक्सप्लोर करें',
      ctaSecondary: 'डिवाइस तुलना करें',
      pipeline: 'खोजें → जानें → समझें → तुलना करें → तय करें',
      verified: 'स्पेक और बेंचमार्क सत्यापित',
      mobileCaption: 'इंटरैक्टिव 3D व्यू बड़ी स्क्रीन और बाइंग गाइड आर्टिकल में उपलब्ध है।',
    },
    discovery: {
      kicker: 'स्मार्ट डिस्कवरी',
      headline: 'अपनी ज़रूरत के मुताबिक सही तकनीक खोजें।',
      cta: 'स्मार्ट बायर इंजन खोलें',
      gaming: {
        title: 'गेमिंग',
        desc: 'स्थिर फ्रेम पेसिंग, वेपर चैंबर कूलिंग और हाई-रिफ्रेश OLED रिस्पॉन्स।',
      },
      photography: {
        title: 'फोटोग्राफी',
        desc: 'ऑप्टिकल स्टेबिलाइजेशन, नैचुरल स्किन टोन और भरोसेमंद लो-लाइट प्रोसेसिंग।',
      },
      battery: {
        title: 'बैटरी लाइफ',
        desc: 'हाई-डेंसिटी सिलिकॉन-कार्बन सेल, 4nm दक्षता और सुरक्षित फास्ट चार्जिंग।',
      },
      value: {
        title: 'बजट और वैल्यू',
        desc: 'संतुलित मेमोरी स्पीड, मजबूत फ्रेम और कई साल के सिक्योरिटी अपडेट्स।',
      },
    },
    trending: {
      kicker: 'एडिटोरियल फीचर्स',
      headline: 'सभी अभी क्या देख रहे हैं।',
      updated: 'अपडेट',
      by: 'लेखक',
    },
    showcase: {
      kicker: 'हार्डवेयर शोकेस',
      headline: 'डिवाइस के अंदर की तकनीक देखें।',
      viewAll: 'सभी डिवाइस देखें',
      exploreBtn: 'अंदर देखें',
      compareBtn: 'तुलना',
      chipset: 'चिपसेट',
      display: 'डिस्प्ले',
      battery: 'बैटरी',
    },
    comparePreview: {
      kicker: 'तुलनात्मक विश्लेषण',
      headline: 'अंदाज़ा न लगाएं, तुलना करें।',
      specHeader: 'स्पेसिफिकेशन',
      whyHeader: 'क्यों महत्वपूर्ण है',
      openFull: 'पूरी 11-पॉइंट तुलना खोलें',
    },
    editorPicks: {
      kicker: 'रिसर्च-आधारित चुनाव',
      headline: 'AHADEX अनुशंसाएं।',
      subtitle:
        'दिसंबर 2026 तक सत्यापित आधिकारिक स्पेसिफिकेशन और पब्लिक बेंचमार्क पर आधारित। बिना परीक्षण के हैंड्स-ऑन दावा नहीं किया जाता।',
      limitation: 'सीमा',
      valueIndex: 'वैल्यू इंडेक्स',
      scoringMethod: 'स्कोरिंग तरीका →',
    },
    explainer: {
      kicker: 'हार्डवेयर समझ',
      headline: 'जानिए आपके डिवाइस के अंदर क्या है।',
      takeawayLabel: 'व्यावहारिक सलाह',
    },
    latestGuides: {
      kicker: 'प्रमुख कंटेंट पिलर',
      headline: 'नवीनतम बाइंग गाइड।',
      browseAll: 'सभी गाइड देखें',
    },
    newsletter: {
      headline: 'तकनीक की दुनिया में आगे रहें।',
      description:
        'स्मार्ट बाइंग गाइड, हार्डवेयर इनसाइट और महत्वपूर्ण अपडेट पाएं। आपकी सहमति के बिना कोई प्रमोशनल ईमेल नहीं भेजा जाएगा।',
      placeholder: 'you@example.com',
      subscribe: 'सब्सक्राइब',
      consent: 'मैं AHADEX की बाइंग गाइड और अपडेट्स प्राप्त करने की सहमति देता हूँ। किसी भी समय अनसब्सक्राइब कर सकते हैं।',
      success: 'सब्सक्राइब करने के लिए धन्यवाद। आपकी सहमति दर्ज कर ली गई है।',
      errEmail: 'कृपया एक सही ईमेल पता दर्ज करें।',
      errConsent: 'कृपया अपडेट पाने के लिए सहमति बॉक्स चुनें।',
    },
    search: {
      placeholder: 'डिवाइस, चिपसेट या बाइंग गाइड खोजें...',
      devices: 'डिवाइस',
      guides: 'बाइंग गाइड और रिसर्च',
      emptyPrefix: 'कोई परिणाम नहीं मिला:',
      emptyHint: 'gaming, camera, battery, Snapdragon, POCO, Pixel या laptop खोजें।',
    },
    article: {
      backHome: 'होमपेज पर वापस जाएं',
      onThisGuide: 'इस गाइड में',
      keyTakeaways: 'मुख्य बातें',
      quickVerdictKicker: 'त्वरित निर्णय',
      quickVerdictHeadline: 'आपको कौन सा फोन चुनना चाहिए?',
      breakdownKicker: 'विस्तृत विश्लेषण',
      breakdownHeadline: 'हार्डवेयर की गहरी समीक्षा',
      compareDevice: 'डिवाइस तुलना करें',
      advantages: 'फायदे',
      disadvantages: 'कमियां',
      bestFor: 'किसके लिए बेहतर',
      explore3dKicker: 'इंटरैक्टिव आर्किटेक्चर',
      explore3dHeadline: 'आधुनिक गेमिंग फोन के अंदर क्या है देखें',
      tab3d: 'इंटरैक्टिव 3D',
      tabMacro: 'असली मैक्रो फोटो',
      whyMatters: 'यह क्यों जरूरी है',
      visualKicker: 'पब्लिक रेफरेंस डेटा',
      visualHeadline: 'विजुअल हार्डवेयर तुलना',
      adviceKicker: 'डिसीजन मैट्रिक्स',
      adviceHeadline: 'आपके लिए कौन सा सही है?',
      relatedHeadline: 'संबंधित बाइंग गाइड',
      readGuide: 'गाइड पढ़ें',
      faqKicker: 'पाठकों के सवाल',
      faqHeadline: 'अक्सर पूछे जाने वाले सवाल (FAQ)',
      author: 'लेखक',
      reviewedBy: 'समीक्षा',
      published: 'प्रकाशित',
      updated: 'अपडेट',
    },
    compare: {
      backHome: 'होम पर वापस जाएं',
      title: 'डिवाइस की सीधी तुलना',
      subtitle:
        'सिर्फ स्पेक्स नहीं, रोज़मर्रा के उपयोग में कौन सा अंतर वास्तव में मायने रखता है यह समझें।',
      deviceA: 'डिवाइस A',
      deviceB: 'डिवाइस B',
      category: 'श्रेणी',
      impact: 'वास्तविक प्रभाव',
      gaming: 'गेमिंग',
      camera: 'कैमरा',
      battery: 'बैटरी',
      value: 'वैल्यू',
    },
    buyer: {
      backHome: 'होम पर वापस जाएं',
      kicker: 'पारदर्शी रेकमंडेशन इंजन',
      title: 'स्मार्ट बायर डिसीजन इंजन',
      subtitle:
        'अपना बजट, देश और प्राथमिकताएं चुनें। प्रमाण और कमियों सहित तुरंत रैंकिंग देखें।',
      maxBudget: 'अधिकतम बजट',
      countryCurrency: 'देश / मुद्रा',
      brand: 'पसंदीदा ब्रांड',
      deviceType: 'डिवाइस प्रकार',
      mainUsage: 'मुख्य उपयोग',
      gamingPriority: 'गेमिंग प्राथमिकता',
      cameraPriority: 'कैमरा प्राथमिकता',
      batteryPriority: 'बैटरी प्राथमिकता',
      matchScore: 'मैच स्कोर',
      withinBudget: 'बजट में',
      overBudget: 'बजट से अधिक',
      whyRanks: 'इस रैंक का कारण',
      tradeoff: 'कमी / सीमा',
      viewFormula: 'स्कोरिंग फॉर्मूला देखें',
      compare: 'तुलना',
      usageLabels: {
        gaming: 'गेमिंग',
        photography: 'फोटोग्राफी',
        battery: 'बैटरी',
        value: 'बजट और वैल्यू',
      },
    },
    category: {
      backHome: 'होम पर वापस जाएं',
      featuredDevices: 'प्रमुख डिवाइस',
      relatedGuides: 'संबंधित बाइंग गाइड',
      compareSpecs: 'तुलना करें',
      all: 'सभी',
    },
    trust: {
      backHome: 'होम पर वापस जाएं',
      kicker: 'AHADEX नीतियां और पारदर्शिता',
      feedbackTitle: 'एडिटोरियल सुझाव भेजें',
      name: 'नाम',
      email: 'ईमेल',
      message: 'संदेश या जानकारी सुधार',
      submit: 'संदेश भेजें',
      sent: 'आपका संदेश संपादकीय समीक्षा के लिए दर्ज कर लिया गया है। धन्यवाद!',
      err: 'कृपया नाम, सही ईमेल और कम से कम 10 अक्षरों का संदेश लिखें।',
    },
    footer: {
      tagline:
        'बेहतर तकनीक खोजें, समझदारी से फैसला लें। स्वतंत्र शोध, 3D हार्डवेयर एक्सप्लोरेशन और पारदर्शी बाइंग गाइड।',
      domainNote: 'डोमेन: ahadex.fun · टेक्नोलॉजी डिस्कवरी और बाइंग गाइड',
      explore: 'एक्सप्लोर',
      editorial: 'नीतियां और मानक',
      legal: 'कानूनी जानकारी और साइटमैप',
      smartBuyer: 'स्मार्ट बायर इंजन',
      directory: 'बाइंग गाइड डायरेक्टरी',
      about: 'हमारे बारे में',
      contact: 'संपर्क करें',
      editorialPolicy: 'एडिटोरियल नीति',
      methodology: 'रिव्यू मेथडोलॉजी',
      privacy: 'प्राइवेसी नीति',
      cookie: 'कुकी नीति',
      terms: 'सेवा की शर्तें',
      affiliate: 'एफिलिएट डिस्क्लोजर',
      copyright: '© 2026 AHADEX (ahadex.fun)। स्वतंत्र तकनीक शोध और बाइंग गाइड।',
      separationNote: 'ahadex.online टूल्स वेबसाइट से पूरी तरह अलग। जानकारी दिसंबर 2026 तक सत्यापित।',
    },
  },
};
