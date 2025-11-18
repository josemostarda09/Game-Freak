import json
import os
from typing import Dict, Any, List


BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "data")
PRODUTOS_FILE = os.path.join(DATA_DIR, "produtos.json")
COMPRAS_FILE = os.path.join(DATA_DIR, "compras.json")


os.makedirs(DATA_DIR, exist_ok=True)


# Inicializar arquivos vazios se não existirem
if not os.path.exists(PRODUTOS_FILE):
with open(PRODUTOS_FILE, "w", encoding="utf-8") as f:
json.dump({"next_id": 1, "products": {}}, f, ensure_ascii=False, indent=2)


if not os.path.exists(COMPRAS_FILE):
with open(COMPRAS_FILE, "w", encoding="utf-8") as f:
json.dump({}, f, ensure_ascii=False, indent=2)




def _read_produtos() -> Dict[str, Any]:
with open(PRODUTOS_FILE, "r", encoding="utf-8") as f:
return json.load(f)




def _write_produtos(data: Dict[str, Any]):
with open(PRODUTOS_FILE, "w", encoding="utf-8") as f:
json.dump(data, f, ensure_ascii=False, indent=2)




def _read_compras() -> Dict[str, List[int]]:
with open(COMPRAS_FILE, "r", encoding="utf-8") as f:
return json.load(f)




def _write_compras(data: Dict[str, List[int]]):
with open(COMPRAS_FILE, "w", encoding="utf-8") as f:
json.dump(data, f, ensure_ascii=False, indent=2)




# API simples de produtos


def add_product(name: str, description: str, category: str, tags: list, embedding: list) -> int:
data = _read_produtos()
pid = data["next_id"]
data["products"][str(pid)] = {
"id": pid,
"name": name,
"description": description,
"category": category,
"tags": tags,
"embedding": embedding
}
data["next_id"] += 1
_write_produtos(data)
return pid
return compras.get(str(user_id), [])