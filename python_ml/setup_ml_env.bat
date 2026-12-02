@echo off
setlocal EnableDelayedExpansion
title College of Keys - Python ML Environment Setup
cd /d "%~dp0"

echo ============================================================================
echo   College of Keys - Phase 8: Python ML Pipeline Setup
echo   (yt-dlp + basic-pitch / Built-In Polyphonic Audio-to-MIDI Transcriber)
echo ============================================================================
echo.

set "BASE_PYTHON="
if exist "%~dp0.venv\Scripts\python.exe" (
    set "PYTHON_EXE=%~dp0.venv\Scripts\python.exe"
) else if exist "%~dp0..\.venv\Scripts\python.exe" (
    set "PYTHON_EXE=%~dp0..\.venv\Scripts\python.exe"
) else (
    if exist "%LOCALAPPDATA%\Programs\Python\Python312\python.exe" (
        set "BASE_PYTHON=%LOCALAPPDATA%\Programs\Python\Python312\python.exe"
    ) else if exist "%LOCALAPPDATA%\Programs\Python\Python311\python.exe" (
        set "BASE_PYTHON=%LOCALAPPDATA%\Programs\Python\Python311\python.exe"
    ) else if exist "%LOCALAPPDATA%\Programs\Python\Python310\python.exe" (
        set "BASE_PYTHON=%LOCALAPPDATA%\Programs\Python\Python310\python.exe"
    ) else if exist "%LOCALAPPDATA%\Programs\Python\Python313\python.exe" (
        set "BASE_PYTHON=%LOCALAPPDATA%\Programs\Python\Python313\python.exe"
    ) else if exist "%LOCALAPPDATA%\Programs\Python\Python314\python.exe" (
        set "BASE_PYTHON=%LOCALAPPDATA%\Programs\Python\Python314\python.exe"
    ) else if exist "%LOCALAPPDATA%\Python\pythoncore-3.14-64\python.exe" (
        set "BASE_PYTHON=%LOCALAPPDATA%\Python\pythoncore-3.14-64\python.exe"
    ) else (
        where python >nul 2>nul
        if !ERRORLEVEL! EQU 0 (
            set "BASE_PYTHON=python"
        )
    )
    if "!BASE_PYTHON!"=="" (
        echo [ERROR] Python 3 was not found on this machine.
        echo Please install Python 3.12 (recommended) and re-run setup_ml_env.bat.
        pause
        exit /b 1
    )
    echo [0/4] Creating isolated virtual environment at "%~dp0.venv" ...
    "!BASE_PYTHON!" -m venv "%~dp0.venv"
    if errorlevel 1 (
        echo [ERROR] Failed to create .venv using "!BASE_PYTHON!".
        pause
        exit /b 1
    )
    set "PYTHON_EXE=%~dp0.venv\Scripts\python.exe"
)

echo [1/4] Detected Python executable:
"%PYTHON_EXE%" --version
echo.

echo [2/4] Installing core audio & YouTube extraction dependencies...
"%PYTHON_EXE%" -m pip install --upgrade pip
"%PYTHON_EXE%" -m pip install "yt-dlp>=2024.8.6" "numpy>=1.26.0" "imageio-ffmpeg>=0.5.1" "scipy>=1.13.0" "librosa>=0.10.2" "resampy>=0.4.3" "pretty_midi>=0.2.10" "setuptools<81" "mir-eval>=0.7" "onnxruntime>=1.19.0"
if errorlevel 1 (
    echo [ERROR] Core dependency installation failed. Check your Python version (3.12 recommended) and internet connection.
    pause
    exit /b 1
)
echo.

echo [2b/4] Installing optional OMR sheet-reading dependencies (homr, pypdfium2, Pillow)...
"%PYTHON_EXE%" -m pip install "homr>=0.7.1" "pypdfium2>=5.0.0" "Pillow>=10.0.0"
if errorlevel 1 (
    echo       -> Optional OMR packages (homr) did not install; YouTube & audio transcription will still work.
)
echo.

echo [3/4] Installing Spotify basic-pitch ONNX neural network package...
"%PYTHON_EXE%" -m pip install --no-deps --ignore-requires-python basic-pitch
"%PYTHON_EXE%" -c "import basic_pitch" >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo       -> Spotify basic-pitch (ONNXRuntime neural engine) installed successfully!
) else (
    echo       -> Using Built-In Polyphonic Harmonic Audio-to-MIDI Engine.
)
echo.

echo [4/4] Running End-to-End Self-Test into ..\Imports\ ...
"%PYTHON_EXE%" "%~dp0transcribe_quest.py" --self-test
if errorlevel 1 (
    echo [ERROR] Self-test failed.
    pause
    exit /b 1
)
echo.
echo ============================================================================
echo   Setup & Self-Test Complete! Check the College of Keys Grimoire sidebar.
echo   Optional: For High-Accuracy Solo Piano mode (Transkun V2, requires PyTorch):
echo     "%PYTHON_EXE%" -m pip install -r "%~dp0requirements-transkun.txt"
echo   Optional: For Full-Song Vocal+Chord Arrangement (Demucs + CREPE, requires PyTorch):
echo     "%PYTHON_EXE%" -m pip install -r "%~dp0requirements-full-song.txt"
echo ============================================================================
pause
endlocal
