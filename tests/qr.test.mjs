import test from 'node:test';
import assert from 'node:assert/strict';
import QRCode from 'qrcode';
import jsQR from 'jsqr';
test('scanner decodes a generated ticket QR without a native BarcodeDetector',()=>{
 const token='a1'.repeat(24),matrix=QRCode.create(token,{errorCorrectionLevel:'M'}).modules,scale=8,quiet=4,width=(matrix.size+quiet*2)*scale;
 const pixels=new Uint8ClampedArray(width*width*4).fill(255);
 for(let y=0;y<matrix.size;y++)for(let x=0;x<matrix.size;x++)if(matrix.get(y,x))for(let dy=0;dy<scale;dy++)for(let dx=0;dx<scale;dx++){const i=(((y+quiet)*scale+dy)*width+(x+quiet)*scale+dx)*4;pixels[i]=pixels[i+1]=pixels[i+2]=0;}
 assert.equal(jsQR(pixels,width,width)?.data,token);
});
