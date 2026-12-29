import 'dart:convert';
import 'dart:io';
import 'package:flutter/material.dart';
import 'sfx.dart';
import 'voice.dart';
import 'package:flutter/services.dart';
import 'package:file_selector/file_selector.dart';
import 'package:flutter_tts/flutter_tts.dart';
import 'package:gal/gal.dart';
import 'package:path_provider/path_provider.dart';
import 'package:webview_flutter/webview_flutter.dart';
import 'package:webview_flutter_android/webview_flutter_android.dart';

const ink = Color(0xFF231A2B), cream = Color(0xFFFFF6E3), gold = Color(0xFFF6C445), red = Color(0xFFE8443A);

const places = {'jhalmuri': 'ঝালমুড়ি', 'fuchka': 'ফুচকা', 'cha': 'চা স্টল', 'market': 'বাজার', 'mall': 'শপিং মল', 'corporate': 'অফিস', 'classroom': 'ক্লাসরুম', 'beach': 'সমুদ্র', 'mountain': 'পাহাড়', 'boss': 'বস কেবিন', 'meeting': 'মিটিং', 'reception': 'রিসেপশন', 'home': 'বাসা', 'hospital': 'হাসপাতাল', 'park': 'পার্ক'};
const icons = [Icons.takeout_dining, Icons.ramen_dining, Icons.local_cafe, Icons.storefront, Icons.local_mall, Icons.business_center, Icons.school, Icons.beach_access, Icons.landscape, Icons.chair, Icons.groups, Icons.desk, Icons.weekend, Icons.local_hospital, Icons.park];

String demo(String bg) {
  final cart = const ['jhalmuri', 'fuchka', 'cha'].contains(bg);
  final cast = [{'id': 'rahim', 'who': 'man', 'x': cart ? 130 : 310}, {'id': 'mina', 'who': 'woman', 'x': cart ? 950 : 770}];
  Map line(String text, [String? who, String? mood]) => {'text': text, 'bg': bg, 'cast': cast, if (who != null) 'speaker': who, if (mood != null) 'emotion': mood};
  return jsonEncode({'title': places[bg], 'lang': 'bn', 'lines': [
    line('আজ রহিম আর মিনা বেড়াতে বের হলো।'),
    line('বাহ, জায়গাটা তো খুব সুন্দর!', 'mina', 'happy'),
    line('চলো, একটু ঘুরে দেখি।', 'rahim'),
    line('ওদিকে দেখো!', 'mina', 'shock'),
    line('সত্যি, দারুণ!', 'rahim', 'happy'),
    line('তারপর দুজন বাড়ির পথ ধরলো।')]});
}

void main() => runApp(MaterialApp(
    debugShowCheckedModeBanner: false,
    theme: ThemeData(colorScheme: ColorScheme.fromSeed(seedColor: gold), scaffoldBackgroundColor: cream),
    home: const Home()));

class Home extends StatefulWidget {
  const Home({super.key});
  @override
  State<Home> createState() => _HomeState();
}

class _HomeState extends State<Home> {
  final web = WebViewController();
  final tts = FlutterTts();
  late final Directory dir;
  String status = 'চালু হচ্ছে…', title = '', lang = '';
  bool ready = false, busy = true, loaded = false;
  double? progress;
  bool voice = false;
  String srt = '';

  Future<void> pickVoice() async {
    if (voice) return setState(() => voice = false);
    final f = await openFile();
    if (f == null) return;
    await File('${dir.path}/voice').writeAsBytes(await f.readAsBytes());
    setState(() { voice = true; loaded = false; status = 'Voice নেওয়া হয়েছে, এবার JSON দিন'; });
  }

  @override
  void initState() {
    super.initState();
    start();
  }

  Future<void> start() async {
    dir = await getTemporaryDirectory();
    final server = await HttpServer.bind(InternetAddress.loopbackIPv11, 0);
    server.listen(serve);
    await web.setJavaScriptMode(JavaScriptMode.unrestricted);
    await web.addJavaScriptChannel('app', onMessageReceived: (m) => onJs(m.message));
    if (web.platform is AndroidWebViewController) {
      await (web.platform as AndroidWebViewController).setMediaPlaybackRequiresUserGesture(false);
    }
    await web.loadRequest(Uri.parse('http://127.0.0.1:${server.port}/index.html'));
  }

