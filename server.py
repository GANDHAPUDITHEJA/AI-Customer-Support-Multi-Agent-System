import os
import asyncio
import threading
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from agents import Runner,InputGuardrailTripwireTriggered
from agents_setup import triage_agent, order_agent, refund_agent, faq_agent

app = Flask(__name__, static_folder=None)
CORS(app)

FRONTEND_BUILD_DIR = os.path.join(os.path.dirname(__file__), 'frontend', 'build')
_agent_loop = None
_agent_loop_lock = threading.Lock()


def run_agent(message):
    global _agent_loop

    with _agent_loop_lock:
        if _agent_loop is None or _agent_loop.is_closed():
            _agent_loop = asyncio.new_event_loop()
            threading.Thread(target=_agent_loop.run_forever, daemon=True).start()
        loop = _agent_loop

    future = asyncio.run_coroutine_threadsafe(Runner.run(triage_agent, message), loop)
    return future.result()

@app.route('/api/chat', methods=['POST'])
def chat():
    data = request.get_json(force=True)
    message = data.get('message', '')
    if not message:
        return jsonify({'error': 'no message provided'}), 400

    try:
        result = run_agent(message)
        reply = getattr(result, 'final_output', None) or getattr(result, 'final_output_text', None) or str(result)
        last_agent = getattr(result, 'last_agent', None)
        last_agent_name = getattr(last_agent, 'name', None) if last_agent else None

        return jsonify({'reply': reply, 'last_agent': last_agent_name})
    except InputGuardrailTripwireTriggered:
        return jsonify({'reply': "Hi! I can help with order status, refunds and general support questions. What do you need?", 'last_agent': None})
    except Exception as e:
        app.logger.exception("chat failed")
        return jsonify({'error': str(e)}), 500

@app.route('/api/status', methods=['GET'])
def status():
    agents = [a.name for a in (order_agent, refund_agent, faq_agent) if hasattr(a, 'name')]
    return jsonify({'status': 'ok', 'agents': agents})

# Serve built frontend if available
@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve_frontend(path):
    if os.path.isdir(FRONTEND_BUILD_DIR):
        if path != '' and os.path.exists(os.path.join(FRONTEND_BUILD_DIR, path)):
            return send_from_directory(FRONTEND_BUILD_DIR, path)
        else:
            return send_from_directory(FRONTEND_BUILD_DIR, 'index.html')
    return jsonify({'status': 'no-frontend', 'message': 'Build the frontend into frontend/build or run frontend dev server.'})

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 8000))
    app.run(host='0.0.0.0', port=port, debug=False)
