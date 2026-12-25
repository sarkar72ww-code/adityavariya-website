import "server-only";
import { cache } from "react";
import { q } from "./db";

type Field = { key: string; label: string; long?: boolean; value: string };
export const GROUPS: { id: string; title: string; path: string; fields: Field[] }[] = [
  { id: "general", title: "Contact details and footer", path: "/contact", fields: [
    { key: "email", label: "Business email (shown publicly once filled in)", value: "" },
    { key: "whatsapp", label: "WhatsApp number with country code (optional, public)", value: "" },
    { key: "hours", label: "Time zone note", value: "Based in India, UTC+5:30 (IST). Consultations are arranged to suit your time zone." },
    { key: "footer", label: "Footer line", value: "Social media growth and digital marketing for clients worldwide." },
  ]},
  { id: "home", title: "Home page", path: "/", fields: [
    { key: "home_title", label: "Main heading", value: "Social media growth, managed by the person you hired." },
    { key: "home_intro", label: "Introduction", long: true, value: "Aditya Variya helps creators and businesses worldwide grow on YouTube, Instagram and Facebook, with a clear plan, direct contact and reports you can check." },
    { key: "home_services", label: "Services heading", value: "What we can work on together" },
    { key: "home_steps", label: "How it works heading", value: "How an engagement runs" },
    { key: "home_steps_body", label: "Steps, one per line as Title: description", long: true, value: "Consultation: Tell us about your accounts, your audience and what you want to change.\nWritten plan: You receive the scope, growth target, fee and service terms before paying anything.\nThe work: Your project begins, and you follow progress in a private client dashboard.\n90-day review: We compare the results with the agreed target. If it was missed, the refund terms apply." },
    { key: "home_promise", label: "Refund heading", value: "A target in writing, and 50% back if we miss it" },
    { key: "home_promise_body", label: "Refund text", long: true, value: "If the agreed growth target is not achieved within 90 days, you are eligible for a 50% refund of the service fee, subject to your agreed service terms. Advertising expenses are excluded, and account recovery has separate terms." },
    { key: "home_founder", label: "Founder heading", value: "You deal directly with the founder" },
    { key: "home_founder_body", label: "Founder text", long: true, value: "Your enquiry, your plan and your reports are all handled personally by Aditya Variya. There is no call centre and no automated reply standing between you and an answer." },
  ]},
  { id: "about", title: "About page", path: "/about", fields: [
    { key: "about_title", label: "Heading", value: "A founder-led agency, open to the world" },
    { key: "about_body", label: "Main text", long: true, value: "Aditya Variya founded this agency to give creators and businesses something simple: one accountable person who understands their channel, agrees a target and reports honestly on the result.\n\nWe work with clients in any country, in English, and arrange consultations around your time zone.\n\n## How we work\n\n- Every project starts with a conversation, not a package.\n- Scope, target and fee are agreed in writing before payment.\n- Reports are written by hand and explain what changed and why.\n- We only publish results we can verify, and we protect client identities.\n\n## What we will not do\n\n- Promise a viral video or a guaranteed account recovery.\n- Sell fake followers, views or engagement.\n- Ask for your social media passwords through this website." },
  ]},
  { id: "pages", title: "Other page introductions", path: "/services", fields: [
    { key: "services_title", label: "Services heading", value: "Services" },
    { key: "services_intro", label: "Services introduction", long: true, value: "Choose one service or combine several. Fees depend on scope and are shared privately after your consultation." },
    { key: "results_title", label: "Results heading", value: "Growth results and portfolio" },
    { key: "results_intro", label: "Results introduction", long: true, value: "Every result here has been checked against platform analytics before publication. Client names are withheld unless they have agreed to be identified." },
    { key: "book_title", label: "Booking heading", value: "Book a consultation" },
    { key: "book_intro", label: "Booking introduction", long: true, value: "Send your preferred time. The founder reads each request and replies personally to confirm. Nothing is charged on this website." },
    { key: "contact_title", label: "Contact heading", value: "Contact us" },
    { key: "contact_intro", label: "Contact introduction", long: true, value: "Ask a question about our services, an existing project or your data. Your message goes straight to the founder." },
  ]},
  { id: "recovery", title: "Account recovery page", path: "/account-recovery", fields: [
    { key: "recovery_title", label: "Heading", value: "Help with a disabled Facebook or Instagram account" },
    { key: "recovery_intro", label: "Introduction", long: true, value: "We help you understand the notice you received and prepare a clear appeal through Meta's official process." },
    { key: "recovery_body", label: "Main text", long: true, value: "## What we help with\n\n- Disabled Facebook and Instagram accounts\n- Suspended accounts\n- Accounts with restricted features\n- Understanding which official appeal route applies to you\n- Writing a clear, truthful appeal\n\n## What to expect\n\nWe review your situation first and tell you whether we think an appeal is worthwhile. You submit the appeal yourself, from your own account or through Meta's official forms.\n\nFees, payment instructions and the refund terms for recovery work are shared privately after consultation and before any payment." },
    { key: "recovery_notice", label: "Important notice", long: true, value: "Recovery is not guaranteed. The final decision belongs to Meta. We are an independent agency and are not affiliated with, endorsed by or acting for Meta, Facebook or Instagram." },
  ]},
  { id: "privacy", title: "Privacy Policy", path: "/privacy", fields: [
    { key: "privacy_date", label: "Last updated", value: "25 December 2026" },
    { key: "privacy_body", label: "Policy text", long: true, value: `This policy explains what information adityavariya.in collects, why, and the choices you have. The website is operated by Aditya Variya.

## Information we collect

- Contact and booking details: your name, email, country, time zone, preferred time, account link and message.
- Client account details: your name, email, company, time zone, project information and reports. Your password is stored only as a secure one-way hash.
- Security information: your IP address is held for up to about a day, or until the next sign-in or form attempt after that, to limit repeated sign-in and form attempts.

We do not collect payment details through this website.

## What you should not send us

Do not send government identity documents, passwords or login codes through this website. If Meta needs identity documents, submit them directly through Meta's official platform.

## How we use your information

- To reply to enquiries and arrange consultations
- To deliver services and share reports with you
- To keep accounts and the website secure
- To meet legal obligations

Depending on where you live, we rely on your request or contract with us, our legitimate interest in running a secure service, your consent, or a legal obligation.

## Cookies

We use one essential cookie to keep you signed in to the client area. We do not use advertising or analytics cookies.

## Sharing and international access

We do not sell your information. It is handled by the founder and by the hosting and email providers needed to run the service. As we serve clients worldwide, it may be processed outside your country.

## How long we keep it

We keep enquiries and project records while they are needed to serve you, resolve disputes or meet legal obligations, and then delete them. Copies may remain in backups for a limited time.

## Your rights

You can ask to see, correct, delete or receive a copy of your information, object to its use, or withdraw consent. Use the contact page to make a request. You may also complain to your local data protection authority.

## Changes

We will post any changes here and update the date above.` },
  ]},
  { id: "terms", title: "Terms and Conditions", path: "/terms", fields: [
    { key: "terms_date", label: "Last updated", value: "25 December 2026" },
    { key: "terms_body", label: "Terms text", long: true, value: `These terms apply to your use of adityavariya.in and to services provided by Aditya Variya. A written service agreement for your project takes priority where it differs.

## Consultations and agreements

A booking request is not a contract. Work begins once the scope, fee, growth target, timeline and refund terms have been agreed in writing.

## Fees and payment

Fees are quoted privately after consultation. There is no payment gateway on this website. Payment details are shared directly with you, and you pay only after agreeing to the service terms. Payments must comply with applicable laws and the payment provider's requirements. Always confirm payment details with the founder before sending money.

## Your responsibilities

- Give accurate information and reply within a reasonable time.
- Own, or have permission to use, the accounts and content involved.
- Follow the law and the rules of each platform.
- Keep your client login private.

## Results

Social platforms change and are outside our control. We do not guarantee specific views, followers, income or algorithm outcomes. If an agreed growth target is missed, the Refund Policy applies.

## Account recovery assistance

We offer guidance on official appeal processes only. Recovery is not guaranteed and final decisions belong to Meta. We are not affiliated with Meta.

## Content and confidentiality

You keep ownership of your content. Work we create for you becomes yours as set out in your service agreement. Each side will keep the other's confidential information private. We will not identify you in our portfolio without permission.

## Ending a project

Either side may end a project as described in the service agreement. Fees for completed work and refunds are handled under that agreement and the Refund Policy.

## Liability

To the extent the law allows, we are not liable for indirect losses or for decisions made by third-party platforms. Nothing here limits rights or liability that cannot legally be limited.

## Governing law

These terms are governed by the laws of India. Mandatory consumer rights in your country of residence are not affected.

## Contact

Questions about these terms can be sent through the contact page.` },
  ]},
  { id: "refund", title: "Refund Policy", path: "/refund-policy", fields: [
    { key: "refund_date", label: "Last updated", value: "25 December 2026" },
    { key: "refund_body", label: "Policy text", long: true, value: `## 90-day growth target

If the growth target agreed in writing is not achieved within 90 days, you are eligible for a refund of 50% of the service fee, subject to your agreed service terms.

The target, how it is measured and the start date are recorded in your service agreement.

## What is not included

- Advertising expenses, including money paid to platforms for ads
- Account recovery services, which have separate terms

## Account recovery services

Refund terms for recovery assistance are explained to you separately, before you make any payment.

## How to request a refund

Send a request through the contact page with your name, project and the email used for your client account. The founder will compare the results with your agreed target and reply personally.

## When refunds are paid

Approved refunds are processed within 7–30 days of approval. Your bank or payment provider may need extra time to credit the money.

## Your legal rights

This policy does not affect any consumer rights that apply in your country.` },
  ]},
];
const defaults: Record<string, string> = Object.fromEntries(GROUPS.flatMap((g) => g.fields.map((f) => [f.key, f.value])));

/** Founder's edits from the database over the built-in defaults. */
export const getContent = cache(async () => {
  const rows = await q("SELECT key, value FROM content");
  return { ...defaults, ...Object.fromEntries(rows.map((r) => [r.key, r.value])) } as Record<string, string>;
});
