# PrivacyShield – AI-Powered Digital Identity & Privacy Protection

A BE CSE academic starter MVP for privacy awareness and user-controlled privacy inventory.
Includes a React dashboard, Express/TypeScript API, optional Gemini assistant, explainable
risk scoring, and synthetic CSV datasets.

## Important scope and safety
- This is an educational prototype, not a production identity-protection or breach-detection service.
- Use synthetic demo data only. Do not enter Aadhaar/PAN numbers, passwords, bank details,
  private keys, medical records, or other sensitive information.
- The assessment score is an educational indicator based on user-entered inventory metadata.
  It is not a validated security score, legal compliance assessment, or breach prediction.
- The optional Gemini assistant is general educational guidance, not legal advice.
- Demo inventory storage is a local JSON file and is not multi-user secure storage.
  Before any real pilot, replace it with authenticated per-user database access, migrations,
  authorization tests, managed encryption keys, retention controls and a security review.

## Tech stack
- Frontend: React + TypeScript + Vite
- Backend: Node.js + Express + TypeScript
- AI assistant: Google Gemini API (server-side only; optional)
- Risk scoring: transparent weighted rules
- Research ML baseline: Python + pandas + scikit-learn
- Dataset: 1,000 synthetic labeled rows plus mock inventory and recommendation examples

## Run locally
Requirements: Node.js 20+ and npm. Python 3.10+ is optional for the ML experiment.

1. Install dependencies:
   `npm install`
2. Copy `.env.example` to `.env`.
3. Optional: add your Gemini key to `.env` as `GEMINI_API_KEY=...`.
   Keep it server-side. Never put it in React code or commit it.
4. Start the app:
   `npm run dev`
5. Open the Vite URL printed in the terminal (normally http://localhost:5173).

The API runs on port 8787. Health check: `http://localhost:8787/api/health`.

## Optional ML experiment
```bash
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r ml/requirements.txt
python ml/train_model.py
```
This trains a baseline model using synthetic labels. Report the limitation clearly.

## Google AI Studio Build mode
Recommended workflow:
1. Create a private GitHub repository and upload/push this project folder.
2. Open Google AI Studio Build mode.
3. Use the `+` menu and choose **Import from GitHub**; select the repository.
4. Ask the Build agent to inspect the project and preserve the existing architecture.
5. If you only want to use this ZIP as reference material, add the included
   `docs/AI_STUDIO_BUILD_PROMPT.md` and `docs/AI_STUDIO_FOLLOWUP_PROMPTS.md` as context
   and ask the agent to recreate the files in its workspace. Direct ZIP import behavior may vary.
6. Add `GEMINI_API_KEY` using the server-side Secrets settings if the assistant is needed.
7. Preview, test, and review all generated changes before deploying.

Google AI Studio Build mode currently documents GitHub import, full-stack web app generation,
server-side secrets and Cloud Run deployment. See:
https://ai.google.dev/gemini-api/docs/aistudio-build-mode

## Project files
- `client/`: React frontend
- `server/`: Express API and explainable scoring
- `data/datasets/`: synthetic CSV datasets
- `ml/`: optional scikit-learn training baseline
- `docs/`: project prompt, follow-up prompts and implementation notes
- `database/schema.sql`: proposed PostgreSQL schema for the next stage

## Suggested next engineering milestones
1. Add proper authentication (managed identity provider or audited auth library).
2. Replace JSON demo store with PostgreSQL and per-user row-level authorization.
3. Add database migrations, consent history and data export/deletion workflows.
4. Add automated unit, integration, accessibility and security tests.
5. Conduct a threat model and independent security review before any real users.
