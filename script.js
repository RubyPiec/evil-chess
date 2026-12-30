const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let squareSize = 75
let width = 8;
let height = 8;

let lastClickedSquare;
let lastReleasedSquare;
let lastClickedPiece;

let turnNumber = 1

let board = [
    ["R", "N", "B", "Q", "K", "B", "N", "R"],
    ["P", "P", "P", "P", "P", "P", "P", "P"],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    ["p", "p", "p", "p", "p", "p", "p", "p"],
    ["r", "n", "b", "q", "k", "b", "n", "r"]
]
let pieces = {
    "p": {
        "name": "",
        "path": "pawn",
        "texture": new Image()
    },
    "r": {
        "name": "R",
        "path": "rook",
        "texture": new Image()
    },
    "n": {
        "name": "N",
        "path": "knight",
        "texture": new Image()
    },
    "b": {
        "name": "B",
        "path": "bishop",
        "texture": new Image()
    },
    "k": {
        "name": "K",
        "path": "",
        "texture": new Image()
    },
    "q": {
        "name": "Q",
        "path": "",
        "texture": new Image()
    }
}
for([piece, data] of Object.entries(pieces)){
    if(data["path"] != ""){
        pieces[piece].texture.src = "textures/" + data["path"] + ".png"
    } else{
        pieces[piece].texture = null
    }
}


function isWhite(piece){
    return (piece != null ? piece.toLowerCase() == piece : false)
}

function init(){
    window.requestAnimationFrame(draw)
}

function draw(){
    let time = new Date()

    ctx.canvas.width = squareSize * width
    ctx.canvas.height = squareSize * height

    for(let square=0;square<width*height;square++){
        ctx.filter = 'invert(0)'
        // Generate square itself
        let x = square%width
        let y = Math.floor(square/width)
        if((x+y)%2==0){
            ctx.fillStyle = "lightgoldenrodyellow";
        } else{
            ctx.fillStyle = "brown";
        }
        if(JSON.stringify([x,y])==JSON.stringify(lastClickedSquare)&&holding){
            ctx.fillStyle = "yellow";
        } else if(JSON.stringify([x,y])==JSON.stringify(lastReleasedSquare)&&!holding){
            ctx.fillStyle = "yellow";
        }
        ctx.fillRect(squareSize*x, squareSize*y, squareSize, squareSize);

        // Generate piece
        let piece = board[y][x]
        if (piece != null){
            if(!isWhite(piece)){
                ctx.filter = 'invert(1)'
            }
            if(pieces[piece.toLowerCase()]["texture"]){
                try{
                    ctx.drawImage(pieces[piece.toLowerCase()]["texture"],squareSize*x+squareSize/2-24, squareSize*y+squareSize/2-24, 48, 48)
                } catch(err){
                    console.log(err)
                    ctx.font = "48px serif"
                    ctx.fillStyle = "red"
                    ctx.fillText(piece, squareSize*x+squareSize/2-24, squareSize*y+squareSize/2+24)
                }
            } else{
                ctx.font = "48px serif"
                ctx.fillStyle = "red"
                ctx.fillText(piece, squareSize*x+squareSize/2-24, squareSize*y+squareSize/2+24)
            }
        }

        // Add indicators while holding for allowed squares
        if(holding){
            if(allowedSquares.includes(JSON.stringify([x,y]))){
                ctx.beginPath()
                ctx.arc(squareSize*x+squareSize/2, squareSize*y+squareSize/2, squareSize/2*0.8, 0, Math.PI*2)
                ctx.fillStyle = "rgba(116, 116, 116, 0.2)"
                ctx.fill()
                ctx.stroke()
            }
        }
    }

    window.requestAnimationFrame(draw)
}

function coordsToSquare(coords){
    return [Math.floor((coords[0]-9)/squareSize), Math.floor((coords[1]-9)/squareSize)]
}

let holding = false
let allowedSquares = []

function isOccupied(x,y){
    return board[y][x]!=null
}

canvas.addEventListener('mousedown', function(event){
    holding = true
    allowedSquares = []

    const clickCoords = [event.clientX, event.clientY]
    lastClickedSquare = coordsToSquare(clickCoords)
    lastClickedPiece =  board[lastClickedSquare[1]][lastClickedSquare[0]]

    // determine allowed squares for this piece
    // Pawn
    if(lastClickedPiece.toLowerCase()=='p'){
        if(isWhite(lastClickedPiece)){
            if(lastClickedSquare[1]==6){
                // stringifying allows for comparing later
                if(!isOccupied(lastClickedSquare[0], lastClickedSquare[1]-2)){
                    allowedSquares.push(JSON.stringify([lastClickedSquare[0], lastClickedSquare[1]-2]))
                }
            }
            if(!isOccupied(lastClickedSquare[0], lastClickedSquare[1]-1)){
                allowedSquares.push(JSON.stringify([lastClickedSquare[0], lastClickedSquare[1]-1]))
            }
            for(let i of [-1, 1]){
                if(isOccupied(lastClickedSquare[0]+i,lastClickedSquare[1]-1)){
                    if(!isWhite(board[lastClickedSquare[1]-1][lastClickedSquare[0]+i])){
                        allowedSquares.push(JSON.stringify([lastClickedSquare[0]+i, lastClickedSquare[1]-1]))
                    }
                }
            }
        } else{
            if(lastClickedSquare[1]==1){
                if(!isOccupied(lastClickedSquare[0], lastClickedSquare[1]+2)){
                    allowedSquares.push(JSON.stringify([lastClickedSquare[0], lastClickedSquare[1]+2]))
                }
            }
            if(!isOccupied(lastClickedSquare[0], lastClickedSquare[1]+1)){
                allowedSquares.push(JSON.stringify([lastClickedSquare[0], lastClickedSquare[1]+1]))
            }
            for(let i of [-1, 1]){
                if(isOccupied(lastClickedSquare[0]+i,lastClickedSquare[1]+1)){
                    if(isWhite(board[lastClickedSquare[1]+1][lastClickedSquare[0]+i])){
                        allowedSquares.push(JSON.stringify([lastClickedSquare[0]+i, lastClickedSquare[1]+1]))
                    }
                }
            }
        }
    }

    // Knight
    if(lastClickedPiece.toLowerCase()=='n'){
        for(let i of [-2, -1, 1, 2]){
            // black magic honestly
            allowedSquares.push(JSON.stringify([lastClickedSquare[0]+i, lastClickedSquare[1]+3-Math.abs(i)]))
            allowedSquares.push(JSON.stringify([lastClickedSquare[0]-i, lastClickedSquare[1]-3+Math.abs(i)]))
        }
    }
})

canvas.addEventListener('mouseup', function(event){
    holding = false
    // drop piece if it is being held
    const clickCoords = [event.clientX, event.clientY]
    lastReleasedSquare = coordsToSquare(clickCoords)
    console.log(lastClickedSquare, lastReleasedSquare)

    board[lastClickedSquare[1]][lastClickedSquare[0]] = null
    board[lastReleasedSquare[1]][lastReleasedSquare[0]] = lastClickedPiece
})

init()