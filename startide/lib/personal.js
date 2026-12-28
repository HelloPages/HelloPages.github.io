import {compose,dimensions} from './plan.js';

// Only loaded by the standalone site, after the user confirms a charge.
// No app-owned credential, persistent storage, intermediary or automatic retry.
export async function personalImage(input,key,signal){
  if(!/^sk-[A-Za-z0-9_-]{16,400}$/.test(key))throw Error('請確認個人OpenAI金鑰');
  const size=dimensions(input.width,input.height);
  const request={
    model:'gpt-image-2.6-flare',quality:'high',size,n:1,output_format:'png',prompt:compose(input)
  };
  let response;
  try{
    response=await fetch('https://api.openai.com/v1/images/generations',{
      method:'POST',mode:'cors',credentials:'omit',redirect:'error',
      referrerPolicy:'no-referrer',cache:'no-store',signal,
      headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},
      body:JSON.stringify(request)
    });
  }catch(e){
    if(signal.aborted)throw e;
    throw Error('生成連線中斷，請先檢查OpenAI用量。也可複製提示詞，使用自己的AI工具製作後匯入。');
  }
  if(!response.ok){
    const message={400:'請檢查描述或尺寸',401:'OpenAI金鑰無效或已過期',403:'此金鑰沒有使用模型的權限',429:'OpenAI額度不足或暫時限流'};
    throw Error(message[response.status]||'OpenAI暫時無法完成生成');
  }
  const encoded=(await response.json())?.data?.[0]?.b64_json;
  if(typeof encoded!=='string'||!encoded.startsWith('iVBORw0K'))throw Error('沒有收到PNG原圖，請先確認用量');
  const binary=atob(encoded),bytes=new Uint8Array(binary.length);
  for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
  return new Blob([bytes],{type:'image/png'});
}
