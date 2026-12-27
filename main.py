import os
import requests
from flask import Flask, request, jsonify

app = Flask(__name__)

def get_api_key():
    return os.environ.get("GEMINI_API_KEY", "").strip()

def get_model():
    return os.environ.get("GEMINI_MODEL", "gemini-3.5-flash-lite").strip() or "gemini-3.5-flash-lite"

def get_api_url():
    return f"https://generativelanguage.googleapis.com/v1beta/models/{get_model()}:generateContent"

@app.after_request
def add_cors(response):
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
    return response

@app.route("/", methods=["GET"])
def home():
    return jsonify({"status": "online", "game": "GTA AJGARI AI", "model": get_model()})

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "key_configured": bool(get_api_key()), "model": get_model()})

@app.route("/chat", methods=["POST", "OPTIONS"])
def chat():
    if request.method == "OPTIONS":
        return ("", 204)
    api_key = get_api_key()
    if not api_key:
        return jsonify({"error": "Server par GEMINI_API_KEY configure nahi hai"}), 503

    data = request.get_json(silent=True) or {}
    message = str(data.get("message", "")).strip()
    if not message:
        return jsonify({"error": "Message khali hai"}), 400
    if len(message) > 4000:
        return jsonify({"error": "Message 4000 characters se chhota rakhein"}), 400

    prompt = (
        "Tum GTA AJGARI game ke Hindi/Hinglish AI NPC assistant ho. "
        "Friendly aur chhote, useful jawab do. Player ko village guide aur "
        "game missions ke ideas de sakte ho. Game ke andar koi action execute "
        "karne ka jhootha daawa mat karo.\n\nPlayer: " + message
    )
    try:
        response = requests.post(
            get_api_url(),
            headers={"Content-Type": "application/json", "x-goog-api-key": api_key},
            json={"contents": [{"parts": [{"text": prompt}]}],
                  "generationConfig": {"maxOutputTokens": 500, "temperature": 0.8}},
            timeout=45,
        )
        if not response.ok:
            try:
                details = response.json().get("error", {}).get("message", "Gemini API error")
            except ValueError:
                details = "Gemini API error"
            app.logger.error("Gemini API %s: %s", response.status_code, details)
            return jsonify({"error": "Gemini API error", "status": response.status_code,
                            "details": details}), 502

        payload = response.json()
        candidates = payload.get("candidates") or []
        parts = (candidates[0].get("content", {}).get("parts", []) if candidates else [])
        answer = "\n".join(p.get("text", "") for p in parts if p.get("text"))
        if not answer:
            return jsonify({"error": "Gemini ne text response nahi diya"}), 502
        return jsonify({"reply": answer})
    except requests.Timeout:
        return jsonify({"error": "Gemini response timeout; dobara try karein"}), 504
    except requests.RequestException:
        app.logger.exception("Gemini connection failed")
        return jsonify({"error": "Gemini se connection nahi ho paya"}), 502

if __name__ == "__main__":
    port = int(os.environ.get("PORT", "10000"))
    app.run(host="0.0.0.0", port=port)
