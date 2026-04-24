let array = [], steps = 0, comparisons = 0, isPaused = false;
const container = document.getElementById("array-container");
const statusText = document.getElementById("status-text");
const stepText = document.getElementById("step-count");
const compText = document.getElementById("comp-count");

async function sleep() {
    let speed = document.getElementById("speed").value;
    while (isPaused) await new Promise(r => setTimeout(r, 100));
    return new Promise(r => setTimeout(r, 1010 - speed));
}

function togglePause() {
    isPaused = !isPaused;
    document.getElementById("pause-btn").innerText = isPaused ? "Resume" : "Pause";
}

function resetMetrics() {
    steps = 0; comparisons = 0; isPaused = false;
    stepText.innerText = "0"; compText.innerText = "0";
    document.getElementById("challenge-container").style.display = "none";
}

function drawArray() {
    container.innerHTML = "";
    array.forEach(val => {
        const bar = document.createElement("div");
        bar.className = "bar";
        bar.style.height = `${Math.min(val * 3, 350)}px`;
        bar.innerText = val;
        container.appendChild(bar);
    });
}

function generateArray() {
    resetMetrics();
    array = Array.from({length: 15}, () => Math.floor(Math.random() * 90) + 10);
    drawArray();
    statusText.innerText = "New random dataset generated.";
}

function applyCustomArray() {
    const val = document.getElementById("customInput").value;
    if(!val) return;
    array = val.split(/[\s,]+/).map(n => parseInt(n.trim())).filter(n => !isNaN(n));
    resetMetrics(); drawArray();
    statusText.innerText = "Custom dataset applied.";
}

async function startBubbleSort() {
    resetMetrics(); let bars = document.getElementsByClassName("bar");
    for (let i = 0; i < array.length; i++) {
        for (let j = 0; j < array.length - i - 1; j++) {
            steps++; comparisons++; stepText.innerText = steps; compText.innerText = comparisons;
            bars[j].style.backgroundColor = "#f1c40f"; bars[j+1].style.backgroundColor = "#f1c40f";
            statusText.innerText = `Comparing ${array[j]} and ${array[j+1]}`;
            await sleep();
            if (array[j] > array[j+1]) {
                statusText.innerText = `${array[j]} > ${array[j+1]}, performing swap.`;
                [array[j], array[j+1]] = [array[j+1], array[j]];
                bars[j].style.height = `${array[j]*3}px`; bars[j].innerText = array[j];
                bars[j+1].style.height = `${array[j+1]*3}px`; bars[j+1].innerText = array[j+1];
            }
            bars[j].style.backgroundColor = "#3498db"; bars[j+1].style.backgroundColor = "#3498db";
        }
        bars[array.length-i-1].style.backgroundColor = "#2ecc71";
    }
    statusText.innerText = "Bubble Sort Complete!";
}

async function startSelectionSort() {
    resetMetrics(); let bars = document.getElementsByClassName("bar");
    for (let i = 0; i < array.length; i++) {
        let min = i; bars[i].style.backgroundColor = "#e74c3c";
        for (let j = i + 1; j < array.length; j++) {
            steps++; comparisons++; stepText.innerText = steps; compText.innerText = comparisons;
            bars[j].style.backgroundColor = "#f1c40f"; await sleep();
            if (array[j] < array[min]) {
                if(min !== i) bars[min].style.backgroundColor = "#3498db";
                min = j; bars[min].style.backgroundColor = "#e74c3c";
            } else bars[j].style.backgroundColor = "#3498db";
        }
        [array[i], array[min]] = [array[min], array[i]];
        bars[i].style.height = `${array[i]*3}px`; bars[i].innerText = array[i];
        bars[min].style.height = `${array[min]*3}px`; bars[min].innerText = array[min];
        bars[i].style.backgroundColor = "#2ecc71";
    }
    statusText.innerText = "Selection Sort Complete!";
}

async function startInsertionSort() {
    resetMetrics(); let bars = document.getElementsByClassName("bar");
    for (let i = 1; i < array.length; i++) {
        let key = array[i], j = i - 1;
        while (j >= 0 && array[j] > key) {
            steps++; comparisons++; stepText.innerText = steps; compText.innerText = comparisons;
            bars[j].style.backgroundColor = "#f1c40f"; await sleep();
            array[j+1] = array[j];
            bars[j+1].style.height = `${array[j+1]*3}px`; bars[j+1].innerText = array[j+1];
            bars[j].style.backgroundColor = "#3498db"; j--;
        }
        array[j+1] = key; bars[j+1].style.height = `${key*3}px`; bars[j+1].innerText = key;
        for(let k=0; k<=i; k++) bars[k].style.backgroundColor = "#2ecc71";
    }
    statusText.innerText = "Insertion Sort Complete!";
}

