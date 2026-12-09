// Single source of truth for all visible stockist Support text.
// Save as: lib/stockist/support-copy.ts

export const SUPPORT_TEXT = {
  page: {
    titleLead: "Your",
    titleAccent: "Support",
    subtitle:
      "Questions about bulk orders, payments, stock or your affiliates? Message the Finasto™ team directly.",
    whatsapp: "Chat with us on WhatsApp",
    whatsappOff: "WhatsApp chat is unavailable right now",
  },
  composer: {
    title: "Send Us a Message",
    subtitle: "Our support team will reply to the email address associated with your account.",
  },
  details: {
    title: "Your details",
    name: "Name",
    country: "Country",
    email: "Reply email",
    none: "Not available",
  },
  response: {
    title: "Response time",
    body: "We usually reply within 1 business day. WhatsApp is the fastest way for urgent questions.",
  },
  tips: {
    title: "Get help faster",
    items: [
      // "Include the order number or payment reference.",
      "Kindly describe the issue in detail so our team can assist you better.",
      // "Mention the date, product and quantity, if it is about stock.",
    ],
  },
  form: {
    topics: "Quick topic",
    subject: "Subject",
    subjectPlaceholder: "e.g. Question about Payout Date",
    message: "Message",
    messagePlaceholder: "Describe your question or issue in detail.",
    send: "Send message",
    sending: "Sending...",
    repliesGoTo: "Replies will be sent to your registered email address.",
    sent: "Message sent. We will reply to",
    shortcut: "Ctrl + Enter to send",
  },
  topicChips: [
    // { key: "orders", label: "Bulk orders", subject: "Question about a bulk order" },
    { key: "payments", label: "Payments", subject: "Payment question" },
    // { key: "stock", label: "Stock", subject: "Stock or inventory question" },
    { key: "affiliates", label: "Affiliates", subject: "Question about my affiliates" },
    { key: "other", label: "Other", subject: "" },
  ],
} as const;

export function whatsappGreeting(name?: string | null, email?: string | null) {
  return name && email
    ? `Hello Finasto, I'm ${name} (associate, ${email}). I need help with: `
    : "Hello Finasto, I'm a associate. I need help with: ";
}