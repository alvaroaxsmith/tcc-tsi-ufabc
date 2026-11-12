# Palm Orientation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let a handshape rule require the direction the palm faces, so alphabet letters that differ only by orientation can be told apart, and tell the player when the palm is wrong.

**Architecture:** `describeHandPose` adds `palm`, classified from the palm normal of the 3D hand points. A handshape descriptor may name a `palm`; when it does, a different palm fails the shape. Feedback gains a `palm` item. No current science handshape uses it, so the science deck behaves exactly as before.

**Tech Stack:** TypeScript, Vitest.

**Spec:** [docs/decisoes/0014-alfabeto-e-orientacao-da-palma.md](../../decisoes/0014-alfabeto-e-orientacao-da-palma.md), section "Orientação da palma". Rules: `.claude/skills/sign-recognition-precision/SKILL.md` (near-miss specs for every accepted case).

## Global Constraints

- `PalmOrientation = 'front' | 'back' | 'side' | 'up' | 'down'`, from the signer's view: `front` faces the camera.
- Normal: `cross(indexBase − wrist, pinkyBase − wrist)` on `worldPoints` when present, else `points`. Image and world axes: x right, y down, z negative toward the camera.
- Chirality: MediaPipe labels hands assuming a mirrored image, and the game sends unmirrored frames, so the label is the opposite of the signer's real hand. For a hand labeled `Left` the palm side is the cross product as is; for `Right` it is negated. This lives in one named function, `palmSideSign(side)`, and must be confirmed on a phone in the Lab.
- Classification by the largest normal component: z < 0 `front`, z > 0 `back`; y < 0 `up`, y > 0 `down`; x `side`.
- A descriptor without `palm` accepts any palm. With `palm`, a different palm makes `handshapeScore` 0.
- pt-BR: front "para a frente", back "para você", side "para o lado", up "para cima", down "para baixo"; feedback "Palma deveria estar {orientação}".

## Review Focus

1. **Science deck unchanged** → every existing evaluator spec still passes; no science descriptor gains `palm`. Checked in Task 1.
2. **Left and right hands** → the same physical orientation classifies the same for both labels. Test in Task 1.
3. **A shape right in every finger but with the wrong palm** → rejected, and feedback names only the palm. Tests in Tasks 1 and 2.
4. **Hands without world points** → classified from image points. Test in Task 1.
5. **Nearly ambiguous normal (45°)** → classification is deterministic (largest component wins). Covered by the rule; no test.

---

### Task 1: Classify the palm and gate handshapes

**Files:** `src/domain/recognition/hand.model.ts` (`PalmOrientation`, `palmSideSign`, `HandPose.palm`), `src/domain/recognition/handshape.model.ts` (`HandshapeDescriptor.palm?`), `tests/support/synthetic-hand.fixture.ts` (`pitchRadians`, `yawRadians` options rotating the hand in 3D around the wrist); specs `tests/domain/hand.model.spec.ts`, `tests/domain/handshape.model.spec.ts`.

- [ ] Specs: `sees the palm facing the camera` (canonical hand labeled `Left`); `sees the same palm for a hand labeled Right when it is mirrored` (the canonical geometry mirrored in x and labeled `Right` → `front`); `sees the back of the hand` (yaw 180°); `sees the palm up` (pitch −90°) and `down` (pitch 90°); `sees the palm sideways` (yaw 90°); `rejects a shape with the wrong palm` (descriptor with `palm: 'front'`, hand with every finger right and yaw 180° → score 0); `ignores the palm when the rule does not name one`.
- [ ] Run → FAIL; implement; `npm test` → PASS (all existing specs included); commit `feat(recognition): classify the palm orientation`.

### Task 2: Palm feedback and copy

**Files:** `src/domain/recognition/sign-feedback.model.ts` (`{ kind: 'palm'; expected; seen }` among the shape items), `pt-br-text.data.ts` (`PALM_ORIENTATIONS`, feedback text), `sign-feedback.view.ts`; spec `tests/domain/sign-feedback.model.spec.ts`. No catalog descriptor names a palm yet, so the spec tests the exported `shapeFeedback(pose, descriptor)` directly with a descriptor built in the spec.

- [ ] Specs: `names the palm when it faces the wrong way`; `says nothing about the palm when the rule does not name one`.
- [ ] Run → FAIL; implement; PASS; commit `feat(feedback): tell when the palm faces the wrong way`.

### Task 3: Docs

- [ ] Decision 14: palm orientation implemented, with the chirality assumption and that it must be confirmed on a phone; limitations: palm classification unverified with real hands. Commit `docs: record palm orientation as implemented`.