  Future<void> serve(HttpRequest r) async {
    try {
      final path = r.uri.path;
      if (path == '/out') {
        final sink = File('${dir.path}/toon.mp4').openWrite();
        await sink.addStream(r);
        await sink.close();
      } else if (path.startsWith('/sfx/')) {
        final f = File('${(await sfxDir()).path}/${slug(r.uri.pathSegments.last)}');
        if (await f.exists()) {
          r.response.add(await f.readAsBytes());
        } else {
          r.response.statusCode = 404;
        }
      } else if (path == '/v') {
        r.response.add(await File('${dir.path}/voice').readAsBytes());
      } else if (path.startsWith('/a/')) {
        r.response.add(await File('${dir.path}/l${int.parse(path.substring(3))}.wav').readAsBytes());
      } else {
        final ext = path.split('.').last;
        r.response.headers.set('content-type',
            {'html': 'text/html; charset=utf-8', 'js': 'text/javascript; charset=utf-8'}[ext] ?? 'application/octet-stream');
        final d = await rootBundle.load('assets/engine$path');
        r.response.add(d.buffer.asUint8List(d.offsetInBytes, d.lengthInBytes));
      }
    } catch (_) {
      r.response.statusCode = 404;
    }
    await r.response.close();
  }

  void set(String s, {bool working = false}) {
    if (mounted) setState(() { status = s; busy = working; if (!working) progress = null; });
  }

  Future<void> onJs(String m) async {
    if (m == 'ready') {
      ready = true;
      set('Story file দিন');
    } else if (m.startsWith('srt:')) {
      srt = m.substring(4);
    } else if (m == 'loaded') {
      loaded = true;
      set('তৈরি। আগে দেখে নিন, তারপর ভিডিও বানান।');
    } else if (m.startsWith('progress:')) {
      setState(() { progress = int.parse(m.substring(9)) / 100; status = 'ভিডিও হচ্ছে, app খোলা রাখুন'; });
    } else if (m == 'done') {
      try {
        await Gal.putVideo('${dir.path}/toon.mp4', album: 'Toon Story');
        set('Gallery-তে save হয়েছে');
      } catch (e) {
        set('Save হয়নি: $e');
      }
    } else {
      set(m);
    }
  }

