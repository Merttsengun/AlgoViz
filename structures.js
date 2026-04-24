// --- VARIABLES ---
const container = document.getElementById("structure-container");
const statusText = document.getElementById("status-text");
const inputVal = document.getElementById("inputValue");

let currentMode = 'list'; 
let listData = []; 
let delay = 600;

function sleep(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }
function clearContainer() { container.innerHTML = ""; }

// --- MODULE SWITCHER ---
function switchMode(mode) {
    currentMode = mode;
    document.querySelectorAll('.btn-mode').forEach(btn => btn.classList.remove('active'));
    document.getElementById(`btn-${mode}`).classList.add("active");
    
    const typeGroup = document.getElementById("list-type-group");
    if(typeGroup) typeGroup.style.visibility = (mode === 'list') ? "visible" : "hidden";

    listData = [];
    avl.root = null;
    clearContainer();
    statusText.innerText = `${mode.toUpperCase()} mode activated.`;
}

// --- LINEAR VISUALIZATION (LIST, STACK, QUEUE) ---
async function drawList(highlightIndex = -1, colorClass = "highlight") {
    clearContainer();
    if (listData.length === 0) {
        container.innerHTML = "<p style='color:#aaa; margin:auto;'>The structure is empty.</p>";
        return;
    }

    const listType = document.getElementById("listType").value;

    for (let i = 0; i < listData.length; i++) {
        const nodeGroup = document.createElement("div");
        nodeGroup.className = "list-node";

        // Dynamic Labels for Stack/Queue
        const label = document.createElement("div");
        label.style.fontSize = "11px"; label.style.fontWeight = "bold"; label.style.textAlign = "center";
        
        if (currentMode === 'stack' && i === listData.length - 1) label.innerText = "TOP";
        if (currentMode === 'queue' && i === 0) label.innerText = "FRONT";
        if (currentMode === 'queue' && i === listData.length - 1 && listData.length > 1) label.innerText = "REAR";
        
        nodeGroup.appendChild(label);

        const nodeCircle = document.createElement("div");
        nodeCircle.className = "node-content";
        nodeCircle.innerText = listData[i];
        if (i === highlightIndex) nodeCircle.classList.add(colorClass);
        nodeGroup.appendChild(nodeCircle);

        // Arrow Logic
        const arrow = document.createElement("div");
        arrow.className = "node-arrow";
        
        if (currentMode === 'list') {
            if (listType === "doubly") arrow.innerHTML = "&harr;";
            else if (listType === "circular" && i === listData.length - 1) arrow.innerHTML = "&rarr; ↩";
            else arrow.innerHTML = "&rarr;";
            
            if (i === listData.length - 1 && listType !== "circular") {
                arrow.innerHTML = "<small style='font-size:11px; margin-left:5px;'>NULL</small>";
            }
        } else {
            arrow.innerHTML = i < listData.length - 1 ? "&rarr;" : "";
        }

        nodeGroup.appendChild(arrow);
        container.appendChild(nodeGroup);
    }
}

// --- AVL TREE LOGIC ---
class Node {
    constructor(val) { this.value = val; this.left = null; this.right = null; this.height = 1; }
}
class AVLTree {
    constructor() { this.root = null; }
    getHeight(n) { return n ? n.height : 0; }
    getBalance(n) { return n ? this.getHeight(n.left) - this.getHeight(n.right) : 0; }

    rightRotate(y) {
        statusText.innerText = `Imbalance: Performing RIGHT Rotation at node ${y.value}`;
        let x = y.left; let T2 = x.right; x.right = y; y.left = T2;
        y.height = Math.max(this.getHeight(y.left), this.getHeight(y.right)) + 1;
        x.height = Math.max(this.getHeight(x.left), this.getHeight(x.right)) + 1;
        return x;
    }
    leftRotate(x) {
        statusText.innerText = `Imbalance: Performing LEFT Rotation at node ${x.value}`;
        let y = x.right; let T2 = y.left; y.left = x; x.right = T2;
        x.height = Math.max(this.getHeight(x.left), this.getHeight(x.right)) + 1;
        y.height = Math.max(this.getHeight(y.left), this.getHeight(y.right)) + 1;
        return y;
    }

    insert(node, val) {
        if (!node) return new Node(val);
        if (val < node.value) node.left = this.insert(node.left, val);
        else if (val > node.value) node.right = this.insert(node.right, val);
        else return node;
        node.height = 1 + Math.max(this.getHeight(node.left), this.getHeight(node.right));
        let b = this.getBalance(node);
        if (b > 1 && val < node.left.value) return this.rightRotate(node);
        if (b < -1 && val > node.right.value) return this.leftRotate(node);
        if (b > 1 && val > node.left.value) { node.left = this.leftRotate(node.left); return this.rightRotate(node); }
        if (b < -1 && val < node.right.value) { node.right = this.rightRotate(node.right); return this.leftRotate(node); }
        return node;
    }

