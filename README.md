# Toon Story
Build: unzip, open the folder in VS Code, run `BUILD_APK.bat` (Flutter 3.47, internet needed the first time).
Phone: install the Bangla / Hindi / English voice data in Settings > Text-to-speech.

## Story format (give this to Claude when asking for a story)
{"title":"","lang":"bn|hi|en","speed":1.0,"lines":[{"text":"caption and voice, *red* word","say":"optional spoken text","bg":"day|dusk|night|office|classroom","label":"","tag":"","board":"classroom blackboard text",
"cast":[{"who":"man|woman|boy|girl","x":540,"mood":"calm|talk|sad"}],"props":[{"type":"shop|stall|sign|bike|car|cup|phone|bulb|clock|laptop|desk|coin|cash|coins|tick|cross|sparkle|question|alert|pump","x":540,"s":1.3,"label":""}]}]}
More bg: corporate|jhalmuri|fuchka|cha|market|mall|beach|mountain. More who: oldman|oldwoman. Give cast an "id"; line "speaker":id = that voice, lip sync and zoom; "focus":id = zoom only (narrator).
Line "emotion": happy|laugh|sad|worry|shock|angry|smug|think|proud|whisper. Cast "voiceNo" picks another installed phone voice; "look" overrides hair/shirt/glasses.
Canvas is 1080x1920; ground is at y=1270.