  Future<void> load(String source) async {
    if (!ready) return;
    loaded = false;
    set('Story পড়া হচ্ছে…', working: true);
    try {
      final story = jsonDecode(source) as Map<String, dynamic>;
      final lines = story['lines'] as List;
      if (lines.isEmpty) throw 'কোনো line নেই';
      lang = story['lang'] ?? 'bn';
      title = story['title'] ?? '';
      final codes = {'bn': ['bn-IN', 'bn-BD'], 'hi': ['hi-IN'], 'en': ['en-IN', 'en-US'], 'hinglish': ['hi-IN']}[lang];
      if (codes == null) throw 'lang হতে হবে bn, hi বা en';
      if (voice) {
        set('Voice মেলানো হচ্ছে…', working: true);
        await web.runJavaScript('OP.load(${jsonEncode(story)},0)');
        return;
      }
      final key = await apiKey();
      if (key.isNotEmpty) {
        final ls = story['lines'] as List;
        final people = <dynamic>[];
        for (var i = 0; i < ls.length; i++) {
          set('AI Voice ${i + 1}/${ls.length}', working: true);
          final line = ls[i] as Map;
          var who = '${line['voice'] ?? 'narrator'}';
          for (final c in (line['cast'] ?? []) as List) {
            if (line['speaker'] != null && c['id'] == line['speaker']) who = '${line['voice'] ?? c['who']}';
          }
          if (line['speaker'] != null && !people.contains(line['speaker'])) people.add(line['speaker']);
          line['who'] = 'narrator';
          line['fx'] = 1;
          line['neural'] = true;
          await speak(key, line, who, people.indexOf(line['speaker']), File('${dir.path}/l$i.wav'));
        }
        await web.runJavaScript('OP.load(${jsonEncode(story)},${ls.length})');
        return;
      }
      String? code;
      for (final c in codes) {
        if (await tts.isLanguageAvailable(c) == true) { code = c; break; }
      }
      if (code == null) throw 'ফোনের Text-to-speech এ এই ভাষার voice নামান';
      await tts.setLanguage(code);
      final rate = ((story['speed'] ?? 1.0) as num) * 0.5;
      await tts.awaitSynthCompletion(true);
      final people = [];
      final installed = ((await tts.getVoices) as List).cast<Map>().where((x) => '${x['locale']}'.startsWith(code!.substring(0, 2)) && '${x['network_required']}' != '1' && !'${x['features']}'.contains('notInstalled')).toList()
        ..sort((a, b) => '${a['name']}'.compareTo('${b['name']}'));
      for (var i = 0; i < lines.length; i++) {
        set('Voice ${i + 1}/${lines.length}', working: true);
        final file = File('${dir.path}/l$i.wav');
        if (await file.exists()) await file.delete();
        final say = (lines[i]['say'] ?? lines[i]['text']).toString().replaceAll(RegExp(r'[*|]'), '');
        // pitch, speed, playback (age colour)
        const voices = {'narrator': [1.0, 1.0, 1.0], 'man': [0.8, 1.0, 0.9], 'woman': [1.15, 1.0, 1.04], 'boy': [1.3, 1.05, 1.18], 'girl': [1.4, 1.05, 1.22], 'oldman': [0.72, 0.85, 0.88], 'oldwoman': [0.95, 0.85, 0.96]};
        const moods = {'angry': [-0.14, 1.22], 'happy': [0.18, 1.1], 'laugh': [0.24, 1.14], 'sad': [-0.18, 0.74], 'worry': [0.1, 1.08], 'shock': [0.3, 1.2], 'think': [-0.05, 0.8], 'proud': [-0.07, 0.9], 'smug': [0.08, 0.86], 'whisper': [-0.04, 0.84]};
        final speaker = lines[i]['speaker'];
        var who = lines[i]['voice'];
        var no = 0;
        for (final c in (lines[i]['cast'] ?? []) as List) {
          if (speaker != null && c['id'] == speaker) {
            who ??= c['who'];
            if (!people.contains(speaker)) people.add(speaker);
            no = c['voiceNo'] ?? people.indexOf(speaker) + 1;
          }
        }
        final v = voices[who] ?? voices['narrator']!;
        final mood = moods[lines[i]['emotion']] ?? [0.0, 1.0];
        if (installed.isNotEmpty) {
          final x = installed[no % installed.length];
          await tts.setVoice({'name': '${x['name']}', 'locale': '${x['locale']}'});
        }
        lines[i]['who'] = who ?? 'narrator';
        lines[i]['fx'] = v[2];
        await tts.setPitch((v[0] + mood[0] + (no % 3 - 1) * 0.05).clamp(0.5, 2.0));
        await tts.setSpeechRate(rate * v[1] * mood[1] / v[2]);
        await tts.synthesizeToFile(say, file.path, true);
        if (!await file.exists()) {
          await tts.setLanguage(code);
          await tts.synthesizeToFile(say, file.path, true);
        }
      }
      set('দৃশ্য সাজানো হচ্ছে…', working: true);
      await web.runJavaScript('OP.load(${jsonEncode(story)},${lines.length})');
    } catch (e) {
      set('Story চালানো গেল না: $e');
    }
  }

  Future<void> pick() async {
    final f = await openFile();
    if (f != null) await load(await f.readAsString());
  }

