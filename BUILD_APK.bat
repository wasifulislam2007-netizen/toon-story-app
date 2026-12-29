call flutter create --platforms=android --org com.toonstory --project-name toon_story .
if exist test\widget_test.dart del test\widget_test.dart
call flutter pub get
call flutter build apk --release
echo APK: build\app\outputs\flutter-apk\app-release.apk
pause
