# DSA Tree Visualizer — TreeLab

A self-hosted local web app for visualizing and studying tree data structures.
No login, no cloud, no database — just JSON history stored locally.

## Features
- Binary Search Tree (BST), Min Heap, Max Heap, Trie
- Accurate SVG graph generation from any set of numbers
- All 4 traversals shown: Preorder, Inorder, Postorder, Level Order
- History panel — revisit any past generation, delete individually or clear all
- Runs fully offline on your own machine

## Setup

### 1. Install Python 3.10+
Make sure you have Python installed. Check with:
```
python --version
```

### 2. Install dependencies
```
pip install -r requirements.txt
```

### 3. Run the app
```
python app.py
```
Open your browser and go to: **http://localhost:5050**

---

## Use a custom local domain (e.g. http://treelab.local)

This makes the app feel like a real site on your machine.

### Windows
1. Open Notepad **as Administrator**
2. Open the file: `C:\Windows\System32\drivers\etc\hosts`
3. Add this line at the bottom:
   ```
   127.0.0.1   treelab.local
   ```
4. Save the file
5. Visit http://treelab.local:5050 in your browser

### macOS / Linux
1. Open terminal and run:
   ```
   sudo nano /etc/hosts
   ```
2. Add this line:
   ```
   127.0.0.1   treelab.local
   ```
3. Press Ctrl+X, then Y, then Enter to save
4. Visit http://treelab.local:5050 in your browser

### Optional: Remove the port (run on port 80)
In `app.py`, change the last line to:
```python
app.run(host='0.0.0.0', port=80, debug=False)
```
Then visit http://treelab.local directly (no port number).
Note: On macOS/Linux, running on port 80 requires `sudo python app.py`.

---

## Project structure
```
dsa-tree-viz/
├── app.py              # Flask server + API routes
├── tree_engine.py      # BST, Heap, Trie logic in Python
├── requirements.txt
├── data/
│   └── history.json    # All saved generations (auto-created)
├── templates/
│   └── index.html      # Main page
└── static/
    ├── css/style.css
    └── js/
        ├── app.js       # UI logic, history, API calls
        └── renderer.js  # SVG tree rendering engine
```

## History / JSON storage
All tree generations are saved in `data/history.json`. You can:
- Delete individual entries from the sidebar
- Clear all history with the trash icon
- Manually edit or back up `history.json` if needed
- Max 100 entries stored (oldest auto-removed)
