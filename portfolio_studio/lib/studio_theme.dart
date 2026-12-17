import 'package:material_ui/material_ui.dart';

class StudioPalette {
  const StudioPalette(this.dark);

  final bool dark;
  static const accent = Color(0xffdc2626);
  static const accentHover = Color(0xffb91c1c);
  Color get paper => dark ? const Color(0xff0a0a0a) : const Color(0xfff5f5f5);
  Color get ink => dark ? const Color(0xfff5f5f5) : const Color(0xff0a0a0a);
  Color get muted => dark ? const Color(0xffa3a3a3) : const Color(0xff626262);
  Color get surface => dark ? const Color(0xff171717) : Colors.white;
  Color get raised => dark ? const Color(0xff262626) : const Color(0xffeaeaea);
  Color get line => dark ? const Color(0xff333333) : const Color(0xffd4d4d4);
  Color get accentSoft => dark ? const Color(0xff351b1b) : const Color(0xfffbe7e7);
  Color get error => dark ? const Color(0xfffca5a5) : const Color(0xffb91c1c);
}

StudioPalette studioPalette(BuildContext context) =>
    StudioPalette(Theme.of(context).brightness == Brightness.dark);

ThemeData studioTheme(bool dark) {
  final colors = StudioPalette(dark);
  final scheme = ColorScheme.fromSeed(
    seedColor: StudioPalette.accent,
    brightness: dark ? Brightness.dark : Brightness.light,
  ).copyWith(
    primary: StudioPalette.accent,
    onPrimary: const Color(0xfff5f5f5),
    surface: colors.surface,
    onSurface: colors.ink,
    outline: colors.line,
    error: colors.error,
  );
  OutlineInputBorder border(Color color) => OutlineInputBorder(
        borderRadius: BorderRadius.circular(6),
        borderSide: BorderSide(color: color),
      );
  return ThemeData(
    useMaterial3: true,
    brightness: dark ? Brightness.dark : Brightness.light,
    colorScheme: scheme,
    fontFamily: 'Arial',
    scaffoldBackgroundColor: colors.paper,
    canvasColor: colors.paper,
    dividerColor: colors.line,
    appBarTheme: AppBarTheme(
      backgroundColor: colors.paper,
      foregroundColor: colors.ink,
      elevation: 0,
      surfaceTintColor: Colors.transparent,
    ),
    cardTheme: CardThemeData(
      color: colors.surface,
      surfaceTintColor: Colors.transparent,
      elevation: 0,
      margin: EdgeInsets.zero,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(10),
        side: BorderSide(color: colors.line),
      ),
    ),
    drawerTheme: DrawerThemeData(backgroundColor: colors.paper),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: colors.surface,
      contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 15),
      hintStyle: TextStyle(color: colors.muted, fontSize: 13),
      labelStyle: TextStyle(color: colors.muted, fontSize: 13),
      floatingLabelStyle: TextStyle(color: colors.ink, fontSize: 12),
      border: border(colors.line),
      enabledBorder: border(colors.line),
      focusedBorder: border(StudioPalette.accent),
      errorBorder: border(colors.error),
      focusedErrorBorder: border(colors.error),
    ),
    filledButtonTheme: FilledButtonThemeData(
      style: FilledButton.styleFrom(
        backgroundColor: StudioPalette.accent,
        foregroundColor: const Color(0xfff5f5f5),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(6)),
        padding: const EdgeInsets.symmetric(horizontal: 22, vertical: 17),
        textStyle: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600),
      ),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: OutlinedButton.styleFrom(
        foregroundColor: StudioPalette.accent,
        side: BorderSide(color: colors.line),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(6)),
        padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 14),
        textStyle: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600),
      ),
    ),
    textButtonTheme: TextButtonThemeData(
      style: TextButton.styleFrom(foregroundColor: StudioPalette.accent),
    ),
  );
}
