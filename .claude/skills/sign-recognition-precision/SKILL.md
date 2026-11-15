---
name: sign-recognition-precision
description: Use whenever changing Libras sign recognition in src/domain/recognition (geometry, hand pose, handshape catalog or thresholds, body regions, movement detection, sign evaluator), the MediaPipe adapters that feed it, or the glossary deck snapshot. Keeps the recognizer strict against false positives while staying fair to children.
---

# Sign recognition precision rules

These rules protect the recognizer against false positives. Read `docs/decisoes/0002-reconhecimento-por-parametros.md` and `docs/decisoes/0005-precisao-do-reconhecimento.md` before changing thresholds.

## Geometry

- Image points arrive with x multiplied by the aspect ratio in `mediapipe-vision.adapter.ts`. Never use raw normalized x and y for distances or angles.
- Handshape reads `worldPoints` (metric, from MediaPipe `worldLandmarks`) when present and falls back to image points. Location and movement use image points.
- Scale distances by the palm size, wrist to middle finger base, never by absolute values.

## Handshape

- Finger bands must keep gaps between extended, curved and closed. A finger between two bands is ambiguous and must not match either.
- Every constrained finger must reach the per-finger minimum score. A single wrong finger fails the handshape.
- The thumb stays tolerant: a wrong thumb lowers the score but does not fail on its own.
- Exception: descriptors marked `exact` (the alphabet letters in `alphabet-handshapes.data.ts`) require their thumb and spread, because letters such as A and S or U and V differ only there. The `tucked` thumb accepts across or touching, since a thumb folded over closed fingers reads as either.
- Spread is measured from the index to the outermost finger the rule does not close (middle 10°, ring 16°, pinky 22°).
- A rule may name a `palm`; a different palm fails the shape. The palm is computed from the image points, not the world points (the world points misread hands pointing down). MediaPipe's handedness label matches the signer's real hand on the unmirrored frames the game sends, so `palmSideSign` is +1 for `Right`. `tests/support/recorded-hands.fixture.ts` holds real landmarks that pin this; never change the palm math without them passing.
- Every letter needs its confusion checked against all others in `tests/domain/alphabet-deck.spec.ts`; a new accepted pair must be fixed or listed in decision 14.

## Time, not frames

- Every hold and duration is measured in milliseconds from frame timestamps, never in frame counts. Results must be the same at 15 and 60 frames per second.
- The handshape must be held for the profile's `handshapeHoldMs` (`recognition-profile.model.ts`: Easy and Normal), with a hold that decays twice as fast as it grows when a frame fails.

## Preparation movement

- Movement and location are measured only from the moment the posture locks (`POSTURE_LOCK_MS`). Raising the hand into position never counts as the sign's movement.

## Two hands

- Derive one-handed, symmetric or asymmetric use from the glossary data (`handUseOf`). Two-handed signs require both hands with their handshapes.

## Location without a face

- Without a detected face, no body region is granted except hands close together.

## Tests

- Domain code is test-first, with synthetic hands from `tests/support/synthetic-hand.fixture.ts`.
- Every accepted sign in `tests/domain/sign-evaluator.service.spec.ts` needs near-miss specs that must be rejected: sloppy half-bent fingers, preparation movement only, a flashing handshape, and one hand for a two-handed sign.
- Synthetic tests do not replace calibration. After changing a threshold, tell the user to re-check it in the Laboratório screen with real signers.

## Documentation

- Record every threshold or rule change as a decision in `docs/decisoes/` and update `docs/limitacoes-conhecidas.md`, both in Brazilian Portuguese.
