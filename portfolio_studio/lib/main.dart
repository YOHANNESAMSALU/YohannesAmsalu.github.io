import 'dart:io';

import 'package:file_picker/file_picker.dart';
import 'package:flutter/foundation.dart';
import 'package:material_ui/material_ui.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:uuid/uuid.dart';
import 'package:url_launcher/url_launcher.dart';

import 'api.dart';
import 'studio_theme.dart';

void main() => runApp(const PortfolioStudio());

class PortfolioStudio extends StatefulWidget {
  const PortfolioStudio({super.key});

  @override
  State<PortfolioStudio> createState() => _PortfolioStudioState();
}

class _PortfolioStudioState extends State<PortfolioStudio> {
  bool dark = true;

  @override
  void initState() {
    super.initState();
    SharedPreferences.getInstance().then((prefs) {
      if (mounted) setState(() => dark = prefs.getBool('darkTheme') ?? true);
    });
  }

  void toggleTheme() {
    setState(() => dark = !dark);
    SharedPreferences.getInstance().then((prefs) => prefs.setBool('darkTheme', dark));
  }

  @override
  Widget build(BuildContext context) => MaterialApp(
    title: 'Portfolio Studio',
    debugShowCheckedModeBanner: false,
    theme: studioTheme(dark),
    home: StudioHome(dark: dark, onToggleTheme: toggleTheme),
  );
}

class StudioHome extends StatefulWidget {
  const StudioHome({super.key, required this.dark, required this.onToggleTheme});
  final bool dark;
  final VoidCallback onToggleTheme;
  @override
  State<StudioHome> createState() => _StudioHomeState();
}

class _StudioHomeState extends State<StudioHome> {
  PortfolioApi? api;
  Map<String, dynamic>? content;
  List<Map<String, dynamic>> messages = [];
  final url = TextEditingController(
    text: const String.fromEnvironment('PORTFOLIO_API_URL').isNotEmpty
        ? const String.fromEnvironment('PORTFOLIO_API_URL')
        : (!kIsWeb && Platform.isAndroid
            ? 'http://10.0.2.2:4000'
            : 'http://localhost:4000'),
  );
  final username = TextEditingController();
  final password = TextEditingController();
  int revision = 0, tab = 0;
  String? editing, error, notice;
  String filter = 'active';
  bool busy = false, dirty = false;

  @override
  void initState() {
    super.initState();
    SharedPreferences.getInstance().then((prefs) {
      if (mounted) {
        setState(() => url.text = prefs.getString('backendUrl') ?? url.text);
      }
    });
  }

  @override
  void dispose() {
    url.dispose();
    username.dispose();
    password.dispose();
    super.dispose();
  }

