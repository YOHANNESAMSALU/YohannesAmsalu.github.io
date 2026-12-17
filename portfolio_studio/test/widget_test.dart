import 'package:flutter_test/flutter_test.dart';
import 'package:portfolio_studio/main.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  testWidgets('shows native login form', (tester) async {
    SharedPreferences.setMockInitialValues({});
    await tester.pumpWidget(const PortfolioStudio());
    expect(find.text('Portfolio Studio'), findsOneWidget);
    expect(find.text('Backend URL'), findsOneWidget);
    expect(find.text('Username'), findsOneWidget);
    expect(find.text('Password'), findsOneWidget);
  });
}