async function startMergeSort() { resetMetrics(); await mSort(0, array.length - 1); statusText.innerText = "Merge Sort Complete!"; }
async function mSort(l, r) {
    if (l >= r) return;
    let m = Math.floor((l+r)/2); await mSort(l, m); await mSort(m+1, r); await merge(l, m, r);
}
async function merge(l, m, r) {
    let bars = document.getElementsByClassName("bar");
    let left = array.slice(l, m + 1), right = array.slice(m + 1, r + 1);
    let i = 0, j = 0, k = l;
    while (i < left.length && j < right.length) {
        steps++; comparisons++; stepText.innerText = steps; await sleep();
        if (left[i] <= right[j]) array[k] = left[i++];
        else array[k] = right[j++];
        bars[k].style.height = `${array[k]*3}px`; bars[k].innerText = array[k];
        bars[k].style.backgroundColor = "#2ecc71"; k++;
    }
    while (i < left.length) { array[k] = left[i++]; bars[k].style.height = `${array[k]*3}px`; bars[k].innerText = array[k]; bars[k].style.backgroundColor = "#2ecc71"; k++; await sleep(); }
    while (j < right.length) { array[k] = right[j++]; bars[k].style.height = `${array[k]*3}px`; bars[k].innerText = array[k]; bars[k].style.backgroundColor = "#2ecc71"; k++; await sleep(); }
}

async function startQuickSort() { 
    resetMetrics(); await qSort(0, array.length - 1); 
    let bars = document.getElementsByClassName("bar"); for(let b of bars) b.style.backgroundColor = "#2ecc71";
    statusText.innerText = "Quick Sort Complete!";
}
async function qSort(s, e) {
    if (s >= e) return;
    let p = await partition(s, e); await Promise.all([qSort(s, p - 1), qSort(p + 1, e)]);
}
async function partition(s, e) {
    let bars = document.getElementsByClassName("bar"), pivot = array[e], pIdx = s;
    bars[e].style.backgroundColor = "#e74c3c";
    for (let i = s; i < e; i++) {
        steps++; comparisons++; stepText.innerText = steps; bars[i].style.backgroundColor = "#f1c40f"; await sleep();
        if (array[i] < pivot) {
            [array[i], array[pIdx]] = [array[pIdx], array[i]];
            bars[i].style.height = `${array[i]*3}px`; bars[i].innerText = array[i];
            bars[pIdx].style.height = `${array[pIdx]*3}px`; bars[pIdx].innerText = array[pIdx];
            pIdx++;
        }
        bars[i].style.backgroundColor = "#3498db";
    }
    [array[pIdx], array[e]] = [array[e], array[pIdx]];
    bars[pIdx].style.height = `${array[pIdx]*3}px`; bars[pIdx].innerText = array[pIdx];
    bars[e].style.height = `${array[e]*3}px`; bars[e].innerText = array[e];
    return pIdx;
}

function startChallenge() {
    const cont = document.getElementById("challenge-container"), q = document.getElementById("challenge-question"), opt = document.getElementById("challenge-options");
    const qs = [
        { q: "Which algorithm has O(n log n) average complexity?", o: ["Bubble Sort", "Merge Sort", "Selection Sort"], c: 1 },
        { q: "Which one is a 'Divide and Conquer' algorithm?", o: ["Insertion Sort", "Quick Sort", "Bubble Sort"], c: 1 }
    ];
    const s = qs[Math.floor(Math.random()*qs.length)];
    cont.style.display = "block"; q.innerText = s.q; opt.innerHTML = "";
    s.o.forEach((t, i) => {
        const b = document.createElement("button"); b.innerText = t; b.className = "btn-control"; b.style.margin = "5px";
        b.onclick = () => { alert(i === s.c ? "Correct! 🎉" : "Incorrect! ❌"); cont.style.display = "none"; };
        opt.appendChild(b);
    });
}
window.onload = generateArray;