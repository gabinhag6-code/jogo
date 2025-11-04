from flask import Flask, render_template, request, jsonify, send_from_directory
from datetime import datetime
import os

app = Flask(__name__, static_folder='static', template_folder='templates')

# Simple in-memory ranking. For production, replace with persistent DB.
RANKING_FILE = os.path.join(app.static_folder, 'ranking.json')

def load_ranking():
    try:
        import json
        if os.path.exists(RANKING_FILE):
            with open(RANKING_FILE, 'r', encoding='utf-8') as f:
                return json.load(f)
    except Exception:
        pass
    return []

def save_ranking(ranking):
    try:
        import json
        with open(RANKING_FILE, 'w', encoding='utf-8') as f:
            json.dump(ranking, f, ensure_ascii=False, indent=2)
    except Exception:
        pass

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/salvar_pontuacao', methods=['POST'])
def salvar_pontuacao():
    data = request.get_json() or {}
    jogador = data.get('jogador')
    escola = data.get('escola')
    pontos = data.get('pontos')
    if not jogador or pontos is None:
        return jsonify({'status':'error','message':'dados incompletos'}), 400
    ranking = load_ranking()
    ranking.append({
        'jogador': jogador,
        'escola': escola,
        'pontos': int(pontos),
        'data': datetime.now().strftime('%d/%m/%Y %H:%M')
    })
    ranking.sort(key=lambda x: x['pontos'], reverse=True)
    ranking = ranking[:50]  # keep top 50
    save_ranking(ranking)
    return jsonify({'status':'ok'})

@app.route('/ranking', methods=['GET'])
def ranking():
    return jsonify(load_ranking())

# Optional: serve the static audio if you upload one to static/audio/
@app.route('/audio/<path:filename>')
def audio_file(filename):
    return send_from_directory(os.path.join(app.static_folder, 'audio'), filename)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=int(os.environ.get('PORT', 5000)), debug=True)
