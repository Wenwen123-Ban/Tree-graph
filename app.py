from flask import Flask, render_template, request, jsonify
import json, os, uuid
from datetime import datetime
from tree_engine import build_bst, build_heap, build_trie, tree_to_dict, trie_to_dict

app = Flask(__name__)
HISTORY_FILE = os.path.join(os.path.dirname(__file__), 'data', 'history.json')

def load_history():
    if not os.path.exists(HISTORY_FILE):
        return []
    with open(HISTORY_FILE, 'r') as f:
        return json.load(f)

def save_history(history):
    with open(HISTORY_FILE, 'w') as f:
        json.dump(history, f, indent=2)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/generate', methods=['POST'])
def generate():
    data = request.json
    numbers = data.get('numbers', [])
    tree_type = data.get('tree_type', 'bst')
    label = data.get('label', '')

    if not numbers:
        return jsonify({'error': 'No numbers provided'}), 400
    if len(numbers) > 25:
        return jsonify({'error': 'Max 25 numbers allowed'}), 400

    try:
        if tree_type == 'bst':
            root = build_bst(numbers)
            tree_data = tree_to_dict(root)
            traversals = get_bst_traversals(root)
        elif tree_type == 'minheap':
            arr = build_heap(numbers, is_min=True)
            root = heap_array_to_node(arr)
            tree_data = tree_to_dict(root)
            traversals = get_bst_traversals(root)
            tree_data['heap_array'] = arr
        elif tree_type == 'maxheap':
            arr = build_heap(numbers, is_min=False)
            root = heap_array_to_node(arr)
            tree_data = tree_to_dict(root)
            traversals = get_bst_traversals(root)
            tree_data['heap_array'] = arr
        elif tree_type == 'trie':
            words = data.get('words', [])
            trie_root = build_trie(words if words else [str(n) for n in numbers])
            tree_data = trie_to_dict(trie_root)
            traversals = {}
        else:
            return jsonify({'error': 'Unknown tree type'}), 400

        entry = {
            'id': str(uuid.uuid4()),
            'timestamp': datetime.now().isoformat(),
            'label': label or f"{tree_type.upper()} — {', '.join(str(n) for n in numbers[:6])}{'…' if len(numbers)>6 else ''}",
            'tree_type': tree_type,
            'numbers': numbers,
            'tree_data': tree_data,
            'traversals': traversals,
        }

        history = load_history()
        history.insert(0, entry)
        history = history[:100]
        save_history(history)

        return jsonify({'success': True, 'entry': entry})

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/history', methods=['GET'])
def get_history():
    return jsonify(load_history())

@app.route('/api/history/<entry_id>', methods=['DELETE'])
def delete_entry(entry_id):
    history = load_history()
    history = [h for h in history if h['id'] != entry_id]
    save_history(history)
    return jsonify({'success': True})

@app.route('/api/history', methods=['DELETE'])
def clear_history():
    save_history([])
    return jsonify({'success': True})

def get_bst_traversals(root):
    pre, ino, post, lvl = [], [], [], []
    def preorder(n):
        if not n: return
        pre.append(n['val'])
        preorder(n.get('left'))
        preorder(n.get('right'))
    def inorder(n):
        if not n: return
        inorder(n.get('left'))
        ino.append(n['val'])
        inorder(n.get('right'))
    def postorder(n):
        if not n: return
        postorder(n.get('left'))
        postorder(n.get('right'))
        post.append(n['val'])
    def bfs(root_node):
        if not root_node: return
        q = [root_node]
        while q:
            n = q.pop(0)
            lvl.append(n['val'])
            if n.get('left'): q.append(n['left'])
            if n.get('right'): q.append(n['right'])

    d = root.__dict__ if hasattr(root, '__dict__') else root
    def node_to_dict_inline(node):
        if node is None: return None
        return {'val': node.val, 'left': node_to_dict_inline(node.left), 'right': node_to_dict_inline(node.right)}

    nd = node_to_dict_inline(root)
    preorder(nd); inorder(nd); postorder(nd); bfs(nd)
    return {'preorder': pre, 'inorder': ino, 'postorder': post, 'levelorder': lvl}

def heap_array_to_node(arr):
    from tree_engine import TreeNode
    if not arr: return None
    nodes = [TreeNode(v) for v in arr]
    for i, node in enumerate(nodes):
        l, r = 2*i+1, 2*i+2
        if l < len(nodes): node.left = nodes[l]
        if r < len(nodes): node.right = nodes[r]
    return nodes[0]

if __name__ == '__main__':
    os.makedirs('data', exist_ok=True)
    print("\n  DSA Tree Visualizer")
    print("  Running at: http://localhost:5050")
    print("  Press Ctrl+C to stop\n")
    app.run(host='0.0.0.0', port=5050, debug=False)