  Widget button(String label, IconData icon, VoidCallback? tap, {Color color = Colors.white}) => Expanded(
        child: FilledButton.icon(
          onPressed: tap,
          icon: Icon(icon, size: 20),
          label: Text(label),
          style: FilledButton.styleFrom(
              backgroundColor: color,
              foregroundColor: ink,
              minimumSize: const Size.fromHeight(52),
              side: BorderSide(color: tap == null ? Colors.black12 : ink, width: 2),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14))),
        ),
      );

  @override
  Widget build(BuildContext context) {
    final idle = ready && !busy && progress == null;
    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(children: [
            Row(children: [
              Image.asset('assets/logo.png', width: 40, height: 40),
              const SizedBox(width: 10),
              Expanded(child: Text(title.isEmpty ? 'Toon Story v11' : '$title · v11', maxLines: 1, overflow: TextOverflow.ellipsis,
                  style: const TextStyle(fontSize: 24, fontWeight: FontWeight.w900, color: ink))),
              IconButton(icon: const Icon(Icons.record_voice_over), onPressed: idle ? () => askKey(context) : null),
              IconButton(icon: const Icon(Icons.library_music), onPressed: idle ? () => Navigator.push(context, MaterialPageRoute(builder: (_) => const SfxPage())) : null),
              if (loaded) Chip(label: Text({'bn': 'বাংলা', 'hi': 'हिन्दी', 'en': 'English', 'hinglish': 'Hinglish'}[lang]!), backgroundColor: gold),
            ]),
            const SizedBox(height: 12),
            Expanded(
              child: Center(
                child: AspectRatio(
                  aspectRatio: 9 / 16,
                  child: Container(
                    decoration: BoxDecoration(color: ink, border: Border.all(color: ink, width: 3),
                        borderRadius: BorderRadius.circular(18), boxShadow: const [BoxShadow(color: gold, offset: Offset(6, 6))]),
                    clipBehavior: Clip.antiAlias,
                    child: IgnorePointer(child: WebViewWidget(controller: web)),
                  ),
                ),
              ),
            ),
            const SizedBox(height: 10),
            SizedBox(
              height: 72,
              child: ListView.separated(
                scrollDirection: Axis.horizontal,
                itemCount: places.length,
                separatorBuilder: (_, __) => const SizedBox(width: 8),
                itemBuilder: (_, i) => Material(
                  color: idle ? Colors.white : Colors.white54,
                  shape: RoundedRectangleBorder(side: const BorderSide(color: ink, width: 2), borderRadius: BorderRadius.circular(14)),
                  child: InkWell(
                    onTap: idle ? () => load(demo(places.keys.elementAt(i))) : null,
                    child: SizedBox(width: 82, child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
                      Icon(icons[i], color: red), Text(places.values.elementAt(i), style: const TextStyle(fontSize: 12, color: ink))])),
                  ),
                ),
              ),
            ),
            const SizedBox(height: 10),
            if (busy || progress != null) LinearProgressIndicator(value: progress, color: red),
            Padding(padding: const EdgeInsets.symmetric(vertical: 8), child: Text(status, textAlign: TextAlign.center)),
            Row(children: [
              button('File', Icons.folder_open, idle ? pick : null),
              const SizedBox(width: 8),
              button('Paste', Icons.paste, idle ? () async => load((await Clipboard.getData('text/plain'))?.text ?? '') : null),
              const SizedBox(width: 8),
              button('নমুনা', Icons.auto_stories, idle ? () async => load(await rootBundle.loadString('assets/engine/sample.json')) : null),
            ]),
            const SizedBox(height: 8),
            Row(children: [
              button('দেখুন', Icons.play_arrow, idle && loaded ? () => web.runJavaScript('OP.run(false)') : null),
              const SizedBox(width: 8),
              button('ভিডিও বানান', Icons.movie, idle && loaded ? () {
                setState(() => progress = 0);
                web.runJavaScript('OP.run(true)');
              } : null, color: gold),
            ]),
            const SizedBox(height: 8),
            Row(children: [
              button('Prompt', Icons.copy, idle ? () async {
                await Clipboard.setData(ClipboardData(text: '${await rootBundle.loadString('assets/engine/prompt.md')}My saved sfx: ${(await sfxNames()).join(', ')}'));
                set('Prompt copy হয়েছে, Claude-এ paste করুন');
              } : null),
              const SizedBox(width: 8),
              button(voice ? 'Voice ✓' : 'Voice', Icons.mic, idle ? pickVoice : null),
              const SizedBox(width: 8),
              button('SRT', Icons.subtitles, loaded ? () {
                Clipboard.setData(ClipboardData(text: srt));
                set('SRT copy হয়েছে');
              } : null),
            ]),
          ]),
        ),
      ),
    );
  }
}
