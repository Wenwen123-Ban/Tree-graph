class TreeNode:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None

class TrieNode:
    def __init__(self):
        self.children = {}
        self.is_end = False
        self.char = ''

def build_bst(numbers):
    root = None
    def insert(node, val):
        if node is None:
            return TreeNode(val)
        if val <= node.val:
            node.left = insert(node.left, val)
        else:
            node.right = insert(node.right, val)
        return node
    for n in numbers:
        root = insert(root, n)
    return root

def build_heap(numbers, is_min=True):
    arr = list(numbers)
    def heapify(a, n, i):
        best = i
        l, r = 2*i+1, 2*i+2
        if l < n and (a[l] < a[best] if is_min else a[l] > a[best]):
            best = l
        if r < n and (a[r] < a[best] if is_min else a[r] > a[best]):
            best = r
        if best != i:
            a[i], a[best] = a[best], a[i]
            heapify(a, n, best)
    for i in range(len(arr)//2 - 1, -1, -1):
        heapify(arr, len(arr), i)
    return arr

def build_trie(words):
    root = TrieNode()
    root.char = '*'
    for word in words:
        node = root
        for ch in str(word).upper():
            if ch not in node.children:
                child = TrieNode()
                child.char = ch
                node.children[ch] = child
            node = node.children[ch]
        node.is_end = True
    return root

def tree_to_dict(node):
    if node is None:
        return None
    return {
        'val': node.val,
        'left': tree_to_dict(node.left),
        'right': tree_to_dict(node.right),
    }

def trie_to_dict(node):
    if node is None:
        return None
    return {
        'char': node.char,
        'is_end': node.is_end,
        'children': {k: trie_to_dict(v) for k, v in node.children.items()},
    }
