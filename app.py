from flask import Flask, request, jsonify
from recomendador.embeddings import EmbeddingModel
from recomendador import database as db
from recomendador.recomendacao import recommend_by_item, recommend_by_user


app = Flask(__name__)
model = EmbeddingModel()


# Rota de saúde
@app.route("/")
def home():
return {"status": "recomendador ativo"}


# Adicionar produto (gera embedding e salva)
@app.route("/produto/add", methods=["POST"])
def add_product():
payload = request.json
name = payload.get("name")
description = payload.get("description", "")
category = payload.get("category", "")
tags = payload.get("tags", [])


text_for_embed = f"{name}. {description}. Categoria: {category}. Tags: {', '.join(tags)}"
emb = model.encode_single(text_for_embed).tolist()


pid = db.add_product(name, description, category, tags, emb)
return jsonify({"id": pid})


# Obter produto
@app.route("/produto/<int:pid>")
def get_product(pid):
p = db.get_product(pid)
if not p:
return jsonify({"error": "produto nao encontrado"}), 404
return jsonify(p)


app.run(debug=True)