const file=document.getElementById("file");
const audio=document.getElementById("audio");
const canvas=document.getElementById("canvas");
const soundToggle=document.getElementById("soundToggle");
const ctx=canvas.getContext("2d");

function resizeCanvas() {
    canvas.width=canvas.clientWidth;
    canvas.height=canvas.clientHeight;
}
window.addEventListener("resize",resizeCanvas);
resizeCanvas();


file.onchange=() => {
    if (!file.files.length) return;
    audio.src=URL.createObjectURL(file.files[0]);
}

let audioCtx;
let analyzer;
let data;
let gainNode;
let peaks=[];

const snowflakes=Array.from({length:70}, () => ({
    x:Math.random()*window.innerWidth,
    y:Math.random()*window.innerHeight,
    r:Math.random()*2.5 + 1,
    speed:Math.random()*1.2 + 0.4
}));


audio.onplay=() => {
    audio.muted=false;
    audio.volume=1;

    if (!audioCtx) {
        audioCtx=new AudioContext();

        const source=audioCtx.createMediaElementSource(audio);
        analyzer=audioCtx.createAnalyser();
        gainNode=audioCtx.createGain();
        gainNode.gain.value=soundToggle?(soundToggle.checked ? 1:0):1;
        source.connect(analyzer);
        source.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        analyzer.fftSize=512;
        analyzer.smoothingTimeConstant=0.82;
        data=new Uint8Array(analyzer.frequencyBinCount);
        peaks=new Array(data.length).fill(0);
        //console.log(data);
        draw();
    }
    audioCtx.resume();
    console.log("state:",audioCtx.state,"gain:",gainNode.gain.value,"sink:",audioCtx.sinkId);

};

if (soundToggle) {
    soundToggle.onchange=() =>{
        if (gainNode) {
            gainNode.gain.value=soundToggle.checked?1:0;
        }
    };
}

function draw() {
    analyzer.getByteFrequencyData(data);
    ctx.fillStyle = "rgba(10, 10, 15, 0.25)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const centerY = canvas.height / 2;


    const activeBins = Math.floor(data.length * 0.75);
    const barWidth = canvas.width / activeBins;
    for (let i = 0; i < activeBins; i++) {
        //const height=(data[i]/225)*canvas.height;
        //ctx.fillRect(i*barWidth,canvas.height-height,barWidth - 0,height);
        const halfHeight = (data[i] / 255) * centerY;
        peaks[i] = halfHeight > peaks[i] ? halfHeight : Math.max(0, peaks[i] - 1.5);

        const festiveColors=["#ff2a55","#00e676","#ffd700"];
        const barColor=festiveColors[i % 3];
        ctx.fillStyle =barColor;
        ctx.shadowBlur=8;
        ctx.shadowColor=barColor;


        ctx.beginPath();
        ctx.roundRect(i*barWidth,centerY - halfHeight,Math.max(1,barWidth - 2),Math.max(2,halfHeight*2),6);
        ctx.fill();


        ctx.fillStyle = "#ffffff";
        ctx.shadowBlur = 0;
        ctx.fillRect(i * barWidth, centerY - peaks[i] - 3, barWidth - 2, 2);
        ctx.fillRect(i * barWidth, centerY + peaks[i] + 1, barWidth - 2, 2);        
    }

    ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(canvas.width, centerY);
    ctx.stroke();

    //ctx.restore();
const bassBoost = (data[2] / 255) * 3.5;
ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
ctx.shadowBlur = 0;
for (const flake of snowflakes) {
    flake.y += flake.speed + bassBoost;
    flake.x += Math.sin(flake.y * 0.02) * 0.5;
    if (flake.y > canvas.height) {
        flake.y = 0;
        flake.x = Math.random() * canvas.width;
    }
    ctx.beginPath();
    ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
    ctx.fill();
}
    
    requestAnimationFrame(draw);
}

