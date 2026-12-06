
import os
import time
import webbrowser
import subprocess
from datetime import datetime

import numpy as np
import requests
import sounddevice as sd
import pyttsx3
from faster_whisper import WhisperModel


# =========================
# ARIA v1.0 CONFIGURATION
# =========================

ARIA_NAME = "ARIA"
OLLAMA_URL = "http://127.0.0.1:11434"
MODEL_NAME = "qwen2.5:1.5b"

# Small multilingual model: good starting point for an 8 GB RAM laptop.
WHISPER_MODEL = "tiny"
SAMPLE_RATE = 16000
RECORD_SECONDS = 6

# Keep replies short to reduce generation time.
MAX_REPLY_TOKENS = 120
HISTORY_MESSAGES = 6


SYSTEM_PROMPT = (
    "You are ARIA, a helpful personal AI assistant. "
    "Be clear, friendly, practical, and concise. "
    "Prefer short answers unless the user requests detail. "
    "Never claim to have performed an action you did not perform. "
    "You cannot access the internet or control devices unless a "
    "specific feature has been implemented."
)


# =========================
# STARTUP
# =========================

def banner():
    os.system("cls" if os.name == "nt" else "clear")
    print("=" * 48)
    print("             A R I A   v1.0")
    print("       Local AI | Voice | Text")
    print("=" * 48)
    print("Type a message or choose voice mode.")
    print("Type 'help' to see commands.")
    print("Type 'q' to quit.")
    print()


def check_ollama():
    try:
        response = requests.get(
            f"{OLLAMA_URL}/api/tags",
            timeout=3
        )
        response.raise_for_status()
        models = response.json().get("models", [])
        names = [model.get("name", "") for model in models]

        if not any(
            name == MODEL_NAME or name.startswith(MODEL_NAME + "-")
            for name in names
        ):
            print(f"[ERROR] Model '{MODEL_NAME}' was not found.")
            print("Run 'ollama list' and check the exact model name.")
            return False

        print(f"[OK] Ollama is ready. Model: {MODEL_NAME}")
        return True

    except requests.RequestException:
        print("[ERROR] Ollama is not responding.")
        print("Open Ollama from the Windows Start menu, then restart ARIA.")
        return False


def load_speech():
    print("\n[STARTUP] Loading offline speech recognition...")
    print("The first run may download the Whisper model.")

    whisper = WhisperModel(
        WHISPER_MODEL,
        device="cpu",
        compute_type="int8",
        cpu_threads=4
    )

    print("[OK] Offline speech recognition is ready.")
    return whisper


def load_voice():
    try:
        engine = pyttsx3.init()
        engine.setProperty("rate", 185)
        engine.setProperty("volume", 1.0)
        return engine
    except Exception as error:
        print(f"[WARNING] Speech output unavailable: {error}")
        return None


# =========================
# VOICE INPUT — FULLY OFFLINE
# =========================

def listen(whisper):
    print(f"\n[VOICE] Recording for {RECORD_SECONDS} seconds...")
    print("Speak clearly near your microphone.")

    try:
        audio = sd.rec(
            int(RECORD_SECONDS * SAMPLE_RATE),
            samplerate=SAMPLE_RATE,
            channels=1,
            dtype="float32"
        )
        sd.wait()

        audio = np.asarray(audio).flatten()

        print("[VOICE] Recognizing speech offline...")
        segments, _ = whisper.transcribe(
            audio,
            beam_size=1,
            vad_filter=True
        )

        text = " ".join(segment.text.strip() for segment in segments).strip()

        if text:
            print(f"You said: {text}")
            return text

        print("[VOICE] I didn't catch that. Try again.")
        return ""

    except Exception as error:
        print(f"[VOICE ERROR] {error}")
        print("Check your Windows microphone permissions and input device.")
        return ""


# =========================
# VOICE OUTPUT — OFFLINE
# =========================

def speak(text, engine):
    if not engine or not text:
        return

    try:
        engine.say(text)
        engine.runAndWait()
    except Exception as error:
        print(f"[VOICE OUTPUT ERROR] {error}")


# =========================
# FAST LOCAL COMMANDS
# =========================

