import 'dart:convert';
import 'dart:io';
import 'package:flutter/material.dart';
import 'package:path_provider/path_provider.dart';

const _voices = {'narrator': ['Charon'], 'man': ['Orus', 'Iapetus', 'Achird'], 'woman': ['Kore', 'Sulafat', 'Aoede'], 'boy': ['Puck', 'Fenrir'], 'girl': ['Leda', 'Zephyr'], 'oldman': ['Algenib', 'Algieba'], 'oldwoman': ['Gacrux', 'Vindemiatrix']};
const _styles = {'calm': 'calm, natural', 'happy': 'cheerful and warm', 'laugh': 'delighted, laughing while talking', 'talk': 'natural, conversational', 'sad': 'sad, soft and slow', 'worry': 'worried, hesitant', 'shock': 'shocked, sudden, breathless', 'angry': 'angry, loud and sharp', 'smug': 'smug, teasing', 'think': 'thoughtful, slow', 'proud': 'proud, confident', 'whisper': 'whispering'};
const _tags = {'laugh': '<laugh> ', 'sad': '<sigh> ', 'shock': '<gasp> '};

Future<String> _docs() async => (await getApplicationDocumentsDirectory()).path;

Future<String> apiKey() async {
  final f = File('${await _docs()}/gemini_key');
  return await f.exists() ? (await f.readAsString()).trim() : '';
}

Future<void> askKey(BuildContext context) async {
  final input = TextEditingController(text: await apiKey());
  if (!context.mounted) return;
  final value = await showDialog<String>(
      context: context,
      builder: (ctx) => AlertDialog(
            title: const Text('AI Voice (Gemini API key)'),
            content: Column(mainAxisSize: MainAxisSize.min, children: [
              const Text('aistudio.google.com/apikey থেকে key দিন। ফাঁকা রাখলে ফোনের voice চলবে। Key দিলে story-র লেখা Google-এ যাবে।'),
              TextField(controller: input, obscureText: true),
            ]),
            actions: [TextButton(onPressed: () => Navigator.pop(ctx, input.text), child: const Text('Save'))],
          ));
  if (value != null) await File('${await _docs()}/gemini_key').writeAsString(value.trim());
}

Future<void> speak(String key, Map line, String who, int no, File out) async {
  final list = _voices[who] ?? _voices['narrator']!;
  final voice = '${line['voiceName'] ?? list[(no < 0 ? 0 : no) % list.length]}';
  final style = '${line['style'] ?? _styles[line['emotion']] ?? 'engaging storyteller'}';
  var text = '${line['say'] ?? line['text']}'.replaceAll(RegExp(r'[*|]'), '');
  if (!text.contains('<')) text = '${_tags[line['emotion']] ?? ''}$text';
  var hash = 0x811c9dc5;
  for (final b in utf8.encode('$voice/$style/$text')) {
    hash = ((hash ^ b) * 0x01000193) & 0xffffffff;
  }
  final cache = File('${(await Directory('${await _docs()}/tts').create()).path}/$hash.wav');
  if (!await cache.exists()) await cache.writeAsBytes(await _gemini(key, text, style, voice));
  await cache.copy(out.path);
}

Future<List<int>> _gemini(String key, String text, String style, String voice) async {
  for (var attempt = 0;; attempt++) {
    final client = HttpClient();
    try {
      final q = await client.postUrl(Uri.parse('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent'));
      q.headers.set('x-goog-api-key', key);
      q.headers.contentType = ContentType.json;
      q.add(utf8.encode(jsonEncode({
        'contents': [{'role': 'user', 'parts': [{'text': text, 'speech_metadata': {'style': style}}]}],
        'generationConfig': {'responseModalities': ['AUDIO'], 'speechConfig': {'voiceConfig': {'voice': voice}}},
      })));
      final r = await q.close();
      final body = await r.transform(utf8.decoder).join();
      if (r.statusCode == 429 && attempt < 3) {
        await Future.delayed(Duration(seconds: 25 * (attempt + 1)));
        continue;
      }
      if (r.statusCode != 200) throw 'AI voice HTTP ${r.statusCode}: $body';
      return base64Decode(jsonDecode(body)['candidates'][0]['content']['parts'][0]['inlineData']['data']);
    } finally {
      client.close();
    }
  }
}
