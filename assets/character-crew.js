/*
 * Noah's Triple Rook Chess — Character Crew art layer.
 * Cosmetic enhancement only: moves, online synchronization, and win conditions
 * continue to use the original game engine in index.html.
 */
(function(){
 'use strict';
 const ART_ROOT='assets/character-crew/';
 const STAGE_WIDTH=1200,STAGE_HEIGHT=1120;
 let mode='character';
 try{if(localStorage.getItem('trc-art-view')==='classic')mode='classic'}catch(e){}
 // Exact geometry used to draw board-2.5d.webp, from back edge to front edge.
 function edge(row){const t=row/8;return {left:162-87*t,right:1038+87*t,y:145+777*Math.pow(t,1.13)}}
 function vertex(row,col){const e=edge(row);return{x:e.left+(e.right-e.left)*col/8,y:e.y}}
 function pct(n,scale){return (100*n/scale).toFixed(4)+'%'}
 function tileShape(row,col){return [[row,col],[row,col+1],[row+1,col+1],[row+1,col]].map(([r,c])=>{const a=vertex(r,c);return pct(a.x,STAGE_WIDTH)+' '+pct(a.y,STAGE_HEIGHT)}).join(',')}
 function stickArt(kind,team){
  const accent=team==='blue'?'#58baff':'#ff756f';
  const weapons={
   pawn:'<path d="M29 66 L111 66 L111 78 L29 78 Z M76 78 L84 83 L84 94 L70 94 L70 78 Z M38 63 L93 63 L93 66" fill="#fff"/>',
   knight:'<path d="M20 66 L116 66 L116 78 L20 78 Z M66 78 L77 83 L77 101 L64 101 L64 78 Z M31 62 L102 62 L102 66 M108 62 L116 62 L116 68" fill="#fff"/>',
   bishop:'<path d="M13 66 L117 66 L117 78 L13 78 Z M68 78 L80 84 L80 103 L67 103 L67 78 Z M23 61 L39 61 L48 66 M92 61 L108 61 L108 66 M13 63 L24 63" fill="#fff"/>',
   rook:'<path d="M10 67 L117 67 L117 77 L10 77 Z M22 62 L110 62 L110 67 M72 77 L83 83 L83 94 L70 94 L70 77 Z M27 60 L35 60 L35 63 M44 60 L52 60 L52 63 M61 60 L69 60 L69 63 M78 60 L86 60 L86 63" fill="#fff"/>',
   queen:'<path d="M13 65 L117 65 L117 81 L13 81 Z M21 61 L105 61 L105 65 M39 81 L47 86 L47 97 L35 97 L35 81 M55 65 L55 81 M71 65 L71 81 M87 65 L87 81 M103 65 L103 81 M118 65 L120 65 L120 81 L118 81" fill="#fff"/>',
   king:'<path d="M9 67 L100 67 L100 79 L9 79 Z M98 63 L119 53 L119 92 L98 79 Z M37 62 L88 62 L88 67 M68 79 L78 85 L78 96 L65 96 L65 79 Z" fill="#fff"/>'
  };
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 130 140"><g stroke="#111" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M61 54 L59 94 M58 64 L34 73 L26 73 M59 64 L87 72 L99 72 M59 94 L34 124 M59 94 L84 124"/></g><ellipse cx="61" cy="29" rx="27" ry="25" fill="#fff" stroke="#111" stroke-width="6.5"/><path d="M51 21 L51 32 M70 21 L70 32 M49 40 Q61 49 75 39" fill="none" stroke="#111" stroke-width="4.5" stroke-linecap="round"/><path d="M58 57 L65 57" stroke="'+accent+'" stroke-width="7" stroke-linecap="round"/><g stroke="#111" stroke-width="3.8" stroke-linejoin="round" stroke-linecap="round">'+(weapons[kind]||weapons.pawn)+'</g></svg>';
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
 }
 function gameArtPath(piece,reverse){
  const team=piece.side==='W'?'blue':'red';
  if(window.TripleRookStyles?.get?.()==='stick-figure')return stickArt(({p:'pawn',n:'knight',b:'bishop',q:'queen',k:'king',r:'rook'})[piece.type],team);
  const kind=piece.type==='k'?'king-rook':({p:'pawn',n:'knight',b:'bishop',q:'queen',r:'rook'})[piece.type];
  return ART_ROOT+team+'-'+kind+'-'+(reverse?'back':'front')+'.webp';
 }
 const classicRender=renderBoard;
 function renderCharacters(){
  const container=document.getElementById('board');
  container.replaceChildren();container.classList.add('character-view');
  const state=(Array.isArray(game.history)?game.history[game.viewIndex]?.board:null)||game.board;
  const flipped=orientation();
  document.getElementById('boardPerspective').textContent=(flipped?'Red':'Blue')+' at bottom · 2.5D';
  const clickable=document.createDocumentFragment(),sprites=document.createDocumentFragment();
  for(let rr=0;rr<8;rr++)for(let cc=0;cc<8;cc++){
   const r=flipped?7-rr:rr,c=flipped?7-cc:cc,p=state[r][c];
   const button=document.createElement('button');
   button.type='button';button.className='char-square';
   button.style.clipPath='polygon('+tileShape(rr,cc)+')';
   button.dataset.square=squareName(r,c);
   button.setAttribute('aria-label',squareName(r,c)+' '+(p?(p.side==='W'?'Blue ':'Red ')+NAMES[p.type]:'empty square'));
   const isSelected=game.selected&&same(game.selected,{r,c});
   if(isSelected)button.classList.add('selected');
   const isTarget=game.choices.some(x=>same(x.to,{r,c}));
   if(isTarget)button.classList.add(p?'can-capture':'possible');
   if(game.last){if(game.last.some(x=>x.from&&same(x.from,{r,c})))button.classList.add('last-from');if(game.last.some(x=>x.to&&same(x.to,{r,c})))button.classList.add('last-to')}
   button.addEventListener('click',()=>squareClick(r,c));clickable.appendChild(button);
   if(p){
    const left=vertex(rr+1,cc),right=vertex(rr+1,cc+1),top=vertex(rr,cc);
    const tileWidth=right.x-left.x;
    const yBase=left.y-(left.y-top.y)*.13;
    const img=document.createElement('img');
    const localBack=(flipped?p.side==='B':p.side==='W');
    img.src=gameArtPath(p,localBack);img.alt=(p.side==='W'?'Blue ':'Red ')+NAMES[p.type]+' '+(localBack?'rear':'front')+' view';
    img.className='char-sprite team-'+(p.side==='W'?'blue':'red')+(isSelected?' selected':'')+(p.life==='crown'?' is-royal':'');
    img.style.left=pct((left.x+right.x)/2,STAGE_WIDTH);
    img.style.top=pct(yBase,STAGE_HEIGHT);
    // Pawns stay subordinate in height; king-rook and queen have a hero silhouette.
    const magnify=window.TripleRookStyles?.get?.()==='stick-figure'?1:({'p':.89,'n':1.02,'b':.99,'q':1.02,'k':1.07,'r':.98})[p.type];
    img.style.width=pct(tileWidth*magnify,STAGE_WIDTH);
    img.style.zIndex=String(9+rr);
    img.draggable=false;img.setAttribute('aria-hidden','true');
    sprites.appendChild(img);
   }
  }
  container.appendChild(clickable);container.appendChild(sprites);
 }
 renderBoard=function(){
  const el=document.getElementById('board');
  if(mode!=='character') {el.classList.remove('character-view');return classicRender()}
  return renderCharacters();
 };
 const toggle=document.createElement('button');toggle.type='button';toggle.id='characterViewToggle';toggle.className='pill-btn';
 function syncToggle(){toggle.textContent=mode==='character'?'🎭 2.5D On':'♟ Classic';toggle.setAttribute('aria-pressed',String(mode==='character'));toggle.title=mode==='character'?'Switch to classic top-down board':'Switch to Character Crew view'}
 syncToggle();toggle.addEventListener('click',()=>{
  mode=mode==='character'?'classic':'character';
  try{localStorage.setItem('trc-art-view',mode)}catch(e){}
  syncToggle();if(game.stage!=='menu')render();
 });
 const actions=document.querySelector('.top-actions');if(actions)actions.insertBefore(toggle,actions.firstChild);
 // The view switch is visual-only, safe for both online roles and game history.
 window.TripleRookCharacterCrew={getView:()=>mode,setView:v=>{mode=v==='classic'?'classic':'character';syncToggle();if(game.stage!=='menu')render()},stickArt};
})();
