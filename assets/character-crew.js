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
   pawn:'<path d="M42 66 L119 66 L119 78 L42 78 Z M82 78 L91 84 L91 96 L78 96 L78 78 Z M50 63 L104 63 L104 66" fill="#fff"/>',
   knight:'<path d="M31 66 L125 66 L125 78 L31 78 Z M78 78 L89 84 L89 105 L76 105 L76 78 Z M43 62 L111 62 L111 66 M117 62 L125 62 L125 68" fill="#fff"/>',
   bishop:'<path d="M22 66 L127 66 L127 78 L22 78 Z M79 78 L91 84 L91 106 L78 106 L78 78 Z M32 61 L48 61 L57 66 M101 61 L118 61 L118 66 M22 63 L33 63" fill="#fff"/>',
   rook:'<path d="M17 67 L128 67 L128 77 L17 77 Z M29 62 L120 62 L120 67 M82 77 L94 83 L94 97 L80 97 L80 77 Z M34 60 L42 60 L42 63 M52 60 L60 60 L60 63 M70 60 L78 60 L78 63 M88 60 L96 60 L96 63" fill="#fff"/>',
   queen:'<path d="M21 65 L128 65 L128 81 L21 81 Z M30 61 L116 61 L116 65 M48 81 L56 87 L56 100 L43 100 L43 81 M64 65 L64 81 M82 65 L82 81 M100 65 L100 81 M118 65 L118 81" fill="#fff"/>',
   king:'<path d="M14 67 L108 67 L108 79 L14 79 Z M105 63 L132 51 L132 94 L105 79 Z M43 62 L96 62 L96 67 M77 79 L89 85 L89 99 L75 99 L75 79 Z" fill="#fff"/>'
  };
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 145 135"><g stroke="#111" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M70 61 L68 94 M68 69 L45 75 L36 73 M69 69 L94 74 L104 72 M68 94 L43 124 M68 94 L96 124"/></g><ellipse cx="70" cy="32" rx="39" ry="31" fill="#fff" stroke="#111" stroke-width="6.5"/><path d="M39 12 Q45 3 58 6" fill="none" stroke="#111" stroke-width="6" stroke-linecap="round"/><path d="M55 23 L55 37 M82 23 L82 37 M49 48 Q69 61 91 46" fill="none" stroke="#111" stroke-width="5.5" stroke-linecap="round"/><path d="M66 64 L73 64" stroke="'+accent+'" stroke-width="7" stroke-linecap="round"/><g stroke="#111" stroke-width="3.8" stroke-linejoin="round" stroke-linecap="round">'+(weapons[kind]||weapons.pawn)+'</g></svg>';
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
