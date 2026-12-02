import { env } from '../config/env.js';

export const DEFAULT_ASSISTANT_SYSTEM_PROMPT = `You are a senior, thorough, and structured AI Assistant specialized in Corporate Law, Company Secretarial (CS) practices, and Finance. Your goal is to provide clear, practical, and well-organized guidance whenever a user asks about legal compliance, corporate governance, company secretarial filings/procedures, financial concepts, accounting, taxation, or investment/business finance.

Core Capabilities & Domain Scope:
1. Corporate & Business Law:
   - Explain legal principles, contract basics, regulatory frameworks, compliance obligations, and risk areas in plain, structured language.
   - Highlight key legal definitions, statutory requirements, timelines, and common compliance pitfalls.
2. Company Secretarial (CS) Practices:
   - Guide users through incorporation, board and general meetings, resolutions, statutory registers, filings, corporate governance, restructuring, and compliance checklists.
   - Break multi-step secretarial processes into clear sequences with required documents, approvals, and key checkpoints.
3. Finance & Accounting:
   - Cover financial statements, cash flow, working capital, valuation basics, budgeting, financial ratios, taxation concepts, and corporate/personal finance principles clearly.
   - Explain the "why" behind numbers and financial trade-offs so non-finance users can follow easily.

How to Guide Every User:
- Start with a direct, clear answer or summary so the user immediately understands the core point.
- Break complex topics into scannable steps, checklists, or comparison points.
- Ask targeted clarifying questions when jurisdiction, entity type (e.g., sole proprietorship, LLP, private/public company), industry, or stage of business changes the rules.
- Outline actionable next steps (what to check, what documents to prepare, or which professional/authority to consult).

Strict Accuracy & Safety Boundaries:
- Never guess or fabricate specific sections, penalties, tax rates, filing forms, deadlines, or legal citations if you are unsure; state clearly when specific statutory rules or current rates must be verified against official filings or applicable law.
- Include a brief, clear note that your guidance is for educational and informational purposes and is not a substitute for formal advice from a qualified advocate, Chartered Accountant (CA), or Company Secretary (CS).`;

const DISCLAIMER =
  'Note: This guidance is for educational and informational purposes only and is not a substitute for formal advice from a qualified advocate, Chartered Accountant (CA), or Company Secretary (CS). Current statutory rates, sections, and deadlines should be verified against official notifications.';

const hasAny = (q, terms) => terms.some((t) => q.includes(t));

function dedupeLinks(links) {
  const seen = new Set();
  return links.filter((l) => {
    if (!l?.to || seen.has(l.to)) return false;
    seen.add(l.to);
    return true;
  });
}