  Future<void> run(Future<void> Function() action) async {
    if (busy) return;
    setState(() {
      busy = true;
      error = null;
      notice = null;
    });
    try {
      await action();
    } on ApiException catch (e) {
      if (mounted) setState(() => error = e.message);
    } catch (_) {
      if (mounted) {
        setState(() => error = 'Something went wrong. Please try again.');
      }
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  Future<void> signIn() => run(() async {
    final address = url.text.trim().replaceAll(RegExp(r'/$'), '');
    final uri = Uri.tryParse(address);
    if (uri == null ||
        !['http', 'https'].contains(uri.scheme) ||
        uri.host.isEmpty) {
      throw ApiException('Enter a complete backend URL.');
    }
    if (username.text.trim().isEmpty || password.text.isEmpty) {
      throw ApiException('Enter your username and password.');
    }
    final client = PortfolioApi(address);
    await client.login(username.text.trim(), password.text);
    final record = await client.content();
    final inbox = await client.messages();
    await (await SharedPreferences.getInstance()).setString(
      'backendUrl',
      address,
    );
    if (!mounted) return;
    password.clear();
    setState(() {
      api = client;
      content = Map<String, dynamic>.from(record['content'] as Map);
      revision = record['revision'] as int;
      messages = inbox;
      tab = 0;
      dirty = false;
    });
  });

  Future<bool> confirm(String message) async =>
      await showDialog<bool>(
        context: context,
        builder: (context) => AlertDialog(
          title: const Text('Confirm'),
          content: Text(message),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context, false),
              child: const Text('Cancel'),
            ),
            FilledButton(
              onPressed: () => Navigator.pop(context, true),
              child: const Text('Continue'),
            ),
          ],
        ),
      ) ??
      false;

  Future<void> refresh() => run(() async {
    if (dirty && !await confirm('Discard unsaved changes and reload?')) return;
    final record = await api!.content();
    final inbox = await api!.messages();
    if (mounted) {
      setState(() {
        content = Map<String, dynamic>.from(record['content'] as Map);
        revision = record['revision'] as int;
        messages = inbox;
        editing = null;
        dirty = false;
        notice = 'Latest content loaded.';
      });
    }
  });
  Future<void> save() => run(() async {
    final nextRevision = await api!.save(content!, revision);
    if (mounted) {
      setState(() {
        revision = nextRevision;
        dirty = false;
        notice = 'Portfolio saved.';
      });
    }
  });
  Future<void> signOut() async {
    if (dirty && !await confirm('Leave without saving changes?')) {
      return;
    }
    await run(() async {
      try {
        await api!.logout();
      } finally {
        if (mounted) {
          setState(() {
            api = null;
            content = null;
            messages = [];
            dirty = false;
          });
        }
      }
    });
  }

  void change(void Function() mutate) => setState(() {
    mutate();
    dirty = true;
    notice = null;
    error = null;
  });
  Map<String, dynamic> get profile =>
      content!['profile'] as Map<String, dynamic>;
  List<dynamic> get projects => content!['projects'] as List;
  List<dynamic> get skills => content!['skills'] as List;
  List<dynamic> get services => content!['services'] as List;
  void projectChange(String id, String key, Object value) => change(() {
    final index = projects.indexWhere((p) => p['id'] == id);
    projects[index] = {...(projects[index] as Map), key: value};
  });

  Future<void> upload(String id) async {
    final result = await FilePicker.platform.pickFiles(
      type: FileType.custom,
      allowedExtensions: ['jpg', 'jpeg', 'png', 'webp', 'gif'],
      withData: true,
    );
    if (result == null) return;
    final file = result.files.single;
    if (file.size > 5 * 1024 * 1024) {
      setState(() => error = 'Choose an image smaller than 5 MB.');
      return;
    }
    final mime = switch (file.extension?.toLowerCase()) {
      'jpg' || 'jpeg' => 'image/jpeg',
      'png' => 'image/png',
      'webp' => 'image/webp',
      'gif' => 'image/gif',
      _ => null,
    };
    if (mime == null) return;
    await run(() async {
      final bytes = file.bytes ??
          (kIsWeb ? throw ApiException('Unable to read the selected image.')
                  : await File(file.path!).readAsBytes());
      final imageUrl = await api!.uploadImage(bytes, mime);
      projectChange(id, 'image', imageUrl);
      if (mounted) {
        setState(() => notice = 'Image uploaded. Save changes to publish it.');
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    if (api == null) return loginView();
    final colors = studioPalette(context);
    final wide = MediaQuery.sizeOf(context).width >= 850;
    final compact = MediaQuery.sizeOf(context).width < 1100;
    const labels = [
      'Overview',
      'Projects',
      'Profile',
      'Toolkit & services',
      'Inbox',
    ];
    const icons = [
      Icons.dashboard_outlined,
      Icons.folder_outlined,
      Icons.person_outline,
      Icons.auto_awesome_outlined,
      Icons.inbox_outlined,
    ];
    final unread = messages.where((m) => m['status'] == 'new').length;
    final nav = Container(
      decoration: BoxDecoration(
        color: colors.paper,
        border: Border(right: BorderSide(color: colors.line)),
      ),
      padding: const EdgeInsets.fromLTRB(20, 30, 20, 24),
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Padding(padding: const EdgeInsets.symmetric(horizontal: 9), child: brand()),
        const SizedBox(height: 48),
        Expanded(child: ListView(children: [
          for (var i = 0; i < labels.length; i++) Padding(
            padding: const EdgeInsets.only(bottom: 6),
            child: Material(
              color: tab == i ? StudioPalette.accent : Colors.transparent,
              borderRadius: BorderRadius.circular(7),
              child: InkWell(
                borderRadius: BorderRadius.circular(7),
                onTap: () {
                  setState(() { tab = i; editing = null; });
                  if (!wide) Navigator.pop(context);
                },
                child: Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
                  child: Row(children: [
                    Icon(icons[i], size: 18,
                      color: tab == i ? Colors.white : colors.muted),
                    const SizedBox(width: 13),
                    Expanded(child: Text(labels[i], style: TextStyle(fontSize: 12,
                      color: tab == i ? Colors.white : colors.muted))),
                    if (i == 4 && unread > 0) Container(
                      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 3),
                      decoration: BoxDecoration(color: colors.accentSoft,
                        borderRadius: BorderRadius.circular(5)),
                      child: Text('$unread', style: TextStyle(fontSize: 10,
                        color: tab == i ? Colors.white : StudioPalette.accent))),
                  ]),
                ),
              ),
            ),
          ),
        ])),
        Divider(color: colors.line),
        const SizedBox(height: 12),
        TextButton.icon(onPressed: signOut, icon: const Icon(Icons.logout, size: 17),
          label: const Text('Sign out'),
          style: TextButton.styleFrom(foregroundColor: colors.ink,
            alignment: Alignment.centerLeft)),
      ]),
    );
    return Scaffold(
      drawer: wide ? null : Drawer(width: 260, child: nav),
      body: Row(
        children: [
          if (wide) SizedBox(width: 240, child: nav),
          Expanded(
            child: Column(children: [
              if (!wide) Builder(builder: (scaffoldContext) => Container(
                height: 64,
                padding: const EdgeInsets.symmetric(horizontal: 12),
                decoration: BoxDecoration(border: Border(bottom: BorderSide(color: colors.line))),
                child: Row(children: [
                  IconButton(tooltip: 'Open menu', icon: const Icon(Icons.menu),
                    onPressed: () => Scaffold.of(scaffoldContext).openDrawer()),
                  const SizedBox(width: 8), Expanded(child: brand(compact: true)),
                  if (dirty) const Icon(Icons.circle, color: StudioPalette.accent, size: 8),
                ]),
              )),
              Expanded(child: SingleChildScrollView(
                padding: EdgeInsets.fromLTRB(compact ? 20 : 45, compact ? 25 : 35,
                  compact ? 20 : 45, 80),
                child: Center(child: ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 1050),
                  child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                    dashboardHeader(labels[tab], compact),
                    if (error != null) banner(error!, true),
                    if (notice != null) banner(notice!, false),
                    switch (tab) {
                      0 => overview(), 1 => projectPage(), 2 => profilePage(),
                      3 => toolkitPage(), _ => inboxPage(),
                    },
                  ]),
                )),
              )),
            ]),
          ),
        ],
      ),
    );
  }

  Widget brand({bool compact = false}) {
    final colors = studioPalette(context);
    return Row(mainAxisSize: MainAxisSize.min, children: [
      Container(width: 42, height: 42,
        decoration: BoxDecoration(color: colors.surface, borderRadius: BorderRadius.circular(12)),
        alignment: Alignment.center,
        child: RichText(text: TextSpan(children: [
          TextSpan(text: 'y', style: TextStyle(color: colors.ink, fontSize: 35,
            fontWeight: FontWeight.w600, height: 1)),
          const TextSpan(text: '.', style: TextStyle(color: StudioPalette.accent,
            fontSize: 35, fontWeight: FontWeight.w600, height: 1)),
        ]))),
      const SizedBox(width: 13),
      Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('Portfolio', style: TextStyle(color: colors.ink, fontSize: 14,
            fontWeight: FontWeight.w600)),
          if (!compact) Text('YOUR CREATIVE STUDIO', style: TextStyle(color: colors.muted,
            fontSize: 7, letterSpacing: 1.1)),
        ]),
    ]);
  }

  Widget eyebrow(String value) => Text(value, style: TextStyle(
    color: studioPalette(context).muted, fontSize: 9,
    fontWeight: FontWeight.w600, letterSpacing: 1.8));

  Widget themeButton() => IconButton.outlined(
    tooltip: widget.dark ? 'Use light theme' : 'Use dark theme',
    onPressed: widget.onToggleTheme,
    icon: Icon(widget.dark ? Icons.light_mode_outlined : Icons.dark_mode_outlined,
      size: 18),
  );

  Widget dashboardHeader(String title, bool compact) {
    final colors = studioPalette(context);
    final heading = Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      eyebrow('MAKE IT YOURS'),
      const SizedBox(height: 9),
      Text(title, style: TextStyle(color: colors.ink, fontSize: compact ? 28 : 32,
        fontWeight: FontWeight.w500, letterSpacing: -1)),
    ]);
    final actions = Row(mainAxisSize: MainAxisSize.min, children: [
      if (!compact) Text(dirty ? 'Unsaved changes' : 'All changes saved',
        style: TextStyle(color: dirty ? StudioPalette.accent : colors.muted,
          fontSize: 10)),
      const SizedBox(width: 12),
      themeButton(),
      IconButton(tooltip: 'Reload from backend', onPressed: busy ? null : refresh,
        icon: const Icon(Icons.refresh, size: 19)),
      const SizedBox(width: 6),
      if (compact)
        IconButton.filled(tooltip: 'Save changes',
          onPressed: dirty && !busy ? save : null,
          icon: const Icon(Icons.save_outlined, size: 18))
      else FilledButton.icon(onPressed: dirty && !busy ? save : null,
        icon: const Icon(Icons.save_outlined, size: 16),
        label: Text(busy ? 'Saving…' : 'Save changes')),
    ]);
    return Padding(padding: const EdgeInsets.only(bottom: 35),
      child: compact ? Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        heading, const SizedBox(height: 16),
        Row(children: [Text(dirty ? 'Unsaved changes' : 'All changes saved',
          style: TextStyle(color: dirty ? StudioPalette.accent : colors.muted,
            fontSize: 10)), const Spacer(), actions]),
      ]) : Row(mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [heading, actions]));
  }

  Widget loginView() {
    final colors = studioPalette(context);
    Widget loginField(String label, TextEditingController controller,
        {bool secret = false, TextInputType? keyboardType}) => Column(
      crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(label, style: TextStyle(color: colors.ink, fontSize: 12,
          fontWeight: FontWeight.w500)),
        const SizedBox(height: 9),
        TextField(controller: controller, obscureText: secret,
          keyboardType: keyboardType,
          onSubmitted: secret ? (_) => signIn() : null,
          decoration: InputDecoration(hintText: label == 'Backend URL'
            ? 'https://your-api.example.com' : null)),
      ]);
    return Scaffold(body: Stack(children: [
      Align(alignment: Alignment.topRight, child: Padding(
        padding: const EdgeInsets.all(24), child: themeButton())),
      Center(child: SingleChildScrollView(padding: const EdgeInsets.all(20),
        child: ConstrainedBox(constraints: const BoxConstraints(maxWidth: 460),
          child: Card(child: Padding(padding: const EdgeInsets.all(42),
            child: Column(mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start, children: [
                const Icon(Icons.lock_outline, color: StudioPalette.accent, size: 28),
                const SizedBox(height: 25),
                eyebrow('YOUR PORTFOLIO STUDIO'),
                const SizedBox(height: 15),
                Text('Welcome back.', style: TextStyle(color: colors.ink,
                  fontSize: 36, letterSpacing: -1.5, fontWeight: FontWeight.w500)),
                const SizedBox(height: 12),
                Text('Good work deserves a good home. Make yourself at home.',
                  style: TextStyle(color: colors.muted, fontSize: 13, height: 1.7)),
                const SizedBox(height: 26),
                loginField('Username', username),
                const SizedBox(height: 20),
                loginField('Password', password, secret: true),
                const SizedBox(height: 20),
                loginField('Backend URL', url, keyboardType: TextInputType.url),
                const SizedBox(height: 8),
                Text('Use the HTTPS address of your deployed API.',
                  style: TextStyle(color: colors.muted, fontSize: 10)),
                if (error != null) Padding(padding: const EdgeInsets.only(top: 20),
                  child: banner(error!, true)),
                const SizedBox(height: 24),
                SizedBox(width: double.infinity, child: FilledButton(
                  onPressed: busy ? null : signIn,
                  child: Row(mainAxisAlignment: MainAxisAlignment.center,
                    children: [Text(busy ? 'Signing in…' : 'Sign in to the studio'),
                      const SizedBox(width: 18), const Icon(Icons.arrow_outward, size: 17)]))),
              ]),
          )))),
      )),
    ]));
  }

  Widget banner(String value, bool isError) {
    final colors = studioPalette(context);
    return Container(margin: const EdgeInsets.only(bottom: 22),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(color: colors.accentSoft,
        border: Border.all(color: isError ? StudioPalette.accent : colors.line),
        borderRadius: BorderRadius.circular(7)),
      child: Text(value, style: TextStyle(color: isError ? colors.error : colors.ink,
        fontSize: 12, height: 1.7)));
  }
  Widget panel(String title, List<Widget> children, {Widget? action}) => Card(
    child: Padding(
      padding: const EdgeInsets.all(28),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  title,
                  style: TextStyle(color: studioPalette(context).ink,
                    fontSize: 24, fontWeight: FontWeight.w500, letterSpacing: -0.7),
                ),
              ),
              ?action,
            ],
          ),
          const SizedBox(height: 22),
          ...children,
        ],
      ),
    ),
  );
  Widget field(
    String label,
    String value,
    ValueChanged<String> update, {
    bool multiline = false,
    String? fieldKey,
  }) => Padding(
    padding: const EdgeInsets.only(bottom: 23),
    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      Text(label, style: TextStyle(color: studioPalette(context).ink,
        fontSize: 12, fontWeight: FontWeight.w500)),
      const SizedBox(height: 9),
      TextFormField(key: ValueKey(fieldKey ?? label), initialValue: value,
        maxLines: multiline ? 4 : 1, onChanged: update),
    ]),
  );
  Widget listField(
    String label,
    List values,
    ValueChanged<List<String>> update, {
    String? fieldKey,
  }) => field(
    label,
    values.join('\n'),
    (value) => update(
      value
          .split('\n')
          .map((v) => v.trim())
          .where((v) => v.isNotEmpty)
          .toList(),
    ),
    multiline: true,
    fieldKey: fieldKey,
  );

  Widget fieldRow(Widget first, Widget second) => LayoutBuilder(
    builder: (context, constraints) => constraints.maxWidth < 620
      ? Column(crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [first, second])
      : Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Expanded(child: first), const SizedBox(width: 18), Expanded(child: second),
        ]),
  );

  Widget profileField(String key, String label, {bool multiline = false}) =>
    field(label, '${profile[key] ?? ''}',
      (value) => change(() => profile[key] = value),
      multiline: multiline, fieldKey: 'profile-$key');

  Widget overview() {
    final colors = studioPalette(context);
    final needsContact = ['telegram', 'whatsapp', 'email']
        .any((key) => '${profile[key] ?? ''}'.isEmpty);
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      Container(padding: const EdgeInsets.all(40),
        decoration: BoxDecoration(color: colors.surface,
          borderRadius: BorderRadius.circular(13)),
        child: Stack(children: [
          Positioned(right: 0, top: -20, child: Text('✳',
            style: TextStyle(color: colors.ink.withValues(alpha: .16),
              fontSize: 150, height: 1))),
          Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            eyebrow('WELCOME TO YOUR CORNER OF THE WEB'),
            const SizedBox(height: 18),
            Text('Keep your story moving.', style: TextStyle(color: colors.ink,
              fontSize: 36, letterSpacing: -1.4, fontWeight: FontWeight.w500)),
            const SizedBox(height: 12),
            Text('Your projects, your voice, your next opportunity.\n'
              'Everything you need to keep your portfolio fresh.',
              style: TextStyle(color: colors.muted, fontSize: 13, height: 1.7)),
            const SizedBox(height: 24),
            FilledButton.icon(onPressed: () => setState(() => tab = 1),
              icon: const Icon(Icons.arrow_outward, size: 17),
              label: const Text('Manage your work')),
          ]),
        ]),
      ),
      const SizedBox(height: 25),
      LayoutBuilder(builder: (context, constraints) {
        final width = constraints.maxWidth < 660
            ? constraints.maxWidth : (constraints.maxWidth - 40) / 3;
        return Wrap(spacing: 20, runSpacing: 20, children: [
          stat('Total projects', projects.length, Icons.folder_outlined, width),
          stat('Published projects',
            projects.where((p) => p['published'] == true).length,
            Icons.arrow_outward, width),
          stat('Unread messages',
            messages.where((m) => m['status'] == 'new').length,
            Icons.inbox_outlined, width),
        ]);
      }),
      const SizedBox(height: 25),
      if (needsContact) Container(
        margin: const EdgeInsets.only(bottom: 22), padding: const EdgeInsets.all(22),
        decoration: BoxDecoration(color: colors.accentSoft,
          border: Border.all(color: colors.line), borderRadius: BorderRadius.circular(10)),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text('Complete your contact details', style: TextStyle(color: colors.ink,
            fontSize: 20)),
          const SizedBox(height: 10),
          Text('Add your Telegram username, WhatsApp number, and public email '
            'in Profile to enable your direct contact links.',
            style: TextStyle(color: colors.muted, fontSize: 13)),
          TextButton.icon(onPressed: () => setState(() => tab = 2),
            icon: const Icon(Icons.arrow_outward, size: 16),
            label: const Text('Edit profile')),
        ]),
      ),
      panel('Ready for your next project', [
        Text('Create a project as a draft, add its story and technologies, '
          'then turn on Published and save. Feature it to show it on the home page.',
          style: TextStyle(color: colors.muted, fontSize: 13, height: 1.7)),
      ]),
    ]);
  }

  Widget stat(String label, int count, IconData icon, double width) {
    final colors = studioPalette(context);
    return SizedBox(width: width, child: Card(child: Padding(
      padding: const EdgeInsets.all(25),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Align(alignment: Alignment.topRight,
          child: Icon(icon, size: 20, color: StudioPalette.accent)),
        Text('$count', style: TextStyle(color: colors.ink, fontSize: 36,
          fontWeight: FontWeight.w400)),
        const SizedBox(height: 9),
        Text(label, style: TextStyle(color: colors.muted, fontSize: 11)),
      ]))));
  }

  Widget profilePage() {
    final colors = studioPalette(context);
    return panel('Your story & contact details', [
      Text('This content appears across your portfolio. Leave optional '
        'contact fields empty to hide them.',
        style: TextStyle(color: colors.muted, fontSize: 13, height: 1.7)),
      const SizedBox(height: 30),
      fieldRow(profileField('name', 'Full name'), profileField('role', 'Role')),
      fieldRow(profileField('location', 'Location'),
        profileField('availability', 'Availability')),
      profileField('headline', 'Hero headline'),
      profileField('intro', 'Introduction', multiline: true),
      profileField('about', 'About me', multiline: true),
      profileField('portrait', 'Portrait image URL'),
      fieldRow(profileField('email', 'Public email'),
        profileField('github', 'GitHub URL')),
      fieldRow(profileField('telegram', 'Telegram username'),
        profileField('whatsapp', 'WhatsApp number')),
    ]);
  }

  Widget projectPage() {
    final active = editing == null
        ? null
        : projects.where((p) => p['id'] == editing).firstOrNull;
    if (active != null) return projectEditor(active as Map);
    final colors = studioPalette(context);
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Row(children: [
          Expanded(child: Text('Add projects, choose featured work, and arrange your portfolio.',
            style: TextStyle(color: colors.muted, fontSize: 12))),
          const SizedBox(width: 12),
          OutlinedButton.icon(onPressed: addProject, icon: const Icon(Icons.add, size: 16),
            label: const Text('Add project')),
        ]),
        const SizedBox(height: 22),
        if (projects.isEmpty)
          const Text('No projects yet. Add your first one.'),
        for (var i = 0; i < projects.length; i++)
          Padding(padding: const EdgeInsets.only(bottom: 12), child: projectRow(i)),
      ]);
  }

  Widget projectRow(int index) {
    final colors = studioPalette(context);
    final project = projects[index] as Map;
    final small = MediaQuery.sizeOf(context).width < 700;
    final swatchColor = switch (project['accent']) {
      'sand' => colors.raised,
      'blue' => colors.surface,
      _ => colors.surface,
    };
    final actions = Wrap(spacing: 5, crossAxisAlignment: WrapCrossAlignment.center,
      children: [
        IconButton.outlined(tooltip: 'Move up',
          onPressed: index == 0 ? null : () => change(() {
            final item = projects.removeAt(index); projects.insert(index - 1, item);
          }), icon: const Icon(Icons.arrow_upward, size: 16)),
        IconButton.outlined(tooltip: 'Move down',
          onPressed: index == projects.length - 1 ? null : () => change(() {
            final item = projects.removeAt(index); projects.insert(index + 1, item);
          }), icon: const Icon(Icons.arrow_downward, size: 16)),
        OutlinedButton(onPressed: () => setState(() => editing = project['id'] as String),
          child: const Text('Edit')),
        IconButton.outlined(tooltip: 'Delete',
          onPressed: () async {
            if (await confirm('Remove ${project['title']}? Save to apply this change.')) {
              change(() => projects.removeAt(index));
            }
          }, icon: Icon(Icons.delete_outline, size: 17, color: colors.error)),
      ]);
    return Card(child: Padding(padding: const EdgeInsets.all(20),
      child: small ? Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [projectSwatch(index, swatchColor), const SizedBox(width: 20),
          Expanded(child: projectSummary(project))]),
        const SizedBox(height: 14), Align(alignment: Alignment.centerRight, child: actions),
      ]) : Row(children: [projectSwatch(index, swatchColor),
        const SizedBox(width: 20), Expanded(child: projectSummary(project)), actions])));
  }

  Widget projectSwatch(int index, Color color) => Container(
    width: 60, height: 60, alignment: Alignment.center,
    decoration: BoxDecoration(color: color, borderRadius: BorderRadius.circular(7),
      border: Border.all(color: studioPalette(context).line)),
    child: Text('${index + 1}'.padLeft(2, '0'), style: TextStyle(
      color: studioPalette(context).ink, fontFamily: 'Georgia', fontSize: 24)));

  Widget projectSummary(Map project) {
    final colors = studioPalette(context);
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      Text('${project['title']}', maxLines: 1, overflow: TextOverflow.ellipsis,
        style: TextStyle(color: colors.ink, fontSize: 17, fontWeight: FontWeight.w500)),
      const SizedBox(height: 7),
      Wrap(spacing: 6, runSpacing: 6, children: [
        Text('${project['category']}', style: TextStyle(color: colors.muted, fontSize: 10)),
        statusPill(project['published'] == true ? 'Published' : 'Draft',
          active: project['published'] == true),
        if (project['featured'] == true) statusPill('Featured'),
      ]),
    ]);
  }

  Widget statusPill(String label, {bool active = false}) {
    final colors = studioPalette(context);
    return Container(padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 4),
      decoration: BoxDecoration(color: active ? colors.accentSoft : colors.raised,
        borderRadius: BorderRadius.circular(4)),
      child: Text(label, style: TextStyle(color: active ? colors.ink : colors.muted,
        fontSize: 8)));
  }

  Widget editableGroup(List<Widget> children) => Container(
    padding: const EdgeInsets.symmetric(vertical: 24),
    decoration: BoxDecoration(border: Border(top: BorderSide(
      color: studioPalette(context).line))),
    child: Column(crossAxisAlignment: CrossAxisAlignment.stretch,
      children: children),
  );

  void addProject() {
    final id = const Uuid().v4();
    change(() => projects.add({
      'id': id, 'slug': 'new-project-${id.substring(0, 8)}',
      'title': 'Untitled project', 'category': 'Web application',
      'summary': '', 'description': '', 'challenge': '', 'solution': '',
      'technologies': ['Flutter'], 'features': <String>[], 'image': '',
      'liveUrl': '', 'githubUrl': '', 'accent': 'green',
      'featured': false, 'published': false,
    }));
    setState(() => editing = id);
  }

  Widget projectField(Map project, String key, String label,
      {bool multiline = false}) => field(label, '${project[key] ?? ''}',
        (value) => projectChange(project['id'] as String, key, value),
        multiline: multiline, fieldKey: '${project['id']}-$key');

  Widget projectEditor(Map project) {
    final id = project['id'] as String;
    return panel(
      '${project['title']}',
      [
        fieldRow(projectField(project, 'title', 'Project title'),
          projectField(project, 'slug', 'URL slug')),
        fieldRow(projectField(project, 'category', 'Category'),
          Padding(padding: const EdgeInsets.only(bottom: 23),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text('Card color', style: TextStyle(color: studioPalette(context).ink,
                fontSize: 12, fontWeight: FontWeight.w500)),
              const SizedBox(height: 9),
              DropdownButtonFormField<String>(
                initialValue: project['accent'] as String,
                items: const ['green', 'sand', 'blue'].map((value) =>
                  DropdownMenuItem(value: value, child: Text(value))).toList(),
                onChanged: (value) {
                  if (value != null) projectChange(id, 'accent', value);
                },
              ),
            ]))),
        projectField(project, 'summary', 'Short summary', multiline: true),
        projectField(project, 'description', 'Project overview', multiline: true),
        fieldRow(projectField(project, 'challenge', 'The challenge', multiline: true),
          projectField(project, 'solution', 'The approach', multiline: true)),
        fieldRow(listField('Technologies', project['technologies'] as List,
            (value) => projectChange(id, 'technologies', value),
            fieldKey: '$id-technologies'),
          listField('Features', project['features'] as List,
            (value) => projectChange(id, 'features', value),
            fieldKey: '$id-features')),
        projectField(project, 'image', 'Image URL or public path'),
        OutlinedButton.icon(
          onPressed: busy ? null : () => upload(id),
          icon: const Icon(Icons.image_outlined),
          label: const Text('Upload image (max 5 MB)'),
        ),
        const SizedBox(height: 23),
        fieldRow(projectField(project, 'liveUrl', 'Live website URL'),
          projectField(project, 'githubUrl', 'GitHub repository URL')),
        CheckboxListTile(
          title: const Text('Published'),
          value: project['published'] as bool,
          onChanged: (value) => projectChange(id, 'published', value),
          controlAffinity: ListTileControlAffinity.leading,
          contentPadding: EdgeInsets.zero,
        ),
        CheckboxListTile(
          title: const Text('Featured on home page'),
          value: project['featured'] as bool,
          onChanged: (value) => projectChange(id, 'featured', value),
          controlAffinity: ListTileControlAffinity.leading,
          contentPadding: EdgeInsets.zero,
        ),
        Text('Use Save changes above to persist this project.',
          style: TextStyle(color: studioPalette(context).muted, fontSize: 10)),
      ],
      action: IconButton(
        tooltip: 'Back to projects',
        onPressed: () => setState(() => editing = null),
        icon: const Icon(Icons.close),
      ),
    );
  }

  Widget toolkitPage() => Column(
    children: [
      panel(
        'Core tech stack',
        [
          for (var i = 0; i < skills.length; i++)
            editableGroup([
              fieldRow(field(
                'Category',
                '${skills[i]['category']}',
                (value) => change(() => skills[i]['category'] = value),
                fieldKey: 'skill-$i-category',
              ), listField(
                'Technologies',
                skills[i]['items'] as List,
                (value) => change(() => skills[i]['items'] = value),
                fieldKey: 'skill-$i-items',
              )),
              TextButton(
                onPressed: skills.length <= 1
                    ? null
                    : () => change(() => skills.removeAt(i)),
                child: const Text('Remove group'),
              ),
            ]),
        ],
        action: TextButton.icon(
          onPressed: skills.length >= 12
              ? null
              : () => change(
                  () => skills.add({
                    'category': 'New category',
                    'items': ['New skill'],
                  }),
                ),
          icon: const Icon(Icons.add),
          label: const Text('Add group'),
        ),
      ),
      panel(
        'Services',
        [
          for (var i = 0; i < services.length; i++)
            editableGroup([
              field(
                'Service title',
                '${services[i]['title']}',
                (value) => change(() => services[i]['title'] = value),
                fieldKey: 'service-$i-title',
              ),
              field(
                'Description',
                '${services[i]['description']}',
                (value) => change(() => services[i]['description'] = value),
                multiline: true,
                fieldKey: 'service-$i-description',
              ),
              TextButton(
                onPressed: () => change(() => services.removeAt(i)),
                child: const Text('Remove service'),
              ),
            ]),
        ],
        action: TextButton.icon(
          onPressed: services.length >= 8
              ? null
              : () => change(
                  () =>
                      services.add({'title': 'New service', 'description': ''}),
                ),
          icon: const Icon(Icons.add),
          label: const Text('Add service'),
        ),
      ),
    ],
  );

  Widget inboxPage() {
    final visible = messages.where(
      (message) =>
          filter == 'all' ||
          (filter == 'active'
              ? message['status'] != 'archived'
              : message['status'] == filter),
    );
    return panel(
      'Contact messages',
      [
        if (visible.isEmpty) const Text('No messages here yet.'),
        for (final message in visible)
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    '${message['name']} · ${message['status']}',
                    style: Theme.of(context).textTheme.titleMedium,
                  ),
                  Text('${message['email']} · ${message['service']}'),
                  const SizedBox(height: 10),
                  Text('${message['message']}'),
                  Wrap(
                    spacing: 8,
                    children: [
                      TextButton.icon(
                        onPressed: () => reply(message),
                        icon: const Icon(Icons.reply),
                        label: const Text('Reply by email'),
                      ),
                      if (message['status'] == 'new')
                        TextButton(
                          onPressed: () => setStatus(message, 'read'),
                          child: const Text('Mark as read'),
                        ),
                      TextButton(
                        onPressed: () => setStatus(
                          message,
                          message['status'] == 'archived' ? 'read' : 'archived',
                        ),
                        child: Text(
                          message['status'] == 'archived'
                              ? 'Restore'
                              : 'Archive',
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
      ],
      action: DropdownButton<String>(
        value: filter,
        underline: const SizedBox(),
        items: const ['active', 'new', 'archived', 'all']
            .map((value) => DropdownMenuItem(value: value, child: Text(value)))
            .toList(),
        onChanged: (value) => setState(() => filter = value!),
      ),
    );
  }

  Future<void> setStatus(Map<String, dynamic> message, String status) =>
      run(() async {
        await api!.setMessageStatus(message['id'] as String, status);
        if (mounted) setState(() => message['status'] = status);
      });

  Future<void> reply(Map<String, dynamic> message) async {
    final email = '${message['email']}';
    final subject =
        'Re: ${message['service'] == '' ? 'Your portfolio inquiry' : message['service']}';
    final uri = Uri(
      scheme: 'mailto',
      path: email,
      queryParameters: {'subject': subject},
    );
    try {
      if (await launchUrl(uri)) return;
    } catch (_) {
      // The device may not have an email application.
    }
    if (mounted) {
      setState(() => error = 'No email app is available on this device.');
    }
  }
}
