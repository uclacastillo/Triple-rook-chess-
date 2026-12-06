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
   pawn:'<g fill="#fff" stroke="#111" stroke-width="3.4" stroke-linejoin="round"><path d="M47 66 L103 66 L103 73 L91 73 L91 81 L78 81 L78 73 L47 73 Z"/><path d="M57 62 L88 62 L88 66 L57 66 Z"/><path d="M69 73 L80 73 L80 88 L69 88 Z"/></g>',
   knight:'<g fill="#fff" stroke="#111" stroke-width="3.4" stroke-linejoin="round"><path d="M37 66 L111 66 L111 74 L96 74 L96 81 L83 81 L83 74 L37 74 Z"/><path d="M49 62 L101 62 L101 66 L49 66 Z"/><path d="M70 74 L81 74 L81 101 L70 101 Z"/><path d="M108 68 L119 68 L119 73 L108 73 Z"/></g>',
   bishop:'<g fill="#fff" stroke="#111" stroke-width="3.4" stroke-linejoin="round"><path d="M28 66 L119 66 L119 74 L102 74 L102 81 L87 81 L87 74 L28 74 Z"/><path d="M37 62 L51 62 L51 66 L37 66 Z"/><path d="M66 74 L79 74 L79 85 L66 85 Z"/><path d="M75 82 Q81 94 93 99 L98 94 Q87 82 84 74" fill="none"/></g>',
   rook:'<g fill="#fff" stroke="#111" stroke-width="3.4" stroke-linejoin="round"><path d="M22 67 L122 67 L122 74 L22 74 Z"/><path d="M44 59 L92 59 L92 66 L44 66 Z"/><path d="M55 59 L55 67 M82 59 L82 67"/><path d="M70 74 L82 74 L82 88 L70 88 Z"/><path d="M118 65 L128 65 L128 73 L118 73 Z"/></g>',
   queen:'<g fill="#fff" stroke="#111" stroke-width="3.4" stroke-linejoin="round"><path d="M27 68 L103 68 L103 77 L27 77 Z"/><path d="M39 62 L93 62 L93 68 L39 68 Z"/><path d="M99 65 L119 65 L119 80 L99 80 Z"/><path d="M108 61 L114 61 L114 65 M103 82 L110 82 M113 82 L120 82"/><path d="M55 77 L66 77 L66 91 L55 91 Z"/></g>',
   king:'<g fill="#fff" stroke="#111" stroke-width="3.4" stroke-linejoin="round"><path d="M17 67 L91 67 L91 77 L17 77 Z"/><path d="M89 62 L112 49 L134 56 L134 78 L112 87 L89 77 Z"/><path d="M97 65 L113 58 L126 61 L126 74 L112 80 L97 75 Z" fill="none"/><path d="M50 77 L62 77 L62 93 L50 93 Z"/></g>'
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
