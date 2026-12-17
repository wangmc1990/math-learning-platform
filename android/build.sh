#!/usr/bin/env bash
# 开窍 Android APK 构建脚本（不依赖 Gradle：aapt2 + javac + d8 + zipalign + apksigner）
set -euo pipefail

APP_DIR="$(cd "$(dirname "$0")" && pwd)"
JDK="/home/rakazo/tools/jdk17/jdk-17.0.21.1+2"
SDK="/home/rakazo/tools/android/sdk"
BT="$SDK/build-tools/34.0.0"
ANDROID_JAR="$SDK/platforms/android-34/android.jar"

export JAVA_HOME="$JDK"
export PATH="$JDK/bin:$PATH"

cd "$APP_DIR"
rm -rf build
mkdir -p build/gen build/classes build/dex dist

echo "== 1/6 aapt2 compile"
"$BT/aapt2" compile --dir res -o build/res.zip

echo "== 2/6 aapt2 link"
"$BT/aapt2" link \
  -o build/base.apk \
  -I "$ANDROID_JAR" \
  --manifest AndroidManifest.xml \
  -A assets \
  -R build/res.zip \
  --java build/gen \
  --auto-add-overlay

echo "== 3/6 javac"
"$JDK/bin/javac" --release 8 -encoding UTF-8 -Xlint:-options \
  -classpath "$ANDROID_JAR" \
  -d build/classes \
  build/gen/com/yszt/kaiqiao/R.java \
  java/com/yszt/kaiqiao/MainActivity.java

echo "== 4/6 d8"
"$BT/d8" --release --min-api 24 --lib "$ANDROID_JAR" \
  --output build/dex \
  $(find build/classes -name '*.class')

python3 -c "import zipfile; z=zipfile.ZipFile('build/base.apk','a',zipfile.ZIP_DEFLATED); z.write('build/dex/classes.dex','classes.dex'); z.close()"

echo "== 5/6 zipalign"
"$BT/zipalign" -f -p 4 build/base.apk build/aligned.apk

echo "== 6/6 签名"
KS="$APP_DIR/kaiqiao-release.jks"
if [ ! -f "$KS" ]; then
  "$JDK/bin/keytool" -genkeypair \
    -keystore "$KS" -storetype PKCS12 \
    -alias kaiqiao -keyalg RSA -keysize 2048 -validity 10000 \
    -storepass:env KAIQIAO_KEYSTORE_PASS \
    -keypass:env KAIQIAO_KEYSTORE_PASS \
    -dname "CN=Kaiqiao, OU=Learn, O=818ysz, C=CN"
  chmod 600 "$KS"
fi

"$BT/apksigner" sign \
  --ks "$KS" --ks-key-alias kaiqiao \
  --ks-pass env:KAIQIAO_KEYSTORE_PASS \
  --key-pass env:KAIQIAO_KEYSTORE_PASS \
  --out "dist/kaiqiao-1.0.0.apk" build/aligned.apk

"$BT/apksigner" verify --verbose "dist/kaiqiao-1.0.0.apk" | head -8

ls -la dist/
echo "BUILD OK"
