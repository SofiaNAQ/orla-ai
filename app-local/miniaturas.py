# Baixa as imagens das referências do Pinterest e gera as miniaturas da galeria do app.
# Uso: python3 -I app-local/miniaturas.py
# Lê app-local/mini/pins.txt (uma linha por referência: "<id da página do Notion> <número do pin>"),
# baixa só as que ainda não têm mini/<id>.webp e reescreve mini/lista.json.
# Depois, publique index.html, mini/lista.json e os .webp novos no artifact "Orla".
import io, json, os, re, subprocess, sys, concurrent.futures as cf
from PIL import Image

pasta = os.path.join(os.path.dirname(os.path.abspath(__file__)), "mini")
pares = [l.split() for l in open(os.path.join(pasta, "pins.txt")) if l.strip()]

def curl(url):
    return subprocess.run(["curl", "-sL", "--max-time", "30", "-A", "Mozilla/5.0 (X11; Linux x86_64)", url], capture_output=True).stdout

def baixar(par):
    pid, pin = par
    destino = os.path.join(pasta, f"{pid}.webp")
    if os.path.exists(destino):
        return pid, "já tinha"
    try:
        html = curl(f"https://br.pinterest.com/pin/{pin}/").decode("utf-8", "ignore")
        m = re.search(r'<meta[^>]+property="og:image"[^>]+content="(https://i\.pinimg\.com/[^"]+)"', html)
        if not m:
            return pid, "pin sem imagem (apagado?)"
        im = Image.open(io.BytesIO(curl(m.group(1))))
        im.load()
        if im.mode not in ("RGB", "RGBA"):
            im = im.convert("RGB")
        im.thumbnail((480, 900))
        im.save(destino, "WEBP", quality=76, method=6)
        return pid, "nova"
    except Exception as e:
        return pid, f"erro: {e}"

with cf.ThreadPoolExecutor(6) as ex:
    res = list(ex.map(baixar, pares))
ids = sorted(f[:-5] for f in os.listdir(pasta) if f.endswith(".webp"))
json.dump(ids, open(os.path.join(pasta, "lista.json"), "w"))
novas = [p for p, r in res if r == "nova"]
falhas = [(p, r) for p, r in res if r not in ("nova", "já tinha")]
print(f"{len(novas)} novas, {len(ids)} no total, falhas: {falhas}")
