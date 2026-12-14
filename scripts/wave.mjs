import sharp from 'sharp';
const {sin,cos,PI,exp,cosh,abs,pow}=Math;
const sech=x=>1/cosh(x);
function wave(u,v,n){
  const x=u*2-1,w=v*2-1;
  const decay=Math.pow(Math.max(0,sin(PI*v)),.76);
  const a=x+.26*w;
  switch(n){
    case 0:return 161*sech(5.3*(a-.2))*cos(2.7*w)*decay+74*sech(7.8*(a+.48))*sin(3*w+2.55)*decay;
    case 1:return (128*sech(6*(a-.24))*cos(3*w+1)+98*sech(7*(x-.08*w+.37))*cos(3*w-.8))*decay;
    case 2:return 126*Math.pow(sin(PI*u),1.66)*cos(6.6*x+2.9*w-.7)*(.6+.4*cos(3*w));
    case 3:return (151*sech(6.2*(x-.15+.2*w))*cos(2.78*w+.9)+95*sech(8.4*(x+.43-.19*w))*cos(2.98*w-1.45))*(.4+.6*decay);
    case 4:return Math.pow(sin(PI*u),1.24)*(119*cos(6.2*x+2.3*w-1.28)*cos(w*1.53)+25*cos(11*x+5.4*w+2));
    case 5:return (137*sech(5.8*(a-.2))*cos(3.65*w+1.3)+80*sech(6.9*(x-.14*w+.4))*cos(3.7*w-1.1))*Math.pow(sin(PI*v),.41);
  }
}
function draw(n,grid=true){
 const coord=(u,v)=>{
  const x=u*2-1,y=v*2-1;
  return [300+231*x+57*y,201+80*y-31*x-wave(u,v,n)];
 };
 const str=([x,y])=>x.toFixed(2)+' '+y.toFixed(2);
 const path=(f,s=200)=> Array.from({length:s+1},(_,i)=>(i?'L':'M')+str(f(i/s))).join('');
 const steps=72;
 let field='';
 for(let j=0;j<=steps;j++){
   const v=j/steps;
   const p=path(t=>coord(t,v));
   const blue=1-Math.abs(2*v-1);
   if(j>0){
     const b=path(t=>coord(1-t,v-1/steps)).slice(1);
     field+=`<path d="${p}L${b}Z" fill="#dbeaff" fill-opacity=".42"/>`;
   }
   field+=`<path d="${p}" stroke="url(#ink)" stroke-width="${j%8===0?1.34:.91}" stroke-opacity="${.54+.43*blue}"/>`;
 }
 if(grid){
   for(let i=1;i<94;i++){
    const p=path(v=>coord(i/94,v),138);
    field+=`<path d="${p}" stroke="url(#ink)" stroke-width=".59" opacity="${i%4?.31:.54}"/>`;
   }
 }
 const svg=`<svg viewBox="0 0 600 400" width="2400" height="1600" xmlns="http://www.w3.org/2000/svg" fill="none">
 <defs><linearGradient id="ink"><stop stop-color="#4387ff" stop-opacity=".15"/><stop offset=".18" stop-color="#256bf5"/><stop offset=".48" stop-color="#122abc"/><stop offset=".75" stop-color="#1145e0"/><stop offset="1" stop-color="#508af9" stop-opacity=".22"/></linearGradient></defs>
 ${field}
 </svg>`;
 return sharp(Buffer.from(svg));
}
if(process.argv[2]==='sheet'){
 const cells=[];
 for(let k=0;k<6;k++)cells.push({input:await draw(k).resize(470).png().toBuffer(),top:Math.floor(k/2)*315,left:(k%2)*480});
 await sharp({create:{width:960,height:945,channels:3,background:'#eff5ff'}}).composite(cells).png().toFile('../tmp/waves.png');
}else{
 const main=await draw(3).png().toBuffer();
 for(const [width,id] of [[1560,'wave'],[840,'wave-sm']])await sharp(main).resize(width).webp({quality:97,alphaQuality:100}).toFile('src/assets/'+id+'.webp');
}