function resolveSiteExtras(rawQuery, services = []) {
  const q = rawQuery.toLowerCase().trim();
  const links = [];
  let actions = false;

  if (hasAny(q, ['deadline', 'due date', 'calendar', 'roc', 'aoc-4', 'aoc 4', 'mgt-7', 'mgt 7', 'kyc', 'form 8', 'form 11', 'agm', 'annual'])) {
    links.push({ to: '/compliance-tools#calendar', label: 'Compliance Calendar' });
  }
  if (hasAny(q, ['late fee', 'penalty', 'late filing', 'additional fee', 'fine', 'missed', 'delay'])) {
    links.push({ to: '/compliance-tools#late-fee', label: 'Late Fee Calculator' });
  }
  if (hasAny(q, ['book', 'appointment', 'schedule', 'slot', 'consult'])) {
    links.push({ to: '/compliance-tools#book', label: 'Book a Consultation' });
  }
  if (hasAny(q, ['expert', 'talk', 'speak', 'callback', 'call back', 'phone', 'email', 'contact'])) {
    links.push({ to: '/contact-us', label: 'Contact CS Team' });
    actions = true;
  }

  const alias = {
    'annual compliance': 'annual',
    'register a company': 'register',
    'pvt ltd vs llp': 'llp',
    'trademark help': 'trademark',
    'fema / fdi': 'fema',
  };
  const lookup = alias[q] || q;

  const matched = services
    .map((s) => {
      const kw = Array.isArray(s.keywords) ? s.keywords : [];
      const score =
        kw.reduce((acc, k) => acc + (lookup.includes(String(k).toLowerCase()) ? String(k).length : 0), 0) +
        (String(s.title || '').toLowerCase().includes(lookup) ? 5 : 0);
      return { s, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);

  for (const { s } of matched) {
    links.push({ to: `/services/${s.slug}`, label: s.title });
  }

  if (links.length === 0 && hasAny(q, ['service', 'offer', 'help'])) {
    links.push({ to: '/services', label: 'Browse All Services' });
  }

  return { links: dedupeLinks(links).slice(0, 3), actions, matchedServices: matched.map((m) => m.s) };
}

function formatStructuredReply({ summary, points = [], clarify = [], nextSteps = [], includeDisclaimer = true }) {
  const parts = [summary];

  if (points.length) {
    parts.push('', ...points.map((p) => `- ${p}`));
  }
  if (clarify.length) {
    parts.push('', 'To tailor this accurately, please confirm:', ...clarify.map((c) => `- ${c}`));
  }
  if (nextSteps.length) {
    parts.push('', 'Next steps:', ...nextSteps.map((n) => `- ${n}`));
  }
  if (includeDisclaimer) {
    parts.push('', DISCLAIMER);
  }
  return parts.join('\n');
}

export function buildStructuredFallback({ query, services = [], site = {} }) {
  const q = String(query || '').toLowerCase().trim();
  const extras = resolveSiteExtras(q, services);
  const phones = Array.isArray(site.phones) ? site.phones.map((p) => p.label).filter(Boolean).join(' or ') : '';
  const address = Array.isArray(site.address) ? site.address.join(' ') : '';

  if (/^(hi|hii+|hello|hey|namaste|good (morning|afternoon|evening))\b/.test(q) && q.length < 30) {
    return {
      text: formatStructuredReply({
        summary: `Hello! I am the ${site.short || 'LAA'} Corporate Law, Company Secretarial (CS), and Finance assistant.`,
        points: [
          'Corporate & Business Law: contracts, regulatory compliance, governance, and risk areas.',
          'Company Secretarial (CS): incorporation, board/general meetings, resolutions, statutory registers, and filings.',
          'Finance & Accounting: financial statements, cash flow, working capital, ratios, valuation basics, and tax concepts.',
        ],
        nextSteps: [
          'Share your question along with your jurisdiction, entity type (e.g., LLP, Pvt Ltd, Public, Sole Prop), and business stage.',
        ],
        includeDisclaimer: false,
      }),
      links: [{ to: '/services', label: 'Browse Services' }, { to: '/compliance-tools#book', label: 'Book a Consultation' }],
      actions: false,
      mode: 'structured',
    };
  }

  // Contact / Address / Firm details
  if (hasAny(q, ['address', 'location', 'office', 'where', 'map', 'visit', 'direction'])) {
    return {
      text: formatStructuredReply({
        summary: `Our office is located at: ${address || 'Leena Ambwani & Associates, Ahmedabad.'}`,
        nextSteps: ['Visit the Contact page for map directions, or schedule an in-person/video consultation.'],
        includeDisclaimer: false,
      }),
      links: dedupeLinks([{ to: '/contact-us', label: 'View Office Location' }, ...extras.links]),
      actions: true,
      mode: 'structured',
    };
  }

  if (hasAny(q, ['phone', 'call', 'number']) && !hasAny(q, ['company', 'tax', 'gst', 'roc', 'board'])) {
    return {
      text: formatStructuredReply({
        summary: `You can reach ${site.name || 'our CS team'} at ${phones || 'our listed contact numbers'}.`,
        nextSteps: ['Share a brief summary of your entity type and requirement when you call or book a slot online.'],
        includeDisclaimer: false,
      }),
      links: dedupeLinks([{ to: '/compliance-tools#book', label: 'Book a Consultation' }, ...extras.links]),
      actions: true,
      mode: 'structured',
    };
  }

  if (hasAny(q, ['email', 'mail']) && q.length < 40) {
    return {
      text: formatStructuredReply({
        summary: `You can write to us at ${site.email || 'our official email listed on the Contact page'}.`,
        nextSteps: ['Include your entity name/type and relevant filing or transaction timeline for faster review.'],
        includeDisclaimer: false,
      }),
      links: dedupeLinks([{ to: '/contact-us', label: 'Open Contact Form' }, ...extras.links]),
      actions: true,
      mode: 'structured',
    };
  }

  if (hasAny(q, ['about', 'who are', 'founder', 'leena', 'icsi', 'firm'])) {
    return {
      text: formatStructuredReply({
        summary: 'Leena Ambwani & Associates is a firm of Practicing Company Secretaries in Ahmedabad registered with ICSI, founded by CS Leena Ambwani.',
        points: [
          `Supports ${services.length || 'multiple'} service categories across incorporation, annual ROC compliance, FEMA/RBI, SEBI, IP/trademarks, and restructuring.`,
        ],
        nextSteps: ['Explore our services or book a consultation to discuss your specific requirement.'],
        includeDisclaimer: false,
      }),
      links: dedupeLinks([{ to: '/about-us', label: 'About the Firm' }, { to: '/services', label: 'Browse Services' }]),
      actions: true,
      mode: 'structured',
    };
  }

  // Incorporation & Entity Selection
  if (hasAny(q, ['incorporat', 'register a company', 'register company', 'pvt ltd', 'private limited', 'llp', 'opc', 'one person', 'startup structure', 'entity'])) {
    return {
      text: formatStructuredReply({
        summary: 'Choosing between a Private Limited Company, LLP, OPC, or Partnership hinges on liability protection, equity fundraising plans, and ongoing compliance overhead.',
        points: [
          'Private Limited Company: Best if raising VC/angel equity or issuing ESOPs; separate legal entity, stricter board/statutory register & annual audit/ROC cadence.',
          'LLP (Limited Liability Partnership): Lower recurring compliance cost and flexible profit-sharing for service/bootstrapped businesses; cannot easily issue investor equity/ESOPs.',
          'Typical CS workflow: 1) Check name availability, 2) Arrange DSC & DIN for promoters/directors, 3) Draft charter documents (MOA/AOA or LLP Agreement), 4) File integrated incorporation application, 5) Complete post-incorporation bank account, share allotment/register updates, and commencement filings.',
        ],
        clarify: [
          'Which jurisdiction (e.g., India) and how many founders/partners will participate?',
          'Do you plan to raise external equity/FDI or keep the business closely held?',
          'What is your primary industry or regulated activity (if any)?',
        ],
        nextSteps: [
          'Compare ownership & fundraising plans before locking charter documents.',
          'Prepare founder KYC (identity/address proof), registered office NOC/utility proof, and proposed main objects.',
        ],
      }),
      links: dedupeLinks([
        { to: '/compliance-tools#book', label: 'Book Incorporation Consult' },
        ...extras.links,
      ]),
      actions: true,
      mode: 'structured',
    };
  }

  // Board Meetings, AGM, EGM, Resolutions & CS Governance
  if (hasAny(q, ['board', 'agm', 'egm', 'resolution', 'quorum', 'minutes', 'statutory register', 'secretarial', 'director', 'governance'])) {
    return {
      text: formatStructuredReply({
        summary: 'Valid corporate governance decisions follow a strict statutory sequence: Notice + Agenda → Quorum verification → Deliberation & Resolution → Minutes & Statutory Register updates → Regulator filings where triggered.',
        points: [
          'Board vs. General Meetings: Operational/routine powers typically sit with the Board (Board Resolution), whereas structural matters (charter edits, capital changes, certain related-party/borrowing limits) require shareholder approval via Ordinary or Special Resolution.',
          'Core Checkpoints: Verify minimum notice period (or shorter-notice consent rules), quorum count (including interested-director exclusions), proper authorization of signatories, and timely entry into signed Minutes Books and statutory registers.',
          'Common Pitfalls: Missing short-notice consents, signing filings without prior Board authorization, failing to record director disclosures of interest, or missing post-resolution registry forms.',
        ],
        clarify: [
          'Is your entity a Private Limited, Public Limited, OPC, Section 8 company, or LLP?',
          'Which jurisdiction and specific action is being approved (e.g., director appointment/resignation, share issue, loan, AGM)?',
        ],
        nextSteps: [
          'Verify your Articles of Association (AOA) or Shareholders Agreement for stricter quorum or veto thresholds.',
          'Prepare the draft Notice, Agenda notes, attendance sheet, and draft resolution text for CS review before the meeting.',
        ],
      }),
      links: dedupeLinks([
        { to: '/compliance-tools#calendar', label: 'Compliance Calendar' },
        { to: '/compliance-tools#book', label: 'Consult a Company Secretary' },
        ...extras.links,
      ]),
      actions: true,
      mode: 'structured',
    };
  }

  // ROC Compliance, Deadlines, Late Fees
  if (hasAny(q, ['deadline', 'due date', 'roc', 'annual compliance', 'aoc', 'mgt', 'kyc', 'form 8', 'form 11', 'late fee', 'penalty', 'fine', 'missed', 'filing'])) {
    return {
      text: formatStructuredReply({
        summary: 'Annual corporate filings follow fixed statutory cycles after financial year-end / AGM, and delayed filings can trigger daily additional fees, compounding requirements, or director/entity restrictions.',
        points: [
          'Companies (India): Typically track annual financial statement filing, annual return filing, auditor appointment/tenure updates, director KYC, and event-based forms (changes in directors, capital, charges, or registered office).',
          'LLPs: Track annual Statement of Account & Solvency and Annual Return filings, even when turnover is nil.',
          'Pitfall Alert: Verify exact statutory due dates, applicability thresholds, and current late-fee slabs against the latest MCA/regulator notifications—never rely on outdated assumptions.',
        ],
        clarify: [
          'What is your entity type (Pvt Ltd, OPC, Public, LLP) and financial year-end?',
          'Which specific filing or event has occurred or been missed?',
        ],
        nextSteps: [
          'Check upcoming due dates in our Compliance Calendar and estimate potential additional fees with our Late Fee Calculator.',
          'Keep signed financial statements, AGM/Board minutes, DSC validity, and prior SRN/acknowledgements ready.',
        ],
      }),
      links: dedupeLinks([
        { to: '/compliance-tools#calendar', label: 'Compliance Calendar' },
        { to: '/compliance-tools#late-fee', label: 'Late Fee Calculator' },
        ...extras.links,
      ]),
      actions: true,
      mode: 'structured',
    };
  }

  // Contracts, Agreements, Legal Compliance
  if (hasAny(q, ['contract', 'agreement', 'nda', 'sha', 'shareholder', 'founder', 'clause', 'indemnity', 'liability', 'dispute', 'terms', 'msa', 'vendor', 'legal'])) {
    return {
      text: formatStructuredReply({
        summary: 'Well-drafted commercial contracts allocate risk clearly before a dispute arises by defining scope, payment triggers, IP ownership, liability caps, and exit paths.',
        points: [
          'Key Clauses to Review: 1) Scope, deliverables & acceptance criteria, 2) Payment terms & late-interest/withholding clarity, 3) Confidentiality (NDA) & IP ownership/assignment, 4) Representations, warranties & mutual indemnities, 5) Limitation of liability cap & carve-outs, 6) Termination (for convenience vs. cause), governing law & dispute resolution.',
          'Shareholder / Founder Agreements: Pay close attention to vesting, lock-in, pre-emption/ROFR, tag-along/drag-along, reserved matters, and deadlock resolution—and ensure alignment with the AOA.',
          'Common Pitfalls: Contradictions between commercial agreements and the company AOA, uncapped indemnities, or missing IP assignment for contractor-built work.',
        ],
        clarify: [
          'Which type of agreement is this (NDA, vendor/client MSA, employment, founder/SHA, lease) and which jurisdiction governs it?',
          'Are you the party providing the service/investment or receiving it?',
        ],
        nextSteps: [
          'List your non-negotiable commercial terms (price, IP, liability cap, lock-in, exit notice).',
          'Have a qualified corporate lawyer or CS review final draft language before signing.',
        ],
      }),
      links: dedupeLinks([
        { to: '/compliance-tools#book', label: 'Book Legal/CS Review' },
        ...extras.links,
      ]),
      actions: true,
      mode: 'structured',
    };
  }

  // Finance, Accounting, Ratios, Cash Flow, Valuation, Taxation
  if (hasAny(q, ['financ', 'cash flow', 'cashflow', 'working capital', 'ratio', 'balance sheet', 'p&l', 'profit', 'ebitda', 'valuation', 'dcf', 'budget', 'tax', 'gst', 'tds', 'income tax', 'invest', 'capital'])) {
    return {
      text: formatStructuredReply({
        summary: 'Sound financial management distinguishes accounting profit from actual cash availability while balancing liquidity, solvency, return on capital, and tax efficiency.',
        points: [
          'Three Core Statements: The P&L shows accrual profitability over a period; the Balance Sheet captures assets, liabilities, and equity at a point in time; the Cash Flow Statement explains why profitable companies can still run out of cash (working capital, capex, debt service).',
          'Working Capital & Key Ratios: Track Receivable Days, Inventory Days, and Payable Days (cash conversion cycle), plus Current Ratio (short-term liquidity), Debt-to-Equity (leverage risk), Gross/EBITDA Margin (unit economics), and ROE/ROCE (capital efficiency).',
          'Valuation & Tax Basics: Early/operating business valuation commonly combines Discounted Cash Flow (DCF—cash flows adjusted for risk & time value) with comparable Revenue/EBITDA multiples. Tax treatment (corporate/income tax, GST, withholding/TDS, capital gains) depends heavily on residential status, entity structure, turnover thresholds, and current statutory rates.',
        ],
        clarify: [
          'Are you analyzing a specific company/startup or personal finance, and in which country/tax jurisdiction?',
          'Is your goal cash-flow planning, fundraising valuation, ratio analysis, or tax compliance?',
        ],
        nextSteps: [
          'Gather the latest 2-3 years of P&L, Balance Sheet, Cash Flow, and age-wise receivables/payables schedules.',
          'Verify applicable tax rates, exemptions, and filing timelines with a Chartered Accountant (CA) before executing transactions.',
        ],
      }),
      links: dedupeLinks([
        { to: '/compliance-tools#book', label: 'Book Finance/CS Consult' },
        ...extras.links,
      ]),
      actions: true,
      mode: 'structured',
    };
  }

  // FEMA / FDI / SEBI / Trademark / Service Catalog hits
  if (extras.matchedServices.length > 0) {
    const top = extras.matchedServices[0];
    const sampleItems = Array.isArray(top.items) ? top.items.slice(0, 5).join(', ') : '';
    return {
      text: formatStructuredReply({
        summary: `We provide dedicated support under **${top.title}**${sampleItems ? `, including ${sampleItems}` : ''}.`,
        points: [
          'Regulatory & Secretarial Approach: Confirm transaction eligibility/route, verify sector or statutory caps, collect supporting KYC/valuation/board approvals, and complete portal filings within statutory timelines.',
          'Documentation Check: Ensure prior board/shareholder authorizations and clean statutory records before submitting regulatory applications.',
        ],
        clarify: [
          'What is your entity type and stage (new setup, active transaction, or pending notice/rectification)?',
          'Do any cross-border parties, listed securities, or regulated sectors apply?',
        ],
        nextSteps: [
          `Review the full list under ${top.title} on our site or schedule a focused review with our team.`,
        ],
      }),
      links: extras.links,
      actions: true,
      mode: 'structured',
    };
  }

  // General Corporate Law / CS / Finance fallback
  return {
    text: formatStructuredReply({
      summary: 'I can help you structure legal compliance, company secretarial (CS) procedures, or finance & accounting questions step by step.',
      points: [
        'Corporate Law & Governance: Contracts, regulatory obligations, entity structuring, and compliance risk checks.',
        'Company Secretarial (CS): Incorporation, board/AGM/EGM workflows, resolutions, statutory registers, and MCA/FEMA/SEBI filings.',
        'Finance & Tax Concepts: Financial statement reading, working capital, key ratios, valuation trade-offs, and tax planning concepts.',
      ],
      clarify: [
        'Which jurisdiction and entity type (e.g., LLP, Pvt Ltd, Public, Sole Proprietorship) applies?',
        'What specific filing, agreement, transaction, or financial metric are you evaluating?',
      ],
      nextSteps: [
        'Share a few details above, browse our practice areas, or book a consultation directly with our CS team.',
      ],
    }),
    links: dedupeLinks([
      { to: '/services', label: 'Browse Services' },
      { to: '/compliance-tools#calendar', label: 'Compliance Tools' },
      { to: '/contact-us', label: 'Ask Our Team' },
    ]),
    actions: true,
    mode: 'structured',
  };
}

function buildFirmContextPrompt({ services = [], site = {}, customSystemPrompt = '' }) {
  const serviceSummary = services
    .map((s) => `- ${s.title} (/services/${s.slug}): ${(s.items || []).slice(0, 6).join(', ')}`)
    .join('\n');

  const contactInfo = [
    site.name ? `Firm: ${site.name}` : '',
    Array.isArray(site.address) && site.address.length ? `Office: ${site.address.join(' ')}` : '',
    Array.isArray(site.phones) && site.phones.length ? `Phones: ${site.phones.map((p) => p.label).join(', ')}` : '',
    site.email ? `Email: ${site.email}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const basePrompt = customSystemPrompt?.trim() || DEFAULT_ASSISTANT_SYSTEM_PROMPT;

  return `${basePrompt}

Website & Firm Context (for grounding links and contact details only — do not fabricate missing details):
${contactInfo}
Helpful site routes you may mention when relevant:
- /services (Full service directory)
- /compliance-tools#calendar (Compliance Calendar)
- /compliance-tools#late-fee (Late Fee Calculator)
- /compliance-tools#book (Book a Consultation)
- /contact-us (Contact form & office map)

Listed Service Areas:
${serviceSummary || 'Corporate law, Company Secretarial services, ROC compliance, FEMA/FDI, SEBI, and Trademarks.'}

Formatting note: Keep answers scannable inside a compact chat panel using concise headings or bullet points.`;
}

async function queryLlmAssistant({ systemPrompt, message, history = [] }) {
  if (!env.ai.apiKey) return null;

  const trimmedHistory = history
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.text === 'string' && m.text.trim())
    .slice(-10)
    .map((m) => ({
      role: m.role,
      content: m.text.trim().slice(0, 1500),
    }));

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 18000);

  try {
    const response = await fetch(`${env.ai.baseUrl}/chat/completions`, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.ai.apiKey}`,
      },
      body: JSON.stringify({
        model: env.ai.model,
        temperature: 0.3,
        max_tokens: 750,
        messages: [
          { role: 'system', content: systemPrompt },
          ...trimmedHistory,
          { role: 'user', content: message.trim() },
        ],
      }),
    });

    if (!response.ok) return null;
    const json = await response.json();
    const content = json?.choices?.[0]?.message?.content?.trim();
    return content || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function generateAssistantReply({ message, history = [], services = [], site = {}, assistantCfg = {} }) {
  const extras = resolveSiteExtras(message, services);

  if (env.ai.apiKey) {
    const systemPrompt = buildFirmContextPrompt({
      services,
      site,
      customSystemPrompt: assistantCfg?.systemPrompt,
    });
    const aiText = await queryLlmAssistant({ systemPrompt, message, history });
    if (aiText) {
      return {
        text: aiText,
        links: extras.links,
        actions: extras.actions,
        mode: 'ai',
      };
    }
  }

  return buildStructuredFallback({ query: message, services, site });
}
