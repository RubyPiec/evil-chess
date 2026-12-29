const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let squareSize = 75
let width = 8;
let height = 8;

let lastClickedSquare;

function init(){
    window.requestAnimationFrame(draw)
}

let board = [
    ["R", "B", "N", "Q", "K", "N", "B", "R"],
    ["P", "P", "P", "P", "P", "P", "P", "P"],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    ["p", "p", "p", "p", "p", "p", "p", "p"],
    ["r", "b", "n", "q", "k", "n", "b", "r"]
]
function draw(){
    let time = new Date()

    ctx.canvas.width = squareSize * width
    ctx.canvas.height = squareSize * height

    for(let square=0;square<width*height;square++){
        let x = square%width
        let y = Math.floor(square/width)
        if((x+y)%2==0){
            ctx.fillStyle = "lightgoldenrodyellow";
        } else{
            ctx.fillStyle = "brown";
        }
        if(JSON.stringify([x,y])==JSON.stringify(lastClickedSquare)){
            ctx.fillStyle = "yellow";
        }
        ctx.fillRect(squareSize*x, squareSize*y, squareSize, squareSize);
        ctx.font = "48px serif"
        ctx.fillStyle = "red"
        ctx.fillText(board[y][x], squareSize*x+squareSize/2-24, squareSize*y+squareSize/2+24)
    }

    window.requestAnimationFrame(draw)
}

canvas.addEventListener('click', function(event){
    const clickCoords = [event.clientX, event.clientY]
    lastClickedSquare = [Math.floor((clickCoords[0]-9)/squareSize), Math.floor((clickCoords[1]-9)/squareSize)]
})

init()