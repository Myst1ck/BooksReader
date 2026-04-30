---
name: BooksReader MVP Plan
overview: Build a web-only MVP where users paste text, read it in RSVP at a fixed speed, then answer AI-generated comprehension questions per segment before finishing or retrying.
todos:
  - id: bootstrap-web-app
    content: Initialize Next.js TypeScript app with core page and component structure for input + RSVP flow.
    status: completed
  - id: implement-segmentation
    content: Add segmenting logic and checkpoint lifecycle between RSVP playback and quiz generation.
    status: completed
  - id: integrate-llm-api
    content: Build secured server endpoint for LLM question generation with structured JSON output.
    status: completed
  - id: build-quiz-gating
    content: Implement comprehension quiz UI and progression gating (continue/retry/finish).
    status: completed
  - id: add-session-summary
    content: Create session state model and summary view with basic scoring/results.
    status: completed
  - id: future-proof-interfaces
    content: Define interfaces for text sources, adaptive speed policy, export format, and session persistence.
    status: completed
isProject: false
---

# BooksReader MVP Plan

## Scope and Outcome
Ship a working web app that supports this full loop:
1. User pastes text and sets reading speed (WPM).
2. App displays text in RSVP mode.
3. Text is segmented for comprehension checkpoints.
4. After each segment, AI generates questions based on that segment context.
5. User answers, gets immediate result, and chooses to continue, retry, or finish.

## Suggested Technical Baseline
- Frontend: Next.js + React + TypeScript.
- Backend/API: Next.js Route Handlers.
- LLM integration: provider SDK through a server endpoint (never expose API key in client).
- Storage for MVP: in-memory/session state (prepare interface for DB later).

## Architecture (MVP)
```mermaid
flowchart TD
  userInput[UserInputForm] --> createSession[CreateReadingSession]
  createSession --> segmentService[SegmentService]
  createSession --> rsvpPlayer[RSVPPlayer]
  rsvpPlayer --> checkpoint[SegmentBoundaryReached]
  checkpoint --> questionApi[QuestionGenerationAPI]
  questionApi --> llmProvider[LLMProvider]
  llmProvider --> questionApi
  questionApi --> quizView[QuizView]
  quizView --> answerEval[AnswerEvaluation]
  answerEval --> nextDecision[ContinueOrRetryOrFinish]
  nextDecision -->|continue| rsvpPlayer
  nextDecision -->|retry| rsvpPlayer
  nextDecision -->|finish| sessionEnd[SessionSummary]
```

## Implementation Phases

### Phase 1: Core Reading Flow
- Build `UserInputForm` with text area, speed input (fixed/static for now), and start button.
- Build RSVP renderer that displays one token at a time at interval derived from WPM.
- Add pause/resume and restart controls for usability.

Planned files:
- `[src/app/page.tsx](src/app/page.tsx)`
- `[src/components/UserInputForm.tsx](src/components/UserInputForm.tsx)`
- `[src/components/RSVPPlayer.tsx](src/components/RSVPPlayer.tsx)`
- `[src/lib/rsvp.ts](src/lib/rsvp.ts)`

### Phase 2: Segmentation + Question Loop
- Implement text segmentation (paragraph/sentence chunking with max token target per segment).
- Trigger checkpoint after each segment in RSVP flow.
- Call server endpoint to generate 2-4 comprehension questions for current segment.
- Present quiz UI and gate progression until user submits answers.

Planned files:
- `[src/lib/segmenter.ts](src/lib/segmenter.ts)`
- `[src/app/api/questions/route.ts](src/app/api/questions/route.ts)`
- `[src/lib/llm.ts](src/lib/llm.ts)`
- `[src/components/ComprehensionQuiz.tsx](src/components/ComprehensionQuiz.tsx)`

### Phase 3: Retry/Finish UX + Session Summary
- Add post-quiz decision controls: continue, retry segment, finish session.
- Add summary page/card with segments completed, score, and timestamps.
- Keep all state in a single session object to simplify later persistence.

Planned files:
- `[src/types/session.ts](src/types/session.ts)`
- `[src/components/SessionSummary.tsx](src/components/SessionSummary.tsx)`
- `[src/lib/scoring.ts](src/lib/scoring.ts)`

### Phase 4: Hardening and Quality
- Add prompt-guardrails to keep questions segment-specific and concise.
- Add loading/error states for AI generation failures with retry fallback.
- Add basic tests for segmentation and RSVP timing logic.

Planned files:
- `[src/lib/prompts/questions.ts](src/lib/prompts/questions.ts)`
- `[src/lib/__tests__/segmenter.test.ts](src/lib/__tests__/segmenter.test.ts)`
- `[src/lib/__tests__/rsvp.test.ts](src/lib/__tests__/rsvp.test.ts)`

## AI Integration Notes (Real API)
- Keep provider key in server env only (`.env.local`).
- Send only required segment context and minimal metadata.
- Use structured output schema (JSON) for stable rendering.

## Future-Ready Hooks (for your listed goals)
- **File inputs (PDF/DOCX):** define a `TextSource` interface now so parser modules can plug in later.
- **Adaptive speed:** persist per-segment accuracy and WPM history; add policy function to adjust speed between segments.
- **Download generated questions:** shape quiz data as exportable JSON/CSV from the start.
- **Save text + current position:** introduce repository layer (`SessionStore`) so moving from memory to DB is straightforward.

## Success Criteria for MVP
- User can complete at least one full paste→RSVP→quiz→decision loop without refresh.
- AI questions are generated per segment with no manual intervention.
- Retry path works and replays the selected segment.
- Error handling exists for API timeout/failure and preserves session state.
