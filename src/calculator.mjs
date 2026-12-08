export const defaults=Object.freeze({documents:10000,tokens:3000,chunk:512,overlap:64,dimension:768,index:'hnsw',m:32,graphFactor:1.1,pq:48,pqBits:8,lists:1024,sourceKiB:250,metadata:256,bytesToken:4,lexicalRatio:0.5,replicas:1,backups:1,reserve:20,resident:100,baseGiB:2,growth:20,years:1,embedRate:100,extractRate:20,indexRate:500,topK:5,prompt:512,output:512,context:8192,qps:1});
export function calculate(input={}){
 const p={...defaults,...input};
 for(const k of Object.keys(defaults)){if(k==='index')continue; if(typeof p[k]!=='number'||!Number.isFinite(p[k])||p[k]<0)throw Error(`Invalid ${k}`)}
 for(const k of ['documents','tokens','chunk','overlap','dimension','m','pq','pqBits','lists','replicas','backups','years','topK','prompt','output','context'])if(!Number.isSafeInteger(p[k]))throw Error(`Integer required: ${k}`);
 for(const k of ['documents','tokens','chunk','dimension','replicas','embedRate','extractRate','indexRate','topK','context'])if(p[k]<=0)throw Error(`Positive value required: ${k}`);
 if(p.overlap>=p.chunk||p.resident>100||p.reserve>=100||p.years>30||p.growth>1000||p.graphFactor<1)throw Error('Invalid overlap, percentage or graph factor');
 if(!['flat','hnsw','ivfpq'].includes(p.index))throw Error('Invalid index');
 if(p.index==='hnsw'&&p.m<2)throw Error('HNSW M >= 2');
 if(p.index==='ivfpq'&&(p.pq<1||p.dimension%p.pq!==0||p.pqBits<1||p.pqBits>8||p.lists<1))throw Error('IVF-PQ requires dimension divisible by subquantizers, 1–8 bits and positive lists');
 const chunksPerDoc=1+Math.ceil(Math.max(0,p.tokens-p.chunk)/(p.chunk-p.overlap));
 const embeddedPerDoc=p.tokens+(chunksPerDoc-1)*p.overlap;
 function scenario(documents){
 const chunks=documents*chunksPerDoc, embeddedTokens=documents*embeddedPerDoc;
 const vector=chunks*(p.index==='ivfpq'?Math.ceil(p.pq*p.pqBits/8):4*p.dimension);
 const graph=p.index==='hnsw'?chunks*8*p.m*p.graphFactor:0;
 const ids=p.index==='ivfpq'?chunks*8:0;
 const codebooks=p.index==='ivfpq'?4*p.dimension*(p.lists+2**p.pqBits):0;
 const indexBytes=vector+graph+ids+codebooks;
 const textBytes=embeddedTokens*p.bytesToken, metadataBytes=chunks*p.metadata, lexicalBytes=textBytes*p.lexicalRatio, sourceBytes=documents*p.sourceKiB*1024;
 const primary=sourceBytes+indexBytes+textBytes+metadataBytes+lexicalBytes;
 const live=primary*p.replicas, backup=primary*p.backups, disk=(live+backup)/(1-p.reserve/100);
 const ram=(p.baseGiB*2**30+indexBytes*p.resident/100)/(1-p.reserve/100);
 const seconds=documents/p.extractRate+chunks/p.embedRate+chunks/p.indexRate;
 if(![chunks,embeddedTokens,indexBytes,disk,ram,seconds].every(Number.isFinite)||!Number.isSafeInteger(chunks)||!Number.isSafeInteger(embeddedTokens))throw Error('Scenario too large');
 return {documents,chunks,embeddedTokens,vector,graph,ids,codebooks,indexBytes,textBytes,metadataBytes,lexicalBytes,sourceBytes,primary,live,backup,disk,ram,seconds};
 }
 const current=scenario(p.documents), future=scenario(Math.ceil(Number((p.documents*(1+p.growth/100)**p.years).toPrecision(15))));
 const promptTokens=p.prompt+Math.min(p.topK,current.chunks)*Math.min(p.chunk,p.tokens), requestTokens=promptTokens+p.output;
 return {inputs:p,chunksPerDoc,current,future,promptTokens,requestTokens,contextFits:requestTokens<=p.context,prefillTokensPerSecond:promptTokens*p.qps,decodeTokensPerSecond:p.output*p.qps,trainingWarning:p.index==='ivfpq'&&current.chunks<Math.max(p.lists,2**p.pqBits)};
}
