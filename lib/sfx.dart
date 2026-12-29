import 'dart:convert';
import 'dart:io';
import 'package:file_selector/file_selector.dart';
import 'package:flutter/material.dart';
import 'package:path_provider/path_provider.dart';

Future<Directory> sfxDir() async => Directory('${(await getApplicationDocumentsDirectory()).path}/sfx').create(recursive: true);
Future<List<String>> sfxNames() async => [for (final f in (await sfxDir()).listSync()) f.uri.pathSegments.last]..sort();
String slug(String s) {
  final v = s.toLowerCase().replaceAll(RegExp(r'[^a-z0-9]+'), '_');
  return v.length > 24 ? v.substring(0, 24) : v;
}

Future<List<int>> download(String url) async {
  final client = HttpClient()..userAgent = 'ToonStory/9';
  try {
    final res = await (await client.getUrl(Uri.parse(url))).close();
    if (res.statusCode != 200) throw 'HTTP ${res.statusCode}';
    return await res.expand((c) => c).toList();
  } finally {
    client.close();
  }
}

class SfxPage extends StatefulWidget {
  const SfxPage({super.key});
  @override
  State<SfxPage> createState() => _SfxPageState();
}

class _SfxPageState extends State<SfxPage> {
  List results = [];
  List<String> saved = [];
  String msg = 'ইংরেজিতে লিখে খুঁজুন, যেমন: cash register';
  String query = '';

  @override
  void initState() {
    super.initState();
    run(() async {});
  }

  Future<void> run(Future<void> Function() job) async {
    try {
      await job();
    } catch (e) {
      msg = 'হলো না: $e';
    }
    saved = await sfxNames();
    if (mounted) setState(() {});
  }

  Future<void> search() => run(() async {
        final url = Uri.https('api.openverse.org', '/v1/audio/', {'q': query, 'license': 'cc0,pdm', 'page_size': '20'});
        results = jsonDecode(utf8.decode(await download('$url')))['results'];
        msg = '${results.length}টা পাওয়া গেছে';
      });

  Future<void> save(String name, List<int> bytes) async {
    await File('${(await sfxDir()).path}/$name').writeAsBytes(bytes);
    msg = 'save হলো: $name';
  }

  Future<void> importFile() => run(() async {
        final f = await openFile();
        if (f != null) await save(slug(f.name.split('.').first), await f.readAsBytes());
      });

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Sound effects'), actions: [IconButton(onPressed: importFile, icon: const Icon(Icons.upload_file))]),
        body: ListView(padding: const EdgeInsets.all(12), children: [
          TextField(onChanged: (v) => query = v, onSubmitted: (_) => search(), textInputAction: TextInputAction.search, decoration: const InputDecoration(hintText: 'Openverse-এ খুঁজুন')),
          Padding(padding: const EdgeInsets.all(8), child: Text(msg)),
          for (final r in results)
            ListTile(
              title: Text('${r['title']}', maxLines: 1),
              subtitle: Text('${((r['duration'] ?? 0) / 1000).toStringAsFixed(1)}s · ${r['license']}'),
              trailing: const Icon(Icons.download),
              onTap: () => run(() async => save(slug('${r['title']}'), await download(r['url']))),
            ),
          const Divider(),
          for (final n in saved)
            ListTile(
              title: Text(n),
              trailing: IconButton(icon: const Icon(Icons.delete), onPressed: () => run(() async => File('${(await sfxDir()).path}/$n').delete())),
            ),
        ]),
      );
}
