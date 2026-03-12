"""
test_api.py – End-to-end test for the Instagram Cyberbullying Detection API.

Usage:
    python test_api.py --url https://www.instagram.com/p/ABC123xyz/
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

def test_health():
    print_hr("Health Check")
    try:
        r = requests.get(f"{BASE_URL}/health", timeout=10)
        data = r.json()
        print(f"  Status  : {data.get('status')}")
        print(f"  Model   : {'✅ Loaded' if data.get('model_loaded') else '❌ NOT loaded'}")
        if not data.get("model_loaded"):
            print("\n  [ERROR] The ML model is not loaded.")
            sys.exit(1)
    except requests.exceptions.ConnectionError:
        print("  [ERROR] Cannot connect to backend at", BASE_URL)
        sys.exit(1)

def test_analyze(url: str):
    print_hr("POST /analyze_post")
    print(f"  URL: {url}\n")

    payload = {"url": url}
    try:
        r = requests.post(f"{BASE_URL}/analyze_post", json=payload, timeout=120)
    except requests.exceptions.ConnectionError:
        print("  [ERROR] Cannot connect to backend at", BASE_URL)
        sys.exit(1)

    if r.status_code != 200:
        print(f"  [ERROR] HTTP {r.status_code}")
        print(f"  Detail: {r.text}")
        sys.exit(1)

    data = r.json()

    print_hr("Summary")
    print(f"  Post URL        : {data.get('post_url')}")
    print(f"  Total Comments  : {data.get('total_comments')}")
    print(f"  Toxicity Score  : {data.get('toxicity_score')}%")

    print_hr("Top Offenders")
    if data.get("offenders"):
        for o in data["offenders"][:10]:
            types_str = ", ".join(o["types"])
            print(f"  @{o['username']:<20} | {o['bullying_count']:>3} toxic comment(s) | [{types_str}]")
    else:
        print("  No offenders detected.")

    print_hr("Comments (first 10)")
    for c in data.get("comments", [])[:10]:
        flag = "🚨" if c["prediction"] != "normal" else "✅"
        print(f"  {flag} @{c['username']:<18} | {c['prediction']:<18} | {c['confidence']*100:>5.1f}% | \"{c['comment'][:60]}\"")

    print_hr()
    print(f"\n  Full JSON response saved to: analyze_result.json")
    with open("analyze_result.json", "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", required=True, help="Instagram Post URL to analyze")
    args = parser.parse_args()

    test_health()
    test_analyze(args.url)
