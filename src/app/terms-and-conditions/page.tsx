import type { Metadata } from "next";
import LegalPage, { type LegalSection } from "../../components/legal-page";

export const metadata: Metadata = {
  title: "Terms & Conditions | Discuss Daily",
  description:
    "Terms and Conditions for Discuss Daily membership, consultation requests, sessions, payments and refunds.",
};

const COMPANY =
  "TITO Engineering Products & Services (a proprietorship of Kaniselvam Paraman)";

const sections: LegalSection[] = [
  {
    heading: "Acceptance of these Terms",
    paragraphs: [
      `These Terms & Conditions ("Terms") govern your access to and use of the Discuss Daily website (discussdaily.co.in), your membership and all related services (together, the "Services"). The Services are operated by ${COMPANY} ("Discuss Daily", "we", "us" or "our"), Chennai, India.`,
      "By registering, logging in, paying for a membership, sending a consultation request or otherwise using the Services, you confirm that you have read, understood and agreed to these Terms and our Privacy Policy. If you do not agree, please do not use the Services.",
    ],
  },
  {
    heading: "About Discuss Daily",
    paragraphs: [
      "Discuss Daily connects people with the right resource at the right time. Members can ask for a discussion with a consultant on a personal or professional problem, for example an academic, financial, workplace, family or health-related matter. Depending on what is available at the time, the Services include:",
    ],
    bullets: [
      "An annual membership, valid for the period stated when you buy it.",
      "A consultation request form, where a member chooses Personal or Professional, chooses a speciality, and may describe the problem.",
      "One to One Education Consulting for members, every Sunday from 11:00 am to 1:00 pm.",
      "A monthly online Question and Answer session for members, on the first Sunday of every month from 10:00 am to 10:45 am IST. One of our consultants answers queries, and we publish the consultant's profile in advance.",
    ],
    afterBullets: [
      "We may add, change, reschedule, suspend or remove any feature or session at any time.",
    ],
  },
  {
    heading: "Consultants are independent and give no guaranteed advice",
    paragraphs: [
      "The consultants (such as career, HR, financial, tax, insurance, legal, health or psychology professionals) are independent professionals. They are not our employees. We bring you and a consultant together, but we are not a party to the discussion between you and the consultant.",
      "Discuss Daily is not a substitute for professional advice. What a consultant tells you is their own opinion, and you decide whether to act on it. Talking to a consultant does not create a doctor-patient, lawyer-client or similar relationship with us. We do not guarantee any result, outcome, approval, recovery, relief or success from a consultation.",
      "Discuss Daily is not an emergency service. If you or someone else is in danger, or you have a medical or mental health emergency, please call 112 or go to the nearest hospital immediately instead of sending a request through the website.",
    ],
  },
  {
    heading: "Eligibility and minors",
    paragraphs: [
      "A membership must be bought by a person who is 18 years of age or older. A student or other person under 18 may use the Services only with the knowledge, consent and involvement of a parent or legal guardian, who accepts these Terms on the minor's behalf and is responsible for the minor's use of the Services.",
    ],
  },
  {
    heading: "Your account and login",
    bullets: [
      "You register with your name, email address and mobile number, and you log in with a one-time password (OTP) sent to your email address.",
      "You must give accurate and current details, and keep your email account secure. You are responsible for all activity under your account.",
      "Do not share your OTP or your account with anyone. A membership is for one person only.",
      "To protect the Services, we limit how often an OTP can be requested or entered.",
      "We may suspend an account that we reasonably believe is being used in breach of these Terms, for fraud, or in a way that harms other users, consultants or the Services.",
    ],
  },
  {
    heading: "Membership, fees and payments",
    bullets: [
      "The membership fee, what it includes and how long it lasts are shown on the website when you buy. Prices are in Indian Rupees (INR) and may change; a change does not affect a membership you have already paid for.",
      "A membership is valid for one year from the date it is activated. It is not renewed automatically. When it has expired, you can pay again to renew it.",
      "Membership fees are processed securely by our payment partner, Razorpay. We do not see or store your full card, UPI or bank details.",
      "Your membership is activated after the payment is confirmed. If your payment was debited but your membership is not active, contact us with your payment details and we will look into it.",
      "Consultation fees, if a consultant charges any, are separate. They are paid directly to the consultant and not to us. We are not responsible for the amount, the payment or any dispute about a consultant's fee.",
    ],
  },
  {
    heading: "Refunds and cancellation",
    paragraphs: [
      "No refunds: the membership fee is non-refundable. Because membership benefits are made available to you as soon as your payment is confirmed, we do not offer refunds for change of mind, lack of use, a consultant or session not being available at the time you want, or dissatisfaction with a consultation.",
      "Cancellation: a membership is not renewed automatically, so there is nothing to cancel. Stopping use during the membership period does not entitle you to money back for the remaining days.",
      "We will refund a payment only in these cases:",
    ],
    bullets: [
      "Duplicate payment: you were charged more than once for the same membership.",
      "Payment made in error: you were charged an amount different from the price shown, or a payment was taken but we could not activate your membership and cannot fix it.",
      "Where a refund is required by applicable law.",
    ],
    afterBullets: [
      "To ask for a refund in any of these cases, email us with your name, the email address used for the payment, the date and amount, and your Razorpay payment ID. We will review your request and reply within a reasonable time. Approved refunds are made to the original payment method, and the time taken to appear in your account depends on your bank or payment provider.",
    ],
  },
  {
    heading: "Consultation requests",
    bullets: [
      "To ask for a consultation, you choose Personal or Professional, choose the speciality you need, and may describe your problem in up to 2,000 characters. Describing the problem is optional.",
      "Your request is sent to our team. We then contact the consultant and you, and the date and time of the discussion (usually about one hour) is fixed between you and the consultant, depending on your availability and theirs.",
      "We do not promise that a consultant will be available on a particular day, or within a particular time, or at all.",
      "Please share only what is needed. Do not include passwords, bank or card details, or government ID numbers in your request.",
      "You are responsible for what you write in a request. Please see our Privacy Policy for how requests are handled and who sees them.",
    ],
  },
  {
    heading: "Sessions and events",
    paragraphs: [
      "The schedule of One to One Education Consulting and the monthly Question and Answer session may change, for example because of a public holiday, a consultant's availability or technical problems. We will try to tell members in advance. You may not record, copy or share a session, or other members' questions, without our permission.",
    ],
  },
  {
    heading: "Content and intellectual property",
    paragraphs: [
      "All content on the Services, including text, designs, logos (including the Discuss Daily name and logo), images and software, belongs to us or our licensors and is protected by copyright and other laws. We give you a limited, personal, non-exclusive, non-transferable, revocable licence to use the Services for your own use. You may not copy, resell or republish our content without our written permission.",
    ],
  },
  {
    heading: "Acceptable use",
    paragraphs: ["You agree not to:"],
    bullets: [
      "Give false or misleading information, or use someone else's details without their permission.",
      "Be abusive, threatening or disrespectful to our team, consultants or other members.",
      "Use bots, scripts or automated tools, or try to bypass the security, bot-protection, login or payment checks of the Services.",
      "Access or try to access another person's account or data.",
      "Ask a consultant for, or try to get from them, anything that is unlawful.",
      "Use the Services for any unlawful purpose.",
    ],
  },
  {
    heading: "Third-party services",
    paragraphs: [
      "The Services rely on third-party providers such as Razorpay (payments), Cloudflare (security checks), and our hosting, database and email providers. Their own terms and policies apply to your use of those services, and we are not responsible for them.",
    ],
  },
  {
    heading: "Availability",
    paragraphs: [
      "We try to keep the Services available and accurate, but we do not promise that they will be uninterrupted, error-free or free of delays. There may be downtime for maintenance, updates, or reasons beyond our control.",
    ],
  },
  {
    heading: "Disclaimer of warranties",
    paragraphs: [
      "To the fullest extent permitted by law, the Services are provided on an \"as is\" and \"as available\" basis, without warranties of any kind, whether express or implied, including warranties of merchantability, fitness for a particular purpose and non-infringement. We do not warrant the advice, skill, qualifications or conduct of any consultant.",
    ],
  },
  {
    heading: "Limitation of liability",
    paragraphs: [
      "To the fullest extent permitted by law, we will not be liable for any indirect, incidental, special, consequential or punitive loss or damage, or for any loss of data, profits or opportunity, and we will not be liable for any advice, act or omission of a consultant, arising out of or in connection with your use of the Services.",
      "Our total liability to you for any claim relating to the Services will not exceed the membership fee you paid us in the twelve (12) months before the event giving rise to the claim. Nothing in these Terms limits any liability that cannot be limited under applicable law.",
    ],
  },
  {
    heading: "Suspension and termination",
    paragraphs: [
      "You may stop using the Services at any time. We may suspend or end your access, with or without notice, if you breach these Terms or if we are required to do so by law. If we end your access because you breached these Terms, the membership fee is not refunded. Sections that by their nature should continue (including disclaimers, limitation of liability and governing law) will continue to apply.",
    ],
  },
  {
    heading: "Changes to these Terms",
    paragraphs: [
      "We may update these Terms from time to time. When we do, we will change the \"Last updated\" date at the top of this page and, for significant changes, may also notify you on the website or by email. By continuing to use the Services after the changes take effect, you accept the updated Terms.",
    ],
  },
  {
    heading: "Governing law and jurisdiction",
    paragraphs: [
      "These Terms are governed by the laws of India. Subject to applicable law, the courts at Chennai, Tamil Nadu, will have exclusive jurisdiction over any dispute arising out of or relating to these Terms or the Services. We encourage you to contact us first so we can try to resolve any concern informally.",
    ],
  },
  {
    heading: "Grievances and contact",
    paragraphs: [
      "If you have a question, complaint or feedback about these Terms or the Services, please contact us using the details below. We will acknowledge and respond within a reasonable time.",
    ],
  },
];

export default function TermsAndConditionsPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms & Conditions"
      lastUpdated="11 December 2026"
      intro={[
        "Welcome to Discuss Daily. Please read these Terms & Conditions carefully before you register, pay for a membership or send a consultation request. They explain how Discuss Daily works, how payments and refunds work, what you can expect from us and from our consultants, and what we expect from you.",
        "If a student or other minor uses Discuss Daily, we ask that a parent or guardian reads these Terms together with them.",
      ]}
      sections={sections}
    />
  );
}