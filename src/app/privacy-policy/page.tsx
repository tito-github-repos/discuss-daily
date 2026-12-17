import type { Metadata } from "next";
import LegalPage, { type LegalSection } from "../../components/legal-page";

export const metadata: Metadata = {
  title: "Privacy Policy | Discuss Daily",
  description:
    "How Discuss Daily collects, uses, shares and protects personal information, including consultation requests.",
};

const COMPANY =
  "TITO Engineering Products & Services (a proprietorship of Kaniselvam Paraman)";

const sections: LegalSection[] = [
  {
    heading: "Who we are",
    paragraphs: [
      `This Privacy Policy explains how ${COMPANY} ("Discuss Daily", "we", "us" or "our"), based at B4, Lumiers Enclave, #5/1092, Giri Nagar Main Road, Ramapuram, Chennai 600089, India, handles personal information when you use the Discuss Daily website (discussdaily.co.in), your membership and our related services (the "Services"). For the purposes of Indian data protection law, we are the data fiduciary for the information described here.`,
    ],
  },
  {
    heading: "Information we collect",
    paragraphs: [
      "We collect only what we need to run the Services. Depending on how you use Discuss Daily, this includes:",
    ],
    bullets: [
      "Registration details: your full name, email address and mobile number, entered on the Register form.",
      "Login details: your email address, and the one-time passwords (OTPs) we send to it, together with how often they are requested or entered, to keep your account secure.",
      "Payment details: the order and payment reference, amount, status, date, the plan bought and the email used for payment. Card, UPI and bank details are entered on Razorpay's secure page and are not stored by us.",
      "Membership details: your start date, expiry date and status.",
      "Consultation requests: whether you chose Personal or Professional, the speciality you chose, the date, the status of the request, and the problem statement you write (optional, up to 2,000 characters).",
      "Messages and emails: anything you share when you email or call us, and records of the emails we send you.",
      "Technical and security information: your IP address, browser and device type, the result of our bot-protection check (Cloudflare Turnstile), and signals such as how long a form took to fill, which we use to keep the Services secure and to prevent spam and abuse.",
    ],
  },
  {
    heading: "Sensitive information in consultation requests",
    paragraphs: [
      "Consultation requests are about personal and professional problems, so what you write may include sensitive information, for example about your health, mental health, money, work, family or legal matters. Writing a problem statement is optional, and you decide how much to tell us.",
      "Please share only what a consultant needs to understand your problem. Do not include passwords, bank or card details, or government ID numbers. We use what you write only to arrange your consultation, as described in this policy.",
    ],
  },
  {
    heading: "How we use your information",
    bullets: [
      "To register you, log you in and manage your membership.",
      "To process your payment and activate or renew your membership.",
      "To handle your consultation request: our team reads it, contacts the consultant, and contacts you to fix a time.",
      "To send you emails about your account, such as registration, login codes (OTP) and payment confirmations, and to tell you about sessions for members, such as the monthly Question and Answer session.",
      "To reply to your questions and feedback.",
      "To protect the Services against fraud, bots and misuse, and to fix errors and improve the Services.",
      "To comply with legal obligations, including tax and accounting records.",
    ],
    afterBullets: [
      "We do not sell your personal information, and we do not show third-party advertising on the Services.",
    ],
  },
  {
    heading: "Who we share information with",
    paragraphs: [
      "We share information only with the people and providers who need it, and only as needed:",
    ],
    bullets: [
      "Our team: staff who manage memberships, payments and consultation requests.",
      "Consultants: when you send a consultation request, we share your name, contact details and the request you made (including your problem statement, if you wrote one) with the consultant who is chosen to speak with you, so that they can contact you and prepare. Consultants are independent professionals and are expected to keep your information confidential and to use it only for your consultation.",
      "Razorpay: payment processing.",
      "Cloudflare: bot protection and security checks on our forms.",
      "Our hosting, database and email providers: running the website, storing records and sending emails.",
    ],
    afterBullets: [
      "We may also disclose information if required by law, court order or a government authority, or to protect the rights, safety and security of our users, the public or the Services. If our business is ever merged or transferred, your information may move to the new owner, who must continue to protect it under this policy.",
      "Your discussion with a consultant takes place between you and the consultant. We do not listen to it, and what you share with the consultant is also covered by that consultant's own professional duties.",
    ],
  },
  {
    heading: "Children and minors",
    paragraphs: [
      "A membership must be bought by an adult (18 years or older). A student or other minor may use the Services only with a parent or guardian's knowledge, consent and involvement. We do not knowingly collect information from a minor without that consent.",
    ],
    bullets: [
      "We do not use the information of minors for tracking, behavioural monitoring or targeted advertising.",
      "A parent or guardian can contact us at any time to see, correct or delete a minor's information, or to withdraw consent.",
      "If you believe a minor has given us information without a parent or guardian's consent, please contact us and we will delete it.",
    ],
  },
  {
    heading: "Where your information is stored",
    paragraphs: [
      "Our service providers may store and process information on servers located outside India. By using the Services, you understand that your information may be transferred to and processed in those locations, and we take reasonable steps to ensure it stays protected.",
    ],
  },
  {
    heading: "Cookies and similar technologies",
    paragraphs: [
      "We use only what is needed for the Services to work and to keep them secure, for example to keep you logged in and to run security checks. The security check on our forms (Cloudflare Turnstile) may use cookies or similar technology to tell humans from bots. We do not use advertising cookies. You can clear or block cookies in your browser settings, but you may then not be able to log in.",
    ],
  },
  {
    heading: "How long we keep information",
    bullets: [
      "Account, membership and consultation request history: for as long as your account exists, so that you can see your history, and for a reasonable period after.",
      "Payment and order records: for as long as needed for accounting, tax and legal requirements.",
      "Login codes (OTPs): only for the short time they are valid, and records of attempts for as long as needed to keep the Services secure.",
    ],
    afterBullets: [
      "When information is no longer needed, we delete it or make it anonymous.",
    ],
  },
  {
    heading: "Your choices and rights",
    paragraphs: ["You (or a parent or guardian, for a minor) may ask us to:"],
    bullets: [
      "Tell you what personal information we hold about you and how it is used.",
      "Correct or update inaccurate or incomplete information.",
      "Delete your personal information, including your consultation requests, subject to information we must keep by law (such as payment records).",
      "Withdraw your consent for any use that relies on consent.",
      "Raise a grievance about how your information is handled.",
    ],
    afterBullets: [
      "To make a request, email us from the address you registered with. We may need to verify your identity first, and we will respond within a reasonable time.",
    ],
  },
  {
    heading: "Security",
    paragraphs: [
      "We use reasonable technical and organisational safeguards to protect personal information, including encrypted connections (HTTPS), login by one-time password, access controls limited to the people who need them, bot protection on forms, and payment handling through a certified payment partner. No system is completely secure, so we cannot guarantee absolute security. Please keep your email account secure and contact us immediately if you suspect unauthorised use of your account.",
    ],
  },
  {
    heading: "Third-party links",
    paragraphs: [
      "The Services may link to other websites. We are not responsible for the privacy practices of those sites, so please read their policies.",
    ],
  },
  {
    heading: "Changes to this Privacy Policy",
    paragraphs: [
      "We may update this Privacy Policy from time to time. We will change the \"Last updated\" date at the top of this page and, for significant changes, may also notify you on the website or by email. By continuing to use the Services after the changes take effect, you accept the updated policy.",
    ],
  },
  {
    heading: "Grievance and contact",
    paragraphs: [
      "If you have any question, request or complaint about this Privacy Policy or about your personal information, please contact us using the details below. We will acknowledge your message and respond within a reasonable time.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy Policy"
      lastUpdated="11 December 2026"
      intro={[
        "Your privacy matters to us, especially because people come to Discuss Daily with personal problems. This policy explains what information we collect, why we collect it, who sees it and what choices you have.",
        "By registering, logging in, paying for a membership or sending a consultation request, you agree to the practices described here.",
      ]}
      sections={sections}
    />
  );
}