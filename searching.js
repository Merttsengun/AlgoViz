let array = [];
const container = document.getElementById("searching-container");
const statusText = document.getElementById("status-text");

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function drawSearchArray(highlightIdx = -1, foundIdx = -1) {
    container.innerHTML = "";
    array.forEach((val, i) => {
        const box = document.createElement("div");
        box.className = "node-content";
        box.style.borderRadius = "8px";
        box.innerText = val;
        if (i === highlightIdx) { box.classList.add("highlight"); }
        if (i === foundIdx) { box.classList.add("found"); }
        container.appendChild(box);
    });
}

function generateRandomSearch() {
    array = Array.from({length: 12}, () => Math.floor(Math.random() * 90) + 10).sort((a,b) => a-b);
    drawSearchArray(); statusText.innerText = "Random sorted array generated.";
}

function setSearchArray() {
    const input = document.getElementById("arrayInput").value;
    if(!input.trim()) return;
    array = input.split(/[\s,]+/).map(n => parseInt(n.trim())).filter(n => !isNaN(n));
    drawSearchArray(); statusText.innerText = "Custom array set. Note: Binary Search will auto-sort.";
}

async function startLinearSearch() {
    const target = parseInt(document.getElementById("searchValue").value);
    if(isNaN(target)) return;
    for (let i = 0; i < array.length; i++) {
        drawSearchArray(i); statusText.innerText = `Checking index ${i}: ${array[i]}`;
        await sleep(600);
        if (array[i] === target) {
            drawSearchArray(-1, i); statusText.innerText = `Target found at index ${i}!`;
            return;
        }
    }
    statusText.innerText = "Value not found in array.";
}

async function startBinarySearch() {
    const target = parseInt(document.getElementById("searchValue").value);
    if(isNaN(target)) return;
    array.sort((a,b) => a-b); drawSearchArray(); statusText.innerText = "Sorting array for Binary Search...";
    await sleep(800);
    let left = 0, right = array.length - 1;
    while (left <= right) {
        let mid = Math.floor((left + right) / 2);
        drawSearchArray(mid); statusText.innerText = `Checking middle index ${mid}: ${array[mid]}`;
        await sleep(800);
        if (array[mid] === target) {
            drawSearchArray(-1, mid); statusText.innerText = `Target found at index ${mid}!`;
            return;
        }
        if (array[mid] < target) { statusText.innerText = `${target} > ${array[mid]}, searching RIGHT half.`; left = mid + 1; }
        else { statusText.innerText = `${target} < ${array[mid]}, searching LEFT half.`; right = mid - 1; }
        await sleep(500);
    }
    statusText.innerText = "Value not found.";
}

window.onload = generateRandomSearch;