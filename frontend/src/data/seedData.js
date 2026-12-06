export const STORAGE_KEY = 'cloudserve_marketplace_state_v1';
export const SESSION_KEY = 'cloudserve_session_v1';

export const DEMO_PASSWORD = 'CloudServe@123';

export const TIME_SLOTS = [
  '09:00 AM',
  '10:30 AM',
  '12:00 PM',
  '02:30 PM',
  '04:00 PM',
  '06:00 PM'
];

export const INITIAL_CATEGORIES = [
  {
    id: 'cat-dev',
    name: 'Software Development',
    slug: 'software-development',
    description: 'Full-stack apps, REST/GraphQL APIs, AWS Lambda & microservices.',
    active: true
  },
  {
    id: 'cat-design',
    name: 'Web Design',
    slug: 'web-design',
    description: 'Responsive UI/UX systems, SaaS dashboards & interactive prototypes.',
    active: true
  },
  {
    id: 'cat-marketing',
    name: 'Digital Marketing',
    slug: 'digital-marketing',
    description: 'Technical SEO, paid acquisition funnels & product launch growth.',
    active: true
  },
  {
    id: 'cat-it',
    name: 'IT Support',
    slug: 'it-support',
    description: 'Cloud DevOps, CI/CD automation, security hardening & troubleshooting.',
    active: true
  },
  {
    id: 'cat-biz',
    name: 'Business Consulting',
    slug: 'business-consulting',
    description: 'Cloud cost optimization, product strategy & operations workflows.',
    active: true
  }
];

