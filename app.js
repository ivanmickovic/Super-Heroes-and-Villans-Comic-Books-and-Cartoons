const $=id=>document.getElementById(id)
const paths={
star:'M12 2l3 6.5 7 1-5 5 1 7-6-3.5-6 3.5 1-7-5-5 7-1z',
compare:'M3 4h6v16H3z M15 4h6v16h-6z',
info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 11v5 M12 7v.3',
table:'M3 4h18v16H3z M3 9h18M3 14h18M10 9v11',
line:'M2 12h20M5 12V6h3M12 12v6h3M19 12V5h-3',
search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
filters:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
film:'M3 3h18v18H3zM7 3v18M17 3v18M3 9h4m-4 6h4M17 9h4m-4 6h4',
tv:'M2 5h20v14H2zM9 22h6',
right:'M9 6l6 6-6 6',close:'M6 6l12 12M6 18L18 6',share:'M12 15V2m-5 5 5-5 5 5M5 10H3v11h18V10h-2'}
const icon=k=>'<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon))
let favorites=new Set()
try{favorites=new Set(JSON.parse(localStorage.panelStars||'[]'))}catch{}
let mode='directory',saved=false,sort='',direction=1,expanded=0,zoom=1,filtered=[],pair=[70,620]
const roles={Hero:'#4bd596','Anti-hero':'#dc9963',Villain:'#ff6976'},byId=id=>roster.find(c=>c.id==id)
const filters=['pub','role','decade','city','power','team'],dialog=$('dialog')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
const link=(url,title)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(title)+' ↗</a>'
const wiki=c=>link('https://en.wikipedia.org/wiki/'+encodeURIComponent(c.wiki.replaceAll(' ','_')),'Character history')
const badge=c=>'<span class="'+c.pub+'">'+c.pub.toUpperCase()+'</span>'
const tag=r=>'<span class="tag" style="--c:'+roles[r]+'">'+r+'</span>'
const portrait=c=>'<span class="portrait"><img alt="" loading="lazy" referrerpolicy="no-referrer" src="'+c.pic+'" onerror="this.parentNode.textContent=\''+c.name[0]+'\'"></span>'
const star=c=>'<button class="star '+(favorites.has(c.id)?'on':'')+'" aria-label="Favorite '+c.name+'" aria-pressed="'+favorites.has(c.id)+'" onclick="event.stopPropagation();favorite('+c.id+')">'+icon('star')+'</button>'
const who=c=>portrait(c)+'<span><strong>'+c.name+'</strong><small>'+c.alias+'</small></span>'
const profileButton=c=>'<button onclick="profile('+c.id+')">'+who(c)+'</button>'
const dates=c=>c.year+' – Present'
const actors=c=>[...new Set(c.events.flatMap(e=>e.actor.split(' / ')))].join(', ')
const totals=c=>{let tv=c.events.filter(e=>e.tv).length;return '<div class="stats"><i title="Films">'+icon('film')+(c.events.length-tv)+'</i><i title="Series">'+icon('tv')+tv+'</i></div>'}
const kind=e=>(e.animated?'Animated ':'Live-action ')+(e.tv?'series':'film')
const options=list=>list.map(x=>'<option>'+x+'</option>').join('')
for(let c of roster){
 c.decade=Math.floor(c.year/10)*10+'s'
 c.screen=c.events.length
 c.search=[c.name,c.alias,c.power,c.team,c.creator,c.city,c.rival,c.issue,c.year,actors(c),...c.events.map(e=>e.title)].join(' ').toLowerCase()
}
for(let f of filters){
 if($(f).options.length===1)$(f).innerHTML+=options([...new Set(roster.map(c=>c[f]))].sort())
 $(f).onchange=()=>render()
}
$('query').oninput=()=>render()
$('favorites').setAttribute('aria-label','Favorites')
$('compare').setAttribute('aria-label','Compare')
$('favorites').onclick=()=>{saved=!saved;render()}
$('compare').onclick=()=>compare()
$('about').onclick=$('sources').onclick=()=>about()
$('more').onclick=()=>{$('extra').hidden=!$('extra').hidden;render()}
$('reset').onclick=reset
function reset(){for(let f of [...filters,'query'])$(f).value='';saved=false;render()}
for(let m of ['directory','timeline'])$(m).onclick=()=>{mode=m;render()}
function favorite(id){
 if(favorites.has(id))favorites.delete(id);else favorites.add(id)
 try{localStorage.panelStars=JSON.stringify([...favorites])}catch{}
 render(true)
 if(dialog.open)dialog.querySelector('.star').outerHTML=star(byId(id))
}
function order(key){direction=sort===key?-direction:1;sort=key;render()}
function render(keep=false){
 let old=document.querySelector('.scroller'),x=old?.scrollLeft||0,y=old?.scrollTop||0
 $('total').textContent=favorites.size
 $('favorites').classList.toggle('on',saved)
 $('favorites').setAttribute('aria-pressed',saved)
 for(let m of ['directory','timeline'])$(m).classList.toggle('on',mode===m)
 let q=$('query').value.trim().toLowerCase()
 for(let f of filters)$(f).classList.toggle('on',!!$(f).value)
 $('more').classList.toggle('on',!$('extra').hidden||filters.slice(3).some(f=>$(f).value))
 $('reset').hidden=!saved&&!q&&!filters.some(f=>$(f).value)
 filtered=roster.filter(c=>(!saved||favorites.has(c.id))&&c.search.includes(q)&&filters.every(f=>!$(f).value||c[f]===$(f).value))
 if(sort)filtered.sort((a,b)=>direction*String(a[sort]).localeCompare(String(b[sort]),'en',{numeric:true}))
 $('count').textContent=filtered.length+' of 100 characters'
 $('results').innerHTML=!filtered.length?'<div class="empty">No characters here yet.<p>Try other filters or use the star to save a favorite.</p><button class="pill" style="margin:auto" onclick="reset()">Show all characters</button></div>':mode==='directory'?table():chart()
 let box=document.querySelector('.scroller')
 if(box&&keep){box.scrollLeft=x;box.scrollTop=y}
}
function table(){
 let cols={name:'Character',pub:'Publisher',role:'Alignment',power:'Main power',year:'Publication',screen:'Film / TV',city:'Base',rival:'Primary rival',creator:'Creators',issue:'Comic debut'}
 return '<div class="scroller"><table><thead><tr>'+Object.entries(cols).map(([k,v])=>'<th><button onclick="order(\''+k+'\')">'+v+'<span>'+(sort===k?(direction>0?'↑':'↓'):'↕')+'</span></button></th>').join('')+'<th>Est. orders¹</th><th>Selected cast</th></tr></thead><tbody>'+filtered.map(c=>'<tr onclick="if(!event.target.closest(\'button\'))profile('+c.id+')"><td><div class="person">'+star(c)+profileButton(c)+'</div></td><td>'+badge(c)+'</td><td>'+tag(c.role)+'</td><td>'+c.power+'</td><td>'+dates(c)+'</td><td>'+totals(c)+'</td><td>'+c.city+'</td><td>'+c.rival+'</td><td class="long">'+c.creator+'</td><td>'+c.issue+'</td><td>'+(c.orders.length?c.orders[0][3]+'<small>'+c.orders[0][1]+' #'+c.orders[0][2]+' · '+c.orders[0][0]+'</small>':'Unavailable')+'</td><td class="long">'+actors(c).split(', ').slice(0,3).join(', ')+'</td></tr>').join('')+'</tbody></table></div><p style="font-size:12px">¹ Selected issue orders to comic shops. Open a row for sales sources and screen credits.</p>'
}
function events(c){return [{year:c.year,title:c.id===309?'Batman: The Animated Series':c.issue,actor:c.creator,first:true},...c.events].filter(e=>c.id!==309||e.year!==1992||e.first)}
function marker(e){return e.first?'first':e.tv?'show':''}
function chart(){
 return '<div class="tools"><div class="legend">'+Object.keys(roles).map(tag).join('')+'<span style="color:var(--y)">★ Debut</span> ● Film　◆ Series</div><button onclick="scaleChart(-1)" aria-label="Zoom out" '+(zoom===1?'disabled':'')+'>−</button>'+zoom+'×<button onclick="scaleChart(1)" aria-label="Zoom in" '+(zoom===5?'disabled':'')+'>+</button></div><div class="scroller chart" style="--span:max(calc(100% - var(--label)),'+zoom*860+'px)"><div class="track axis"><strong>Character</strong><div class="ruler">'+Array.from({length:10},(_,i)=>'<span style="left:'+i*10+'%">'+(1930+i*10)+'s</span>').join('')+'</div></div>'+filtered.map(c=>{
 let list=events(c),active=c.id===expanded
 let groups={}
 list.forEach((e,i)=>(groups[e.year]??=[]).push(i))
 return '<div id="row'+c.id+'" class="track '+(active?'active':'')+'" style="--c:'+roles[c.role]+'"><div class="person"><button aria-expanded="'+active+'" onclick="expand('+c.id+')">'+who(c)+'</button>'+badge(c)+'</div><div class="ruler"><button class="life" aria-label="Expand '+c.name+'" style="left:'+(c.year-1930)+'%" onclick="expand('+c.id+')"></button>'+Object.values(groups).map(ids=>{
 let e=list[ids[0]],label=esc(e.year+' · '+ids.map(i=>list[i].title).join(' / '))
 return '<button class="mark '+marker(e)+'" style="left:'+(e.year-1930)+'%" title="'+label+'" aria-label="'+label+'" onclick="expand('+c.id+','+ids[0]+')">'+(e.first?'★':'')+'</button>'}).join('')+'</div></div>'+(active?detailLine(c,list):'')
 }).join('')+'</div>'
}
function detailLine(c,list){
 return '<div class="expanded" style="--c:'+roles[c.role]+'"><div class="actions"><strong>'+c.name+' · '+dates(c)+'</strong><button onclick="profile('+c.id+')">Profile ↗</button><button aria-label="Collapse" onclick="expand('+c.id+')">×</button></div><div class="strip"><div class="events">'+list.map((e,i)=>'<button class="event" onclick="profile('+c.id+','+(e.first?-1:c.events.indexOf(e))+')"><span class="mark '+marker(e)+'">'+(e.first?'★':'')+'</span><div><b>'+e.year+'</b>'+e.title+'<small>'+(e.first?'Debut':kind(e)+' · '+e.dates)+'<br>'+e.actor+'</small></div></button>').join('')+'</div></div></div>'
}
function expand(id,i){
 expanded=expanded===id&&i===undefined?0:id;render(true)
 if(!expanded)return
 let box=document.querySelector('.scroller'),row=$('row'+id)
 box.scrollTop=Math.max(0,row.offsetTop-44)
 row.nextElementSibling.querySelectorAll('.event')[i||0].scrollIntoView({block:'nearest',inline:'center'})
}
function scaleChart(n){zoom=Math.min(5,Math.max(1,zoom+n));render(true)}
function popup(content){
 dialog.innerHTML='<button class="close" aria-label="Close" onclick="dialog.close()">'+icon('close')+'</button>'+content
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
dialog.onclick=e=>{const r=dialog.getBoundingClientRect();if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()}
dialog.onclose=()=>history.replaceState(null,'',location.pathname+location.search)
function facts(c){return '<dl>'+Object.entries({'Publication':dates(c),'Comic debut':c.issue,'Main power / skill':c.power,'Base':c.city,'Creators':c.creator,'Affiliation':c.team,'Primary rival':c.rival,'Selected films / series':totals(c)}).map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'</dl>'}
function profile(id,idx=-1){
 const c=byId(id);if(!c)return
 history.replaceState(null,'','#character-'+id)
 let rival=roster.find(x=>x.name===c.rival),team=roster.filter(x=>x.team===c.team&&x!==c).slice(0,4)
 let node=x=>'<button onclick="profile('+x.id+')">'+portrait(x)+x.name+'</button>'
 popup('<div class="identity">'+portrait(c)+'<div><h2>'+c.name+'</h2><p>'+c.alias+'</p><div class="legend">'+badge(c)+tag(c.role)+'</div></div></div><div class="actions">'+star(c)+'<button onclick="seeLine('+id+')">'+icon('line')+'Timeline</button><button onclick="compare('+id+')">'+icon('compare')+'Compare</button><button onclick="share(this)">'+icon('share')+'Copy link</button></div>'+facts(c)+wiki(c)+'<h3>Connections</h3><div class="relations">'+(rival?node(rival):esc(c.rival))+'<span>← Rival</span>'+node(c)+(team.length?'<span>Team →</span>'+team.map(node).join(''):'')+'</div><h3>Screen appearances · '+c.screen+'</h3><p>Selected credits by first appearance. Dates below titles show the full production run.</p>'+c.events.map((e,i)=>'<div id="credit'+i+'" class="credit"><b>'+e.year+'</b><div><strong>'+e.title+'</strong><small>'+kind(e)+' · '+e.dates+'</small>'+e.actor+'</div></div>').join('')+'<h3>Comic sales</h3>'+(c.orders.length?'<p>Estimated North American comic-shop orders by issue. These figures cover individual titles, not lifetime character sales.</p>'+c.orders.map(([year,title,num,n])=>'<div class="sale">'+link('https://www.comichron.com/monthlycomicssales/'+year+'.html',year+' · '+title+' #'+num)+'<b>'+n+'</b></div>').join(''):'<p>No matching issue quantity in this sample.</p>')+'<h3>Further reading</h3>'+wiki(c)+' · '+link('https://en.wikipedia.org/wiki/Special:Search?search='+encodeURIComponent(c.wiki+' in other media'),'Find screen sources'))
 if(idx>=0){$('credit'+idx).style.background='#28303e';$('credit'+idx).scrollIntoView({block:'center'})}
}
async function share(button){try{await navigator.clipboard.writeText(location.href);button.textContent='Copied!'}catch{prompt('Copy this character link',location.href)}}
function seeLine(id){dialog.close();mode='timeline';if(!filtered.includes(byId(id)))reset();expanded=0;expand(id,0)}
function compare(id){
 if(id)pair=[id,pair[1]===id?(id===70?620:70):pair[1]]
 history.replaceState(null,'',location.pathname+location.search)
 popup('<h2>Compare characters</h2><p>Choose two characters to see their records side by side.</p><div class="versus">'+pair.map((item,i)=>{
 const c=byId(item)
 return '<div><select aria-label="Character '+(i+1)+'" onchange="pair['+i+']=+this.value;compare()">'+[...roster].sort((a,b)=>a.name.localeCompare(b.name)).map(x=>'<option value="'+x.id+'" '+(x===c?'selected':x.id===pair[1-i]?'disabled':'')+'>'+x.name+'</option>').join('')+'</select><button onclick="profile('+item+')">'+portrait(c)+'</button><strong>'+c.alias+'</strong><p>'+c.pub+' · '+tag(c.role)+'</p>'+facts(c)+'<div class="caption">Selected performers</div><p>'+actors(c)+'</p></div>'
 }).join('')+'</div>')
}
function about(){
 popup('<h2>About Panelverse</h2><p>An independent fan guide to 50 DC and 50 Marvel characters. This editorial selection balances popular heroes, anti-heroes and villains. It is not a popularity ranking.</p><h3>Reading the atlas</h3><p>Publication starts with the featured identity’s debut, including earlier aliases, cameos and non-comic origins. Years can follow issue cover dates. Present means the character remains available for recurring stories across continuities. Roles, bases, teams and rivals are representative choices.</p><p>Select a name or dot in Timeline to expand a row. Shared years open together. The overview uses calendar spacing, while the expanded strip spaces credits evenly for readability. The arrow indicates continuation.</p><p>Film and TV counts cover selected productions through 2025, including animation, cameos and some archive roles. Series dates describe the show, not the actor’s tenure. Open-ended series reflect the coverage cutoff.</p><h3>Research & credits</h3><p>Profiles link to individual articles. For further reference, see '+['DC Comics','Marvel Comics','Superhero','Category:DC Comics supervillains','Category:Marvel Comics supervillains',...['DC Comics','Marvel Comics'].flatMap(p=>['List of films based on '+p+' publications','List of television series based on '+p+' publications'])].map(t=>link('https://en.wikipedia.org/wiki/'+t.replaceAll(' ','_'),t)).join(' · ')+'.</p><p>Issue samples show up to five matching entries from '+link('https://www.comichron.com/vitalstatistics/topcomicsbyyear.html','Comichron')+' annual charts, 2010–19. Orders are estimates for retailers and can include shared titles and different incarnations. Missing data does not mean zero sales.</p><p>Portraits load from '+link('https://akabab.github.io/superhero-api/','SuperHero API')+'. Characters and artwork belong to their respective rights holders. Original cityscape generated with AI. Barlow Condensed by Jeremy Tribby · '+link('OFL.txt','Font license')+'. Favorites stay in this browser.</p>')
}
function openHash(){const id=location.hash.match(/^#character-(\d+)$/)?.[1];if(byId(id))profile(+id)}
window.onhashchange=openHash
render();openHash()

