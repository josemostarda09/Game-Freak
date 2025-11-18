import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
from recomendador.database import get_all_embeddings_and_ids, get_product, list_products, get_purchases




def _cosine(a, b):
# a: 1d array, b: 2d array
a = np.array(a, dtype=float).reshape(1, -1)
b = np.array(b, dtype=float)
if b.shape[0] == 0:
return np.array([])
sims = cosine_similarity(a, b)[0]
return sims




def recommend_by_item(product_id: int, top_n: int = 5):
ids, embs = get_all_embeddings_and_ids()
if product_id not in ids:
return []


idx_map = {pid: i for i, pid in enumerate(ids)}
target_idx = idx_map[product_id]
target_emb = embs[target_idx]


embs_array = np.array(embs)
sims = _cosine(target_emb, embs_array)


# montar lista (id, score), remover ele mesmo
pairs = [(ids[i], float(sims[i])) for i in range(len(ids)) if ids[i] != product_id]
pairs.sort(key=lambda x: x[1], reverse=True)
top = pairs[:top_n]
# retornar produtos completos
return [get_product(pid) for pid, _ in top]




def recommend_by_user(user_id: int, top_n: int = 6):
return [get_product(pid) for pid, _ in top]