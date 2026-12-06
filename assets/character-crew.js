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
  const weapons={
   pawn:'<path d="M65 70 L101 70 L101 78 L65 78 Z M88 78 L94 84 L94 90 L84 90 L84 78" fill="#fff"/>',
   knight:'<path d="M62 69 L108 69 L108 78 L62 78 Z M75 78 L81 89 L81 95 L72 95 Z M102 67 L110 67 L110 71" fill="#fff"/>',
   bishop:'<path d="M59 68 L111 68 L111 77 L59 77 Z M72 77 L80 88 L80 95 L71 95 Z M58 66 L65 61 L72 66" fill="#fff"/>',
   rook:'<path d="M53 68 L112 68 L112 78 L53 78 Z M62 65 L72 65 L72 68 M82 65 L92 65 L92 68 M103 78 L108 88" fill="#fff"/>',
   queen:'<path d="M53 66 L108 66 L108 82 L53 82 Z M59 63 L67 63 L67 66 M75 63 L83 63 L83 66 M91 63 L99 63 L99 66 M60 82 L60 88 M75 82 L75 88 M90 82 L90 88 M105 82 L105 88" fill="#fff"/>',
   king:'<path d="M53 62 L111 62 L111 78 L53 78 Z M58 59 L106 59 M67 78 L74 86 L74 91" fill="#fff"/>'
  };
  const accent=team==='blue'?'#58baff':'#ff756f';
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 140"><g stroke="#111" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M59 53 L57 95 M56 64 L37 78 L24 75 M58 64 L77 72 L89 70 M57 95 L34 122 M57 95 L82 121"/></g><ellipse cx="59" cy="30" rx="28" ry="25" fill="#fff" stroke="#111" stroke-width="7"/><path d="M49 22 L49 32 M68 22 L68 32 M48 40 Q60 49 73 39" fill="none" stroke="#111" stroke-width="4.5" stroke-linecap="round"/><path d="M58 58 L65 58" stroke="'+accent+'" stroke-width="7" stroke-linecap="round"/><g stroke="#111" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">'+weapons[kind]+'</g></svg>';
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
