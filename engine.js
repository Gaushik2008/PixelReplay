'use strict';
const Engine=(()=>{
 const blank=()=>Array(256).fill('#ffffff');
 const apply=(board,action,reverse=false)=>{for(const c of action)board[c.i]=reverse?c.before:c.after;return board};
 function edit(board,changes,i,color){if(i<0||i>=256||board[i]===color)return;const c=changes.get(i);changes.set(i,{i,before:c?.before??board[i],after:color});board[i]=color}
 function flood(board,changes,i,color){const old=board[i];if(old===color)return;const todo=[i],seen=new Set();while(todo.length){const j=todo.pop();if(seen.has(j)||board[j]!==old)continue;seen.add(j);edit(board,changes,j,color);if(j%16)todo.push(j-1);if(j%16!==15)todo.push(j+1);if(j>=16)todo.push(j-16);if(j<240)todo.push(j+16)}}
 function line(a,b){let x=a%16,y=Math.floor(a/16),X=b%16,Y=Math.floor(b/16),dx=Math.abs(X-x),dy=-Math.abs(Y-y),sx=x<X?1:-1,sy=y<Y?1:-1,err=dx+dy,out=[];while(true){out.push(y*16+x);if(x===X&&y===Y)return out;let z=2*err;if(z>=dy){err+=dy;x+=sx}if(z<=dx){err+=dx;y+=sy}}}
 function sample(){const b=blank(),actions=[];const pattern=['................','................','......####......','.....#oooo#.....','....#oooooo#....','....#oWoooW#....','....#oooooo#....','....#o####o#....','.....#oooo#.....','......####......','......#..#......','.....#....#.....','....#......#....','................','................','................'];const palette={'#':'#172334',o:'#f97316',W:'#ffffff'};pattern.forEach((row,y)=>{const m=new Map();Array.from(row).forEach((c,x)=>{if(c!=='.')edit(b,m,y*16+x,palette[c])});if(m.size)actions.push([...m.values()])});return actions}
 return {blank,apply,edit,flood,line,sample};
})();if(typeof module!=='undefined')module.exports=Engine;
