function initBuffers(gl) {
  const positionBuffer = initPositionBuffer(gl);

  return {
    position: positionBuffer,
  };
}

// testing??
/*
[x][cosT  sinT] = [xcosT-ysinT]
[y][-sinT cosT]   [xsinT+ycosT]
*/

function rotateCoords(coords, angle){
    let x = coords[0]
    let y = coords[1]
    return [x*Math.cos(angle)-y*Math.sin(angle), x*Math.sin(angle)+y*Math.cos(angle)]
}

console.log(rotateCoords([1.0, 1.0], Math.PI*30/180))

function initPositionBuffer(gl) {
  // Create a buffer for the square's positions.
  const positionBuffer = gl.createBuffer();

  // Select the positionBuffer as the one to apply buffer
  // operations to from here out.
  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);

  let angle = -Date.now()/10000+Math.sin(Date.now()/2000)
  
  // Now create an array of positions for the square.
  const positions = [
    ...rotateCoords([1.0, 1.0], angle), 
    ...rotateCoords([-1.0, 1.0], angle), 
    ...rotateCoords([1.0, -1.0], angle), 
    ...rotateCoords([-1.0, -1.0], angle)
  ];

  // Now pass the list of positions into WebGL to build the
  // shape. We do this by creating a Float32Array from the
  // JavaScript array, then use it to fill the current buffer.
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);

  return positionBuffer;
}

export { initBuffers };