const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let squareSize = 75
let imageSize = 48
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
        "path": "king",
        "texture": new Image()
    },
    "q": {
        "name": "Q",
        "path": "queen",
        "texture": new Image()
    },
    "a": {
        "name": "A",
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

let moveHistory = []


function isWhite(piece){
    return (piece != null ? piece.toLowerCase() == piece : false)
}

function init(){
    window.requestAnimationFrame(draw)
}

function draw(){
    let time = new Date()

    ctx.canvas.width = squareSize * width + 350
    ctx.canvas.height = squareSize * height

    ctx.fillStyle="rgba(0,0,0,0.5)"
    ctx.fillRect(squareSize*width+50, 0, 300, squareSize*height)

    ctx.font = "24px sans-serif"
    ctx.fillStyle="white"
    for(let i=1;i<=(moveHistory.length+1)/2;i++){
        ctx.fillText(String(i), squareSize*width+55, 5+24*i)
    }
    ctx.font = "24px serif"
    for(i in moveHistory){
        ctx.fillText(moveHistory[i], squareSize*width+155+100*(i%2), 29+24*Math.floor(i/2))
    }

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
                    ctx.drawImage(pieces[piece.toLowerCase()]["texture"],squareSize*x+squareSize/2-imageSize/2, squareSize*y+squareSize/2-imageSize/2, imageSize, imageSize)
                } catch(err){
                    console.log(err)
                    ctx.font = imageSize+"px serif"
                    ctx.fillStyle = "red"
                    ctx.fillText(piece, squareSize*x+squareSize/2-imageSize/2, squareSize*y+squareSize/2+imageSize/2)
                }
            } else{
                ctx.font = imageSize+"px serif"
                ctx.fillStyle = "red"
                ctx.fillText(piece, squareSize*x+squareSize/2-imageSize/2, squareSize*y+squareSize/2+imageSize/2)
            }
        }

        // Add indicators while holding for allowed squares
        if(holding && lastClickedPiece){
            if(!isWhite(lastClickedPiece)){
                ctx.filter = 'invert(1)'
            }
            ctx.drawImage(pieces[lastClickedPiece.toLowerCase()]["texture"], mousePos[0]-imageSize/2, mousePos[1]-imageSize/2)
            ctx.filter = 'invert(0)'
            if(allowedSquares.includes(JSON.stringify([x,y]))){
                ctx.beginPath()
                ctx.arc(squareSize*x+squareSize/2, squareSize*y+squareSize/2, squareSize/2*0.8, 0, Math.PI*2)
                ctx.fillStyle = "rgba(116, 116, 116, 0.2)"
                ctx.fill()
                ctx.stroke()
            }
        }
    }

    ctx.filter = 'invert(0)'

    // Add promotion popup if promoting is being attempted
    if(isPromoting){
        let anchorY = squareSize*(height-5);
        ctx.fillStyle = "rgba(255, 232, 104, 0.8)"
        if(isPromoting[1]==0){
            anchorY = squareSize*0.5
        }
        ctx.fillRect((isPromoting[0]+1.5)*squareSize,anchorY,squareSize*1.5,squareSize*(promotionPieces.length+0.5))
        if(isPromoting[1]==7){
            ctx.filter = 'invert(1)'
        }
        let index = 0
        initialHitbox = [(isPromoting[0]+1.5+1.5/2)*squareSize-imageSize/2, anchorY+squareSize*0.25]
        for(piece of promotionPieces){
            ctx.drawImage(pieces[piece]["texture"],initialHitbox[0], initialHitbox[1]+squareSize*index, imageSize, imageSize)
            index++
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
    if(y >= height || x >= width || y < 0 || x < 0){
        return
    }
    return board[y][x]!=null
}

function addAllow(x,y,ogCoords, boolAdd){

    let ogPiece = board[ogCoords[1]][ogCoords[0]]

    if(boolAdd){
        if(turnNumber%2==0&&isWhite(ogPiece) || turnNumber%2==1&&!isWhite(ogPiece)){
            return
        }
    }

    if(y >= height || x >= width || y < 0 || x < 0){
        return
    }

    let oldPieceThere = board[y][x]
    let isCheck = false
    let kingPos;
    if(boolAdd){
        board[y][x] = ogPiece
        board[ogCoords[1]][ogCoords[0]] = null
        for(n in board){
            for(m in board[n]){
                if(board[n][m]==(isWhite(ogPiece) ? "k" : "K")){
                    kingPos = [Number(m), Number(n)]
                }
            }
        }
        if(isWhite(ogPiece)){
            // check if white king is in check by literally just bruteforcing every single possible move black could make
            // this is actually the worst thing of all time oh my god
            for(n in board){
                for(m in board[n]){
                    if(!isWhite(board[n][m]) && board[n][m] != null){
                        let legalMoves = addMoves([Number(m),Number(n)], false)
                        if(legalMoves.includes(JSON.stringify(kingPos))){
                            console.log("CHECK!", JSON.stringify(kingPos))
                            isCheck = true
                        }
                    }
                }
            }
        } else{
            for(n in board){
                for(m in board[n]){
                    if(isWhite(board[n][m]) && board[n][m] != null){
                        let legalMoves = addMoves([Number(m),Number(n)], false)
                        if(legalMoves.includes(JSON.stringify(kingPos))){
                            console.log("CHECK!", JSON.stringify(kingPos))
                            isCheck = true
                        }
                    }
                }
            }
        }
        board[ogCoords[1]][ogCoords[0]] = ogPiece
        board[y][x] = oldPieceThere
    }    

    if(isCheck){
        return
    }

    if(!isWhite(ogPiece)==isWhite(board[y][x]) || board[y][x]==null){
        if(boolAdd){
            allowedSquares.push(JSON.stringify([x,y])) // stringifying allows for comparing later
        } else{
            tempAllowedSquares.push(JSON.stringify([x,y]))
        }
    }
}

let hasKingMoved = [false, false] // [black, white]
let tempAllowedSquares = []

canvas.addEventListener('mousedown', function(event){
    holding = true
    let clickCoords = [event.clientX, event.clientY]
    //promote logic
    if(isPromoting){
        let selectionNumber = Math.floor((clickCoords[1]-initialHitbox[1])/squareSize)
        if(promotionPieces[selectionNumber] && clickCoords[0] > initialHitbox[0] && clickCoords[0] < (initialHitbox[0] + imageSize)){
            if(isPromoting[1]==0){
                board[isPromoting[1]][isPromoting[0]] = promotionPieces[selectionNumber]
            } else{
                board[isPromoting[1]][isPromoting[0]] = promotionPieces[selectionNumber].toUpperCase()
            }
            isPromoting = false
        }
        return
    }
    addMoves(coordsToSquare([event.clientX, event.clientY]), true)
})

function addMoves(clickCoords, boolAdd){
    if(boolAdd){
        allowedSquares = []
    }
    tempAllowedSquares = []

    let actualLastClickedPiece = lastClickedPiece
    let actualLastClickedSquare = lastClickedSquare

    lastClickedSquare = clickCoords
    lastClickedPiece  = board[lastClickedSquare[1]][lastClickedSquare[0]]

    if(!lastClickedPiece){
        return
    }

    // determine allowed squares for this piece
    // Pawn
    if(lastClickedPiece.toLowerCase()=='p'){
        if(isWhite(lastClickedPiece)){
            if(!isOccupied(lastClickedSquare[0], lastClickedSquare[1]-1)){
                if(lastClickedSquare[1]==6){
                    if(!isOccupied(lastClickedSquare[0], lastClickedSquare[1]-2)){
                        addAllow(lastClickedSquare[0], lastClickedSquare[1]-2, lastClickedSquare, boolAdd)
                    }
                }
                addAllow(lastClickedSquare[0], lastClickedSquare[1]-1, lastClickedSquare, boolAdd)
            }
            for(let i of [-1, 1]){
                if(isOccupied(lastClickedSquare[0]+i,lastClickedSquare[1]-1)){
                    addAllow(lastClickedSquare[0]+i, lastClickedSquare[1]-1, lastClickedSquare, boolAdd)
                }
            }

            // En passant
            if(moveHistory.length>0){
                if(moveHistory.at(-1).length == 2 && moveHistory.at(-1).at(1) == '5' && lastClickedSquare[1] == 3 && !moveHistory.includes(moveHistory.at(-1).at(0)+'6')){ // verifies that this it's a just moved piece and both pieces are on row 5 
                    if(moveHistory.at(-1).at(0).charCodeAt(0) - 97 - lastClickedSquare[0] == 1){ //why am i coding like this omfg
                        addAllow(lastClickedSquare[0]+1, lastClickedSquare[1]-1, lastClickedSquare, boolAdd)
                    }
                    if(moveHistory.at(-1).at(0).charCodeAt(0) - 97 - lastClickedSquare[0] == -1){
                        addAllow(lastClickedSquare[0]-1, lastClickedSquare[1]-1, lastClickedSquare, boolAdd)
                    }
                }
            }
        } else{
            if(!isOccupied(lastClickedSquare[0], lastClickedSquare[1]+1)){
                if(lastClickedSquare[1]==1){
                    if(!isOccupied(lastClickedSquare[0], lastClickedSquare[1]+2)){
                        addAllow(lastClickedSquare[0], lastClickedSquare[1]+2, lastClickedSquare, boolAdd)
                    }
                }
                addAllow(lastClickedSquare[0], lastClickedSquare[1]+1, lastClickedSquare, boolAdd)
            }
            for(let i of [-1, 1]){
                if(isOccupied(lastClickedSquare[0]+i,lastClickedSquare[1]+1)){
                    addAllow(lastClickedSquare[0]+i, lastClickedSquare[1]+1, lastClickedSquare, boolAdd)
                }
            }

            // En passant
            if(moveHistory.length>0){
                if(moveHistory.at(-1).length == 2 && moveHistory.at(-1).at(1) == '4' && lastClickedSquare[1] == 4 && !moveHistory.includes(moveHistory.at(-1).at(0)+'6')){ // verifies that this it's a just moved piece and both pieces are on row 5 
                    if(moveHistory.at(-1).at(0).charCodeAt(0) - 97 - lastClickedSquare[0] == 1){
                        addAllow(lastClickedSquare[0]+1, lastClickedSquare[1]+1, lastClickedSquare, boolAdd)
                    }
                    if(moveHistory.at(-1).at(0).charCodeAt(0) - 97 - lastClickedSquare[0] == -1){
                        addAllow(lastClickedSquare[0]-1, lastClickedSquare[1]+1, lastClickedSquare, boolAdd)
                    }
                }
            }
        }
    }

    // Knight
    if(lastClickedPiece.toLowerCase()=='n'){
        for(let i of [-2, -1, 1, 2]){
            // black magic honestly
            addAllow(lastClickedSquare[0]+i, lastClickedSquare[1]+3-Math.abs(i), lastClickedSquare, boolAdd)
            addAllow(lastClickedSquare[0]-i, lastClickedSquare[1]-3+Math.abs(i), lastClickedSquare, boolAdd)
        }
    }

    // Bishop (or queen)
    if(lastClickedPiece.toLowerCase()=='b' || lastClickedPiece.toLowerCase()=='q'){
        let hasStopped = [false, false, false, false]
        for(let i=1;i<=7;i++){
            if(!hasStopped[0]){
                addAllow(lastClickedSquare[0]+i, lastClickedSquare[1]+i, lastClickedSquare, boolAdd)
                if(isOccupied(lastClickedSquare[0]+i, lastClickedSquare[1]+i)){
                    hasStopped[0] = true
                }
            }
            if(!hasStopped[1]){
                addAllow(lastClickedSquare[0]-i, lastClickedSquare[1]+i, lastClickedSquare, boolAdd)
                if(isOccupied(lastClickedSquare[0]-i, lastClickedSquare[1]+i)){
                    hasStopped[1] = true
                }
            }
            if(!hasStopped[2]){
                addAllow(lastClickedSquare[0]+i, lastClickedSquare[1]-i, lastClickedSquare, boolAdd)
                if(isOccupied(lastClickedSquare[0]+i, lastClickedSquare[1]-i)){
                    hasStopped[2] = true
                }
            }
            if(!hasStopped[3]){
                addAllow(lastClickedSquare[0]-i, lastClickedSquare[1]-i, lastClickedSquare, boolAdd)
                if(isOccupied(lastClickedSquare[0]-i, lastClickedSquare[1]-i)){
                    hasStopped[3] = true
                }
            }
        }
    }

    // Rook (or queen)
    if(lastClickedPiece.toLowerCase()=='r' || lastClickedPiece.toLowerCase()=='q'){
        let hasStopped = [false, false, false, false]
        for(let i=1;i<=7;i++){
            if(!hasStopped[0]){
                addAllow(lastClickedSquare[0], lastClickedSquare[1]+i, lastClickedSquare, boolAdd)
                if(isOccupied(lastClickedSquare[0], lastClickedSquare[1]+i)){
                    hasStopped[0] = true
                }
            }
            if(!hasStopped[1]){
                addAllow(lastClickedSquare[0], lastClickedSquare[1]-i, lastClickedSquare, boolAdd)
                if(isOccupied(lastClickedSquare[0], lastClickedSquare[1]-i)){
                    hasStopped[1] = true
                }
            }
            if(!hasStopped[2]){
                addAllow(lastClickedSquare[0]+i, lastClickedSquare[1], lastClickedSquare, boolAdd)
                if(isOccupied(lastClickedSquare[0]+i, lastClickedSquare[1])){
                    hasStopped[2] = true
                }
            }
            if(!hasStopped[3]){
                addAllow(lastClickedSquare[0]-i, lastClickedSquare[1], lastClickedSquare, boolAdd)
                if(isOccupied(lastClickedSquare[0]-i, lastClickedSquare[1])){
                    hasStopped[3] = true
                }
            }
        }
    }

    // King
    if(lastClickedPiece.toLowerCase()=='k'){
        for(let i=0; i<9; i++){
            addAllow(lastClickedSquare[0]+i%3-1, Math.floor(lastClickedSquare[1]+i/3)-1, lastClickedSquare, boolAdd)
        }

        //Castling
        if(board[lastClickedSquare[1]][(lastClickedSquare[0] - 4)]){
            if(!hasKingMoved[isWhite(lastClickedPiece)] && !isOccupied(lastClickedSquare[0]-1, lastClickedSquare[1]) && !isOccupied(lastClickedSquare[0]-2, lastClickedSquare[1]) && !isOccupied(lastClickedSquare[0]-3, lastClickedSquare[1]) && board[lastClickedSquare[1]][lastClickedSquare[0]-4].toLowerCase()=="r"&& ((isWhite(lastClickedPiece) && (!moveHistory.includes('Ra1') && !moveHistory.includes('Rxa1'))) ||  (!isWhite(lastClickedPiece) && (!moveHistory.includes('Ra8') && !moveHistory.includes('Rxa8'))))){
                if(allowedSquares.includes(JSON.stringify([lastClickedSquare[0]-1, lastClickedSquare[1]]))){
                    addAllow(lastClickedSquare[0]-2, lastClickedSquare[1], lastClickedSquare, boolAdd)
                }
            }
        }
        if(board[lastClickedSquare[1]][(lastClickedSquare[0] + 3)]){
            if(!hasKingMoved[isWhite(lastClickedPiece)] && !isOccupied(lastClickedSquare[0]+1, lastClickedSquare[1]) && !isOccupied(lastClickedSquare[0]+2, lastClickedSquare[1]) && board[lastClickedSquare[1]][lastClickedSquare[0]+3].toLowerCase()=="r" && ((isWhite(lastClickedPiece) && (!moveHistory.includes('Rh1') && !moveHistory.includes('Rxh1'))) ||  (!isWhite(lastClickedPiece) && (!moveHistory.includes('Rh8') && !moveHistory.includes('Rxh8'))))){
                if(allowedSquares.includes(JSON.stringify([lastClickedSquare[0]+1, lastClickedSquare[1]]))){
                    addAllow(lastClickedSquare[0]+2, lastClickedSquare[1], lastClickedSquare, boolAdd)
                }
            }
        }
    }

    if(!boolAdd){
        lastClickedSquare = actualLastClickedSquare
        lastClickedPiece = actualLastClickedPiece
        return tempAllowedSquares
    }
}

let isPromoting = false
let initialHitbox = [] //[startX, startY], for the first option. end position can be found by adding imagesize to both values
let promotionPieces = ["q", "r", "b", "n"]

canvas.addEventListener('mouseup', function(event){
    holding = false

    // drop piece if it is being held
    const clickCoords = [event.clientX, event.clientY]
    lastReleasedSquare = coordsToSquare(clickCoords)
    // console.log(lastClickedSquare, lastReleasedSquare)

    if(JSON.stringify(lastClickedSquare)!=JSON.stringify(lastReleasedSquare) && allowedSquares.includes(JSON.stringify(lastReleasedSquare))){
        let wasCapture = (board[lastReleasedSquare[1]][lastReleasedSquare[0]] != null)
        
        // en passant logic
        if(lastClickedPiece.toLowerCase() == 'p'){
            if(lastClickedSquare[0]!=lastReleasedSquare[0] && !isOccupied(lastReleasedSquare[0], lastReleasedSquare[1])){
                wasCapture = true
                if(isWhite(lastClickedPiece)){
                    board[lastReleasedSquare[1]+1][lastReleasedSquare[0]] = null
                } else{
                    board[lastReleasedSquare[1]-1][lastReleasedSquare[0]] = null
                }
            }
        }

        board[lastClickedSquare[1]][lastClickedSquare[0]] = null
        board[lastReleasedSquare[1]][lastReleasedSquare[0]] = lastClickedPiece

        let move = pieces[lastClickedPiece.toLowerCase()]["name"] + (wasCapture ? (lastClickedPiece.toLowerCase() == 'p' ? (String.fromCharCode(97+lastClickedSquare[0]) + "x") : "x") : '') + String.fromCharCode(97+lastReleasedSquare[0]) + (8-lastReleasedSquare[1])

        // castling logic
        if(lastClickedPiece.toLowerCase()=='k'){
            hasKingMoved[isWhite(lastClickedPiece)] = true
            if(Math.abs(lastReleasedSquare[0]-lastClickedSquare[0])>1){ // If this move is a castle
                moveHistory.pop()
                if(board[lastReleasedSquare[1]][lastReleasedSquare[0]+1] != null){ // If it's a kingside castle
                    board[lastReleasedSquare[1]][lastReleasedSquare[0]+1] = null
                    if(isWhite(lastClickedPiece)){
                        board[lastReleasedSquare[1]][lastReleasedSquare[0]-1] = 'r'
                    } else{
                        board[lastReleasedSquare[1]][lastReleasedSquare[0]-1] = 'R'
                    }
                    move = 'O-O'
                } else{ //It has to be a queenside castle otherwise or they've done something beyond my comprehension which I sure hope isn't what happened
                    board[lastReleasedSquare[1]][lastReleasedSquare[0]-2] = null
                    if(isWhite(lastClickedPiece)){
                        board[lastReleasedSquare[1]][lastReleasedSquare[0]+1] = 'r'
                    } else{
                        board[lastReleasedSquare[1]][lastReleasedSquare[0]+1] = 'R'
                    }
                    move = 'O-O-O'
                }
            }
        }

        // promotion logic
        if(lastClickedPiece.toLowerCase() == 'p'){
            if(lastReleasedSquare[1]==7 || lastReleasedSquare[1]==0){
                isPromoting = [lastReleasedSquare[0], lastReleasedSquare[1]]
            }
        }
        
        moveHistory.push(move)

        turnNumber++
    }
})

let mousePos = [0, 0]
canvas.addEventListener('mousemove', function(e) {
    mousePos = [e.offsetX, e.offsetY]
});

init()


// Figuring out when you're in checkmate is an exercise left to the player.