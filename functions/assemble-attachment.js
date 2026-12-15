const {pipeline}=require('node:stream/promises');
module.exports=async function assemble({piece,span,offset,bytes,destination,options}){
 async function* blocks(){
  for(let i=0;i<offset;i+=span){
   let read=0;
   for await(const buf of piece(i).createReadStream()){
    read+=buf.length;
    if(read>span)throw Error('part length');
    yield buf;
   }
   if(read!==span)throw Error('part length');
  }
  yield bytes;
 }
 await pipeline(blocks(),destination.createWriteStream(options));
};
