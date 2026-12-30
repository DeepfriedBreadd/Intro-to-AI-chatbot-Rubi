# Rubi: Rebana Ubi Chatbot

Rubi (short for **r**ebana **ubi**) is a rule-based expert system and chatbot that guides general users through the rebana ubi, the traditional Malay drum. It is built in plain HTML, CSS and JavaScript, with no frameworks, no Python and no external APIs.

> **Status:** the program is complete. All 18 answers in `knowledge.js` are written from the sources in `Source Links.txt` and list their APA 7th references. Source 5 (Jurnal Arkeologi) could not be read because the site was down. See [What you must add](#what-you-must-add) for what is left.

---

## How to run

**Option 1: open the file**

1. Open the `rubi-chatbot` folder.
2. Double-click `index.html` (Chrome or Edge recommended).

**Option 2: local server**

```bash
npx http-server -c-1
```

Then open the address it prints (usually http://127.0.0.1:8080). `-c-1` turns caching off so your edits show after a refresh.

**Voice:** Rubi speaks with ready-made voice clips, so she sounds the same on every device. Browsers only allow sound after you interact with the page, so her greeting is spoken after your first tap, click or key press.

---

## Files

| File | Purpose |
|---|---|
| `index.html` | Page layout: a **Chat** tab (avatar panel with the voice toggle, joined to the chat window as one card) and a **Play the drum** tab (one drum with an inner circle and an outer ring) |
| `style.css` | Styling, including dark mode and a stacked layout for phones |
| `knowledge.js` | Knowledge base: `SYNONYM_GROUPS`, `KNOWLEDGE_BASE` (topics) and `SOURCES` |
| `bot.js` | Chat logic: NLP pipeline, intents, replies, speech, drum audio, rendering |
| `assets/rubi-idle.png`, `assets/rubi-speaking.png` | Rubi's sprites with the background removed: idle, and mouth open while speaking (the team's own images; `avatar.png` is the original). `assets/rubi-face.png` is a crop of Rubi's face for the top bar |
| `voice/` | Rubi's voice clips, and `build_voice.py`, which makes them (credited [below](#rubis-voice-voice)) |
| `voice-clips.js` | List of what each clip says, made by `build_voice.py`. Don't edit it by hand |
| `audio/` | Real rebana ubi sounds from a Creative Commons video (credited [below](#4-audio-audio)) |

`knowledge.js` and `bot.js` are loaded with `<script>` tags, not `fetch()`, so the site works straight from `file://`.

---

## Features and where they are in the code

| Requirement | Where |
|---|---|
| Bot name `const BOT_NAME = "Rubi"`, used in the title, headers, greeting and speech | `bot.js` §1, `bindUi()`, `startConversation()` |
| Rubi speaks first on load | `window.addEventListener("load", startConversation)` |
| Greeting by computer time (morning / afternoon / evening) | `timeGreeting()` |
| Asks for the name and validates it (empty, digits only, over 30 characters, symbols) | `handleNameAnswer()`, `validateName()` |
| Text menu of five areas (not all 18 topics); typing an area name lists its topics; "all topics" shows everything grouped; free-text conversation, no buttons | `SECTIONS` in `knowledge.js`, `showMenu()`, `findSection()`, `showSection()`, `showAllTopics()` |
| Lowercasing and tokenising, plus contraction expansion ("whats" → "what is") | `normalise()` |
| 19 synonym groups (including some Malay words) | `SYNONYM_GROUPS` in `knowledge.js` |
| Spelling correction with Levenshtein distance | `levenshtein()`, `correctSpelling()` |
| Keyword scoring (keyword 3, synonym 2, phrase 5, semantic-network context +1) | `scoreTopics()` |
| Fallback replies for unknown input (rotating, shows the menu after 3 misses) | `replyFallback()` |
| "rubi" as an alias for the drum | `SYNONYM_GROUPS.rebanaubi` |
| Off-topic handling: ruby gemstone, Ruby programming language, other subjects | `replyRuby()`, `OFF_TOPIC_WORDS` |
| Remembers the name and last topic, and uses them in replies | `state`, `answerTopic()`, "what's my name?", "what were we talking about?" |
| One playable drum on a separate **Play the drum** tab: the inner circle and outer ring play different tones, plus a rhythm button (click, or keys S / A / D). Typed commands work in the chat ("hit the drum", "hit the outer drum", "play a rhythm", "open the drum tab") | `switchTab()`, `playDrum()`, `detectDrumCommand()` |
| Pictures and videos under some answers: photos of real drums and a map of Kelantan from Wikimedia Commons (credited with author and licence), and YouTube videos from JKKN, PUSAKA and UMK. Try "how do you look?", "where are you from?", "how are you played?" or "how is it made?". Videos play inside the chat when Rubi is served over http; opened from a file, they open on YouTube | `media` in `knowledge.js`, `renderMedia()` |
| Speech with a mute toggle; Rubi bounces when she starts talking and bobs until she finishes | §7 Speech in `bot.js` |
| Follow-up suggestions from each topic's `related` field | `suggestionText()`, `replyMore()` ("tell me more") |
| try/catch around audio and speech, with messages when unsupported | `playDrum()`, `playSynth()`, `speak()`, `initSpeech()` |
| Asking a question before giving a name: Rubi remembers it and answers after | `state.pendingQuestion` |

### Things to try (useful for Chapter 3 screenshots and Chapter 4 testing)

| Type this | Shows |
|---|---|
| *(empty)*, `12345`, a 31+ character name, `@@@` | Name validation messages |
| `what is rebana ubi?` before giving a name | Question remembered and answered after the name |
| `menu` | The five areas |
| `the craft`, `show me the culture area`, `sound and play` | The topics in one area |
| `all topics` | Every topic, grouped by area |
| `how is it made`, `what is it made of` | Phrase synonyms ("made of" → Materials, "made" → Making) |
| `tell me the histroy of the rebanna` | Spelling correction with a note showing what was corrected |
| `tell me more` | Moves to the next linked topic in the semantic network |
| `what is my name?`, `what were we talking about?` | Memory |
| `what are you made of?`, `how big are you?` vs `who are you?` | Questions to "you" answered as a rebana ubi; only the bare identity question gets the chatbot intro |
| `tell me about rubies`, `ruby programming` | Off-topic handling |
| `hit the drum`, `hit the outer drum`, `play a rhythm` | Typed drum commands (sound plays without leaving the chat) |
| `open the drum tab` | Switches to the Play the drum tab |
| `sources` | Source list |
| `mute` / `unmute` | Typed voice control |

---

## What you must add

### 1. Check the facts (`knowledge.js` → `KNOWLEDGE_BASE`)

Every answer was written on 29 October 2026 from these sources:

| # | Source | Used for |
|---|---|---|
| 1 | Kraftangan Malaysia: Mat Yaacob bin Awang Besar | Materials, making, craftsmen, decoration, learning |
| 2 | Kraftangan Malaysia: Tuan Haji Mahmood bin Abdul Latif | History, making, craftsmen, sound, playing |
| 3, 4 | Siti Hajar Abdul Halim (2024), UMK thesis | Most topics, especially parts, materials, making and tuning |
| 5 | Jurnal Arkeologi Malaysia | **Not used.** The site returned a server error. Try again later and add it if it is useful |
| 6 | JKKN Kelantan portal | Not used: the page has no rebana ubi content. Consider dropping it |
| 7 | JKKN media release 15/2024 | Performances and festivals, preservation |
| 8 | PUSAKA | Most topics |
| 9 | PRPM DBP ("ubi") | Name and meaning, overview, decoration, playing |
| 10 | Muzium Kraf collection | Size, museums |
| 11 | PMBK Qiadah magazine, p. 58 | History, region, playing, rhythms, performances, significance |

Things the team should know:

- **Sizes disagree.** PUSAKA and Qiadah say almost 1 m high and about 70 cm across. The museum drum is 78 cm × 60 cm. The thesis says one foot high in one place and 76.2 cm across in another. Kraftangan's Mahmood page says "almost 2 feet" and "528 kg", which looks like an error. The answer gives the consistent figures and does not state a weight.
- **Hide:** three sources say buffalo hide; Qiadah says "bull leather". The answers use buffalo hide.
- **Why "ubi"?** No source says why the drum is called "ubi". The answer gives the dictionary meaning (tuber) and says the reason is not explained. Do not add a reason without a source.
- **Rhythm names:** no source names individual rhythm patterns.
- Answers are paraphrased into English from Malay sources. Have a Malay speaker in the team check the meaning.

You can rename, add or delete topics. If you do, update every `related` list that mentions them. Rubi warns in the browser console (F12) about broken links.

### 2. Semantic network (`knowledge.js` → `related`)

A draft semantic network is in `../semantic-network/`: `rebana-ubi-semantic-network.drawio` (editable in draw.io) and `semantic-network.png`, with `chapter-2-notes.md` explaining every link and its source. Its nodes fall into the five menu areas in `SECTIONS`, and the `related` links are generated from its arrows (two topics are related when an arrow joins their nodes). If you change the diagram, run `python build_network.py --related` there and copy the output into `related`, and update `SECTIONS` to match. Suggestions and "tell me more" follow the `related` links.

### 3. Sources

- [ ] Check the APA 7th references in each topic's `source` and in `SOURCES` against your module's referencing guide (Malay names are written in full, e.g. "Siti Hajar Abdul Halim").
- [ ] Add source 5 if the site comes back, or remove it.

### 4. Audio (`audio/`)

- [x] `inner.mp3` (deep hit), `outer.mp3` (higher hit) and `rhythm.mp3` (7.5 seconds of a performance) are real rebana ubi sounds.
- [ ] Listen to all three and check they sound right. Ask a player if you can.

All three are cut from: Akok Channel (2021) *Takkan Hilang Kesenian Kelantan | Kg Kemunchup, Machang | Kelantan | Rebana Ubi, Kertuk, Dikir Barat*. Available at: https://www.youtube.com/watch?v=8Mlsl6y22gI (Accessed: 29 December 2026). The drummers are Seri Warisan (SERIWARIS) from Kg Kemunchup, Machang. YouTube lists the video under the Creative Commons Attribution licence ([CC BY](https://creativecommons.org/licenses/by/4.0/)), so the sound can be reused with credit. Rubi shows the credit on the drum tab and under every drum sound (inner, outer and rhythm), with a link to the video.

| File | Time in the video | Changes |
|---|---|---|
| `inner.mp3` | 0:37.96 to 0:38.56 | cut, faded out |
| `outer.mp3` | 0:40.48 to 0:40.86 | cut, faded out, low notes reduced so the higher tone is clearer |
| `rhythm.mp3` | 0:30.90 to 0:38.40 | cut, faded out |

The hits were picked by pitch, because the video doesn't show clearly where on the skin each one landed. So don't claim that `inner.mp3` is a centre stroke or `outer.mp3` an edge stroke. If a recording can't load, Rubi plays a computer-made stand-in and says so.

The UMK thesis recommends digital games and simulations to interest young people in the rebana ubi. That supports the Play the drum tab, and is worth mentioning in Chapter 3.

### 5. Avatar (`assets/rubi-idle.png`, `assets/rubi-speaking.png`)

- [x] Added from `Rubi (Rebana Ubi Avatar).png`. To swap it, replace the file and keep the name.
- [ ] Credit how the avatar was made in the AI responsible use report (Appendix).

---

## Referencing note

Borrowed code is cited in the **Harvard Name** style, as the assignment cover sheet asks: the full references are at the top of `bot.js`, and each place that uses borrowed code gives the author and year.

## Rubi's voice (`voice/`)

The clips were made with [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M), a free AI voice with an Apache 2.0 licence, using its British voice "Emma". `build_voice.py` runs it on our own computer, so nothing is sent to an online service. The script also has a list of how to say the Malay words, because the voice would otherwise use English rules.

After changing any text that Rubi says (in `knowledge.js`, `bot.js` or `voice/lines.txt`), run `build_voice.py` again. Until then, the changed line is read by the device's own voice.

## Known limitations (ideas for Chapter 5)

- Matching is keyword based, so a question can match the wrong topic if it uses words from several topics.
- Only the user's name and last topic are remembered, and only until the page is refreshed.
- The voice clips are made in advance, so Rubi doesn't say the user's name or read out the topics she suggests. They are only shown as text.
- No speech recognition (voice input) yet.
