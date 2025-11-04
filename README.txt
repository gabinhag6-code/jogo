
Projeto: Abre Alas que Eu Quero Provar
Conteúdo: aplicativo Flask pronto para deploy no Render

Passo a passo rápido (Render.com - gratuito para deployments simples):
1) Crie uma conta em https://render.com
2) Clique em New -> Web Service -> Connect a repository
   - Se preferir, faça upload manual: crie um novo repo no GitHub e faça push do conteúdo deste ZIP.
3) Configure:
   - Build command: pip install -r requirements.txt
   - Start command: gunicorn app:app (ou: python app.py para testes)
   - Environment: PORT (geralmente configurado automaticamente)
4) Deploy. Em poucos minutos você terá um URL como: https://<your-service>.onrender.com
5) Acesse no iPad pelo Safari e adicione à Tela de Início se quiser.

Observações:
- A música utiliza um arquivo externo (MUSIC_URL). Se quiser embutir o MP3 localmente, coloque o arquivo mp3 em static/audio/ e altere MUSIC_URL no script.js para '/audio/marchinha.mp3'.
- O ranking é persistido em static/ranking.json (arquivo criado automaticamente no servidor após a primeira pontuação).
