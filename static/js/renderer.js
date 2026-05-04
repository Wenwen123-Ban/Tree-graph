const Renderer = (() => {
  const NODE_R = 20;
  const V_GAP = 72;
  const MIN_H_SEP = 10;

  function treeHeight(node) {
    if (!node) return -1;
    return 1 + Math.max(treeHeight(node.left), treeHeight(node.right));
  }

  function countNodes(node) {
    if (!node) return 0;
    return 1 + countNodes(node.left) + countNodes(node.right);
  }

  function assignX(node, depth, counter) {
    if (!node) return;
    assignX(node.left, depth + 1, counter);
    node._x = counter.val++;
    node._y = depth;
    assignX(node.right, depth + 1, counter);
  }

  function renderBST(root, isHeap) {
    if (!root) return '<text x="50%" y="50%" text-anchor="middle" fill="#5a5a62" font-family="JetBrains Mono" font-size="13">Empty tree</text>';

    const count = countNodes(root);
    const h = treeHeight(root);
    assignX(root, 0, { val: 0 });

    const pad = 48;
    const hSpacing = Math.max(NODE_R * 2 + MIN_H_SEP, 560 / Math.max(count, 1));
    const W = Math.max(600, count * hSpacing + pad * 2);
    const H = (h + 1) * V_GAP + pad * 2;

    function sx(x) { return pad + x * hSpacing + hSpacing / 2; }
    function sy(y) { return pad + y * V_GAP + NODE_R; }

    let edges = '', nodes = '';

    function draw(node) {
      if (!node) return;
      const px = sx(node._x), py = sy(node._y);

      if (node.left) {
        const cx = sx(node.left._x), cy = sy(node.left._y);
        edges += `<line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${cy.toFixed(1)}" stroke="#3a3a42" stroke-width="1.5"/>`;
      }
      if (node.right) {
        const cx = sx(node.right._x), cy = sy(node.right._y);
        edges += `<line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${cy.toFixed(1)}" stroke="#3a3a42" stroke-width="1.5"/>`;
      }
      draw(node.left);
      draw(node.right);

      const isLeaf = !node.left && !node.right;
      const isRoot = node._y === 0;
      const fillColor = isRoot ? '#c8f050' : isLeaf ? '#1e1e21' : '#252528';
      const strokeColor = isRoot ? '#c8f050' : isLeaf ? '#6a6a75' : '#4a4a52';
      const textColor = isRoot ? '#0e0e10' : '#e8e8ea';

      const valStr = String(node.val);
      const fs = valStr.length >= 4 ? 9 : valStr.length === 3 ? 11 : 13;

      nodes += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${NODE_R}" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.5"/>`;
      nodes += `<text x="${px.toFixed(1)}" y="${py.toFixed(1)}" text-anchor="middle" dominant-baseline="central" fill="${textColor}" font-family="JetBrains Mono" font-size="${fs}" font-weight="500">${valStr}</text>`;

      if (isHeap && node._y === 0) {
        const labelY = py - NODE_R - 8;
        nodes += `<text x="${px.toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="middle" fill="#9898a0" font-family="Syne" font-size="10">root</text>`;
      }

      if (isHeap && node._y >= 1) {
        const labelY = py + NODE_R + 13;
        const indexLabel = `i=${node._heapIdx !== undefined ? node._heapIdx : ''}`;
      }
    }

    draw(root);
    return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="min-width:${W}px">${edges}${nodes}</svg>`;
  }

  function renderTrie(root) {
    if (!root) return '';
    const nodes = [];
    const edges_arr = [];

    function collect(node, depth, parentId, pos_counter) {
      const id = nodes.length;
      nodes.push({ id, char: node.char, is_end: node.is_end, depth, parentId, x: 0, y: 0, subtreeSize: 0 });
      const myIdx = id;
      let size = 0;
      for (const ch of Object.keys(node.children).sort()) {
        collect(node.children[ch], depth + 1, myIdx, pos_counter);
        size++;
      }
      nodes[myIdx].subtreeSize = Math.max(size, 1);
      return myIdx;
    }

    collect(root, 0, null, { val: 0 });

    function calcSubtreeLeafCount(id) {
      const children = nodes.filter(n => n.parentId === id);
      if (children.length === 0) return 1;
      return children.reduce((s, c) => s + calcSubtreeLeafCount(c.id), 0);
    }

    function assignPositions(id, leftBound, rightBound) {
      const node = nodes[id];
      const children = nodes.filter(n => n.parentId === id);
      node.x = (leftBound + rightBound) / 2;
      node.y = node.depth;

      if (children.length > 0) {
        const totalLeaves = calcSubtreeLeafCount(id);
        let cur = leftBound;
        for (const c of children) {
          const cLeaves = calcSubtreeLeafCount(c.id);
          const cWidth = (rightBound - leftBound) * cLeaves / totalLeaves;
          assignPositions(c.id, cur, cur + cWidth);
          cur += cWidth;
        }
      }
    }

    const maxDepth = Math.max(...nodes.map(n => n.depth));
    const leafCount = nodes.filter(n => nodes.filter(c => c.parentId === n.id).length === 0).length;
    const hSpacing = Math.max(44, Math.min(72, 600 / Math.max(leafCount, 1)));
    const totalW = leafCount * hSpacing;
    const W = Math.max(600, totalW + 60);
    const H = (maxDepth + 1) * 70 + 60;

    assignPositions(0, 0, 1);

    function sx(x) { return x * W; }
    function sy(y) { return 40 + y * 70; }

    let svg_edges = '', svg_nodes = '';

    for (const node of nodes) {
      if (node.parentId !== null) {
        const parent = nodes[node.parentId];
        svg_edges += `<line x1="${sx(parent.x).toFixed(1)}" y1="${(sy(parent.y)+22).toFixed(1)}" x2="${sx(node.x).toFixed(1)}" y2="${(sy(node.y)-22).toFixed(1)}" stroke="#3a3a42" stroke-width="1.5"/>`;
        const mx = ((sx(parent.x)+sx(node.x))/2).toFixed(1);
        const my = ((sy(parent.y)+sy(node.y))/2).toFixed(1);
        svg_edges += `<text x="${mx}" y="${my}" text-anchor="middle" dominant-baseline="central" fill="#5a5a65" font-family="JetBrains Mono" font-size="10">${node.char}</text>`;
      }
    }

    for (const node of nodes) {
      if (node.id === 0) continue;
      const x = sx(node.x), y = sy(node.y);
      const fill = node.is_end ? '#c8f050' : '#252528';
      const stroke = node.is_end ? '#c8f050' : '#4a4a52';
      const textColor = node.is_end ? '#0e0e10' : '#e8e8ea';
      svg_nodes += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="18" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
      svg_nodes += `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" dominant-baseline="central" fill="${textColor}" font-family="JetBrains Mono" font-size="12" font-weight="500">${node.char}</text>`;
      if (node.is_end) {
        svg_nodes += `<text x="${x.toFixed(1)}" y="${(y+28).toFixed(1)}" text-anchor="middle" fill="#c8f050" font-family="Syne" font-size="9" opacity="0.7">end</text>`;
      }
    }

    const root_x = sx(nodes[0].x), root_y = sy(nodes[0].y);
    svg_nodes += `<circle cx="${root_x.toFixed(1)}" cy="${root_y.toFixed(1)}" r="14" fill="#1e1e21" stroke="#3a3a42" stroke-width="1.5" stroke-dasharray="3 2"/>`;
    svg_nodes += `<text x="${root_x.toFixed(1)}" y="${root_y.toFixed(1)}" text-anchor="middle" dominant-baseline="central" fill="#5a5a62" font-family="Syne" font-size="10">*</text>`;

    return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="min-width:${W}px">${svg_edges}${svg_nodes}</svg>`;
  }

  function render(entry) {
    const { tree_type, tree_data } = entry;
    if (!tree_data) return '<p style="color:#5a5a62;font-size:13px;padding:20px">No data</p>';
    if (tree_type === 'trie') return renderTrie(tree_data);
    return renderBST(tree_data, tree_type !== 'bst');
  }

  return { render };
})();