    delete(node, val) {
        if (!node) return node;
        if (val < node.value) node.left = this.delete(node.left, val);
        else if (val > node.value) node.right = this.delete(node.right, val);
        else {
            if (!node.left || !node.right) { let temp = node.left ? node.left : node.right; node = temp ? temp : null; }
            else { let temp = this.getMin(node.right); node.value = temp.value; node.right = this.delete(node.right, temp.value); }
        }
        if (!node) return node;
        node.height = 1 + Math.max(this.getHeight(node.left), this.getHeight(node.right));
        let b = this.getBalance(node);
        if (b > 1 && this.getBalance(node.left) >= 0) return this.rightRotate(node);
        if (b > 1 && this.getBalance(node.left) < 0) { node.left = this.leftRotate(node.left); return this.rightRotate(node); }
        if (b < -1 && this.getBalance(node.right) <= 0) return this.leftRotate(node);
        if (b < -1 && this.getBalance(node.right) > 0) { node.right = this.rightRotate(node.right); return this.leftRotate(node); }
        return node;
    }
    getMin(n) { while (n.left) n = n.left; return n; }
    
    async search(node, val) {
        if (!node) { statusText.innerText = "Value not found."; return; }
        const el = document.getElementById("tree-node-" + node.value);
        if(el) el.classList.add("highlight"); await sleep(delay);
        if (val === node.value) { statusText.innerText = "Target found: " + val; if(el){ el.classList.remove("highlight"); el.classList.add("found"); } return; }
        if(el) el.classList.remove("highlight");
        val < node.value ? await this.search(node.left, val) : await this.search(node.right, val);
    }
}
let avl = new AVLTree();

function drawTree() {
    clearContainer(); if (!avl.root) return;
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.classList.add("tree-lines"); container.appendChild(svg);
    const drawNodeUI = (node, x, y, off) => {
        if (!node) return;
        const div = document.createElement("div"); div.className = "tree-node"; div.id = "tree-node-" + node.value; div.innerText = node.value; div.style.left = (x - 25) + "px"; div.style.top = (y - 25) + "px";
        const circle = document.createElement("div"); circle.className = "node-content"; circle.innerText = node.value; div.appendChild(circle); container.appendChild(div);
        if (node.left) { drawLine(x, y, x - off, y + 70, svg); drawNodeUI(node.left, x - off, y + 70, off / 1.8); }
        if (node.right) { drawLine(x, y, x + off, y + 70, svg); drawNodeUI(node.right, x + off, y + 70, off / 1.8); }
    };
    const drawLine = (x1, y1, x2, y2, s) => {
        const l = document.createElementNS("http://www.w3.org/2000/svg", "line"); l.setAttribute("x1", x1); l.setAttribute("y1", y1); l.setAttribute("x2", x2); l.setAttribute("y2", y2); l.classList.add("connection-line"); s.appendChild(l);
    };
    drawNodeUI(avl.root, container.clientWidth / 2, 40, container.clientWidth / 4);
}

// --- CONTROLS ---

async function generateRandomStructure() {
    resetStructure();
    const count = 5 - Math.floor(Math.random() * 3);
    statusText.innerText = `Generating ${count} random elements...`;

    for (let i = 0; i < count; i++) {
        const val = Math.floor(Math.random() * 90) + 10;
        if (currentMode === 'tree') avl.root = avl.insert(avl.root, val);
        else listData.push(val);
    }
    currentMode === 'tree' ? drawTree() : await drawList();
    statusText.innerText = `Random ${currentMode} generated successfully.`;
}

async function insertNode() {
    const val = parseInt(inputVal.value); if (isNaN(val)) return;
    if (currentMode !== 'tree') { listData.push(val); await drawList(listData.length - 1); await sleep(400); await drawList(); }
    else { avl.root = avl.insert(avl.root, val); drawTree(); }
    inputVal.value = "";
}

async function deleteNode() {
    const val = parseInt(inputVal.value);
    if (currentMode === 'stack' && listData.length > 0) { await drawList(listData.length - 1, "found"); await sleep(500); listData.pop(); }
    else if (currentMode === 'queue' && listData.length > 0) { await drawList(0, "found"); await sleep(500); listData.shift(); }
    else if (currentMode === 'list' && !isNaN(val)) { const i = listData.indexOf(val); if(i>-1){ await drawList(i, "found"); await sleep(500); listData.splice(i, 1); } }
    else if (currentMode === 'tree' && !isNaN(val)) { avl.root = avl.delete(avl.root, val); drawTree(); }
    if (currentMode !== 'tree') await drawList(); else drawTree();
    inputVal.value = "";
}

async function searchNode() {
    const val = parseInt(inputVal.value); if (isNaN(val)) return;
    if (currentMode !== 'tree') {
        for (let i = 0; i < listData.length; i++) { await drawList(i); await sleep(300); if (listData[i] === val) { await drawList(i, "found"); return; } }
        statusText.innerText = "Not found.";
    } else { drawTree(); await avl.search(avl.root, val); }
}

function resetStructure() { listData = []; avl.root = null; clearContainer(); statusText.innerText = "Structure reset."; }
window.onload = () => switchMode('list');