import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createAuthRouter } from './server/authEngine.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '10mb' }));

// Mount Individual Credential & Eligibility Auth API
app.use('/api/auth', createAuthRouter());

// Initialize Google GenAI with API key
const apiKey = process.env.GEMINI_API_KEY || '';
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

// Server-side Gemini API route for Admin AI Assistant
app.post('/api/admin-assistant', async (req, res) => {
  try {
    const { prompt, history, context } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const systemInstruction = `You are the Official AI Tournament Director & Rules Arbitrator for the 6th AIAC Asia Pacific Vis Pre-Moot 2027 (in partnership with the Asian International Arbitration Centre, Kuala Lumpur).
Your duties:
1. Advise Organising Committee Directors (Director Example One & Director Example Two) and Session Managers on official competition rules (Rules 1-52), the 2027 Handbook, ICDR International Arbitration Rules, and the CISG (United Nations Convention on Contracts for the International Sale of Goods).
2. Assist in identifying arbitrator conflicts of interest, evaluating recusals under IBA Guidelines on Conflicts of Interest, and suggesting spare arbitrator substitutions.
3. Help review oralist scoresheets, detect score gaps (Rule 38 automated alert for >= 15 pt disparity between tribunal members), and advise on ranking by average score per arbitrator (Rules 38 & 39).
4. Draft formal communications, official notices, bulletins, and document text (invoices, 3-tier receipts, Malaysia visa support letters, certificates).
5. Champion the "Arbitration for ALL" accessibility initiative (braille materials, sign-language interpreters, read-aloud support).

Context data provided:
${JSON.stringify(context || {}, null, 2)}

Provide clear, professional, concise, and legally precise answers. Cite specific Handbook Rules (e.g. Rule 21 invented facts, Rule 28 member freeze, Rule 36 conflicts, Rule 38 scoring, Rule 45 elimination side-swapping, Rule 49-50 confidentiality) whenever applicable.`;

    if (ai) {
      try {
        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('AI response timed out')), 3500)
        );

        const geminiPromise = ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: [
            {
              role: 'user',
              parts: [{ text: `${systemInstruction}\n\nUser Question:\n${prompt}` }]
            }
          ]
        });

        const response: any = await Promise.race([geminiPromise, timeoutPromise]);
        const reply = response.text || 'No response generated from Gemini.';
        return res.json({ reply });
      } catch (genError: any) {
        console.warn('Gemini API call warning or timeout, falling back to rule engine:', genError?.message);
      }
    }

    // High-fidelity fallback knowledge engine if API key is unreachable
    const lower = prompt.toLowerCase();
    let fallbackReply = '';

    if (lower.includes('recus') || lower.includes('conflict') || lower.includes('rule 36') || lower.includes('iba')) {
      fallbackReply = `⚖️ **Arbitrator Conflict & Recusal Advisory (Rule 36 & IBA Guidelines):**\n\n• **Standard:** An arbitrator must disclose any circumstance likely to give rise to justifiable doubts as to impartiality or independence (IBA Guidelines Red/Orange lists).\n• **Alma Mater Conflict:** Arbitrators cannot judge teams representing their university of graduation within the last 5 years.\n• **Coaching / Prior Training:** Any mock session or coaching relationship within the past 12 months constitutes a mandatory recusal.\n• **Action:** In the Master Overrides & Recusals panel on your right rail, click **"Recuse & Substitute"** next to the hearing. The system will automatically seat the designated Spare Arbitrator and log the conflict in the official tournament audit trail.`;
    } else if (lower.includes('score') || lower.includes('15') || lower.includes('disparity') || lower.includes('rule 38')) {
      fallbackReply = `📊 **Scoring & Rule 38 Disparity Alert Protocol:**\n\n• **Rubric (Appendix 1):** 4 criteria (Organisation & Preparation, Knowledge of Facts & Law, Presentation/Persuasion, Handling Questions) evaluated on a 50–100 scale per oralist.\n• **Rule 38 Spread Alert:** When an arbitrator's score differs by $\\ge 15$ points from another tribunal member for the same oralist, a mandatory disparity flag is raised.\n• **Resolution:** The Presiding Chair convenes an immediate 5-minute tribunal caucus to verify whether invented facts occurred (Rule 21 penalty) or factual misinterpretation arose before digital signing.`;
    } else if (lower.includes('visa') || lower.includes('malaysia') || lower.includes('c10')) {
      fallbackReply = `🛂 **Step C10 Malaysia Visa Support Protocol:**\n\n• In-person Elimination Rounds take place at AIAC Bangunan Sulaiman, Kuala Lumpur from 1–5 March 2027.\n• The Visa Support Letter is addressed to the Malaysian Immigration Department / High Commission, enumerating accredited oralists, passports, and coach credentials.\n• You can customize delegate names and passport numbers directly in the Document Suite Configurator rail.`;
    } else if (lower.includes('payment') || lower.includes('tier') || lower.includes('receipt') || lower.includes('shortfall')) {
      fallbackReply = `💳 **Step B3 3-Tier Payment Rules:**\n\n1. **Tier 1 (>= HK$780):** Paid in Full. Instantly unlocks Team Portal, Learning Centre, and hearing rooms.\n2. **Tier 2 (HK$720–779):** Paid with Bank/PayPal Shortfall. Absorbed as transfer cost; team is accredited.\n3. **Tier 3 (< HK$720):** Partial Payment. Balance due recorded; portal remains gated until shortfall is remitted.`;
    } else {
      fallbackReply = `🏛️ **AIAC APAC Vis Pre-Moot 2027 Tournament Desk:**\n\nReceived your inquiry regarding "${prompt.slice(0, 80)}...".\n\n• **Handbook Verification:** The tournament operates under the ICDR International Arbitration Rules & CISG.\n• **Schedule Status:** General Rounds (30–31 Jan & 6–7 Feb 2027 Online) | Elimination Rounds (1–5 Mar 2027 at AIAC Kuala Lumpur).\n• **Access Control:** Student Volunteers have read-only Master Schedule access; Observers remain strictly confidential (Rules 49/50).\n• **Right-Rail Tools:** Use the Document Suite Configurator for letters/invoices and Master Overrides for tribunal recusals.`;
    }

    return res.json({ reply: fallbackReply });
  } catch (error: any) {
    console.error('Admin AI assistant error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

// Mount Vite in development mode
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
