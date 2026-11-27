# かなシューター / Kana Shooter

3モード各3レベル、全90問の試遊版です。レベルごとに10体を撃破します。

Run `python3 -m http.server 8000` from this directory and open http://localhost:8000.
The HTML also opens directly. Serving over HTTP gives progress a stable browser origin.

- 練習 / Practice slows the descent while an answer is entered. Arcade adds enemy bullets. Both settings start with one active fighter and five reserves. A breach of the defense line destroys the fighter. The remaining fleet continues to the next level; Retry restores it.
- Click/tap a target or use 1–3 or Left/Right. A partial reading is retained per target. Tab selects kana buttons and Enter activates a focused button. Click/tap Fire to submit, or press Space during play. Backspace erases a character. Background motion can be changed in Settings and follows the browser’s reduced-motion preference by default.
- Enemies launch from the mothership. A defeated enemy leaves its slot empty for at least 1.15 seconds before a replacement begins its launch. Hints return the revealed enemy to the queue. Review appears after a level with mistakes or hints.
- The language selector updates the interface during play. English is the default. Vietnamese, Thai, Malay, Indonesian, Spanish, and Japanese are also available.
- In any writing system, switch to Light mode to choose the next character from four options. Katakana uses katakana choices, and Hiragana and Kanji use hiragana choices. Switching keeps the current answer.
- Settings offers three looping tracks: Neon Night (chill), Retro Grid (8-bit), and Battle Rush (fast action). Neon Night is the approved Suno take B, edited for looping. The other tracks and sound effects are synthesized. See [the Suno prompt](SUNO.md) for the Neon Night production brief.
- Progress, best level scores, language, and audio settings are stored locally. No account is required.
- To stop mid-level, choose **Save and exit** during play or while paused. Reopen the same game address in the same browser and choose **Continue saved game**. There is one save slot. Save again whenever you want to stop after resuming.

Curriculum references: [Irodori](https://www.irodori.jpf.go.jp/resources.html) and [Marugoto](https://www.marugoto.jpf.go.jp/e-learning/). The questions use original selections of common words.

The approved release target is 100 levels per mode. This commit covers the playable prototype and initial arcade/audio features.
