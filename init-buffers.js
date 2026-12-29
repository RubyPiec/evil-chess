function initBuffers(gl) {
  const positionBuffer = initPositionBuffer(gl);

  const colorBuffer = initColorBuffer(gl);

  return {
    position: positionBuffer,
    color: colorBuffer,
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

  let angle = 0 //irrelevant considering camera is rotatable
  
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

function initColorBuffer(gl) {
  const colors = [
    1.0,
    1.0,
    1.0,
    1.0, // white
    1.0,
    0.0,
    0.0,
    1.0, // red
    0.0,
    1.0,
    0.0,
    1.0, // green
    0.0,
    0.0,
    1.0,
    1.0, // blue
  ];

  const colorBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(colors), gl.STATIC_DRAW);

  return colorBuffer;
}

export { initBuffers };