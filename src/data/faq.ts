export interface FaqItem {
  id: string;
  category: "general" | "security" | "tools" | "offline";
  question: string;
  answer: string;
  badge?: string;
}

export const FAQ_DATA: FaqItem[] = [
  {
    id: "free-usage",
    category: "general",
    question: "Is ApniPDF really 100% free to use?",
    answer:
      "Yes! All tools on ApniPDF—including PDF merge, split, compress, Word/Excel conversions, and image tools—are 100% free with no hidden subscriptions, trial periods, or credit cards required.",
    badge: "Free",
  },
  {
    id: "no-login",
    category: "general",
    question: "Do I need to create an account or register to use the tools?",
    answer:
      "No account or sign up is needed. You can start converting, compressing, or editing your files immediately right from your web browser with zero hassle.",
    badge: "No Signup",
  },
  {
    id: "file-security",
    category: "security",
    question: "Are my uploaded files and private documents safe?",
    answer:
      "Security and privacy are our highest priority. All transfers are encrypted with bank-grade 256-bit TLS/SSL encryption. We follow a strict zero-storage architecture: files are processed client-side or in ephemeral memory and are never saved to persistent server storage.",
    badge: "256-bit SSL",
  },
  {
    id: "supported-formats",
    category: "tools",
    question: "What document and image formats are supported?",
    answer:
      "ApniPDF is an all-in-one suite supporting PDF, Microsoft Word (DOC, DOCX), Microsoft Excel (XLS, XLSX), PowerPoint (PPT, PPTX), CSV, and Images (JPG, PNG, WebP, SVG, GIF). You can convert to and from any of these formats effortlessly.",
    badge: "All Formats",
  },
  {
    id: "file-size-limits",
    category: "tools",
    question: "What is the maximum file size limit for uploads?",
    answer:
      "You can upload and process files up to 100MB per file completely free on the web. If you need to batch process larger files with no internet connection, you can use our offline Desktop app.",
  },
  {
    id: "offline-desktop",
    category: "offline",
    question: "Can I use ApniPDF offline without an internet connection?",
    answer:
      "Yes! Our dedicated Desktop application for Windows and macOS runs 100% locally on your machine. Your documents never leave your computer, allowing you to edit and batch convert files with zero internet dependency and no file size limits.",
    badge: "Desktop",
  },
  {
    id: "mobile-devices",
    category: "general",
    question: "Can I use ApniPDF on my mobile phone or tablet?",
    answer:
      "Yes. The entire ApniPDF website is mobile-responsive and works smoothly on iOS (iPhone/iPad) and Android mobile browsers. You can scan, convert, sign, and download documents on the go.",
  },
  {
    id: "data-privacy",
    category: "security",
    question: "Does ApniPDF store, sell, or read my document data?",
    answer:
      "Never. All processing is 100% automated by our servers with no human intervention. We strictly adhere to privacy standards and do not retain, analyze, or share any personal documents or user data.",
  },
];