export const INITIAL_USERS = [
  {
    id: 'cust-1',
    name: 'Priya Nair',
    email: 'customer@cloudserve.dev',
    password: DEMO_PASSWORD,
    role: 'CUSTOMER',
    location: 'Chennai, India',
    phone: '+91 98400 11223',
    company: 'NovaRetail Tech',
    verificationStatus: 'APPROVED',
    available: true,
    joinedAt: '2026-08-12'
  },
  {
    id: 'cust-2',
    name: 'Rohan Kapoor',
    email: 'rohan.kapoor@example.com',
    password: DEMO_PASSWORD,
    role: 'CUSTOMER',
    location: 'Pune, India',
    phone: '+91 98220 44556',
    company: 'FinStack Labs',
    verificationStatus: 'APPROVED',
    available: true,
    joinedAt: '2026-09-20'
  },
  {
    id: 'prov-1',
    name: 'Aarav Mehta',
    email: 'provider@cloudserve.dev',
    password: DEMO_PASSWORD,
    role: 'PROVIDER',
    title: 'Principal AWS & Java Serverless Architect',
    bio: 'AWS Certified Solutions Architect with 8+ years designing scalable Java Lambda, API Gateway, and DynamoDB single-table backends.',
    location: 'Bengaluru, India',
    phone: '+91 99001 77889',
    verificationStatus: 'APPROVED',
    available: true,
    availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    skills: ['Java 21', 'AWS Lambda', 'DynamoDB', 'React', 'AWS SAM'],
    rating: 4.9,
    completedJobs: 48,
    portfolioImages: [
      {
        id: 'pf-1',
        title: 'FinTech Serverless Payment Gateway',
        caption: 'Handled 12k RPM with API Gateway + Java Lambda + DynamoDB transactions',
        color: 'linear-gradient(135deg, #4f46e5, #0ea5e9)'
      },
      {
        id: 'pf-2',
        title: 'Multi-Tenant SaaS Analytics Portal',
        caption: 'React 18 responsive dashboard + CloudWatch telemetry',
        color: 'linear-gradient(135deg, #059669, #14b8a6)'
      }
    ],
    joinedAt: '2026-07-04'
  },
  {
    id: 'prov-2',
    name: 'Ananya Verma',
    email: 'ananya.design@cloudserve.dev',
    password: DEMO_PASSWORD,
    role: 'PROVIDER',
    title: 'Lead Product & Responsive UI Designer',
    bio: 'Design systems specialist crafting mobile-first React interfaces, Figma prototypes, and high-converting SaaS landing pages.',
    location: 'Mumbai, India',
    phone: '+91 98190 33210',
    verificationStatus: 'APPROVED',
    available: true,
    availableDays: ['Mon', 'Tue', 'Thu', 'Fri', 'Sat'],
    skills: ['Figma', 'React UI', 'Design Systems', 'Accessibility', 'Tailwind/CSS'],
    rating: 4.8,
    completedJobs: 36,
    portfolioImages: [
      {
        id: 'pf-3',
        title: 'MedConnect Telehealth Mobile App',
        caption: 'Mobile-first appointment UI with WCAG AA contrast compliance',
        color: 'linear-gradient(135deg, #ec4899, #8b5cf6)'
      }
    ],
    joinedAt: '2026-08-01'
  },
  {
    id: 'prov-3',
    name: 'Vikramjit Singh',
    email: 'vikram.devops@cloudserve.dev',
    password: DEMO_PASSWORD,
    role: 'PROVIDER',
    title: 'DevOps & Cloud Security Specialist',
    bio: 'Automated GitHub Actions CI/CD, AWS OIDC, CloudWatch alarms, and Cognito zero-trust authentication setups.',
    location: 'Hyderabad, India',
    phone: '+91 97012 88990',
    verificationStatus: 'APPROVED',
    available: true,
    availableDays: ['Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    skills: ['GitHub Actions', 'AWS SAM', 'Cognito', 'CloudWatch', 'Terraform'],
    rating: 4.9,
    completedJobs: 31,
    portfolioImages: [
      {
        id: 'pf-4',
        title: 'Zero-Downtime SAM Pipeline',
        caption: 'Automated staging & prod deployments via GitHub OIDC',
        color: 'linear-gradient(135deg, #f59e0b, #ef4444)'
      }
    ],
    joinedAt: '2026-08-19'
  },
  {
    id: 'prov-4',
    name: 'Meera Krishnan',
    email: 'meera.growth@cloudserve.dev',
    password: DEMO_PASSWORD,
    role: 'PROVIDER',
    title: 'B2B Digital Marketing & SEO Strategist',
    bio: 'Helps SaaS and marketplace startups scale organic traffic, technical SEO, and ROI-positive ad funnels.',
    location: 'Kochi, India',
    phone: '+91 94470 55112',
    verificationStatus: 'PENDING',
    available: true,
    availableDays: ['Mon', 'Wed', 'Fri'],
    skills: ['Technical SEO', 'Google Ads', 'Analytics', 'Conversion Copy'],
    rating: 4.7,
    completedJobs: 14,
    portfolioImages: [],
    joinedAt: '2026-11-28'
  },
  {
    id: 'admin-1',
    name: 'Siddharth Rao',
    email: 'admin@cloudserve.dev',
    password: DEMO_PASSWORD,
    role: 'ADMIN',
    location: 'Bengaluru, India',
    verificationStatus: 'APPROVED',
    available: true,
    joinedAt: '2026-06-01'
  }
];

export const INITIAL_SERVICES = [
  {
    id: 'srv-1',
    providerId: 'prov-1',
    providerName: 'Aarav Mehta',
    title: 'AWS Serverless API & DynamoDB Architecture',
    category: 'Software Development',
    description:
      'Production-ready API Gateway, Java Lambda handlers, and single-table DynamoDB schema with AWS SAM template and unit tests.',
    price: 299,
    deliveryDays: 5,
    rating: 4.9,
    reviewCount: 2,
    available: true,
    features: ['AWS SAM Infrastructure', 'Single-Table DynamoDB', 'Cognito JWT Integration', 'JUnit 5 Test Suite']
  },
  {
    id: 'srv-2',
    providerId: 'prov-2',
    providerName: 'Ananya Verma',
    title: 'Responsive React SaaS Frontend & Design System',
    category: 'Web Design',
    description:
      'Pixel-crisp mobile, tablet, and desktop React UI with accessible dashboards, smooth animations, and clean component library.',
    price: 249,
    deliveryDays: 4,
    rating: 4.8,
    reviewCount: 1,
    available: true,
    features: ['Mobile & Laptop Responsive', 'Role-Based Dashboards', 'Interactive Charts', 'WCAG Contrast Checked']
  },
  {
    id: 'srv-3',
    providerId: 'prov-3',
    providerName: 'Vikramjit Singh',
    title: 'GitHub Actions CI/CD & CloudWatch Monitoring',
    category: 'IT Support',
    description:
      'End-to-end automated build, test, and AWS OIDC deployment pipeline with CloudWatch error alarms and budget alerts.',
    price: 189,
    deliveryDays: 3,
    rating: 4.9,
    reviewCount: 1,
    available: true,
    features: ['GitHub Actions YAML', 'OIDC Secure Auth', 'CloudWatch Alarms', 'Zero-Downtime Deploy']
  },
  {
    id: 'srv-4',
    providerId: 'prov-1',
    providerName: 'Aarav Mehta',
    title: 'Cognito Authentication & Role Access Setup',
    category: 'Software Development',
    description:
      'Secure Customer, Provider, and Admin Cognito User Pool setup with group-based API authorization and token refresh.',
    price: 159,
    deliveryDays: 2,
    rating: 5.0,
    reviewCount: 1,
    available: true,
    features: ['User Pool + Groups', 'Role Guards', 'Password Policy', 'CORS Hardening']
  },
  {
    id: 'srv-5',
    providerId: 'prov-2',
    providerName: 'Ananya Verma',
    title: 'High-Converting Marketplace Landing Page Audit',
    category: 'Web Design',
    description:
      'UX teardown, interactive Figma wireframe refresh, and conversion copy recommendations tailored for service marketplaces.',
    price: 129,
    deliveryDays: 2,
    rating: 4.7,
    reviewCount: 0,
    available: true,
    features: ['Mobile UX Audit', 'Component Redline', 'Speed Optimization', 'CTA Hierarchy']
  },
  {
    id: 'srv-6',
    providerId: 'prov-4',
    providerName: 'Meera Krishnan',
    title: 'SaaS Technical SEO & Launch Growth Sprint',
    category: 'Digital Marketing',
    description:
      'Comprehensive technical SEO checklist, schema markup, keyword roadmap, and 30-day launch campaign plan.',
    price: 175,
    deliveryDays: 4,
    rating: 4.7,
    reviewCount: 0,
    available: true,
    features: ['Core Web Vitals Plan', 'Keyword Matrix', 'Landing Copy Audit', 'Analytics Setup']
  },
  {
    id: 'srv-7',
    providerId: 'prov-3',
    providerName: 'Vikramjit Singh',
    title: 'AWS Cloud Cost & Architecture Optimization',
    category: 'Business Consulting',
    description:
      'Review Lambda memory sizing, DynamoDB on-demand vs provisioned capacity, S3 lifecycle rules, and budget guardrails.',
    price: 149,
    deliveryDays: 2,
    rating: 4.8,
    reviewCount: 0,
    available: true,
    features: ['Cost Breakdown Report', 'Lambda Cold-Start Tuning', 'Budget Alert Setup', 'Actionable Roadmap']
  },
  {
    id: 'srv-8',
    providerId: 'prov-1',
    providerName: 'Aarav Mehta',
    title: 'Full-Stack Marketplace MVP Consulting',
    category: 'Business Consulting',
    description:
      'Architecture blueprint, sprint planning, and technical risk review for teams launching on React + Java + AWS.',
    price: 219,
    deliveryDays: 3,
    rating: 4.9,
    reviewCount: 0,
    available: false,
    features: ['System Architecture Doc', 'Database Access Patterns', 'Security Checklist', '1-on-1 Q&A']
  }
];

export const INITIAL_BOOKINGS = [
  {
    id: 'bkg-101',
    serviceId: 'srv-1',
    serviceTitle: 'AWS Serverless API & DynamoDB Architecture',
    customerId: 'cust-1',
    customerName: 'Priya Nair',
    providerId: 'prov-1',
    providerName: 'Aarav Mehta',
    date: '2026-12-10',
    timeSlot: '10:30 AM',
    status: 'COMPLETED',
    price: 299,
    paymentStatus: 'PAID',
    notes: 'Single-table schema with booking slot lock transaction.',
    reviewed: true,
    createdAt: '2026-11-28T09:15:00Z'
  },
  {
    id: 'bkg-102',
    serviceId: 'srv-2',
    serviceTitle: 'Responsive React SaaS Frontend & Design System',
    customerId: 'cust-1',
    customerName: 'Priya Nair',
    providerId: 'prov-2',
    providerName: 'Ananya Verma',
    date: '2026-12-14',
    timeSlot: '02:30 PM',
    status: 'IN_PROGRESS',
    price: 249,
    paymentStatus: 'PAID',
    notes: 'Focus on clean mobile navigation drawer and dashboard tables.',
    reviewed: false,
    createdAt: '2026-12-01T11:30:00Z'
  },
  {
    id: 'bkg-103',
    serviceId: 'srv-3',
    serviceTitle: 'GitHub Actions CI/CD & CloudWatch Monitoring',
    customerId: 'cust-1',
    customerName: 'Priya Nair',
    providerId: 'prov-3',
    providerName: 'Vikramjit Singh',
    date: '2026-12-18',
    timeSlot: '04:00 PM',
    status: 'PENDING',
    price: 189,
    paymentStatus: 'PAID',
    notes: 'Configure GitHub Pages + AWS SAM workflow.',
    reviewed: false,
    createdAt: '2026-12-04T15:20:00Z'
  },
  {
    id: 'bkg-104',
    serviceId: 'srv-4',
    serviceTitle: 'Cognito Authentication & Role Access Setup',
    customerId: 'cust-2',
    customerName: 'Rohan Kapoor',
    providerId: 'prov-1',
    providerName: 'Aarav Mehta',
    date: '2026-12-16',
    timeSlot: '12:00 PM',
    status: 'ACCEPTED',
    price: 159,
    paymentStatus: 'PAID',
    notes: 'Need CUSTOMER, PROVIDER, and ADMIN Cognito groups.',
    reviewed: false,
    createdAt: '2026-12-03T10:05:00Z'
  },
  {
    id: 'bkg-105',
    serviceId: 'srv-1',
    serviceTitle: 'AWS Serverless API & DynamoDB Architecture',
    customerId: 'cust-2',
    customerName: 'Rohan Kapoor',
    providerId: 'prov-1',
    providerName: 'Aarav Mehta',
    date: '2026-12-21',
    timeSlot: '09:00 AM',
    status: 'PENDING',
    price: 299,
    paymentStatus: 'PAID',
    notes: 'Reviewing API Gateway CORS and Lambda cold start.',
    reviewed: false,
    createdAt: '2026-12-05T14:40:00Z'
  }
];

export const INITIAL_REVIEWS = [
  {
    id: 'rev-1',
    serviceId: 'srv-1',
    bookingId: 'bkg-101',
    providerId: 'prov-1',
    customerId: 'cust-1',
    customerName: 'Priya Nair',
    rating: 5,
    comment: 'Aarav delivered the complete SAM template and DynamoDB single-table layout with zero errors.',
    providerReply: 'Thank you Priya! Glad the deployment went smoothly.',
    status: 'PUBLISHED',
    createdAt: '2026-12-02T12:00:00Z'
  },
  {
    id: 'rev-2',
    serviceId: 'srv-2',
    bookingId: 'bkg-seed-2',
    providerId: 'prov-2',
    customerId: 'cust-2',
    customerName: 'Rohan Kapoor',
    rating: 5,
    comment: 'Super clean responsive layout across our mobile and laptop test devices.',
    providerReply: '',
    status: 'PUBLISHED',
    createdAt: '2026-11-29T16:10:00Z'
  },
  {
    id: 'rev-3',
    serviceId: 'srv-3',
    bookingId: 'bkg-seed-3',
    providerId: 'prov-3',
    customerId: 'cust-2',
    customerName: 'Rohan Kapoor',
    rating: 5,
    comment: 'CI/CD pipeline builds both frontend and Java Lambda tests reliably on every push.',
    providerReply: '',
    status: 'PUBLISHED',
    createdAt: '2026-11-25T18:00:00Z'
  }
];

export const INITIAL_PAYMENTS = [
  {
    id: 'pay-901',
    bookingId: 'bkg-101',
    customerId: 'cust-1',
    customerName: 'Priya Nair',
    providerId: 'prov-1',
    serviceTitle: 'AWS Serverless API & DynamoDB Architecture',
    amount: 299,
    method: 'Visa •••• 4242',
    status: 'PAID',
    reference: 'TXN-8F91A2',
    createdAt: '2026-11-28T09:15:00Z'
  },
  {
    id: 'pay-902',
    bookingId: 'bkg-102',
    customerId: 'cust-1',
    customerName: 'Priya Nair',
    providerId: 'prov-2',
    serviceTitle: 'Responsive React SaaS Frontend & Design System',
    amount: 249,
    method: 'UPI •••• okicici',
    status: 'PAID',
    reference: 'TXN-7C12D4',
    createdAt: '2026-12-01T11:30:00Z'
  },
  {
    id: 'pay-903',
    bookingId: 'bkg-103',
    customerId: 'cust-1',
    customerName: 'Priya Nair',
    providerId: 'prov-3',
    serviceTitle: 'GitHub Actions CI/CD & CloudWatch Monitoring',
    amount: 189,
    method: 'Visa •••• 4242',
    status: 'PAID',
    reference: 'TXN-3B54E9',
    createdAt: '2026-12-04T15:20:00Z'
  },
  {
    id: 'pay-904',
    bookingId: 'bkg-104',
    customerId: 'cust-2',
    customerName: 'Rohan Kapoor',
    providerId: 'prov-1',
    serviceTitle: 'Cognito Authentication & Role Access Setup',
    amount: 159,
    method: 'Mastercard •••• 8810',
    status: 'PAID',
    reference: 'TXN-5D20K8',
    createdAt: '2026-12-03T10:05:00Z'
  },
  {
    id: 'pay-905',
    bookingId: 'bkg-105',
    customerId: 'cust-2',
    customerName: 'Rohan Kapoor',
    providerId: 'prov-1',
    serviceTitle: 'AWS Serverless API & DynamoDB Architecture',
    amount: 299,
    method: 'Mastercard •••• 8810',
    status: 'PAID',
    reference: 'TXN-9E44M1',
    createdAt: '2026-12-05T14:40:00Z'
  }
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'ntf-1',
    userId: 'cust-1',
    title: 'Booking In Progress',
    message: 'Ananya Verma started working on Responsive React SaaS Frontend & Design System.',
    type: 'BOOKING',
    read: false,
    createdAt: '2026-12-05T10:00:00Z'
  },
  {
    id: 'ntf-2',
    userId: 'cust-1',
    title: 'Upcoming Session Reminder',
    message: 'Your session with Ananya Verma is scheduled for 2026-12-14 at 02:30 PM.',
    type: 'SYSTEM',
    read: false,
    createdAt: '2026-12-06T08:00:00Z'
  },
  {
    id: 'ntf-3',
    userId: 'prov-1',
    title: 'New Booking Request',
    message: 'Rohan Kapoor requested AWS Serverless API & DynamoDB Architecture on 2026-12-21 at 09:00 AM.',
    type: 'BOOKING',
    read: false,
    createdAt: '2026-12-05T14:40:00Z'
  },
  {
    id: 'ntf-4',
    userId: 'admin-1',
    title: 'Provider Verification Pending',
    message: 'Meera Krishnan (Digital Marketing) submitted a provider profile for review.',
    type: 'SYSTEM',
    read: false,
    createdAt: '2026-11-28T11:00:00Z'
  }
];

