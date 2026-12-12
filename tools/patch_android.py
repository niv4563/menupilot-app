#!/usr/bin/env python3
"""Passt das von Capacitor erzeugte Android-Projekt an (wird im GitHub-Build nach «cap add/sync android» ausgeführt):
Version aus dem Build, Signatur nur aus GitHub Secrets, kein Cloud-Backup der App-Daten, eigenes Icon,
Cordova-Freigabe <access origin="*"> entfernen."""
import pathlib, re, shutil
root = pathlib.Path(__file__).resolve().parent.parent
app = root / 'android' / 'app'
g = (app / 'build.gradle').read_text(encoding='utf-8')
if 'appVersionCode' not in g:
    g = re.sub(r'versionCode \d+', "versionCode((project.findProperty('appVersionCode') ?: '1') as Integer)", g)
    g = re.sub(r'versionName "[^"]*"', "versionName((project.findProperty('appVersionName') ?: '1.0.0') as String)", g)
    signing = """
    // Signatur-Schlüssel nur aus Umgebungsvariablen (GitHub Secrets) – nie im Projekt gespeichert
    signingConfigs {
        release {
            def ks = System.getenv('ANDROID_KEYSTORE_FILE')
            if (ks) {
                storeFile file(ks)
                storePassword System.getenv('ANDROID_KEYSTORE_PASSWORD')
                keyAlias System.getenv('ANDROID_KEY_ALIAS')
                keyPassword System.getenv('ANDROID_KEY_PASSWORD')
            }
        }
    }
    buildTypes {"""
    g = g.replace('\n    buildTypes {', signing, 1)
    g = g.replace('        release {\n            minifyEnabled false', "        release {\n            if (System.getenv('ANDROID_KEYSTORE_FILE')) { signingConfig signingConfigs.release }\n            debuggable false\n            minifyEnabled false", 1)
    g = g.replace('android {', 'android {\n    dependenciesInfo { includeInApk = false; includeInBundle = true }', 1)
    assert 'appVersionCode' in g and 'signingConfigs.release' in g, 'build.gradle konnte nicht angepasst werden'
    (app / 'build.gradle').write_text(g, encoding='utf-8')
m = app / 'src' / 'main' / 'AndroidManifest.xml'
x = m.read_text(encoding='utf-8')
x = x.replace('android:allowBackup="true"', 'android:allowBackup="false"')
if 'usesCleartextTraffic' not in x:
    x = x.replace('<application', '<application\n        android:usesCleartextTraffic="false"', 1)
assert 'android:allowBackup="false"' in x
m.write_text(x, encoding='utf-8')
res = app / 'src' / 'main' / 'res'
shutil.rmtree(res / 'mipmap-anydpi-v26', ignore_errors=True)
for d in (root / 'tools' / 'android-res').iterdir():
    for f in d.iterdir():
        (res / d.name).mkdir(exist_ok=True); shutil.copy(f, res / d.name / f.name)
    for extra in ['ic_launcher_foreground.png', 'ic_launcher_background.png']:
        (res / d.name / extra).unlink(missing_ok=True)
cfg = res / 'xml' / 'config.xml'
if cfg.exists():
    cfg.write_text(cfg.read_text(encoding='utf-8').replace('<access origin="*" />', ''), encoding='utf-8')
# Fingerabdruck-Sperre: eigener Code (keine Fremdbibliothek), Android 10+ (wie Finanzen-App)
java = app / 'src' / 'main' / 'java' / 'ch' / 'nivaram' / 'menupilot'
java.mkdir(parents=True, exist_ok=True)
for f in (root / 'tools' / 'android-src').glob('*.java'):
    shutil.copy(f, java / f.name)
var = root / 'android' / 'variables.gradle'
v = var.read_text(encoding='utf-8')
v = re.sub(r'minSdkVersion = \d+', 'minSdkVersion = 29', v)
var.write_text(v, encoding='utf-8')
assert 'minSdkVersion = 29' in v
x = m.read_text(encoding='utf-8')
if 'USE_BIOMETRIC' not in x:
    x = x.replace('<uses-permission android:name="android.permission.INTERNET" />', '<uses-permission android:name="android.permission.INTERNET" />\n    <uses-permission android:name="android.permission.USE_BIOMETRIC" />')
    assert 'USE_BIOMETRIC' in x
    m.write_text(x, encoding='utf-8')
print('Android-Projekt angepasst')
