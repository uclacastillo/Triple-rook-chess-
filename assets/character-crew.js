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
   pawn:'<g fill="#fff" stroke="#111" stroke-width="4" stroke-linejoin="round"><path d="M73 70 L143 70 L143 82 L73 82 Z"/><path d="M91 62 L128 62 L128 70 L91 70 Z"/><path d="M103 82 L120 82 L120 99 L103 99 Z"/><path d="M83 82 L97 82 L97 91 L83 91 Z"/></g>',
   knight:'<g fill="#fff" stroke="#111" stroke-width="4" stroke-linejoin="round"><path d="M70 69 L165 69 L165 82 L70 82 Z"/><path d="M86 61 L150 61 L150 69 L86 69 Z"/><path d="M113 82 L130 82 L130 112 L113 112 Z"/><path d="M158 66 L174 66 L174 77 L158 77 Z"/></g>',
   bishop:'<g fill="#fff" stroke="#111" stroke-width="4" stroke-linejoin="round"><path d="M64 70 L180 70 L180 82 L64 82 Z"/><path d="M82 62 L103 62 L103 70 L82 70 Z"/><path d="M110 82 L127 82 L127 98 L110 98 Z"/><path d="M127 82 Q137 104 151 111 L159 104 Q146 89 143 82" fill="none"/></g>',
   rook:'<g fill="#fff" stroke="#111" stroke-width="4" stroke-linejoin="round"><path d="M57 70 L190 70 L190 81 L57 81 Z"/><path d="M86 58 L151 58 L151 69 L86 69 Z"/><path d="M99 58 L99 70 M137 58 L137 70"/><path d="M119 81 L136 81 L136 99 L119 99 Z"/><path d="M183 66 L198 66 L198 81 L183 81 Z"/></g>',
   queen:'<g fill="#fff" stroke="#111" stroke-width="4" stroke-linejoin="round"><path d="M61 70 L151 70 L151 85 L61 85 Z"/><path d="M76 62 L141 62 L141 70 L76 70 Z"/><path d="M145 63 L179 63 L179 88 L145 88 Z"/><path d="M154 59 L160 59 L160 63 M166 59 L172 59 L172 63 M179 59 L185 59 L185 63"/><path d="M151 70 L151 85 M161 70 L161 85 M171 70 L171 85 M181 70 L181 85"/><path d="M94 85 L111 85 L111 102 L94 102 Z"/></g>',
   king:'<g fill="#fff" stroke="#111" stroke-width="4" stroke-linejoin="round"><path d="M56 70 L150 70 L150 83 L56 83 Z"/><path d="M145 62 L180 48 L218 57 L218 91 L180 102 L145 83 Z"/><path d="M158 68 L181 59 L207 64 L207 84 L181 93 L158 81 Z" fill="none"/><path d="M94 83 L111 83 L111 101 L94 101 Z"/></g>'
  };
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 230 145"><g stroke="#111" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M67 65 L66 103 M65 75 L91 77 L111 75 M65 76 L43 86 L35 84 M66 103 L40 135 M66 103 L94 135"/></g><ellipse cx="67" cy="32" rx="43" ry="32" fill="#fff" stroke="#111" stroke-width="7"/><path d="M35 10 Q42 1 57 5" fill="none" stroke="#111" stroke-width="7" stroke-linecap="round"/><path d="M50 23 L50 38 M82 23 L82 38 M45 49 Q67 64 91 47" fill="none" stroke="#111" stroke-width="5.5" stroke-linecap="round"/><path d="M64 68 L72 68" stroke="'+accent+'" stroke-width="7" stroke-linecap="round"/>'+ (weapons[kind]||weapons.pawn) +'</svg>';
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
 }
 function gameArtPath(piece,reverse){
  const team=piece.side==='W'?'blue':'red';
  if(window.TripleRookStyles?.get?.()==='stick-figure')return 'assets/stick-figure-sprites.webp';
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
    if(window.TripleRookStyles?.get?.()==='stick-figure'){
     const index=({p:0,n:1,b:2,r:3,q:4,k:5})[p.type]??0;
     const spriteWidth=tileWidth*.96;
     img.style.width=pct(spriteWidth,STAGE_WIDTH);
     img.style.height=pct(spriteWidth*140/128,STAGE_HEIGHT);
     img.style.objectFit='cover';img.style.objectPosition=(index*20)+'% center';
    } else img.style.width=pct(tileWidth*magnify,STAGE_WIDTH);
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