export const INITIAL_TICKETS = [
  {
    id: 'tkt-401',
    userId: 'cust-1',
    userName: 'Priya Nair',
    subject: 'Need GST invoice copy for November order',
    category: 'Billing & Payments',
    description: 'Could you please enable downloadable receipt view for TXN-8F91A2?',
    status: 'RESOLVED',
    adminNote: 'Receipts are now accessible directly under Payments & History.',
    createdAt: '2026-11-30T09:00:00Z'
  },
  {
    id: 'tkt-402',
    userId: 'cust-2',
    userName: 'Rohan Kapoor',
    subject: 'Question about rescheduling an accepted slot',
    category: 'Bookings',
    description: 'Can I shift my December 16 Cognito consultation by 2 hours if needed?',
    status: 'OPEN',
    adminNote: '',
    createdAt: '2026-12-05T16:15:00Z'
  }
];

export const MONTHLY_REVENUE_SERIES = [
  { month: 'Jul', revenue: 1420, bookings: 6 },
  { month: 'Aug', revenue: 2150, bookings: 9 },
  { month: 'Sep', revenue: 2890, bookings: 13 },
  { month: 'Oct', revenue: 3420, bookings: 16 },
  { month: 'Nov', revenue: 4180, bookings: 19 },
  { month: 'Dec', revenue: 4960, bookings: 24 }
];
