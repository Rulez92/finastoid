// Single source of truth for all visible master Support text.
// Save as: lib/master/support-copy.ts

export const SUPPORT_TEXT = {
  composer: {
    title: "Send Us a Message",
    subtitle:
      "Our support team will reply to the email address associated with your account.",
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
    body: "We aim to respond within 1–3 business days, providing attentive and reliable support.",
  },
  tips: {
    title: "Get help faster",
    items: [
      "Kindly describe the issue in detail so our team can assist you better.",
    ],
  },
  form: {
    topics: "Quick topic",
    subject: "Subject",
    subjectPlaceholder: "e.g. Question about my earnings",
    message: "Message",
    messagePlaceholder: "Describe your question or issue in detail.",
    send: "Send message",
    sending: "Sending...",
    repliesGoTo: "Replies will be sent to your registered email address.",
    sent: "Message sent. We will reply to",
    shortcut: "Ctrl + Enter to send",
  },
  topicChips: [
    { key: "earnings", label: "Earnings", subject: "Question about my earnings" },
    { key: "associates", label: "Associates", subject: "Question about my associates" },
    { key: "other", label: "Other", subject: "" },
  ],
} as const;