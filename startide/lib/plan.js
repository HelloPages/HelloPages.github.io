export const styles={film:'電影光影',anime:'清透插畫',ink:'東方水彩',oil:'印象油畫',future:'霓虹未來',nature:'自然攝影'};
export const effects={snow:'飄雪',rain:'細雨',drops:'玻璃水滴',koi:'錦鯉池',sea:'水面波光',mist:'薄霧',stars:'星芒',none:'無動態'};
export const brief={
 snow:'寒冬戶外雪景，清晰的積雪、空氣透視與自然遮擋，保留近景讓雪花在後製中飄落。',
 rain:'雨天戶外，雨後潮濕的街道或地面，細緻積水倒影，後製加入雨絲。',
 drops:'從透明玻璃窗內往外看的雨景，清楚區隔窗外遠景與玻璃，水珠由後製加入。',
 koi:'從正上方俯視一座日式淡水錦鯉池，整幅畫面中央由左至右15%至85%、由上至下30%至72%必須全是清澈連續的池水。石岸、荷葉和花只放在外圍。畫面內不要有魚，錦鯉會於後製加入。',
 sea:'湖海水岸，畫面中央以下55%至85%為連續開闊水面，岸邊與船留在側方，後製加入波光。',
 mist:'自然散射光和層次豐富的遠山或樹林，景物間留出霧氣流動空間。',
 stars:'夜色中疏密有致的星空，畫面上半保留可見夜空，後製加入閃爍的星芒。',
 none:'完整的沉浸式桌布構圖。'
};
export function dimensions(w,h){
  const ratio=Math.max(1/3,Math.min(3,w/h));
  const side=round=>Math.max(16,Math.round(round/16)*16);
  let x=side(Math.sqrt(1920000*ratio)),y=side(Math.sqrt(1920000/ratio));
  if(x>3*y)x=y*3;if(y>3*x)y=x*3;
  return x+'x'+y;
}
export function compose({prompt,style,effect,width,height,protect=[]}){
 const pct=x=>Math.round(x*100)+'%';
 const zones=protect.map(r=>'從左'+pct(r.x)+'到'+pct(r.x+r.w)+'，從頂部'+pct(r.y)+'到'+pct(r.y+r.h)).join('。');
 return ['原創滿版桌布，成品尺寸'+width+'×'+height+'。'+styles[style]+'，精細表面材質，自然光影及景深。',prompt.trim(),brief[effect],
  zones?'避開桌面小工具區。以下區域只留低對比背景，臉部、文字和主要物件都避開。'+zones:'主體保留邊界，適合手機或平板桌面。',
  '若有人物，請確保臉部清晰、肢體自然。只畫完整原畫，不畫手機、螢幕邊框、桌面圖示、時鐘、介面、文字或浮水印。'].join('\n');
}
