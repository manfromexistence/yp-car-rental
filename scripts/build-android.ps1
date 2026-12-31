param([switch]$ReuseWeb)
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
Set-Location (Split-Path $PSScriptRoot)
$timer = [Diagnostics.Stopwatch]::StartNew()
if (!$env:ANDROID_HOME) { $env:ANDROID_HOME = $env:ANDROID_SDK_ROOT }
if (!$env:ANDROID_HOME) { throw 'Set ANDROID_HOME to the Android SDK directory.' }
$env:ANDROID_SDK_ROOT = $env:ANDROID_HOME
if ($env:NDK_HOME) { $env:ANDROID_NDK_ROOT = $env:NDK_HOME }
$tools = Join-Path $env:ANDROID_HOME 'build-tools/36.0.0'
foreach ($tool in 'apksigner.bat','aapt.exe') {
  if (!(Test-Path "$tools/$tool")) { throw "Missing Android build tool $tools/$tool" }
}
if (!$env:CARGO_TARGET_DIR -and (Test-Path 'src-tauri/.local-target-dir')) {
  $env:CARGO_TARGET_DIR = (Get-Content -Raw 'src-tauri/.local-target-dir').Trim()
}
$env:CARGO_PROFILE_DEV_DEBUG = '0'
$env:CARGO_INCREMENTAL = '0'
if (!$env:CARGO_BUILD_JOBS) { $env:CARGO_BUILD_JOBS = [Math]::Min(6,[Environment]::ProcessorCount) }
$flags = @('android','build','--apk','--target','aarch64','--debug')
if ($ReuseWeb) {
  if (!(Test-Path out/index.html)) { throw 'No mobile export. Run bun run apk first.' }
  Write-Host 'Using existing out/ bundle. Web changes require bun run apk.'
  $flags += @('--config','{"build":{"beforeBuildCommand":""}}')
}
& bunx tauri @flags
$apk = (Resolve-Path 'src-tauri/gen/android/app/build/outputs/apk/universal/debug/app-universal-debug.apk').Path
& "$tools/apksigner.bat" verify --verbose $apk
$info = (& "$tools/aapt.exe" dump badging $apk) -join [Environment]::NewLine
foreach ($expected in "package: name='com.ypautorental.app'", "sdkVersion:'24'", "native-code: 'arm64-v8a'", 'android.permission.INTERNET', 'android.permission.CAMERA') {
  if (!$info.Contains($expected)) { throw "APK validation failed for $expected" }
}
Write-Host ("Verified ARM64 debug APK in {0:N1}s ({1:N1} MiB)" -f $timer.Elapsed.TotalSeconds, ((Get-Item $apk).Length/1MB))
Write-Host $apk
