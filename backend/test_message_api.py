"""
test_message_api.py – End-to-end test for the newly added /analyze_message multipart endpoint.

Usage:
    python test_message_api.py "you are a complete loser, go away"
"""

import sys
import json
import argparse
import requests

BASE_URL = "http://localhost:8000"

def print_hr(title: str = ""):
    width = 72
    if title:
        pad = (width - len(title) - 2) // 2
        print("=" * pad + f" {title} " + "=" * pad)
    else:
        print("=" * width)

def test_analyze_message(text: str):
    print_hr("POST /analyze_message")
    print(f"  Input Text: {text}\n")

    # Send as form-data
    payload = {"text": text}
    
    try:
        r = requests.post(f"{BASE_URL}/analyze_message", data=payload, timeout=60)
    except requests.exceptions.ConnectionError:
        print("  [ERROR] Cannot connect to backend at", BASE_URL)
        sys.exit(1)

    if r.status_code != 200:
        print(f"  [ERROR] HTTP {r.status_code}")
        print(f"  Detail: {r.text}")
        sys.exit(1)

    data = r.json()

    print_hr("ML Classification (DistilBERT)")
    cls = data.get("classification", {})
    flag = "🚨" if cls.get("label") != "normal" else "✅"
    print(f"  {flag} Label      : {cls.get('label')}")
    print(f"     Confidence : {cls.get('confidence', 0)*100:.1f}%")

    print_hr("AI Chatbot Analysis (Gemini 2.5 Flash)")
    ai = data.get("ai_analysis", {})
    ai_flag = "🚨" if ai.get("bullying_detected") else "✅"
    print(f"  {ai_flag} Bullying   : {ai.get('bullying_detected')}")
    print(f"  🧠 Explanation: {ai.get('explanation')}")
    print(f"  💡 Response   : {ai.get('recommended_response')}")

    print_hr()
    print(f"\n  Full JSON response saved to: message_result.json")
    with open("message_result.json", "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("text", help="Text message or Hinglish slang to analyze")
    args = parser.parse_args()

    test_analyze_message(args.text)
