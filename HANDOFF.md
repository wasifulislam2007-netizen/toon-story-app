# Toon Story: handoff (v10)
(User: notun AI ke ei zip diye bolo "HANDOFF.md pore baki kaj sesh koro".)

## User and goal
Writes Banglish; reply in Banglish. Android phone only, builds through GitHub Actions. Wants: AI-written story JSON -> 1080x1920 cartoon with accurate lip sync, facial reactions, location sound, SFX, natural emotional voice, many locations (asked: 4-5 angles each, 2-3 frames per angle). App size may exceed 200 MB. Has been frustrated by untested claims: render-test and say what was not tested.

## Map
- lib/main.dart: UI, story load, device TTS, local server (/a/N line audio, /v voiceover, /sfx/name), location demo buttons
- lib/voice.dart: Gemini TTS (gemini-3.8-flash-tts generateContent; style in parts[].speech_metadata; returns WAV), key storage, cache in docs/tts
- lib/sfx.dart: Openverse CC0 search, file import, saved sounds
- assets/engine/story.js: timeline, camera, actors, gestures/poses, lips(), reactions, emotes, playback/record
- assets/engine/scenes.js: backgrounds. audio.js: SFX, music, soundscape(). core/kit.js: character rig
- assets/engine/prompt.md: JSON schema given to Claude
New location = scenes.js + BG (story.js) + LAYERS (audio.js) + places/icons (main.dart) + prompt.md.

## Status
Tested only in headless Chromium with synthetic tones (tools/render_test.py): no JS errors, ambience non-silent and unclipped, frames inspected.
NOT tested: Dart compile (voice.dart, sfx.dart never built), any real Gemini call, Openverse search, real speech lip sync, phone, video export.

## Do next, in order
1. Keep only the newest zip in the repo root, push, read the Actions log, fix Dart errors.
2. On the phone: add key (voice icon, key from aistudio.google.com/apikey), check voices, 429 limits, pricing page, loudness of voice vs ambience vs music, exported video sync.
3. Lip sync: lips() only spreads text phonemes over voiced frames. Get real word timestamps (check current Gemini transcription docs, or run a forced aligner such as Rhubarb) and feed words()/lips() per word. Digits produce no mouth shapes (spell them in text). Vocal tags add sound with no phonemes and cause drift.
4. Rig: 3/4 and side views, sitting, knee bend in walk, eyelid and brow transitions between emotions, head tilt/nod, hand shapes.
5. Art: replace code-drawn shapes with layered SVG/PNG (check each licence; e.g. Kenney, Open Peeps are CC0) with parallax. This is the biggest quality gain.
6. Real angles: author separate compositions per location; today wide/mid/close are zooms of one drawing.
7. Sound: bundle real CC0 recordings per location (override works already: a saved file named amb_<bg>). Duck ambience under speech.
8. Export: replace MediaRecorder with frame-exact WebCodecs + muxer (check WebView support).
9. Voice: preview/pick voice per character in UI, per-line retry, clear cache, try Voice design for fixed Bangla characters; offline neural TTS only if a good Bangla model exists.
10. Release signing keystore (GitHub secrets) so updates install over the old app.

## Small known issues
Emotes use emoji (device font). sfx.dart slug() turns non-Latin names into "_" (collisions). API key is plain text in app storage.

v11: user has no API key (card requested), so device TTS is the main voice. Emotion = Dart moods table (pitch/rate) + ACT table in story.js (gain, treble, tremble, speed contour, pause). Not yet heard on a device; tune by ear.
