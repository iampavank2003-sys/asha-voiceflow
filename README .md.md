# ASHA VoiceFlow

**A voice-first CBAC (Community Based Assessment Checklist) assistant for ASHA health workers in India.**

ASHA workers fill long CBAC screening forms by hand for every adult in their village. With ASHA VoiceFlow the worker simply **speaks** the beneficiary interview. The app fills the CBAC fields, marks anything unclear as **"Needs confirmation"**, calculates the **Part A risk score (out of 11)**, and the worker reviews and confirms before saving. Nothing is guessed: if something was not said clearly, the app asks.

Built for the Scaler × Wispr Flow "Build for Bharat" hackathon. Theme: healthcare access.
Prototype with synthetic data only. Not clinical guidance.

**Language:** this round is **English only** (Chrome or Edge microphone, Indian English accents). **Kannada and Kannada-English (bilingual) voice support is planned for the finale.**

---

## Run it (one command, no keys needed)

```
docker compose up --build
```

Then open **http://localhost:3000** in **Chrome or Edge** and allow the microphone.

No `.env` file and no API keys are needed. Without keys the app runs in local demo mode.

---

## Try it by voice (2 minutes)

1. On the home page, tap the big mic and say **"Hey Mike, start CBAC assessment"** (or press **Start CBAC assessment**).
2. On the CBAC page, press **Tap to speak**. Wait until it says **"Listening… tap to stop"**, then speak slowly, with a short pause between sentences:

   > Lakshmi, 45 years old, female. Phone 9876543210. She has Ayushman Bharat government health insurance. Tobacco sometimes. No daily alcohol. Waist circumference is 86 centimeters. Physical activity is less than 150 minutes per week. Her mother has diabetes. She has had a cough for more than two weeks.

3. Say **"submit"**. The form fills itself.
4. Check the fields. Anything marked **Needs confirmation** (for example "cough, not sure how long") is for the worker to confirm. You can edit any field.
5. Review the summary and **Confirm and save**.

**Expected result for this example:** Part A score **6 / 11**, cough lasting more than 2 weeks = **Yes**.

No microphone? Type or paste the same text in the box and press **Process text**. External dictation tools such as **Wispr Flow** also work in that box.

---

## What the prototype does

- **Voice first:** tap-to-speak mic, "Hey Mike, start CBAC assessment" voice start, and the spoken word **"submit"** fills the form.
- **Beneficiary details:** name (with or without saying "beneficiary"), age, sex, 10-digit phone number (also spoken digit by digit, or as "double nine").
- **Health insurance:** Government scheme, Private scheme, No scheme or Not sure. The scheme name (for example Ayushman Bharat, Star Health, LIC) is filled when it is spoken, is optional, and is never invented.
- **Part A risk factors:** age, tobacco (Never / Past / Sometimes / Daily), daily alcohol, measured waist circumference, physical activity of at least 150 minutes a week (Yes / No), family history of high BP, diabetes or heart disease.
- **Symptoms:** cough for more than two weeks (10 days = No, 3 weeks = Yes, "not sure how long" = Needs confirmation), blood in sputum, weight loss, night sweats, shortness of breath and others. Each symptom is Yes, No, Needs confirmation or Not answered.
- **Built for real speech:** handles transcripts with no punctuation and common mishearings ("waste circumference" = waist, "hard call" = alcohol, "family history snow" = no). A phone number with missing digits is shown for correction, not dropped.
- **Worker stays in control:** required fields must be complete before saving; every value can be edited.

---

## Scope: this prototype and the finale

**Built now:** beneficiary details, health insurance (type and scheme name, e.g. Ayushman Bharat or Star Health; never invented), the CBAC Part A risk score and key symptoms, with review and save. In this prototype the worker speaks the details.

**Planned for the finale:** the full CBAC Part B, Part C and Part D sections, a meeting section, Kannada and Kannada-English (bilingual) voice, and a live interview mode where the worker taps the mic once, talks with the beneficiary, and after "submit" each answer fills its field (unclear answers still go to the worker to confirm).

---

## Environment variables and API keys (all optional)

**No keys are needed to run or judge the app.** `docker compose up` works with no `.env` file. Placeholders are in `.env.example`.

| Variable | Used for | If not set |
|---|---|---|
| `VITE_SUPABASE_URL` | Cloud sign-in and saving (Supabase project URL, browser) | Local demo mode, drafts saved in the browser |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase public (publishable) key, browser | Sign-in shows "key not set" |
| `SUPABASE_URL` | Supabase project URL, server | Cloud features off |
| `SUPABASE_PUBLISHABLE_KEY` | Supabase public key, server | Cloud features off |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase admin key, server only (secret, never commit) | Cloud features off |
| `LOVABLE_API_KEY` | Live AI extraction through the Lovable AI gateway, server only (secret, never commit) | "Live AI is not configured"; the built-in rule-based extraction is used |

Without any keys, everything in the demo works: voice input, field extraction, "Needs confirmation" flags, Part A score, review and save (in the browser).

---

## Develop without Docker

```
bun install
bun run dev
bun run test
```

Built with TanStack Start, React and TypeScript. Voice input uses the browser's speech recognition (Chrome/Edge). 100+ automated tests cover the extraction rules and real voice transcripts.