def local_command(text):
    command = " ".join(text.lower().strip().split())

    if command in {"help", "show commands", "what can you do"}:
        return (
            "Local commands: time, date, open calculator, "
            "open notepad, open browser, clear history, and quit."
        )

    if command in {"time", "what time is it", "tell me the time"}:
        return f"The time is {datetime.now().strftime('%I:%M %p')}."

    if command in {"date", "what is today's date", "what is the date"}:
        return f"Today is {datetime.now().strftime('%A, %d %B %Y')}."

    if command in {"open calculator", "calculator"}:
        try:
            subprocess.Popen(["calc.exe"])
            return "Opening Calculator."
        except Exception:
            return "I couldn't open Calculator."

    if command in {"open notepad", "notepad"}:
        try:
            subprocess.Popen(["notepad.exe"])
            return "Opening Notepad."
        except Exception:
            return "I couldn't open Notepad."

    if command in {"open browser", "open web browser"}:
        webbrowser.open("https://www.google.com")
        return "Opening your default browser. This command requires internet access."

    return None


# =========================
# LOCAL AI CHAT
# =========================

def ask_aria(user_text, history):
    history.append({
        "role": "user",
        "content": user_text
    })

    # Send only a small recent conversation to reduce prompt processing.
    recent = history[-HISTORY_MESSAGES:]

    payload = {
        "model": MODEL_NAME,
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            *recent
        ],
        "stream": False,
        "keep_alive": "30m",
        "options": {
            "temperature": 0.4,
            "num_predict": MAX_REPLY_TOKENS,
            "num_ctx": 2048
        }
    }

    try:
        start = time.perf_counter()

        response = requests.post(
            f"{OLLAMA_URL}/api/chat",
            json=payload,
            timeout=(5, 120)
        )
        response.raise_for_status()

        reply = response.json()["message"]["content"].strip()
        elapsed = time.perf_counter() - start

        history.append({
            "role": "assistant",
            "content": reply
        })

        print(f"\nARIA: {reply}")
        print(f"[AI response: {elapsed:.1f} seconds]")
        return reply

    except requests.Timeout:
        history.pop()
        return "The AI took too long to respond. Try a shorter question."

    except requests.RequestException as error:
        history.pop()
        return f"I couldn't reach Ollama. Check that it is running. Details: {error}"

    except (KeyError, ValueError):
        history.pop()
        return "I received an unexpected response from Ollama."


# =========================
# MAIN LOOP
# =========================

def main():
    banner()

    if not check_ollama():
        return

    try:
        whisper = load_speech()
    except Exception as error:
        print(f"\n[ERROR] Could not load offline speech recognition: {error}")
        print("Check your internet connection for the first model download.")
        print("After the model downloads, speech recognition can work offline.")
        return

    voice = load_voice()
    history = []

    print("\nARIA is online locally and ready.")
    print("No cloud AI service is used for chat or speech recognition.")
    print("\nChoose input mode:")
    print("  t = type a message")
    print("  v = record a voice message")
    print("  q = quit")

    while True:
        try:
            mode = input("\n[ T / V / Q ] > ").strip().lower()

            if mode in {"q", "quit", "exit"}:
                print("ARIA: Shutting down. See you soon.")
                speak("Shutting down. See you soon.", voice)
                break

            if mode in {"v", "voice"}:
                user_text = listen(whisper)
            elif mode in {"t", "text"}:
                user_text = input("You: ").strip()
            else:
                print("Choose t for text, v for voice, or q to quit.")
                continue

            if not user_text:
                continue

            command = " ".join(user_text.lower().split())

            if command in {"q", "quit", "exit", "goodbye aria"}:
                print("ARIA: Shutting down. See you soon.")
                speak("Shutting down. See you soon.", voice)
                break

            if command in {"clear history", "forget conversation"}:
                history.clear()
                reply = "Conversation history cleared."
                print(f"\nARIA: {reply}")
                speak(reply, voice)
                continue

            reply = local_command(user_text)

            if reply is None:
                reply = ask_aria(user_text, history)

            speak(reply, voice)

        except (KeyboardInterrupt, EOFError):
            print("\nARIA: Shutting down.")
            break


if __name__ == "__main__":
    main()
