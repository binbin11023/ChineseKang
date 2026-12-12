(()=>{var Ce={back:"\u540E\u5899",front:"\u524D\u5899",left:"\u5DE6\u5899",right:"\u53F3\u5899"},ba={kangWall:"back",stoveSide:"left",stoveFacing:"front",windowWall:"auto",windowOffset:0,doorWall:"auto",doorOffset:.25,doorW:.9},rn=1e-9,ya=(n,t)=>n?n<0?"left":"right":t<0?"back":"front",Un=n=>n==="back"||n==="front";function _h(n){let t=n.kangWall??"back",[e,i]={back:[0,1],front:[0,-1],left:[1,0],right:[-1,0]}[t],s=n.stoveSide==="right"?-1:1,r=s*i,o=-s*e,a=r+e<0?n.roomL:0,l=o+i<0?n.roomW:0,c={back:t,front:ya(e,i),left:ya(-r,-o),right:ya(r,o)};return{xx:r,xz:o,zx:e,zz:i,ox:a,oz:l,walls:c,roomL:e?n.roomW:n.roomL,roomW:e?n.roomL:n.roomW,kangWallName:Ce[t],stoveWallName:Ce[c.left],chimneyWallName:Ce[n.flueType==="huidong"?c.left:c.right],facingName:Ce[n.stoveFacing==="side"?c.left:c.front]}}function Je(n,t,e){return[n.ox+t*n.xx+e*n.zx,n.oz+t*n.xz+e*n.zz]}function vh(n,t,e){return[(t-n.ox)*n.xx+(e-n.oz)*n.xz,(t-n.ox)*n.zx+(e-n.oz)*n.zz]}function xh(n,t,e,i,s,r){let o=Object.keys(n.walls).find(m=>n.walls[m]===t),a=Un(o),l=a?n.xx+n.xz<0:n.zx+n.zz<0,c=l?(a?n.roomL:n.roomW)-e-i:e,h=c+i,f=o==="right"?n.roomL:0,d=o==="front"?n.roomW:0;return{wall:t,localWall:o,start:c,end:h,roomStart:e,width:i,y0:s,y1:r,reversed:l,x0:a?c:f,x1:a?h:f,z0:a?d:c,z1:a?d:h}}function Ni(n,t){let{localWall:e,width:i,reversed:s}=n,r=(s?-1:1)*Math.cos(t)*i,o=(e==="right"||e==="front"?-1:1)*Math.sin(t)*i;return[(s?n.x1:n.x0)+(Un(e)?r:o),(s?n.z1:n.z0)+(Un(e)?o:r)]}function yh(n,t){let e=t.layout,i=c=>Un(c)?n.roomL:n.roomW,s=[["\u7095\u4F53",t.kangX0,t.kangX1,0,t.kangW,t.kangH],["\u7076\u53F0",t.stoveX0,t.stoveX1,t.stoveZ0,t.stoveZ1,t.stoveH],["\u70DF\u56F1",t.chimX0,t.chimX1,t.chimZ0,t.chimZ1,n.chimH]].map(([c,h,f,d,m,x])=>{let[g,p]=Je(e,h,d),[u,M]=Je(e,f,m);return{name:c,height:x,x0:Math.min(g,u),x1:Math.max(g,u),z0:Math.min(p,M),z1:Math.max(p,M)}}),r=(c,h,f,d)=>{let m=[];for(let x of s){if(f>=x.height-rn)continue;let g={back:x.z0,front:n.roomW-x.z1,left:x.x0,right:n.roomL-x.x1}[c];if(g+(Un(c)?x.z1-x.z0:x.x1-x.x0)<-t.roomWallT-rn||(d?g>=h-rn:g>rn))continue;let u=d&&g>0?Math.sqrt(h**2-g**2):h;m.push({lo:(Un(c)?x.x0:x.z0)-u,hi:Un(c)?x.x1:x.z1,name:x.name})}if(d&&e.window.wall===c&&e.window.y0<2-rn&&m.push({lo:e.window.roomStart-h,hi:e.window.roomStart+e.window.width,name:"\u7A97\u6237"}),!d&&n.windowWall==="auto"&&n.doorWall===c&&f<2-rn){let x=i(c)-n.doorOffset;m.push({lo:x-n.doorW-h,hi:x,name:"\u623F\u95E8"})}return m},o=(c,h,f,d,m,x)=>{let g=m==="auto",p=g?c?["right","front","left","back"]:["back","left","right","front"]:[m];for(let u of p){let M=i(u)-h,_=c?M-x:M/2+x,b=r(u,h,f,c),L=w=>b.filter(({lo:v,hi:S})=>w>v+rn&&w<S-rn),C=_;if(g&&!(u==="back"&&!c&&M<-rn)&&(C=[_,0,M,...b.flatMap(v=>[v.lo,v.hi])].filter(v=>v>=-rn&&v<=M+rn&&!L(v).length).sort((v,S)=>Math.abs(v-_)-Math.abs(S-_))[0],C===void 0))continue;let E=c?"\u623F\u95E8":"\u7A97\u6237",P=(w,v)=>{v>rn&&t.layoutWarnings.push(`${E}\u8D85\u51FA\u623F\u95F4${w} ${Math.round(v*1e3)||"\u4E0D\u8DB3 1"} mm`)};if(P(Un(u)?"\u5DE6\u5899":"\u540E\u6CBF",-C),P(Un(u)?"\u53F3\u5899":"\u524D\u6CBF",C-M),!g)for(let{name:w}of L(C))t.layoutWarnings.push(`${Ce[u]}${c?"\u623F\u95E8\u5F00\u542F\u8303\u56F4":"\u7A97\u6237"}\u4E0E${w}\u91CD\u53E0`);return xh(e,u,C,h,f,d)}return null},a=Math.min(n.roomH-n.windowH-.12,Math.max(t.kangH+.22,.95));e.window=o(!1,n.windowW,a,a+n.windowH,n.windowWall,n.windowOffset),e.window||(t.layoutWarnings.push("\u7A97\u6237\u65E0\u6CD5\u81EA\u52A8\u907F\u5F00\u6784\u4EF6\uFF0C\u8BF7\u8C03\u6574\u7A97\u5BBD\u6216\u4F4D\u7F6E"),e.window=xh(e,"back",(n.roomL-n.windowW)/2,n.windowW,a,a+n.windowH)),e.door=o(!0,n.doorW,0,2,n.doorWall,n.doorOffset),e.door||t.warnings.push("\u623F\u95E8\u65E0\u6CD5\u81EA\u52A8\u907F\u5F00\u6784\u4EF6\uFF0C\u672A\u5E03\u7F6E\u623F\u95E8\u3002\u8BF7\u8C03\u6574\u95E8\u5BBD\u6216\u4F4D\u7F6E\u3002"),!t.stoveOut&&n.stoveFacing==="side"&&t.stoveX0<=rn&&t.layoutWarnings.push(`\u7076\u53E3\u7D27\u8D34${e.stoveWallName}\uFF0C\u5F00\u53E3\u53D7\u963B`);let l=(c,h)=>{if(!h)return`${c}\u672A\u5E03\u7F6E`;let f=Un(h.wall)?"\u53F3":"\u524D",d=Number((i(h.wall)-h.roomStart-h.width).toFixed(3));return`${c}\u5728${Ce[h.wall]}\uFF0C\u8DDD${f}\u7AEF ${d} m`};e.summary=`\u7095\u9760${e.kangWallName} \xB7 \u7076\u5728${n.stoveSide==="right"?"\u53F3":"\u5DE6"}\u7AEF\uFF0C\u7076\u53E3\u671D${e.facingName} \xB7 ${l("\u95E8",e.door)} \xB7 ${l("\u7A97",e.window)}`}var on={huidong:{name:"\u56DE\u6D1E\u5F0F\uFF08\u5012\u5377\u5E18\uFF09",short:"\u56DE\u6D1E",desc:"\u70DF\u56F1\u4E0E\u7076\u540C\u5728\u4E00\u7AEF\u3002\u70DF\u6C14\u5148\u8FDB\u5916\u4FA7\u70DF\u9053\u8D70\u5230\u7095\u5C3E\uFF0C\u6298\u8FD4\u540E\u4ECE\u9760\u540E\u5899\u7684\u70DF\u9053\u56DE\u5230\u70DF\u56F1\u3002\u70DF\u6C14\u884C\u7A0B\u6700\u957F\u3001\u6362\u70ED\u6700\u5145\u5206\u3001\u7095\u9762\u6700\u5747\u5300\uFF0C\u9002\u5408\u51AC\u5B63\u95F4\u6B47\u70E7\u7095\u3001\u8981\u6C42\u84C4\u70ED\u7684\u60C5\u51B5\u3002"},zhidong:{name:"\u76F4\u6D1E\u5F0F",short:"\u76F4\u6D1E",desc:"\u70DF\u6C14\u7531\u5206\u70DF\u677F\u5206\u914D\u5230\u5404\u6761\u5E73\u884C\u70DF\u9053\uFF0C\u76F4\u884C\u5230\u7095\u5C3E\u6C47\u5408\u540E\u8FDB\u70DF\u56F1\u3002\u5B9E\u9645\u6392\u70DF\u6548\u679C\u548C\u5012\u70DF\u98CE\u9669\u9700\u73B0\u573A\u8BC4\u4F30\u3002"},huadong:{name:"\u82B1\u6D1E\u5F0F",short:"\u82B1\u6D1E",desc:"\u76F4\u6D1E\u5E03\u7F6E\uFF0C\u4F46\u5728\u6BCF\u6761\u70DF\u9053\u5185\u4EA4\u9519\u780C\u6321\u7816\uFF0C\u8BA9\u70DF\u6C14\u86C7\u5F62\u7ED5\u884C\u3002\u6362\u70ED\u9762\u79EF\u6700\u5927\u3001\u84C4\u70ED\u6700\u5F3A\uFF0C\u963B\u529B\u4E5F\u6700\u5927\uFF0C\u9002\u5408\u67F4\u591A\u3001\u80FD\u957F\u65F6\u95F4\u6301\u7EED\u70E7\u7095\u7684\u5BB6\u5EAD\u3002"}},Fi={luodi:{name:"\u843D\u5730\u7095",desc:"\u7095\u6D1E\u5E95\u90E8\u94FA 200~300mm \u5E72\u571F\u6216\u7089\u6E23\u505A\u4FDD\u6E29\u84C4\u70ED\u5C42\uFF0C\u9020\u4EF7\u4F4E\u3001\u84C4\u70ED\u597D\uFF0C\u519C\u6751\u81EA\u5EFA\u623F\u9996\u9009\u3002"},jiakong:{name:"\u67B6\u7A7A\u7095",desc:"\u7095\u5E95\u67B6\u7A7A\uFF0C\u5E95\u90E8\u5411\u5BA4\u5185\u6563\u70ED\uFF0C\u5347\u6E29\u5FEB\u3001\u70ED\u6548\u7387\u9AD8\uFF0C\u4F46\u84C4\u70ED\u8F83\u5F31\u3001\u9020\u4EF7\u7565\u9AD8\u3002"}},he={nanfang:{name:"\u5357\u65B9\u6E7F\u51B7\u533A",sub:"\u8D63\u5DDE\u3001\u6E58\u8D63\u3001\u6C5F\u5357\u3001\u95FD\u897F\u5317",heatDays:75,outdoorT:4,outSwing:3,indoorT:14,period:"12 \u6708\u4E2D ~ 2 \u6708\u4E2D",cold:"\u6700\u51B7\u6708\u5E73\u5747 7~9\u2103\uFF0C\u6781\u7AEF\u6700\u4F4E\u53EF\u5230 \u22125\u2103\uFF08\u8D63\u5DDE\u77F3\u57CE 2025-01-12 \u5B9E\u6D4B \u22125.3\u2103\uFF09\uFF1B\u5E74\u964D\u6C34\u91CF 1400~1700mm\uFF0C4\u20146 \u6708\u5360\u5168\u5E74 45% \u4EE5\u4E0A\u3002",focus:["<b>\u6E7F\u51B7\u662F\u4E3B\u8981\u77DB\u76FE\u3002</b>\u7EDD\u5BF9\u6E29\u5EA6\u4E0D\u7B97\u4F4E\uFF0C\u4F46\u6E7F\u5EA6\u9AD8\u3001\u9634\u96E8\u591A\uFF0C\u4F53\u611F\u6E29\u5EA6\u660E\u663E\u504F\u4F4E\u3002\u706B\u7095\u7684<b>\u8F90\u5C04\u53D6\u6696</b>\u5728\u8FD9\u79CD\u6C14\u5019\u4E0B\u6BD4\u7A7A\u8C03\u3001\u7535\u6696\u5668\u66F4\u8212\u670D\u3002","<b>\u91C7\u6696\u671F\u77ED \u2192 \u95F4\u6B47\u8FD0\u884C\u3002</b>\u63A8\u8350\u56DE\u6D1E\u5F0F\uFF08\u5012\u5377\u5E18\uFF09\uFF1A\u70DF\u6C14\u884C\u7A0B\u957F\u3001\u84C4\u70ED\u597D\u3001\u505C\u706B\u540E\u51C9\u5F97\u6162\uFF0C\u6700\u7701\u67F4\u3002","<b>\u9632\u6F6E\u662F\u7B2C\u4E00\u4F4D\u3002</b>\u56DE\u5357\u5929\u3001\u6885\u96E8\u5B63\u5730\u9762\u8FD4\u6F6E\u4E25\u91CD\uFF0C\u7095\u5E95\u5FC5\u987B\u6EE1\u94FA\u9632\u6F6E\u5C42\uFF0C\u4FDD\u6E29\u6750\u6599\u5FC5\u987B\u5E72\u71E5\u3002","<b>\u65E0\u971C\u671F\u957F\u3001\u51BB\u571F\u6D45\u3002</b>\u4E0D\u9700\u8981\u6DF1\u57FA\u7840\uFF0C\u843D\u5730\u7095\u5373\u53EF\u3002","<b>\u6CE8\u610F\u5012\u70DF\u98CE\u9669\u3002</b>\u70DF\u56F1\u51FA\u53E3\u6D41\u901F\u4E3A\u4F30\u7B97\u503C\uFF0C\u5B9E\u9645\u6392\u70DF\u60C5\u51B5\u9700\u73B0\u573A\u590D\u6838\u3002"],offSeason:"\u4E00\u5E74\u6709 9~10 \u4E2A\u6708\u4E0D\u70E7\u7095\uFF0C<b>\u5C01\u7095\u4E0E\u901A\u98CE\u9632\u6F6E\u6BD4\u70E7\u7095\u672C\u8EAB\u66F4\u91CD\u8981</b>\u2014\u2014\u7095\u6D1E\u662F\u7A7A\u8154\uFF0C\u957F\u671F\u5C01\u95ED\u5728\u6E7F\u70ED\u73AF\u5883\u91CC\u5FC5\u7136\u53D1\u9709\u3001\u8FD4\u6F6E\u3002"},jianghuai:{name:"\u6C5F\u6DEE\u8FC7\u6E21\u533A",sub:"\u5408\u80A5\u3001\u5357\u4EAC\u3001\u7696\u5317\u3001\u9102\u5317",heatDays:95,outdoorT:0,outSwing:4,indoorT:15,period:"11 \u6708\u5E95 ~ 3 \u6708\u521D",cold:"\u6700\u51B7\u6708\u5E73\u5747 2~4\u2103\uFF0C\u6781\u7AEF\u6700\u4F4E \u22128\u2103 \u5DE6\u53F3\uFF1B\u51AC\u5B63\u5E72\u6E7F\u4EA4\u66FF\uFF0C\u517C\u987E\u9632\u6F6E\u4E0E\u4FDD\u6E29\u3002",focus:["<b>\u51B7\u70ED\u4E24\u5934\u90FD\u8981\u7BA1\u3002</b>\u91C7\u6696\u671F\u6BD4\u5357\u65B9\u957F\u7EA6 20 \u5929\uFF0C\u4F46\u590F\u5B63\u540C\u6837\u6E7F\u70ED\uFF0C\u5C01\u7095\u9632\u6F6E\u4E0D\u80FD\u7701\u3002","<b>\u63A8\u8350\u56DE\u6D1E\u5F0F\u6216\u82B1\u6D1E\u5F0F\u3002</b>\u91C7\u6696\u671F\u63A5\u8FD1 3 \u4E2A\u6708\uFF0C\u84C4\u70ED\u597D\u7684\u7095\u578B\u66F4\u7701\u67F4\u3002","<b>\u56F4\u62A4\u7ED3\u6784\u6BD4\u706B\u91CF\u66F4\u503C\u94B1\u3002</b>\u5148\u628A\u540A\u9876\u4FDD\u6E29\u505A\u4E0A\uFF0C\u6BD4\u52A0\u5927\u6BCF\u6B21\u6295\u6599\u91CF\u5212\u7B97\u5F97\u591A\u3002"],offSeason:"\u6625\u79CB\u4E24\u5B63\u5404 2~3 \u4E2A\u6708\u4E0D\u70E7\u7095\uFF0C\u590F\u5B63\u5FC5\u987B\u901A\u98CE\u9632\u6F6E\uFF1B\u51AC\u5B63\u53EF\u8FDE\u7EED\u70E7\uFF0C\u84C4\u70ED\u5C42\u53EF\u4EE5\u8584\u4E00\u70B9\u3002"},huabei:{name:"\u5317\u65B9\u5BD2\u51B7\u533A",sub:"\u534E\u5317\u3001\u5173\u4E2D\u3001\u9C81\u897F\u5317",heatDays:135,outdoorT:-10,outSwing:6,indoorT:16,period:"11 \u6708\u4E2D ~ 3 \u6708\u4E2D",cold:"\u6700\u51B7\u6708\u5E73\u5747 \u22125~\u22121\u2103\uFF0C\u6781\u7AEF\u6700\u4F4E \u221218\u2103 \u5DE6\u53F3\uFF1B\u7A7A\u6C14\u5E72\u71E5\u3001\u96E8\u96EA\u5C11\u3002",focus:["<b>\u91C7\u6696\u671F\u8F83\u957F\u3002</b>\u6295\u6599\u9891\u7387\u548C\u65F6\u957F\u53EA\u7528\u4E8E\u6BD4\u8F83\u6A21\u62DF\u7ED3\u679C\uFF0C\u5B9E\u9645\u8FD0\u884C\u9700\u9075\u5FAA\u73B0\u573A\u65B9\u6848\u3002","<b>\u5E72\u71E5\u5C11\u96E8\uFF0C\u9632\u6F6E\u538B\u529B\u5C0F\u3002</b>\u9632\u6F6E\u5C42\u4ECD\u8981\u505A\uFF08\u9632\u6B62\u5730\u9762\u8FD4\u6F6E\uFF09\uFF0C\u4F46\u4E0D\u5FC5\u6309\u5357\u65B9\u6807\u51C6\u52A0\u539A\u3002","<b>\u4FDD\u6E29\u5C42\u53EF\u4EE5\u8584\u4E00\u4E9B\u3002</b>\u84C4\u70ED\u6BD4\u4FDD\u6E29\u66F4\u91CD\u8981\uFF0C\u843D\u5730\u7095 150~200mm \u5E72\u571F\u5373\u53EF\u3002","<b>\u70DF\u56F1\u8981\u4FDD\u6E29\u3002</b>\u5BA4\u5916\u6BB5\u70DF\u56F1\u7ED3\u9732\u7ED3\u971C\u4F1A\u8150\u8680\uFF0C\u5185\u58C1\u8981\u52FE\u7F1D\u5BC6\u5B9E\u3002"],offSeason:"4~10 \u6708\u4E0D\u70E7\u7095\uFF0C\u6C14\u5019\u5E72\u71E5\uFF0C<b>\u91CD\u70B9\u662F\u9632\u5C18\u3001\u9632\u9E1F\u7B51\u5DE2\u3001\u70DF\u56F1\u9632\u96E8</b>\uFF0C\u800C\u4E0D\u662F\u9632\u6F6E\u3002"},dongbei:{name:"\u4E1C\u5317\u4E25\u5BD2\u533A",sub:"\u8FBD\u5B81\u3001\u5409\u6797\u3001\u9ED1\u9F99\u6C5F",heatDays:180,outdoorT:-22,outSwing:8,indoorT:18,period:"10 \u6708\u4E2D ~ 4 \u6708\u4E2D",cold:"\u6700\u51B7\u6708\u5E73\u5747 \u221218~\u221210\u2103\uFF0C\u6781\u7AEF\u6700\u4F4E \u221230\u2103 \u4EE5\u4E0B\uFF1B\u91C7\u6696\u671F\u957F\u8FBE\u534A\u5E74\u3002",focus:["<b>\u8FD9\u662F\u706B\u7095\u7684\u8001\u5BB6\u3002</b>\u7095\u662F\u4E3B\u91C7\u6696\u8BBE\u5907\u800C\u975E\u8865\u5145\uFF0C\u84C4\u70ED\u5C42\u8981\u539A\uFF08250~300mm\uFF09\uFF0C\u7095\u9762\u677F\u914D\u7B4B\u8981\u8DB3\u3002","<b>\u6CE8\u610F\u51AC\u5B63\u901A\u98CE\u3002</b>\u52FF\u56E0\u5BA4\u5916\u5BD2\u51B7\u963B\u788D\u8FDB\u98CE\u6216\u6392\u70DF\u3002","<b>\u70DF\u56F1\u5FC5\u987B\u4FDD\u6E29\u3002</b>\u4E25\u5BD2\u5730\u533A\u70DF\u56F1\u5916\u58C1\u7ED3\u971C\u3001\u7ED3\u7126\u5F88\u5E38\u89C1\uFF0C\u5BA4\u5916\u6BB5\u5EFA\u8BAE\u505A\u4FDD\u6E29\u6216\u7528\u53CC\u5C42\u70DF\u9053\u3002","<b>\u51BB\u571F\u6DF1\u3002</b>\u843D\u5730\u7095\u7684\u5730\u9762\u5FC5\u987B\u505A\u5728\u51BB\u571F\u7EBF\u4EE5\u4E0B\u6216\u505A\u9632\u51BB\u80C0\u5904\u7406\u3002"],offSeason:"5~9 \u6708\u4E0D\u70E7\u7095\uFF0C\u6C14\u5019\u5E72\u71E5\u51C9\u723D\uFF0C<b>\u5C01\u7095\u4EE5\u9632\u5C18\u3001\u9632\u866B\u9F20\u3001\u9632\u96E8\u4E3A\u4E3B</b>\uFF1B\u505C\u706B\u540E\u8981\u5F7B\u5E95\u6E05\u7070\uFF0C\u9632\u6B62\u6B8B\u7070\u5438\u6F6E\u677F\u7ED3\u3002"}},Re={winter:{name:"\u51AC\u5B63 \xB7 \u91C7\u6696\u5B63",tag:"\u70E7\u7095",color:"#c2410c",headline:"\u70E7\u7095\u3001\u7761\u7095\u3001\u63A7\u6E29",sleep:["<b>\u5148\u786E\u8BA4\u71C3\u6599\u5B8C\u5168\u71C3\u5C3D\u3002</b>\u6CA1\u6709\u660E\u706B\u65F6\uFF0C\u4F59\u70EC\u4ECD\u53EF\u80FD\u4EA7\u751F\u4E00\u6C27\u5316\u78B3\uFF08CO\uFF09\u3002\u6709\u4F59\u706B\u6216\u65E0\u6CD5\u786E\u8BA4\u65F6\uFF0C\u4E0D\u8981\u5165\u7761\uFF0C\u4E0D\u8981\u4E3A\u4FDD\u6E29\u9650\u5236\u6392\u70DF\u3002","<b>\u4FDD\u6301\u901A\u98CE\u548C\u6392\u70DF\u7545\u901A\u3002</b>\u8BF7\u4E13\u4E1A\u4EBA\u5458\u73B0\u573A\u6838\u5B9E\u8FDB\u98CE\u3001\u6392\u70DF\u548C\u70DF\u9053\u6C14\u5BC6\u6027\u3002\u53EA\u7559\u7A97\u7F1D\u65E0\u6CD5\u4FDD\u8BC1\u901A\u98CE\u91CF\u3002","<b>\u5B89\u88C5\u5E76\u7EF4\u62A4 CO \u62A5\u8B66\u5668\u3002</b>\u6309\u4EA7\u54C1\u8BF4\u660E\u548C\u5F53\u5730\u8981\u6C42\u786E\u5B9A\u4F4D\u7F6E\u3001\u6D4B\u8BD5\u548C\u66F4\u6362\u3002CO \u65E0\u8272\u65E0\u5473\uFF0C\u6CA1\u95FB\u5230\u70DF\u5473\u6216\u62A5\u8B66\u5668\u672A\u54CD\u90FD\u4E0D\u80FD\u6392\u9664\u5371\u9669\u3002","<b>\u62A5\u8B66\u6216\u6000\u7591\u4E2D\u6BD2\u65F6\uFF0C\u7ACB\u5373\u64A4\u5230\u5BA4\u5916\u7A7A\u6C14\u65B0\u9C9C\u5904\u3002</b>\u4ECE\u5BA4\u5916\u547C\u53EB\u6551\u63F4\uFF0C\u7591\u4F3C\u4E2D\u6BD2\u8BF7\u62E8\u6253 120\u3002\u672A\u7ECF\u6551\u63F4\u4EBA\u5458\u786E\u8BA4\u5B89\u5168\uFF0C\u4E0D\u8981\u8FD4\u56DE\u3002","\u7559\u610F\u88AB\u8925\u4E0B\u7684\u5B9E\u9645\u6E29\u5EA6\uFF0C\u907F\u514D\u957F\u65F6\u95F4\u63A5\u89E6\u8FC7\u70ED\u7684\u7095\u9762\u3002"],temp:[["30~45\u2103","\u8212\u9002\u533A\uFF0C\u88AB\u8925\u4E0B\u4F53\u611F\u521A\u597D"],["45~50\u2103","\u504F\u70ED\uFF0C\u8925\u5B50\u52A0\u539A\u5230 8~10cm"],[">55\u2103","\u8FC7\u70EB\uFF0C\u5FC5\u987B\u51CF\u706B\u6216\u52A0\u8925\u5B50"],["<25\u2103","\u504F\u51C9\uFF0C\u52FF\u9760\u9650\u5236\u6392\u70DF\u4FDD\u6E29"]],doList:["\u8BF7\u4E13\u4E1A\u4EBA\u5458\u5B9A\u671F\u68C0\u67E5\u7076\u5177\u3001\u70DF\u56F1\u548C\u70DF\u9053\uFF0C\u53CA\u65F6\u5904\u7406\u5835\u585E\u3001\u7834\u635F\u548C\u63A5\u7F1D\u677E\u52A8\u3002","\u53D1\u73B0\u6F0F\u70DF\u3001\u5012\u70DF\u6216\u6392\u70DF\u5F02\u5E38\u65F6\uFF0C\u505C\u6B62\u4F7F\u7528\uFF0C\u64A4\u5230\u5BA4\u5916\u5E76\u6C42\u52A9\u3002\u7ECF\u4E13\u4E1A\u4EBA\u5458\u68C0\u67E5\u5904\u7406\u540E\u518D\u4F7F\u7528\u3002","\u4F7F\u7528\u524D\u6838\u5B9E\u8BBE\u5907\u9002\u7528\u7684\u71C3\u6599\u3002\u6295\u6599\u91CF\u548C\u71C3\u70E7\u65F6\u957F\u53EA\u7528\u4E8E\u6A21\u62DF\u3002"],dont:["\u4E3A\u4FDD\u6E29\u95F7\u706B\u8FC7\u591C\u6216\u963B\u788D\u6392\u70DF\u3002","\u4EC5\u51ED\u706B\u7130\u7184\u706D\u3001\u95FB\u4E0D\u5230\u70DF\u5473\u6216\u62A5\u8B66\u5668\u672A\u54CD\u5224\u65AD\u5B89\u5168\u3002","\u7528\u62A5\u8B66\u5668\u4EE3\u66FF\u65E5\u5E38\u901A\u98CE\u548C\u70DF\u9053\u68C0\u67E5\u3002"]},spring:{name:"\u6625\u5B63 \xB7 \u505C\u706B\u5C01\u7095",tag:"\u5C01\u7095",color:"#7a8b99",headline:"\u505C\u7528\u524D\u786E\u8BA4\u65E0\u4F59\u706B\uFF0C\u68C0\u67E5\u79EF\u7070\u548C\u9632\u6F6E\u63AA\u65BD",when:"\u91C7\u6696\u5B63\u7ED3\u675F\u3001\u51C6\u5907\u957F\u671F\u505C\u7528\u65F6",doList:["<b>\u5148\u786E\u8BA4\u71C3\u6599\u5B8C\u5168\u71C3\u5C3D\u3001\u8BBE\u5907\u5F7B\u5E95\u51B7\u5374\u3002</b>\u65E0\u6CD5\u786E\u8BA4\u65F6\u4E0D\u8981\u6E05\u7070\u6216\u5C01\u95ED\u70DF\u9053\uFF0C\u8BF7\u4E13\u4E1A\u4EBA\u5458\u68C0\u67E5\u3002","\u6309\u7EF4\u62A4\u65B9\u6848\u6E05\u7406\u7076\u819B\u3001\u7095\u6D1E\u548C\u70DF\u56F1\u7684\u79EF\u7070\uFF0C\u68C0\u67E5\u63A5\u7F1D\u3001\u88C2\u7EB9\u53CA\u9632\u96E8\u8BBE\u65BD\u3002","\u8BF7\u4E13\u4E1A\u4EBA\u5458\u6839\u636E\u70DF\u9053\u7ED3\u6784\u548C\u73B0\u573A\u901A\u98CE\u6761\u4EF6\u786E\u5B9A\u505C\u7528\u671F\u95F4\u63D2\u677F\u3001\u6E05\u626B\u53E3\u548C\u901A\u98CE\u53E3\u7684\u72B6\u6001\u3002","\u6E05\u7406\u7095\u9762\uFF0C\u4FDD\u6301\u5E72\u71E5\uFF0C\u68C0\u67E5\u662F\u5426\u6709\u79EF\u6C34\u6216\u8FD4\u6F6E\u3002"],dont:["\u628A\u6BCF\u5929\u505C\u706B\u5F53\u4F5C\u957F\u671F\u505C\u7528\uFF0C\u672A\u786E\u8BA4\u65E0\u4F59\u706B\u5C31\u5C01\u95ED\u70DF\u9053\u3002","\u53EA\u6309\u5B63\u8282\u6216\u56FA\u5B9A\u5929\u6570\u5224\u65AD\u8BBE\u5907\u5DF2\u51B7\u5374\u3002"]},summer:{name:"\u590F\u5B63 \xB7 \u9694\u70ED\u9632\u6F6E",tag:"\u9694\u70ED",color:"#1a6fb4",headline:"\u957F\u671F\u505C\u7528\u65F6\u68C0\u67E5\u901A\u98CE\u4E0E\u9632\u6F6E",when:"\u505C\u7528\u671F\u95F4\uFF0C\u5C24\u5176\u662F\u6F6E\u6E7F\u591A\u96E8\u7684\u65F6\u6BB5",core:"\u84DD\u8272\u6C14\u6D41\u4EC5\u793A\u610F\u53EF\u80FD\u7684\u901A\u98CE\u8DEF\u5F84\u3002\u5B9E\u9645\u6C14\u6D41\u65B9\u5411\u548C\u901A\u98CE\u91CF\u53D6\u51B3\u4E8E\u73B0\u573A\u6761\u4EF6\u3002",doList:["<b>\u786E\u8BA4\u8BBE\u5907\u5DF2\u5B8C\u5168\u505C\u7528\u3002</b>\u6309\u73B0\u573A\u7EF4\u62A4\u65B9\u6848\u68C0\u67E5\u901A\u98CE\u3001\u9632\u96E8\u548C\u9632\u6F6E\u63AA\u65BD\u3002\u7076\u5177\u4ECD\u5728\u4F7F\u7528\u65F6\uFF0C\u4E0D\u80FD\u5957\u7528\u505C\u7528\u65B9\u6848\u3002","<b>\u7095\u9762\u94FA\u7AF9\u51C9\u5E2D\u3002</b>\u7AF9\u5E2D\u67B6\u7A7A\u900F\u6C14\uFF0C\u662F\u5357\u65B9\u590F\u5929\u7761\u7095\u7684\u6807\u914D\uFF1B\u4E0D\u8981\u94FA\u5851\u6599\u5E03\u6216\u4E0D\u900F\u6C14\u7684\u57AB\u5B50\u3002",'<b>\u590F\u5929\u53EF\u4EE5\u7EE7\u7EED\u7761\u7095\u3002</b>\u7816\u77F3\u84C4\u70ED + \u7095\u6D1E\u901A\u98CE\uFF0C\u7095\u9762\u6BD4\u6728\u5E8A\u3001\u677F\u5E8A\u51C9\u5FEB\uFF0C\u662F\u5357\u65B9"\u590F\u5929\u7761\u7095"\u7684\u4F20\u7EDF\u505A\u6CD5\u3002',"<b>\u6885\u96E8\u5B63\u6BCF\u6708\u67E5\u4E00\u6B21\u7095\u9762\u3002</b>\u6478\u4E00\u6478\u6709\u6CA1\u6709\u8FD4\u6F6E\u3001\u95FB\u4E00\u95FB\u6709\u6CA1\u6709\u9709\u5473\uFF1B\u53D1\u73B0\u9709\u70B9\u7528\u9152\u7CBE\u64E6\u51C0\u5E76\u52A0\u5F3A\u901A\u98CE\u3002","<b>\u7095\u4E0A\u4E0D\u8981\u5806\u6742\u7269\u3002</b>\u8863\u67DC\u3001\u7EB8\u7BB1\u538B\u5728\u7095\u9762\u4E0A\u4F1A\u6321\u4F4F\u901A\u98CE\uFF0C\u4E5F\u5BB9\u6613\u53D1\u9709\u3002","\u5BA4\u5916\u7076\u8FD8\u8981\u68C0\u67E5\u7076\u95F4\u7684\u901A\u98CE\u3001\u9632\u96E8\u548C\u6392\u6C34\u60C5\u51B5\u3002"],dont:["\u6309\u52A8\u753B\u81EA\u884C\u8C03\u6574\u63D2\u677F\u6216\u6253\u5F00\u70DF\u9053\u68C0\u4FEE\u53E3\u3002","\u5728\u7095\u9762\u4E0A\u94FA\u5851\u6599\u5E03\u3001\u6A61\u80F6\u57AB\u9694\u6F6E\u2014\u2014\u6F6E\u6C14\u6563\u4E0D\u6389\uFF0C\u53CD\u800C\u5168\u90E8\u51DD\u7ED3\u5728\u57AB\u5B50\u4E0B\u9762\u3002","\u5F80\u7095\u6D1E\u91CC\u55B7\u6740\u866B\u5242\u6216\u653E\u6A1F\u8111\u4E38\u2014\u2014\u590F\u5B63\u70E7\u7095\u65F6\u6B8B\u7559\u7269\u4F1A\u968F\u70DF\u6C14\u8FDB\u5C4B\u3002"]},autumn:{name:"\u79CB\u5B63 \xB7 \u5F00\u7095\u51C6\u5907",tag:"\u5F00\u7095",color:"#c0843c",headline:"\u91CD\u65B0\u542F\u7528\u524D\u68C0\u67E5\u70DF\u9053\u548C\u901A\u98CE",when:"\u957F\u671F\u505C\u7528\u540E\u3001\u91CD\u65B0\u542F\u7528\u524D",doList:["<b>\u8BF7\u4E13\u4E1A\u4EBA\u5458\u68C0\u67E5\u6392\u70DF\u7CFB\u7EDF\u3002</b>\u91CD\u70B9\u6392\u67E5\u7095\u6D1E\u548C\u70DF\u56F1\u5185\u7684\u79EF\u7070\u3001\u6742\u7269\u3001\u9E1F\u5DE2\u53CA\u63A5\u7F1D\u677E\u52A8\u3002","\u7531\u4E13\u4E1A\u4EBA\u5458\u5904\u7406\u88C2\u7F1D\u548C\u635F\u574F\u90E8\u4EF6\uFF0C\u5E76\u590D\u6838\u6C14\u5BC6\u6027\u3001\u8FDB\u98CE\u3001\u6392\u70DF\u548C\u9632\u5012\u704C\u63AA\u65BD\u3002","\u6309\u4EA7\u54C1\u8BF4\u660E\u68C0\u67E5 CO \u62A5\u8B66\u5668\u7684\u5B89\u88C5\u4F4D\u7F6E\u3001\u4F9B\u7535\u3001\u6D4B\u8BD5\u7ED3\u679C\u548C\u4F7F\u7528\u671F\u9650\u3002","\u7531\u4E13\u4E1A\u4EBA\u5458\u6309\u73B0\u573A\u6761\u4EF6\u5B89\u6392\u70D8\u5E72\u548C\u8C03\u8BD5\uFF0C\u786E\u8BA4\u53EF\u4EE5\u4F7F\u7528\u540E\u518D\u542F\u7528\u3002"],dont:["\u81EA\u884C\u5C01\u5835\u6392\u70DF\u53E3\u8BD5\u70DF\u3002","\u4EC5\u51ED\u8089\u773C\u89C2\u5BDF\u6216\u62A5\u8B66\u5668\u81EA\u68C0\u7ED3\u679C\u5224\u65AD\u6392\u70DF\u6B63\u5E38\u3002"]}},vn=.24,Wr={in:{name:"\u5BA4\u5185\u7076",desc:"\u7076\u53F0\u4F4D\u4E8E\u5367\u5BA4\u5185\uFF0C\u6A21\u578B\u5C06\u7076\u4F53\u6563\u70ED\u8BA1\u5165\u623F\u95F4\u3002\u660E\u706B\u3001\u70DF\u5C18\u548C\u4E00\u6C27\u5316\u78B3\u98CE\u9669\u9700\u73B0\u573A\u8BC4\u4F30\uFF0C\u8BF7\u4E13\u4E1A\u4EBA\u5458\u6838\u5B9E\u8BE5\u5E03\u7F6E\u662F\u5426\u9002\u7528\u3002"},out:{name:"\u5BA4\u5916\u7076\uFF08\u7076\u5728\u5899\u5916\uFF09",desc:"\u7076\u53F0\u4F4D\u4E8E\u5367\u5BA4\u5916\uFF0C\u6A21\u578B\u4E0D\u8BA1\u7076\u4F53\u5411\u5367\u5BA4\u6563\u70ED\u3002\u7A7F\u5899\u70DF\u9053\u53CA\u63A5\u7F1D\u4ECD\u53EF\u80FD\u6F0F\u70DF\uFF0C\u8BF7\u4E13\u4E1A\u4EBA\u5458\u590D\u6838\u901A\u98CE\u3001\u6392\u70DF\u548C\u6C14\u5BC6\u6027\u3002"}},yn={wood:{name:"\u6728\u67F4\uFF08\u677E\u67F4/\u6742\u6728\uFF09",hv:15,vg:8,pot:.3,stove:.12,ash:.02,note:"\u6797\u533A\u677E\u67F4\u3001\u6742\u6728\u6613\u5F97\uFF0C\u70ED\u503C\u7EA6 15 MJ/kg\uFF0C\u71C3\u70E7\u5FEB\u3001\u706B\u529B\u731B\uFF0C\u9700\u6CE8\u610F\u6DFB\u67F4\u8282\u594F\u3002"},coal:{name:"\u8702\u7A9D\u7164 / \u578B\u7164",hv:20,vg:6.8,pot:.3,stove:.12,ash:.08,note:"\u706B\u529B\u7A33\u3001\u71C3\u70E7\u65F6\u95F4\u957F\u3001\u70DF\u6C14\u91CF\u8F83\u5C0F\uFF0C\u4F46\u70DF\u5C18\u548C\u4E8C\u6C27\u5316\u786B\u8F83\u591A\uFF0C\u5FC5\u987B\u4FDD\u8BC1\u70DF\u9053\u5BC6\u95ED\u3002"},charcoal:{name:"\u673A\u5236\u6728\u70AD",hv:30,vg:6.6,pot:.3,stove:.12,ash:.03,note:"\u6728\u70AD\u71C3\u70E7\u53EF\u80FD\u4EA7\u751F\u4E00\u6C27\u5316\u78B3\u3002\u6B64\u9009\u9879\u4EC5\u4F9B\u6A21\u62DF\uFF0C\u5207\u52FF\u5728\u5BA4\u5185\u70E7\u6728\u70AD\u3002"}},nr={wood:.5,coal:.9,charcoal:2.2},fi={tile:{name:"\u94FA\u5730\u7816\uFF08600\xD7600\uFF09",price:22,unit:"m\xB2"},vinyl:{name:"\u5730\u677F\u9769 / \u7095\u9769",price:18,unit:"m\xB2"},cement:{name:"\u6C34\u6CE5\u538B\u5149\u62B9\u9762",price:6,unit:"m\xB2"},mat:{name:"\u7AF9\u7095\u5E2D",price:25,unit:"m\xB2"}},Xn={brick:.4,cement:.4,sand:155,gravel:105,steel:3.45,slag:80,film:3,formwork:35.67,wood:1051,precast:50,labor:300,labor2:220,misc:550,alarm:130,rainCap:80,birdMesh:25,damper:60,grate:60,cleanDoor:40,pot:120,flashing:150,fibre:12,lintel:45,shelter:320,summerMat:25,bedding:90,transport:0,stoveDoor:null,ashDoor:null,ventCover:null,...Object.fromEntries(Object.entries(fi).map(([n,t])=>["finish_"+n,t.price]))},bn={climate:"nanfang",roomL:3.6,roomW:3.3,roomH:2.8,windowW:1.5,windowH:1.2,...ba,outdoorT:4,outSwing:3,indoorT:14,ach:.5,envelope:"raw",autoKang:!1,kangL:2.4,kangW:1.8,type:"luodi",insT:.2,flueH:.25,slabT:.1,plasterT:.03,finishT:.01,wallT:.24,partT:.12,flueType:"huidong",slabType:"cast",finish:"tile",stovePos:"in",stoveL:.9,stoveW:.9,inW:.24,inH:.2,inTopGap:.08,outW:.2,outH:.17,slope:.006,chimIn:.13,chimH:4.2,fuel:"wood",feedKg:10,burnH:3,burns:2,surfT:35,prices:{...Xn},optionalItems:{summerMat:!0,bedding:!0}},mn=1e-9,bh=.24*.115*.053+.01*(.24*.053+.115*.053+.24*.115);function _f(n,t,e){let i=e.flatMap(a=>[a.z0,a.z1]).filter(a=>n<a&&a<t),s=[n,...i.sort((a,l)=>a-l),t],r=0,o=null;for(let a=1;a<s.length;a++){let l=s[a]-s[a-1],c=(s[a]+s[a-1])/2;l>Math.max(r,mn)&&!e.some(h=>h.z0<=c&&c<=h.z1)&&(r=l,o=c)}return o}function ir(n){let t={...ba,...n},e=_h(t),i={...t,roomL:e.roomL,roomW:e.roomW},s={warnings:[],layout:e},r=ut=>s.warnings.push(ut),o=i.wallT,a=i.partT,l=i.type==="luodi",c=l?.03:0,h=l?0:.1,f=l?0:.1;s.dampT=c,s.airGap=h,s.baseSlabT=f,s.insT=i.insT,s.yIns0=c+h+f,s.yFloor=s.yIns0+i.insT,s.slabBottom=s.yFloor+i.flueH,s.slabTop=s.slabBottom+i.slabT,s.kangH=s.slabTop+i.plasterT+i.finishT,s.stoveH=s.kangH-.15,s.inTop=s.slabBottom-i.inTopGap,s.inBot=s.inTop-i.inH,s.grateY=Math.max(.06,s.inBot-.02),s.ashDepth=s.grateY,s.fireboxTop=s.stoveH-.06,s.fireboxH=s.fireboxTop-s.grateY,s.outTop=s.slabBottom-.05,s.outBot=s.outTop-i.outH,s.inBot<.08-mn&&r(`\u8FDB\u706B\u53E3\u5E95\u6807\u9AD8\u4EC5 ${(s.inBot*1e3).toFixed(0)}mm\uFF0C\u4F4E\u4E8E\u6A21\u578B\u53C2\u8003\u503C 80mm\u3002\u8BF7\u590D\u6838\u8FDB\u706B\u53E3\u53CA\u7070\u5751\u5C3A\u5BF8\u3002`),s.fireboxH<.18-mn&&r(`\u7076\u819B\u51C0\u9AD8\u4EC5 ${(s.fireboxH*1e3).toFixed(0)}mm\uFF0C\u4F4E\u4E8E\u6A21\u578B\u53C2\u8003\u503C 180mm\u3002\u8BF7\u590D\u6838\u7076\u53F0\u548C\u7089\u7BE6\u6807\u9AD8\u3002`),(i.inTopGap<.05||i.inTopGap>.1)&&r(`\u8FDB\u706B\u53E3\u4E0A\u6A90\u8DDD\u7095\u9762\u677F\u5E95 ${(i.inTopGap*1e3).toFixed(0)}mm\uFF0C\u89C4\u8303\u8981\u6C42 50~100mm\u3002`);let d=i.chimIn+.21;s.chimOuter=d;let m=i.flueType==="huidong";s.chimLeft=m;let x=i.stovePos==="out",g=vn;s.stoveOut=x,s.roomWallT=g;let p=x&&m;s.chimOutside=p;let u=x?0:Math.max(i.stoveL,m?d:0),M=m?0:d,_=i.kangL;i.autoKang&&(_=i.roomL-u-M,_=Math.max(1.4,Math.min(4.2,_)),i.roomL-u-M<1.4-mn&&r(`\u623F\u95F4\u957F ${i.roomL}m \u6263\u9664\u7076\u53F0\u548C\u70DF\u56F1\u540E\uFF0C\u7095\u957F\u53EA\u5269 ${(i.roomL-u-M).toFixed(2)}m\uFF0C\u5DF2\u6309 1.4m \u53D6\u503C\u3002\u5EFA\u8BAE\u52A0\u5927\u623F\u95F4\u6216\u7F29\u5C0F\u7076\u53F0\u3002`)),s.kangL=_,s.kangW=i.kangW,i.kangW>i.roomW-.6+mn&&r(`\u7095\u5BBD ${i.kangW}m \u8FC7\u5927\uFF0C\u623F\u95F4\u8FDB\u6DF1\u4EC5 ${i.roomW}m\uFF0C\u7095\u524D\u6D3B\u52A8\u7A7A\u95F4\u4E0D\u8DB3 0.6m\u3002`),i.kangW<1.2&&r(`\u7095\u5BBD ${i.kangW}m \u504F\u5C0F\uFF0C\u70DF\u9053\u6392\u5E03\u56F0\u96BE\uFF0C\u5EFA\u8BAE\u4E0D\u5C0F\u4E8E 1.5m\u3002`);let b=u+_+M;s.kangX0=x?0:u+Math.max(0,(i.roomL-b)/2),s.kangX1=s.kangX0+_,s.kangZ0=0,s.kangZ1=i.kangW,x&&!i.autoKang&&s.kangX1+M<i.roomL-.05&&r(`\u5BA4\u5916\u7076\u6A21\u578B\u4E2D\u7095\u4F53\u8D34\u8FD1${e.stoveWallName}\uFF0C\u53E6\u4E00\u7AEF\u8DDD${Ce[e.walls.right]}\u8FD8\u6709 ${(i.roomL-M-s.kangX1).toFixed(2)}m\u3002\u53EF\u52FE\u9009\u201C\u7095\u957F\u81EA\u52A8\u9002\u914D\u623F\u95F4\u201D\u3002`),s.inX0=s.kangX0+o,s.inX1=s.kangX1-o,s.inZ0=0,s.inZ1=i.kangW-o,s.inL=s.inX1-s.inX0,s.inW=s.inZ1-s.inZ0,s.slope=i.slope,s.rise1=s.slope*Math.max(.5,s.inL),s.riseTotal=i.flueType==="huidong"?s.rise1*2:s.rise1,s.yFlueMax=s.yFloor+s.riseTotal,s.slope<.005&&r(`\u70DF\u9053\u5761\u5EA6 ${(s.slope*1e3).toFixed(1)}\u2030\uFF0C\u89C4\u8303\u8981\u6C42\u4E0D\u5C0F\u4E8E 5\u2030\u3002`),s.outBot<s.yFlueMax-mn&&r(`\u51FA\u70DF\u53E3\u5E95\u6807\u9AD8 ${(s.outBot*1e3).toFixed(0)}mm \u4F4E\u4E8E\u70DF\u9053\u6700\u9AD8\u5E95\u9762 ${(s.yFlueMax*1e3).toFixed(0)}mm\uFF0C\u4F1A\u5F62\u6210\u5012\u5761\u79EF\u7070\u3002\u5EFA\u8BAE\u51CF\u5C0F\u51FA\u70DF\u53E3\u9AD8\u5EA6\u6216\u52A0\u5927\u70DF\u9053\u9AD8\u5EA6\u3002`);let C=i.flueType==="huidong"?[2,4,6]:[2,3,4,5,6],E=null;for(let ut of C){let zt=(s.inW-(ut-1)*a)/ut;if(zt<.15||zt>.42)continue;let Jt=Math.abs(zt-.24);(!E||Jt<E.score)&&(E={n:ut,w:zt,score:Jt})}E||(E={n:2,w:(s.inW-a)/2,score:99},r(`\u7095\u5BBD ${i.kangW}m \u4E0B\u65E0\u6CD5\u6392\u5E03\u51FA\u5BBD\u5EA6\u5408\u7406\u7684\u70DF\u9053\uFF0815~42cm\uFF09\uFF0C\u5DF2\u6309 2 \u6761\u70DF\u9053\u5904\u7406\uFF0C\u8BF7\u68C0\u67E5\u7095\u5BBD\u3002`)),s.nCh=E.n,s.chW=E.w,s.channels=[];for(let ut=0;ut<s.nCh;ut++){let zt=ut*(s.chW+a);s.channels.push({i:ut,z0:zt,z1:zt+s.chW,zc:zt+s.chW/2,baffles:[]})}s.parts=[];for(let ut=0;ut<s.nCh-1;ut++)s.parts.push(s.channels[ut].z1+a/2);let P=.24,w=.24;s.headT=P,s.mergeT=w,s.xA=s.inX0+P,s.xB=s.inX1-w,s.partLen=s.xB-s.xA;let v=s.nCh/2,S;if(i.flueType==="huidong"){let ut=s.channels[v],zt=s.channels[s.nCh-1];S=(ut.z0+zt.z1)/2}else S=s.inW/2;let N=S-i.stoveW/2,B=m?d:0;N<B&&(N=B,S=N+i.stoveW/2);let W=N+i.stoveW;W>i.roomW-.5&&(W=i.roomW-.5,N=Math.max(B,W-i.stoveW),S=N+i.stoveW/2,r(`\u7076\u53F0\u8D85\u51FA\u623F\u95F4\u6D3B\u52A8\u533A\uFF0C\u5DF2\u6536\u81F3 z=${N.toFixed(2)}~${W.toFixed(2)}m\u3002`)),s.stoveX1=x?-g:s.kangX0,s.stoveX0=s.stoveX1-i.stoveL,s.stoveZ0=N,s.stoveZ1=W,s.inZ=S,s.portZ0=S-i.inW/2,s.portZ1=S+i.inW/2,s.throatX0=s.stoveX1,s.throatX1=s.inX0,s.throatLen=s.throatX1-s.throatX0,s.outZ=Math.min(d/2,.18),s.outZ0=s.outZ-i.outW/2,s.outZ1=s.outZ+i.outW/2,i.outW>d-.04+mn&&r(`\u51FA\u70DF\u53E3\u5BBD ${i.outW}m \u8D85\u8FC7\u6A21\u578B\u53EF\u7528\u5BBD\u5EA6 ${(d-.04).toFixed(2)}m\u3002`),s.outBot<.1-mn&&r(`\u51FA\u70DF\u53E3\u5E95\u6807\u9AD8\u4EC5 ${(s.outBot*1e3).toFixed(0)}mm\uFF0C\u8FC7\u4F4E\u6613\u79EF\u7070\uFF0C\u5EFA\u8BAE \u2265100mm\u3002`),p?(s.chimX0=-(g+d),s.chimX1=-g):m?(s.chimX0=s.kangX0-d,s.chimX1=s.kangX0):(s.chimX0=s.kangX1,s.chimX1=s.kangX1+d),s.chimZ0=0,s.chimZ1=d;let H=(s.chimX0+s.chimX1)/2,$=(s.chimZ0+s.chimZ1)/2;s.chimOutlet=[H,i.chimH,$],s.layoutWarnings=[];let G=(ut,zt,Jt)=>{if(!(Jt>mn))return"";let Qt=Math.round(Jt*1e3),we=`${ut}${zt} ${Qt||"\u4E0D\u8DB3 1"} mm`;return s.layoutWarnings.push(we),we},z=(ut,zt,Jt,Qt,we,ve)=>{let fe=Ee=>"\u8D85\u51FA\u623F\u95F4"+{...Ce,back:"\u540E\u6CBF",front:"\u524D\u6CBF"}[e.walls[Ee]];ve?G(ut,"\u4FB5\u5165\u623F\u95F4"+e.stoveWallName,Jt+g):G(ut,fe("left"),-zt);let oe=ve?"":G(ut,fe("right"),Jt-i.roomL);G(ut,fe("back"),-Qt);let ue=G(ut,fe("front"),we-i.roomW);return{right:oe,front:ue}},tt=z("\u7095\u4F53",s.kangX0,s.kangX1,s.kangZ0,s.kangZ1,!1);z("\u7076\u53F0",s.stoveX0,s.stoveX1,s.stoveZ0,s.stoveZ1,x);let ct=z("\u70DF\u56F1\u5916\u58C1",s.chimX0,s.chimX1,s.chimZ0,s.chimZ1,p);yh(t,s),s.warnings.push(...s.layoutWarnings),x&&s.stoveX0<-(g+2.4)&&r(`\u7076\u53F0\u79BB\u623F\u95F4\u5DE6\u5899 ${(g+i.stoveL).toFixed(2)}m\uFF0C\u5BA4\u5916\u7076\u95F4\u8FDB\u6DF1\u8F83\u5927\uFF0C\u6CE8\u610F\u9632\u96E8\u906E\u853D\u3002`),s.pathLen=i.flueType==="huidong"?2*s.partLen+2*w:s.partLen+P+w;let rt=[],it=(ut,zt,Jt,Qt,we,ve,fe,oe,ue,Ee={})=>{we-Qt<1e-4||fe-ve<1e-4||ue-oe<1e-4||rt.push({id:ut,group:zt,mat:Jt,x0:Qt,x1:we,y0:ve,y1:fe,z0:oe,z1:ue,...Ee})};l&&it("damp","damp","damp",s.kangX0,s.kangX1,0,c,s.kangZ0,s.kangZ1),l||it("base","base","concrete",s.inX0,s.inX1,h,h+f,s.inZ0,s.inZ1),it("ins","ins","slag",s.inX0,s.inX1,s.yIns0,s.yFloor,s.inZ0,s.inZ1);let Ut=c;s.yWall0=Ut;let I=m?s.xB-.15:s.xA+.15;s.cleanX=I;let q=I-.06,et=I+.06,J=s.yFloor+.03,at=s.yFloor+.15,gt=(ut,zt,Jt,Qt,we)=>it(ut,"kangWall","brick",zt,Jt,Qt,we,s.inZ1,s.kangZ1);gt("kangWallFrontLeft",s.kangX0,q,Ut,s.slabBottom),gt("kangWallFrontRight",et,s.kangX1,Ut,s.slabBottom),gt("kangWallFrontSill",q,et,Ut,J),gt("kangWallFrontLintel",q,et,at,s.slabBottom);let St=(ut,zt,Jt,Qt,we)=>{let ve=[],fe=we.flatMap(ue=>[ue.z0,ue.z1]).filter(ue=>ue>Jt&&ue<Qt),oe=[Jt,...new Set(fe),Qt].sort((ue,Ee)=>ue-Ee);for(let ue=0;ue<oe.length-1;ue++){let Ee=oe[ue],Wn=oe[ue+1],T=we.filter(X=>X.z0<Wn&&X.z1>Ee).sort((X,Z)=>X.y0-Z.y0),k=ut;for(let[X,Z]of T.entries()){let O=Math.min(Z.y0,zt);O>k&&ve.push({suffix:`${ue}Below${X}`,y0:k,y1:O,z0:Ee,z1:Wn}),k=Math.max(k,Z.y1)}zt>k&&ve.push({suffix:ue,y0:k,y1:zt,z0:Ee,z1:Wn})}return ve},Vt=(ut,zt,Jt,Qt,we,ve,fe,oe,ue)=>{for(let Ee of St(we,ve,fe,oe,ue))it(ut+Ee.suffix,zt,"brick",Jt,Qt,Ee.y0,Ee.y1,Ee.z0,Ee.z1)},Nt=[{z0:s.portZ0,z1:s.portZ1,y0:s.inBot,y1:s.inTop}],Pt={z0:s.outZ0,z1:s.outZ1,y0:s.outBot,y1:s.outTop};m&&Nt.push(Pt),s.roomWalls={};for(let ut of["back","front","left","right"]){let zt=[e.window,e.door].filter(Qt=>Qt?.localWall===ut).map(Qt=>({z0:Qt.start,z1:Qt.end,y0:Qt.y0,y1:Qt.y1}));ut==="left"&&x&&zt.push(...Nt);let Jt=ut==="back"||ut==="front";s.roomWalls[ut]=St(0,i.roomH,Jt?0:-g,Jt?i.roomL:i.roomW+g,zt)}s.roomLeftWall=s.roomWalls.left;let R=!p&&i.chimH>=i.roomH&&s.chimX0<i.roomL+g?[{y0:s.chimX0,y1:s.chimX1,z0:s.chimZ0,z1:s.chimZ1}]:[];s.ceilingPanels=St(-g,i.roomL+g,-g,i.roomW,R).map(({y0:ut,y1:zt,z0:Jt,z1:Qt})=>({x0:ut,x1:zt,z0:Jt,z1:Qt})),Vt("leftWall","kangWall",s.kangX0,s.inX0,Ut,s.slabBottom,s.inZ0,s.inZ1,Nt),Vt("rightWall","kangWall",s.inX1,s.kangX1,Ut,s.slabBottom,s.inZ0,s.inZ1,m?[]:[Pt]);let Rt=(ut,zt,Jt)=>{let Qt=s.parts[ut];it(`part${ut}`,"partition","brick",zt,Jt,s.yFloor,s.slabBottom,Qt-a/2,Qt+a/2)};if(i.flueType==="huidong"){for(let ut=0;ut<s.nCh-1;ut++){let zt=ut===v-1;Rt(ut,zt?s.inX0:s.xA,s.xB)}it("splitBoard","partition","brick",s.inX0,s.inX0+.12,s.yFloor,s.slabBottom,s.inZ-.03,s.inZ+.03,{wedge:!0})}else{for(let ut=0;ut<s.nCh-1;ut++)Rt(ut,s.xA,s.xB);for(let ut=0;ut<s.nCh-1;ut++){let zt=s.parts[ut];it(`split${ut}`,"partition","brick",s.inX0,s.inX0+.12,s.yFloor,s.slabBottom,zt-.03,zt+.03,{wedge:!0})}if(i.flueType==="huadong"){let ut=Math.max(.45,s.chW*1.6),zt=.12,Jt=Math.max(2,Math.floor(s.partLen/ut)),Qt=s.partLen/Jt>zt+1e-8?Jt:1,we=Array.from({length:Qt},(fe,oe)=>s.xA+(oe+.5)*s.partLen/Qt),ve=we.findIndex(fe=>Math.abs(fe-I)<=zt/2+1e-8);s.baffles=[];for(let fe=0;fe<s.nCh;fe++){let oe=s.channels[fe],ue=fe===s.nCh-1&&ve>=0?ve%2===0:fe%2===1;for(let[Ee,Wn]of we.entries()){let T=Ee%2===0?ue:!ue,k=s.chW*.5,X=Wn-zt/2,Z=Wn+zt/2,O=T?oe.z0:oe.z1-k,lt=T?oe.z0+k:oe.z1;it(`baffle${fe}_${Ee+1}`,"partition","brick",X,Z,s.yFloor,s.slabBottom,O,lt);let bt={x:Wn,x0:X,x1:Z,z0:O,z1:lt,gapZ:T?(lt+oe.z1)/2:(oe.z0+O)/2};s.baffles.push(bt),oe.baffles.push(bt)}}}}let wt=i.flueType==="huidong"?s.parts[v-1]:null;if(i.flueType==="huidong"?(it("slopeSupply","ins","slag",s.inX0,s.inX1,s.yFloor,s.yFloor+s.rise1,wt,s.inZ1,{wedge:{lowAt:"x0"}}),it("slopeReturnPad","ins","slag",s.inX0,s.inX1,s.yFloor,s.yFloor+s.rise1,s.inZ0,wt),it("slopeReturn","ins","slag",s.inX0,s.inX1,s.yFloor+s.rise1,s.yFloor+s.rise1*2,s.inZ0,wt,{wedge:{lowAt:"x1"}})):it("slopeMain","ins","slag",s.inX0,s.inX1,s.yFloor,s.yFloor+s.rise1,s.inZ0,s.inZ1,{wedge:{lowAt:"x0"}}),it("slab","slab","concrete",s.kangX0,s.kangX1,s.slabBottom,s.slabTop,s.kangZ0,s.kangZ1),it("plaster","plaster","mortar",s.kangX0,s.kangX1,s.slabTop,s.slabTop+i.plasterT,s.kangZ0,s.kangZ1),it("finish","finish","finish",s.kangX0,s.kangX1,s.slabTop+i.plasterT,s.kangH,s.kangZ0,s.kangZ1),it("kangyan","kangyan","wood",s.kangX0,s.kangX1,s.slabBottom+.02,s.kangH+.005,s.kangZ1-.02,s.kangZ1+.05),it("cleanout","cleanout","iron",q,et,J,at,s.kangZ1-.005,s.kangZ1+.02),!l)for(let ut of[.3,.7]){let zt=s.kangX0+s.kangL*ut;it(`vent${ut}`,"cleanout","iron",zt-.08,zt+.08,.02,.12,s.kangZ1-.005,s.kangZ1+.02)}let Et=.12,dt=s.stoveX1;s.fbX0=s.stoveX0+Et,s.fbX1=dt,s.fbZ0=s.stoveZ0+Et,s.fbZ1=s.stoveZ1-Et,it("stoveBack","stove","brick",s.stoveX0,dt,0,s.stoveH,s.stoveZ0,s.fbZ0),i.stoveFacing==="side"?(it("stoveFront","stove","brick",s.stoveX0,dt,0,s.stoveH,s.fbZ1,s.stoveZ1),it("stoveLeftB","stove","brick",s.stoveX0,s.fbX0,s.fireboxTop,s.stoveH,s.fbZ0,s.fbZ1),it("stoveLeftC","stove","brick",s.stoveX0,s.fbX0,s.grateY,s.grateY+.04,s.fbZ0,s.fbZ1)):(it("stoveLeft","stove","brick",s.stoveX0,s.fbX0,0,s.stoveH,s.fbZ0,s.fbZ1),it("stoveFrontA","stove","brick",s.stoveX0,s.fbX0,0,s.stoveH,s.fbZ1,s.stoveZ1),it("stoveFrontB","stove","brick",s.fbX0,dt,s.fireboxTop,s.stoveH,s.fbZ1,s.stoveZ1),it("stoveFrontC","stove","brick",s.fbX0,dt,s.grateY,s.grateY+.04,s.fbZ1,s.stoveZ1)),it("grate","grate","iron",s.fbX0,s.fbX1,s.grateY-.02,s.grateY,s.fbZ0,s.fbZ1);let $t=Math.min(.26,(s.fbX1-s.fbX0)/2-.03),At=(s.fbX0+s.fbX1)/2,A=(s.fbZ0+s.fbZ1)/2;s.pot={x:At,z:A,r:$t},it("stoveTopA","stove","mortar",s.stoveX0,dt,s.stoveH-.06,s.stoveH,s.stoveZ0,A-$t),it("stoveTopB","stove","mortar",s.stoveX0,dt,s.stoveH-.06,s.stoveH,A+$t,s.stoveZ1),it("stoveTopC","stove","mortar",s.stoveX0,At-$t,s.stoveH-.06,s.stoveH,A-$t,A+$t),it("stoveTopD","stove","mortar",At+$t,dt,s.stoveH-.06,s.stoveH,A-$t,A+$t);for(let[ut,zt,Jt]of[["fireDoor",s.grateY+.04,s.fireboxTop],["ashDoor",.02,s.grateY-.03]])i.stoveFacing==="side"?it(ut,"door","iron",s.stoveX0-.012,s.stoveX0+.01,zt,Jt,s.fbZ0+.03,s.fbZ1-.03,{open:!0}):it(ut,"door","iron",s.fbX0+.03,s.fbX1-.03,zt,Jt,s.stoveZ1-.01,s.stoveZ1+.012,{open:!0});let y=.105,V=s.chimX0,Q=s.chimX1,st=s.chimZ0,K=s.chimZ1,Ct=V+y,pt=Q-y,vt=st+y,Zt=K-y;s.chimInX0=Ct,s.chimInX1=pt,s.chimInZ0=vt,s.chimInZ1=Zt;let ot=m?"chimL":"chimR";it("chimBack",ot,"brick",V,Q,0,i.chimH,st,vt),it("chimFront",ot,"brick",V,Q,0,i.chimH,Zt,K),m?(it("chimLeft",ot,"brick",V,Ct,0,i.chimH,vt,Zt),Vt("chimRight",ot,pt,Q,0,i.chimH,vt,Zt,[Pt])):(Vt("chimLeft",ot,V,Ct,0,i.chimH,vt,Zt,[Pt]),it("chimRight",ot,"brick",pt,Q,0,i.chimH,vt,Zt)),it("chimCap",ot,"concrete",V-.05,Q+.05,i.chimH,i.chimH+.04,st-.05,K+.05),it("chimCap2",ot,"concrete",V-.02,Q+.02,i.chimH+.1,i.chimH+.14,st-.02,K+.02),it("chimCapPost",ot,"iron",H-.02,H+.02,i.chimH+.04,i.chimH+.1,$-.02,$+.02),it("huifeng",ot,"iron",H-.06,H+.06,.03,.13,K-.005,K+.02),p?(it("outPort","port","port",s.chimInX1-.02,s.inX0+.02,s.outBot,s.outTop,s.outZ0,s.outZ1),s.outPortLen=o+g+y):m?(it("outPort","port","port",s.kangX0-.02,s.inX0+.02,s.outBot,s.outTop,s.outZ0,s.outZ1),s.outPortLen=o):(it("outPort","port","port",s.inX1-.02,s.kangX1+.02,s.outBot,s.outTop,s.outZ0,s.outZ1),s.outPortLen=o),it("inPort","port","port",s.throatX0-.02,s.throatX1+.02,s.inBot,s.inTop,s.portZ0,s.portZ1),s.boxes=rt;let ft=(s.yFlueMax+s.slabBottom)/2,kt=(Math.max(s.yFlueMax,s.outBot)+s.outTop)/2,Ot=s.xB+w/2,Tt=m?s.xA-P/2:Ot,Yt={kind:"chimney",pts:[[Tt,kt,s.outZ],[m?pt:Ct,kt,s.outZ],[H,kt,$],s.chimOutlet]},Gt=rt.filter(ut=>ut.group==="partition"&&ut.wedge),ne=m?v:0,U=_f(Math.max(s.fbZ0,s.portZ0,s.channels[ne].z0),Math.min(s.fbZ1,s.portZ1,s.inZ1),Gt),mt=Math.max(s.grateY,s.yFloor,s.inBot),j=Math.min(s.fireboxTop,s.inTop);s.flow=[],s.smokeRoutes=[];let nt=U===null||j-mt<=mn,xt=s.outTop-s.yFlueMax<=mn,yt=nt?"\u8FDB\u706B\u53E3\u6CA1\u6709\u8D2F\u901A\u51C0\u7A7A":"",Bt=xt?"\u51FA\u70DF\u53E3\u6CA1\u6709\u8D2F\u901A\u51C0\u7A7A":"";if(s.clearanceWarnings=[yt,Bt].filter(Boolean),s.clearanceWarnings.length)r(s.clearanceWarnings.join("\u3001")+(xt?"\uFF0C\u70DF\u6C14\u548C\u901A\u98CE\u52A8\u753B\u5DF2\u6682\u505C\u3002":"\uFF0C\u70DF\u6C14\u52A8\u753B\u5DF2\u6682\u505C\u3002"));else{let ut=(mt+j)/2,zt=(Math.max(...Gt.map(Qt=>Qt.x1))+s.xA)/2,Jt={kind:"trunk",pts:[[(s.fbX0+s.fbX1)/2,(s.grateY+s.fireboxTop)/2,(s.fbZ0+s.fbZ1)/2],[s.stoveX1,ut,U],[s.inX0,ut,U],[zt,ft,U]]};s.flow.push(Jt);for(let Qt of s.channels.slice(ne)){let we=[Ot,ft,Qt.zc],ve={kind:"supply",pts:[Jt.pts[3],[zt,ft,Qt.zc]]};for(let oe of Qt.baffles)ve.pts.push([oe.x0,ft,oe.gapZ],[oe.x1,ft,oe.gapZ]);ve.pts.push(we);let fe=[Jt,ve];if(s.flow.push(ve),m){let oe=s.channels[s.nCh-1-Qt.i].zc,ue={kind:"return",pts:[we,[Ot,ft,oe],[Tt,ft,oe],Yt.pts[0]]};fe.push(ue),s.flow.push(ue)}else ve.pts.push(Yt.pts[0]);fe.push(Yt),s.smokeRoutes.push(fe)}s.flow.push(Yt)}let Kt=(m?Ot:H)>=i.roomL-mn;s.smokeHitsRightWall=s.smokeRoutes.length>0&&Kt;let Ue=[tt.right,ct.right].filter(Boolean).join("\u3001");s.rightWallPauseReason=Ue||(Kt?`\u70DF\u9053\u4E0E\u623F\u95F4${Ce[e.walls.right]}\u76F8\u4EA4`:""),s.flowPauseReason=[s.rightWallPauseReason,tt.front].filter(Boolean).join("\u3001"),s.smokePauseReason=[s.flowPauseReason,...s.clearanceWarnings].filter(Boolean).join("\u3001"),s.ventPauseReason=[s.flowPauseReason,Bt].filter(Boolean).join("\u3001"),s.flowPauseReason&&(s.smokeRoutes=[],r("\u70DF\u6C14\u52A8\u753B\u5DF2\u6682\u505C\uFF0C\u901A\u98CE\u52A8\u753B\u5DF2\u6682\u505C\u3002\u4FEE\u6B63\u8D8A\u754C\u5C3A\u5BF8\u540E\u81EA\u52A8\u6062\u590D\u3002"));let se=(J+at)/2,qe=s.channels[s.nCh-1],fn=qe.zc,Ui=qe.baffles.filter(ut=>ut.x1>I),$r=Ui.length&&Ui[0].x0<=I?Ui[0].gapZ:fn,je=[[I,se,s.kangZ1+.06],[I,se,s.inZ1],[I,ft,$r]];for(let{x0:ut,x1:zt,gapZ:Jt}of Ui)ut>I&&je.push([ut,ft,Jt]),je.push([zt,ft,Jt]);if(je.push([Ot,ft,fn]),m){let ut=s.channels[0].zc;je.push([Ot,ft,ut],[Tt,ft,ut])}return je.push(...Yt.pts),s.ventHitsRightWall=!xt&&Kt,s.ventFlow=s.ventPauseReason?[]:[{pts:je,kind:"vent"}],s.dim={kangH:s.kangH,stoveH:s.stoveH,flueH:i.flueH,slabT:i.slabT,inBot:s.inBot,inTop:s.inTop,outBot:s.outBot,outTop:s.outTop,yFloor:s.yFloor,slabBottom:s.slabBottom,slabTop:s.slabTop,throatLen:s.throatLen,outPortLen:s.outPortLen},s}var vf=1100,Sa=1.293,Ma={wood:320,coal:280,charcoal:300},yf=30,sr={min:.5,max:40,step:.5},Nn={raw:{name:"\u73B0\u72B6\uFF1A240 \u7816\u5899\u65E0\u4FDD\u6E29 + \u5355\u5C42\u73BB\u7483 + \u65E0\u540A\u9876\u4FDD\u6E29",wallK:1.5,roofK:2,winK:2.8},roof:{name:"\u5DF2\u505A\u540A\u9876\u4FDD\u6E29\uFF08\u63A8\u8350\uFF0C\u6027\u4EF7\u6BD4\u6700\u9AD8\uFF09",wallK:1.5,roofK:1,winK:2.8},full:{name:"\u5916\u5899\u4FDD\u6E29 + \u540A\u9876\u4FDD\u6E29 + \u53CC\u5C42\u73BB\u7483",wallK:.9,roofK:.8,winK:2.2}},ht=n=>Math.round(n*10)/10,Ne=n=>Math.round(n*100)/100,Me=n=>Math.round(n*1e3)/1e3;function Mh(n){return(he[n.climate]||he.nanfang).heatDays}function rr(n,t){let e=yn[n.fuel],i=Nn[n.envelope]||Nn.raw,s={},r=Math.max(0,n.indoorT-n.outdoorT),o=n.windowW*n.windowH,a=2*(n.roomL+n.roomW)*n.roomH-o,l=n.roomL*n.roomW,c=n.roomL*n.roomW,h=n.roomL*n.roomW*n.roomH,f=i.wallK*a*r,d=i.roofK*l*r,m=.8*c*r,x=i.winK*o*r,g=.28*1.005*Sa*n.ach*h*r,p=f+d+m+x+g;s.heat={dT:r,wallArea:a,roofArea:l,floorArea:c,winArea:o,V:h,Qwall:f,Qroof:d,Qfloor:m,Qwin:x,Qinf:g,Qneed:p,perM2:p/c,share:[["\u5916\u5899",f],["\u5C4B\u9762/\u697C\u677F",d],["\u5730\u9762",m],["\u7A97",x],["\u51B7\u98CE\u6E17\u900F",g]].sort((Bt,Kt)=>Kt[1]-Bt[1])};let u=n.feedKg*e.hv/(n.burnH*3.6),M=n.feedKg/n.burnH,_=M*e.vg,b=_/3600*Sa,L=b*vf,C=n.inW*n.inH,E=n.chimIn*n.chimIn,P=t.nCh*t.chW*n.flueH,v=(n.flueType==="huidong"?t.nCh/2:t.nCh)*t.chW*n.flueH,S=_/3600/C,N=_/3600/E,B=_/3600/v,W=P*t.partLen+(n.flueType==="huidong"?2:1)*.24*t.inW*n.flueH*.5,H=W/(_/3600),$=Ma[n.fuel]-yf*Math.max(0,t.throatLen-.24);s.flue={P_fuel:u,burnRate:M,Vg:_,mDot:b,mCp:L,A_throat:C,A_chim:E,A_flueAll:P,A_leg:v,v_throat:S,v_chim:N,v_leg:B,cavityVol:W,tRes:H,dailyKg:n.feedKg*n.burns,T_g0:$};let G=(n.surfT+n.indoorT)/2+8,tt=L*($-G)*.85/1e3,ct=tt,rt=u*e.stove,it=t.stoveOut?0:rt,Ut=t.stoveOut?rt:0,I=u*e.pot,q=Math.max(0,u-ct-rt-I),et=$-ct*1e3/L,J=Math.max(25,et-.08*(et-20)),at=e.pot+e.stove+ct/u,gt=ct/u+it/u;s.absorb={QkMax:tt,Qk:ct,Qstove:rt,QstoveRoom:it,QstoveOut:Ut,Qpot:I,Qstack:q,T_g1:et,T_top:J,sysEta:at,roomEta:gt,ratioK:ct/u,ratioStove:rt/u,ratioStoveRoom:it/u,ratioPot:I/u,ratioStack:q/u};let St=t.kangL*t.kangW,Vt=St*(n.slabT+n.plasterT)*2400,Nt=t.boxes.filter(Bt=>Bt.group==="partition").reduce((Bt,Kt)=>Bt+(Kt.x1-Kt.x0)*(Kt.z1-Kt.z0)*.05*1800,0),Pt=t.boxes.filter(Bt=>Bt.group==="kangWall"&&Bt.y1===t.slabBottom).reduce((Bt,Kt)=>Bt+(Kt.x1-Kt.x0)*(Kt.z1-Kt.z0)*Math.min(.05,Kt.y1-Kt.y0)*1800,0),R=Vt*.92+(Nt+Pt)*.88,Rt=R*(n.surfT-n.indoorT)/1e3,wt=ct*n.burnH*3.6,Et=Rt/Math.max(.01,wt),dt=wt*1e3/R;s.warm={kangArea:St,mSlab:Vt,mPartTop:Nt,mWallTop:Pt,Ckang:R,E_store:Rt,E_perBurn:wt,burnsToTarget:Et,dTperBurn:dt,firstHours:Et*n.burnH,firstFuelKg:Et*n.feedKg};let $t=Math.max(60,J),At=353/(273+n.outdoorT),A=353/(273+$t),y=9.81*n.chimH*(At-A),V=353/(273+Ma[n.fuel]),Q=353/(273+Math.max(80,(Ma[n.fuel]+et)/2)),st=2*t.chW*n.flueH/(t.chW+n.flueH),K=2*n.inW*n.inH/(n.inW+n.inH),Ct=2*n.outW*n.outH/(n.outW+n.outH),pt=_/3600/(n.outW*n.outH),vt=.05*(n.chimH/n.chimIn)*A*N*N/2,Zt=1.6*V*S*S/2,ot=.05*(t.throatLen/K)*V*S*S/2,ft=.05*(t.outPortLen/Ct)*Q*pt*pt/2,kt=.05*(t.pathLen/st)*Q*B*B/2,Ot=1.2*Q*B*B/2,Tt=2*A*N*N/2,Yt=vt+Zt+ot+ft+kt+Ot+Tt;s.draft={dP_avail:y,dP_req:Yt,dP_chim:vt,dP_throat:Zt,dP_throatLen:ot,dP_outPort:ft,dP_flue:kt,dP_turn:Ot,dP_chimIO:Tt,Dh:st,Dh_throat:K,Dh_out:Ct,TchimGas:$t,rhoOut:At,rhoChim:A,ratio:y/Math.max(.01,Yt)},s.sim=Sh(n,t,{Ckang:s.warm.Ckang*1e3,QkW:s.absorb.Qk*1e3,QstoveW:s.absorb.QstoveRoom*1e3,V:s.heat.V});let Gt=p*24*3.6/1e3,ne=s.absorb.roomEta,U=n.feedKg*n.burns*e.hv*ne,mt=Gt/(e.hv*ne),j=Mh(n),nt=n.prices.fuelPrice??nr[n.fuel],xt=mt*j*nt,yt=1.5*10*.62*j;return s.econ={E_need_day:Gt,E_give_day:U,kgNeedDay:mt,kgGiveDay:n.feedKg*n.burns,roomFrac:ne,balance:Gt>0?U/Gt:null,heatDays:j,fuelPrice:nt,seasonFuelCost:xt,elecCost:yt},s.forecast=bf(n,s),s.checks=Mf(n,t,s),s.bom=wf(n,t),s.cost=Sf(s.bom),s}function wa(n,t){return n.outdoorT+(n.outSwing||0)*Math.cos((t-14)/24*2*Math.PI)}function Gr(n,t,e,i,s){let r=n.kangRoomUA*(t-e),o=n.UA*(e-i);return[Math.max(n.minT,t+(s*n.QkW-r)*60/n.Ckang),Math.max(n.minT,e+(r+s*n.QstoveW-o)*60/n.Croom)]}function Sh(n,t,e){let i=e.Ckang,s=e.V,r=s*1.2*1005+60*.02*1800*880,o=t.kangL*t.kangW,a=(t.kangL+t.kangW)*t.kangH*.8,l=n.type==="jiakong"?8.5:7,c=e.QkW,h=e.QstoveW,f=Nn[n.envelope]||Nn.raw,d=n.windowW*n.windowH,m=f.wallK*(2*(n.roomL+n.roomW)*n.roomH-d)+f.roofK*n.roomL*n.roomW+.8*n.roomL*n.roomW+f.winK*d+.28*1.005*Sa*n.ach*s,x=n.indoorT-2,g=n.indoorT-3,p=Math.min(x,g,n.outdoorT-(n.outSwing||0)),u={Ckang:i,Croom:r,UA:m,QkW:c,QstoveW:h,minT:p,kangRoomUA:l*o+1.5*a*.6},M={1:[17],2:[6,17],3:[6,12,18],4:[6,11,16,21]}[n.burns]||Array.from({length:n.burns},(G,z)=>(6+z*(16/n.burns))%24),_=Array(1440).fill(0),b=n.burnH*60;for(let G of M){let z=Math.round(G*60);for(let tt=0;tt<b;tt++)_[(z+tt)%_.length]+=Math.min(1,b-tt)}let C=4*_.length,E={t:[],Tk:[],Tr:[]},P,w;for(let G=0;G<C;G++){let z=G%_.length,tt=z/60;G===C-_.length&&(P=x,w=g),[x,g]=Gr(u,x,g,wa(n,tt),_[z]),G>=C-_.length&&(E.t.push(tt),E.Tk.push(x),E.Tr.push(g))}let v=E.Tk,S=E.Tr,N=G=>({max:Math.max(...G),min:Math.min(...G),avg:G.reduce((z,tt)=>z+tt,0)/G.length}),B=N(v),W=N(S),H=v.filter(G=>G>=35).length/60,$=S.filter(G=>G>=12).length/60;return{t:E.t,Tk:E.Tk,Tr:E.Tr,startTk:P,startTr:w,fire:_,starts:M,statK:B,statR:W,okHours:H,comfortHours:$,Kk:l,sideArea:a,...u}}function bf(n,t){let e=t.sim,i=60,s=n.indoorT-2,r=n.indoorT-3,o=s,a=[25,30,35,n.surfT],l={},c=[[0,s,r]],h=0;for(let v=0;v<2160;v++){[s,r]=Gr(e,s,r,n.outdoorT,1);let S=(v+1)*i/3600;for(let N of a)l[N]===void 0&&s>=N&&(l[N]=S);Math.abs(S-1)<1e-6&&(h=s-o),(v+1)%10===0&&S<=12&&c.push([S,s,r])}let f=l[n.surfT],d=f?f/n.burnH*n.feedKg:null,m=e.t.length,x=Math.round(e.starts[e.starts.length-1]*60),g=x+Math.ceil(n.burnH*60),p=e.Tk[x-1],u=Math.max(...e.Tk.slice(x-1,g)),M=Math.min(g,m)-1;s=e.Tk[M],r=e.Tr[M];for(let v=m;v<g;v++)[s,r]=Gr(e,s,r,wa(n,v/60),e.fire[v-m]),u=Math.max(u,s);let _=0;for(let v=0;v<1440&&s>=25;v++){let S=s;[s,r]=Gr(e,s,r,wa(n,(g+v)/60),0),_+=s<25?(S-25)/(S-s):1}let b=u-p,L=t.econ.fuelPrice,C=n.feedKg*n.burns,E=Mh(n),P=C*E,w=Math.round(P*Math.round(L*100))/100;return{cold:{reach:l,tTarget:f,firstKg:d,rate1h:h,curve:c,startT:o},burn:{riseK:b,peakT:u,holdH:_/60,holdAllDay:_===1440,burnH:n.burnH},fuel:{perBurn:n.feedKg,perDay:C,perSeason:P,costSeason:w,fuelPrice:L,heatDays:E,firstKg:d},room:{...e.statR,comfortHours:e.comfortHours}}}function Mf(n,t,e){let i=[],s=he[n.climate]||he.nanfang,r=(h,f,d,m,x)=>i.push({title:h,level:f,value:d,req:m,note:x}),o=(h,f,d,m,x)=>r(h,f?"ok":"warn",d,m,x),a=t.layout.door?t.layoutWarnings:[...t.layoutWarnings,"\u623F\u95E8\u65E0\u6CD5\u81EA\u52A8\u907F\u5F00\u6784\u4EF6\uFF0C\u672A\u5E03\u7F6E\u623F\u95E8"];o("\u5E73\u9762\u5E03\u5C40\u8FB9\u754C",!a.length,a.join("\u3001")||"\u5404\u90E8\u4EF6\u5747\u5728\u8BBE\u8BA1\u533A\u57DF\u5185","\u6838\u5BF9\u623F\u95F4\u51C0\u5C3A\u5BF8\u3001\u95E8\u7A97\u5F00\u53E3\u548C\u8BBE\u5907\u4F4D\u7F6E","\u8D8A\u754C\u6216\u91CD\u53E0\u65F6\u8BF7\u8C03\u6574\u5C3A\u5BF8\u6216\u4F4D\u7F6E\u3002\u623F\u95E8\u6309\u5411\u5185\u5F00\u542F 90\xB0 \u68C0\u67E5\u3002"),t.clearanceWarnings.length&&r("\u8FDB\u51FA\u70DF\u53E3\u51C0\u7A7A","warn",t.clearanceWarnings.join("\u3001"),"\u6A21\u578B\u4E2D\u7684\u5F00\u53E3\u4E0E\u70DF\u9053\u5E94\u6709\u91CD\u53E0\u51C0\u7A7A","\u5F53\u524D\u51E0\u4F55\u65E0\u6CD5\u751F\u6210\u5B8C\u6574\u70DF\u6C14\u8DEF\u5F84\u3002\u70ED\u5DE5\u4F30\u7B97\u672A\u6A21\u62DF\u5835\u585E\uFF0C\u8BF7\u5148\u590D\u6838\u5C3A\u5BF8\u3002"),e.sim.fire.some(h=>h>1)&&r("\u71C3\u70E7\u65F6\u6BB5\u91CD\u53E0","info",`\u6BCF\u5929 ${n.burns} \u6B21\uFF0C\u6BCF\u6B21 ${n.burnH} \u5C0F\u65F6`,"\u5404\u6279\u71C3\u6599\u6309\u5404\u81EA\u7684\u71C3\u70E7\u65F6\u957F\u8BA1\u5165","\u6A21\u62DF\u6309\u6279\u6B21\u53E0\u52A0\u91CD\u53E0\u65F6\u6BB5\u7684\u70ED\u91CF\u3002\u672B\u6B21\u6295\u6599\u540E\u7684\u5347\u6E29\u4E5F\u5305\u62EC\u524D\u4E00\u6279\u5C1A\u672A\u91CA\u653E\u5B8C\u7684\u70ED\u91CF\u3002"),o("\u70DF\u9053\u9AD8\u5EA6",n.flueH>=.18&&n.flueH<=.4,`${Me(n.flueH*1e3)} mm`,"180~400 mm\uFF08JGJ/T 358-2015\uFF09",n.flueH<.18?"\u8FC7\u4F4E\uFF1A\u963B\u529B\u5927\u3001\u79EF\u7070\u5FEB\uFF0C\u6E05\u638F\u56F0\u96BE\u3002":n.flueH>.4?"\u8FC7\u9AD8\uFF1A\u7095\u9762\u677F\u8DE8\u5EA6\u8FC7\u5927\u3001\u6613\u5F00\u88C2\uFF0C\u4E14\u5347\u6E29\u53D8\u6162\u3002":"\u7B26\u5408\u89C4\u8303\u3002"),o("\u70DF\u9053\u5761\u5EA6",t.slope>=.005,`${ht(t.slope*1e3)}\u2030\uFF08\u603B\u62AC\u5347 ${ht(t.riseTotal*1e3)} mm\uFF09`,"\u22655\u2030\uFF0C\u70DF\u56F1\u4FA7\u9AD8\u4E8E\u7076\u53F0\u4FA7",t.slope<.005?"\u5761\u5EA6\u4E0D\u8DB3\uFF0C\u70DF\u6C14\u6613\u6EDE\u7559\u3001\u79EF\u7070\u3002":`\u65BD\u5DE5\u65F6\u628A\u70DF\u9053\u5E95\u9762\u505A\u6210\u659C\u7684\uFF0C\u70DF\u56F1\u4E00\u7AEF\u6BD4\u7076\u53F0\u4E00\u7AEF\u9AD8\u7EA6 ${ht(t.riseTotal*1e3)}mm\u3002`),o("\u8FDB\u706B\u53E3\u4E0A\u6A90\u8DDD\u7095\u9762\u677F\u5E95",n.inTopGap>=.05&&n.inTopGap<=.1,`${Me(n.inTopGap*1e3)} mm`,"50~100 mm",'\u7559\u51FA\u8FD9\u5C42"\u706B\u820C"\u7A7A\u95F4\uFF0C\u53EF\u907F\u514D\u70DF\u6C14\u4E00\u8FDB\u7095\u5C31\u51B2\u5237\u677F\u5E95\u3001\u5C40\u90E8\u8FC7\u70ED\u5F00\u88C2\u3002');let l=Me(t.stoveH*1e3);o("\u7076\u53F0\u9AD8\u5EA6",l>=400&&l<=600,`${l} mm`,"\u672C\u6A21\u578B\u91C7\u7528 400~600 mm \u7684\u8BBE\u8BA1\u8303\u56F4",l<400?"\u7076\u53F0\u4F4E\u4E8E\u8BBE\u8BA1\u8303\u56F4\u3002":l>600?"\u7076\u53F0\u9AD8\u4E8E\u8BBE\u8BA1\u8303\u56F4\u3002":"\u7B26\u5408\u8BBE\u8BA1\u8303\u56F4\u3002"),o("\u5589\u773C\uFF08\u8FDB\u706B\u53E3\uFF09\u6D41\u901F",e.flue.v_throat>=.08&&e.flue.v_throat<=.6,`${Me(e.flue.v_throat)} m/s`,"\u7ECF\u9A8C\u533A\u95F4 0.08~0.60 m/s",e.flue.v_throat<.08?"\u70DF\u6C14\u6D41\u901F\u8FC7\u4F4E\uFF0C\u5BB9\u6613\u5012\u70DF\u3001\u8FD4\u5473\u3002\u53EF\u52A0\u5927\u8FDB\u706B\u53E3\u6216\u63D0\u9AD8\u5355\u4F4D\u65F6\u95F4\u71C3\u6599\u91CF\u3002":e.flue.v_throat>.6?"\u6D41\u901F\u8FC7\u9AD8\uFF0C\u62BD\u529B\u8FC7\u731B\uFF0C\u67F4\u70E7\u5F97\u592A\u5FEB\u3001\u70ED\u91CF\u88AB\u62BD\u8D70\u3002\u53EF\u7F29\u5C0F\u8FDB\u706B\u53E3\u6216\u52A0\u7076\u95E8\u6321\u677F\u3002":"\u6D41\u901F\u5408\u7406\u3002"),o("\u70DF\u56F1\u51FA\u53E3\u6D41\u901F",e.flue.v_chim>=.3&&e.flue.v_chim<=1,`${Me(e.flue.v_chim)} m/s`,"\u7ECF\u9A8C\u533A\u95F4 0.30~1.00 m/s",e.flue.v_chim<.3?`\u6392\u70DF\u504F\u6162\uFF0C\u51AC\u5B63\u9634\u96E8\u9006\u6E29\u5929\u5BB9\u6613\u5012\u704C\u3002\u5EFA\u8BAE\u70DF\u56F1\u5185\u5F84\u51CF\u5230 ${Me(Math.max(.12,Math.sqrt(e.flue.Vg/3600/.45))*1e3)}mm \u5DE6\u53F3\u3002`:e.flue.v_chim>1?"\u6392\u70DF\u8FC7\u5FEB\uFF0C\u62BD\u529B\u8FC7\u5F3A\uFF0C\u70ED\u91CF\u635F\u5931\u5927\u3002\u5EFA\u8BAE\u52A0\u5927\u70DF\u56F1\u5185\u5F84\u6216\u7F29\u77ED\u9AD8\u5EA6\u3002":"\u6392\u70DF\u901F\u5EA6\u5408\u7406\u3002"),o("\u70DF\u6C14\u5728\u7095\u6D1E\u5185\u505C\u7559\u65F6\u95F4",e.flue.tRes>=40&&e.flue.tRes<=400,`${ht(e.flue.tRes)} \u79D2`,"\u7ECF\u9A8C\u533A\u95F4 40~400 \u79D2",e.flue.tRes<40?"\u505C\u7559\u65F6\u95F4\u592A\u77ED\uFF0C\u6362\u70ED\u4E0D\u5145\u5206\uFF0C\u7095\u9762\u70ED\u4E0D\u5300\u3002\u53EF\u589E\u52A0\u70DF\u9053\u6761\u6570\u3001\u964D\u4F4E\u70DF\u9053\u9AD8\u5EA6\u6216\u7528\u56DE\u6D1E\u5F0F\u3002":e.flue.tRes>400?"\u505C\u7559\u65F6\u95F4\u8FC7\u957F\uFF0C\u963B\u529B\u5927\u3001\u79EF\u7070\u591A\u3002\u53EF\u51CF\u5C11\u70DF\u9053\u6761\u6570\u6216\u52A0\u5927\u70DF\u9053\u9AD8\u5EA6\u3002":"\u6362\u70ED\u65F6\u95F4\u5145\u5206\u3002"),o("\u70DF\u56F1\u51FA\u53E3\u70DF\u6E29",e.absorb.T_top>=60&&e.absorb.T_top<=220,`${ht(e.absorb.T_top)} \u2103`,"\u7ECF\u9A8C\u533A\u95F4 60~220 \u2103",e.absorb.T_top<60?"\u70DF\u6E29\u8FC7\u4F4E\uFF0C\u4F1A\u5728\u70DF\u56F1\u5185\u7ED3\u9732\u3001\u7ED3\u7126\u3001\u8150\u8680\uFF0C\u6E7F\u51B7\u5730\u533A\u66F4\u660E\u663E\u3002\u53EF\u51CF\u5C11\u70DF\u9053\u6761\u6570\u6216\u63D0\u9AD8\u5355\u4F4D\u65F6\u95F4\u71C3\u6599\u91CF\u3002":e.absorb.T_top>220?"\u70DF\u6E29\u8FC7\u9AD8\uFF0C\u5927\u91CF\u70ED\u91CF\u4ECE\u70DF\u56F1\u8DD1\u6389\uFF0C\u6D6A\u8D39\u71C3\u6599\u3002\u53EF\u589E\u52A0\u70DF\u9053\u6761\u6570\u3001\u52A0\u957F\u70DF\u9053\uFF08\u56DE\u6D1E\u5F0F\uFF09\u6216\u964D\u4F4E\u706B\u91CF\u3002":"\u70DF\u6E29\u5408\u7406\uFF0C\u70ED\u91CF\u5229\u7528\u5145\u5206\u3002"),o("\u7095\u4F53\u5438\u70ED\u5360\u6BD4",e.absorb.ratioK>=.15,`${ht(e.absorb.ratioK*100)}%`,"\u6728\u67F4\u7ECF\u9A8C\u503C 15~25%",e.absorb.ratioK<.15?"\u71C3\u6599\u70ED\u91CF\u8FDB\u5165\u7095\u4F53\u7684\u6BD4\u4F8B\u504F\u4F4E\u3002\u70DF\u6C14\u70ED\u5BB9\u51B3\u5B9A\u4E86\u6362\u70ED\u4E0A\u9650\u2014\u2014\u52A0\u5927\u7076\u95E8\u8FDB\u98CE\uFF08\u66F4\u591A\u8FC7\u91CF\u7A7A\u6C14\uFF09\u3001\u63D0\u9AD8\u5355\u4F4D\u65F6\u95F4\u71C3\u6599\u91CF\u3001\u589E\u52A0\u70DF\u9053\u6362\u70ED\u9762\u79EF\u90FD\u80FD\u63D0\u9AD8\u5B83\u3002":`\u53D7\u70DF\u6C14\u70ED\u5BB9\u9650\u5236\uFF0C\u8FD9\u662F\u67F4\u7076\u8FDE\u7095\u7684\u6B63\u5E38\u6C34\u5E73\u3002\u7CFB\u7EDF\u603B\u70ED\u6548\u7387\uFF08\u542B\u505A\u996D\uFF09\u7EA6 ${ht(e.absorb.sysEta*100)}%\uFF0C\u5176\u4E2D\u771F\u6B63\u8FDB\u5165\u5367\u5BA4\u7684\u7EA6 ${ht(e.absorb.roomEta*100)}%${t.stoveOut?"\uFF08\u5BA4\u5916\u7076\u5C11\u4E86\u7076\u4F53\u90A3 12%\uFF09":""}\u3002`),o("\u70DF\u56F1\u62BD\u529B",e.draft.dP_avail>=e.draft.dP_req*1.5,`${ht(e.draft.dP_avail)} Pa\uFF08\u963B\u529B ${Ne(e.draft.dP_req)} Pa\uFF09`,"\u62BD\u529B \u2265 1.5 \u500D\u7CFB\u7EDF\u963B\u529B",e.draft.dP_avail<e.draft.dP_req*1.5?"\u62BD\u529B\u4E0D\u8DB3\uFF0C\u4F1A\u5012\u70DF\u3002\u8BF7\u52A0\u9AD8\u70DF\u56F1\uFF08\u9AD8\u51FA\u5C4B\u810A 0.5m \u4EE5\u4E0A\uFF0C\u603B\u9AD8 \u22653.5m\uFF09\u6216\u51CF\u5C0F\u70DF\u9053\u963B\u529B\u3002":`\u6A21\u578B\u4F30\u7B97\u62BD\u529B\u4E3A\u963B\u529B\u7684 ${ht(e.draft.ratio)} \u500D\u3002\u5B9E\u9645\u6392\u70DF\u60C5\u51B5\u9700\u7531\u4E13\u4E1A\u4EBA\u5458\u73B0\u573A\u590D\u6838\u3002`),o("\u70DF\u56F1\u603B\u9AD8",n.chimH>=3.5,`${ht(n.chimH)} m`,"\u603B\u9AD8 \u22653.5 m",n.chimH<3.5?"\u8BBE\u8BA1\u603B\u9AD8\u504F\u4F4E\u3002":"\u8BBE\u8BA1\u603B\u9AD8\u8FBE\u5230\u8BBE\u5B9A\u503C\u3002"),r("\u70DF\u56F1\u53E3\u4E0E\u5C4B\u810A\u9AD8\u5DEE","site","\u5C1A\u65E0\u73B0\u573A\u9AD8\u5DEE\u6570\u636E","\u672C\u65B9\u6848\u7684\u8BBE\u8BA1\u8981\u6C42\u4E3A\u9AD8\u51FA\u5C4B\u810A\u81F3\u5C11 0.5 m","\u8BF7\u73B0\u573A\u6D4B\u91CF\u70DF\u56F1\u53E3\u4E0E\u5C4B\u810A\u7684\u9AD8\u5DEE\uFF0C\u5E76\u6309\u73B0\u573A\u5C4B\u9762\u6761\u4EF6\u590D\u6838\u3002");let c=e.sim.statK;return o("\u7095\u9762\u5E73\u5747\u6E29\u5EA6\uFF0824h \u6A21\u62DF\uFF09",c.avg>=n.surfT-3,`${ht(c.avg)} \u2103\uFF08\u76EE\u6807 ${n.surfT}\u2103\uFF09`,"\u5E73\u5747 \u2265 \u76EE\u6807 \u22123\u2103",c.avg<n.surfT-3?'\u7095\u9762\u70E7\u4E0D\u5230\u76EE\u6807\u6E29\u5EA6\u3002\u53EF\u70B9"\u6309\u76EE\u6807\u7095\u6E29\u914D\u71C3\u6599"\u81EA\u52A8\u52A0\u5927\u706B\u91CF\uFF0C\u6216\u6539\u5584\u56F4\u62A4\u7ED3\u6784\uFF08\u540A\u9876\u4FDD\u6E29\u6700\u5212\u7B97\uFF09\u3002':"\u7095\u9762\u6E29\u5EA6\u8FBE\u6807\u3002"),o("\u7095\u9762\u663C\u591C\u6E29\u5DEE",c.max-c.min<=25,`${ht(c.max-c.min)} K\uFF08${ht(c.min)}~${ht(c.max)}\u2103\uFF09`,"\u226425 K\uFF08\u84C4\u70ED\u7A33\u5B9A\u6027\uFF09",c.max-c.min>25?"\u663C\u591C\u6E29\u5DEE\u5927\uFF0C\u8BF4\u660E\u84C4\u70ED\u4E0D\u8DB3\u3001\u505C\u706B\u540E\u51C9\u5F97\u5FEB\u3002\u843D\u5730\u7095\u52A0\u539A\u4FDD\u6E29\u5C42\u3001\u6216\u6539\u7528\u56DE\u6D1E\u5F0F\u52A0\u957F\u70DF\u9053\u53EF\u6539\u5584\u3002":"\u84C4\u70ED\u7A33\u5B9A\uFF0C\u505C\u706B\u540E\u80FD\u6301\u7EED\u653E\u70ED\u3002"),o("\u7095\u9762\u6700\u9AD8\u6E29\u5EA6",c.max<=60,`${ht(c.max)} \u2103`,"\u226460\u2103\uFF08\u9632\u70EB\u4F24\u3001\u9632\u5F00\u88C2\uFF09",c.max>60?"\u6A21\u62DF\u5CF0\u503C\u8D85\u8FC7\u53C2\u8003\u4E0A\u9650\uFF0C\u8BF7\u590D\u6838\u65B9\u6848\u3002":"\u6A21\u62DF\u5CF0\u503C\u5728\u53C2\u8003\u8303\u56F4\u5185\uFF0C\u5C40\u90E8\u5B9E\u9645\u6E29\u5EA6\u9700\u73B0\u573A\u786E\u8BA4\u3002"),o("\u5BA4\u6E29\u8FBE\u6807\u5C0F\u65F6\u6570\uFF08\u226512\u2103\uFF09",e.sim.comfortHours>=18,`${ht(e.sim.comfortHours)} \u5C0F\u65F6/\u5929`,"\u226518 \u5C0F\u65F6/\u5929",e.sim.comfortHours<18?`\u5BA4\u6E29\u8FBE\u6807\u65F6\u95F4\u4E0D\u8DB3\u3002\u623F\u95F4\u5E73\u5747 ${ht(e.sim.statR.avg)}\u2103\u3002\u706B\u7095\u623F\u95F4\u9760\u8F90\u5C04\u53D6\u6696\uFF0C\u5BA4\u6E29 12~16\u2103 \u5373\u53EF\uFF0C\u4F46\u4F4E\u4E8E 12\u2103 \u5C31\u504F\u51B7\u4E86\u3002\u53EF\u52A0\u5927\u706B\u91CF\u6216\u505A\u540A\u9876\u4FDD\u6E29\u3002`:`\u5BA4\u6E29\u5E73\u5747 ${ht(e.sim.statR.avg)}\u2103\uFF0C\u53EF\u4EE5\u63A5\u53D7\u3002`),r("\u623F\u95F4\u9700\u70ED\u91CF","info",`${ht(e.heat.Qneed)} W\uFF08${ht(e.heat.perM2)} W/m\xB2\uFF09`,"\u8BBE\u8BA1\u5DE5\u51B5\uFF1A\u5BA4\u5916 "+n.outdoorT+"\u2103 / \u5BA4\u5185 "+n.indoorT+"\u2103",`\u56F4\u62A4\u7ED3\u6784\u6761\u4EF6\uFF1A${(Nn[n.envelope]||Nn.raw).name}\u3002${s.name}\u91C7\u6696\u671F\u7EA6 ${s.heatDays} \u5929\uFF08${s.period}\uFF09\uFF0C\u505A\u540A\u9876\u4FDD\u6E29\u901A\u5E38\u6BD4\u52A0\u5927\u706B\u91CF\u66F4\u7701\u94B1\u3002`),o("\u70DF\u9053\u6761\u6570\u4E0E\u5BBD\u5EA6",t.chW>=.15&&t.chW<=.42,`${t.nCh} \u6761 \xD7 ${Me(t.chW*1e3)} mm`,"\u6BCF\u6761 150~420 mm",t.chW>.42?"\u70DF\u9053\u8FC7\u5BBD\uFF0C\u70DF\u6C14\u6613\u8D70\u4E2D\u95F4\u3001\u4E24\u4FA7\u6362\u70ED\u5DEE\u3002\u53EF\u51CF\u5C0F\u7095\u5BBD\u6216\u6539\u7528\u66F4\u591A\u70DF\u9053\u3002":t.chW<.15?"\u70DF\u9053\u8FC7\u7A84\uFF0C\u963B\u529B\u5927\u3001\u6613\u79EF\u7070\u3002":"\u70DF\u9053\u5BBD\u5EA6\u5408\u7406\u3002"),o("\u70DF\u56F1\u5E95\u90E8\u5185\u5F84",n.chimIn>=.12&&n.chimIn<=.24,`${Me(n.chimIn*1e3)} mm`,"\u5E95\u90E8 120~240 mm",n.chimIn<.12?"\u5185\u5F84\u8FC7\u5C0F\uFF0C\u963B\u529B\u5927\u3002":n.chimIn>.24?"\u5185\u5F84\u8FC7\u5927\uFF0C\u62BD\u529B\u8FC7\u5269\u4E14\u6613\u5012\u704C\u3002":"\u7B26\u5408\u8981\u6C42\u3002"),r("\u4E00\u6C27\u5316\u78B3\u98CE\u9669\uFF08\u7076\u53F0\u4F4D\u7F6E\uFF09","site",t.stoveOut?"\u5BA4\u5916\u7076":"\u5BA4\u5185\u7076","\u73B0\u573A\u6838\u5B9E\u62A5\u8B66\u5668\u3001\u901A\u98CE\u53CA\u70DF\u9053\u6C14\u5BC6\u6027",t.stoveOut?"\u8BF7\u540C\u65F6\u68C0\u67E5\u8FC7\u5899\u70DF\u9053\u53CA\u5176\u63A5\u7F1D\u3002":"\u7076\u819B\u4F4D\u4E8E\u5BA4\u5185\uFF0C\u8BF7\u6838\u5B9E\u5367\u5BA4\u7684\u901A\u98CE\u53CA\u62A5\u8B66\u6761\u4EF6\u3002"),t.stoveOut&&o("\u8FC7\u5899\u70DF\u9053\u957F\u5EA6",t.throatLen<=.62,`${Me(t.throatLen*1e3)} mm\uFF08\u623F\u95F4\u5899 ${Me(t.roomWallT*1e3)} + \u7095\u5899 ${Me(n.wallT*1e3)}\uFF09`,"\u5B9C \u2264620 mm",t.throatLen>.62?"\u8FC7\u5899\u70DF\u9053\u504F\u957F\uFF0C\u963B\u529B\u5927\u3001\u6613\u79EF\u7070\u3001\u6E29\u964D\u660E\u663E\u3002\u53EF\u628A\u7095\u5899\u51CF\u8584\u5230 120mm\uFF0C\u6216\u628A\u7076\u7D27\u8D34\u5916\u5899\u3002":"\u957F\u5EA6\u5408\u9002\u3002\u5185\u58C1\u5FC5\u987B\u7528\u6C34\u6CE5\u9EBB\u5200\u7802\u6D46\u62B9\u5149\uFF0C\u4E0D\u5F97\u6709\u7816\u68F1\uFF1B\u9876\u90E8\u505A\u8FC7\u6881\uFF0C\u5E95\u90E8\u4E0D\u5F97\u505A\u6210\u843D\u7070\u819B\u3002"),i}var as={materials:"\u6750\u6599\u4E0E\u914D\u4EF6",labor:"\u65BD\u5DE5\u4EBA\u5DE5",transport:"\u8FD0\u8F93\u642C\u8FD0",extra:"\u53EF\u9009\u7528\u54C1"};function Sf(n){let t={materials:0,labor:0,transport:0,extra:0};for(let i of n)i.included&&(t[i.group]+=Math.round(i.amount*100));let e=t.materials+t.labor;return{materials:t.materials/100,labor:t.labor/100,build:e/100,transport:t.transport/100,extra:t.extra/100,total:(e+t.transport+t.extra)/100,unquoted:n.filter(i=>i.included&&i.price===null).length}}function wf(n,t){let e={...Xn,...n.prices};e.baseConcrete??(e.baseConcrete=Ne(e.cement*350+e.sand*.45+e.gravel*.85));let i=he[n.climate]||he.nanfang,s=n.climate==="nanfang"||n.climate==="jianghuai",r=H=>t.boxes.filter(H).reduce(($,G)=>$+(G.x1-G.x0)*(G.y1-G.y0)*(G.z1-G.z0)*(G.wedge?.5:1),0),o=[],a=(H,$,G,z,tt,ct="",rt="materials")=>{let it=tt==="m\xB3"?Me(z):Ne(z),Ut=e[H]==null?null:Ne(e[H]),I=rt==="extra",q=!I||n.optionalItems?.[H]!==!1,et=Ut===null?0:Math.round(Math.round(it*1e3)*Math.round(Ut*100)/1e3);o.push({key:H,name:$,spec:G,qty:it,unit:tt,price:Ut,note:ct,group:rt,opt:I,included:q,amount:et/100})},l=t.kangL*t.kangW,c=r(H=>H.mat==="brick"),h=r(H=>H.group==="partition"),f=r(H=>H.group==="kangWall"),d=r(H=>(H.group==="chimL"||H.group==="chimR")&&H.mat==="brick"),m=r(H=>H.group==="stove"&&H.mat==="brick"),x=r(H=>H.group==="ins"),g=r(H=>H.group==="base"),p=l*n.slabT,u=l*n.plasterT,M=Math.ceil(c/bh*1.05);a("brick","\u9875\u5CA9\u5B9E\u5FC3\u7816","240\xD7115\xD753 MU10",M,"\u5757",`\u780C\u4F53\u603B\u65B9\u91CF ${Ne(c)} m\xB3\uFF08\u7095\u5899 ${Ne(f)}\u3001\u70DF\u9053 ${Ne(h)}\u3001\u70DF\u56F1 ${Ne(d)}\u3001\u7076\u53F0 ${Ne(m)}\uFF09\uFF0C\u542B 5% \u635F\u8017`);let _=c*.25,b=_*380,L=n.slabType==="cast"?p*350:0,C=u*400+l*.012*400*.3,P=b+L+C+20;a("cement","\u6C34\u6CE5","P.O 42.5 \u888B\u88C5",P,"kg","\u780C\u7B51\u7802\u6D46 1:3 + \u7095\u9762\u677F\u6DF7\u51DD\u571F + \u627E\u5E73\u62B9\u9762");let w=_*.9+(n.slabType==="cast"?p*.45:0)+u*.9+.05;if(a("sand","\u4E2D\u7C97\u7802","\u6CB3\u7802",w,"m\xB3",""),n.slabType==="cast")a("gravel","\u788E\u77F3","5~25mm",p*.85,"m\xB3","\u73B0\u6D47\u7095\u9762\u677F\u7528"),a("steel","\u87BA\u7EB9\u94A2\u7B4B","HRB400 \u03A68",l*7.9*1.05,"kg","\u03A68@200 \u53CC\u5C42\u53CC\u5411"),a("formwork","\u590D\u5408\u677F\u6A21\u677F","15mm",l*1.2*.5,"m\xB2","\u652F\u6A21\u7528\uFF0C\u6309\u5468\u8F6C 2 \u6B21\u644A\u9500 50%");else{let H=Math.ceil(l/.72*1.05);a("precast","\u9884\u5236\u7A7A\u5FC3\u677F",`1200\xD7600\xD7${Math.round(n.slabT*1e3)} mm`,H,"\u5757","\u6309\u6BCF\u5757 0.72 m\xB2\u30015% \u4F59\u91CF\u53D6\u6574\uFF0C\u6309\u9009\u5B9A\u539A\u5EA6\u8BE2\u4EF7")}a("slag",n.type==="luodi"?"\u5E72\u571F / \u7089\u6E23":"\u7089\u6E23\u4FDD\u6E29\u677F",n.type==="luodi"?"\u592F\u5B9E\u5E72\u571F\u6216\u7089\u6E23":`${Math.round(n.insT*1e3)}mm \u7089\u6E23\u677F`,x,"m\xB3",n.type==="luodi"?"\u5FC5\u987B\u5E72\u71E5\u3001\u592F\u5B9E\uFF0C\u662F\u7095\u4F53\u4FDD\u6E29\u84C4\u70ED\u7684\u5173\u952E":"\u67B6\u7A7A\u7095\u5E95\u677F\u4E0A\u7684\u4FDD\u6E29\u5C42"),n.type==="luodi"?a("film","\u9632\u6F6E\u5851\u6599\u8584\u819C","0.2mm \u805A\u4E59\u70EF",l*1.15,"m\xB2",s?`${i.name}\u56DE\u5357\u5929\u3001\u6885\u96E8\u5B63\u8FD4\u6F6E\u4E25\u91CD\uFF0C\u52A1\u5FC5\u6EE1\u94FA\u5E76\u4E0A\u7FFB 150mm`:"\u9632\u6B62\u5730\u9762\u8FD4\u6F6E\uFF0C\u6EE1\u94FA\u5E76\u4E0A\u7FFB 150mm"):a("baseConcrete","\u6DF7\u51DD\u571F\u5E95\u677F","C20 \u73B0\u573A\u62CC",g,"m\xB3","\u67B6\u7A7A\u7095\u5E95\u677F");let v=fi[n.finish];a("finish_"+n.finish,"\u7095\u9762\u88C5\u9970",v.name,l*1.08,"m\xB2",s?"\u6E7F\u5EA6\u5927\uFF0C\u5EFA\u8BAE\u9009\u9632\u6ED1\u5730\u7816\u6216\u5730\u677F\u9769":"\u6309\u559C\u597D\u9009\u62E9"),a("wood","\u7095\u6CBF\u6728","\u677E\u6728 100\xD740",(t.kangL+.1)*.1*.04,"m\xB3","\u5B89\u88C5\u524D\u5237\u6850\u6CB9\u9632\u8150");let S=[["alarm","\u4E00\u6C27\u5316\u78B3\u62A5\u8B66\u5668","\u5E26\u6570\u5B57\u663E\u793A",t.stoveOut?2:1,"\u4E2A","\u6570\u91CF\u4EC5\u7528\u4E8E\u4F30\u4EF7\u3002\u8BF7\u6839\u636E\u73B0\u573A\u60C5\u51B5\u548C\u4EA7\u54C1\u8BF4\u660E\u786E\u5B9A\u6570\u91CF\u4E0E\u5B89\u88C5\u4F4D\u7F6E"],["rainCap","\u70DF\u56F1\u9632\u96E8\u5E3D","\u9540\u950C\u94C1\u76AE\u6216\u6C34\u6CE5\u9884\u5236",1,"\u4E2A","\u9632\u6B62\u96E8\u6C34\u5012\u704C\u70DF\u9053"],["birdMesh","\u70DF\u56F1\u53E3\u9632\u9E1F\u7F51","\u9540\u950C\u94C1\u4E1D\u7F51 10mm \u76EE",1,"\u4E2A","\u5C01\u7095\u671F\u9632\u9E1F\u7B51\u5DE2\u3001\u9632\u9F20\u9632\u866B\u6389\u8FDB\u70DF\u9053\uFF0C\u590F\u5B63\u5FC5\u987B\u88C5"],["damper","\u70DF\u9053\u63D2\u677F\u9600","\u94F8\u94C1 200\xD7200",1,"\u4E2A","\u662F\u5426\u9002\u7528\u53CA\u89C4\u683C\u9700\u7531\u4E13\u4E1A\u4EBA\u5458\u73B0\u573A\u786E\u8BA4"],["grate","\u94F8\u94C1\u7089\u7BE6","\u914D\u5408\u7076\u819B\u5C3A\u5BF8",1,"\u4E2A",""],["cleanDoor","\u6E05\u626B\u53E3\u95E8","\u94F8\u94C1\u6216\u94C1\u76AE 120\xD7120",t.boxes.filter(H=>H.id==="cleanout").length,"\u4E2A","\u6309\u56FE\u4E2D\u6E05\u626B\u53E3\u6570\u91CF\u4F30\u7B97\uFF0C\u67B6\u7A7A\u5C42\u901A\u98CE\u53E3\u76D6\u5355\u72EC\u8BA1\u4EF7"],["pot","\u94C1\u9505","\u03A6500 \u751F\u94C1",1,"\u53E3","\u82E5\u5BB6\u91CC\u5DF2\u6709\u53EF\u7701"],["flashing","\u5C4B\u9762\u6CDB\u6C34","\u70DF\u56F1\u6839\u90E8\u9632\u6C34",1,"\u9879","\u70DF\u56F1\u7A7F\u5C4B\u9762\u5904\u5FC5\u987B\u505A\uFF0C\u9632\u6B62\u6F0F\u6C34"],["fibre","\u9EBB\u5200 / \u6297\u88C2\u7EA4\u7EF4","\u62B9\u9762\u63BA\u6599",3,"kg","\u9632\u6B62\u7095\u9762\u5F00\u88C2\u6F0F\u70DF"]],N=[["summerMat","\u7AF9\u51C9\u5E2D","\u4E0E\u7095\u9762\u540C\u5C3A\u5BF8",l,"m\xB2","\u590F\u5B63\u94FA\u5728\u7095\u9762\u4E0A\uFF0C\u67B6\u7A7A\u900F\u6C14\u3001\u9694\u6F6E\uFF0C\u662F\u590F\u5929\u7761\u7095\u7684\u6807\u914D"],["bedding","\u7095\u8925 / \u8925\u57AB","\u68C9\u82B1\u8925 5~8cm \u539A",Math.ceil(l/2),"\u5E8A","\u51AC\u5B63\u94FA\u5728\u7095\u9762\u4E0A\uFF0C\u4E0D\u8981\u76F4\u63A5\u7761\u786C\u7095\u9762"]];for(let H of N)a(...H,"extra");t.stoveOut&&(S.push(["lintel","\u8FC7\u5899\u70DF\u9053\u8FC7\u6881","\u222050\xD75 \u89D2\u94A2 / \u94A2\u7B4B\u7816",2,"\u6839",`\u7A7F\u623F\u95F4\u5899 ${Me(t.roomWallT*1e3)}mm + \u7095\u5899 ${Me(n.wallT*1e3)}mm\uFF0C\u6D1E\u53E3\u4E0A\u6CBF\u5FC5\u987B\u6709\u8FC7\u6881\u627F\u91CD`]),S.push(["shelter","\u7076\u95F4\u9632\u96E8\u68DA","\u5F69\u94A2\u74E6 / \u6811\u8102\u74E6",1,"\u9879","\u5BA4\u5916\u7076\u5FC5\u987B\u6709\u906E\u853D\uFF0C\u7076\u819B\u6DCB\u6E7F\u5C31\u70B9\u4E0D\u7740"]));for(let H of S)a(...H);for(let[H,$,G]of[["stoveDoor","fireDoor","\u7076\u95E8"],["ashDoor","ashDoor","\u7070\u5751\u95E8"]]){let z=t.boxes.find(tt=>tt.id===$);if(z){let tt=Math.max(z.x1-z.x0,z.z1-z.z0);a(H,G,`${Math.round(tt*1e3)}\xD7${Math.round((z.y1-z.y0)*1e3)} mm`,1,"\u6247","\u6309\u5F53\u524D\u6A21\u578B\u5C3A\u5BF8\u8BE2\u4EF7")}}let B=t.boxes.filter(H=>H.group==="cleanout"&&H.id.startsWith("vent"));B.length&&a("ventCover","\u67B6\u7A7A\u5C42\u901A\u98CE\u53E3\u76D6","160\xD7100 mm",B.length,"\u4E2A","\u67B6\u7A7A\u5C42\u524D\u4FA7\u901A\u98CE\u53E3");let W=c*1+1.5;return a("labor","\u74E6\u5DE5\u4EBA\u5DE5","\u780C\u7B51 + \u6D47\u7B51 + \u62B9\u9762",W,"\u5DE5\u65E5",`${Ne(c)} m\xB3 \u780C\u4F53 + \u7095\u9762\u677F + \u62B9\u9762`,"labor"),a("labor2","\u5C0F\u5DE5\u4EBA\u5DE5","\u8FD0\u6599\u3001\u62CC\u7070",W*.4,"\u5DE5\u65E5","","labor"),a("transport","\u8FD0\u8F93\u53CA\u642C\u8FD0\u8D39","\u6574\u5355\u62A5\u4EF7",1,"\u9879","\u6309\u73B0\u573A\u9001\u8D27\u548C\u642C\u8FD0\u62A5\u4EF7\u586B\u5199","transport"),o}function wh(n,t,e){let{min:i,max:s,step:r}=sr,o=h=>{let f=h/n.feedKg,d=Sh({...n,feedKg:h},t,{Ckang:e.sim.Ckang,V:e.heat.V,QkW:e.sim.QkW*f,QstoveW:e.sim.QstoveW*f});return{feedKg:h,avgT:d.statK.avg}},a=o(s);if(a.avgT<n.surfT)return{matched:!1,...a};let l=o(i);if(l.avgT>n.surfT)return{matched:!1,...l};for(;a.feedKg-l.feedKg>r;){let h=Math.floor((a.feedKg-l.feedKg)/(2*r)),f=o(l.feedKg+h*r);f.avgT<n.surfT?l=f:a=f}return{matched:!0,...n.surfT-l.avgT<a.avgT-n.surfT?l:a}}var Th=[["auto","\u81EA\u52A8\u907F\u8BA9"],...Object.entries(Ce)],Ta=[{group:"\u6C14\u5019\u533A\u4E0E\u623F\u95F4",open:!0,items:[{k:"climate",label:"\u6C14\u5019\u533A",type:"select",options:Object.entries(he).map(([n,t])=>[n,`${t.name}\uFF08${t.sub}\uFF09`]),noteKey:"climate"},{k:"roomL",label:"\u623F\u95F4\u957F",unit:"m",min:2.4,max:8,step:.1},{k:"roomW",label:"\u623F\u95F4\u8FDB\u6DF1",unit:"m",min:2.2,max:6,step:.1},{k:"roomH",label:"\u5C42\u9AD8",unit:"m",min:2.4,max:4,step:.05},{k:"windowW",label:"\u7A97\u5BBD",unit:"m",min:.6,max:3,step:.1},{k:"windowH",label:"\u7A97\u9AD8",unit:"m",min:.6,max:2,step:.05},{k:"envelope",label:"\u56F4\u62A4\u7ED3\u6784\u6761\u4EF6",type:"select",options:Object.entries(Nn).map(([n,t])=>[n,t.name]),note:"\u91C7\u6696\u671F\u77ED\u7684\u5730\u533A\uFF0C\u505A\u540A\u9876\u4FDD\u6E29\u901A\u5E38\u6BD4\u52A0\u5927\u706B\u91CF\u66F4\u7701\u94B1\u3002"},{k:"outdoorT",label:"\u5BA4\u5916\u8BBE\u8BA1\u6E29\u5EA6",unit:"\u2103",min:-30,max:10,step:.5,note:"\u5207\u6362\u6C14\u5019\u533A\u65F6\u4F1A\u81EA\u52A8\u5E26\u5165\u8BE5\u533A\u5178\u578B\u503C\uFF0C\u53EF\u518D\u624B\u52A8\u8C03\u6574\u3002"},{k:"outSwing",label:"\u663C\u591C\u6E29\u5DEE",unit:"\u2103",min:0,max:12,step:.5},{k:"indoorT",label:"\u5BA4\u5185\u76EE\u6807\u6E29\u5EA6",unit:"\u2103",min:10,max:22,step:1,note:"\u706B\u7095\u623F\u95F4\u9760\u8F90\u5C04\u53D6\u6696\uFF0C\u5357\u65B9 12~16\u2103 \u5373\u53EF\uFF0C\u5317\u65B9\u53EF\u5230 16~18\u2103\u3002"},{k:"ach",label:"\u6362\u6C14\u6B21\u6570",unit:"\u6B21/h",min:.2,max:1.5,step:.1}]},{group:"\u6237\u578B\u4E0E\u95E8\u7A97",open:!1,items:[{k:"kangWall",label:"\u7095\u4F53\u9760\u5899",type:"select",options:Object.entries(Ce)},{k:"stoveSide",label:"\u9762\u5411\u7095\u770B\u7076\u53F0\u4F4D\u7F6E",type:"select",options:[["left","\u7095\u5DE6\u7AEF"],["right","\u7095\u53F3\u7AEF"]]},{k:"stoveFacing",label:"\u7076\u53E3\u671D\u5411",type:"select",options:[["front","\u671D\u7095\u524D\u65B9"],["side","\u671D\u7095\u7AEF\u5916\u4FA7"]]},{k:"doorWall",label:"\u623F\u95E8\u6240\u5728\u5899",type:"select",options:Th},{k:"doorW",label:"\u623F\u95E8\u5BBD\u5EA6",unit:"m",min:.6,max:1.5,step:.05},{k:"doorOffset",label:"\u623F\u95E8\u8DDD\u5899\u7AEF",unit:"m",min:0,max:7.4,step:.05,note:"\u4FEF\u89C6\u56FE\u4E0A\u65B9\u4E3A\u540E\u5899\u3002\u6A2A\u5899\u4ECE\u53F3\u7AEF\u91CF\uFF0C\u7AD6\u5899\u4ECE\u524D\u7AEF\u91CF\u3002\u95E8\u9AD8 2 m\uFF0C\u6309\u5411\u5185\u5F00\u542F 90\xB0 \u68C0\u67E5\u3002"},{k:"windowWall",label:"\u7A97\u6237\u6240\u5728\u5899",type:"select",options:Th},{k:"windowOffset",label:"\u7A97\u4E2D\u5FC3\u504F\u79FB",unit:"m",min:-3.7,max:3.7,step:.05,note:"0 \u8868\u793A\u5C45\u4E2D\uFF0C\u6B63\u6570\u5411\u53F3\u6216\u5411\u524D\u3002\u81EA\u52A8\u907F\u8BA9\u4F1A\u8C03\u6574\u4F4D\u7F6E\uFF0C\u9009\u5B9A\u5899\u9762\u540E\u6309\u8F93\u5165\u503C\u5E03\u7F6E\u3002"}]},{group:"\u7095\u4F53",open:!0,items:[{k:"autoKang",label:"\u7095\u957F\u81EA\u52A8\u9002\u914D\u623F\u95F4",type:"check"},{k:"kangL",label:"\u7095\u957F",unit:"m",min:1.4,max:4.2,step:.05,dep:"!autoKang"},{k:"kangW",label:"\u7095\u5BBD",unit:"m",min:1.2,max:2.6,step:.05},{k:"type",label:"\u7095\u578B",type:"select",options:Object.entries(Fi).map(([n,t])=>[n,t.name]),noteKey:"type"},{k:"insT",label:"\u4FDD\u6E29\u5C42\u539A",unit:"m",min:.03,max:.35,step:.01,note:"\u843D\u5730\u7095 200~300mm\uFF08\u5E72\u571F/\u7089\u6E23\uFF09\uFF1B\u67B6\u7A7A\u7095 50~80mm\uFF08\u7089\u6E23\u677F\uFF09\u3002"},{k:"flueH",label:"\u70DF\u9053\u9AD8\u5EA6",unit:"m",min:.15,max:.45,step:.01,note:"\u89C4\u8303 180~400mm\u3002"},{k:"slabT",label:"\u7095\u9762\u677F\u539A",unit:"m",min:.06,max:.15,step:.01,note:"\u89C4\u8303\u63A8\u8350 80~100mm\u3002"},{k:"plasterT",label:"\u627E\u5E73\u62B9\u9762\u539A",unit:"m",min:.02,max:.06,step:.005},{k:"wallT",label:"\u7095\u5899\u539A",unit:"m",min:.12,max:.37,step:.01},{k:"slope",label:"\u70DF\u9053\u5761\u5EA6",unit:"\u2030",min:2,max:20,step:1,scale:.001,note:"\u89C4\u8303 \u22655\u2030\u3002\u5E95\u9762\u6CBF\u70DF\u6C14\u6D41\u52A8\u65B9\u5411\u62AC\u9AD8\uFF0C\u70DF\u56F1\u4FA7\u6700\u9AD8\u3002"}]},{group:"\u70DF\u9053\u5F62\u5F0F",open:!0,items:[{k:"flueType",label:"\u70DF\u9053\u5E03\u7F6E",type:"select",options:Object.entries(on).map(([n,t])=>[n,t.name]),noteKey:"flueType"}]},{group:"\u7076\u53F0\u4E0E\u8FDB\u51FA\u706B\u53E3",open:!0,items:[{k:"stovePos",label:"\u7076\u53F0\u4F4D\u7F6E",type:"select",options:Object.entries(Wr).map(([n,t])=>[n,t.name]),noteKey:"stovePos"},{k:"stoveL",label:"\u7076\u53F0\u957F",unit:"m",min:.6,max:1.4,step:.05},{k:"stoveW",label:"\u7076\u53F0\u5BBD",unit:"m",min:.6,max:1.2,step:.05},{k:"inW",label:"\u8FDB\u706B\u53E3\u5BBD\uFF08\u5589\u773C\uFF09",unit:"m",min:.16,max:.36,step:.01,note:"\u89C4\u8303 200~240mm\u3002"},{k:"inH",label:"\u8FDB\u706B\u53E3\u9AD8",unit:"m",min:.14,max:.3,step:.01,note:"\u89C4\u8303 180~240mm\u3002"},{k:"inTopGap",label:"\u8FDB\u706B\u53E3\u4E0A\u6A90\u8DDD\u677F\u5E95",unit:"m",min:.03,max:.15,step:.01,note:'\u89C4\u8303 50~100mm\u3002\u7559\u51FA"\u706B\u820C"\u7A7A\u95F4\uFF0C\u9632\u6B62\u677F\u5E95\u5C40\u90E8\u8FC7\u70ED\u5F00\u88C2\u3002'},{k:"outW",label:"\u51FA\u70DF\u53E3\u5BBD",unit:"m",min:.14,max:.3,step:.01},{k:"outH",label:"\u51FA\u70DF\u53E3\u9AD8",unit:"m",min:.12,max:.3,step:.01}]},{group:"\u70DF\u56F1",open:!0,items:[{k:"chimIn",label:"\u70DF\u56F1\u5185\u5F84",unit:"m",min:.1,max:.26,step:.01,note:"\u4E0A\u5C0F\u4E0B\u5927\uFF0C\u5E95\u90E8 120~240mm\u3002"},{k:"chimH",label:"\u70DF\u56F1\u603B\u9AD8",unit:"m",min:2.5,max:7,step:.1,note:"\u603B\u9AD8 \u22653.5m \u4E14\u9AD8\u51FA\u5C4B\u810A 0.5m\u3002\u4E0D\u662F\u8D8A\u9AD8\u8D8A\u597D\u3002"}]},{group:"\u71C3\u6599\u4E0E\u8FD0\u884C",open:!0,items:[{k:"fuel",label:"\u71C3\u6599",type:"select",options:Object.entries(yn).map(([n,t])=>[n,t.name]),noteKey:"fuel"},{k:"feedKg",label:"\u6BCF\u6B21\u6295\u6599\u91CF",unit:"kg",...sr},{k:"burnH",label:"\u6BCF\u6B21\u71C3\u70E7\u65F6\u957F",unit:"h",min:.5,max:8,step:.5},{k:"burns",label:"\u6BCF\u5929\u70E7\u706B\u6B21\u6570",unit:"\u6B21",min:1,max:4,step:1},{k:"surfT",label:"\u76EE\u6807\u7095\u9762\u6E29\u5EA6",unit:"\u2103",min:25,max:55,step:1,note:"\u88AB\u8925\u4E0B 30~45\u2103 \u8212\u9002\uFF1B\u8D85\u8FC7 60\u2103 \u4F1A\u70EB\u4F24\u5E76\u52A0\u901F\u5F00\u88C2\u3002"},{k:"_match",label:"",type:"button",text:"\u6309\u76EE\u6807\u7095\u6E29\u81EA\u52A8\u914D\u71C3\u6599"}]},{group:"\u9762\u5C42\u4E0E\u7095\u9762\u677F",open:!1,items:[{k:"finish",label:"\u7095\u9762\u88C5\u9970",type:"select",options:Object.entries(fi).map(([n,t])=>[n,t.name])},{k:"slabType",label:"\u7095\u9762\u677F\u505A\u6CD5",type:"select",options:[["cast","\u73B0\u6D47 C25 \u94A2\u7B4B\u6DF7\u51DD\u571F\u677F"],["precast","\u9884\u5236\u7A7A\u5FC3\u677F\uFF08\u7701\u5DE5\u7701\u94A2\u7B4B\uFF09"]]}]},{group:"\u53C2\u8003\u5355\u4EF7\uFF08\u53EF\u6309\u5F53\u5730\u5B9E\u9645\u6539\uFF09",open:!1,items:[{k:"prices.brick",label:"\u9875\u5CA9\u5B9E\u5FC3\u7816",unit:"\u5143/\u5757"},{k:"prices.cement",label:"\u6C34\u6CE5 P.O42.5",unit:"\u5143/kg"},{k:"prices.sand",label:"\u4E2D\u7C97\u7802",unit:"\u5143/m\xB3"},{k:"prices.gravel",label:"\u788E\u77F3",unit:"\u5143/m\xB3"},{k:"prices.steel",label:"\u87BA\u7EB9\u94A2 \u03A68",unit:"\u5143/kg"},{k:"prices.slag",label:"\u7089\u6E23 / \u5E72\u571F",unit:"\u5143/m\xB3"},{k:"prices.labor",label:"\u74E6\u5DE5",unit:"\u5143/\u5DE5\u65E5"},{k:"prices.labor2",label:"\u5C0F\u5DE5",unit:"\u5143/\u5DE5\u65E5"},{k:"prices.fuelPrice",label:"\u71C3\u6599",unit:"\u5143/kg",note:"\u67F4\u81EA\u780D\u53EF\u586B 0\uFF1B\u5916\u8D2D\u677E\u67F4\u7EA6 0.4~0.6 \u5143/kg\u3002"}]}],Zn=new Map(Ta.flatMap(n=>n.items.map(t=>[t.k,t]))),Tf={std:{},outdoor:{stovePos:"out",autoKang:!0,flueH:.26,feedKg:12},small:{roomL:3,roomW:2.7,roomH:2.7,kangL:2.1,kangW:1.6,windowW:1.2},big:{roomL:4.5,roomW:3.9,roomH:3,kangW:2,windowW:2},elder:{roomL:3.3,roomW:3,roomH:2.7,kangW:1.7,type:"jiakong",insT:.05,windowW:1.2},long:{roomL:4.2,roomW:3,roomH:2.8,kangW:1.7,flueType:"zhidong",kangL:2.95},flower:{flueType:"huadong",kangL:2.35,feedKg:12,burnH:4,burns:2},north:{climate:"huabei",roomL:3.9,roomW:3.6,roomH:2.8,kangW:1.9,envelope:"roof",burns:3,feedKg:12,insT:.18},dongbei:{climate:"dongbei",roomL:4.2,roomW:3.9,roomH:2.8,kangW:2,envelope:"full",flueType:"huadong",burns:3,burnH:4,feedKg:14,insT:.26,chimH:4.8}};function Eh(n,t){let e=Tf[n],i={...structuredClone(bn),...e};return e.climate&&Xr(i,e),i.prices={...t.prices},i.fuel!==t.fuel&&delete i.prices.fuelPrice,i.optionalItems={...t.optionalItems},i}function Xr(n,t={}){for(let e of["outdoorT","outSwing","indoorT"])Number.isFinite(t[e])||(n[e]=he[n.climate][e])}var Zr=9999999999e-2,or=n=>n!==null&&typeof n=="object"&&!Array.isArray(n);function ls(n,t=bn,e=!1){let i=structuredClone(t),s=r=>{if(e)throw new Error("\u53C2\u6570\u65E0\u6548\u6216\u8D85\u51FA\u8303\u56F4\uFF08"+r+"\uFF09")};if(!or(n))return s("params"),i;typeof n.climate=="string"&&Object.hasOwn(he,n.climate)&&(i.climate=n.climate,Xr(i,n));for(let[r,o]of Zn){if(o.type==="button"||r.startsWith("prices.")||!Object.hasOwn(n,r))continue;let a=n[r];if(o.type==="select")o.options.some(([l])=>l===a)?i[r]=a:s(r);else if(o.type==="check")typeof a=="boolean"?i[r]=a:s(r);else if(Number.isFinite(a)){let l=o.scale||1,c=Math.max(o.min,Math.min(o.max,a/l)),h=Math.round((c-o.min)/o.step+1e-9),f=Number(((o.min+h*o.step)*l).toFixed(6));Math.abs(f-a)>1e-9&&s(r),i[r]=f}else s(r)}for(let[r,o]of[["partT",Zn.get("wallT").max],["finishT",Zn.get("slabT").max]]){if(!Object.hasOwn(n,r))continue;let a=n[r];Number.isFinite(a)&&a>0&&a<=o?i[r]=a:s(r)}if(i.fuel!==t.fuel&&delete i.prices.fuelPrice,Object.hasOwn(n,"prices")&&!or(n.prices)&&s("prices"),or(n.prices))for(let r of[...Object.keys(Xn),"baseConcrete","fuelPrice"]){if(!Object.hasOwn(n.prices,r))continue;let o=n.prices[r];o===null&&Xn[r]===null?i.prices[r]=null:o===null&&Xn[r]===void 0?delete i.prices[r]:Number.isFinite(o)&&o>=0&&o<=Zr?(Math.abs(Ne(o)-o)>1e-9&&s("prices."+r),i.prices[r]=Ne(o)):s("prices."+r)}Object.hasOwn(n,"optionalItems")&&!or(n.optionalItems)&&s("optionalItems");for(let r of Object.keys(bn.optionalItems)){if(!Object.hasOwn(n.optionalItems??{},r))continue;let o=n.optionalItems[r];typeof o=="boolean"?i.optionalItems[r]=o:s("optionalItems."+r)}return i}function Ea(n){try{return JSON.parse(n.replace(/^\uFEFF/,""))}catch{throw new Error("JSON \u683C\u5F0F\u9519\u8BEF\uFF0C\u8BF7\u9009\u62E9\u672C\u5DE5\u5177\u5BFC\u51FA\u7684\u8BBE\u8BA1\u6587\u4EF6")}}function Ah(n){let t=typeof n=="string"?Ea(n):n;if(!or(t?.params)||!["roomL","roomW","kangL","kangW","flueType"].every(e=>Object.hasOwn(t.params,e)))throw new Error("\u7F3A\u5C11\u8BBE\u8BA1\u53C2\u6570\uFF0C\u8BF7\u9009\u62E9\u672C\u5DE5\u5177\u5BFC\u51FA\u7684 JSON \u6587\u4EF6");return ls(t.params,bn,!0)}var Da={surface:"\u7095\u9762",room:"\u5BA4\u6E29"},Pa=Object.keys(bn).filter(n=>n!=="prices"&&n!=="optionalItems"),La=2880,Ph=256*1024,Ua=4,Na=n=>n!==null&&typeof n=="object"&&!Array.isArray(n),Aa=n=>String(n).padStart(2,"0");function Ef(n,t){let e=typeof n=="string"&&/^(?:(\d{4})[-/](\d{1,2})[-/](\d{1,2})[ T])?(\d{1,2}):(\d{2})(?::00)?$/.exec(n.trim());if(!e||+e[4]>23||+e[5]>59)throw new Error(`\u7B2C ${t} \u884C\u65F6\u523B\u65E0\u6548\uFF0C\u8BF7\u7528 HH:mm \u6216 YYYY-MM-DD HH:mm\uFF0C\u7CBE\u786E\u5230\u5206\u949F`);let[,i,s,r,o,a]=e,l=Aa(o)+":"+a;if(!i)return l;if(+s<1||+s>12||+r<1||+r>new Date(Date.UTC(+i,+s,0)).getUTCDate()||+i<1e3)throw new Error(`\u7B2C ${t} \u884C\u65E5\u671F\u65E0\u6548`);return`${i}-${Aa(s)}-${Aa(r)} ${l}`}function qr(n,t=!1){if(!Array.isArray(n)||!n.length||n.length>La)throw new Error(`\u8BF7\u63D0\u4F9B 1 \u81F3 ${La} \u884C\u5B9E\u6D4B\u8BB0\u5F55`);let e=new Set,i;return Array.from(n,(r,o)=>{let a=t&&r?.line||o+1;if(!Na(r))throw new Error(`\u7B2C ${a} \u884C\u8BB0\u5F55\u65E0\u6548`);let l=Ef(r.time,a);if(i??(i=l.length>5),i!==l.length>5)throw new Error(`\u7B2C ${a} \u884C\u65E5\u671F\u683C\u5F0F\u4E0D\u4E00\u81F4\uFF0C\u8DE8\u5929\u8BB0\u5F55\u8BF7\u5168\u90E8\u5E26\u65E5\u671F`);if(e.has(l))throw new Error(`\u7B2C ${a} \u884C\u65F6\u523B\u91CD\u590D\uFF0C\u8BF7\u5C06\u540C\u4E00\u65F6\u523B\u7684\u4E24\u9879\u6E29\u5EA6\u586B\u5728\u4E00\u884C`);e.add(l);let c={time:l};for(let[h,f]of Object.entries(Da)){let d=r[h];if(d==null||t&&d==="")d=null;else if(t&&/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(d)&&(d=Number(d)),!Number.isFinite(d)||d<-100||d>200)throw new Error(`\u7B2C ${a} \u884C${f}\u8BFB\u6570\u65E0\u6548\uFF0C\u8BF7\u586B \u2212100 \u81F3 200 \u4E4B\u95F4\u7684\u6444\u6C0F\u6E29\u5EA6\u6570\u503C`);c[h]=d}if(c.surface===null&&c.room===null)throw new Error(`\u7B2C ${a} \u884C\u81F3\u5C11\u586B\u5199\u4E00\u9879\u6E29\u5EA6`);return c}).sort((r,o)=>r.time<o.time?-1:r.time>o.time?1:0)}var Ch={time:/^(时间|时刻|日期时间|time|datetime|timestamp)$/i,surface:/^(炕面|炕温|炕面温度|surface|tk)$/i,room:/^(室温|室内温度|room|tr)$/i};function Ca(n){if(typeof n!="string"||n.length>Ph)throw new Error("\u5B9E\u6D4B\u6587\u672C\u8FC7\u957F\u6216\u683C\u5F0F\u65E0\u6548");let t=[];for(let[r,o]of n.split(/\r\n?|\n/).entries()){if(!o.trim())continue;let a=o.split(/[,，;\t；]/).map(l=>l.trim().replace(/^"(.*)"$/,"$1").trim());t.push({line:r+1,cells:a})}if(!t.length)throw new Error("\u8BF7\u586B\u5199\u5B9E\u6D4B\u8BB0\u5F55");let e=t[0].cells.map(r=>{let o=r.replace(/\s|[()（）]|℃|°C/gi,"");return Object.keys(Ch).find(a=>Ch[a].test(o))}),i=e.some(Boolean);if(i){if(e.some(r=>!r)||!e.includes("time")||e.length<2||new Set(e).size!==e.length)throw new Error("\u8868\u5934\u9700\u5305\u542B\u65F6\u523B\uFF0C\u4EE5\u53CA\u7095\u9762\u6216\u5BA4\u6E29\uFF0C\u5217\u540D\u4E0D\u80FD\u91CD\u590D");t.shift()}let s=i?e:["time","surface","room"];return qr(t.map(({line:r,cells:o})=>{if(o.length<2||o.length>s.length||i&&o.length!==s.length)throw new Error(`\u7B2C ${r} \u884C\u5217\u6570\u4E0D\u7B26\uFF0C\u8BF7\u7528\u9017\u53F7\u6216\u5236\u8868\u7B26\u5206\u9694\uFF0C\u7F3A\u6D4B\u9879\u7559\u7A7A`);let a={line:r};return o.forEach((l,c)=>{a[s[c]]=l}),a}),!0)}function Lh(n){if(!Na(n)||!Pa.every(e=>Object.hasOwn(n,e)))throw new Error("\u5B9E\u6D4B\u8BB0\u5F55\u7F3A\u5C11\u539F\u65B9\u6848\u53C2\u6570");let t=e=>Object.fromEntries(Pa.map(i=>[i,e[i]]));return t(ls(t(n),bn,!0))}function Ih(n,t){return{version:1,basis:Lh(n),samples:qr(t)}}function Fa(n){if(n==null)return null;if(!Na(n)||n.version!==1)throw new Error("\u5B9E\u6D4B\u6821\u51C6\u6570\u636E\u7248\u672C\u65E0\u6548");return Ih(n.basis,n.samples)}function Ra(n,t){let e=n.map(s=>s[t]-s.actual),i=s=>e.reduce((r,o)=>r+s(o),0)/e.length;return{mae:i(Math.abs),rmse:Math.sqrt(i(s=>s*s)),bias:i(s=>s)}}function Rh(n,t,e,i){let s=n.filter(h=>h[t]!=null).map(h=>{let[f,d]=h.time.slice(-5).split(":").map(Number),m=f*60+d,x=m===0?i:e[m-1];if(!Number.isFinite(x))throw new Error("\u7F3A\u5C11\u8BE5\u65F6\u523B\u7684\u6A21\u62DF\u6E29\u5EA6\uFF0C\u8BF7\u68C0\u67E5\u539F\u65B9\u6848");return{time:h.time,actual:h[t],raw:x}}),r=s.length;if(r<Ua)return{points:s,count:r,fitCount:0,testCount:0,offset:null,raw:null,corrected:null};let o=Math.floor(r*2/3),a=-Ra(s.slice(0,o),"raw").bias;for(let[h,f]of s.entries())f.validation=h>=o,f.corrected=f.raw+a;let l=s.slice(o),c=e.reduce((h,f)=>h+f,0)/e.length;return{count:r,points:s,fitCount:o,testCount:l.length,offset:a,dayMean:c,adjustedMean:c+a,raw:Ra(l,"raw"),corrected:Ra(l,"corrected")}}function Ia({p:n,r:t,calibration:e}){if(!e)return{status:"empty",count:0};let{samples:i,basis:s}=e,r=i.length,o=Lh(n);if(Pa.some(c=>s[c]!==o[c]))return{status:"stale",count:r};let a=Rh(i,"surface",t.sim.Tk,t.sim.startTk),l=Rh(i,"room",t.sim.Tr,t.sim.startTr);return{status:a.testCount||l.testCount?"ready":"insufficient",count:r,surface:a,room:l}}var ki=n=>(Math.abs(n)<.05?0:n).toFixed(1),Dh=n=>(n>=.05?"+":"")+ki(n),Af=n=>`\u5DF2\u6709 ${n.count} \u6761\uFF0C\u8FD8\u9700 ${Ua-n.count} \u6761\u624D\u80FD\u62DF\u5408\u548C\u9A8C\u8BC1\u3002`;function Cf(n){let t=(e,i)=>`<tr><th scope="row">${e}</th><td>${ki(i.mae)}</td><td>${ki(i.rmse)}</td><td>${Dh(i.bias)}</td></tr>`;return`<table class="cal-metrics"><thead><tr><th>\u9A8C\u8BC1\u96C6 \xB7 \u2103</th><th>MAE</th><th>RMSE</th><th>\u504F\u5DEE</th></tr></thead>
    <tbody>${t("\u539F\u59CB",n.raw)}${t("\u6821\u51C6\u540E",n.corrected)}</tbody></table>`}function Uh(n,t){if(!t.testCount)return`<p><b>${n}</b>\u3000${Af(t)}</p>`;let e=t.corrected.mae-t.raw.mae>1e-8?'<p class="cal-warning">\u6821\u51C6\u540E\u9A8C\u8BC1\u96C6\u5E73\u5747\u7EDD\u5BF9\u8BEF\u5DEE\u589E\u5927\u3002</p>':"";return`<p><b>${n}\u4FEE\u6B63 ${Dh(t.offset)} \u2103</b>\u3000\u62DF\u5408 ${t.fitCount} \u6761 \xB7 \u9A8C\u8BC1 ${t.testCount} \u6761</p>
    <p>24 \u5C0F\u65F6\u5747\u6E29\u3000\u539F\u59CB ${ki(t.dayMean)} \u2103 \xB7 \u4FEE\u6B63\u540E ${ki(t.adjustedMean)} \u2103</p>${Cf(t)}${e}`}function ka(n,t=!0){let e=Ia(n);if(!e.count)return"";let i=e.status==="stale"?'<p class="cal-warning">\u8BBE\u8BA1\u53C2\u6570\u5DF2\u6539\u53D8\uFF0C\u5B9E\u6D4B\u8BB0\u5F55\u4ECD\u4FDD\u7559\u3002\u8BF7\u5148\u786E\u8BA4\u8FD9\u4E9B\u8BB0\u5F55\u662F\u5426\u9002\u7528\u4E8E\u5F53\u524D\u65B9\u6848\u3002</p>':Object.entries(Da).filter(([s])=>e[s].count).map(([s,r])=>Uh(r,e[s])).join("");return`<section class="cal-summary">${t?`<h3>\u5B9E\u6D4B\u6821\u51C6 \xB7 ${e.count} \u4E2A\u65F6\u523B</h3>`:""}${i}
    ${e.status==="ready"?'<p class="cal-muted">\u8BEF\u5DEE\u4EC5\u53D6\u672A\u53C2\u4E0E\u62DF\u5408\u7684\u8BB0\u5F55\uFF0C\u504F\u5DEE\u4E3A\u9884\u6D4B\u51CF\u5B9E\u6D4B\u3002\u6821\u51C6\u4EC5\u4F9B\u5BF9\u7167\uFF0C\u672A\u6539\u52A8\u539F\u6A21\u578B\u3002</p>':""}</section>`}function Rf(n,t){let{points:e,count:i,fitCount:s}=n,r=e.flatMap(g=>[g.actual,g.raw,g.corrected??g.raw]),o=Math.floor(Math.min(...r))-1,a=Math.ceil(Math.max(...r))+1,l=g=>i===1?192:36+g*314/(i-1),c=g=>122-(g-o)*110/(a-o),h=(g,p,u)=>i===1?`<circle cx="192" cy="${c(e[0][g])}" fill="${p}" r="3"/>`:`<polyline stroke="${p}" stroke-width="1.8" fill="none" ${u?'stroke-dasharray="5 3"':""}
        points="${e.map((M,_)=>l(_).toFixed(1)+","+c(M[g]).toFixed(1)).join(" ")}"/>`,f=l(s-.5),d=[o,(a+o)/2,a].map(g=>`<line x1="34" x2="352" y1="${c(g)}" y2="${c(g)}" stroke="#e3dccf"/>
      <text x="29" y="${c(g)+3}" text-anchor="end">${g}</text>`).join(""),m=(g,p,u)=>`<text x="${p}" y="155" text-anchor="${u}">${g.time.slice(-11)}</text>`,x=i>100?1.4:3;return`<svg viewBox="0 0 362 163" class="cal-plot" role="img" aria-label="${t}\u5B9E\u6D4B\u4E0E\u9884\u6D4B\u5BF9\u7167\uFF0C\u6309\u8BB0\u5F55\u987A\u5E8F\u7B49\u8DDD\u6392\u5217\uFF0C\u5355\u4F4D\u6444\u6C0F\u5EA6">
    <g fill="#655c50" font-size="10">
      ${s?`<rect x="${f}" y="5" width="${355-f}" height="123" fill="#edf4fb"/>
        <text x="${(f+36)/2}" y="140" text-anchor="middle">\u62DF\u5408</text>
        <text x="${(f+350)/2}" y="140" text-anchor="middle" fill="#1a6fb4">\u9A8C\u8BC1</text>`:""}
      ${d}
      ${h("raw","#bd491b",!0)}
      ${s?h("corrected","#126db1",!1):""}
      ${e.map((g,p)=>`<circle cx="${l(p).toFixed(1)}" cy="${c(g.actual).toFixed(1)}" r="${x}" fill="#29241e"><title>${g.time} \u5B9E\u6D4B ${g.actual} \u2103</title></circle>`).join("")}
      ${i===1?m(e[0],192,"middle"):m(e[0],34,"start")+m(e[i-1],352,"end")}
    </g></svg>`}function Pf(n){return`<div class="cal-table-scroll"><table class="cal-metrics"><thead><tr><th>\u65F6\u523B</th><th>\u7528\u9014</th>
    <th>\u5B9E\u6D4B</th><th>\u539F\u59CB</th><th>\u6821\u51C6\u540E</th></tr></thead><tbody>${n.points.map(e=>`<tr><td>${e.time}</td><td>${n.fitCount?e.validation?"\u9A8C\u8BC1":"\u62DF\u5408":"\u5F85\u8865"}</td>
      <td>${e.actual}</td><td>${ki(e.raw)}</td><td>${n.fitCount?ki(e.corrected):"\u2014"}</td></tr>`).join("")}</tbody></table></div>`}function Lf(n){return Object.entries(Da).filter(([t])=>n[t].count).map(([t,e])=>{let i=n[t];return`<section class="cal-series">${Uh(e,i)}
      <div class="cal-legend"><span>\u25CF \u5B9E\u6D4B</span><span>\u2504 \u539F\u59CB</span>${i.testCount?"<span>\u2501 \u6821\u51C6\u540E</span>":""}<small>\u6309\u91C7\u6837\u987A\u5E8F \xB7 \u2103</small></div>
      ${Rf(i,e)}
      <details data-channel="${t}"><summary>\u67E5\u770B ${e} \u9010\u6761\u5BF9\u7167\u8868\uFF08${i.count} \u6761\uFF09</summary></details></section>`}).join("")+'<p class="cal-muted">MAE \u4E3A\u5E73\u5747\u7EDD\u5BF9\u8BEF\u5DEE\uFF0CRMSE \u4E3A\u5747\u65B9\u6839\u8BEF\u5DEE\u3002\u504F\u5DEE\u662F\u9884\u6D4B\u51CF\u5B9E\u6D4B\u7684\u5E73\u5747\u503C\uFF0C\u6B63\u503C\u8868\u793A\u9884\u6D4B\u504F\u9AD8\u3002</p>'}var Yr=n=>n.map(t=>[t.time,t.surface,t.room].join(",")).join(`
`);function Oa(n){return`\uFEFF\u65F6\u523B,\u7095\u9762,\u5BA4\u6E29\r
`+(n?.length?Yr(n):`06:00,,
09:00,,
12:00,,
15:00,,
18:00,,
21:00,,`).replaceAll(`
`,`\r
`)+`\r
`}function Nh(n,t,e,i){let s=t.calibration,r=Ia(t).status==="stale";n.innerHTML=`
    <header><h3 id="calibrationTitle">\u5B9E\u6D4B\u6821\u51C6</h3>
      <p>\u628A\u5B9E\u6D4B\u6E29\u5EA6\u4E0E\u6A21\u62DF\u7B2C 4 \u5929\u540C\u4E00\u65F6\u523B\u5BF9\u7167\u3002\u4EC5\u4F5C\u8BEF\u5DEE\u5206\u6790\uFF0C\u4E0D\u5F71\u54CD\u53C2\u6570\u3001\u6821\u9A8C\u6216\u81EA\u52A8\u914D\u71C3\u6599\u3002</p>
    </header>
    <div class="cal-body">
      <section class="cal-editor">
        <h4>\u5F55\u5165\u5B9E\u6D4B\u6E29\u5EA6</h4>
        <form id="calEntry">
          <label>\u65F6\u523B<input id="calTime" placeholder="HH:mm" autocomplete="off"></label>
          <label>\u7095\u9762 \u2103<input id="calSurface" inputmode="decimal" autocomplete="off"></label>
          <label>\u5BA4\u6E29 \u2103<input id="calRoom" inputmode="decimal" autocomplete="off"></label>
          <button id="calAdd" type="submit">\u6DFB\u52A0</button>
        </form>
        <p class="cal-muted" id="calHelp">\u4E5F\u53EF\u7C98\u8D34\u8868\u683C\uFF0C\u7528\u9017\u53F7\u6216\u5236\u8868\u7B26\u5206\u5217\u3002\u6BCF\u884C\u4F9D\u6B21\u586B\u65F6\u523B\u3001\u7095\u9762\u3001\u5BA4\u6E29\u3002\u5141\u8BB8\u7F3A\u4E00\u9879\uFF0C\u4FDD\u7559\u7A7A\u5217\u3002\u8DE8\u5929\u65F6\u8BF7\u6BCF\u884C\u90FD\u5199\u65E5\u671F\uFF0C\u5982 2026-01-15 06:30\u3002</p>
        <label for="calData"><b>\u5B9E\u6D4B\u8BB0\u5F55</b> \xB7 \u53EF\u76F4\u63A5\u7F16\u8F91\u6216\u5220\u9664\u6574\u884C</label>
        <textarea id="calData" rows="6" spellcheck="false" aria-describedby="calHelp" placeholder="\u65F6\u523B,\u7095\u9762,\u5BA4\u6E29&#10;06:00,29.5,12&#10;08:30,,15"></textarea>
        <div class="cal-actions">
          <button type="button" id="calLoad">\u8F7D\u5165 CSV / TSV</button>
          <button type="button" id="calTemplate" class="ghost">\u4E0B\u8F7D\u7A7A\u8868</button>
          <input type="file" id="calFile" accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values" hidden>
          <button type="button" id="calClear" class="ghost">\u6E05\u7A7A\u8349\u7A3F</button>
        </div>
        <p class="cal-muted">\u8F7D\u5165\u4F1A\u66FF\u6362\u8349\u7A3F\uFF0C\u4EC5\u5728\u672C\u673A\u5904\u7406\u3002\u652F\u6301 UTF-8\uFF0C\u6700\u591A 256 KB\u3001${La} \u884C\u3002\u53D6\u6D88\u53EF\u4FDD\u7559\u539F\u8BB0\u5F55\u3002</p>
        <label class="cal-confirm" ${r?"":"hidden"}><input id="calConfirm" type="checkbox">\u65B9\u6848\u53C2\u6570\u5DF2\u6539\u53D8\u3002\u6211\u786E\u8BA4\u8FD9\u4E9B\u8BB0\u5F55\u9002\u7528\u4E8E\u5F53\u524D\u65B9\u6848\uFF0C\u540C\u610F\u91CD\u65B0\u6821\u51C6\u3002</label>
        <p id="calStatus" role="status" aria-live="polite"></p>
      </section>
      <section class="cal-results">
        <h4>\u7559\u51FA\u9A8C\u8BC1</h4>
        <p class="cal-muted">\u6BCF\u9879\u81F3\u5C11 ${Ua} \u6761\u3002\u6309\u65F6\u95F4\u5148\u540E\uFF0C\u7528\u524D 2/3 \u7684\u8BB0\u5F55\uFF08\u5411\u4E0B\u53D6\u6574\uFF09\u8BA1\u7B97\u5E73\u5747\u6E29\u5DEE\uFF0C\u4F5C\u4E3A\u56FA\u5B9A\u4FEE\u6B63\u503C\u3002\u5176\u4F59\u8BB0\u5F55\u53EA\u7528\u4E8E\u9A8C\u8BC1\u3002\u8DE8\u5929\u6309\u76F8\u540C\u65E5\u7A0B\u6BD4\u8F83\uFF0C\u6837\u672C\u5C11\u65F6\u4E0D\u80FD\u63A8\u65AD\u5176\u4ED6\u65E5\u671F\u7684\u8868\u73B0\u3002</p>
        <div id="calPreview"></div>
      </section>
    </div>
    <footer><button type="button" id="calCancel" class="ghost">\u53D6\u6D88</button>
      <button type="button" id="calSave" class="primary">\u4FDD\u5B58\u5B9E\u6D4B</button></footer>`;let o=_=>n.querySelector("#"+_),a=o("calData"),l=o("calFile"),c=o("calStatus"),h=o("calSave"),f=o("calPreview"),d=o("calConfirm"),m=o("calEntry"),x=["calTime","calSurface","calRoom"].map(o);a.value=Yr(s?.samples??[]);let g=null;function p(_){c.textContent=_,c.classList.add("cal-warning"),h.disabled=!0,f.replaceChildren()}function u(_=!0){let b=!a.value.trim();if(h.textContent=b&&s?"\u4FDD\u5B58\u5E76\u6E05\u9664\u8BB0\u5F55":"\u4FDD\u5B58\u5B9E\u6D4B",c.classList.remove("cal-warning"),b)return c.textContent=s?"\u4FDD\u5B58\u540E\u5C06\u6E05\u9664\u672C\u65B9\u6848\u5B9E\u6D4B\u8BB0\u5F55\u3002":"",f.innerHTML='<p class="cal-empty">\u5F55\u5165\u8BB0\u5F55\u540E\uFF0C\u6B64\u5904\u4F1A\u663E\u793A\u5B9E\u6D4B\u70B9\u4E0E\u539F\u59CB\u9884\u6D4B\u3002\u6570\u636E\u8DB3\u591F\u65F6\u53EF\u67E5\u770B\u6821\u51C6\u7ED3\u679C\u3002</p>',h.disabled=!s,null;try{let L=Ca(a.value),C=Ih(t.p,L);if(h.disabled=r&&!d.checked,f.replaceChildren(),h.disabled){c.classList.add("cal-warning"),c.textContent="\u8BF7\u6838\u5B9E\u65B9\u6848\u4E0E\u8BB0\u5F55\u7684\u5173\u8054\u540E\u518D\u4FDD\u5B58\u3002";return}if(!_)return C;let E=Ia({...t,calibration:C});c.textContent=`\u5171 ${L.length} \u4E2A\u65F6\u523B \xB7 \u7095\u9762 ${E.surface.count} \u6761 \xB7 \u5BA4\u6E29 ${E.room.count} \u6761`,f.innerHTML=Lf(E);for(let P of f.querySelectorAll("details"))P.addEventListener("toggle",()=>{P.open&&!P.querySelector("table")&&P.insertAdjacentHTML("beforeend",Pf(E[P.dataset.channel]))});return C}catch(L){p(L.message)}}m.onsubmit=_=>{_.preventDefault(),g=null;try{let[b,L,C]=x.map(w=>w.value.trim()),E=qr([{time:b,surface:L,room:C}],!0),P=a.value.trim()?Ca(a.value):[];a.value=Yr(qr([...P,...E])),m.reset(),x[0].focus(),u()}catch(b){p(b.message)}};function M(){g=null,x.some(_=>_.value.trim())?p("\u8BF7\u5148\u6DFB\u52A0\u5355\u6761\u8BB0\u5F55\uFF0C\u6216\u6E05\u7A7A\u4E0A\u65B9\u8F93\u5165\u540E\u518D\u4FDD\u5B58\u3002"):u()}m.oninput=a.oninput=d.onchange=M,o("calClear").onclick=()=>{a.value="",m.reset(),M()},o("calLoad").onclick=()=>l.click(),o("calTemplate").onclick=()=>i("\u6D4B\u6E29\u8BB0\u5F55\u6A21\u677F.csv",Oa(),"text/csv;charset=utf-8"),l.onchange=async()=>{let _=l.files[0];if(!_)return;l.value="",g=_;let b=()=>g===_&&n.open&&a.isConnected;h.disabled=!0,c.classList.remove("cal-warning"),c.textContent="\u6B63\u5728\u8BFB\u53D6\u6D4B\u6E29\u8BB0\u5F55\u2026";try{if(_.size>Ph)throw new Error("\u6587\u4EF6\u8FC7\u5927\uFF0C\u8BF7\u9009\u62E9 256 KB \u4EE5\u5185\u7684\u5B9E\u6D4B\u6587\u4EF6");let L=await _.text();if(!b())return;a.value=Yr(Ca(L)),m.reset(),M()}catch(L){if(!b())return;M(),c.classList.add("cal-warning"),c.textContent=`\u672A\u8F7D\u5165\u6587\u4EF6\uFF0C\u539F\u8349\u7A3F\u5DF2\u4FDD\u7559\u3002${L.message}`}},o("calCancel").onclick=()=>n.close(),h.onclick=()=>{let _=u(!1);_===void 0||h.disabled||(e(_),n.close())},u(),n.showModal()}var Fh="huokang-projects-v1",za=40;function Ba(n,t){let e=typeof n=="string"?n.trim():"";if(!e||e.length>za)throw new Error("\u8BF7\u586B\u5199 1 \u5230 40 \u4E2A\u5B57\u7B26\u7684\u65B9\u6848\u540D\u79F0\u3002");if(e==="\u5F53\u524D\u65B9\u6848"||t.some(i=>i.name===e))throw new Error("\u540D\u79F0\u5DF2\u4F7F\u7528\u3002\u8BF7\u6362\u4E2A\u540D\u79F0\uFF0C\u6216\u5728\u5DF2\u4FDD\u5B58\u7684\u65B9\u6848\u4E2D\u9009\u62E9\u201C\u8986\u76D6\u201D\u3002");return e}function If(n,t){function e(){try{return n.getItem(Fh)}catch{throw new Error("\u65E0\u6CD5\u8BFB\u53D6\u672C\u5730\u65B9\u6848\uFF0C\u8BF7\u68C0\u67E5\u6D4F\u89C8\u5668\u7684\u5B58\u50A8\u6743\u9650\u3002")}}let i=e(),s=[];if(i!==null)try{let c=JSON.parse(i);if(!Array.isArray(c))throw new Error;for(let h of c){let f=Ba(h.name,s);if(!Number.isFinite(h.updatedAt)||!Number.isFinite(new Date(h.updatedAt).getTime()))throw new Error;s.push({name:f,updatedAt:h.updatedAt,snapshot:t(h.snapshot)})}}catch{throw new Error("\u65B9\u6848\u5E93\u6570\u636E\u635F\u574F\u6216\u7248\u672C\u4E0D\u517C\u5BB9\u3002\u5DF2\u4FDD\u7559\u539F\u59CB\u6570\u636E\uFF0C\u8BF7\u5148\u5BFC\u51FA\u5F53\u524D\u8BBE\u8BA1\u3002")}function r(){if(e()!==i)throw new Error("\u5176\u4ED6\u7A97\u53E3\u5DF2\u66F4\u6539\u65B9\u6848\u5E93\uFF0C\u8BF7\u5173\u95ED\u5F39\u7A97\u540E\u91CD\u65B0\u6253\u5F00\u3002")}function o(c){r();let h=JSON.stringify(c);try{n.setItem(Fh,h)}catch{throw new Error("\u4FDD\u5B58\u5931\u8D25\uFF0C\u539F\u65B9\u6848\u5DF2\u4FDD\u7559\u3002\u8BF7\u68C0\u67E5\u5B58\u50A8\u6743\u9650\u548C\u5269\u4F59\u7A7A\u95F4\uFF0C\u6216\u5BFC\u51FA JSON \u5907\u4EFD\u3002")}i=h,s=c}function a(c){let h=s.find(f=>f.name===c);if(!h)throw new Error("\u627E\u4E0D\u5230\u6307\u5B9A\u65B9\u6848\uFF0C\u8BF7\u91CD\u65B0\u6253\u5F00\u65B9\u6848\u5E93\u3002");return h}function l(c,h){return{name:c,updatedAt:Date.now(),snapshot:t(structuredClone(h))}}return{get items(){return s},save(c,h){let f=l(Ba(c,s),h);return o([f,...s]),f.name},open(c){return r(),structuredClone(a(c).snapshot)},overwrite(c,h){let f=a(c),d=l(c,h);o(s.map(m=>m===f?d:m))},rename(c,h){let f=a(c),d=Ba(h,s.filter(m=>m!==f));return o(s.map(m=>m===f?{...m,name:d}:m)),d},remove(c){let h=a(c);o(s.filter(f=>f!==h))}}}function Df({params:n}){let t=ir(n),e=rr(n,t),i=e.forecast.fuel,s=a=>e.bom.find(l=>l.key===a)?.qty??0,r=e.bom.filter(a=>a.included&&a.price===null).map(a=>a.name);function o(a,l){if(!a)return"\u672A\u5E03\u7F6E";let c=a.wall==="back"||a.wall==="front",h=(c?n.roomL:n.roomW)-a.roomStart-a.width;return`${Ce[a.wall]} \xB7 \u8DDD${c?"\u53F3":"\u524D"}\u7AEF ${Number(h.toFixed(3))} \xB7 ${l}`}return{climate:he[n.climate].name,room:`${n.roomL} \xD7 ${n.roomW}`,kang:`${t.kangL.toFixed(2)} \xD7 ${t.kangW.toFixed(2)}`,layout:`${t.layout.kangWallName} \xB7 ${n.stoveSide==="right"?"\u53F3\u7AEF":"\u5DE6\u7AEF"} \xB7 \u671D${t.layout.facingName}`,design:(t.stoveOut?"\u5BA4\u5916\u7076":"\u5BA4\u5185\u7076")+" \xB7 "+on[n.flueType].short,door:o(t.layout.door,`\u5BBD ${n.doorW}`),window:o(t.layout.window,`${n.windowW} \xD7 ${n.windowH}`),warnings:e.checks.filter(a=>a.level==="warn").length,surface:e.sim.statK.avg,indoor:e.sim.statR.avg,fuel:yn[n.fuel].name,...i,brick:s("brick"),cement:s("cement"),sand:s("sand"),steel:s("steel"),precast:s("precast"),...e.cost,pending:r.length?r.join("\u3001"):"\u65E0"}}var Uf=[["climate","\u6C14\u5019\u533A"],["room","\u623F\u95F4\u957F\u5BBD (m)"],["kang","\u7095\u9762\u957F\u5BBD (m)"],["layout","\u7095\u9760\u5899 \xB7 \u7076\u4F4D\u4E0E\u671D\u5411"],["design","\u7076\u53F0\u4E0E\u70DF\u9053"],["door","\u623F\u95E8\u4F4D\u7F6E\u4E0E\u5BBD (m)"],["window","\u7A97\u6237\u4F4D\u7F6E\u4E0E\u5BBD\u9AD8 (m)"],["warnings","\u9700\u8C03\u6574 (\u9879)",0],["surface","\u7095\u9762\u5747\u6E29 (\u2103)",1],["indoor","\u5BA4\u5185\u5747\u6E29 (\u2103)",1],["fuel","\u71C3\u6599"],["perDay","\u65E5\u6295\u6599 (kg)",1],["heatDays","\u91C7\u6696\u671F (\u5929)",0],["perSeason","\u91C7\u6696\u5B63\u7528\u91CF (kg)",1],["fuelPrice","\u71C3\u6599\u5355\u4EF7 (\u5143/kg)",2],["costSeason","\u91C7\u6696\u5B63\u71C3\u6599\u8D39 (\u5143)",2],["brick","\u5B9E\u5FC3\u7816 (\u5757)",0],["cement","\u6C34\u6CE5 (kg)",2],["sand","\u4E2D\u7C97\u7802 (m\xB3)",3],["steel","\u94A2\u7B4B (kg)",2],["precast","\u9884\u5236\u677F (\u5757)",0],["materials","\u6750\u6599\u4E0E\u914D\u4EF6 (\u5143)",2],["labor","\u4EBA\u5DE5 (\u5143)",2],["transport","\u8FD0\u8D39 (\u5143)",2],["extra","\u5DF2\u9009\u7528\u54C1 (\u5143)",2],["total","\u5DF2\u62A5\u4EF7\u5408\u8BA1 (\u5143)",2],["unquoted","\u5F85\u8BE2\u4EF7 (\u9879)",0],["pending","\u672A\u8BA1\u4EF7\u914D\u4EF6"]],jr=n=>n.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");function Nf(n,t,{differencesOnly:e=!1,cache:i=new Map}={}){let s=[n,...t.map(a=>a.snapshot)].map(a=>{let l=JSON.stringify(a.params);return i.has(l)||i.set(l,Df(a)),i.get(l)}),r=t.map(a=>`<th scope="col">${jr(a.name)}</th>`).join(""),o=Uf.map(([a,l,c])=>{let h=10**(c??0),f=s.map(m=>c===void 0?m[a]:Math.round(m[a]*h));if(e&&f.every(m=>m===f[0]))return"";let d=f.map(m=>{if(c===void 0)return`<td>${jr(m)}</td>`;let x=m-f[0],g=x?`<small>${x>0?"+":""}${(x/h).toFixed(c)}</small>`:"";return`<td>${(m/h).toFixed(c)}${g}</td>`}).join("");return`<tr data-metric="${a}"><th scope="row">${l}</th>${d}</tr>`}).join("");return o?`<table aria-label="\u65B9\u6848\u5BF9\u6BD4"><thead><tr><th scope="col">\u6307\u6807</th><th scope="col">\u5F53\u524D\u65B9\u6848</th>${r}</tr></thead><tbody>${o}</tbody></table>`:'<p role="status">\u6240\u9009\u65B9\u6848\u7684\u8868\u4E2D\u6307\u6807\u5747\u4E0E\u5F53\u524D\u65B9\u6848\u4E00\u81F4\u3002</p>'}var kh={open:["\u6253\u5F00","\u5C06\u66FF\u6362\u5F53\u524D\u8BBE\u8BA1\u53CA\u5B9E\u6D4B\u6570\u636E\uFF0C\u5C1A\u672A\u53E6\u5B58\u7684\u4FEE\u6539\u4F1A\u4E22\u5931\u3002"],overwrite:["\u8986\u76D6","\u5C06\u7528\u5F53\u524D\u8BBE\u8BA1\u53CA\u5B9E\u6D4B\u6570\u636E\u66FF\u6362\u5DF2\u4FDD\u5B58\u7684\u7248\u672C\uFF0C\u65E0\u6CD5\u64A4\u9500\u3002"],rename:["\u91CD\u547D\u540D",""],delete:["\u5220\u9664","\u5C06\u5220\u9664\u8FD9\u4E2A\u672C\u5730\u65B9\u6848\uFF0C\u65E0\u6CD5\u64A4\u9500\u3002"]};function Oh(n,{getSnapshot:t,loadSnapshot:e,normalizeSnapshot:i}){let s=g=>n.querySelector(g);n.classList.add("projects-dlg"),n.setAttribute("aria-labelledby","projectsTitle"),n.innerHTML=`
    <header><h3 id="projectsTitle">\u6211\u7684\u65B9\u6848</h3><button id="projectClose" class="ghost">\u5173\u95ED</button></header>
    <div class="project-body">
      <form id="projectForm">
        <input id="projectName" aria-label="\u65B9\u6848\u540D\u79F0" maxlength="${za}" placeholder="\u8F93\u5165\u65B9\u6848\u540D\u79F0" autocomplete="off">
        <button id="projectSave" class="primary">\u4FDD\u5B58\u5F53\u524D\u65B9\u6848</button>
      </form>
      <p>\u65B9\u6848\u4EC5\u4FDD\u5B58\u5728\u5F53\u524D\u6D4F\u89C8\u5668\u3002\u6E05\u9664\u6570\u636E\u6216\u6362\u8BBE\u5907\u524D\uFF0C\u8BF7\u5BFC\u51FA JSON \u5907\u4EFD\u3002</p>
      <p id="projectStatus" role="status"></p>
      <h4 id="projectCount"></h4>
      <ul id="projectList" aria-labelledby="projectCount"></ul>
      <section id="projectResults" hidden>
        <div class="project-heading">
          <h4>\u65B9\u6848\u5BF9\u6BD4</h4>
          <label class="fchk"><input type="checkbox" id="projectDifferences" aria-controls="projectComparison">\u53EA\u770B\u5DEE\u5F02</label>
        </div>
        <p>\u84DD\u5B57\u4E3A\u6240\u9009\u65B9\u6848\u4E0E\u5F53\u524D\u65B9\u6848\u7684\u5DEE\u503C\u3002\u5747\u6E29\u6309\u539F\u59CB\u6A21\u578B\u6A21\u62DF 24 \u5C0F\u65F6\uFF0C\u4E0D\u542B\u5B9E\u6D4B\u6821\u51C6\u3002\u71C3\u6599\u8D39\u6309\u5404\u81EA\u6295\u6599\u548C\u91C7\u6696\u671F\u4F30\u7B97\uFF0C\u5355\u72EC\u5217\u51FA\u3002\u9884\u7B97\u4EC5\u8BA1\u5DF2\u62A5\u4EF7\u9879\u76EE\uFF0C\u542B\u8FD0\u8D39\u548C\u5DF2\u9009\u7528\u54C1\u3002</p>
        <div id="projectComparison" role="region" aria-label="\u5DE6\u53F3\u6EDA\u52A8\u67E5\u770B\u5BF9\u6BD4\u8868" tabindex="0"></div>
      </section>
    </div>`;let r=s("#projectList"),o=s("#projectStatus"),a=s("#projectName"),l=s("#projectDifferences"),c=new Map,h,f=new Set;function d(g,p=!1){o.textContent=g,o.classList.toggle("failed",p)}function m(){let g=h.items.filter(p=>f.has(p.name));s("#projectResults").hidden=!g.length,s("#projectComparison").innerHTML=g.length?Nf(t(),g,{differencesOnly:l.checked,cache:c}):""}l.onchange=m;function x(){let{items:g}=h;s("#projectCount").textContent=g.length?`\u5DF2\u4FDD\u5B58 ${g.length} \u4E2A\u65B9\u6848 \xB7 \u52FE\u9009\u540E\u4E0E\u5F53\u524D\u65B9\u6848\u5BF9\u6BD4`:"\u8FD8\u6CA1\u6709\u4FDD\u5B58\u65B9\u6848",r.innerHTML=g.map(({name:p,snapshot:u,updatedAt:M},_)=>{let b=u.params;return`<li class="project-item" data-index="${_}">
        <label><input type="checkbox" ${f.has(p)?"checked":""}>
          <span><b>${jr(p)}</b><small>${he[b.climate].name} \xB7 ${b.roomL} \xD7 ${b.roomW} m \xB7 ${new Date(M).toLocaleString("zh-CN")}${u.calibration?" \xB7 \u542B\u5B9E\u6D4B":""}</small></span>
        </label>
        <div class="project-actions">${Object.entries(kh).map(([L,[C]])=>`<button data-action="${L}">${C}</button>`).join("")}</div>
      </li>`}).join(""),m()}return s("#projectClose").onclick=()=>n.close(),s("#projectForm").onsubmit=g=>{if(g.preventDefault(),!!h)try{let p=h.save(a.value,t());a.value="",x(),r.scrollTop=0,d(`\u5DF2\u4FDD\u5B58\u201C${p}\u201D\u3002`)}catch(p){d(p.message,!0)}},r.onchange=g=>{if(g.target.type!=="checkbox")return;let{name:p}=h.items[g.target.closest("li").dataset.index];g.target.checked?f.add(p):f.delete(p),m()},r.onclick=g=>{let p=g.target.closest("[data-action]");if(!p)return;let u=p.closest("li"),{name:M}=h.items[u.dataset.index],_=p.dataset.action,[b,L]=kh[_];d(""),s("#projectPrompt")?.remove();let C=document.createElement("form");C.id="projectPrompt",C.innerHTML=`${_==="rename"?`<input id="projectRename" aria-label="\u65B0\u65B9\u6848\u540D\u79F0" maxlength="${za}" autocomplete="off">`:`<span>\u786E\u8BA4${b}\u201C${jr(M)}\u201D\uFF1F${L}</span>`}
      <button type="button" id="projectCancel">\u53D6\u6D88</button>
      <button id="projectConfirm" class="primary">\u786E\u8BA4${b}</button>`,u.append(C),s("#projectCancel").onclick=()=>{C.remove(),p.focus()},_==="rename"?(s("#projectRename").value=M,s("#projectRename").select()):s("#projectCancel").focus(),C.scrollIntoView({block:"nearest"}),C.onsubmit=E=>{E.preventDefault();try{if(_==="open"){e(h.open(M),`\u5DF2\u6253\u5F00\u201C${M}\u201D`),n.close();return}if(_==="overwrite"&&h.overwrite(M,t()),_==="delete"&&(h.remove(M),f.delete(M)),_==="rename"){let P=h.rename(M,s("#projectRename").value);f.delete(M)&&f.add(P)}x(),d(`\u5DF2${b}\u201C${M}\u201D\u3002`)}catch(P){d(P.message,!0)}}},()=>{a.value="",f.clear(),c.clear(),l.checked=!1,d(""),h=null;try{h=If(window.localStorage,i),x()}catch(g){r.replaceChildren(),s("#projectCount").textContent="",s("#projectResults").hidden=!0,d(g.name==="SecurityError"?"\u8BF7\u5141\u8BB8\u6D4F\u89C8\u5668\u672C\u5730\u5B58\u50A8\uFF0C\u6216\u5BFC\u51FA JSON \u5907\u4EFD\u3002":g.message,!0)}a.disabled=s("#projectSave").disabled=!h,n.showModal(),s(".project-body").scrollTop=r.scrollTop=0}}var es={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},ns={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},Ff=0,Bh=1,kf=2;var qu=1,Fc=2,Qn=3,wi=0,Qe=1,hn=2,Mi=0,Cs=1,br=2,zh=3,Hh=4,Of=5,Gi=100,Bf=101,zf=102,Hf=103,Vf=104,$f=200,Wf=201,Gf=202,Xf=203,vl=204,yl=205,Zf=206,Yf=207,qf=208,jf=209,Kf=210,Jf=211,Qf=212,tp=213,ep=214,bl=0,Ml=1,Sl=2,Is=3,wl=4,Tl=5,El=6,Al=7,ju=0,np=1,ip=2,Si=0,sp=1,rp=2,op=3,kc=4,ap=5,lp=6,cp=7;var Ku=300,Ds=301,Us=302,Cl=303,Rl=304,ta=306,Ns=1e3,Zi=1001,Pl=1002,An=1003,hp=1004;var Kr=1005;var kn=1006,Ha=1007;var Yi=1008;var si=1009,Ju=1010,Qu=1011,Mr=1012,Oc=1013,qi=1014,ti=1015,Pr=1016,Bc=1017,zc=1018,Fs=1020,td=35902,ed=1021,nd=1022,En=1023,id=1024,sd=1025,Rs=1026,ks=1027,rd=1028,Hc=1029,od=1030,Vc=1031;var $c=1033,To=33776,Eo=33777,Ao=33778,Co=33779,Ll=35840,Il=35841,Dl=35842,Ul=35843,Nl=36196,Fl=37492,kl=37496,Ol=37808,Bl=37809,zl=37810,Hl=37811,Vl=37812,$l=37813,Wl=37814,Gl=37815,Xl=37816,Zl=37817,Yl=37818,ql=37819,jl=37820,Kl=37821,Ro=36492,Jl=36494,Ql=36495,ad=36283,tc=36284,ec=36285,nc=36286;var Po=2300,ic=2301,Va=2302,Vh=2400,$h=2401,Wh=2402;var up=3200,dp=3201;var ld=0,fp=1,yi="",ke="srgb",$s="srgb-linear",ea="linear",pe="srgb";var cs=7680;var Gh=519,pp=512,mp=513,gp=514,cd=515,xp=516,_p=517,vp=518,yp=519,sc=35044;var Xh="300 es",ei=2e3,Lo=2001,ri=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;let i=this._listeners;return i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;let s=this._listeners[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;let i=this._listeners[t.type];if(i!==void 0){t.target=this;let s=i.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}},ze=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Zh=1234567,_r=Math.PI/180,Sr=180/Math.PI;function ni(){let n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(ze[n&255]+ze[n>>8&255]+ze[n>>16&255]+ze[n>>24&255]+"-"+ze[t&255]+ze[t>>8&255]+"-"+ze[t>>16&15|64]+ze[t>>24&255]+"-"+ze[e&63|128]+ze[e>>8&255]+"-"+ze[e>>16&255]+ze[e>>24&255]+ze[i&255]+ze[i>>8&255]+ze[i>>16&255]+ze[i>>24&255]).toLowerCase()}function Ve(n,t,e){return Math.max(t,Math.min(e,n))}function Wc(n,t){return(n%t+t)%t}function bp(n,t,e,i,s){return i+(n-t)*(s-i)/(e-t)}function Mp(n,t,e){return n!==t?(e-n)/(t-n):0}function vr(n,t,e){return(1-e)*n+e*t}function Sp(n,t,e,i){return vr(n,t,1-Math.exp(-e*i))}function wp(n,t=1){return t-Math.abs(Wc(n,t*2)-t)}function Tp(n,t,e){return n<=t?0:n>=e?1:(n=(n-t)/(e-t),n*n*(3-2*n))}function Ep(n,t,e){return n<=t?0:n>=e?1:(n=(n-t)/(e-t),n*n*n*(n*(n*6-15)+10))}function Ap(n,t){return n+Math.floor(Math.random()*(t-n+1))}function Cp(n,t){return n+Math.random()*(t-n)}function Rp(n){return n*(.5-Math.random())}function Pp(n){n!==void 0&&(Zh=n);let t=Zh+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Lp(n){return n*_r}function Ip(n){return n*Sr}function Dp(n){return(n&n-1)===0&&n!==0}function Up(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function Np(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function Fp(n,t,e,i,s){let r=Math.cos,o=Math.sin,a=r(e/2),l=o(e/2),c=r((t+i)/2),h=o((t+i)/2),f=r((t-i)/2),d=o((t-i)/2),m=r((i-t)/2),x=o((i-t)/2);switch(s){case"XYX":n.set(a*h,l*f,l*d,a*c);break;case"YZY":n.set(l*d,a*h,l*f,a*c);break;case"ZXZ":n.set(l*f,l*d,a*h,a*c);break;case"XZX":n.set(a*h,l*x,l*m,a*c);break;case"YXY":n.set(l*m,a*h,l*x,a*c);break;case"ZYZ":n.set(l*x,l*m,a*h,a*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Tn(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function de(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}var zn={DEG2RAD:_r,RAD2DEG:Sr,generateUUID:ni,clamp:Ve,euclideanModulo:Wc,mapLinear:bp,inverseLerp:Mp,lerp:vr,damp:Sp,pingpong:wp,smoothstep:Tp,smootherstep:Ep,randInt:Ap,randFloat:Cp,randFloatSpread:Rp,seededRandom:Pp,degToRad:Lp,radToDeg:Ip,isPowerOfTwo:Dp,ceilPowerOfTwo:Up,floorPowerOfTwo:Np,setQuaternionFromProperEuler:Fp,normalize:de,denormalize:Tn},Wt=class n{constructor(t=0,e=0){n.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,i=this.y,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6],this.y=s[1]*e+s[4]*i+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(Ve(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let i=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*i-o*s+t.x,this.y=r*s+o*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},jt=class n{constructor(t,e,i,s,r,o,a,l,c){n.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,o,a,l,c)}set(t,e,i,s,r,o,a,l,c){let h=this.elements;return h[0]=t,h[1]=s,h[2]=a,h[3]=e,h[4]=r,h[5]=l,h[6]=i,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,r=this.elements,o=i[0],a=i[3],l=i[6],c=i[1],h=i[4],f=i[7],d=i[2],m=i[5],x=i[8],g=s[0],p=s[3],u=s[6],M=s[1],_=s[4],b=s[7],L=s[2],C=s[5],E=s[8];return r[0]=o*g+a*M+l*L,r[3]=o*p+a*_+l*C,r[6]=o*u+a*b+l*E,r[1]=c*g+h*M+f*L,r[4]=c*p+h*_+f*C,r[7]=c*u+h*b+f*E,r[2]=d*g+m*M+x*L,r[5]=d*p+m*_+x*C,r[8]=d*u+m*b+x*E,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8];return e*o*h-e*a*c-i*r*h+i*a*l+s*r*c-s*o*l}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],f=h*o-a*c,d=a*l-h*r,m=c*r-o*l,x=e*f+i*d+s*m;if(x===0)return this.set(0,0,0,0,0,0,0,0,0);let g=1/x;return t[0]=f*g,t[1]=(s*c-h*i)*g,t[2]=(a*i-s*o)*g,t[3]=d*g,t[4]=(h*e-s*l)*g,t[5]=(s*r-a*e)*g,t[6]=m*g,t[7]=(i*l-c*e)*g,t[8]=(o*e-i*r)*g,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*o+c*a)+o+t,-s*c,s*l,-s*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply($a.makeScale(t,e)),this}rotate(t){return this.premultiply($a.makeRotation(-t)),this}translate(t,e){return this.premultiply($a.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<9;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}},$a=new jt;function hd(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}function Io(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function kp(){let n=Io("canvas");return n.style.display="block",n}var Yh={};function gr(n){n in Yh||(Yh[n]=!0,console.warn(n))}function Op(n,t,e){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(t,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:i()}}setTimeout(r,e)})}function Bp(n){let t=n.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function zp(n){let t=n.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}var ie={enabled:!0,workingColorSpace:$s,spaces:{},convert:function(n,t,e){return this.enabled===!1||t===e||!t||!e||(this.spaces[t].transfer===pe&&(n.r=ii(n.r),n.g=ii(n.g),n.b=ii(n.b)),this.spaces[t].primaries!==this.spaces[e].primaries&&(n.applyMatrix3(this.spaces[t].toXYZ),n.applyMatrix3(this.spaces[e].fromXYZ)),this.spaces[e].transfer===pe&&(n.r=Ps(n.r),n.g=Ps(n.g),n.b=Ps(n.b))),n},fromWorkingColorSpace:function(n,t){return this.convert(n,this.workingColorSpace,t)},toWorkingColorSpace:function(n,t){return this.convert(n,t,this.workingColorSpace)},getPrimaries:function(n){return this.spaces[n].primaries},getTransfer:function(n){return n===yi?ea:this.spaces[n].transfer},getLuminanceCoefficients:function(n,t=this.workingColorSpace){return n.fromArray(this.spaces[t].luminanceCoefficients)},define:function(n){Object.assign(this.spaces,n)},_getMatrix:function(n,t,e){return n.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ)},_getDrawingBufferColorSpace:function(n){return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(n=this.workingColorSpace){return this.spaces[n].workingColorSpaceConfig.unpackColorSpace}};function ii(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Ps(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var qh=[.64,.33,.3,.6,.15,.06],jh=[.2126,.7152,.0722],Kh=[.3127,.329],Jh=new jt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Qh=new jt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);ie.define({[$s]:{primaries:qh,whitePoint:Kh,transfer:ea,toXYZ:Jh,fromXYZ:Qh,luminanceCoefficients:jh,workingColorSpaceConfig:{unpackColorSpace:ke},outputColorSpaceConfig:{drawingBufferColorSpace:ke}},[ke]:{primaries:qh,whitePoint:Kh,transfer:pe,toXYZ:Jh,fromXYZ:Qh,luminanceCoefficients:jh,outputColorSpaceConfig:{drawingBufferColorSpace:ke}}});var hs,rc=class{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{hs===void 0&&(hs=Io("canvas")),hs.width=t.width,hs.height=t.height;let i=hs.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),e=hs}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Io("canvas");e.width=t.width,e.height=t.height;let i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let s=i.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=ii(r[o]/255)*255;return i.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(ii(e[i]/255)*255):e[i]=ii(e[i]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Hp=0,Do=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Hp++}),this.uuid=ni(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Wa(s[o].image)):r.push(Wa(s[o]))}else r=Wa(s);i.url=r}return e||(t.images[this.uuid]=i),i}};function Wa(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?rc.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Vp=0,un=class n extends ri{constructor(t=n.DEFAULT_IMAGE,e=n.DEFAULT_MAPPING,i=Zi,s=Zi,r=kn,o=Yi,a=En,l=si,c=n.DEFAULT_ANISOTROPY,h=yi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Vp++}),this.uuid=ni(),this.name="",this.source=new Do(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new Wt(0,0),this.repeat=new Wt(1,1),this.center=new Wt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new jt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Ku)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Ns:t.x=t.x-Math.floor(t.x);break;case Zi:t.x=t.x<0?0:1;break;case Pl:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Ns:t.y=t.y-Math.floor(t.y);break;case Zi:t.y=t.y<0?0:1;break;case Pl:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};un.DEFAULT_IMAGE=null;un.DEFAULT_MAPPING=Ku;un.DEFAULT_ANISOTROPY=1;var me=class n{constructor(t=0,e=0,i=0,s=1){n.prototype.isVector4=!0,this.x=t,this.y=e,this.z=i,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,s){return this.x=t,this.y=e,this.z=i,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*i+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*i+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*i+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*i+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,s,r,l=t.elements,c=l[0],h=l[4],f=l[8],d=l[1],m=l[5],x=l[9],g=l[2],p=l[6],u=l[10];if(Math.abs(h-d)<.01&&Math.abs(f-g)<.01&&Math.abs(x-p)<.01){if(Math.abs(h+d)<.1&&Math.abs(f+g)<.1&&Math.abs(x+p)<.1&&Math.abs(c+m+u-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let _=(c+1)/2,b=(m+1)/2,L=(u+1)/2,C=(h+d)/4,E=(f+g)/4,P=(x+p)/4;return _>b&&_>L?_<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(_),s=C/i,r=E/i):b>L?b<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(b),i=C/s,r=P/s):L<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(L),i=E/r,s=P/r),this.set(i,s,r,e),this}let M=Math.sqrt((p-x)*(p-x)+(f-g)*(f-g)+(d-h)*(d-h));return Math.abs(M)<.001&&(M=1),this.x=(p-x)/M,this.y=(f-g)/M,this.z=(d-h)/M,this.w=Math.acos((c+m+u-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},oc=class extends ri{constructor(t=1,e=1,i={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new me(0,0,t,e),this.scissorTest=!1,this.viewport=new me(0,0,t,e);let s={width:t,height:e,depth:1};i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:kn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},i);let r=new un(s,i.mapping,i.wrapS,i.wrapT,i.magFilter,i.minFilter,i.format,i.type,i.anisotropy,i.colorSpace);r.flipY=!1,r.generateMipmaps=i.generateMipmaps,r.internalFormat=i.internalFormat,this.textures=[];let o=i.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0;this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.depthTexture=i.depthTexture,this.samples=i.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=i;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let i=0,s=t.textures.length;i<s;i++)this.textures[i]=t.textures[i].clone(),this.textures[i].isRenderTargetTexture=!0;let e=Object.assign({},t.texture.image);return this.texture.source=new Do(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},oi=class extends oc{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}},Uo=class extends un{constructor(t=null,e=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=An,this.minFilter=An,this.wrapR=Zi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var ac=class extends un{constructor(t=null,e=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=An,this.minFilter=An,this.wrapR=Zi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Cn=class{constructor(t=0,e=0,i=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=s}static slerpFlat(t,e,i,s,r,o,a){let l=i[s+0],c=i[s+1],h=i[s+2],f=i[s+3],d=r[o+0],m=r[o+1],x=r[o+2],g=r[o+3];if(a===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=f;return}if(a===1){t[e+0]=d,t[e+1]=m,t[e+2]=x,t[e+3]=g;return}if(f!==g||l!==d||c!==m||h!==x){let p=1-a,u=l*d+c*m+h*x+f*g,M=u>=0?1:-1,_=1-u*u;if(_>Number.EPSILON){let L=Math.sqrt(_),C=Math.atan2(L,u*M);p=Math.sin(p*C)/L,a=Math.sin(a*C)/L}let b=a*M;if(l=l*p+d*b,c=c*p+m*b,h=h*p+x*b,f=f*p+g*b,p===1-a){let L=1/Math.sqrt(l*l+c*c+h*h+f*f);l*=L,c*=L,h*=L,f*=L}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=f}static multiplyQuaternionsFlat(t,e,i,s,r,o){let a=i[s],l=i[s+1],c=i[s+2],h=i[s+3],f=r[o],d=r[o+1],m=r[o+2],x=r[o+3];return t[e]=a*x+h*f+l*m-c*d,t[e+1]=l*x+h*d+c*f-a*m,t[e+2]=c*x+h*m+a*d-l*f,t[e+3]=h*x-a*f-l*d-c*m,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,s){return this._x=t,this._y=e,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let i=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(i/2),h=a(s/2),f=a(r/2),d=l(i/2),m=l(s/2),x=l(r/2);switch(o){case"XYZ":this._x=d*h*f+c*m*x,this._y=c*m*f-d*h*x,this._z=c*h*x+d*m*f,this._w=c*h*f-d*m*x;break;case"YXZ":this._x=d*h*f+c*m*x,this._y=c*m*f-d*h*x,this._z=c*h*x-d*m*f,this._w=c*h*f+d*m*x;break;case"ZXY":this._x=d*h*f-c*m*x,this._y=c*m*f+d*h*x,this._z=c*h*x+d*m*f,this._w=c*h*f-d*m*x;break;case"ZYX":this._x=d*h*f-c*m*x,this._y=c*m*f+d*h*x,this._z=c*h*x-d*m*f,this._w=c*h*f+d*m*x;break;case"YZX":this._x=d*h*f+c*m*x,this._y=c*m*f+d*h*x,this._z=c*h*x-d*m*f,this._w=c*h*f-d*m*x;break;case"XZY":this._x=d*h*f-c*m*x,this._y=c*m*f-d*h*x,this._z=c*h*x+d*m*f,this._w=c*h*f+d*m*x;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let i=e/2,s=Math.sin(i);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,i=e[0],s=e[4],r=e[8],o=e[1],a=e[5],l=e[9],c=e[2],h=e[6],f=e[10],d=i+a+f;if(d>0){let m=.5/Math.sqrt(d+1);this._w=.25/m,this._x=(h-l)*m,this._y=(r-c)*m,this._z=(o-s)*m}else if(i>a&&i>f){let m=2*Math.sqrt(1+i-a-f);this._w=(h-l)/m,this._x=.25*m,this._y=(s+o)/m,this._z=(r+c)/m}else if(a>f){let m=2*Math.sqrt(1+a-i-f);this._w=(r-c)/m,this._x=(s+o)/m,this._y=.25*m,this._z=(l+h)/m}else{let m=2*Math.sqrt(1+f-i-a);this._w=(o-s)/m,this._x=(r+c)/m,this._y=(l+h)/m,this._z=.25*m}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<Number.EPSILON?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Ve(this.dot(t),-1,1)))}rotateTowards(t,e){let i=this.angleTo(t);if(i===0)return this;let s=Math.min(1,e/i);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let i=t._x,s=t._y,r=t._z,o=t._w,a=e._x,l=e._y,c=e._z,h=e._w;return this._x=i*h+o*a+s*c-r*l,this._y=s*h+o*l+r*a-i*c,this._z=r*h+o*c+i*l-s*a,this._w=o*h-i*a-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let i=this._x,s=this._y,r=this._z,o=this._w,a=o*t._w+i*t._x+s*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=i,this._y=s,this._z=r,this;let l=1-a*a;if(l<=Number.EPSILON){let m=1-e;return this._w=m*o+e*this._w,this._x=m*i+e*this._x,this._y=m*s+e*this._y,this._z=m*r+e*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,a),f=Math.sin((1-e)*h)/c,d=Math.sin(e*h)/c;return this._w=o*f+this._w*d,this._x=i*f+this._x*d,this._y=s*f+this._y*d,this._z=r*f+this._z*d,this._onChangeCallback(),this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},D=class n{constructor(t=0,e=0,i=0){n.prototype.isVector3=!0,this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(tu.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(tu.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*s,this.y=r[1]*e+r[4]*i+r[7]*s,this.z=r[2]*e+r[5]*i+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*i+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*i+r[10]*s+r[14])*o,this}applyQuaternion(t){let e=this.x,i=this.y,s=this.z,r=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*s-a*i),h=2*(a*e-r*s),f=2*(r*i-o*e);return this.x=e+l*c+o*f-a*h,this.y=i+l*h+a*c-r*f,this.z=s+l*f+r*h-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*s,this.y=r[1]*e+r[5]*i+r[9]*s,this.z=r[2]*e+r[6]*i+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let i=t.x,s=t.y,r=t.z,o=e.x,a=e.y,l=e.z;return this.x=s*l-r*a,this.y=r*o-i*l,this.z=i*a-s*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return Ga.copy(this).projectOnVector(t),this.sub(Ga)}reflect(t){return this.sub(Ga.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(Ve(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y,s=this.z-t.z;return e*e+i*i+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){let s=Math.sin(e)*t;return this.x=s*Math.sin(i),this.y=Math.cos(e)*t,this.z=s*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Ga=new D,tu=new Cn,ji=class{constructor(t=new D(1/0,1/0,1/0),e=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(Mn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(Mn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=Mn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,Mn):Mn.fromBufferAttribute(r,o),Mn.applyMatrix4(t.matrixWorld),this.expandByPoint(Mn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Jr.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Jr.copy(i.boundingBox)),Jr.applyMatrix4(t.matrixWorld),this.union(Jr)}let s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Mn),Mn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(ar),Qr.subVectors(this.max,ar),us.subVectors(t.a,ar),ds.subVectors(t.b,ar),fs.subVectors(t.c,ar),pi.subVectors(ds,us),mi.subVectors(fs,ds),Oi.subVectors(us,fs);let e=[0,-pi.z,pi.y,0,-mi.z,mi.y,0,-Oi.z,Oi.y,pi.z,0,-pi.x,mi.z,0,-mi.x,Oi.z,0,-Oi.x,-pi.y,pi.x,0,-mi.y,mi.x,0,-Oi.y,Oi.x,0];return!Xa(e,us,ds,fs,Qr)||(e=[1,0,0,0,1,0,0,0,1],!Xa(e,us,ds,fs,Qr))?!1:(to.crossVectors(pi,mi),e=[to.x,to.y,to.z],Xa(e,us,ds,fs,Qr))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Mn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Mn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Yn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Yn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Yn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Yn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Yn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Yn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Yn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Yn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Yn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},Yn=[new D,new D,new D,new D,new D,new D,new D,new D],Mn=new D,Jr=new ji,us=new D,ds=new D,fs=new D,pi=new D,mi=new D,Oi=new D,ar=new D,Qr=new D,to=new D,Bi=new D;function Xa(n,t,e,i,s){for(let r=0,o=n.length-3;r<=o;r+=3){Bi.fromArray(n,r);let a=s.x*Math.abs(Bi.x)+s.y*Math.abs(Bi.y)+s.z*Math.abs(Bi.z),l=t.dot(Bi),c=e.dot(Bi),h=i.dot(Bi);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var $p=new ji,lr=new D,Za=new D,Os=class{constructor(t=new D,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let i=this.center;e!==void 0?i.copy(e):$p.setFromPoints(t).getCenter(i);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;lr.subVectors(t,this.center);let e=lr.lengthSq();if(e>this.radius*this.radius){let i=Math.sqrt(e),s=(i-this.radius)*.5;this.center.addScaledVector(lr,s/i),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Za.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(lr.copy(t.center).add(Za)),this.expandByPoint(lr.copy(t.center).sub(Za))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}},qn=new D,Ya=new D,eo=new D,gi=new D,qa=new D,no=new D,ja=new D,Ki=class{constructor(t=new D,e=new D(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,qn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=qn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(qn.copy(this.origin).addScaledVector(this.direction,e),qn.distanceToSquared(t))}distanceSqToSegment(t,e,i,s){Ya.copy(t).add(e).multiplyScalar(.5),eo.copy(e).sub(t).normalize(),gi.copy(this.origin).sub(Ya);let r=t.distanceTo(e)*.5,o=-this.direction.dot(eo),a=gi.dot(this.direction),l=-gi.dot(eo),c=gi.lengthSq(),h=Math.abs(1-o*o),f,d,m,x;if(h>0)if(f=o*l-a,d=o*a-l,x=r*h,f>=0)if(d>=-x)if(d<=x){let g=1/h;f*=g,d*=g,m=f*(f+o*d+2*a)+d*(o*f+d+2*l)+c}else d=r,f=Math.max(0,-(o*d+a)),m=-f*f+d*(d+2*l)+c;else d=-r,f=Math.max(0,-(o*d+a)),m=-f*f+d*(d+2*l)+c;else d<=-x?(f=Math.max(0,-(-o*r+a)),d=f>0?-r:Math.min(Math.max(-r,-l),r),m=-f*f+d*(d+2*l)+c):d<=x?(f=0,d=Math.min(Math.max(-r,-l),r),m=d*(d+2*l)+c):(f=Math.max(0,-(o*r+a)),d=f>0?r:Math.min(Math.max(-r,-l),r),m=-f*f+d*(d+2*l)+c);else d=o>0?-r:r,f=Math.max(0,-(o*d+a)),m=-f*f+d*(d+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,f),s&&s.copy(Ya).addScaledVector(eo,d),m}intersectSphere(t,e){qn.subVectors(t.center,this.origin);let i=qn.dot(this.direction),s=qn.dot(qn)-i*i,r=t.radius*t.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=i-o,l=i+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){let i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,s,r,o,a,l,c=1/this.direction.x,h=1/this.direction.y,f=1/this.direction.z,d=this.origin;return c>=0?(i=(t.min.x-d.x)*c,s=(t.max.x-d.x)*c):(i=(t.max.x-d.x)*c,s=(t.min.x-d.x)*c),h>=0?(r=(t.min.y-d.y)*h,o=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,o=(t.min.y-d.y)*h),i>o||r>s||((r>i||isNaN(i))&&(i=r),(o<s||isNaN(s))&&(s=o),f>=0?(a=(t.min.z-d.z)*f,l=(t.max.z-d.z)*f):(a=(t.max.z-d.z)*f,l=(t.min.z-d.z)*f),i>l||a>s)||((a>i||i!==i)&&(i=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,e)}intersectsBox(t){return this.intersectBox(t,qn)!==null}intersectTriangle(t,e,i,s,r){qa.subVectors(e,t),no.subVectors(i,t),ja.crossVectors(qa,no);let o=this.direction.dot(ja),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;gi.subVectors(this.origin,t);let l=a*this.direction.dot(no.crossVectors(gi,no));if(l<0)return null;let c=a*this.direction.dot(qa.cross(gi));if(c<0||l+c>o)return null;let h=-a*gi.dot(ja);return h<0?null:this.at(h/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ge=class n{constructor(t,e,i,s,r,o,a,l,c,h,f,d,m,x,g,p){n.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,o,a,l,c,h,f,d,m,x,g,p)}set(t,e,i,s,r,o,a,l,c,h,f,d,m,x,g,p){let u=this.elements;return u[0]=t,u[4]=e,u[8]=i,u[12]=s,u[1]=r,u[5]=o,u[9]=a,u[13]=l,u[2]=c,u[6]=h,u[10]=f,u[14]=d,u[3]=m,u[7]=x,u[11]=g,u[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){let e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,i=t.elements,s=1/ps.setFromMatrixColumn(t,0).length(),r=1/ps.setFromMatrixColumn(t,1).length(),o=1/ps.setFromMatrixColumn(t,2).length();return e[0]=i[0]*s,e[1]=i[1]*s,e[2]=i[2]*s,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*o,e[9]=i[9]*o,e[10]=i[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,i=t.x,s=t.y,r=t.z,o=Math.cos(i),a=Math.sin(i),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),f=Math.sin(r);if(t.order==="XYZ"){let d=o*h,m=o*f,x=a*h,g=a*f;e[0]=l*h,e[4]=-l*f,e[8]=c,e[1]=m+x*c,e[5]=d-g*c,e[9]=-a*l,e[2]=g-d*c,e[6]=x+m*c,e[10]=o*l}else if(t.order==="YXZ"){let d=l*h,m=l*f,x=c*h,g=c*f;e[0]=d+g*a,e[4]=x*a-m,e[8]=o*c,e[1]=o*f,e[5]=o*h,e[9]=-a,e[2]=m*a-x,e[6]=g+d*a,e[10]=o*l}else if(t.order==="ZXY"){let d=l*h,m=l*f,x=c*h,g=c*f;e[0]=d-g*a,e[4]=-o*f,e[8]=x+m*a,e[1]=m+x*a,e[5]=o*h,e[9]=g-d*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){let d=o*h,m=o*f,x=a*h,g=a*f;e[0]=l*h,e[4]=x*c-m,e[8]=d*c+g,e[1]=l*f,e[5]=g*c+d,e[9]=m*c-x,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){let d=o*l,m=o*c,x=a*l,g=a*c;e[0]=l*h,e[4]=g-d*f,e[8]=x*f+m,e[1]=f,e[5]=o*h,e[9]=-a*h,e[2]=-c*h,e[6]=m*f+x,e[10]=d-g*f}else if(t.order==="XZY"){let d=o*l,m=o*c,x=a*l,g=a*c;e[0]=l*h,e[4]=-f,e[8]=c*h,e[1]=d*f+g,e[5]=o*h,e[9]=m*f-x,e[2]=x*f-m,e[6]=a*h,e[10]=g*f+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Wp,t,Gp)}lookAt(t,e,i){let s=this.elements;return an.subVectors(t,e),an.lengthSq()===0&&(an.z=1),an.normalize(),xi.crossVectors(i,an),xi.lengthSq()===0&&(Math.abs(i.z)===1?an.x+=1e-4:an.z+=1e-4,an.normalize(),xi.crossVectors(i,an)),xi.normalize(),io.crossVectors(an,xi),s[0]=xi.x,s[4]=io.x,s[8]=an.x,s[1]=xi.y,s[5]=io.y,s[9]=an.y,s[2]=xi.z,s[6]=io.z,s[10]=an.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,r=this.elements,o=i[0],a=i[4],l=i[8],c=i[12],h=i[1],f=i[5],d=i[9],m=i[13],x=i[2],g=i[6],p=i[10],u=i[14],M=i[3],_=i[7],b=i[11],L=i[15],C=s[0],E=s[4],P=s[8],w=s[12],v=s[1],S=s[5],N=s[9],B=s[13],W=s[2],H=s[6],$=s[10],G=s[14],z=s[3],tt=s[7],ct=s[11],rt=s[15];return r[0]=o*C+a*v+l*W+c*z,r[4]=o*E+a*S+l*H+c*tt,r[8]=o*P+a*N+l*$+c*ct,r[12]=o*w+a*B+l*G+c*rt,r[1]=h*C+f*v+d*W+m*z,r[5]=h*E+f*S+d*H+m*tt,r[9]=h*P+f*N+d*$+m*ct,r[13]=h*w+f*B+d*G+m*rt,r[2]=x*C+g*v+p*W+u*z,r[6]=x*E+g*S+p*H+u*tt,r[10]=x*P+g*N+p*$+u*ct,r[14]=x*w+g*B+p*G+u*rt,r[3]=M*C+_*v+b*W+L*z,r[7]=M*E+_*S+b*H+L*tt,r[11]=M*P+_*N+b*$+L*ct,r[15]=M*w+_*B+b*G+L*rt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[4],s=t[8],r=t[12],o=t[1],a=t[5],l=t[9],c=t[13],h=t[2],f=t[6],d=t[10],m=t[14],x=t[3],g=t[7],p=t[11],u=t[15];return x*(+r*l*f-s*c*f-r*a*d+i*c*d+s*a*m-i*l*m)+g*(+e*l*m-e*c*d+r*o*d-s*o*m+s*c*h-r*l*h)+p*(+e*c*f-e*a*m-r*o*f+i*o*m+r*a*h-i*c*h)+u*(-s*a*h-e*l*f+e*a*d+s*o*f-i*o*d+i*l*h)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=i),this}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],f=t[9],d=t[10],m=t[11],x=t[12],g=t[13],p=t[14],u=t[15],M=f*p*c-g*d*c+g*l*m-a*p*m-f*l*u+a*d*u,_=x*d*c-h*p*c-x*l*m+o*p*m+h*l*u-o*d*u,b=h*g*c-x*f*c+x*a*m-o*g*m-h*a*u+o*f*u,L=x*f*l-h*g*l-x*a*d+o*g*d+h*a*p-o*f*p,C=e*M+i*_+s*b+r*L;if(C===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let E=1/C;return t[0]=M*E,t[1]=(g*d*r-f*p*r-g*s*m+i*p*m+f*s*u-i*d*u)*E,t[2]=(a*p*r-g*l*r+g*s*c-i*p*c-a*s*u+i*l*u)*E,t[3]=(f*l*r-a*d*r-f*s*c+i*d*c+a*s*m-i*l*m)*E,t[4]=_*E,t[5]=(h*p*r-x*d*r+x*s*m-e*p*m-h*s*u+e*d*u)*E,t[6]=(x*l*r-o*p*r-x*s*c+e*p*c+o*s*u-e*l*u)*E,t[7]=(o*d*r-h*l*r+h*s*c-e*d*c-o*s*m+e*l*m)*E,t[8]=b*E,t[9]=(x*f*r-h*g*r-x*i*m+e*g*m+h*i*u-e*f*u)*E,t[10]=(o*g*r-x*a*r+x*i*c-e*g*c-o*i*u+e*a*u)*E,t[11]=(h*a*r-o*f*r-h*i*c+e*f*c+o*i*m-e*a*m)*E,t[12]=L*E,t[13]=(h*g*s-x*f*s+x*i*d-e*g*d-h*i*p+e*f*p)*E,t[14]=(x*a*s-o*g*s-x*i*l+e*g*l+o*i*p-e*a*p)*E,t[15]=(o*f*s-h*a*s+h*i*l-e*f*l-o*i*d+e*a*d)*E,this}scale(t){let e=this.elements,i=t.x,s=t.y,r=t.z;return e[0]*=i,e[4]*=s,e[8]*=r,e[1]*=i,e[5]*=s,e[9]*=r,e[2]*=i,e[6]*=s,e[10]*=r,e[3]*=i,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,s))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let i=Math.cos(e),s=Math.sin(e),r=1-i,o=t.x,a=t.y,l=t.z,c=r*o,h=r*a;return this.set(c*o+i,c*a-s*l,c*l+s*a,0,c*a+s*l,h*a+i,h*l-s*o,0,c*l-s*a,h*l+s*o,r*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,s,r,o){return this.set(1,i,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,i){let s=this.elements,r=e._x,o=e._y,a=e._z,l=e._w,c=r+r,h=o+o,f=a+a,d=r*c,m=r*h,x=r*f,g=o*h,p=o*f,u=a*f,M=l*c,_=l*h,b=l*f,L=i.x,C=i.y,E=i.z;return s[0]=(1-(g+u))*L,s[1]=(m+b)*L,s[2]=(x-_)*L,s[3]=0,s[4]=(m-b)*C,s[5]=(1-(d+u))*C,s[6]=(p+M)*C,s[7]=0,s[8]=(x+_)*E,s[9]=(p-M)*E,s[10]=(1-(d+g))*E,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,i){let s=this.elements,r=ps.set(s[0],s[1],s[2]).length(),o=ps.set(s[4],s[5],s[6]).length(),a=ps.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],Sn.copy(this);let c=1/r,h=1/o,f=1/a;return Sn.elements[0]*=c,Sn.elements[1]*=c,Sn.elements[2]*=c,Sn.elements[4]*=h,Sn.elements[5]*=h,Sn.elements[6]*=h,Sn.elements[8]*=f,Sn.elements[9]*=f,Sn.elements[10]*=f,e.setFromRotationMatrix(Sn),i.x=r,i.y=o,i.z=a,this}makePerspective(t,e,i,s,r,o,a=ei){let l=this.elements,c=2*r/(e-t),h=2*r/(i-s),f=(e+t)/(e-t),d=(i+s)/(i-s),m,x;if(a===ei)m=-(o+r)/(o-r),x=-2*o*r/(o-r);else if(a===Lo)m=-o/(o-r),x=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=c,l[4]=0,l[8]=f,l[12]=0,l[1]=0,l[5]=h,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=m,l[14]=x,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,i,s,r,o,a=ei){let l=this.elements,c=1/(e-t),h=1/(i-s),f=1/(o-r),d=(e+t)*c,m=(i+s)*h,x,g;if(a===ei)x=(o+r)*f,g=-2*f;else if(a===Lo)x=r*f,g=-1*f;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-d,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-m,l[2]=0,l[6]=0,l[10]=g,l[14]=-x,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<16;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}},ps=new D,Sn=new ge,Wp=new D(0,0,0),Gp=new D(1,1,1),xi=new D,io=new D,an=new D,eu=new ge,nu=new Cn,On=class n{constructor(t=0,e=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,s=this._order){return this._x=t,this._y=e,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){let s=t.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],h=s[9],f=s[2],d=s[6],m=s[10];switch(e){case"XYZ":this._y=Math.asin(Ve(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,m),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Ve(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,m),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(Ve(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-f,m),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Ve(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(d,m),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(Ve(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(a,m));break;case"XZY":this._z=Math.asin(-Ve(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,m),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return eu.makeRotationFromQuaternion(t),this.setFromRotationMatrix(eu,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return nu.setFromEuler(this),this.setFromQuaternion(nu,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};On.DEFAULT_ORDER="XYZ";var wr=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Xp=0,iu=new D,ms=new Cn,jn=new ge,so=new D,cr=new D,Zp=new D,Yp=new Cn,su=new D(1,0,0),ru=new D(0,1,0),ou=new D(0,0,1),au={type:"added"},qp={type:"removed"},gs={type:"childadded",child:null},Ka={type:"childremoved",child:null},Be=class n extends ri{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Xp++}),this.uuid=ni(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let t=new D,e=new On,i=new Cn,s=new D(1,1,1);function r(){i.setFromEuler(e,!1)}function o(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ge},normalMatrix:{value:new jt}}),this.matrix=new ge,this.matrixWorld=new ge,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new wr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return ms.setFromAxisAngle(t,e),this.quaternion.multiply(ms),this}rotateOnWorldAxis(t,e){return ms.setFromAxisAngle(t,e),this.quaternion.premultiply(ms),this}rotateX(t){return this.rotateOnAxis(su,t)}rotateY(t){return this.rotateOnAxis(ru,t)}rotateZ(t){return this.rotateOnAxis(ou,t)}translateOnAxis(t,e){return iu.copy(t).applyQuaternion(this.quaternion),this.position.add(iu.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(su,t)}translateY(t){return this.translateOnAxis(ru,t)}translateZ(t){return this.translateOnAxis(ou,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(jn.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?so.copy(t):so.set(t,e,i);let s=this.parent;this.updateWorldMatrix(!0,!1),cr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?jn.lookAt(cr,so,this.up):jn.lookAt(so,cr,this.up),this.quaternion.setFromRotationMatrix(jn),s&&(jn.extractRotation(s.matrixWorld),ms.setFromRotationMatrix(jn),this.quaternion.premultiply(ms.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(au),gs.child=t,this.dispatchEvent(gs),gs.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(qp),Ka.child=t,this.dispatchEvent(Ka),Ka.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),jn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),jn.multiply(t.parent.matrixWorld)),t.applyMatrix4(jn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(au),gs.child=t,this.dispatchEvent(gs),gs.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,s=this.children.length;i<s;i++){let o=this.children[i].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(cr,t,Zp),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(cr,Yp,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e){let i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let f=l[c];r(t.shapes,f)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(t.materials,this.material[l]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(t.animations,l))}}if(e){let a=o(t.geometries),l=o(t.materials),c=o(t.textures),h=o(t.images),f=o(t.shapes),d=o(t.skeletons),m=o(t.animations),x=o(t.nodes);a.length>0&&(i.geometries=a),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),f.length>0&&(i.shapes=f),d.length>0&&(i.skeletons=d),m.length>0&&(i.animations=m),x.length>0&&(i.nodes=x)}return i.object=s,i;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){let s=t.children[i];this.add(s.clone())}return this}};Be.DEFAULT_UP=new D(0,1,0);Be.DEFAULT_MATRIX_AUTO_UPDATE=!0;Be.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var wn=new D,Kn=new D,Ja=new D,Jn=new D,xs=new D,_s=new D,lu=new D,Qa=new D,tl=new D,el=new D,nl=new me,il=new me,sl=new me,bi=class n{constructor(t=new D,e=new D,i=new D){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,s){s.subVectors(i,e),wn.subVectors(t,e),s.cross(wn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,i,s,r){wn.subVectors(s,e),Kn.subVectors(i,e),Ja.subVectors(t,e);let o=wn.dot(wn),a=wn.dot(Kn),l=wn.dot(Ja),c=Kn.dot(Kn),h=Kn.dot(Ja),f=o*c-a*a;if(f===0)return r.set(0,0,0),null;let d=1/f,m=(c*l-a*h)*d,x=(o*h-a*l)*d;return r.set(1-m-x,x,m)}static containsPoint(t,e,i,s){return this.getBarycoord(t,e,i,s,Jn)===null?!1:Jn.x>=0&&Jn.y>=0&&Jn.x+Jn.y<=1}static getInterpolation(t,e,i,s,r,o,a,l){return this.getBarycoord(t,e,i,s,Jn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Jn.x),l.addScaledVector(o,Jn.y),l.addScaledVector(a,Jn.z),l)}static getInterpolatedAttribute(t,e,i,s,r,o){return nl.setScalar(0),il.setScalar(0),sl.setScalar(0),nl.fromBufferAttribute(t,e),il.fromBufferAttribute(t,i),sl.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(nl,r.x),o.addScaledVector(il,r.y),o.addScaledVector(sl,r.z),o}static isFrontFacing(t,e,i,s){return wn.subVectors(i,e),Kn.subVectors(t,e),wn.cross(Kn).dot(s)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,s){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,i,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return wn.subVectors(this.c,this.b),Kn.subVectors(this.a,this.b),wn.cross(Kn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return n.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return n.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,s,r){return n.getInterpolation(t,this.a,this.b,this.c,e,i,s,r)}containsPoint(t){return n.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return n.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let i=this.a,s=this.b,r=this.c,o,a;xs.subVectors(s,i),_s.subVectors(r,i),Qa.subVectors(t,i);let l=xs.dot(Qa),c=_s.dot(Qa);if(l<=0&&c<=0)return e.copy(i);tl.subVectors(t,s);let h=xs.dot(tl),f=_s.dot(tl);if(h>=0&&f<=h)return e.copy(s);let d=l*f-h*c;if(d<=0&&l>=0&&h<=0)return o=l/(l-h),e.copy(i).addScaledVector(xs,o);el.subVectors(t,r);let m=xs.dot(el),x=_s.dot(el);if(x>=0&&m<=x)return e.copy(r);let g=m*c-l*x;if(g<=0&&c>=0&&x<=0)return a=c/(c-x),e.copy(i).addScaledVector(_s,a);let p=h*x-m*f;if(p<=0&&f-h>=0&&m-x>=0)return lu.subVectors(r,s),a=(f-h)/(f-h+(m-x)),e.copy(s).addScaledVector(lu,a);let u=1/(p+g+d);return o=g*u,a=d*u,e.copy(i).addScaledVector(xs,o).addScaledVector(_s,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},ud={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},_i={h:0,s:0,l:0},ro={h:0,s:0,l:0};function rl(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}var ee=class{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=ke){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ie.toWorkingColorSpace(this,e),this}setRGB(t,e,i,s=ie.workingColorSpace){return this.r=t,this.g=e,this.b=i,ie.toWorkingColorSpace(this,s),this}setHSL(t,e,i,s=ie.workingColorSpace){if(t=Wc(t,1),e=Ve(e,0,1),i=Ve(i,0,1),e===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+e):i+e-i*e,o=2*i-r;this.r=rl(o,r,t+1/3),this.g=rl(o,r,t),this.b=rl(o,r,t-1/3)}return ie.toWorkingColorSpace(this,s),this}setStyle(t,e=ke){function i(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=ke){let i=ud[t.toLowerCase()];return i!==void 0?this.setHex(i,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=ii(t.r),this.g=ii(t.g),this.b=ii(t.b),this}copyLinearToSRGB(t){return this.r=Ps(t.r),this.g=Ps(t.g),this.b=Ps(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=ke){return ie.fromWorkingColorSpace(He.copy(this),t),Math.round(Ve(He.r*255,0,255))*65536+Math.round(Ve(He.g*255,0,255))*256+Math.round(Ve(He.b*255,0,255))}getHexString(t=ke){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ie.workingColorSpace){ie.fromWorkingColorSpace(He.copy(this),e);let i=He.r,s=He.g,r=He.b,o=Math.max(i,s,r),a=Math.min(i,s,r),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let f=o-a;switch(c=h<=.5?f/(o+a):f/(2-o-a),o){case i:l=(s-r)/f+(s<r?6:0);break;case s:l=(r-i)/f+2;break;case r:l=(i-s)/f+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=ie.workingColorSpace){return ie.fromWorkingColorSpace(He.copy(this),e),t.r=He.r,t.g=He.g,t.b=He.b,t}getStyle(t=ke){ie.fromWorkingColorSpace(He.copy(this),t);let e=He.r,i=He.g,s=He.b;return t!==ke?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(t,e,i){return this.getHSL(_i),this.setHSL(_i.h+t,_i.s+e,_i.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(_i),t.getHSL(ro);let i=vr(_i.h,ro.h,e),s=vr(_i.s,ro.s,e),r=vr(_i.l,ro.l,e);return this.setHSL(i,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,i=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*s,this.g=r[1]*e+r[4]*i+r[7]*s,this.b=r[2]*e+r[5]*i+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},He=new ee;ee.NAMES=ud;var jp=0,ai=class extends ri{static get type(){return"Material"}get type(){return this.constructor.type}set type(t){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:jp++}),this.uuid=ni(),this.name="",this.blending=Cs,this.side=wi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=vl,this.blendDst=yl,this.blendEquation=Gi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ee(0,0,0),this.blendAlpha=0,this.depthFunc=Is,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Gh,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=cs,this.stencilZFail=cs,this.stencilZPass=cs,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let i=t[e];if(i===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let i={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==Cs&&(i.blending=this.blending),this.side!==wi&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==vl&&(i.blendSrc=this.blendSrc),this.blendDst!==yl&&(i.blendDst=this.blendDst),this.blendEquation!==Gi&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==Is&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Gh&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==cs&&(i.stencilFail=this.stencilFail),this.stencilZFail!==cs&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==cs&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(e){let r=s(t.textures),o=s(t.images);r.length>0&&(i.textures=r),o.length>0&&(i.images=o)}return i}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,i=null;if(e!==null){let s=e.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},Ti=class extends ai{static get type(){return"MeshBasicMaterial"}constructor(t){super(),this.isMeshBasicMaterial=!0,this.color=new ee(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new On,this.combine=ju,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var Ae=new D,oo=new Wt,Ye=class{constructor(t,e,i=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=sc,this.updateRanges=[],this.gpuType=ti,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[i+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)oo.fromBufferAttribute(this,e),oo.applyMatrix3(t),this.setXY(e,oo.x,oo.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)Ae.fromBufferAttribute(this,e),Ae.applyMatrix3(t),this.setXYZ(e,Ae.x,Ae.y,Ae.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)Ae.fromBufferAttribute(this,e),Ae.applyMatrix4(t),this.setXYZ(e,Ae.x,Ae.y,Ae.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Ae.fromBufferAttribute(this,e),Ae.applyNormalMatrix(t),this.setXYZ(e,Ae.x,Ae.y,Ae.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Ae.fromBufferAttribute(this,e),Ae.transformDirection(t),this.setXYZ(e,Ae.x,Ae.y,Ae.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=Tn(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=de(i,this.array)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Tn(e,this.array)),e}setX(t,e){return this.normalized&&(e=de(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Tn(e,this.array)),e}setY(t,e){return this.normalized&&(e=de(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Tn(e,this.array)),e}setZ(t,e){return this.normalized&&(e=de(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Tn(e,this.array)),e}setW(t,e){return this.normalized&&(e=de(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=de(e,this.array),i=de(i,this.array)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,s){return t*=this.itemSize,this.normalized&&(e=de(e,this.array),i=de(i,this.array),s=de(s,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t*=this.itemSize,this.normalized&&(e=de(e,this.array),i=de(i,this.array),s=de(s,this.array),r=de(r,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==sc&&(t.usage=this.usage),t}};var No=class extends Ye{constructor(t,e,i){super(new Uint16Array(t),e,i)}};var Fo=class extends Ye{constructor(t,e,i){super(new Uint32Array(t),e,i)}};var Pe=class extends Ye{constructor(t,e,i){super(new Float32Array(t),e,i)}},Kp=0,gn=new ge,ol=new Be,vs=new D,ln=new ji,hr=new ji,Fe=new D,tn=class n extends ri{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Kp++}),this.uuid=ni(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(hd(t)?Fo:No)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new jt().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return gn.makeRotationFromQuaternion(t),this.applyMatrix4(gn),this}rotateX(t){return gn.makeRotationX(t),this.applyMatrix4(gn),this}rotateY(t){return gn.makeRotationY(t),this.applyMatrix4(gn),this}rotateZ(t){return gn.makeRotationZ(t),this.applyMatrix4(gn),this}translate(t,e,i){return gn.makeTranslation(t,e,i),this.applyMatrix4(gn),this}scale(t,e,i){return gn.makeScale(t,e,i),this.applyMatrix4(gn),this}lookAt(t){return ol.lookAt(t),ol.updateMatrix(),this.applyMatrix4(ol.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(vs).negate(),this.translate(vs.x,vs.y,vs.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let i=[];for(let s=0,r=t.length;s<r;s++){let o=t[s];i.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Pe(i,3))}else{for(let i=0,s=e.count;i<s;i++){let r=t[i];e.setXYZ(i,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ji);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,s=e.length;i<s;i++){let r=e[i];ln.setFromBufferAttribute(r),this.morphTargetsRelative?(Fe.addVectors(this.boundingBox.min,ln.min),this.boundingBox.expandByPoint(Fe),Fe.addVectors(this.boundingBox.max,ln.max),this.boundingBox.expandByPoint(Fe)):(this.boundingBox.expandByPoint(ln.min),this.boundingBox.expandByPoint(ln.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Os);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new D,1/0);return}if(t){let i=this.boundingSphere.center;if(ln.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];hr.setFromBufferAttribute(a),this.morphTargetsRelative?(Fe.addVectors(ln.min,hr.min),ln.expandByPoint(Fe),Fe.addVectors(ln.max,hr.max),ln.expandByPoint(Fe)):(ln.expandByPoint(hr.min),ln.expandByPoint(hr.max))}ln.getCenter(i);let s=0;for(let r=0,o=t.count;r<o;r++)Fe.fromBufferAttribute(t,r),s=Math.max(s,i.distanceToSquared(Fe));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)Fe.fromBufferAttribute(a,c),l&&(vs.fromBufferAttribute(t,c),Fe.add(vs)),s=Math.max(s,i.distanceToSquared(Fe))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Ye(new Float32Array(4*i.count),4));let o=this.getAttribute("tangent"),a=[],l=[];for(let P=0;P<i.count;P++)a[P]=new D,l[P]=new D;let c=new D,h=new D,f=new D,d=new Wt,m=new Wt,x=new Wt,g=new D,p=new D;function u(P,w,v){c.fromBufferAttribute(i,P),h.fromBufferAttribute(i,w),f.fromBufferAttribute(i,v),d.fromBufferAttribute(r,P),m.fromBufferAttribute(r,w),x.fromBufferAttribute(r,v),h.sub(c),f.sub(c),m.sub(d),x.sub(d);let S=1/(m.x*x.y-x.x*m.y);isFinite(S)&&(g.copy(h).multiplyScalar(x.y).addScaledVector(f,-m.y).multiplyScalar(S),p.copy(f).multiplyScalar(m.x).addScaledVector(h,-x.x).multiplyScalar(S),a[P].add(g),a[w].add(g),a[v].add(g),l[P].add(p),l[w].add(p),l[v].add(p))}let M=this.groups;M.length===0&&(M=[{start:0,count:t.count}]);for(let P=0,w=M.length;P<w;++P){let v=M[P],S=v.start,N=v.count;for(let B=S,W=S+N;B<W;B+=3)u(t.getX(B+0),t.getX(B+1),t.getX(B+2))}let _=new D,b=new D,L=new D,C=new D;function E(P){L.fromBufferAttribute(s,P),C.copy(L);let w=a[P];_.copy(w),_.sub(L.multiplyScalar(L.dot(w))).normalize(),b.crossVectors(C,w);let S=b.dot(l[P])<0?-1:1;o.setXYZW(P,_.x,_.y,_.z,S)}for(let P=0,w=M.length;P<w;++P){let v=M[P],S=v.start,N=v.count;for(let B=S,W=S+N;B<W;B+=3)E(t.getX(B+0)),E(t.getX(B+1)),E(t.getX(B+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new Ye(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let d=0,m=i.count;d<m;d++)i.setXYZ(d,0,0,0);let s=new D,r=new D,o=new D,a=new D,l=new D,c=new D,h=new D,f=new D;if(t)for(let d=0,m=t.count;d<m;d+=3){let x=t.getX(d+0),g=t.getX(d+1),p=t.getX(d+2);s.fromBufferAttribute(e,x),r.fromBufferAttribute(e,g),o.fromBufferAttribute(e,p),h.subVectors(o,r),f.subVectors(s,r),h.cross(f),a.fromBufferAttribute(i,x),l.fromBufferAttribute(i,g),c.fromBufferAttribute(i,p),a.add(h),l.add(h),c.add(h),i.setXYZ(x,a.x,a.y,a.z),i.setXYZ(g,l.x,l.y,l.z),i.setXYZ(p,c.x,c.y,c.z)}else for(let d=0,m=e.count;d<m;d+=3)s.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),o.fromBufferAttribute(e,d+2),h.subVectors(o,r),f.subVectors(s,r),h.cross(f),i.setXYZ(d+0,h.x,h.y,h.z),i.setXYZ(d+1,h.x,h.y,h.z),i.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)Fe.fromBufferAttribute(t,e),Fe.normalize(),t.setXYZ(e,Fe.x,Fe.y,Fe.z)}toNonIndexed(){function t(a,l){let c=a.array,h=a.itemSize,f=a.normalized,d=new c.constructor(l.length*h),m=0,x=0;for(let g=0,p=l.length;g<p;g++){a.isInterleavedBufferAttribute?m=l[g]*a.data.stride+a.offset:m=l[g]*h;for(let u=0;u<h;u++)d[x++]=c[m++]}return new Ye(d,h,f)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new n,i=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=t(l,i);e.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let h=0,f=c.length;h<f;h++){let d=c[h],m=t(d,i);l.push(m)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let i=this.attributes;for(let l in i){let c=i[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let f=0,d=c.length;f<d;f++){let m=c[f];h.push(m.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone(e));let s=t.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],f=r[c];for(let d=0,m=f.length;d<m;d++)h.push(f[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let c=0,h=o.length;c<h;c++){let f=o[c];this.addGroup(f.start,f.count,f.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},cu=new ge,zi=new Ki,ao=new Os,hu=new D,lo=new D,co=new D,ho=new D,al=new D,uo=new D,uu=new D,fo=new D,Oe=class extends Be{constructor(t=new tn,e=new Ti){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,o=i.morphTargetsRelative;e.fromBufferAttribute(s,t);let a=this.morphTargetInfluences;if(r&&a){uo.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=a[l],f=r[l];h!==0&&(al.fromBufferAttribute(f,t),o?uo.addScaledVector(al,h):uo.addScaledVector(al.sub(e),h))}e.add(uo)}return e}raycast(t,e){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),ao.copy(i.boundingSphere),ao.applyMatrix4(r),zi.copy(t.ray).recast(t.near),!(ao.containsPoint(zi.origin)===!1&&(zi.intersectSphere(ao,hu)===null||zi.origin.distanceToSquared(hu)>(t.far-t.near)**2))&&(cu.copy(r).invert(),zi.copy(t.ray).applyMatrix4(cu),!(i.boundingBox!==null&&zi.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,zi)))}_computeIntersections(t,e,i){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,f=r.attributes.normal,d=r.groups,m=r.drawRange;if(a!==null)if(Array.isArray(o))for(let x=0,g=d.length;x<g;x++){let p=d[x],u=o[p.materialIndex],M=Math.max(p.start,m.start),_=Math.min(a.count,Math.min(p.start+p.count,m.start+m.count));for(let b=M,L=_;b<L;b+=3){let C=a.getX(b),E=a.getX(b+1),P=a.getX(b+2);s=po(this,u,t,i,c,h,f,C,E,P),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=p.materialIndex,e.push(s))}}else{let x=Math.max(0,m.start),g=Math.min(a.count,m.start+m.count);for(let p=x,u=g;p<u;p+=3){let M=a.getX(p),_=a.getX(p+1),b=a.getX(p+2);s=po(this,o,t,i,c,h,f,M,_,b),s&&(s.faceIndex=Math.floor(p/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let x=0,g=d.length;x<g;x++){let p=d[x],u=o[p.materialIndex],M=Math.max(p.start,m.start),_=Math.min(l.count,Math.min(p.start+p.count,m.start+m.count));for(let b=M,L=_;b<L;b+=3){let C=b,E=b+1,P=b+2;s=po(this,u,t,i,c,h,f,C,E,P),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=p.materialIndex,e.push(s))}}else{let x=Math.max(0,m.start),g=Math.min(l.count,m.start+m.count);for(let p=x,u=g;p<u;p+=3){let M=p,_=p+1,b=p+2;s=po(this,o,t,i,c,h,f,M,_,b),s&&(s.faceIndex=Math.floor(p/3),e.push(s))}}}};function Jp(n,t,e,i,s,r,o,a){let l;if(t.side===Qe?l=i.intersectTriangle(o,r,s,!0,a):l=i.intersectTriangle(s,r,o,t.side===wi,a),l===null)return null;fo.copy(a),fo.applyMatrix4(n.matrixWorld);let c=e.ray.origin.distanceTo(fo);return c<e.near||c>e.far?null:{distance:c,point:fo.clone(),object:n}}function po(n,t,e,i,s,r,o,a,l,c){n.getVertexPosition(a,lo),n.getVertexPosition(l,co),n.getVertexPosition(c,ho);let h=Jp(n,t,e,i,lo,co,ho,uu);if(h){let f=new D;bi.getBarycoord(uu,lo,co,ho,f),s&&(h.uv=bi.getInterpolatedAttribute(s,a,l,c,f,new Wt)),r&&(h.uv1=bi.getInterpolatedAttribute(r,a,l,c,f,new Wt)),o&&(h.normal=bi.getInterpolatedAttribute(o,a,l,c,f,new D),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let d={a,b:l,c,normal:new D,materialIndex:0};bi.getNormal(lo,co,ho,d.normal),h.face=d,h.barycoord=f}return h}var li=class n extends tn{constructor(t=1,e=1,i=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],h=[],f=[],d=0,m=0;x("z","y","x",-1,-1,i,e,t,o,r,0),x("z","y","x",1,-1,i,e,-t,o,r,1),x("x","z","y",1,1,t,i,e,s,o,2),x("x","z","y",1,-1,t,i,-e,s,o,3),x("x","y","z",1,-1,t,e,i,s,r,4),x("x","y","z",-1,-1,t,e,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new Pe(c,3)),this.setAttribute("normal",new Pe(h,3)),this.setAttribute("uv",new Pe(f,2));function x(g,p,u,M,_,b,L,C,E,P,w){let v=b/E,S=L/P,N=b/2,B=L/2,W=C/2,H=E+1,$=P+1,G=0,z=0,tt=new D;for(let ct=0;ct<$;ct++){let rt=ct*S-B;for(let it=0;it<H;it++){let Ut=it*v-N;tt[g]=Ut*M,tt[p]=rt*_,tt[u]=W,c.push(tt.x,tt.y,tt.z),tt[g]=0,tt[p]=0,tt[u]=C>0?1:-1,h.push(tt.x,tt.y,tt.z),f.push(it/E),f.push(1-ct/P),G+=1}}for(let ct=0;ct<P;ct++)for(let rt=0;rt<E;rt++){let it=d+rt+H*ct,Ut=d+rt+H*(ct+1),I=d+(rt+1)+H*(ct+1),q=d+(rt+1)+H*ct;l.push(it,Ut,q),l.push(Ut,I,q),z+=6}a.addGroup(m,z,w),m+=z,d+=G}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function Bs(n){let t={};for(let e in n){t[e]={};for(let i in n[e]){let s=n[e][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=s.clone():Array.isArray(s)?t[e][i]=s.slice():t[e][i]=s}}return t}function Xe(n){let t={};for(let e=0;e<n.length;e++){let i=Bs(n[e]);for(let s in i)t[s]=i[s]}return t}function Qp(n){let t=[];for(let e=0;e<n.length;e++)t.push(n[e].clone());return t}function dd(n){let t=n.getRenderTarget();return t===null?n.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ie.workingColorSpace}var tm={clone:Bs,merge:Xe},em=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,nm=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Bn=class extends ai{static get type(){return"ShaderMaterial"}constructor(t){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=em,this.fragmentShader=nm,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Bs(t.uniforms),this.uniformsGroups=Qp(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}},ko=class extends Be{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ge,this.projectionMatrix=new ge,this.projectionMatrixInverse=new ge,this.coordinateSystem=ei}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},vi=new D,du=new Wt,fu=new Wt,$e=class extends ko{constructor(t=50,e=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Sr*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(_r*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Sr*2*Math.atan(Math.tan(_r*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){vi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(vi.x,vi.y).multiplyScalar(-t/vi.z),vi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(vi.x,vi.y).multiplyScalar(-t/vi.z)}getViewSize(t,e){return this.getViewBounds(t,du,fu),e.subVectors(fu,du)}setViewOffset(t,e,i,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(_r*.5*this.fov)/this.zoom,i=2*e,s=this.aspect*i,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,e-=o.offsetY*i/c,s*=o.width/l,i*=o.height/c}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-i,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},ys=-90,bs=1,lc=class extends Be{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new $e(ys,bs,t,e);s.layers=this.layers,this.add(s);let r=new $e(ys,bs,t,e);r.layers=this.layers,this.add(r);let o=new $e(ys,bs,t,e);o.layers=this.layers,this.add(o);let a=new $e(ys,bs,t,e);a.layers=this.layers,this.add(a);let l=new $e(ys,bs,t,e);l.layers=this.layers,this.add(l);let c=new $e(ys,bs,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[i,s,r,o,a,l]=e;for(let c of e)this.remove(c);if(t===ei)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Lo)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,h]=this.children,f=t.getRenderTarget(),d=t.getActiveCubeFace(),m=t.getActiveMipmapLevel(),x=t.xr.enabled;t.xr.enabled=!1;let g=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,t.setRenderTarget(i,0,s),t.render(e,r),t.setRenderTarget(i,1,s),t.render(e,o),t.setRenderTarget(i,2,s),t.render(e,a),t.setRenderTarget(i,3,s),t.render(e,l),t.setRenderTarget(i,4,s),t.render(e,c),i.texture.generateMipmaps=g,t.setRenderTarget(i,5,s),t.render(e,h),t.setRenderTarget(f,d,m),t.xr.enabled=x,i.texture.needsPMREMUpdate=!0}},Oo=class extends un{constructor(t,e,i,s,r,o,a,l,c,h){t=t!==void 0?t:[],e=e!==void 0?e:Ds,super(t,e,i,s,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},cc=class extends oi{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let i={width:t,height:t,depth:1},s=[i,i,i,i,i,i];this.texture=new Oo(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:kn}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new li(5,5,5),r=new Bn({name:"CubemapFromEquirect",uniforms:Bs(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Qe,blending:Mi});r.uniforms.tEquirect.value=e;let o=new Oe(s,r),a=e.minFilter;return e.minFilter===Yi&&(e.minFilter=kn),new lc(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e,i,s){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,i,s);t.setRenderTarget(r)}},ll=new D,im=new D,sm=new jt,cn=class{constructor(t=new D(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,s){return this.normal.set(t,e,i),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){let s=ll.subVectors(i,e).cross(im.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let i=t.delta(ll),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(i,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let i=e||sm.getNormalMatrix(t),s=this.coplanarPoint(ll).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},Hi=new Os,mo=new D,Tr=class{constructor(t=new cn,e=new cn,i=new cn,s=new cn,r=new cn,o=new cn){this.planes=[t,e,i,s,r,o]}set(t,e,i,s,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(i),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=ei){let i=this.planes,s=t.elements,r=s[0],o=s[1],a=s[2],l=s[3],c=s[4],h=s[5],f=s[6],d=s[7],m=s[8],x=s[9],g=s[10],p=s[11],u=s[12],M=s[13],_=s[14],b=s[15];if(i[0].setComponents(l-r,d-c,p-m,b-u).normalize(),i[1].setComponents(l+r,d+c,p+m,b+u).normalize(),i[2].setComponents(l+o,d+h,p+x,b+M).normalize(),i[3].setComponents(l-o,d-h,p-x,b-M).normalize(),i[4].setComponents(l-a,d-f,p-g,b-_).normalize(),e===ei)i[5].setComponents(l+a,d+f,p+g,b+_).normalize();else if(e===Lo)i[5].setComponents(a,f,g,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Hi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Hi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Hi)}intersectsSprite(t){return Hi.center.set(0,0,0),Hi.radius=.7071067811865476,Hi.applyMatrix4(t.matrixWorld),this.intersectsSphere(Hi)}intersectsSphere(t){let e=this.planes,i=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let i=0;i<6;i++){let s=e[i];if(mo.x=s.normal.x>0?t.max.x:t.min.x,mo.y=s.normal.y>0?t.max.y:t.min.y,mo.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(mo)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function fd(){let n=null,t=!1,e=null,i=null;function s(r,o){e(r,o),i=n.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(i=n.requestAnimationFrame(s),t=!0)},stop:function(){n.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){n=r}}}function rm(n){let t=new WeakMap;function e(a,l){let c=a.array,h=a.usage,f=c.byteLength,d=n.createBuffer();n.bindBuffer(l,d),n.bufferData(l,c,h),a.onUploadCallback();let m;if(c instanceof Float32Array)m=n.FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?m=n.HALF_FLOAT:m=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)m=n.SHORT;else if(c instanceof Uint32Array)m=n.UNSIGNED_INT;else if(c instanceof Int32Array)m=n.INT;else if(c instanceof Int8Array)m=n.BYTE;else if(c instanceof Uint8Array)m=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)m=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:m,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:f}}function i(a,l,c){let h=l.array,f=l.updateRanges;if(n.bindBuffer(c,a),f.length===0)n.bufferSubData(c,0,h);else{f.sort((m,x)=>m.start-x.start);let d=0;for(let m=1;m<f.length;m++){let x=f[d],g=f[m];g.start<=x.start+x.count+1?x.count=Math.max(x.count,g.start+g.count-x.start):(++d,f[d]=g)}f.length=d+1;for(let m=0,x=f.length;m<x;m++){let g=f[m];n.bufferSubData(c,g.start*h.BYTES_PER_ELEMENT,h,g.start,g.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=t.get(a);l&&(n.deleteBuffer(l.buffer),t.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=t.get(a);(!h||h.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=t.get(a);if(c===void 0)t.set(a,e(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}var Ei=class n extends tn{constructor(t=1,e=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:s};let r=t/2,o=e/2,a=Math.floor(i),l=Math.floor(s),c=a+1,h=l+1,f=t/a,d=e/l,m=[],x=[],g=[],p=[];for(let u=0;u<h;u++){let M=u*d-o;for(let _=0;_<c;_++){let b=_*f-r;x.push(b,-M,0),g.push(0,0,1),p.push(_/a),p.push(1-u/l)}}for(let u=0;u<l;u++)for(let M=0;M<a;M++){let _=M+c*u,b=M+c*(u+1),L=M+1+c*(u+1),C=M+1+c*u;m.push(_,b,C),m.push(b,L,C)}this.setIndex(m),this.setAttribute("position",new Pe(x,3)),this.setAttribute("normal",new Pe(g,3)),this.setAttribute("uv",new Pe(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.widthSegments,t.heightSegments)}},om=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,am=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,lm=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,cm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,hm=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,um=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,dm=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,fm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,pm=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,mm=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,gm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,xm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,_m=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,vm=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,ym=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,bm=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Mm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Sm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,wm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Tm=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Em=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Am=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Cm=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Rm=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Pm=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Lm=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Im=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Dm=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Um=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Nm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Fm="gl_FragColor = linearToOutputTexel( gl_FragColor );",km=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Om=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Bm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,zm=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Hm=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Vm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,$m=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Wm=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Gm=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Xm=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Zm=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Ym=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,qm=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,jm=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Km=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Jm=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Qm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,t0=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,e0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,n0=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,i0=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,s0=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,r0=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,o0=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,a0=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,l0=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,c0=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,h0=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,u0=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,d0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,f0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,p0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,m0=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,g0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,x0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,_0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,v0=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,y0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,b0=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,M0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,S0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,w0=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,T0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,E0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,A0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,C0=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,R0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,P0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,L0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,I0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,D0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,U0=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,N0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,F0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,k0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,O0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,B0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,z0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,H0=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,V0=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,$0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,W0=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,G0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,X0=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Z0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Y0=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,q0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,j0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,K0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,J0=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Q0=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,tg=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,eg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,ng=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,ig=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,sg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,rg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,og=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ag=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,lg=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,hg=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ug=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,dg=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,fg=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,pg=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,mg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,gg=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,xg=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,_g=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,vg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,yg=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,bg=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Mg=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Sg=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,wg=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Tg=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Eg=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Ag=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Cg=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Rg=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Pg=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Lg=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ig=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Dg=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Ug=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Ng=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Fg=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,kg=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Og=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,te={alphahash_fragment:om,alphahash_pars_fragment:am,alphamap_fragment:lm,alphamap_pars_fragment:cm,alphatest_fragment:hm,alphatest_pars_fragment:um,aomap_fragment:dm,aomap_pars_fragment:fm,batching_pars_vertex:pm,batching_vertex:mm,begin_vertex:gm,beginnormal_vertex:xm,bsdfs:_m,iridescence_fragment:vm,bumpmap_pars_fragment:ym,clipping_planes_fragment:bm,clipping_planes_pars_fragment:Mm,clipping_planes_pars_vertex:Sm,clipping_planes_vertex:wm,color_fragment:Tm,color_pars_fragment:Em,color_pars_vertex:Am,color_vertex:Cm,common:Rm,cube_uv_reflection_fragment:Pm,defaultnormal_vertex:Lm,displacementmap_pars_vertex:Im,displacementmap_vertex:Dm,emissivemap_fragment:Um,emissivemap_pars_fragment:Nm,colorspace_fragment:Fm,colorspace_pars_fragment:km,envmap_fragment:Om,envmap_common_pars_fragment:Bm,envmap_pars_fragment:zm,envmap_pars_vertex:Hm,envmap_physical_pars_fragment:Jm,envmap_vertex:Vm,fog_vertex:$m,fog_pars_vertex:Wm,fog_fragment:Gm,fog_pars_fragment:Xm,gradientmap_pars_fragment:Zm,lightmap_pars_fragment:Ym,lights_lambert_fragment:qm,lights_lambert_pars_fragment:jm,lights_pars_begin:Km,lights_toon_fragment:Qm,lights_toon_pars_fragment:t0,lights_phong_fragment:e0,lights_phong_pars_fragment:n0,lights_physical_fragment:i0,lights_physical_pars_fragment:s0,lights_fragment_begin:r0,lights_fragment_maps:o0,lights_fragment_end:a0,logdepthbuf_fragment:l0,logdepthbuf_pars_fragment:c0,logdepthbuf_pars_vertex:h0,logdepthbuf_vertex:u0,map_fragment:d0,map_pars_fragment:f0,map_particle_fragment:p0,map_particle_pars_fragment:m0,metalnessmap_fragment:g0,metalnessmap_pars_fragment:x0,morphinstance_vertex:_0,morphcolor_vertex:v0,morphnormal_vertex:y0,morphtarget_pars_vertex:b0,morphtarget_vertex:M0,normal_fragment_begin:S0,normal_fragment_maps:w0,normal_pars_fragment:T0,normal_pars_vertex:E0,normal_vertex:A0,normalmap_pars_fragment:C0,clearcoat_normal_fragment_begin:R0,clearcoat_normal_fragment_maps:P0,clearcoat_pars_fragment:L0,iridescence_pars_fragment:I0,opaque_fragment:D0,packing:U0,premultiplied_alpha_fragment:N0,project_vertex:F0,dithering_fragment:k0,dithering_pars_fragment:O0,roughnessmap_fragment:B0,roughnessmap_pars_fragment:z0,shadowmap_pars_fragment:H0,shadowmap_pars_vertex:V0,shadowmap_vertex:$0,shadowmask_pars_fragment:W0,skinbase_vertex:G0,skinning_pars_vertex:X0,skinning_vertex:Z0,skinnormal_vertex:Y0,specularmap_fragment:q0,specularmap_pars_fragment:j0,tonemapping_fragment:K0,tonemapping_pars_fragment:J0,transmission_fragment:Q0,transmission_pars_fragment:tg,uv_pars_fragment:eg,uv_pars_vertex:ng,uv_vertex:ig,worldpos_vertex:sg,background_vert:rg,background_frag:og,backgroundCube_vert:ag,backgroundCube_frag:lg,cube_vert:cg,cube_frag:hg,depth_vert:ug,depth_frag:dg,distanceRGBA_vert:fg,distanceRGBA_frag:pg,equirect_vert:mg,equirect_frag:gg,linedashed_vert:xg,linedashed_frag:_g,meshbasic_vert:vg,meshbasic_frag:yg,meshlambert_vert:bg,meshlambert_frag:Mg,meshmatcap_vert:Sg,meshmatcap_frag:wg,meshnormal_vert:Tg,meshnormal_frag:Eg,meshphong_vert:Ag,meshphong_frag:Cg,meshphysical_vert:Rg,meshphysical_frag:Pg,meshtoon_vert:Lg,meshtoon_frag:Ig,points_vert:Dg,points_frag:Ug,shadow_vert:Ng,shadow_frag:Fg,sprite_vert:kg,sprite_frag:Og},_t={common:{diffuse:{value:new ee(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new jt},alphaMap:{value:null},alphaMapTransform:{value:new jt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new jt}},envmap:{envMap:{value:null},envMapRotation:{value:new jt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new jt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new jt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new jt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new jt},normalScale:{value:new Wt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new jt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new jt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new jt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new jt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ee(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new ee(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new jt},alphaTest:{value:0},uvTransform:{value:new jt}},sprite:{diffuse:{value:new ee(16777215)},opacity:{value:1},center:{value:new Wt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new jt},alphaMap:{value:null},alphaMapTransform:{value:new jt},alphaTest:{value:0}}},Fn={basic:{uniforms:Xe([_t.common,_t.specularmap,_t.envmap,_t.aomap,_t.lightmap,_t.fog]),vertexShader:te.meshbasic_vert,fragmentShader:te.meshbasic_frag},lambert:{uniforms:Xe([_t.common,_t.specularmap,_t.envmap,_t.aomap,_t.lightmap,_t.emissivemap,_t.bumpmap,_t.normalmap,_t.displacementmap,_t.fog,_t.lights,{emissive:{value:new ee(0)}}]),vertexShader:te.meshlambert_vert,fragmentShader:te.meshlambert_frag},phong:{uniforms:Xe([_t.common,_t.specularmap,_t.envmap,_t.aomap,_t.lightmap,_t.emissivemap,_t.bumpmap,_t.normalmap,_t.displacementmap,_t.fog,_t.lights,{emissive:{value:new ee(0)},specular:{value:new ee(1118481)},shininess:{value:30}}]),vertexShader:te.meshphong_vert,fragmentShader:te.meshphong_frag},standard:{uniforms:Xe([_t.common,_t.envmap,_t.aomap,_t.lightmap,_t.emissivemap,_t.bumpmap,_t.normalmap,_t.displacementmap,_t.roughnessmap,_t.metalnessmap,_t.fog,_t.lights,{emissive:{value:new ee(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:te.meshphysical_vert,fragmentShader:te.meshphysical_frag},toon:{uniforms:Xe([_t.common,_t.aomap,_t.lightmap,_t.emissivemap,_t.bumpmap,_t.normalmap,_t.displacementmap,_t.gradientmap,_t.fog,_t.lights,{emissive:{value:new ee(0)}}]),vertexShader:te.meshtoon_vert,fragmentShader:te.meshtoon_frag},matcap:{uniforms:Xe([_t.common,_t.bumpmap,_t.normalmap,_t.displacementmap,_t.fog,{matcap:{value:null}}]),vertexShader:te.meshmatcap_vert,fragmentShader:te.meshmatcap_frag},points:{uniforms:Xe([_t.points,_t.fog]),vertexShader:te.points_vert,fragmentShader:te.points_frag},dashed:{uniforms:Xe([_t.common,_t.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:te.linedashed_vert,fragmentShader:te.linedashed_frag},depth:{uniforms:Xe([_t.common,_t.displacementmap]),vertexShader:te.depth_vert,fragmentShader:te.depth_frag},normal:{uniforms:Xe([_t.common,_t.bumpmap,_t.normalmap,_t.displacementmap,{opacity:{value:1}}]),vertexShader:te.meshnormal_vert,fragmentShader:te.meshnormal_frag},sprite:{uniforms:Xe([_t.sprite,_t.fog]),vertexShader:te.sprite_vert,fragmentShader:te.sprite_frag},background:{uniforms:{uvTransform:{value:new jt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:te.background_vert,fragmentShader:te.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new jt}},vertexShader:te.backgroundCube_vert,fragmentShader:te.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:te.cube_vert,fragmentShader:te.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:te.equirect_vert,fragmentShader:te.equirect_frag},distanceRGBA:{uniforms:Xe([_t.common,_t.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:te.distanceRGBA_vert,fragmentShader:te.distanceRGBA_frag},shadow:{uniforms:Xe([_t.lights,_t.fog,{color:{value:new ee(0)},opacity:{value:1}}]),vertexShader:te.shadow_vert,fragmentShader:te.shadow_frag}};Fn.physical={uniforms:Xe([Fn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new jt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new jt},clearcoatNormalScale:{value:new Wt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new jt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new jt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new jt},sheen:{value:0},sheenColor:{value:new ee(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new jt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new jt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new jt},transmissionSamplerSize:{value:new Wt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new jt},attenuationDistance:{value:0},attenuationColor:{value:new ee(0)},specularColor:{value:new ee(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new jt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new jt},anisotropyVector:{value:new Wt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new jt}}]),vertexShader:te.meshphysical_vert,fragmentShader:te.meshphysical_frag};var go={r:0,b:0,g:0},Vi=new On,Bg=new ge;function zg(n,t,e,i,s,r,o){let a=new ee(0),l=r===!0?0:1,c,h,f=null,d=0,m=null;function x(M){let _=M.isScene===!0?M.background:null;return _&&_.isTexture&&(_=(M.backgroundBlurriness>0?e:t).get(_)),_}function g(M){let _=!1,b=x(M);b===null?u(a,l):b&&b.isColor&&(u(b,1),_=!0);let L=n.xr.getEnvironmentBlendMode();L==="additive"?i.buffers.color.setClear(0,0,0,1,o):L==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,o),(n.autoClear||_)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function p(M,_){let b=x(_);b&&(b.isCubeTexture||b.mapping===ta)?(h===void 0&&(h=new Oe(new li(1,1,1),new Bn({name:"BackgroundCubeMaterial",uniforms:Bs(Fn.backgroundCube.uniforms),vertexShader:Fn.backgroundCube.vertexShader,fragmentShader:Fn.backgroundCube.fragmentShader,side:Qe,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(L,C,E){this.matrixWorld.copyPosition(E.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),Vi.copy(_.backgroundRotation),Vi.x*=-1,Vi.y*=-1,Vi.z*=-1,b.isCubeTexture&&b.isRenderTargetTexture===!1&&(Vi.y*=-1,Vi.z*=-1),h.material.uniforms.envMap.value=b,h.material.uniforms.flipEnvMap.value=b.isCubeTexture&&b.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=_.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Bg.makeRotationFromEuler(Vi)),h.material.toneMapped=ie.getTransfer(b.colorSpace)!==pe,(f!==b||d!==b.version||m!==n.toneMapping)&&(h.material.needsUpdate=!0,f=b,d=b.version,m=n.toneMapping),h.layers.enableAll(),M.unshift(h,h.geometry,h.material,0,0,null)):b&&b.isTexture&&(c===void 0&&(c=new Oe(new Ei(2,2),new Bn({name:"BackgroundMaterial",uniforms:Bs(Fn.background.uniforms),vertexShader:Fn.background.vertexShader,fragmentShader:Fn.background.fragmentShader,side:wi,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=b,c.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,c.material.toneMapped=ie.getTransfer(b.colorSpace)!==pe,b.matrixAutoUpdate===!0&&b.updateMatrix(),c.material.uniforms.uvTransform.value.copy(b.matrix),(f!==b||d!==b.version||m!==n.toneMapping)&&(c.material.needsUpdate=!0,f=b,d=b.version,m=n.toneMapping),c.layers.enableAll(),M.unshift(c,c.geometry,c.material,0,0,null))}function u(M,_){M.getRGB(go,dd(n)),i.buffers.color.setClear(go.r,go.g,go.b,_,o)}return{getClearColor:function(){return a},setClearColor:function(M,_=1){a.set(M),l=_,u(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(M){l=M,u(a,l)},render:g,addToRenderList:p}}function Hg(n,t){let e=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=d(null),r=s,o=!1;function a(v,S,N,B,W){let H=!1,$=f(B,N,S);r!==$&&(r=$,c(r.object)),H=m(v,B,N,W),H&&x(v,B,N,W),W!==null&&t.update(W,n.ELEMENT_ARRAY_BUFFER),(H||o)&&(o=!1,b(v,S,N,B),W!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,t.get(W).buffer))}function l(){return n.createVertexArray()}function c(v){return n.bindVertexArray(v)}function h(v){return n.deleteVertexArray(v)}function f(v,S,N){let B=N.wireframe===!0,W=i[v.id];W===void 0&&(W={},i[v.id]=W);let H=W[S.id];H===void 0&&(H={},W[S.id]=H);let $=H[B];return $===void 0&&($=d(l()),H[B]=$),$}function d(v){let S=[],N=[],B=[];for(let W=0;W<e;W++)S[W]=0,N[W]=0,B[W]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:S,enabledAttributes:N,attributeDivisors:B,object:v,attributes:{},index:null}}function m(v,S,N,B){let W=r.attributes,H=S.attributes,$=0,G=N.getAttributes();for(let z in G)if(G[z].location>=0){let ct=W[z],rt=H[z];if(rt===void 0&&(z==="instanceMatrix"&&v.instanceMatrix&&(rt=v.instanceMatrix),z==="instanceColor"&&v.instanceColor&&(rt=v.instanceColor)),ct===void 0||ct.attribute!==rt||rt&&ct.data!==rt.data)return!0;$++}return r.attributesNum!==$||r.index!==B}function x(v,S,N,B){let W={},H=S.attributes,$=0,G=N.getAttributes();for(let z in G)if(G[z].location>=0){let ct=H[z];ct===void 0&&(z==="instanceMatrix"&&v.instanceMatrix&&(ct=v.instanceMatrix),z==="instanceColor"&&v.instanceColor&&(ct=v.instanceColor));let rt={};rt.attribute=ct,ct&&ct.data&&(rt.data=ct.data),W[z]=rt,$++}r.attributes=W,r.attributesNum=$,r.index=B}function g(){let v=r.newAttributes;for(let S=0,N=v.length;S<N;S++)v[S]=0}function p(v){u(v,0)}function u(v,S){let N=r.newAttributes,B=r.enabledAttributes,W=r.attributeDivisors;N[v]=1,B[v]===0&&(n.enableVertexAttribArray(v),B[v]=1),W[v]!==S&&(n.vertexAttribDivisor(v,S),W[v]=S)}function M(){let v=r.newAttributes,S=r.enabledAttributes;for(let N=0,B=S.length;N<B;N++)S[N]!==v[N]&&(n.disableVertexAttribArray(N),S[N]=0)}function _(v,S,N,B,W,H,$){$===!0?n.vertexAttribIPointer(v,S,N,W,H):n.vertexAttribPointer(v,S,N,B,W,H)}function b(v,S,N,B){g();let W=B.attributes,H=N.getAttributes(),$=S.defaultAttributeValues;for(let G in H){let z=H[G];if(z.location>=0){let tt=W[G];if(tt===void 0&&(G==="instanceMatrix"&&v.instanceMatrix&&(tt=v.instanceMatrix),G==="instanceColor"&&v.instanceColor&&(tt=v.instanceColor)),tt!==void 0){let ct=tt.normalized,rt=tt.itemSize,it=t.get(tt);if(it===void 0)continue;let Ut=it.buffer,I=it.type,q=it.bytesPerElement,et=I===n.INT||I===n.UNSIGNED_INT||tt.gpuType===Oc;if(tt.isInterleavedBufferAttribute){let J=tt.data,at=J.stride,gt=tt.offset;if(J.isInstancedInterleavedBuffer){for(let St=0;St<z.locationSize;St++)u(z.location+St,J.meshPerAttribute);v.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=J.meshPerAttribute*J.count)}else for(let St=0;St<z.locationSize;St++)p(z.location+St);n.bindBuffer(n.ARRAY_BUFFER,Ut);for(let St=0;St<z.locationSize;St++)_(z.location+St,rt/z.locationSize,I,ct,at*q,(gt+rt/z.locationSize*St)*q,et)}else{if(tt.isInstancedBufferAttribute){for(let J=0;J<z.locationSize;J++)u(z.location+J,tt.meshPerAttribute);v.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=tt.meshPerAttribute*tt.count)}else for(let J=0;J<z.locationSize;J++)p(z.location+J);n.bindBuffer(n.ARRAY_BUFFER,Ut);for(let J=0;J<z.locationSize;J++)_(z.location+J,rt/z.locationSize,I,ct,rt*q,rt/z.locationSize*J*q,et)}}else if($!==void 0){let ct=$[G];if(ct!==void 0)switch(ct.length){case 2:n.vertexAttrib2fv(z.location,ct);break;case 3:n.vertexAttrib3fv(z.location,ct);break;case 4:n.vertexAttrib4fv(z.location,ct);break;default:n.vertexAttrib1fv(z.location,ct)}}}}M()}function L(){P();for(let v in i){let S=i[v];for(let N in S){let B=S[N];for(let W in B)h(B[W].object),delete B[W];delete S[N]}delete i[v]}}function C(v){if(i[v.id]===void 0)return;let S=i[v.id];for(let N in S){let B=S[N];for(let W in B)h(B[W].object),delete B[W];delete S[N]}delete i[v.id]}function E(v){for(let S in i){let N=i[S];if(N[v.id]===void 0)continue;let B=N[v.id];for(let W in B)h(B[W].object),delete B[W];delete N[v.id]}}function P(){w(),o=!0,r!==s&&(r=s,c(r.object))}function w(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:P,resetDefaultState:w,dispose:L,releaseStatesOfGeometry:C,releaseStatesOfProgram:E,initAttributes:g,enableAttribute:p,disableUnusedAttributes:M}}function Vg(n,t,e){let i;function s(c){i=c}function r(c,h){n.drawArrays(i,c,h),e.update(h,i,1)}function o(c,h,f){f!==0&&(n.drawArraysInstanced(i,c,h,f),e.update(h,i,f))}function a(c,h,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,h,0,f);let m=0;for(let x=0;x<f;x++)m+=h[x];e.update(m,i,1)}function l(c,h,f,d){if(f===0)return;let m=t.get("WEBGL_multi_draw");if(m===null)for(let x=0;x<c.length;x++)o(c[x],h[x],d[x]);else{m.multiDrawArraysInstancedWEBGL(i,c,0,h,0,d,0,f);let x=0;for(let g=0;g<f;g++)x+=h[g]*d[g];e.update(x,i,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function $g(n,t,e,i){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let E=t.get("EXT_texture_filter_anisotropic");s=n.getParameter(E.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(E){return!(E!==En&&i.convert(E)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(E){let P=E===Pr&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(E!==si&&i.convert(E)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&E!==ti&&!P)}function l(E){if(E==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";E="mediump"}return E==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let f=e.logarithmicDepthBuffer===!0,d=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),m=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),x=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_TEXTURE_SIZE),p=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),u=n.getParameter(n.MAX_VERTEX_ATTRIBS),M=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),_=n.getParameter(n.MAX_VARYING_VECTORS),b=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),L=x>0,C=n.getParameter(n.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:f,reverseDepthBuffer:d,maxTextures:m,maxVertexTextures:x,maxTextureSize:g,maxCubemapSize:p,maxAttributes:u,maxVertexUniforms:M,maxVaryings:_,maxFragmentUniforms:b,vertexTextures:L,maxSamples:C}}function Wg(n){let t=this,e=null,i=0,s=!1,r=!1,o=new cn,a=new jt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(f,d){let m=f.length!==0||d||i!==0||s;return s=d,i=f.length,m},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,d){e=h(f,d,0)},this.setState=function(f,d,m){let x=f.clippingPlanes,g=f.clipIntersection,p=f.clipShadows,u=n.get(f);if(!s||x===null||x.length===0||r&&!p)r?h(null):c();else{let M=r?0:i,_=M*4,b=u.clippingState||null;l.value=b,b=h(x,d,_,m);for(let L=0;L!==_;++L)b[L]=e[L];u.clippingState=b,this.numIntersection=g?this.numPlanes:0,this.numPlanes+=M}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function h(f,d,m,x){let g=f!==null?f.length:0,p=null;if(g!==0){if(p=l.value,x!==!0||p===null){let u=m+g*4,M=d.matrixWorldInverse;a.getNormalMatrix(M),(p===null||p.length<u)&&(p=new Float32Array(u));for(let _=0,b=m;_!==g;++_,b+=4)o.copy(f[_]).applyMatrix4(M,a),o.normal.toArray(p,b),p[b+3]=o.constant}l.value=p,l.needsUpdate=!0}return t.numPlanes=g,t.numIntersection=0,p}}function Gg(n){let t=new WeakMap;function e(o,a){return a===Cl?o.mapping=Ds:a===Rl&&(o.mapping=Us),o}function i(o){if(o&&o.isTexture){let a=o.mapping;if(a===Cl||a===Rl)if(t.has(o)){let l=t.get(o).texture;return e(l,o.mapping)}else{let l=o.image;if(l&&l.height>0){let c=new cc(l.height);return c.fromEquirectangularTexture(n,o),t.set(o,c),o.addEventListener("dispose",s),e(c.texture,o.mapping)}else return null}}return o}function s(o){let a=o.target;a.removeEventListener("dispose",s);let l=t.get(a);l!==void 0&&(t.delete(a),l.dispose())}function r(){t=new WeakMap}return{get:i,dispose:r}}var Bo=class extends ko{constructor(t=-1,e=1,i=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-t,o=i+t,a=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},As=4,pu=[.125,.215,.35,.446,.526,.582],Xi=20,cl=new Bo,mu=new ee,hl=null,ul=0,dl=0,fl=!1,Wi=(1+Math.sqrt(5))/2,Ms=1/Wi,gu=[new D(-Wi,Ms,0),new D(Wi,Ms,0),new D(-Ms,0,Wi),new D(Ms,0,Wi),new D(0,Wi,-Ms),new D(0,Wi,Ms),new D(-1,1,-1),new D(1,1,-1),new D(-1,1,1),new D(1,1,1)],zo=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,i=.1,s=100){hl=this._renderer.getRenderTarget(),ul=this._renderer.getActiveCubeFace(),dl=this._renderer.getActiveMipmapLevel(),fl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,i,s,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=vu(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=_u(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(hl,ul,dl),this._renderer.xr.enabled=fl,t.scissorTest=!1,xo(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Ds||t.mapping===Us?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),hl=this._renderer.getRenderTarget(),ul=this._renderer.getActiveCubeFace(),dl=this._renderer.getActiveMipmapLevel(),fl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=e||this._allocateTargets();return this._textureToCubeUV(t,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,i={magFilter:kn,minFilter:kn,generateMipmaps:!1,type:Pr,format:En,colorSpace:$s,depthBuffer:!1},s=xu(t,e,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=xu(t,e,i);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Xg(r)),this._blurMaterial=Zg(r,t,e)}return s}_compileMaterial(t){let e=new Oe(this._lodPlanes[0],t);this._renderer.compile(e,cl)}_sceneToCubeUV(t,e,i,s){let a=new $e(90,1,e,i),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,f=h.autoClear,d=h.toneMapping;h.getClearColor(mu),h.toneMapping=Si,h.autoClear=!1;let m=new Ti({name:"PMREM.Background",side:Qe,depthWrite:!1,depthTest:!1}),x=new Oe(new li,m),g=!1,p=t.background;p?p.isColor&&(m.color.copy(p),t.background=null,g=!0):(m.color.copy(mu),g=!0);for(let u=0;u<6;u++){let M=u%3;M===0?(a.up.set(0,l[u],0),a.lookAt(c[u],0,0)):M===1?(a.up.set(0,0,l[u]),a.lookAt(0,c[u],0)):(a.up.set(0,l[u],0),a.lookAt(0,0,c[u]));let _=this._cubeSize;xo(s,M*_,u>2?_:0,_,_),h.setRenderTarget(s),g&&h.render(x,a),h.render(t,a)}x.geometry.dispose(),x.material.dispose(),h.toneMapping=d,h.autoClear=f,t.background=p}_textureToCubeUV(t,e){let i=this._renderer,s=t.mapping===Ds||t.mapping===Us;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=vu()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=_u());let r=s?this._cubemapMaterial:this._equirectMaterial,o=new Oe(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;let l=this._cubeSize;xo(e,0,0,3*l,2*l),i.setRenderTarget(e),i.render(o,cl)}_applyPMREM(t){let e=this._renderer,i=e.autoClear;e.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=gu[(s-r-1)%gu.length];this._blur(t,r-1,r,o,a)}e.autoClear=i}_blur(t,e,i,s,r){let o=this._pingPongRenderTarget;this._halfBlur(t,o,e,i,s,"latitudinal",r),this._halfBlur(o,t,i,i,s,"longitudinal",r)}_halfBlur(t,e,i,s,r,o,a){let l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,f=new Oe(this._lodPlanes[s],c),d=c.uniforms,m=this._sizeLods[i]-1,x=isFinite(r)?Math.PI/(2*m):2*Math.PI/(2*Xi-1),g=r/x,p=isFinite(r)?1+Math.floor(h*g):Xi;p>Xi&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${p} samples when the maximum is set to ${Xi}`);let u=[],M=0;for(let E=0;E<Xi;++E){let P=E/g,w=Math.exp(-P*P/2);u.push(w),E===0?M+=w:E<p&&(M+=2*w)}for(let E=0;E<u.length;E++)u[E]=u[E]/M;d.envMap.value=t.texture,d.samples.value=p,d.weights.value=u,d.latitudinal.value=o==="latitudinal",a&&(d.poleAxis.value=a);let{_lodMax:_}=this;d.dTheta.value=x,d.mipInt.value=_-i;let b=this._sizeLods[s],L=3*b*(s>_-As?s-_+As:0),C=4*(this._cubeSize-b);xo(e,L,C,3*b,2*b),l.setRenderTarget(e),l.render(f,cl)}};function Xg(n){let t=[],e=[],i=[],s=n,r=n-As+1+pu.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);e.push(a);let l=1/a;o>n-As?l=pu[o-n+As-1]:o===0&&(l=0),i.push(l);let c=1/(a-2),h=-c,f=1+c,d=[h,h,f,h,f,f,h,h,f,f,h,f],m=6,x=6,g=3,p=2,u=1,M=new Float32Array(g*x*m),_=new Float32Array(p*x*m),b=new Float32Array(u*x*m);for(let C=0;C<m;C++){let E=C%3*2/3-1,P=C>2?0:-1,w=[E,P,0,E+2/3,P,0,E+2/3,P+1,0,E,P,0,E+2/3,P+1,0,E,P+1,0];M.set(w,g*x*C),_.set(d,p*x*C);let v=[C,C,C,C,C,C];b.set(v,u*x*C)}let L=new tn;L.setAttribute("position",new Ye(M,g)),L.setAttribute("uv",new Ye(_,p)),L.setAttribute("faceIndex",new Ye(b,u)),t.push(L),s>As&&s--}return{lodPlanes:t,sizeLods:e,sigmas:i}}function xu(n,t,e){let i=new oi(n,t,e);return i.texture.mapping=ta,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function xo(n,t,e,i,s){n.viewport.set(t,e,i,s),n.scissor.set(t,e,i,s)}function Zg(n,t,e){let i=new Float32Array(Xi),s=new D(0,1,0);return new Bn({name:"SphericalGaussianBlur",defines:{n:Xi,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Gc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Mi,depthTest:!1,depthWrite:!1})}function _u(){return new Bn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Gc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Mi,depthTest:!1,depthWrite:!1})}function vu(){return new Bn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Gc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Mi,depthTest:!1,depthWrite:!1})}function Gc(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function Yg(n){let t=new WeakMap,e=null;function i(a){if(a&&a.isTexture){let l=a.mapping,c=l===Cl||l===Rl,h=l===Ds||l===Us;if(c||h){let f=t.get(a),d=f!==void 0?f.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==d)return e===null&&(e=new zo(n)),f=c?e.fromEquirectangular(a,f):e.fromCubemap(a,f),f.texture.pmremVersion=a.pmremVersion,t.set(a,f),f.texture;if(f!==void 0)return f.texture;{let m=a.image;return c&&m&&m.height>0||h&&m&&s(m)?(e===null&&(e=new zo(n)),f=c?e.fromEquirectangular(a):e.fromCubemap(a),f.texture.pmremVersion=a.pmremVersion,t.set(a,f),a.addEventListener("dispose",r),f.texture):null}}}return a}function s(a){let l=0,c=6;for(let h=0;h<c;h++)a[h]!==void 0&&l++;return l===c}function r(a){let l=a.target;l.removeEventListener("dispose",r);let c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:i,dispose:o}}function qg(n){let t={};function e(i){if(t[i]!==void 0)return t[i];let s;switch(i){case"WEBGL_depth_texture":s=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=n.getExtension(i)}return t[i]=s,s}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){let s=e(i);return s===null&&gr("THREE.WebGLRenderer: "+i+" extension not supported."),s}}}function jg(n,t,e,i){let s={},r=new WeakMap;function o(f){let d=f.target;d.index!==null&&t.remove(d.index);for(let x in d.attributes)t.remove(d.attributes[x]);for(let x in d.morphAttributes){let g=d.morphAttributes[x];for(let p=0,u=g.length;p<u;p++)t.remove(g[p])}d.removeEventListener("dispose",o),delete s[d.id];let m=r.get(d);m&&(t.remove(m),r.delete(d)),i.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,e.memory.geometries--}function a(f,d){return s[d.id]===!0||(d.addEventListener("dispose",o),s[d.id]=!0,e.memory.geometries++),d}function l(f){let d=f.attributes;for(let x in d)t.update(d[x],n.ARRAY_BUFFER);let m=f.morphAttributes;for(let x in m){let g=m[x];for(let p=0,u=g.length;p<u;p++)t.update(g[p],n.ARRAY_BUFFER)}}function c(f){let d=[],m=f.index,x=f.attributes.position,g=0;if(m!==null){let M=m.array;g=m.version;for(let _=0,b=M.length;_<b;_+=3){let L=M[_+0],C=M[_+1],E=M[_+2];d.push(L,C,C,E,E,L)}}else if(x!==void 0){let M=x.array;g=x.version;for(let _=0,b=M.length/3-1;_<b;_+=3){let L=_+0,C=_+1,E=_+2;d.push(L,C,C,E,E,L)}}else return;let p=new(hd(d)?Fo:No)(d,1);p.version=g;let u=r.get(f);u&&t.remove(u),r.set(f,p)}function h(f){let d=r.get(f);if(d){let m=f.index;m!==null&&d.version<m.version&&c(f)}else c(f);return r.get(f)}return{get:a,update:l,getWireframeAttribute:h}}function Kg(n,t,e){let i;function s(d){i=d}let r,o;function a(d){r=d.type,o=d.bytesPerElement}function l(d,m){n.drawElements(i,m,r,d*o),e.update(m,i,1)}function c(d,m,x){x!==0&&(n.drawElementsInstanced(i,m,r,d*o,x),e.update(m,i,x))}function h(d,m,x){if(x===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,m,0,r,d,0,x);let p=0;for(let u=0;u<x;u++)p+=m[u];e.update(p,i,1)}function f(d,m,x,g){if(x===0)return;let p=t.get("WEBGL_multi_draw");if(p===null)for(let u=0;u<d.length;u++)c(d[u]/o,m[u],g[u]);else{p.multiDrawElementsInstancedWEBGL(i,m,0,r,d,0,g,0,x);let u=0;for(let M=0;M<x;M++)u+=m[M]*g[M];e.update(u,i,1)}}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=f}function Jg(n){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,o,a){switch(e.calls++,o){case n.TRIANGLES:e.triangles+=a*(r/3);break;case n.LINES:e.lines+=a*(r/2);break;case n.LINE_STRIP:e.lines+=a*(r-1);break;case n.LINE_LOOP:e.lines+=a*r;break;case n.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:i}}function Qg(n,t,e){let i=new WeakMap,s=new me;function r(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,f=h!==void 0?h.length:0,d=i.get(a);if(d===void 0||d.count!==f){let w=function(){E.dispose(),i.delete(a),a.removeEventListener("dispose",w)};d!==void 0&&d.texture.dispose();let m=a.morphAttributes.position!==void 0,x=a.morphAttributes.normal!==void 0,g=a.morphAttributes.color!==void 0,p=a.morphAttributes.position||[],u=a.morphAttributes.normal||[],M=a.morphAttributes.color||[],_=0;m===!0&&(_=1),x===!0&&(_=2),g===!0&&(_=3);let b=a.attributes.position.count*_,L=1;b>t.maxTextureSize&&(L=Math.ceil(b/t.maxTextureSize),b=t.maxTextureSize);let C=new Float32Array(b*L*4*f),E=new Uo(C,b,L,f);E.type=ti,E.needsUpdate=!0;let P=_*4;for(let v=0;v<f;v++){let S=p[v],N=u[v],B=M[v],W=b*L*4*v;for(let H=0;H<S.count;H++){let $=H*P;m===!0&&(s.fromBufferAttribute(S,H),C[W+$+0]=s.x,C[W+$+1]=s.y,C[W+$+2]=s.z,C[W+$+3]=0),x===!0&&(s.fromBufferAttribute(N,H),C[W+$+4]=s.x,C[W+$+5]=s.y,C[W+$+6]=s.z,C[W+$+7]=0),g===!0&&(s.fromBufferAttribute(B,H),C[W+$+8]=s.x,C[W+$+9]=s.y,C[W+$+10]=s.z,C[W+$+11]=B.itemSize===4?s.w:1)}}d={count:f,texture:E,size:new Wt(b,L)},i.set(a,d),a.addEventListener("dispose",w)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",o.morphTexture,e);else{let m=0;for(let g=0;g<c.length;g++)m+=c[g];let x=a.morphTargetsRelative?1:1-m;l.getUniforms().setValue(n,"morphTargetBaseInfluence",x),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(n,"morphTargetsTextureSize",d.size)}return{update:r}}function tx(n,t,e,i){let s=new WeakMap;function r(l){let c=i.render.frame,h=l.geometry,f=t.get(l,h);if(s.get(f)!==c&&(t.update(f),s.set(f,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),s.get(l)!==c&&(e.update(l.instanceMatrix,n.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,n.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let d=l.skeleton;s.get(d)!==c&&(d.update(),s.set(d,c))}return f}function o(){s=new WeakMap}function a(l){let c=l.target;c.removeEventListener("dispose",a),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:o}}var Ho=class extends un{constructor(t,e,i,s,r,o,a,l,c,h=Rs){if(h!==Rs&&h!==ks)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");i===void 0&&h===Rs&&(i=qi),i===void 0&&h===ks&&(i=Fs),super(null,s,r,o,a,l,h,i,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:An,this.minFilter=l!==void 0?l:An,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},pd=new un,yu=new Ho(1,1),md=new Uo,gd=new ac,xd=new Oo,bu=[],Mu=[],Su=new Float32Array(16),wu=new Float32Array(9),Tu=new Float32Array(4);function Ws(n,t,e){let i=n[0];if(i<=0||i>0)return n;let s=t*e,r=bu[s];if(r===void 0&&(r=new Float32Array(s),bu[s]=r),t!==0){i.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,n[o].toArray(r,a)}return r}function Le(n,t){if(n.length!==t.length)return!1;for(let e=0,i=n.length;e<i;e++)if(n[e]!==t[e])return!1;return!0}function Ie(n,t){for(let e=0,i=t.length;e<i;e++)n[e]=t[e]}function na(n,t){let e=Mu[t];e===void 0&&(e=new Int32Array(t),Mu[t]=e);for(let i=0;i!==t;++i)e[i]=n.allocateTextureUnit();return e}function ex(n,t){let e=this.cache;e[0]!==t&&(n.uniform1f(this.addr,t),e[0]=t)}function nx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Le(e,t))return;n.uniform2fv(this.addr,t),Ie(e,t)}}function ix(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(n.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Le(e,t))return;n.uniform3fv(this.addr,t),Ie(e,t)}}function sx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Le(e,t))return;n.uniform4fv(this.addr,t),Ie(e,t)}}function rx(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(Le(e,t))return;n.uniformMatrix2fv(this.addr,!1,t),Ie(e,t)}else{if(Le(e,i))return;Tu.set(i),n.uniformMatrix2fv(this.addr,!1,Tu),Ie(e,i)}}function ox(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(Le(e,t))return;n.uniformMatrix3fv(this.addr,!1,t),Ie(e,t)}else{if(Le(e,i))return;wu.set(i),n.uniformMatrix3fv(this.addr,!1,wu),Ie(e,i)}}function ax(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(Le(e,t))return;n.uniformMatrix4fv(this.addr,!1,t),Ie(e,t)}else{if(Le(e,i))return;Su.set(i),n.uniformMatrix4fv(this.addr,!1,Su),Ie(e,i)}}function lx(n,t){let e=this.cache;e[0]!==t&&(n.uniform1i(this.addr,t),e[0]=t)}function cx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Le(e,t))return;n.uniform2iv(this.addr,t),Ie(e,t)}}function hx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Le(e,t))return;n.uniform3iv(this.addr,t),Ie(e,t)}}function ux(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Le(e,t))return;n.uniform4iv(this.addr,t),Ie(e,t)}}function dx(n,t){let e=this.cache;e[0]!==t&&(n.uniform1ui(this.addr,t),e[0]=t)}function fx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Le(e,t))return;n.uniform2uiv(this.addr,t),Ie(e,t)}}function px(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Le(e,t))return;n.uniform3uiv(this.addr,t),Ie(e,t)}}function mx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Le(e,t))return;n.uniform4uiv(this.addr,t),Ie(e,t)}}function gx(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?(yu.compareFunction=cd,r=yu):r=pd,e.setTexture2D(t||r,s)}function xx(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture3D(t||gd,s)}function _x(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTextureCube(t||xd,s)}function vx(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture2DArray(t||md,s)}function yx(n){switch(n){case 5126:return ex;case 35664:return nx;case 35665:return ix;case 35666:return sx;case 35674:return rx;case 35675:return ox;case 35676:return ax;case 5124:case 35670:return lx;case 35667:case 35671:return cx;case 35668:case 35672:return hx;case 35669:case 35673:return ux;case 5125:return dx;case 36294:return fx;case 36295:return px;case 36296:return mx;case 35678:case 36198:case 36298:case 36306:case 35682:return gx;case 35679:case 36299:case 36307:return xx;case 35680:case 36300:case 36308:case 36293:return _x;case 36289:case 36303:case 36311:case 36292:return vx}}function bx(n,t){n.uniform1fv(this.addr,t)}function Mx(n,t){let e=Ws(t,this.size,2);n.uniform2fv(this.addr,e)}function Sx(n,t){let e=Ws(t,this.size,3);n.uniform3fv(this.addr,e)}function wx(n,t){let e=Ws(t,this.size,4);n.uniform4fv(this.addr,e)}function Tx(n,t){let e=Ws(t,this.size,4);n.uniformMatrix2fv(this.addr,!1,e)}function Ex(n,t){let e=Ws(t,this.size,9);n.uniformMatrix3fv(this.addr,!1,e)}function Ax(n,t){let e=Ws(t,this.size,16);n.uniformMatrix4fv(this.addr,!1,e)}function Cx(n,t){n.uniform1iv(this.addr,t)}function Rx(n,t){n.uniform2iv(this.addr,t)}function Px(n,t){n.uniform3iv(this.addr,t)}function Lx(n,t){n.uniform4iv(this.addr,t)}function Ix(n,t){n.uniform1uiv(this.addr,t)}function Dx(n,t){n.uniform2uiv(this.addr,t)}function Ux(n,t){n.uniform3uiv(this.addr,t)}function Nx(n,t){n.uniform4uiv(this.addr,t)}function Fx(n,t,e){let i=this.cache,s=t.length,r=na(e,s);Le(i,r)||(n.uniform1iv(this.addr,r),Ie(i,r));for(let o=0;o!==s;++o)e.setTexture2D(t[o]||pd,r[o])}function kx(n,t,e){let i=this.cache,s=t.length,r=na(e,s);Le(i,r)||(n.uniform1iv(this.addr,r),Ie(i,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||gd,r[o])}function Ox(n,t,e){let i=this.cache,s=t.length,r=na(e,s);Le(i,r)||(n.uniform1iv(this.addr,r),Ie(i,r));for(let o=0;o!==s;++o)e.setTextureCube(t[o]||xd,r[o])}function Bx(n,t,e){let i=this.cache,s=t.length,r=na(e,s);Le(i,r)||(n.uniform1iv(this.addr,r),Ie(i,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||md,r[o])}function zx(n){switch(n){case 5126:return bx;case 35664:return Mx;case 35665:return Sx;case 35666:return wx;case 35674:return Tx;case 35675:return Ex;case 35676:return Ax;case 5124:case 35670:return Cx;case 35667:case 35671:return Rx;case 35668:case 35672:return Px;case 35669:case 35673:return Lx;case 5125:return Ix;case 36294:return Dx;case 36295:return Ux;case 36296:return Nx;case 35678:case 36198:case 36298:case 36306:case 35682:return Fx;case 35679:case 36299:case 36307:return kx;case 35680:case 36300:case 36308:case 36293:return Ox;case 36289:case 36303:case 36311:case 36292:return Bx}}var hc=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=yx(e.type)}},uc=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=zx(e.type)}},dc=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(t,e[a.id],i)}}},pl=/(\w+)(\])?(\[|\.)?/g;function Eu(n,t){n.seq.push(t),n.map[t.id]=t}function Hx(n,t,e){let i=n.name,s=i.length;for(pl.lastIndex=0;;){let r=pl.exec(i),o=pl.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){Eu(e,c===void 0?new hc(a,n,t):new uc(a,n,t));break}else{let f=e.map[a];f===void 0&&(f=new dc(a),Eu(e,f)),e=f}}}var Ls=class{constructor(t,e){this.seq=[],this.map={};let i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<i;++s){let r=t.getActiveUniform(e,s),o=t.getUniformLocation(e,r.name);Hx(r,o,this)}}setValue(t,e,i,s){let r=this.map[e];r!==void 0&&r.setValue(t,i,s)}setOptional(t,e,i){let s=e[i];s!==void 0&&this.setValue(t,i,s)}static upload(t,e,i,s){for(let r=0,o=e.length;r!==o;++r){let a=e[r],l=i[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,s)}}static seqWithValue(t,e){let i=[];for(let s=0,r=t.length;s!==r;++s){let o=t[s];o.id in e&&i.push(o)}return i}};function Au(n,t,e){let i=n.createShader(t);return n.shaderSource(i,e),n.compileShader(i),i}var Vx=37297,$x=0;function Wx(n,t){let e=n.split(`
`),i=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){let a=o+1;i.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return i.join(`
`)}var Cu=new jt;function Gx(n){ie._getMatrix(Cu,ie.workingColorSpace,n);let t=`mat3( ${Cu.elements.map(e=>e.toFixed(4))} )`;switch(ie.getTransfer(n)){case ea:return[t,"LinearTransferOETF"];case pe:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",n),[t,"LinearTransferOETF"]}}function Ru(n,t,e){let i=n.getShaderParameter(t,n.COMPILE_STATUS),s=n.getShaderInfoLog(t).trim();if(i&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let o=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+Wx(n.getShaderSource(t),o)}else return s}function Xx(n,t){let e=Gx(t);return[`vec4 ${n}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function Zx(n,t){let e;switch(t){case sp:e="Linear";break;case rp:e="Reinhard";break;case op:e="Cineon";break;case kc:e="ACESFilmic";break;case lp:e="AgX";break;case cp:e="Neutral";break;case ap:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+n+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var _o=new D;function Yx(){ie.getLuminanceCoefficients(_o);let n=_o.x.toFixed(4),t=_o.y.toFixed(4),e=_o.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function qx(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(xr).join(`
`)}function jx(n){let t=[];for(let e in n){let i=n[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function Kx(n,t){let e={},i=n.getProgramParameter(t,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(t,s),o=r.name,a=1;r.type===n.FLOAT_MAT2&&(a=2),r.type===n.FLOAT_MAT3&&(a=3),r.type===n.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:n.getAttribLocation(t,o),locationSize:a}}return e}function xr(n){return n!==""}function Pu(n,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Lu(n,t){return n.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Jx=/^[ \t]*#include +<([\w\d./]+)>/gm;function fc(n){return n.replace(Jx,t_)}var Qx=new Map;function t_(n,t){let e=te[t];if(e===void 0){let i=Qx.get(t);if(i!==void 0)e=te[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i);else throw new Error("Can not resolve #include <"+t+">")}return fc(e)}var e_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Iu(n){return n.replace(e_,n_)}function n_(n,t,e,i){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Du(n){let t=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?t+=`
#define HIGH_PRECISION`:n.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function i_(n){let t="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===qu?t="SHADOWMAP_TYPE_PCF":n.shadowMapType===Fc?t="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===Qn&&(t="SHADOWMAP_TYPE_VSM"),t}function s_(n){let t="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case Ds:case Us:t="ENVMAP_TYPE_CUBE";break;case ta:t="ENVMAP_TYPE_CUBE_UV";break}return t}function r_(n){let t="ENVMAP_MODE_REFLECTION";return n.envMap&&n.envMapMode===Us&&(t="ENVMAP_MODE_REFRACTION"),t}function o_(n){let t="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case ju:t="ENVMAP_BLENDING_MULTIPLY";break;case np:t="ENVMAP_BLENDING_MIX";break;case ip:t="ENVMAP_BLENDING_ADD";break}return t}function a_(n){let t=n.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,i=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:i,maxMip:e}}function l_(n,t,e,i){let s=n.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,l=i_(e),c=s_(e),h=r_(e),f=o_(e),d=a_(e),m=qx(e),x=jx(r),g=s.createProgram(),p,u,M=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,x].filter(xr).join(`
`),p.length>0&&(p+=`
`),u=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,x].filter(xr).join(`
`),u.length>0&&(u+=`
`)):(p=[Du(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,x,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(xr).join(`
`),u=[Du(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,x,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+f:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Si?"#define TONE_MAPPING":"",e.toneMapping!==Si?te.tonemapping_pars_fragment:"",e.toneMapping!==Si?Zx("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",te.colorspace_pars_fragment,Xx("linearToOutputTexel",e.outputColorSpace),Yx(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(xr).join(`
`)),o=fc(o),o=Pu(o,e),o=Lu(o,e),a=fc(a),a=Pu(a,e),a=Lu(a,e),o=Iu(o),a=Iu(a),e.isRawShaderMaterial!==!0&&(M=`#version 300 es
`,p=[m,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,u=["#define varying in",e.glslVersion===Xh?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Xh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+u);let _=M+p+o,b=M+u+a,L=Au(s,s.VERTEX_SHADER,_),C=Au(s,s.FRAGMENT_SHADER,b);s.attachShader(g,L),s.attachShader(g,C),e.index0AttributeName!==void 0?s.bindAttribLocation(g,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(g,0,"position"),s.linkProgram(g);function E(S){if(n.debug.checkShaderErrors){let N=s.getProgramInfoLog(g).trim(),B=s.getShaderInfoLog(L).trim(),W=s.getShaderInfoLog(C).trim(),H=!0,$=!0;if(s.getProgramParameter(g,s.LINK_STATUS)===!1)if(H=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,g,L,C);else{let G=Ru(s,L,"vertex"),z=Ru(s,C,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(g,s.VALIDATE_STATUS)+`

Material Name: `+S.name+`
Material Type: `+S.type+`

Program Info Log: `+N+`
`+G+`
`+z)}else N!==""?console.warn("THREE.WebGLProgram: Program Info Log:",N):(B===""||W==="")&&($=!1);$&&(S.diagnostics={runnable:H,programLog:N,vertexShader:{log:B,prefix:p},fragmentShader:{log:W,prefix:u}})}s.deleteShader(L),s.deleteShader(C),P=new Ls(s,g),w=Kx(s,g)}let P;this.getUniforms=function(){return P===void 0&&E(this),P};let w;this.getAttributes=function(){return w===void 0&&E(this),w};let v=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return v===!1&&(v=s.getProgramParameter(g,Vx)),v},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(g),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=$x++,this.cacheKey=t,this.usedTimes=1,this.program=g,this.vertexShader=L,this.fragmentShader=C,this}var c_=0,pc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,i=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(i),o=this._getShaderCacheForMaterial(t);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){let e=this.shaderCache,i=e.get(t);return i===void 0&&(i=new mc(t),e.set(t,i)),i}},mc=class{constructor(t){this.id=c_++,this.code=t,this.usedTimes=0}};function h_(n,t,e,i,s,r,o){let a=new wr,l=new pc,c=new Set,h=[],f=s.logarithmicDepthBuffer,d=s.vertexTextures,m=s.precision,x={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(w){return c.add(w),w===0?"uv":`uv${w}`}function p(w,v,S,N,B){let W=N.fog,H=B.geometry,$=w.isMeshStandardMaterial?N.environment:null,G=(w.isMeshStandardMaterial?e:t).get(w.envMap||$),z=G&&G.mapping===ta?G.image.height:null,tt=x[w.type];w.precision!==null&&(m=s.getMaxPrecision(w.precision),m!==w.precision&&console.warn("THREE.WebGLProgram.getParameters:",w.precision,"not supported, using",m,"instead."));let ct=H.morphAttributes.position||H.morphAttributes.normal||H.morphAttributes.color,rt=ct!==void 0?ct.length:0,it=0;H.morphAttributes.position!==void 0&&(it=1),H.morphAttributes.normal!==void 0&&(it=2),H.morphAttributes.color!==void 0&&(it=3);let Ut,I,q,et;if(tt){let se=Fn[tt];Ut=se.vertexShader,I=se.fragmentShader}else Ut=w.vertexShader,I=w.fragmentShader,l.update(w),q=l.getVertexShaderID(w),et=l.getFragmentShaderID(w);let J=n.getRenderTarget(),at=n.state.buffers.depth.getReversed(),gt=B.isInstancedMesh===!0,St=B.isBatchedMesh===!0,Vt=!!w.map,Nt=!!w.matcap,Pt=!!G,R=!!w.aoMap,Rt=!!w.lightMap,wt=!!w.bumpMap,Et=!!w.normalMap,dt=!!w.displacementMap,$t=!!w.emissiveMap,At=!!w.metalnessMap,A=!!w.roughnessMap,y=w.anisotropy>0,V=w.clearcoat>0,Q=w.dispersion>0,st=w.iridescence>0,K=w.sheen>0,Ct=w.transmission>0,pt=y&&!!w.anisotropyMap,vt=V&&!!w.clearcoatMap,Zt=V&&!!w.clearcoatNormalMap,ot=V&&!!w.clearcoatRoughnessMap,ft=st&&!!w.iridescenceMap,kt=st&&!!w.iridescenceThicknessMap,Ot=K&&!!w.sheenColorMap,Tt=K&&!!w.sheenRoughnessMap,Yt=!!w.specularMap,Gt=!!w.specularColorMap,ne=!!w.specularIntensityMap,U=Ct&&!!w.transmissionMap,mt=Ct&&!!w.thicknessMap,j=!!w.gradientMap,nt=!!w.alphaMap,xt=w.alphaTest>0,yt=!!w.alphaHash,Bt=!!w.extensions,Kt=Si;w.toneMapped&&(J===null||J.isXRRenderTarget===!0)&&(Kt=n.toneMapping);let Ue={shaderID:tt,shaderType:w.type,shaderName:w.name,vertexShader:Ut,fragmentShader:I,defines:w.defines,customVertexShaderID:q,customFragmentShaderID:et,isRawShaderMaterial:w.isRawShaderMaterial===!0,glslVersion:w.glslVersion,precision:m,batching:St,batchingColor:St&&B._colorsTexture!==null,instancing:gt,instancingColor:gt&&B.instanceColor!==null,instancingMorph:gt&&B.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:J===null?n.outputColorSpace:J.isXRRenderTarget===!0?J.texture.colorSpace:$s,alphaToCoverage:!!w.alphaToCoverage,map:Vt,matcap:Nt,envMap:Pt,envMapMode:Pt&&G.mapping,envMapCubeUVHeight:z,aoMap:R,lightMap:Rt,bumpMap:wt,normalMap:Et,displacementMap:d&&dt,emissiveMap:$t,normalMapObjectSpace:Et&&w.normalMapType===fp,normalMapTangentSpace:Et&&w.normalMapType===ld,metalnessMap:At,roughnessMap:A,anisotropy:y,anisotropyMap:pt,clearcoat:V,clearcoatMap:vt,clearcoatNormalMap:Zt,clearcoatRoughnessMap:ot,dispersion:Q,iridescence:st,iridescenceMap:ft,iridescenceThicknessMap:kt,sheen:K,sheenColorMap:Ot,sheenRoughnessMap:Tt,specularMap:Yt,specularColorMap:Gt,specularIntensityMap:ne,transmission:Ct,transmissionMap:U,thicknessMap:mt,gradientMap:j,opaque:w.transparent===!1&&w.blending===Cs&&w.alphaToCoverage===!1,alphaMap:nt,alphaTest:xt,alphaHash:yt,combine:w.combine,mapUv:Vt&&g(w.map.channel),aoMapUv:R&&g(w.aoMap.channel),lightMapUv:Rt&&g(w.lightMap.channel),bumpMapUv:wt&&g(w.bumpMap.channel),normalMapUv:Et&&g(w.normalMap.channel),displacementMapUv:dt&&g(w.displacementMap.channel),emissiveMapUv:$t&&g(w.emissiveMap.channel),metalnessMapUv:At&&g(w.metalnessMap.channel),roughnessMapUv:A&&g(w.roughnessMap.channel),anisotropyMapUv:pt&&g(w.anisotropyMap.channel),clearcoatMapUv:vt&&g(w.clearcoatMap.channel),clearcoatNormalMapUv:Zt&&g(w.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ot&&g(w.clearcoatRoughnessMap.channel),iridescenceMapUv:ft&&g(w.iridescenceMap.channel),iridescenceThicknessMapUv:kt&&g(w.iridescenceThicknessMap.channel),sheenColorMapUv:Ot&&g(w.sheenColorMap.channel),sheenRoughnessMapUv:Tt&&g(w.sheenRoughnessMap.channel),specularMapUv:Yt&&g(w.specularMap.channel),specularColorMapUv:Gt&&g(w.specularColorMap.channel),specularIntensityMapUv:ne&&g(w.specularIntensityMap.channel),transmissionMapUv:U&&g(w.transmissionMap.channel),thicknessMapUv:mt&&g(w.thicknessMap.channel),alphaMapUv:nt&&g(w.alphaMap.channel),vertexTangents:!!H.attributes.tangent&&(Et||y),vertexColors:w.vertexColors,vertexAlphas:w.vertexColors===!0&&!!H.attributes.color&&H.attributes.color.itemSize===4,pointsUvs:B.isPoints===!0&&!!H.attributes.uv&&(Vt||nt),fog:!!W,useFog:w.fog===!0,fogExp2:!!W&&W.isFogExp2,flatShading:w.flatShading===!0,sizeAttenuation:w.sizeAttenuation===!0,logarithmicDepthBuffer:f,reverseDepthBuffer:at,skinning:B.isSkinnedMesh===!0,morphTargets:H.morphAttributes.position!==void 0,morphNormals:H.morphAttributes.normal!==void 0,morphColors:H.morphAttributes.color!==void 0,morphTargetsCount:rt,morphTextureStride:it,numDirLights:v.directional.length,numPointLights:v.point.length,numSpotLights:v.spot.length,numSpotLightMaps:v.spotLightMap.length,numRectAreaLights:v.rectArea.length,numHemiLights:v.hemi.length,numDirLightShadows:v.directionalShadowMap.length,numPointLightShadows:v.pointShadowMap.length,numSpotLightShadows:v.spotShadowMap.length,numSpotLightShadowsWithMaps:v.numSpotLightShadowsWithMaps,numLightProbes:v.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:w.dithering,shadowMapEnabled:n.shadowMap.enabled&&S.length>0,shadowMapType:n.shadowMap.type,toneMapping:Kt,decodeVideoTexture:Vt&&w.map.isVideoTexture===!0&&ie.getTransfer(w.map.colorSpace)===pe,decodeVideoTextureEmissive:$t&&w.emissiveMap.isVideoTexture===!0&&ie.getTransfer(w.emissiveMap.colorSpace)===pe,premultipliedAlpha:w.premultipliedAlpha,doubleSided:w.side===hn,flipSided:w.side===Qe,useDepthPacking:w.depthPacking>=0,depthPacking:w.depthPacking||0,index0AttributeName:w.index0AttributeName,extensionClipCullDistance:Bt&&w.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Bt&&w.extensions.multiDraw===!0||St)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:w.customProgramCacheKey()};return Ue.vertexUv1s=c.has(1),Ue.vertexUv2s=c.has(2),Ue.vertexUv3s=c.has(3),c.clear(),Ue}function u(w){let v=[];if(w.shaderID?v.push(w.shaderID):(v.push(w.customVertexShaderID),v.push(w.customFragmentShaderID)),w.defines!==void 0)for(let S in w.defines)v.push(S),v.push(w.defines[S]);return w.isRawShaderMaterial===!1&&(M(v,w),_(v,w),v.push(n.outputColorSpace)),v.push(w.customProgramCacheKey),v.join()}function M(w,v){w.push(v.precision),w.push(v.outputColorSpace),w.push(v.envMapMode),w.push(v.envMapCubeUVHeight),w.push(v.mapUv),w.push(v.alphaMapUv),w.push(v.lightMapUv),w.push(v.aoMapUv),w.push(v.bumpMapUv),w.push(v.normalMapUv),w.push(v.displacementMapUv),w.push(v.emissiveMapUv),w.push(v.metalnessMapUv),w.push(v.roughnessMapUv),w.push(v.anisotropyMapUv),w.push(v.clearcoatMapUv),w.push(v.clearcoatNormalMapUv),w.push(v.clearcoatRoughnessMapUv),w.push(v.iridescenceMapUv),w.push(v.iridescenceThicknessMapUv),w.push(v.sheenColorMapUv),w.push(v.sheenRoughnessMapUv),w.push(v.specularMapUv),w.push(v.specularColorMapUv),w.push(v.specularIntensityMapUv),w.push(v.transmissionMapUv),w.push(v.thicknessMapUv),w.push(v.combine),w.push(v.fogExp2),w.push(v.sizeAttenuation),w.push(v.morphTargetsCount),w.push(v.morphAttributeCount),w.push(v.numDirLights),w.push(v.numPointLights),w.push(v.numSpotLights),w.push(v.numSpotLightMaps),w.push(v.numHemiLights),w.push(v.numRectAreaLights),w.push(v.numDirLightShadows),w.push(v.numPointLightShadows),w.push(v.numSpotLightShadows),w.push(v.numSpotLightShadowsWithMaps),w.push(v.numLightProbes),w.push(v.shadowMapType),w.push(v.toneMapping),w.push(v.numClippingPlanes),w.push(v.numClipIntersection),w.push(v.depthPacking)}function _(w,v){a.disableAll(),v.supportsVertexTextures&&a.enable(0),v.instancing&&a.enable(1),v.instancingColor&&a.enable(2),v.instancingMorph&&a.enable(3),v.matcap&&a.enable(4),v.envMap&&a.enable(5),v.normalMapObjectSpace&&a.enable(6),v.normalMapTangentSpace&&a.enable(7),v.clearcoat&&a.enable(8),v.iridescence&&a.enable(9),v.alphaTest&&a.enable(10),v.vertexColors&&a.enable(11),v.vertexAlphas&&a.enable(12),v.vertexUv1s&&a.enable(13),v.vertexUv2s&&a.enable(14),v.vertexUv3s&&a.enable(15),v.vertexTangents&&a.enable(16),v.anisotropy&&a.enable(17),v.alphaHash&&a.enable(18),v.batching&&a.enable(19),v.dispersion&&a.enable(20),v.batchingColor&&a.enable(21),w.push(a.mask),a.disableAll(),v.fog&&a.enable(0),v.useFog&&a.enable(1),v.flatShading&&a.enable(2),v.logarithmicDepthBuffer&&a.enable(3),v.reverseDepthBuffer&&a.enable(4),v.skinning&&a.enable(5),v.morphTargets&&a.enable(6),v.morphNormals&&a.enable(7),v.morphColors&&a.enable(8),v.premultipliedAlpha&&a.enable(9),v.shadowMapEnabled&&a.enable(10),v.doubleSided&&a.enable(11),v.flipSided&&a.enable(12),v.useDepthPacking&&a.enable(13),v.dithering&&a.enable(14),v.transmission&&a.enable(15),v.sheen&&a.enable(16),v.opaque&&a.enable(17),v.pointsUvs&&a.enable(18),v.decodeVideoTexture&&a.enable(19),v.decodeVideoTextureEmissive&&a.enable(20),v.alphaToCoverage&&a.enable(21),w.push(a.mask)}function b(w){let v=x[w.type],S;if(v){let N=Fn[v];S=tm.clone(N.uniforms)}else S=w.uniforms;return S}function L(w,v){let S;for(let N=0,B=h.length;N<B;N++){let W=h[N];if(W.cacheKey===v){S=W,++S.usedTimes;break}}return S===void 0&&(S=new l_(n,v,w,r),h.push(S)),S}function C(w){if(--w.usedTimes===0){let v=h.indexOf(w);h[v]=h[h.length-1],h.pop(),w.destroy()}}function E(w){l.remove(w)}function P(){l.dispose()}return{getParameters:p,getProgramCacheKey:u,getUniforms:b,acquireProgram:L,releaseProgram:C,releaseShaderCache:E,programs:h,dispose:P}}function u_(){let n=new WeakMap;function t(o){return n.has(o)}function e(o){let a=n.get(o);return a===void 0&&(a={},n.set(o,a)),a}function i(o){n.delete(o)}function s(o,a,l){n.get(o)[a]=l}function r(){n=new WeakMap}return{has:t,get:e,remove:i,update:s,dispose:r}}function d_(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.material.id!==t.material.id?n.material.id-t.material.id:n.z!==t.z?n.z-t.z:n.id-t.id}function Uu(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.z!==t.z?t.z-n.z:n.id-t.id}function Nu(){let n=[],t=0,e=[],i=[],s=[];function r(){t=0,e.length=0,i.length=0,s.length=0}function o(f,d,m,x,g,p){let u=n[t];return u===void 0?(u={id:f.id,object:f,geometry:d,material:m,groupOrder:x,renderOrder:f.renderOrder,z:g,group:p},n[t]=u):(u.id=f.id,u.object=f,u.geometry=d,u.material=m,u.groupOrder=x,u.renderOrder=f.renderOrder,u.z=g,u.group=p),t++,u}function a(f,d,m,x,g,p){let u=o(f,d,m,x,g,p);m.transmission>0?i.push(u):m.transparent===!0?s.push(u):e.push(u)}function l(f,d,m,x,g,p){let u=o(f,d,m,x,g,p);m.transmission>0?i.unshift(u):m.transparent===!0?s.unshift(u):e.unshift(u)}function c(f,d){e.length>1&&e.sort(f||d_),i.length>1&&i.sort(d||Uu),s.length>1&&s.sort(d||Uu)}function h(){for(let f=t,d=n.length;f<d;f++){let m=n[f];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:e,transmissive:i,transparent:s,init:r,push:a,unshift:l,finish:h,sort:c}}function f_(){let n=new WeakMap;function t(i,s){let r=n.get(i),o;return r===void 0?(o=new Nu,n.set(i,[o])):s>=r.length?(o=new Nu,r.push(o)):o=r[s],o}function e(){n=new WeakMap}return{get:t,dispose:e}}function p_(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new D,color:new ee};break;case"SpotLight":e={position:new D,direction:new D,color:new ee,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new D,color:new ee,distance:0,decay:0};break;case"HemisphereLight":e={direction:new D,skyColor:new ee,groundColor:new ee};break;case"RectAreaLight":e={color:new ee,position:new D,halfWidth:new D,halfHeight:new D};break}return n[t.id]=e,e}}}function m_(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Wt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Wt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Wt,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[t.id]=e,e}}}var g_=0;function x_(n,t){return(t.castShadow?2:0)-(n.castShadow?2:0)+(t.map?1:0)-(n.map?1:0)}function __(n){let t=new p_,e=m_(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new D);let s=new D,r=new ge,o=new ge;function a(c){let h=0,f=0,d=0;for(let w=0;w<9;w++)i.probe[w].set(0,0,0);let m=0,x=0,g=0,p=0,u=0,M=0,_=0,b=0,L=0,C=0,E=0;c.sort(x_);for(let w=0,v=c.length;w<v;w++){let S=c[w],N=S.color,B=S.intensity,W=S.distance,H=S.shadow&&S.shadow.map?S.shadow.map.texture:null;if(S.isAmbientLight)h+=N.r*B,f+=N.g*B,d+=N.b*B;else if(S.isLightProbe){for(let $=0;$<9;$++)i.probe[$].addScaledVector(S.sh.coefficients[$],B);E++}else if(S.isDirectionalLight){let $=t.get(S);if($.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let G=S.shadow,z=e.get(S);z.shadowIntensity=G.intensity,z.shadowBias=G.bias,z.shadowNormalBias=G.normalBias,z.shadowRadius=G.radius,z.shadowMapSize=G.mapSize,i.directionalShadow[m]=z,i.directionalShadowMap[m]=H,i.directionalShadowMatrix[m]=S.shadow.matrix,M++}i.directional[m]=$,m++}else if(S.isSpotLight){let $=t.get(S);$.position.setFromMatrixPosition(S.matrixWorld),$.color.copy(N).multiplyScalar(B),$.distance=W,$.coneCos=Math.cos(S.angle),$.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),$.decay=S.decay,i.spot[g]=$;let G=S.shadow;if(S.map&&(i.spotLightMap[L]=S.map,L++,G.updateMatrices(S),S.castShadow&&C++),i.spotLightMatrix[g]=G.matrix,S.castShadow){let z=e.get(S);z.shadowIntensity=G.intensity,z.shadowBias=G.bias,z.shadowNormalBias=G.normalBias,z.shadowRadius=G.radius,z.shadowMapSize=G.mapSize,i.spotShadow[g]=z,i.spotShadowMap[g]=H,b++}g++}else if(S.isRectAreaLight){let $=t.get(S);$.color.copy(N).multiplyScalar(B),$.halfWidth.set(S.width*.5,0,0),$.halfHeight.set(0,S.height*.5,0),i.rectArea[p]=$,p++}else if(S.isPointLight){let $=t.get(S);if($.color.copy(S.color).multiplyScalar(S.intensity),$.distance=S.distance,$.decay=S.decay,S.castShadow){let G=S.shadow,z=e.get(S);z.shadowIntensity=G.intensity,z.shadowBias=G.bias,z.shadowNormalBias=G.normalBias,z.shadowRadius=G.radius,z.shadowMapSize=G.mapSize,z.shadowCameraNear=G.camera.near,z.shadowCameraFar=G.camera.far,i.pointShadow[x]=z,i.pointShadowMap[x]=H,i.pointShadowMatrix[x]=S.shadow.matrix,_++}i.point[x]=$,x++}else if(S.isHemisphereLight){let $=t.get(S);$.skyColor.copy(S.color).multiplyScalar(B),$.groundColor.copy(S.groundColor).multiplyScalar(B),i.hemi[u]=$,u++}}p>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=_t.LTC_FLOAT_1,i.rectAreaLTC2=_t.LTC_FLOAT_2):(i.rectAreaLTC1=_t.LTC_HALF_1,i.rectAreaLTC2=_t.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=f,i.ambient[2]=d;let P=i.hash;(P.directionalLength!==m||P.pointLength!==x||P.spotLength!==g||P.rectAreaLength!==p||P.hemiLength!==u||P.numDirectionalShadows!==M||P.numPointShadows!==_||P.numSpotShadows!==b||P.numSpotMaps!==L||P.numLightProbes!==E)&&(i.directional.length=m,i.spot.length=g,i.rectArea.length=p,i.point.length=x,i.hemi.length=u,i.directionalShadow.length=M,i.directionalShadowMap.length=M,i.pointShadow.length=_,i.pointShadowMap.length=_,i.spotShadow.length=b,i.spotShadowMap.length=b,i.directionalShadowMatrix.length=M,i.pointShadowMatrix.length=_,i.spotLightMatrix.length=b+L-C,i.spotLightMap.length=L,i.numSpotLightShadowsWithMaps=C,i.numLightProbes=E,P.directionalLength=m,P.pointLength=x,P.spotLength=g,P.rectAreaLength=p,P.hemiLength=u,P.numDirectionalShadows=M,P.numPointShadows=_,P.numSpotShadows=b,P.numSpotMaps=L,P.numLightProbes=E,i.version=g_++)}function l(c,h){let f=0,d=0,m=0,x=0,g=0,p=h.matrixWorldInverse;for(let u=0,M=c.length;u<M;u++){let _=c[u];if(_.isDirectionalLight){let b=i.directional[f];b.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(p),f++}else if(_.isSpotLight){let b=i.spot[m];b.position.setFromMatrixPosition(_.matrixWorld),b.position.applyMatrix4(p),b.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(p),m++}else if(_.isRectAreaLight){let b=i.rectArea[x];b.position.setFromMatrixPosition(_.matrixWorld),b.position.applyMatrix4(p),o.identity(),r.copy(_.matrixWorld),r.premultiply(p),o.extractRotation(r),b.halfWidth.set(_.width*.5,0,0),b.halfHeight.set(0,_.height*.5,0),b.halfWidth.applyMatrix4(o),b.halfHeight.applyMatrix4(o),x++}else if(_.isPointLight){let b=i.point[d];b.position.setFromMatrixPosition(_.matrixWorld),b.position.applyMatrix4(p),d++}else if(_.isHemisphereLight){let b=i.hemi[g];b.direction.setFromMatrixPosition(_.matrixWorld),b.direction.transformDirection(p),g++}}}return{setup:a,setupView:l,state:i}}function Fu(n){let t=new __(n),e=[],i=[];function s(h){c.camera=h,e.length=0,i.length=0}function r(h){e.push(h)}function o(h){i.push(h)}function a(){t.setup(e)}function l(h){t.setupView(e,h)}let c={lightsArray:e,shadowsArray:i,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:a,setupLightsView:l,pushLight:r,pushShadow:o}}function v_(n){let t=new WeakMap;function e(s,r=0){let o=t.get(s),a;return o===void 0?(a=new Fu(n),t.set(s,[a])):r>=o.length?(a=new Fu(n),o.push(a)):a=o[r],a}function i(){t=new WeakMap}return{get:e,dispose:i}}var gc=class extends ai{static get type(){return"MeshDepthMaterial"}constructor(t){super(),this.isMeshDepthMaterial=!0,this.depthPacking=up,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},xc=class extends ai{static get type(){return"MeshDistanceMaterial"}constructor(t){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}},y_=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,b_=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function M_(n,t,e){let i=new Tr,s=new Wt,r=new Wt,o=new me,a=new gc({depthPacking:dp}),l=new xc,c={},h=e.maxTextureSize,f={[wi]:Qe,[Qe]:wi,[hn]:hn},d=new Bn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Wt},radius:{value:4}},vertexShader:y_,fragmentShader:b_}),m=d.clone();m.defines.HORIZONTAL_PASS=1;let x=new tn;x.setAttribute("position",new Ye(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let g=new Oe(x,d),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=qu;let u=this.type;this.render=function(C,E,P){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||C.length===0)return;let w=n.getRenderTarget(),v=n.getActiveCubeFace(),S=n.getActiveMipmapLevel(),N=n.state;N.setBlending(Mi),N.buffers.color.setClear(1,1,1,1),N.buffers.depth.setTest(!0),N.setScissorTest(!1);let B=u!==Qn&&this.type===Qn,W=u===Qn&&this.type!==Qn;for(let H=0,$=C.length;H<$;H++){let G=C[H],z=G.shadow;if(z===void 0){console.warn("THREE.WebGLShadowMap:",G,"has no shadow.");continue}if(z.autoUpdate===!1&&z.needsUpdate===!1)continue;s.copy(z.mapSize);let tt=z.getFrameExtents();if(s.multiply(tt),r.copy(z.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/tt.x),s.x=r.x*tt.x,z.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/tt.y),s.y=r.y*tt.y,z.mapSize.y=r.y)),z.map===null||B===!0||W===!0){let rt=this.type!==Qn?{minFilter:An,magFilter:An}:{};z.map!==null&&z.map.dispose(),z.map=new oi(s.x,s.y,rt),z.map.texture.name=G.name+".shadowMap",z.camera.updateProjectionMatrix()}n.setRenderTarget(z.map),n.clear();let ct=z.getViewportCount();for(let rt=0;rt<ct;rt++){let it=z.getViewport(rt);o.set(r.x*it.x,r.y*it.y,r.x*it.z,r.y*it.w),N.viewport(o),z.updateMatrices(G,rt),i=z.getFrustum(),b(E,P,z.camera,G,this.type)}z.isPointLightShadow!==!0&&this.type===Qn&&M(z,P),z.needsUpdate=!1}u=this.type,p.needsUpdate=!1,n.setRenderTarget(w,v,S)};function M(C,E){let P=t.update(g);d.defines.VSM_SAMPLES!==C.blurSamples&&(d.defines.VSM_SAMPLES=C.blurSamples,m.defines.VSM_SAMPLES=C.blurSamples,d.needsUpdate=!0,m.needsUpdate=!0),C.mapPass===null&&(C.mapPass=new oi(s.x,s.y)),d.uniforms.shadow_pass.value=C.map.texture,d.uniforms.resolution.value=C.mapSize,d.uniforms.radius.value=C.radius,n.setRenderTarget(C.mapPass),n.clear(),n.renderBufferDirect(E,null,P,d,g,null),m.uniforms.shadow_pass.value=C.mapPass.texture,m.uniforms.resolution.value=C.mapSize,m.uniforms.radius.value=C.radius,n.setRenderTarget(C.map),n.clear(),n.renderBufferDirect(E,null,P,m,g,null)}function _(C,E,P,w){let v=null,S=P.isPointLight===!0?C.customDistanceMaterial:C.customDepthMaterial;if(S!==void 0)v=S;else if(v=P.isPointLight===!0?l:a,n.localClippingEnabled&&E.clipShadows===!0&&Array.isArray(E.clippingPlanes)&&E.clippingPlanes.length!==0||E.displacementMap&&E.displacementScale!==0||E.alphaMap&&E.alphaTest>0||E.map&&E.alphaTest>0){let N=v.uuid,B=E.uuid,W=c[N];W===void 0&&(W={},c[N]=W);let H=W[B];H===void 0&&(H=v.clone(),W[B]=H,E.addEventListener("dispose",L)),v=H}if(v.visible=E.visible,v.wireframe=E.wireframe,w===Qn?v.side=E.shadowSide!==null?E.shadowSide:E.side:v.side=E.shadowSide!==null?E.shadowSide:f[E.side],v.alphaMap=E.alphaMap,v.alphaTest=E.alphaTest,v.map=E.map,v.clipShadows=E.clipShadows,v.clippingPlanes=E.clippingPlanes,v.clipIntersection=E.clipIntersection,v.displacementMap=E.displacementMap,v.displacementScale=E.displacementScale,v.displacementBias=E.displacementBias,v.wireframeLinewidth=E.wireframeLinewidth,v.linewidth=E.linewidth,P.isPointLight===!0&&v.isMeshDistanceMaterial===!0){let N=n.properties.get(v);N.light=P}return v}function b(C,E,P,w,v){if(C.visible===!1)return;if(C.layers.test(E.layers)&&(C.isMesh||C.isLine||C.isPoints)&&(C.castShadow||C.receiveShadow&&v===Qn)&&(!C.frustumCulled||i.intersectsObject(C))){C.modelViewMatrix.multiplyMatrices(P.matrixWorldInverse,C.matrixWorld);let B=t.update(C),W=C.material;if(Array.isArray(W)){let H=B.groups;for(let $=0,G=H.length;$<G;$++){let z=H[$],tt=W[z.materialIndex];if(tt&&tt.visible){let ct=_(C,tt,w,v);C.onBeforeShadow(n,C,E,P,B,ct,z),n.renderBufferDirect(P,null,B,ct,C,z),C.onAfterShadow(n,C,E,P,B,ct,z)}}}else if(W.visible){let H=_(C,W,w,v);C.onBeforeShadow(n,C,E,P,B,H,null),n.renderBufferDirect(P,null,B,H,C,null),C.onAfterShadow(n,C,E,P,B,H,null)}}let N=C.children;for(let B=0,W=N.length;B<W;B++)b(N[B],E,P,w,v)}function L(C){C.target.removeEventListener("dispose",L);for(let P in c){let w=c[P],v=C.target.uuid;v in w&&(w[v].dispose(),delete w[v])}}}var S_={[bl]:Ml,[Sl]:El,[wl]:Al,[Is]:Tl,[Ml]:bl,[El]:Sl,[Al]:wl,[Tl]:Is};function w_(n,t){function e(){let U=!1,mt=new me,j=null,nt=new me(0,0,0,0);return{setMask:function(xt){j!==xt&&!U&&(n.colorMask(xt,xt,xt,xt),j=xt)},setLocked:function(xt){U=xt},setClear:function(xt,yt,Bt,Kt,Ue){Ue===!0&&(xt*=Kt,yt*=Kt,Bt*=Kt),mt.set(xt,yt,Bt,Kt),nt.equals(mt)===!1&&(n.clearColor(xt,yt,Bt,Kt),nt.copy(mt))},reset:function(){U=!1,j=null,nt.set(-1,0,0,0)}}}function i(){let U=!1,mt=!1,j=null,nt=null,xt=null;return{setReversed:function(yt){if(mt!==yt){let Bt=t.get("EXT_clip_control");mt?Bt.clipControlEXT(Bt.LOWER_LEFT_EXT,Bt.ZERO_TO_ONE_EXT):Bt.clipControlEXT(Bt.LOWER_LEFT_EXT,Bt.NEGATIVE_ONE_TO_ONE_EXT);let Kt=xt;xt=null,this.setClear(Kt)}mt=yt},getReversed:function(){return mt},setTest:function(yt){yt?J(n.DEPTH_TEST):at(n.DEPTH_TEST)},setMask:function(yt){j!==yt&&!U&&(n.depthMask(yt),j=yt)},setFunc:function(yt){if(mt&&(yt=S_[yt]),nt!==yt){switch(yt){case bl:n.depthFunc(n.NEVER);break;case Ml:n.depthFunc(n.ALWAYS);break;case Sl:n.depthFunc(n.LESS);break;case Is:n.depthFunc(n.LEQUAL);break;case wl:n.depthFunc(n.EQUAL);break;case Tl:n.depthFunc(n.GEQUAL);break;case El:n.depthFunc(n.GREATER);break;case Al:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}nt=yt}},setLocked:function(yt){U=yt},setClear:function(yt){xt!==yt&&(mt&&(yt=1-yt),n.clearDepth(yt),xt=yt)},reset:function(){U=!1,j=null,nt=null,xt=null,mt=!1}}}function s(){let U=!1,mt=null,j=null,nt=null,xt=null,yt=null,Bt=null,Kt=null,Ue=null;return{setTest:function(se){U||(se?J(n.STENCIL_TEST):at(n.STENCIL_TEST))},setMask:function(se){mt!==se&&!U&&(n.stencilMask(se),mt=se)},setFunc:function(se,qe,fn){(j!==se||nt!==qe||xt!==fn)&&(n.stencilFunc(se,qe,fn),j=se,nt=qe,xt=fn)},setOp:function(se,qe,fn){(yt!==se||Bt!==qe||Kt!==fn)&&(n.stencilOp(se,qe,fn),yt=se,Bt=qe,Kt=fn)},setLocked:function(se){U=se},setClear:function(se){Ue!==se&&(n.clearStencil(se),Ue=se)},reset:function(){U=!1,mt=null,j=null,nt=null,xt=null,yt=null,Bt=null,Kt=null,Ue=null}}}let r=new e,o=new i,a=new s,l=new WeakMap,c=new WeakMap,h={},f={},d=new WeakMap,m=[],x=null,g=!1,p=null,u=null,M=null,_=null,b=null,L=null,C=null,E=new ee(0,0,0),P=0,w=!1,v=null,S=null,N=null,B=null,W=null,H=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),$=!1,G=0,z=n.getParameter(n.VERSION);z.indexOf("WebGL")!==-1?(G=parseFloat(/^WebGL (\d)/.exec(z)[1]),$=G>=1):z.indexOf("OpenGL ES")!==-1&&(G=parseFloat(/^OpenGL ES (\d)/.exec(z)[1]),$=G>=2);let tt=null,ct={},rt=n.getParameter(n.SCISSOR_BOX),it=n.getParameter(n.VIEWPORT),Ut=new me().fromArray(rt),I=new me().fromArray(it);function q(U,mt,j,nt){let xt=new Uint8Array(4),yt=n.createTexture();n.bindTexture(U,yt),n.texParameteri(U,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(U,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Bt=0;Bt<j;Bt++)U===n.TEXTURE_3D||U===n.TEXTURE_2D_ARRAY?n.texImage3D(mt,0,n.RGBA,1,1,nt,0,n.RGBA,n.UNSIGNED_BYTE,xt):n.texImage2D(mt+Bt,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,xt);return yt}let et={};et[n.TEXTURE_2D]=q(n.TEXTURE_2D,n.TEXTURE_2D,1),et[n.TEXTURE_CUBE_MAP]=q(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),et[n.TEXTURE_2D_ARRAY]=q(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),et[n.TEXTURE_3D]=q(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),J(n.DEPTH_TEST),o.setFunc(Is),wt(!1),Et(Bh),J(n.CULL_FACE),R(Mi);function J(U){h[U]!==!0&&(n.enable(U),h[U]=!0)}function at(U){h[U]!==!1&&(n.disable(U),h[U]=!1)}function gt(U,mt){return f[U]!==mt?(n.bindFramebuffer(U,mt),f[U]=mt,U===n.DRAW_FRAMEBUFFER&&(f[n.FRAMEBUFFER]=mt),U===n.FRAMEBUFFER&&(f[n.DRAW_FRAMEBUFFER]=mt),!0):!1}function St(U,mt){let j=m,nt=!1;if(U){j=d.get(mt),j===void 0&&(j=[],d.set(mt,j));let xt=U.textures;if(j.length!==xt.length||j[0]!==n.COLOR_ATTACHMENT0){for(let yt=0,Bt=xt.length;yt<Bt;yt++)j[yt]=n.COLOR_ATTACHMENT0+yt;j.length=xt.length,nt=!0}}else j[0]!==n.BACK&&(j[0]=n.BACK,nt=!0);nt&&n.drawBuffers(j)}function Vt(U){return x!==U?(n.useProgram(U),x=U,!0):!1}let Nt={[Gi]:n.FUNC_ADD,[Bf]:n.FUNC_SUBTRACT,[zf]:n.FUNC_REVERSE_SUBTRACT};Nt[Hf]=n.MIN,Nt[Vf]=n.MAX;let Pt={[$f]:n.ZERO,[Wf]:n.ONE,[Gf]:n.SRC_COLOR,[vl]:n.SRC_ALPHA,[Kf]:n.SRC_ALPHA_SATURATE,[qf]:n.DST_COLOR,[Zf]:n.DST_ALPHA,[Xf]:n.ONE_MINUS_SRC_COLOR,[yl]:n.ONE_MINUS_SRC_ALPHA,[jf]:n.ONE_MINUS_DST_COLOR,[Yf]:n.ONE_MINUS_DST_ALPHA,[Jf]:n.CONSTANT_COLOR,[Qf]:n.ONE_MINUS_CONSTANT_COLOR,[tp]:n.CONSTANT_ALPHA,[ep]:n.ONE_MINUS_CONSTANT_ALPHA};function R(U,mt,j,nt,xt,yt,Bt,Kt,Ue,se){if(U===Mi){g===!0&&(at(n.BLEND),g=!1);return}if(g===!1&&(J(n.BLEND),g=!0),U!==Of){if(U!==p||se!==w){if((u!==Gi||b!==Gi)&&(n.blendEquation(n.FUNC_ADD),u=Gi,b=Gi),se)switch(U){case Cs:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case br:n.blendFunc(n.ONE,n.ONE);break;case zh:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Hh:n.blendFuncSeparate(n.ZERO,n.SRC_COLOR,n.ZERO,n.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}else switch(U){case Cs:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case br:n.blendFunc(n.SRC_ALPHA,n.ONE);break;case zh:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Hh:n.blendFunc(n.ZERO,n.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}M=null,_=null,L=null,C=null,E.set(0,0,0),P=0,p=U,w=se}return}xt=xt||mt,yt=yt||j,Bt=Bt||nt,(mt!==u||xt!==b)&&(n.blendEquationSeparate(Nt[mt],Nt[xt]),u=mt,b=xt),(j!==M||nt!==_||yt!==L||Bt!==C)&&(n.blendFuncSeparate(Pt[j],Pt[nt],Pt[yt],Pt[Bt]),M=j,_=nt,L=yt,C=Bt),(Kt.equals(E)===!1||Ue!==P)&&(n.blendColor(Kt.r,Kt.g,Kt.b,Ue),E.copy(Kt),P=Ue),p=U,w=!1}function Rt(U,mt){U.side===hn?at(n.CULL_FACE):J(n.CULL_FACE);let j=U.side===Qe;mt&&(j=!j),wt(j),U.blending===Cs&&U.transparent===!1?R(Mi):R(U.blending,U.blendEquation,U.blendSrc,U.blendDst,U.blendEquationAlpha,U.blendSrcAlpha,U.blendDstAlpha,U.blendColor,U.blendAlpha,U.premultipliedAlpha),o.setFunc(U.depthFunc),o.setTest(U.depthTest),o.setMask(U.depthWrite),r.setMask(U.colorWrite);let nt=U.stencilWrite;a.setTest(nt),nt&&(a.setMask(U.stencilWriteMask),a.setFunc(U.stencilFunc,U.stencilRef,U.stencilFuncMask),a.setOp(U.stencilFail,U.stencilZFail,U.stencilZPass)),$t(U.polygonOffset,U.polygonOffsetFactor,U.polygonOffsetUnits),U.alphaToCoverage===!0?J(n.SAMPLE_ALPHA_TO_COVERAGE):at(n.SAMPLE_ALPHA_TO_COVERAGE)}function wt(U){v!==U&&(U?n.frontFace(n.CW):n.frontFace(n.CCW),v=U)}function Et(U){U!==Ff?(J(n.CULL_FACE),U!==S&&(U===Bh?n.cullFace(n.BACK):U===kf?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):at(n.CULL_FACE),S=U}function dt(U){U!==N&&($&&n.lineWidth(U),N=U)}function $t(U,mt,j){U?(J(n.POLYGON_OFFSET_FILL),(B!==mt||W!==j)&&(n.polygonOffset(mt,j),B=mt,W=j)):at(n.POLYGON_OFFSET_FILL)}function At(U){U?J(n.SCISSOR_TEST):at(n.SCISSOR_TEST)}function A(U){U===void 0&&(U=n.TEXTURE0+H-1),tt!==U&&(n.activeTexture(U),tt=U)}function y(U,mt,j){j===void 0&&(tt===null?j=n.TEXTURE0+H-1:j=tt);let nt=ct[j];nt===void 0&&(nt={type:void 0,texture:void 0},ct[j]=nt),(nt.type!==U||nt.texture!==mt)&&(tt!==j&&(n.activeTexture(j),tt=j),n.bindTexture(U,mt||et[U]),nt.type=U,nt.texture=mt)}function V(){let U=ct[tt];U!==void 0&&U.type!==void 0&&(n.bindTexture(U.type,null),U.type=void 0,U.texture=void 0)}function Q(){try{n.compressedTexImage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function st(){try{n.compressedTexImage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function K(){try{n.texSubImage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Ct(){try{n.texSubImage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function pt(){try{n.compressedTexSubImage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function vt(){try{n.compressedTexSubImage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Zt(){try{n.texStorage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function ot(){try{n.texStorage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function ft(){try{n.texImage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function kt(){try{n.texImage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Ot(U){Ut.equals(U)===!1&&(n.scissor(U.x,U.y,U.z,U.w),Ut.copy(U))}function Tt(U){I.equals(U)===!1&&(n.viewport(U.x,U.y,U.z,U.w),I.copy(U))}function Yt(U,mt){let j=c.get(mt);j===void 0&&(j=new WeakMap,c.set(mt,j));let nt=j.get(U);nt===void 0&&(nt=n.getUniformBlockIndex(mt,U.name),j.set(U,nt))}function Gt(U,mt){let nt=c.get(mt).get(U);l.get(mt)!==nt&&(n.uniformBlockBinding(mt,nt,U.__bindingPointIndex),l.set(mt,nt))}function ne(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),o.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),h={},tt=null,ct={},f={},d=new WeakMap,m=[],x=null,g=!1,p=null,u=null,M=null,_=null,b=null,L=null,C=null,E=new ee(0,0,0),P=0,w=!1,v=null,S=null,N=null,B=null,W=null,Ut.set(0,0,n.canvas.width,n.canvas.height),I.set(0,0,n.canvas.width,n.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:J,disable:at,bindFramebuffer:gt,drawBuffers:St,useProgram:Vt,setBlending:R,setMaterial:Rt,setFlipSided:wt,setCullFace:Et,setLineWidth:dt,setPolygonOffset:$t,setScissorTest:At,activeTexture:A,bindTexture:y,unbindTexture:V,compressedTexImage2D:Q,compressedTexImage3D:st,texImage2D:ft,texImage3D:kt,updateUBOMapping:Yt,uniformBlockBinding:Gt,texStorage2D:Zt,texStorage3D:ot,texSubImage2D:K,texSubImage3D:Ct,compressedTexSubImage2D:pt,compressedTexSubImage3D:vt,scissor:Ot,viewport:Tt,reset:ne}}function ku(n,t,e,i){let s=T_(i);switch(e){case ed:return n*t;case id:return n*t;case sd:return n*t*2;case rd:return n*t/s.components*s.byteLength;case Hc:return n*t/s.components*s.byteLength;case od:return n*t*2/s.components*s.byteLength;case Vc:return n*t*2/s.components*s.byteLength;case nd:return n*t*3/s.components*s.byteLength;case En:return n*t*4/s.components*s.byteLength;case $c:return n*t*4/s.components*s.byteLength;case To:case Eo:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case Ao:case Co:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Il:case Ul:return Math.max(n,16)*Math.max(t,8)/4;case Ll:case Dl:return Math.max(n,8)*Math.max(t,8)/2;case Nl:case Fl:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case kl:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Ol:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Bl:return Math.floor((n+4)/5)*Math.floor((t+3)/4)*16;case zl:return Math.floor((n+4)/5)*Math.floor((t+4)/5)*16;case Hl:return Math.floor((n+5)/6)*Math.floor((t+4)/5)*16;case Vl:return Math.floor((n+5)/6)*Math.floor((t+5)/6)*16;case $l:return Math.floor((n+7)/8)*Math.floor((t+4)/5)*16;case Wl:return Math.floor((n+7)/8)*Math.floor((t+5)/6)*16;case Gl:return Math.floor((n+7)/8)*Math.floor((t+7)/8)*16;case Xl:return Math.floor((n+9)/10)*Math.floor((t+4)/5)*16;case Zl:return Math.floor((n+9)/10)*Math.floor((t+5)/6)*16;case Yl:return Math.floor((n+9)/10)*Math.floor((t+7)/8)*16;case ql:return Math.floor((n+9)/10)*Math.floor((t+9)/10)*16;case jl:return Math.floor((n+11)/12)*Math.floor((t+9)/10)*16;case Kl:return Math.floor((n+11)/12)*Math.floor((t+11)/12)*16;case Ro:case Jl:case Ql:return Math.ceil(n/4)*Math.ceil(t/4)*16;case ad:case tc:return Math.ceil(n/4)*Math.ceil(t/4)*8;case ec:case nc:return Math.ceil(n/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function T_(n){switch(n){case si:case Ju:return{byteLength:1,components:1};case Mr:case Qu:case Pr:return{byteLength:2,components:1};case Bc:case zc:return{byteLength:2,components:4};case qi:case Oc:case ti:return{byteLength:4,components:1};case td:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}function E_(n,t,e,i,s,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Wt,h=new WeakMap,f,d=new WeakMap,m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function x(A,y){return m?new OffscreenCanvas(A,y):Io("canvas")}function g(A,y,V){let Q=1,st=At(A);if((st.width>V||st.height>V)&&(Q=V/Math.max(st.width,st.height)),Q<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){let K=Math.floor(Q*st.width),Ct=Math.floor(Q*st.height);f===void 0&&(f=x(K,Ct));let pt=y?x(K,Ct):f;return pt.width=K,pt.height=Ct,pt.getContext("2d").drawImage(A,0,0,K,Ct),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+st.width+"x"+st.height+") to ("+K+"x"+Ct+")."),pt}else return"data"in A&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+st.width+"x"+st.height+")."),A;return A}function p(A){return A.generateMipmaps}function u(A){n.generateMipmap(A)}function M(A){return A.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?n.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function _(A,y,V,Q,st=!1){if(A!==null){if(n[A]!==void 0)return n[A];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let K=y;if(y===n.RED&&(V===n.FLOAT&&(K=n.R32F),V===n.HALF_FLOAT&&(K=n.R16F),V===n.UNSIGNED_BYTE&&(K=n.R8)),y===n.RED_INTEGER&&(V===n.UNSIGNED_BYTE&&(K=n.R8UI),V===n.UNSIGNED_SHORT&&(K=n.R16UI),V===n.UNSIGNED_INT&&(K=n.R32UI),V===n.BYTE&&(K=n.R8I),V===n.SHORT&&(K=n.R16I),V===n.INT&&(K=n.R32I)),y===n.RG&&(V===n.FLOAT&&(K=n.RG32F),V===n.HALF_FLOAT&&(K=n.RG16F),V===n.UNSIGNED_BYTE&&(K=n.RG8)),y===n.RG_INTEGER&&(V===n.UNSIGNED_BYTE&&(K=n.RG8UI),V===n.UNSIGNED_SHORT&&(K=n.RG16UI),V===n.UNSIGNED_INT&&(K=n.RG32UI),V===n.BYTE&&(K=n.RG8I),V===n.SHORT&&(K=n.RG16I),V===n.INT&&(K=n.RG32I)),y===n.RGB_INTEGER&&(V===n.UNSIGNED_BYTE&&(K=n.RGB8UI),V===n.UNSIGNED_SHORT&&(K=n.RGB16UI),V===n.UNSIGNED_INT&&(K=n.RGB32UI),V===n.BYTE&&(K=n.RGB8I),V===n.SHORT&&(K=n.RGB16I),V===n.INT&&(K=n.RGB32I)),y===n.RGBA_INTEGER&&(V===n.UNSIGNED_BYTE&&(K=n.RGBA8UI),V===n.UNSIGNED_SHORT&&(K=n.RGBA16UI),V===n.UNSIGNED_INT&&(K=n.RGBA32UI),V===n.BYTE&&(K=n.RGBA8I),V===n.SHORT&&(K=n.RGBA16I),V===n.INT&&(K=n.RGBA32I)),y===n.RGB&&V===n.UNSIGNED_INT_5_9_9_9_REV&&(K=n.RGB9_E5),y===n.RGBA){let Ct=st?ea:ie.getTransfer(Q);V===n.FLOAT&&(K=n.RGBA32F),V===n.HALF_FLOAT&&(K=n.RGBA16F),V===n.UNSIGNED_BYTE&&(K=Ct===pe?n.SRGB8_ALPHA8:n.RGBA8),V===n.UNSIGNED_SHORT_4_4_4_4&&(K=n.RGBA4),V===n.UNSIGNED_SHORT_5_5_5_1&&(K=n.RGB5_A1)}return(K===n.R16F||K===n.R32F||K===n.RG16F||K===n.RG32F||K===n.RGBA16F||K===n.RGBA32F)&&t.get("EXT_color_buffer_float"),K}function b(A,y){let V;return A?y===null||y===qi||y===Fs?V=n.DEPTH24_STENCIL8:y===ti?V=n.DEPTH32F_STENCIL8:y===Mr&&(V=n.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):y===null||y===qi||y===Fs?V=n.DEPTH_COMPONENT24:y===ti?V=n.DEPTH_COMPONENT32F:y===Mr&&(V=n.DEPTH_COMPONENT16),V}function L(A,y){return p(A)===!0||A.isFramebufferTexture&&A.minFilter!==An&&A.minFilter!==kn?Math.log2(Math.max(y.width,y.height))+1:A.mipmaps!==void 0&&A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?y.mipmaps.length:1}function C(A){let y=A.target;y.removeEventListener("dispose",C),P(y),y.isVideoTexture&&h.delete(y)}function E(A){let y=A.target;y.removeEventListener("dispose",E),v(y)}function P(A){let y=i.get(A);if(y.__webglInit===void 0)return;let V=A.source,Q=d.get(V);if(Q){let st=Q[y.__cacheKey];st.usedTimes--,st.usedTimes===0&&w(A),Object.keys(Q).length===0&&d.delete(V)}i.remove(A)}function w(A){let y=i.get(A);n.deleteTexture(y.__webglTexture);let V=A.source,Q=d.get(V);delete Q[y.__cacheKey],o.memory.textures--}function v(A){let y=i.get(A);if(A.depthTexture&&(A.depthTexture.dispose(),i.remove(A.depthTexture)),A.isWebGLCubeRenderTarget)for(let Q=0;Q<6;Q++){if(Array.isArray(y.__webglFramebuffer[Q]))for(let st=0;st<y.__webglFramebuffer[Q].length;st++)n.deleteFramebuffer(y.__webglFramebuffer[Q][st]);else n.deleteFramebuffer(y.__webglFramebuffer[Q]);y.__webglDepthbuffer&&n.deleteRenderbuffer(y.__webglDepthbuffer[Q])}else{if(Array.isArray(y.__webglFramebuffer))for(let Q=0;Q<y.__webglFramebuffer.length;Q++)n.deleteFramebuffer(y.__webglFramebuffer[Q]);else n.deleteFramebuffer(y.__webglFramebuffer);if(y.__webglDepthbuffer&&n.deleteRenderbuffer(y.__webglDepthbuffer),y.__webglMultisampledFramebuffer&&n.deleteFramebuffer(y.__webglMultisampledFramebuffer),y.__webglColorRenderbuffer)for(let Q=0;Q<y.__webglColorRenderbuffer.length;Q++)y.__webglColorRenderbuffer[Q]&&n.deleteRenderbuffer(y.__webglColorRenderbuffer[Q]);y.__webglDepthRenderbuffer&&n.deleteRenderbuffer(y.__webglDepthRenderbuffer)}let V=A.textures;for(let Q=0,st=V.length;Q<st;Q++){let K=i.get(V[Q]);K.__webglTexture&&(n.deleteTexture(K.__webglTexture),o.memory.textures--),i.remove(V[Q])}i.remove(A)}let S=0;function N(){S=0}function B(){let A=S;return A>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+A+" texture units while this GPU supports only "+s.maxTextures),S+=1,A}function W(A){let y=[];return y.push(A.wrapS),y.push(A.wrapT),y.push(A.wrapR||0),y.push(A.magFilter),y.push(A.minFilter),y.push(A.anisotropy),y.push(A.internalFormat),y.push(A.format),y.push(A.type),y.push(A.generateMipmaps),y.push(A.premultiplyAlpha),y.push(A.flipY),y.push(A.unpackAlignment),y.push(A.colorSpace),y.join()}function H(A,y){let V=i.get(A);if(A.isVideoTexture&&dt(A),A.isRenderTargetTexture===!1&&A.version>0&&V.__version!==A.version){let Q=A.image;if(Q===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Q.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{I(V,A,y);return}}e.bindTexture(n.TEXTURE_2D,V.__webglTexture,n.TEXTURE0+y)}function $(A,y){let V=i.get(A);if(A.version>0&&V.__version!==A.version){I(V,A,y);return}e.bindTexture(n.TEXTURE_2D_ARRAY,V.__webglTexture,n.TEXTURE0+y)}function G(A,y){let V=i.get(A);if(A.version>0&&V.__version!==A.version){I(V,A,y);return}e.bindTexture(n.TEXTURE_3D,V.__webglTexture,n.TEXTURE0+y)}function z(A,y){let V=i.get(A);if(A.version>0&&V.__version!==A.version){q(V,A,y);return}e.bindTexture(n.TEXTURE_CUBE_MAP,V.__webglTexture,n.TEXTURE0+y)}let tt={[Ns]:n.REPEAT,[Zi]:n.CLAMP_TO_EDGE,[Pl]:n.MIRRORED_REPEAT},ct={[An]:n.NEAREST,[hp]:n.NEAREST_MIPMAP_NEAREST,[Kr]:n.NEAREST_MIPMAP_LINEAR,[kn]:n.LINEAR,[Ha]:n.LINEAR_MIPMAP_NEAREST,[Yi]:n.LINEAR_MIPMAP_LINEAR},rt={[pp]:n.NEVER,[yp]:n.ALWAYS,[mp]:n.LESS,[cd]:n.LEQUAL,[gp]:n.EQUAL,[vp]:n.GEQUAL,[xp]:n.GREATER,[_p]:n.NOTEQUAL};function it(A,y){if(y.type===ti&&t.has("OES_texture_float_linear")===!1&&(y.magFilter===kn||y.magFilter===Ha||y.magFilter===Kr||y.magFilter===Yi||y.minFilter===kn||y.minFilter===Ha||y.minFilter===Kr||y.minFilter===Yi)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(A,n.TEXTURE_WRAP_S,tt[y.wrapS]),n.texParameteri(A,n.TEXTURE_WRAP_T,tt[y.wrapT]),(A===n.TEXTURE_3D||A===n.TEXTURE_2D_ARRAY)&&n.texParameteri(A,n.TEXTURE_WRAP_R,tt[y.wrapR]),n.texParameteri(A,n.TEXTURE_MAG_FILTER,ct[y.magFilter]),n.texParameteri(A,n.TEXTURE_MIN_FILTER,ct[y.minFilter]),y.compareFunction&&(n.texParameteri(A,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(A,n.TEXTURE_COMPARE_FUNC,rt[y.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(y.magFilter===An||y.minFilter!==Kr&&y.minFilter!==Yi||y.type===ti&&t.has("OES_texture_float_linear")===!1)return;if(y.anisotropy>1||i.get(y).__currentAnisotropy){let V=t.get("EXT_texture_filter_anisotropic");n.texParameterf(A,V.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(y.anisotropy,s.getMaxAnisotropy())),i.get(y).__currentAnisotropy=y.anisotropy}}}function Ut(A,y){let V=!1;A.__webglInit===void 0&&(A.__webglInit=!0,y.addEventListener("dispose",C));let Q=y.source,st=d.get(Q);st===void 0&&(st={},d.set(Q,st));let K=W(y);if(K!==A.__cacheKey){st[K]===void 0&&(st[K]={texture:n.createTexture(),usedTimes:0},o.memory.textures++,V=!0),st[K].usedTimes++;let Ct=st[A.__cacheKey];Ct!==void 0&&(st[A.__cacheKey].usedTimes--,Ct.usedTimes===0&&w(y)),A.__cacheKey=K,A.__webglTexture=st[K].texture}return V}function I(A,y,V){let Q=n.TEXTURE_2D;(y.isDataArrayTexture||y.isCompressedArrayTexture)&&(Q=n.TEXTURE_2D_ARRAY),y.isData3DTexture&&(Q=n.TEXTURE_3D);let st=Ut(A,y),K=y.source;e.bindTexture(Q,A.__webglTexture,n.TEXTURE0+V);let Ct=i.get(K);if(K.version!==Ct.__version||st===!0){e.activeTexture(n.TEXTURE0+V);let pt=ie.getPrimaries(ie.workingColorSpace),vt=y.colorSpace===yi?null:ie.getPrimaries(y.colorSpace),Zt=y.colorSpace===yi||pt===vt?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,y.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,y.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Zt);let ot=g(y.image,!1,s.maxTextureSize);ot=$t(y,ot);let ft=r.convert(y.format,y.colorSpace),kt=r.convert(y.type),Ot=_(y.internalFormat,ft,kt,y.colorSpace,y.isVideoTexture);it(Q,y);let Tt,Yt=y.mipmaps,Gt=y.isVideoTexture!==!0,ne=Ct.__version===void 0||st===!0,U=K.dataReady,mt=L(y,ot);if(y.isDepthTexture)Ot=b(y.format===ks,y.type),ne&&(Gt?e.texStorage2D(n.TEXTURE_2D,1,Ot,ot.width,ot.height):e.texImage2D(n.TEXTURE_2D,0,Ot,ot.width,ot.height,0,ft,kt,null));else if(y.isDataTexture)if(Yt.length>0){Gt&&ne&&e.texStorage2D(n.TEXTURE_2D,mt,Ot,Yt[0].width,Yt[0].height);for(let j=0,nt=Yt.length;j<nt;j++)Tt=Yt[j],Gt?U&&e.texSubImage2D(n.TEXTURE_2D,j,0,0,Tt.width,Tt.height,ft,kt,Tt.data):e.texImage2D(n.TEXTURE_2D,j,Ot,Tt.width,Tt.height,0,ft,kt,Tt.data);y.generateMipmaps=!1}else Gt?(ne&&e.texStorage2D(n.TEXTURE_2D,mt,Ot,ot.width,ot.height),U&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,ot.width,ot.height,ft,kt,ot.data)):e.texImage2D(n.TEXTURE_2D,0,Ot,ot.width,ot.height,0,ft,kt,ot.data);else if(y.isCompressedTexture)if(y.isCompressedArrayTexture){Gt&&ne&&e.texStorage3D(n.TEXTURE_2D_ARRAY,mt,Ot,Yt[0].width,Yt[0].height,ot.depth);for(let j=0,nt=Yt.length;j<nt;j++)if(Tt=Yt[j],y.format!==En)if(ft!==null)if(Gt){if(U)if(y.layerUpdates.size>0){let xt=ku(Tt.width,Tt.height,y.format,y.type);for(let yt of y.layerUpdates){let Bt=Tt.data.subarray(yt*xt/Tt.data.BYTES_PER_ELEMENT,(yt+1)*xt/Tt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,j,0,0,yt,Tt.width,Tt.height,1,ft,Bt)}y.clearLayerUpdates()}else e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,j,0,0,0,Tt.width,Tt.height,ot.depth,ft,Tt.data)}else e.compressedTexImage3D(n.TEXTURE_2D_ARRAY,j,Ot,Tt.width,Tt.height,ot.depth,0,Tt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Gt?U&&e.texSubImage3D(n.TEXTURE_2D_ARRAY,j,0,0,0,Tt.width,Tt.height,ot.depth,ft,kt,Tt.data):e.texImage3D(n.TEXTURE_2D_ARRAY,j,Ot,Tt.width,Tt.height,ot.depth,0,ft,kt,Tt.data)}else{Gt&&ne&&e.texStorage2D(n.TEXTURE_2D,mt,Ot,Yt[0].width,Yt[0].height);for(let j=0,nt=Yt.length;j<nt;j++)Tt=Yt[j],y.format!==En?ft!==null?Gt?U&&e.compressedTexSubImage2D(n.TEXTURE_2D,j,0,0,Tt.width,Tt.height,ft,Tt.data):e.compressedTexImage2D(n.TEXTURE_2D,j,Ot,Tt.width,Tt.height,0,Tt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Gt?U&&e.texSubImage2D(n.TEXTURE_2D,j,0,0,Tt.width,Tt.height,ft,kt,Tt.data):e.texImage2D(n.TEXTURE_2D,j,Ot,Tt.width,Tt.height,0,ft,kt,Tt.data)}else if(y.isDataArrayTexture)if(Gt){if(ne&&e.texStorage3D(n.TEXTURE_2D_ARRAY,mt,Ot,ot.width,ot.height,ot.depth),U)if(y.layerUpdates.size>0){let j=ku(ot.width,ot.height,y.format,y.type);for(let nt of y.layerUpdates){let xt=ot.data.subarray(nt*j/ot.data.BYTES_PER_ELEMENT,(nt+1)*j/ot.data.BYTES_PER_ELEMENT);e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,nt,ot.width,ot.height,1,ft,kt,xt)}y.clearLayerUpdates()}else e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,ot.width,ot.height,ot.depth,ft,kt,ot.data)}else e.texImage3D(n.TEXTURE_2D_ARRAY,0,Ot,ot.width,ot.height,ot.depth,0,ft,kt,ot.data);else if(y.isData3DTexture)Gt?(ne&&e.texStorage3D(n.TEXTURE_3D,mt,Ot,ot.width,ot.height,ot.depth),U&&e.texSubImage3D(n.TEXTURE_3D,0,0,0,0,ot.width,ot.height,ot.depth,ft,kt,ot.data)):e.texImage3D(n.TEXTURE_3D,0,Ot,ot.width,ot.height,ot.depth,0,ft,kt,ot.data);else if(y.isFramebufferTexture){if(ne)if(Gt)e.texStorage2D(n.TEXTURE_2D,mt,Ot,ot.width,ot.height);else{let j=ot.width,nt=ot.height;for(let xt=0;xt<mt;xt++)e.texImage2D(n.TEXTURE_2D,xt,Ot,j,nt,0,ft,kt,null),j>>=1,nt>>=1}}else if(Yt.length>0){if(Gt&&ne){let j=At(Yt[0]);e.texStorage2D(n.TEXTURE_2D,mt,Ot,j.width,j.height)}for(let j=0,nt=Yt.length;j<nt;j++)Tt=Yt[j],Gt?U&&e.texSubImage2D(n.TEXTURE_2D,j,0,0,ft,kt,Tt):e.texImage2D(n.TEXTURE_2D,j,Ot,ft,kt,Tt);y.generateMipmaps=!1}else if(Gt){if(ne){let j=At(ot);e.texStorage2D(n.TEXTURE_2D,mt,Ot,j.width,j.height)}U&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,ft,kt,ot)}else e.texImage2D(n.TEXTURE_2D,0,Ot,ft,kt,ot);p(y)&&u(Q),Ct.__version=K.version,y.onUpdate&&y.onUpdate(y)}A.__version=y.version}function q(A,y,V){if(y.image.length!==6)return;let Q=Ut(A,y),st=y.source;e.bindTexture(n.TEXTURE_CUBE_MAP,A.__webglTexture,n.TEXTURE0+V);let K=i.get(st);if(st.version!==K.__version||Q===!0){e.activeTexture(n.TEXTURE0+V);let Ct=ie.getPrimaries(ie.workingColorSpace),pt=y.colorSpace===yi?null:ie.getPrimaries(y.colorSpace),vt=y.colorSpace===yi||Ct===pt?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,y.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,y.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,vt);let Zt=y.isCompressedTexture||y.image[0].isCompressedTexture,ot=y.image[0]&&y.image[0].isDataTexture,ft=[];for(let nt=0;nt<6;nt++)!Zt&&!ot?ft[nt]=g(y.image[nt],!0,s.maxCubemapSize):ft[nt]=ot?y.image[nt].image:y.image[nt],ft[nt]=$t(y,ft[nt]);let kt=ft[0],Ot=r.convert(y.format,y.colorSpace),Tt=r.convert(y.type),Yt=_(y.internalFormat,Ot,Tt,y.colorSpace),Gt=y.isVideoTexture!==!0,ne=K.__version===void 0||Q===!0,U=st.dataReady,mt=L(y,kt);it(n.TEXTURE_CUBE_MAP,y);let j;if(Zt){Gt&&ne&&e.texStorage2D(n.TEXTURE_CUBE_MAP,mt,Yt,kt.width,kt.height);for(let nt=0;nt<6;nt++){j=ft[nt].mipmaps;for(let xt=0;xt<j.length;xt++){let yt=j[xt];y.format!==En?Ot!==null?Gt?U&&e.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+nt,xt,0,0,yt.width,yt.height,Ot,yt.data):e.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+nt,xt,Yt,yt.width,yt.height,0,yt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Gt?U&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+nt,xt,0,0,yt.width,yt.height,Ot,Tt,yt.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+nt,xt,Yt,yt.width,yt.height,0,Ot,Tt,yt.data)}}}else{if(j=y.mipmaps,Gt&&ne){j.length>0&&mt++;let nt=At(ft[0]);e.texStorage2D(n.TEXTURE_CUBE_MAP,mt,Yt,nt.width,nt.height)}for(let nt=0;nt<6;nt++)if(ot){Gt?U&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+nt,0,0,0,ft[nt].width,ft[nt].height,Ot,Tt,ft[nt].data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+nt,0,Yt,ft[nt].width,ft[nt].height,0,Ot,Tt,ft[nt].data);for(let xt=0;xt<j.length;xt++){let Bt=j[xt].image[nt].image;Gt?U&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+nt,xt+1,0,0,Bt.width,Bt.height,Ot,Tt,Bt.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+nt,xt+1,Yt,Bt.width,Bt.height,0,Ot,Tt,Bt.data)}}else{Gt?U&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+nt,0,0,0,Ot,Tt,ft[nt]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+nt,0,Yt,Ot,Tt,ft[nt]);for(let xt=0;xt<j.length;xt++){let yt=j[xt];Gt?U&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+nt,xt+1,0,0,Ot,Tt,yt.image[nt]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+nt,xt+1,Yt,Ot,Tt,yt.image[nt])}}}p(y)&&u(n.TEXTURE_CUBE_MAP),K.__version=st.version,y.onUpdate&&y.onUpdate(y)}A.__version=y.version}function et(A,y,V,Q,st,K){let Ct=r.convert(V.format,V.colorSpace),pt=r.convert(V.type),vt=_(V.internalFormat,Ct,pt,V.colorSpace),Zt=i.get(y),ot=i.get(V);if(ot.__renderTarget=y,!Zt.__hasExternalTextures){let ft=Math.max(1,y.width>>K),kt=Math.max(1,y.height>>K);st===n.TEXTURE_3D||st===n.TEXTURE_2D_ARRAY?e.texImage3D(st,K,vt,ft,kt,y.depth,0,Ct,pt,null):e.texImage2D(st,K,vt,ft,kt,0,Ct,pt,null)}e.bindFramebuffer(n.FRAMEBUFFER,A),Et(y)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,Q,st,ot.__webglTexture,0,wt(y)):(st===n.TEXTURE_2D||st>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&st<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,Q,st,ot.__webglTexture,K),e.bindFramebuffer(n.FRAMEBUFFER,null)}function J(A,y,V){if(n.bindRenderbuffer(n.RENDERBUFFER,A),y.depthBuffer){let Q=y.depthTexture,st=Q&&Q.isDepthTexture?Q.type:null,K=b(y.stencilBuffer,st),Ct=y.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,pt=wt(y);Et(y)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,pt,K,y.width,y.height):V?n.renderbufferStorageMultisample(n.RENDERBUFFER,pt,K,y.width,y.height):n.renderbufferStorage(n.RENDERBUFFER,K,y.width,y.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,Ct,n.RENDERBUFFER,A)}else{let Q=y.textures;for(let st=0;st<Q.length;st++){let K=Q[st],Ct=r.convert(K.format,K.colorSpace),pt=r.convert(K.type),vt=_(K.internalFormat,Ct,pt,K.colorSpace),Zt=wt(y);V&&Et(y)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,Zt,vt,y.width,y.height):Et(y)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Zt,vt,y.width,y.height):n.renderbufferStorage(n.RENDERBUFFER,vt,y.width,y.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function at(A,y){if(y&&y.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(n.FRAMEBUFFER,A),!(y.depthTexture&&y.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let Q=i.get(y.depthTexture);Q.__renderTarget=y,(!Q.__webglTexture||y.depthTexture.image.width!==y.width||y.depthTexture.image.height!==y.height)&&(y.depthTexture.image.width=y.width,y.depthTexture.image.height=y.height,y.depthTexture.needsUpdate=!0),H(y.depthTexture,0);let st=Q.__webglTexture,K=wt(y);if(y.depthTexture.format===Rs)Et(y)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,st,0,K):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,st,0);else if(y.depthTexture.format===ks)Et(y)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,st,0,K):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,st,0);else throw new Error("Unknown depthTexture format")}function gt(A){let y=i.get(A),V=A.isWebGLCubeRenderTarget===!0;if(y.__boundDepthTexture!==A.depthTexture){let Q=A.depthTexture;if(y.__depthDisposeCallback&&y.__depthDisposeCallback(),Q){let st=()=>{delete y.__boundDepthTexture,delete y.__depthDisposeCallback,Q.removeEventListener("dispose",st)};Q.addEventListener("dispose",st),y.__depthDisposeCallback=st}y.__boundDepthTexture=Q}if(A.depthTexture&&!y.__autoAllocateDepthBuffer){if(V)throw new Error("target.depthTexture not supported in Cube render targets");at(y.__webglFramebuffer,A)}else if(V){y.__webglDepthbuffer=[];for(let Q=0;Q<6;Q++)if(e.bindFramebuffer(n.FRAMEBUFFER,y.__webglFramebuffer[Q]),y.__webglDepthbuffer[Q]===void 0)y.__webglDepthbuffer[Q]=n.createRenderbuffer(),J(y.__webglDepthbuffer[Q],A,!1);else{let st=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,K=y.__webglDepthbuffer[Q];n.bindRenderbuffer(n.RENDERBUFFER,K),n.framebufferRenderbuffer(n.FRAMEBUFFER,st,n.RENDERBUFFER,K)}}else if(e.bindFramebuffer(n.FRAMEBUFFER,y.__webglFramebuffer),y.__webglDepthbuffer===void 0)y.__webglDepthbuffer=n.createRenderbuffer(),J(y.__webglDepthbuffer,A,!1);else{let Q=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,st=y.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,st),n.framebufferRenderbuffer(n.FRAMEBUFFER,Q,n.RENDERBUFFER,st)}e.bindFramebuffer(n.FRAMEBUFFER,null)}function St(A,y,V){let Q=i.get(A);y!==void 0&&et(Q.__webglFramebuffer,A,A.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),V!==void 0&&gt(A)}function Vt(A){let y=A.texture,V=i.get(A),Q=i.get(y);A.addEventListener("dispose",E);let st=A.textures,K=A.isWebGLCubeRenderTarget===!0,Ct=st.length>1;if(Ct||(Q.__webglTexture===void 0&&(Q.__webglTexture=n.createTexture()),Q.__version=y.version,o.memory.textures++),K){V.__webglFramebuffer=[];for(let pt=0;pt<6;pt++)if(y.mipmaps&&y.mipmaps.length>0){V.__webglFramebuffer[pt]=[];for(let vt=0;vt<y.mipmaps.length;vt++)V.__webglFramebuffer[pt][vt]=n.createFramebuffer()}else V.__webglFramebuffer[pt]=n.createFramebuffer()}else{if(y.mipmaps&&y.mipmaps.length>0){V.__webglFramebuffer=[];for(let pt=0;pt<y.mipmaps.length;pt++)V.__webglFramebuffer[pt]=n.createFramebuffer()}else V.__webglFramebuffer=n.createFramebuffer();if(Ct)for(let pt=0,vt=st.length;pt<vt;pt++){let Zt=i.get(st[pt]);Zt.__webglTexture===void 0&&(Zt.__webglTexture=n.createTexture(),o.memory.textures++)}if(A.samples>0&&Et(A)===!1){V.__webglMultisampledFramebuffer=n.createFramebuffer(),V.__webglColorRenderbuffer=[],e.bindFramebuffer(n.FRAMEBUFFER,V.__webglMultisampledFramebuffer);for(let pt=0;pt<st.length;pt++){let vt=st[pt];V.__webglColorRenderbuffer[pt]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,V.__webglColorRenderbuffer[pt]);let Zt=r.convert(vt.format,vt.colorSpace),ot=r.convert(vt.type),ft=_(vt.internalFormat,Zt,ot,vt.colorSpace,A.isXRRenderTarget===!0),kt=wt(A);n.renderbufferStorageMultisample(n.RENDERBUFFER,kt,ft,A.width,A.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+pt,n.RENDERBUFFER,V.__webglColorRenderbuffer[pt])}n.bindRenderbuffer(n.RENDERBUFFER,null),A.depthBuffer&&(V.__webglDepthRenderbuffer=n.createRenderbuffer(),J(V.__webglDepthRenderbuffer,A,!0)),e.bindFramebuffer(n.FRAMEBUFFER,null)}}if(K){e.bindTexture(n.TEXTURE_CUBE_MAP,Q.__webglTexture),it(n.TEXTURE_CUBE_MAP,y);for(let pt=0;pt<6;pt++)if(y.mipmaps&&y.mipmaps.length>0)for(let vt=0;vt<y.mipmaps.length;vt++)et(V.__webglFramebuffer[pt][vt],A,y,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+pt,vt);else et(V.__webglFramebuffer[pt],A,y,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+pt,0);p(y)&&u(n.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(Ct){for(let pt=0,vt=st.length;pt<vt;pt++){let Zt=st[pt],ot=i.get(Zt);e.bindTexture(n.TEXTURE_2D,ot.__webglTexture),it(n.TEXTURE_2D,Zt),et(V.__webglFramebuffer,A,Zt,n.COLOR_ATTACHMENT0+pt,n.TEXTURE_2D,0),p(Zt)&&u(n.TEXTURE_2D)}e.unbindTexture()}else{let pt=n.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(pt=A.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(pt,Q.__webglTexture),it(pt,y),y.mipmaps&&y.mipmaps.length>0)for(let vt=0;vt<y.mipmaps.length;vt++)et(V.__webglFramebuffer[vt],A,y,n.COLOR_ATTACHMENT0,pt,vt);else et(V.__webglFramebuffer,A,y,n.COLOR_ATTACHMENT0,pt,0);p(y)&&u(pt),e.unbindTexture()}A.depthBuffer&&gt(A)}function Nt(A){let y=A.textures;for(let V=0,Q=y.length;V<Q;V++){let st=y[V];if(p(st)){let K=M(A),Ct=i.get(st).__webglTexture;e.bindTexture(K,Ct),u(K),e.unbindTexture()}}}let Pt=[],R=[];function Rt(A){if(A.samples>0){if(Et(A)===!1){let y=A.textures,V=A.width,Q=A.height,st=n.COLOR_BUFFER_BIT,K=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Ct=i.get(A),pt=y.length>1;if(pt)for(let vt=0;vt<y.length;vt++)e.bindFramebuffer(n.FRAMEBUFFER,Ct.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+vt,n.RENDERBUFFER,null),e.bindFramebuffer(n.FRAMEBUFFER,Ct.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+vt,n.TEXTURE_2D,null,0);e.bindFramebuffer(n.READ_FRAMEBUFFER,Ct.__webglMultisampledFramebuffer),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ct.__webglFramebuffer);for(let vt=0;vt<y.length;vt++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(st|=n.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(st|=n.STENCIL_BUFFER_BIT)),pt){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,Ct.__webglColorRenderbuffer[vt]);let Zt=i.get(y[vt]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Zt,0)}n.blitFramebuffer(0,0,V,Q,0,0,V,Q,st,n.NEAREST),l===!0&&(Pt.length=0,R.length=0,Pt.push(n.COLOR_ATTACHMENT0+vt),A.depthBuffer&&A.resolveDepthBuffer===!1&&(Pt.push(K),R.push(K),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,R)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,Pt))}if(e.bindFramebuffer(n.READ_FRAMEBUFFER,null),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),pt)for(let vt=0;vt<y.length;vt++){e.bindFramebuffer(n.FRAMEBUFFER,Ct.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+vt,n.RENDERBUFFER,Ct.__webglColorRenderbuffer[vt]);let Zt=i.get(y[vt]).__webglTexture;e.bindFramebuffer(n.FRAMEBUFFER,Ct.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+vt,n.TEXTURE_2D,Zt,0)}e.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ct.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.resolveDepthBuffer===!1&&l){let y=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[y])}}}function wt(A){return Math.min(s.maxSamples,A.samples)}function Et(A){let y=i.get(A);return A.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&y.__useRenderToTexture!==!1}function dt(A){let y=o.render.frame;h.get(A)!==y&&(h.set(A,y),A.update())}function $t(A,y){let V=A.colorSpace,Q=A.format,st=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||V!==$s&&V!==yi&&(ie.getTransfer(V)===pe?(Q!==En||st!==si)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",V)),y}function At(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(c.width=A.naturalWidth||A.width,c.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(c.width=A.displayWidth,c.height=A.displayHeight):(c.width=A.width,c.height=A.height),c}this.allocateTextureUnit=B,this.resetTextureUnits=N,this.setTexture2D=H,this.setTexture2DArray=$,this.setTexture3D=G,this.setTextureCube=z,this.rebindTextures=St,this.setupRenderTarget=Vt,this.updateRenderTargetMipmap=Nt,this.updateMultisampleRenderTarget=Rt,this.setupDepthRenderbuffer=gt,this.setupFrameBufferTexture=et,this.useMultisampledRTT=Et}function A_(n,t){function e(i,s=yi){let r,o=ie.getTransfer(s);if(i===si)return n.UNSIGNED_BYTE;if(i===Bc)return n.UNSIGNED_SHORT_4_4_4_4;if(i===zc)return n.UNSIGNED_SHORT_5_5_5_1;if(i===td)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Ju)return n.BYTE;if(i===Qu)return n.SHORT;if(i===Mr)return n.UNSIGNED_SHORT;if(i===Oc)return n.INT;if(i===qi)return n.UNSIGNED_INT;if(i===ti)return n.FLOAT;if(i===Pr)return n.HALF_FLOAT;if(i===ed)return n.ALPHA;if(i===nd)return n.RGB;if(i===En)return n.RGBA;if(i===id)return n.LUMINANCE;if(i===sd)return n.LUMINANCE_ALPHA;if(i===Rs)return n.DEPTH_COMPONENT;if(i===ks)return n.DEPTH_STENCIL;if(i===rd)return n.RED;if(i===Hc)return n.RED_INTEGER;if(i===od)return n.RG;if(i===Vc)return n.RG_INTEGER;if(i===$c)return n.RGBA_INTEGER;if(i===To||i===Eo||i===Ao||i===Co)if(o===pe)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===To)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Eo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Ao)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Co)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===To)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Eo)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Ao)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Co)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Ll||i===Il||i===Dl||i===Ul)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Ll)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Il)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Dl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Ul)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Nl||i===Fl||i===kl)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Nl||i===Fl)return o===pe?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===kl)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===Ol||i===Bl||i===zl||i===Hl||i===Vl||i===$l||i===Wl||i===Gl||i===Xl||i===Zl||i===Yl||i===ql||i===jl||i===Kl)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Ol)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Bl)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===zl)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Hl)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Vl)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===$l)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Wl)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Gl)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Xl)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Zl)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Yl)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===ql)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===jl)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Kl)return o===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Ro||i===Jl||i===Ql)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===Ro)return o===pe?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Jl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Ql)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===ad||i===tc||i===ec||i===nc)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===Ro)return r.COMPRESSED_RED_RGTC1_EXT;if(i===tc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===ec)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===nc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Fs?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:e}}var _c=class extends $e{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}},Ze=class extends Be{constructor(){super(),this.isGroup=!0,this.type="Group"}},C_={type:"move"},yr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ze,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ze,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ze,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(let g of t.hand.values()){let p=e.getJointPose(g,i),u=this._getHandJoint(c,g);p!==null&&(u.matrix.fromArray(p.transform.matrix),u.matrix.decompose(u.position,u.rotation,u.scale),u.matrixWorldNeedsUpdate=!0,u.jointRadius=p.radius),u.visible=p!==null}let h=c.joints["index-finger-tip"],f=c.joints["thumb-tip"],d=h.position.distanceTo(f.position),m=.02,x=.005;c.inputState.pinching&&d>m+x?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=m-x&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(s=e.getPose(t.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(C_)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let i=new Ze;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}},R_=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,P_=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,vc=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,i){if(this.texture===null){let s=new un,r=t.properties.get(s);r.__webglTexture=e.texture,(e.depthNear!=i.depthNear||e.depthFar!=i.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,i=new Bn({vertexShader:R_,fragmentShader:P_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Oe(new Ei(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},yc=class extends ri{constructor(t,e){super();let i=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,f=null,d=null,m=null,x=null,g=new vc,p=e.getContextAttributes(),u=null,M=null,_=[],b=[],L=new Wt,C=null,E=new $e;E.viewport=new me;let P=new $e;P.viewport=new me;let w=[E,P],v=new _c,S=null,N=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(I){let q=_[I];return q===void 0&&(q=new yr,_[I]=q),q.getTargetRaySpace()},this.getControllerGrip=function(I){let q=_[I];return q===void 0&&(q=new yr,_[I]=q),q.getGripSpace()},this.getHand=function(I){let q=_[I];return q===void 0&&(q=new yr,_[I]=q),q.getHandSpace()};function B(I){let q=b.indexOf(I.inputSource);if(q===-1)return;let et=_[q];et!==void 0&&(et.update(I.inputSource,I.frame,c||o),et.dispatchEvent({type:I.type,data:I.inputSource}))}function W(){s.removeEventListener("select",B),s.removeEventListener("selectstart",B),s.removeEventListener("selectend",B),s.removeEventListener("squeeze",B),s.removeEventListener("squeezestart",B),s.removeEventListener("squeezeend",B),s.removeEventListener("end",W),s.removeEventListener("inputsourceschange",H);for(let I=0;I<_.length;I++){let q=b[I];q!==null&&(b[I]=null,_[I].disconnect(q))}S=null,N=null,g.reset(),t.setRenderTarget(u),m=null,d=null,f=null,s=null,M=null,Ut.stop(),i.isPresenting=!1,t.setPixelRatio(C),t.setSize(L.width,L.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(I){r=I,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(I){a=I,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(I){c=I},this.getBaseLayer=function(){return d!==null?d:m},this.getBinding=function(){return f},this.getFrame=function(){return x},this.getSession=function(){return s},this.setSession=async function(I){if(s=I,s!==null){if(u=t.getRenderTarget(),s.addEventListener("select",B),s.addEventListener("selectstart",B),s.addEventListener("selectend",B),s.addEventListener("squeeze",B),s.addEventListener("squeezestart",B),s.addEventListener("squeezeend",B),s.addEventListener("end",W),s.addEventListener("inputsourceschange",H),p.xrCompatible!==!0&&await e.makeXRCompatible(),C=t.getPixelRatio(),t.getSize(L),s.renderState.layers===void 0){let q={antialias:p.antialias,alpha:!0,depth:p.depth,stencil:p.stencil,framebufferScaleFactor:r};m=new XRWebGLLayer(s,e,q),s.updateRenderState({baseLayer:m}),t.setPixelRatio(1),t.setSize(m.framebufferWidth,m.framebufferHeight,!1),M=new oi(m.framebufferWidth,m.framebufferHeight,{format:En,type:si,colorSpace:t.outputColorSpace,stencilBuffer:p.stencil})}else{let q=null,et=null,J=null;p.depth&&(J=p.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,q=p.stencil?ks:Rs,et=p.stencil?Fs:qi);let at={colorFormat:e.RGBA8,depthFormat:J,scaleFactor:r};f=new XRWebGLBinding(s,e),d=f.createProjectionLayer(at),s.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),M=new oi(d.textureWidth,d.textureHeight,{format:En,type:si,depthTexture:new Ho(d.textureWidth,d.textureHeight,et,void 0,void 0,void 0,void 0,void 0,void 0,q),stencilBuffer:p.stencil,colorSpace:t.outputColorSpace,samples:p.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),Ut.setContext(s),Ut.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function H(I){for(let q=0;q<I.removed.length;q++){let et=I.removed[q],J=b.indexOf(et);J>=0&&(b[J]=null,_[J].disconnect(et))}for(let q=0;q<I.added.length;q++){let et=I.added[q],J=b.indexOf(et);if(J===-1){for(let gt=0;gt<_.length;gt++)if(gt>=b.length){b.push(et),J=gt;break}else if(b[gt]===null){b[gt]=et,J=gt;break}if(J===-1)break}let at=_[J];at&&at.connect(et)}}let $=new D,G=new D;function z(I,q,et){$.setFromMatrixPosition(q.matrixWorld),G.setFromMatrixPosition(et.matrixWorld);let J=$.distanceTo(G),at=q.projectionMatrix.elements,gt=et.projectionMatrix.elements,St=at[14]/(at[10]-1),Vt=at[14]/(at[10]+1),Nt=(at[9]+1)/at[5],Pt=(at[9]-1)/at[5],R=(at[8]-1)/at[0],Rt=(gt[8]+1)/gt[0],wt=St*R,Et=St*Rt,dt=J/(-R+Rt),$t=dt*-R;if(q.matrixWorld.decompose(I.position,I.quaternion,I.scale),I.translateX($t),I.translateZ(dt),I.matrixWorld.compose(I.position,I.quaternion,I.scale),I.matrixWorldInverse.copy(I.matrixWorld).invert(),at[10]===-1)I.projectionMatrix.copy(q.projectionMatrix),I.projectionMatrixInverse.copy(q.projectionMatrixInverse);else{let At=St+dt,A=Vt+dt,y=wt-$t,V=Et+(J-$t),Q=Nt*Vt/A*At,st=Pt*Vt/A*At;I.projectionMatrix.makePerspective(y,V,Q,st,At,A),I.projectionMatrixInverse.copy(I.projectionMatrix).invert()}}function tt(I,q){q===null?I.matrixWorld.copy(I.matrix):I.matrixWorld.multiplyMatrices(q.matrixWorld,I.matrix),I.matrixWorldInverse.copy(I.matrixWorld).invert()}this.updateCamera=function(I){if(s===null)return;let q=I.near,et=I.far;g.texture!==null&&(g.depthNear>0&&(q=g.depthNear),g.depthFar>0&&(et=g.depthFar)),v.near=P.near=E.near=q,v.far=P.far=E.far=et,(S!==v.near||N!==v.far)&&(s.updateRenderState({depthNear:v.near,depthFar:v.far}),S=v.near,N=v.far),E.layers.mask=I.layers.mask|2,P.layers.mask=I.layers.mask|4,v.layers.mask=E.layers.mask|P.layers.mask;let J=I.parent,at=v.cameras;tt(v,J);for(let gt=0;gt<at.length;gt++)tt(at[gt],J);at.length===2?z(v,E,P):v.projectionMatrix.copy(E.projectionMatrix),ct(I,v,J)};function ct(I,q,et){et===null?I.matrix.copy(q.matrixWorld):(I.matrix.copy(et.matrixWorld),I.matrix.invert(),I.matrix.multiply(q.matrixWorld)),I.matrix.decompose(I.position,I.quaternion,I.scale),I.updateMatrixWorld(!0),I.projectionMatrix.copy(q.projectionMatrix),I.projectionMatrixInverse.copy(q.projectionMatrixInverse),I.isPerspectiveCamera&&(I.fov=Sr*2*Math.atan(1/I.projectionMatrix.elements[5]),I.zoom=1)}this.getCamera=function(){return v},this.getFoveation=function(){if(!(d===null&&m===null))return l},this.setFoveation=function(I){l=I,d!==null&&(d.fixedFoveation=I),m!==null&&m.fixedFoveation!==void 0&&(m.fixedFoveation=I)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(v)};let rt=null;function it(I,q){if(h=q.getViewerPose(c||o),x=q,h!==null){let et=h.views;m!==null&&(t.setRenderTargetFramebuffer(M,m.framebuffer),t.setRenderTarget(M));let J=!1;et.length!==v.cameras.length&&(v.cameras.length=0,J=!0);for(let gt=0;gt<et.length;gt++){let St=et[gt],Vt=null;if(m!==null)Vt=m.getViewport(St);else{let Pt=f.getViewSubImage(d,St);Vt=Pt.viewport,gt===0&&(t.setRenderTargetTextures(M,Pt.colorTexture,d.ignoreDepthValues?void 0:Pt.depthStencilTexture),t.setRenderTarget(M))}let Nt=w[gt];Nt===void 0&&(Nt=new $e,Nt.layers.enable(gt),Nt.viewport=new me,w[gt]=Nt),Nt.matrix.fromArray(St.transform.matrix),Nt.matrix.decompose(Nt.position,Nt.quaternion,Nt.scale),Nt.projectionMatrix.fromArray(St.projectionMatrix),Nt.projectionMatrixInverse.copy(Nt.projectionMatrix).invert(),Nt.viewport.set(Vt.x,Vt.y,Vt.width,Vt.height),gt===0&&(v.matrix.copy(Nt.matrix),v.matrix.decompose(v.position,v.quaternion,v.scale)),J===!0&&v.cameras.push(Nt)}let at=s.enabledFeatures;if(at&&at.includes("depth-sensing")){let gt=f.getDepthInformation(et[0]);gt&&gt.isValid&&gt.texture&&g.init(t,gt,s.renderState)}}for(let et=0;et<_.length;et++){let J=b[et],at=_[et];J!==null&&at!==void 0&&at.update(J,q,c||o)}rt&&rt(I,q),q.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:q}),x=null}let Ut=new fd;Ut.setAnimationLoop(it),this.setAnimationLoop=function(I){rt=I},this.dispose=function(){}}},$i=new On,L_=new ge;function I_(n,t){function e(p,u){p.matrixAutoUpdate===!0&&p.updateMatrix(),u.value.copy(p.matrix)}function i(p,u){u.color.getRGB(p.fogColor.value,dd(n)),u.isFog?(p.fogNear.value=u.near,p.fogFar.value=u.far):u.isFogExp2&&(p.fogDensity.value=u.density)}function s(p,u,M,_,b){u.isMeshBasicMaterial||u.isMeshLambertMaterial?r(p,u):u.isMeshToonMaterial?(r(p,u),f(p,u)):u.isMeshPhongMaterial?(r(p,u),h(p,u)):u.isMeshStandardMaterial?(r(p,u),d(p,u),u.isMeshPhysicalMaterial&&m(p,u,b)):u.isMeshMatcapMaterial?(r(p,u),x(p,u)):u.isMeshDepthMaterial?r(p,u):u.isMeshDistanceMaterial?(r(p,u),g(p,u)):u.isMeshNormalMaterial?r(p,u):u.isLineBasicMaterial?(o(p,u),u.isLineDashedMaterial&&a(p,u)):u.isPointsMaterial?l(p,u,M,_):u.isSpriteMaterial?c(p,u):u.isShadowMaterial?(p.color.value.copy(u.color),p.opacity.value=u.opacity):u.isShaderMaterial&&(u.uniformsNeedUpdate=!1)}function r(p,u){p.opacity.value=u.opacity,u.color&&p.diffuse.value.copy(u.color),u.emissive&&p.emissive.value.copy(u.emissive).multiplyScalar(u.emissiveIntensity),u.map&&(p.map.value=u.map,e(u.map,p.mapTransform)),u.alphaMap&&(p.alphaMap.value=u.alphaMap,e(u.alphaMap,p.alphaMapTransform)),u.bumpMap&&(p.bumpMap.value=u.bumpMap,e(u.bumpMap,p.bumpMapTransform),p.bumpScale.value=u.bumpScale,u.side===Qe&&(p.bumpScale.value*=-1)),u.normalMap&&(p.normalMap.value=u.normalMap,e(u.normalMap,p.normalMapTransform),p.normalScale.value.copy(u.normalScale),u.side===Qe&&p.normalScale.value.negate()),u.displacementMap&&(p.displacementMap.value=u.displacementMap,e(u.displacementMap,p.displacementMapTransform),p.displacementScale.value=u.displacementScale,p.displacementBias.value=u.displacementBias),u.emissiveMap&&(p.emissiveMap.value=u.emissiveMap,e(u.emissiveMap,p.emissiveMapTransform)),u.specularMap&&(p.specularMap.value=u.specularMap,e(u.specularMap,p.specularMapTransform)),u.alphaTest>0&&(p.alphaTest.value=u.alphaTest);let M=t.get(u),_=M.envMap,b=M.envMapRotation;_&&(p.envMap.value=_,$i.copy(b),$i.x*=-1,$i.y*=-1,$i.z*=-1,_.isCubeTexture&&_.isRenderTargetTexture===!1&&($i.y*=-1,$i.z*=-1),p.envMapRotation.value.setFromMatrix4(L_.makeRotationFromEuler($i)),p.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,p.reflectivity.value=u.reflectivity,p.ior.value=u.ior,p.refractionRatio.value=u.refractionRatio),u.lightMap&&(p.lightMap.value=u.lightMap,p.lightMapIntensity.value=u.lightMapIntensity,e(u.lightMap,p.lightMapTransform)),u.aoMap&&(p.aoMap.value=u.aoMap,p.aoMapIntensity.value=u.aoMapIntensity,e(u.aoMap,p.aoMapTransform))}function o(p,u){p.diffuse.value.copy(u.color),p.opacity.value=u.opacity,u.map&&(p.map.value=u.map,e(u.map,p.mapTransform))}function a(p,u){p.dashSize.value=u.dashSize,p.totalSize.value=u.dashSize+u.gapSize,p.scale.value=u.scale}function l(p,u,M,_){p.diffuse.value.copy(u.color),p.opacity.value=u.opacity,p.size.value=u.size*M,p.scale.value=_*.5,u.map&&(p.map.value=u.map,e(u.map,p.uvTransform)),u.alphaMap&&(p.alphaMap.value=u.alphaMap,e(u.alphaMap,p.alphaMapTransform)),u.alphaTest>0&&(p.alphaTest.value=u.alphaTest)}function c(p,u){p.diffuse.value.copy(u.color),p.opacity.value=u.opacity,p.rotation.value=u.rotation,u.map&&(p.map.value=u.map,e(u.map,p.mapTransform)),u.alphaMap&&(p.alphaMap.value=u.alphaMap,e(u.alphaMap,p.alphaMapTransform)),u.alphaTest>0&&(p.alphaTest.value=u.alphaTest)}function h(p,u){p.specular.value.copy(u.specular),p.shininess.value=Math.max(u.shininess,1e-4)}function f(p,u){u.gradientMap&&(p.gradientMap.value=u.gradientMap)}function d(p,u){p.metalness.value=u.metalness,u.metalnessMap&&(p.metalnessMap.value=u.metalnessMap,e(u.metalnessMap,p.metalnessMapTransform)),p.roughness.value=u.roughness,u.roughnessMap&&(p.roughnessMap.value=u.roughnessMap,e(u.roughnessMap,p.roughnessMapTransform)),u.envMap&&(p.envMapIntensity.value=u.envMapIntensity)}function m(p,u,M){p.ior.value=u.ior,u.sheen>0&&(p.sheenColor.value.copy(u.sheenColor).multiplyScalar(u.sheen),p.sheenRoughness.value=u.sheenRoughness,u.sheenColorMap&&(p.sheenColorMap.value=u.sheenColorMap,e(u.sheenColorMap,p.sheenColorMapTransform)),u.sheenRoughnessMap&&(p.sheenRoughnessMap.value=u.sheenRoughnessMap,e(u.sheenRoughnessMap,p.sheenRoughnessMapTransform))),u.clearcoat>0&&(p.clearcoat.value=u.clearcoat,p.clearcoatRoughness.value=u.clearcoatRoughness,u.clearcoatMap&&(p.clearcoatMap.value=u.clearcoatMap,e(u.clearcoatMap,p.clearcoatMapTransform)),u.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=u.clearcoatRoughnessMap,e(u.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),u.clearcoatNormalMap&&(p.clearcoatNormalMap.value=u.clearcoatNormalMap,e(u.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(u.clearcoatNormalScale),u.side===Qe&&p.clearcoatNormalScale.value.negate())),u.dispersion>0&&(p.dispersion.value=u.dispersion),u.iridescence>0&&(p.iridescence.value=u.iridescence,p.iridescenceIOR.value=u.iridescenceIOR,p.iridescenceThicknessMinimum.value=u.iridescenceThicknessRange[0],p.iridescenceThicknessMaximum.value=u.iridescenceThicknessRange[1],u.iridescenceMap&&(p.iridescenceMap.value=u.iridescenceMap,e(u.iridescenceMap,p.iridescenceMapTransform)),u.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=u.iridescenceThicknessMap,e(u.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),u.transmission>0&&(p.transmission.value=u.transmission,p.transmissionSamplerMap.value=M.texture,p.transmissionSamplerSize.value.set(M.width,M.height),u.transmissionMap&&(p.transmissionMap.value=u.transmissionMap,e(u.transmissionMap,p.transmissionMapTransform)),p.thickness.value=u.thickness,u.thicknessMap&&(p.thicknessMap.value=u.thicknessMap,e(u.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=u.attenuationDistance,p.attenuationColor.value.copy(u.attenuationColor)),u.anisotropy>0&&(p.anisotropyVector.value.set(u.anisotropy*Math.cos(u.anisotropyRotation),u.anisotropy*Math.sin(u.anisotropyRotation)),u.anisotropyMap&&(p.anisotropyMap.value=u.anisotropyMap,e(u.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=u.specularIntensity,p.specularColor.value.copy(u.specularColor),u.specularColorMap&&(p.specularColorMap.value=u.specularColorMap,e(u.specularColorMap,p.specularColorMapTransform)),u.specularIntensityMap&&(p.specularIntensityMap.value=u.specularIntensityMap,e(u.specularIntensityMap,p.specularIntensityMapTransform))}function x(p,u){u.matcap&&(p.matcap.value=u.matcap)}function g(p,u){let M=t.get(u).light;p.referencePosition.value.setFromMatrixPosition(M.matrixWorld),p.nearDistance.value=M.shadow.camera.near,p.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function D_(n,t,e,i){let s={},r={},o=[],a=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function l(M,_){let b=_.program;i.uniformBlockBinding(M,b)}function c(M,_){let b=s[M.id];b===void 0&&(x(M),b=h(M),s[M.id]=b,M.addEventListener("dispose",p));let L=_.program;i.updateUBOMapping(M,L);let C=t.render.frame;r[M.id]!==C&&(d(M),r[M.id]=C)}function h(M){let _=f();M.__bindingPointIndex=_;let b=n.createBuffer(),L=M.__size,C=M.usage;return n.bindBuffer(n.UNIFORM_BUFFER,b),n.bufferData(n.UNIFORM_BUFFER,L,C),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,_,b),b}function f(){for(let M=0;M<a;M++)if(o.indexOf(M)===-1)return o.push(M),M;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(M){let _=s[M.id],b=M.uniforms,L=M.__cache;n.bindBuffer(n.UNIFORM_BUFFER,_);for(let C=0,E=b.length;C<E;C++){let P=Array.isArray(b[C])?b[C]:[b[C]];for(let w=0,v=P.length;w<v;w++){let S=P[w];if(m(S,C,w,L)===!0){let N=S.__offset,B=Array.isArray(S.value)?S.value:[S.value],W=0;for(let H=0;H<B.length;H++){let $=B[H],G=g($);typeof $=="number"||typeof $=="boolean"?(S.__data[0]=$,n.bufferSubData(n.UNIFORM_BUFFER,N+W,S.__data)):$.isMatrix3?(S.__data[0]=$.elements[0],S.__data[1]=$.elements[1],S.__data[2]=$.elements[2],S.__data[3]=0,S.__data[4]=$.elements[3],S.__data[5]=$.elements[4],S.__data[6]=$.elements[5],S.__data[7]=0,S.__data[8]=$.elements[6],S.__data[9]=$.elements[7],S.__data[10]=$.elements[8],S.__data[11]=0):($.toArray(S.__data,W),W+=G.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,N,S.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function m(M,_,b,L){let C=M.value,E=_+"_"+b;if(L[E]===void 0)return typeof C=="number"||typeof C=="boolean"?L[E]=C:L[E]=C.clone(),!0;{let P=L[E];if(typeof C=="number"||typeof C=="boolean"){if(P!==C)return L[E]=C,!0}else if(P.equals(C)===!1)return P.copy(C),!0}return!1}function x(M){let _=M.uniforms,b=0,L=16;for(let E=0,P=_.length;E<P;E++){let w=Array.isArray(_[E])?_[E]:[_[E]];for(let v=0,S=w.length;v<S;v++){let N=w[v],B=Array.isArray(N.value)?N.value:[N.value];for(let W=0,H=B.length;W<H;W++){let $=B[W],G=g($),z=b%L,tt=z%G.boundary,ct=z+tt;b+=tt,ct!==0&&L-ct<G.storage&&(b+=L-ct),N.__data=new Float32Array(G.storage/Float32Array.BYTES_PER_ELEMENT),N.__offset=b,b+=G.storage}}}let C=b%L;return C>0&&(b+=L-C),M.__size=b,M.__cache={},this}function g(M){let _={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(_.boundary=4,_.storage=4):M.isVector2?(_.boundary=8,_.storage=8):M.isVector3||M.isColor?(_.boundary=16,_.storage=12):M.isVector4?(_.boundary=16,_.storage=16):M.isMatrix3?(_.boundary=48,_.storage=48):M.isMatrix4?(_.boundary=64,_.storage=64):M.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",M),_}function p(M){let _=M.target;_.removeEventListener("dispose",p);let b=o.indexOf(_.__bindingPointIndex);o.splice(b,1),n.deleteBuffer(s[_.id]),delete s[_.id],delete r[_.id]}function u(){for(let M in s)n.deleteBuffer(s[M]);o=[],s={},r={}}return{bind:l,update:c,dispose:u}}var Vo=class{constructor(t={}){let{canvas:e=kp(),context:i=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:f=!1,reverseDepthBuffer:d=!1}=t;this.isWebGLRenderer=!0;let m;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=i.getContextAttributes().alpha}else m=o;let x=new Uint32Array(4),g=new Int32Array(4),p=null,u=null,M=[],_=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=ke,this.toneMapping=Si,this.toneMappingExposure=1;let b=this,L=!1,C=0,E=0,P=null,w=-1,v=null,S=new me,N=new me,B=null,W=new ee(0),H=0,$=e.width,G=e.height,z=1,tt=null,ct=null,rt=new me(0,0,$,G),it=new me(0,0,$,G),Ut=!1,I=new Tr,q=!1,et=!1,J=new ge,at=new ge,gt=new D,St=new me,Vt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Nt=!1;function Pt(){return P===null?z:1}let R=i;function Rt(T,k){return e.getContext(T,k)}try{let T={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:f};if("setAttribute"in e&&e.setAttribute("data-engine","three.js r170"),e.addEventListener("webglcontextlost",nt,!1),e.addEventListener("webglcontextrestored",xt,!1),e.addEventListener("webglcontextcreationerror",yt,!1),R===null){let k="webgl2";if(R=Rt(k,T),R===null)throw Rt(k)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(T){throw console.error("THREE.WebGLRenderer: "+T.message),T}let wt,Et,dt,$t,At,A,y,V,Q,st,K,Ct,pt,vt,Zt,ot,ft,kt,Ot,Tt,Yt,Gt,ne,U;function mt(){wt=new qg(R),wt.init(),Gt=new A_(R,wt),Et=new $g(R,wt,t,Gt),dt=new w_(R,wt),Et.reverseDepthBuffer&&d&&dt.buffers.depth.setReversed(!0),$t=new Jg(R),At=new u_,A=new E_(R,wt,dt,At,Et,Gt,$t),y=new Gg(b),V=new Yg(b),Q=new rm(R),ne=new Hg(R,Q),st=new jg(R,Q,$t,ne),K=new tx(R,st,Q,$t),Ot=new Qg(R,Et,A),ot=new Wg(At),Ct=new h_(b,y,V,wt,Et,ne,ot),pt=new I_(b,At),vt=new f_,Zt=new v_(wt),kt=new zg(b,y,V,dt,K,m,l),ft=new M_(b,K,Et),U=new D_(R,$t,Et,dt),Tt=new Vg(R,wt,$t),Yt=new Kg(R,wt,$t),$t.programs=Ct.programs,b.capabilities=Et,b.extensions=wt,b.properties=At,b.renderLists=vt,b.shadowMap=ft,b.state=dt,b.info=$t}mt();let j=new yc(b,R);this.xr=j,this.getContext=function(){return R},this.getContextAttributes=function(){return R.getContextAttributes()},this.forceContextLoss=function(){let T=wt.get("WEBGL_lose_context");T&&T.loseContext()},this.forceContextRestore=function(){let T=wt.get("WEBGL_lose_context");T&&T.restoreContext()},this.getPixelRatio=function(){return z},this.setPixelRatio=function(T){T!==void 0&&(z=T,this.setSize($,G,!1))},this.getSize=function(T){return T.set($,G)},this.setSize=function(T,k,X=!0){if(j.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}$=T,G=k,e.width=Math.floor(T*z),e.height=Math.floor(k*z),X===!0&&(e.style.width=T+"px",e.style.height=k+"px"),this.setViewport(0,0,T,k)},this.getDrawingBufferSize=function(T){return T.set($*z,G*z).floor()},this.setDrawingBufferSize=function(T,k,X){$=T,G=k,z=X,e.width=Math.floor(T*X),e.height=Math.floor(k*X),this.setViewport(0,0,T,k)},this.getCurrentViewport=function(T){return T.copy(S)},this.getViewport=function(T){return T.copy(rt)},this.setViewport=function(T,k,X,Z){T.isVector4?rt.set(T.x,T.y,T.z,T.w):rt.set(T,k,X,Z),dt.viewport(S.copy(rt).multiplyScalar(z).round())},this.getScissor=function(T){return T.copy(it)},this.setScissor=function(T,k,X,Z){T.isVector4?it.set(T.x,T.y,T.z,T.w):it.set(T,k,X,Z),dt.scissor(N.copy(it).multiplyScalar(z).round())},this.getScissorTest=function(){return Ut},this.setScissorTest=function(T){dt.setScissorTest(Ut=T)},this.setOpaqueSort=function(T){tt=T},this.setTransparentSort=function(T){ct=T},this.getClearColor=function(T){return T.copy(kt.getClearColor())},this.setClearColor=function(){kt.setClearColor.apply(kt,arguments)},this.getClearAlpha=function(){return kt.getClearAlpha()},this.setClearAlpha=function(){kt.setClearAlpha.apply(kt,arguments)},this.clear=function(T=!0,k=!0,X=!0){let Z=0;if(T){let O=!1;if(P!==null){let lt=P.texture.format;O=lt===$c||lt===Vc||lt===Hc}if(O){let lt=P.texture.type,bt=lt===si||lt===qi||lt===Mr||lt===Fs||lt===Bc||lt===zc,Lt=kt.getClearColor(),It=kt.getClearAlpha(),Xt=Lt.r,qt=Lt.g,Dt=Lt.b;bt?(x[0]=Xt,x[1]=qt,x[2]=Dt,x[3]=It,R.clearBufferuiv(R.COLOR,0,x)):(g[0]=Xt,g[1]=qt,g[2]=Dt,g[3]=It,R.clearBufferiv(R.COLOR,0,g))}else Z|=R.COLOR_BUFFER_BIT}k&&(Z|=R.DEPTH_BUFFER_BIT),X&&(Z|=R.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),R.clear(Z)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",nt,!1),e.removeEventListener("webglcontextrestored",xt,!1),e.removeEventListener("webglcontextcreationerror",yt,!1),vt.dispose(),Zt.dispose(),At.dispose(),y.dispose(),V.dispose(),K.dispose(),ne.dispose(),U.dispose(),Ct.dispose(),j.dispose(),j.removeEventListener("sessionstart",Ui),j.removeEventListener("sessionend",$r),je.stop()};function nt(T){T.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),L=!0}function xt(){console.log("THREE.WebGLRenderer: Context Restored."),L=!1;let T=$t.autoReset,k=ft.enabled,X=ft.autoUpdate,Z=ft.needsUpdate,O=ft.type;mt(),$t.autoReset=T,ft.enabled=k,ft.autoUpdate=X,ft.needsUpdate=Z,ft.type=O}function yt(T){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function Bt(T){let k=T.target;k.removeEventListener("dispose",Bt),Kt(k)}function Kt(T){Ue(T),At.remove(T)}function Ue(T){let k=At.get(T).programs;k!==void 0&&(k.forEach(function(X){Ct.releaseProgram(X)}),T.isShaderMaterial&&Ct.releaseShaderCache(T))}this.renderBufferDirect=function(T,k,X,Z,O,lt){k===null&&(k=Vt);let bt=O.isMesh&&O.matrixWorld.determinant()<0,Lt=ue(T,k,X,Z,O);dt.setMaterial(Z,bt);let It=X.index,Xt=1;if(Z.wireframe===!0){if(It=st.getWireframeAttribute(X),It===void 0)return;Xt=2}let qt=X.drawRange,Dt=X.attributes.position,re=qt.start*Xt,_e=(qt.start+qt.count)*Xt;lt!==null&&(re=Math.max(re,lt.start*Xt),_e=Math.min(_e,(lt.start+lt.count)*Xt)),It!==null?(re=Math.max(re,0),_e=Math.min(_e,It.count)):Dt!=null&&(re=Math.max(re,0),_e=Math.min(_e,Dt.count));let ye=_e-re;if(ye<0||ye===1/0)return;ne.setup(O,Z,Lt,X,It);let Ke,le=Tt;if(It!==null&&(Ke=Q.get(It),le=Yt,le.setIndex(Ke)),O.isMesh)Z.wireframe===!0?(dt.setLineWidth(Z.wireframeLinewidth*Pt()),le.setMode(R.LINES)):le.setMode(R.TRIANGLES);else if(O.isLine){let Ft=Z.linewidth;Ft===void 0&&(Ft=1),dt.setLineWidth(Ft*Pt()),O.isLineSegments?le.setMode(R.LINES):O.isLineLoop?le.setMode(R.LINE_LOOP):le.setMode(R.LINE_STRIP)}else O.isPoints?le.setMode(R.POINTS):O.isSprite&&le.setMode(R.TRIANGLES);if(O.isBatchedMesh)if(O._multiDrawInstances!==null)le.renderMultiDrawInstances(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount,O._multiDrawInstances);else if(wt.get("WEBGL_multi_draw"))le.renderMultiDraw(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount);else{let Ft=O._multiDrawStarts,Gn=O._multiDrawCounts,ce=O._multiDrawCount,_n=It?Q.get(It).bytesPerElement:1,os=At.get(Z).currentProgram.getUniforms();for(let sn=0;sn<ce;sn++)os.setValue(R,"_gl_DrawID",sn),le.render(Ft[sn]/_n,Gn[sn])}else if(O.isInstancedMesh)le.renderInstances(re,ye,O.count);else if(X.isInstancedBufferGeometry){let Ft=X._maxInstanceCount!==void 0?X._maxInstanceCount:1/0,Gn=Math.min(X.instanceCount,Ft);le.renderInstances(re,ye,Gn)}else le.render(re,ye)};function se(T,k,X){T.transparent===!0&&T.side===hn&&T.forceSinglePass===!1?(T.side=Qe,T.needsUpdate=!0,ve(T,k,X),T.side=wi,T.needsUpdate=!0,ve(T,k,X),T.side=hn):ve(T,k,X)}this.compile=function(T,k,X=null){X===null&&(X=T),u=Zt.get(X),u.init(k),_.push(u),X.traverseVisible(function(O){O.isLight&&O.layers.test(k.layers)&&(u.pushLight(O),O.castShadow&&u.pushShadow(O))}),T!==X&&T.traverseVisible(function(O){O.isLight&&O.layers.test(k.layers)&&(u.pushLight(O),O.castShadow&&u.pushShadow(O))}),u.setupLights();let Z=new Set;return T.traverse(function(O){if(!(O.isMesh||O.isPoints||O.isLine||O.isSprite))return;let lt=O.material;if(lt)if(Array.isArray(lt))for(let bt=0;bt<lt.length;bt++){let Lt=lt[bt];se(Lt,X,O),Z.add(Lt)}else se(lt,X,O),Z.add(lt)}),_.pop(),u=null,Z},this.compileAsync=function(T,k,X=null){let Z=this.compile(T,k,X);return new Promise(O=>{function lt(){if(Z.forEach(function(bt){At.get(bt).currentProgram.isReady()&&Z.delete(bt)}),Z.size===0){O(T);return}setTimeout(lt,10)}wt.get("KHR_parallel_shader_compile")!==null?lt():setTimeout(lt,10)})};let qe=null;function fn(T){qe&&qe(T)}function Ui(){je.stop()}function $r(){je.start()}let je=new fd;je.setAnimationLoop(fn),typeof self<"u"&&je.setContext(self),this.setAnimationLoop=function(T){qe=T,j.setAnimationLoop(T),T===null?je.stop():je.start()},j.addEventListener("sessionstart",Ui),j.addEventListener("sessionend",$r),this.render=function(T,k){if(k!==void 0&&k.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(L===!0)return;if(T.matrixWorldAutoUpdate===!0&&T.updateMatrixWorld(),k.parent===null&&k.matrixWorldAutoUpdate===!0&&k.updateMatrixWorld(),j.enabled===!0&&j.isPresenting===!0&&(j.cameraAutoUpdate===!0&&j.updateCamera(k),k=j.getCamera()),T.isScene===!0&&T.onBeforeRender(b,T,k,P),u=Zt.get(T,_.length),u.init(k),_.push(u),at.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse),I.setFromProjectionMatrix(at),et=this.localClippingEnabled,q=ot.init(this.clippingPlanes,et),p=vt.get(T,M.length),p.init(),M.push(p),j.enabled===!0&&j.isPresenting===!0){let lt=b.xr.getDepthSensingMesh();lt!==null&&ut(lt,k,-1/0,b.sortObjects)}ut(T,k,0,b.sortObjects),p.finish(),b.sortObjects===!0&&p.sort(tt,ct),Nt=j.enabled===!1||j.isPresenting===!1||j.hasDepthSensing()===!1,Nt&&kt.addToRenderList(p,T),this.info.render.frame++,q===!0&&ot.beginShadows();let X=u.state.shadowsArray;ft.render(X,T,k),q===!0&&ot.endShadows(),this.info.autoReset===!0&&this.info.reset();let Z=p.opaque,O=p.transmissive;if(u.setupLights(),k.isArrayCamera){let lt=k.cameras;if(O.length>0)for(let bt=0,Lt=lt.length;bt<Lt;bt++){let It=lt[bt];Jt(Z,O,T,It)}Nt&&kt.render(T);for(let bt=0,Lt=lt.length;bt<Lt;bt++){let It=lt[bt];zt(p,T,It,It.viewport)}}else O.length>0&&Jt(Z,O,T,k),Nt&&kt.render(T),zt(p,T,k);P!==null&&(A.updateMultisampleRenderTarget(P),A.updateRenderTargetMipmap(P)),T.isScene===!0&&T.onAfterRender(b,T,k),ne.resetDefaultState(),w=-1,v=null,_.pop(),_.length>0?(u=_[_.length-1],q===!0&&ot.setGlobalState(b.clippingPlanes,u.state.camera)):u=null,M.pop(),M.length>0?p=M[M.length-1]:p=null};function ut(T,k,X,Z){if(T.visible===!1)return;if(T.layers.test(k.layers)){if(T.isGroup)X=T.renderOrder;else if(T.isLOD)T.autoUpdate===!0&&T.update(k);else if(T.isLight)u.pushLight(T),T.castShadow&&u.pushShadow(T);else if(T.isSprite){if(!T.frustumCulled||I.intersectsSprite(T)){Z&&St.setFromMatrixPosition(T.matrixWorld).applyMatrix4(at);let bt=K.update(T),Lt=T.material;Lt.visible&&p.push(T,bt,Lt,X,St.z,null)}}else if((T.isMesh||T.isLine||T.isPoints)&&(!T.frustumCulled||I.intersectsObject(T))){let bt=K.update(T),Lt=T.material;if(Z&&(T.boundingSphere!==void 0?(T.boundingSphere===null&&T.computeBoundingSphere(),St.copy(T.boundingSphere.center)):(bt.boundingSphere===null&&bt.computeBoundingSphere(),St.copy(bt.boundingSphere.center)),St.applyMatrix4(T.matrixWorld).applyMatrix4(at)),Array.isArray(Lt)){let It=bt.groups;for(let Xt=0,qt=It.length;Xt<qt;Xt++){let Dt=It[Xt],re=Lt[Dt.materialIndex];re&&re.visible&&p.push(T,bt,re,X,St.z,Dt)}}else Lt.visible&&p.push(T,bt,Lt,X,St.z,null)}}let lt=T.children;for(let bt=0,Lt=lt.length;bt<Lt;bt++)ut(lt[bt],k,X,Z)}function zt(T,k,X,Z){let O=T.opaque,lt=T.transmissive,bt=T.transparent;u.setupLightsView(X),q===!0&&ot.setGlobalState(b.clippingPlanes,X),Z&&dt.viewport(S.copy(Z)),O.length>0&&Qt(O,k,X),lt.length>0&&Qt(lt,k,X),bt.length>0&&Qt(bt,k,X),dt.buffers.depth.setTest(!0),dt.buffers.depth.setMask(!0),dt.buffers.color.setMask(!0),dt.setPolygonOffset(!1)}function Jt(T,k,X,Z){if((X.isScene===!0?X.overrideMaterial:null)!==null)return;u.state.transmissionRenderTarget[Z.id]===void 0&&(u.state.transmissionRenderTarget[Z.id]=new oi(1,1,{generateMipmaps:!0,type:wt.has("EXT_color_buffer_half_float")||wt.has("EXT_color_buffer_float")?Pr:si,minFilter:Yi,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ie.workingColorSpace}));let lt=u.state.transmissionRenderTarget[Z.id],bt=Z.viewport||S;lt.setSize(bt.z,bt.w);let Lt=b.getRenderTarget();b.setRenderTarget(lt),b.getClearColor(W),H=b.getClearAlpha(),H<1&&b.setClearColor(16777215,.5),b.clear(),Nt&&kt.render(X);let It=b.toneMapping;b.toneMapping=Si;let Xt=Z.viewport;if(Z.viewport!==void 0&&(Z.viewport=void 0),u.setupLightsView(Z),q===!0&&ot.setGlobalState(b.clippingPlanes,Z),Qt(T,X,Z),A.updateMultisampleRenderTarget(lt),A.updateRenderTargetMipmap(lt),wt.has("WEBGL_multisampled_render_to_texture")===!1){let qt=!1;for(let Dt=0,re=k.length;Dt<re;Dt++){let _e=k[Dt],ye=_e.object,Ke=_e.geometry,le=_e.material,Ft=_e.group;if(le.side===hn&&ye.layers.test(Z.layers)){let Gn=le.side;le.side=Qe,le.needsUpdate=!0,we(ye,X,Z,Ke,le,Ft),le.side=Gn,le.needsUpdate=!0,qt=!0}}qt===!0&&(A.updateMultisampleRenderTarget(lt),A.updateRenderTargetMipmap(lt))}b.setRenderTarget(Lt),b.setClearColor(W,H),Xt!==void 0&&(Z.viewport=Xt),b.toneMapping=It}function Qt(T,k,X){let Z=k.isScene===!0?k.overrideMaterial:null;for(let O=0,lt=T.length;O<lt;O++){let bt=T[O],Lt=bt.object,It=bt.geometry,Xt=Z===null?bt.material:Z,qt=bt.group;Lt.layers.test(X.layers)&&we(Lt,k,X,It,Xt,qt)}}function we(T,k,X,Z,O,lt){T.onBeforeRender(b,k,X,Z,O,lt),T.modelViewMatrix.multiplyMatrices(X.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),O.onBeforeRender(b,k,X,Z,T,lt),O.transparent===!0&&O.side===hn&&O.forceSinglePass===!1?(O.side=Qe,O.needsUpdate=!0,b.renderBufferDirect(X,k,Z,O,T,lt),O.side=wi,O.needsUpdate=!0,b.renderBufferDirect(X,k,Z,O,T,lt),O.side=hn):b.renderBufferDirect(X,k,Z,O,T,lt),T.onAfterRender(b,k,X,Z,O,lt)}function ve(T,k,X){k.isScene!==!0&&(k=Vt);let Z=At.get(T),O=u.state.lights,lt=u.state.shadowsArray,bt=O.state.version,Lt=Ct.getParameters(T,O.state,lt,k,X),It=Ct.getProgramCacheKey(Lt),Xt=Z.programs;Z.environment=T.isMeshStandardMaterial?k.environment:null,Z.fog=k.fog,Z.envMap=(T.isMeshStandardMaterial?V:y).get(T.envMap||Z.environment),Z.envMapRotation=Z.environment!==null&&T.envMap===null?k.environmentRotation:T.envMapRotation,Xt===void 0&&(T.addEventListener("dispose",Bt),Xt=new Map,Z.programs=Xt);let qt=Xt.get(It);if(qt!==void 0){if(Z.currentProgram===qt&&Z.lightsStateVersion===bt)return oe(T,Lt),qt}else Lt.uniforms=Ct.getUniforms(T),T.onBeforeCompile(Lt,b),qt=Ct.acquireProgram(Lt,It),Xt.set(It,qt),Z.uniforms=Lt.uniforms;let Dt=Z.uniforms;return(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)&&(Dt.clippingPlanes=ot.uniform),oe(T,Lt),Z.needsLights=Wn(T),Z.lightsStateVersion=bt,Z.needsLights&&(Dt.ambientLightColor.value=O.state.ambient,Dt.lightProbe.value=O.state.probe,Dt.directionalLights.value=O.state.directional,Dt.directionalLightShadows.value=O.state.directionalShadow,Dt.spotLights.value=O.state.spot,Dt.spotLightShadows.value=O.state.spotShadow,Dt.rectAreaLights.value=O.state.rectArea,Dt.ltc_1.value=O.state.rectAreaLTC1,Dt.ltc_2.value=O.state.rectAreaLTC2,Dt.pointLights.value=O.state.point,Dt.pointLightShadows.value=O.state.pointShadow,Dt.hemisphereLights.value=O.state.hemi,Dt.directionalShadowMap.value=O.state.directionalShadowMap,Dt.directionalShadowMatrix.value=O.state.directionalShadowMatrix,Dt.spotShadowMap.value=O.state.spotShadowMap,Dt.spotLightMatrix.value=O.state.spotLightMatrix,Dt.spotLightMap.value=O.state.spotLightMap,Dt.pointShadowMap.value=O.state.pointShadowMap,Dt.pointShadowMatrix.value=O.state.pointShadowMatrix),Z.currentProgram=qt,Z.uniformsList=null,qt}function fe(T){if(T.uniformsList===null){let k=T.currentProgram.getUniforms();T.uniformsList=Ls.seqWithValue(k.seq,T.uniforms)}return T.uniformsList}function oe(T,k){let X=At.get(T);X.outputColorSpace=k.outputColorSpace,X.batching=k.batching,X.batchingColor=k.batchingColor,X.instancing=k.instancing,X.instancingColor=k.instancingColor,X.instancingMorph=k.instancingMorph,X.skinning=k.skinning,X.morphTargets=k.morphTargets,X.morphNormals=k.morphNormals,X.morphColors=k.morphColors,X.morphTargetsCount=k.morphTargetsCount,X.numClippingPlanes=k.numClippingPlanes,X.numIntersection=k.numClipIntersection,X.vertexAlphas=k.vertexAlphas,X.vertexTangents=k.vertexTangents,X.toneMapping=k.toneMapping}function ue(T,k,X,Z,O){k.isScene!==!0&&(k=Vt),A.resetTextureUnits();let lt=k.fog,bt=Z.isMeshStandardMaterial?k.environment:null,Lt=P===null?b.outputColorSpace:P.isXRRenderTarget===!0?P.texture.colorSpace:$s,It=(Z.isMeshStandardMaterial?V:y).get(Z.envMap||bt),Xt=Z.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,qt=!!X.attributes.tangent&&(!!Z.normalMap||Z.anisotropy>0),Dt=!!X.morphAttributes.position,re=!!X.morphAttributes.normal,_e=!!X.morphAttributes.color,ye=Si;Z.toneMapped&&(P===null||P.isXRRenderTarget===!0)&&(ye=b.toneMapping);let Ke=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,le=Ke!==void 0?Ke.length:0,Ft=At.get(Z),Gn=u.state.lights;if(q===!0&&(et===!0||T!==v)){let pn=T===v&&Z.id===w;ot.setState(Z,T,pn)}let ce=!1;Z.version===Ft.__version?(Ft.needsLights&&Ft.lightsStateVersion!==Gn.state.version||Ft.outputColorSpace!==Lt||O.isBatchedMesh&&Ft.batching===!1||!O.isBatchedMesh&&Ft.batching===!0||O.isBatchedMesh&&Ft.batchingColor===!0&&O.colorTexture===null||O.isBatchedMesh&&Ft.batchingColor===!1&&O.colorTexture!==null||O.isInstancedMesh&&Ft.instancing===!1||!O.isInstancedMesh&&Ft.instancing===!0||O.isSkinnedMesh&&Ft.skinning===!1||!O.isSkinnedMesh&&Ft.skinning===!0||O.isInstancedMesh&&Ft.instancingColor===!0&&O.instanceColor===null||O.isInstancedMesh&&Ft.instancingColor===!1&&O.instanceColor!==null||O.isInstancedMesh&&Ft.instancingMorph===!0&&O.morphTexture===null||O.isInstancedMesh&&Ft.instancingMorph===!1&&O.morphTexture!==null||Ft.envMap!==It||Z.fog===!0&&Ft.fog!==lt||Ft.numClippingPlanes!==void 0&&(Ft.numClippingPlanes!==ot.numPlanes||Ft.numIntersection!==ot.numIntersection)||Ft.vertexAlphas!==Xt||Ft.vertexTangents!==qt||Ft.morphTargets!==Dt||Ft.morphNormals!==re||Ft.morphColors!==_e||Ft.toneMapping!==ye||Ft.morphTargetsCount!==le)&&(ce=!0):(ce=!0,Ft.__version=Z.version);let _n=Ft.currentProgram;ce===!0&&(_n=ve(Z,k,O));let os=!1,sn=!1,tr=!1,be=_n.getUniforms(),Dn=Ft.uniforms;if(dt.useProgram(_n.program)&&(os=!0,sn=!0,tr=!0),Z.id!==w&&(w=Z.id,sn=!0),os||v!==T){dt.buffers.depth.getReversed()?(J.copy(T.projectionMatrix),Bp(J),zp(J),be.setValue(R,"projectionMatrix",J)):be.setValue(R,"projectionMatrix",T.projectionMatrix),be.setValue(R,"viewMatrix",T.matrixWorldInverse);let ui=be.map.cameraPosition;ui!==void 0&&ui.setValue(R,gt.setFromMatrixPosition(T.matrixWorld)),Et.logarithmicDepthBuffer&&be.setValue(R,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2)),(Z.isMeshPhongMaterial||Z.isMeshToonMaterial||Z.isMeshLambertMaterial||Z.isMeshBasicMaterial||Z.isMeshStandardMaterial||Z.isShaderMaterial)&&be.setValue(R,"isOrthographic",T.isOrthographicCamera===!0),v!==T&&(v=T,sn=!0,tr=!0)}if(O.isSkinnedMesh){be.setOptional(R,O,"bindMatrix"),be.setOptional(R,O,"bindMatrixInverse");let pn=O.skeleton;pn&&(pn.boneTexture===null&&pn.computeBoneTexture(),be.setValue(R,"boneTexture",pn.boneTexture,A))}O.isBatchedMesh&&(be.setOptional(R,O,"batchingTexture"),be.setValue(R,"batchingTexture",O._matricesTexture,A),be.setOptional(R,O,"batchingIdTexture"),be.setValue(R,"batchingIdTexture",O._indirectTexture,A),be.setOptional(R,O,"batchingColorTexture"),O._colorsTexture!==null&&be.setValue(R,"batchingColorTexture",O._colorsTexture,A));let er=X.morphAttributes;if((er.position!==void 0||er.normal!==void 0||er.color!==void 0)&&Ot.update(O,X,_n),(sn||Ft.receiveShadow!==O.receiveShadow)&&(Ft.receiveShadow=O.receiveShadow,be.setValue(R,"receiveShadow",O.receiveShadow)),Z.isMeshGouraudMaterial&&Z.envMap!==null&&(Dn.envMap.value=It,Dn.flipEnvMap.value=It.isCubeTexture&&It.isRenderTargetTexture===!1?-1:1),Z.isMeshStandardMaterial&&Z.envMap===null&&k.environment!==null&&(Dn.envMapIntensity.value=k.environmentIntensity),sn&&(be.setValue(R,"toneMappingExposure",b.toneMappingExposure),Ft.needsLights&&Ee(Dn,tr),lt&&Z.fog===!0&&pt.refreshFogUniforms(Dn,lt),pt.refreshMaterialUniforms(Dn,Z,z,G,u.state.transmissionRenderTarget[T.id]),Ls.upload(R,fe(Ft),Dn,A)),Z.isShaderMaterial&&Z.uniformsNeedUpdate===!0&&(Ls.upload(R,fe(Ft),Dn,A),Z.uniformsNeedUpdate=!1),Z.isSpriteMaterial&&be.setValue(R,"center",O.center),be.setValue(R,"modelViewMatrix",O.modelViewMatrix),be.setValue(R,"normalMatrix",O.normalMatrix),be.setValue(R,"modelMatrix",O.matrixWorld),Z.isShaderMaterial||Z.isRawShaderMaterial){let pn=Z.uniformsGroups;for(let ui=0,di=pn.length;ui<di;ui++){let gh=pn[ui];U.update(gh,_n),U.bind(gh,_n)}}return _n}function Ee(T,k){T.ambientLightColor.needsUpdate=k,T.lightProbe.needsUpdate=k,T.directionalLights.needsUpdate=k,T.directionalLightShadows.needsUpdate=k,T.pointLights.needsUpdate=k,T.pointLightShadows.needsUpdate=k,T.spotLights.needsUpdate=k,T.spotLightShadows.needsUpdate=k,T.rectAreaLights.needsUpdate=k,T.hemisphereLights.needsUpdate=k}function Wn(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return C},this.getActiveMipmapLevel=function(){return E},this.getRenderTarget=function(){return P},this.setRenderTargetTextures=function(T,k,X){At.get(T.texture).__webglTexture=k,At.get(T.depthTexture).__webglTexture=X;let Z=At.get(T);Z.__hasExternalTextures=!0,Z.__autoAllocateDepthBuffer=X===void 0,Z.__autoAllocateDepthBuffer||wt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),Z.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(T,k){let X=At.get(T);X.__webglFramebuffer=k,X.__useDefaultFramebuffer=k===void 0},this.setRenderTarget=function(T,k=0,X=0){P=T,C=k,E=X;let Z=!0,O=null,lt=!1,bt=!1;if(T){let It=At.get(T);if(It.__useDefaultFramebuffer!==void 0)dt.bindFramebuffer(R.FRAMEBUFFER,null),Z=!1;else if(It.__webglFramebuffer===void 0)A.setupRenderTarget(T);else if(It.__hasExternalTextures)A.rebindTextures(T,At.get(T.texture).__webglTexture,At.get(T.depthTexture).__webglTexture);else if(T.depthBuffer){let Dt=T.depthTexture;if(It.__boundDepthTexture!==Dt){if(Dt!==null&&At.has(Dt)&&(T.width!==Dt.image.width||T.height!==Dt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");A.setupDepthRenderbuffer(T)}}let Xt=T.texture;(Xt.isData3DTexture||Xt.isDataArrayTexture||Xt.isCompressedArrayTexture)&&(bt=!0);let qt=At.get(T).__webglFramebuffer;T.isWebGLCubeRenderTarget?(Array.isArray(qt[k])?O=qt[k][X]:O=qt[k],lt=!0):T.samples>0&&A.useMultisampledRTT(T)===!1?O=At.get(T).__webglMultisampledFramebuffer:Array.isArray(qt)?O=qt[X]:O=qt,S.copy(T.viewport),N.copy(T.scissor),B=T.scissorTest}else S.copy(rt).multiplyScalar(z).floor(),N.copy(it).multiplyScalar(z).floor(),B=Ut;if(dt.bindFramebuffer(R.FRAMEBUFFER,O)&&Z&&dt.drawBuffers(T,O),dt.viewport(S),dt.scissor(N),dt.setScissorTest(B),lt){let It=At.get(T.texture);R.framebufferTexture2D(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_CUBE_MAP_POSITIVE_X+k,It.__webglTexture,X)}else if(bt){let It=At.get(T.texture),Xt=k||0;R.framebufferTextureLayer(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,It.__webglTexture,X||0,Xt)}w=-1},this.readRenderTargetPixels=function(T,k,X,Z,O,lt,bt){if(!(T&&T.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Lt=At.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&bt!==void 0&&(Lt=Lt[bt]),Lt){dt.bindFramebuffer(R.FRAMEBUFFER,Lt);try{let It=T.texture,Xt=It.format,qt=It.type;if(!Et.textureFormatReadable(Xt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Et.textureTypeReadable(qt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}k>=0&&k<=T.width-Z&&X>=0&&X<=T.height-O&&R.readPixels(k,X,Z,O,Gt.convert(Xt),Gt.convert(qt),lt)}finally{let It=P!==null?At.get(P).__webglFramebuffer:null;dt.bindFramebuffer(R.FRAMEBUFFER,It)}}},this.readRenderTargetPixelsAsync=async function(T,k,X,Z,O,lt,bt){if(!(T&&T.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Lt=At.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&bt!==void 0&&(Lt=Lt[bt]),Lt){let It=T.texture,Xt=It.format,qt=It.type;if(!Et.textureFormatReadable(Xt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Et.textureTypeReadable(qt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(k>=0&&k<=T.width-Z&&X>=0&&X<=T.height-O){dt.bindFramebuffer(R.FRAMEBUFFER,Lt);let Dt=R.createBuffer();R.bindBuffer(R.PIXEL_PACK_BUFFER,Dt),R.bufferData(R.PIXEL_PACK_BUFFER,lt.byteLength,R.STREAM_READ),R.readPixels(k,X,Z,O,Gt.convert(Xt),Gt.convert(qt),0);let re=P!==null?At.get(P).__webglFramebuffer:null;dt.bindFramebuffer(R.FRAMEBUFFER,re);let _e=R.fenceSync(R.SYNC_GPU_COMMANDS_COMPLETE,0);return R.flush(),await Op(R,_e,4),R.bindBuffer(R.PIXEL_PACK_BUFFER,Dt),R.getBufferSubData(R.PIXEL_PACK_BUFFER,0,lt),R.deleteBuffer(Dt),R.deleteSync(_e),lt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(T,k=null,X=0){T.isTexture!==!0&&(gr("WebGLRenderer: copyFramebufferToTexture function signature has changed."),k=arguments[0]||null,T=arguments[1]);let Z=Math.pow(2,-X),O=Math.floor(T.image.width*Z),lt=Math.floor(T.image.height*Z),bt=k!==null?k.x:0,Lt=k!==null?k.y:0;A.setTexture2D(T,0),R.copyTexSubImage2D(R.TEXTURE_2D,X,0,0,bt,Lt,O,lt),dt.unbindTexture()},this.copyTextureToTexture=function(T,k,X=null,Z=null,O=0){T.isTexture!==!0&&(gr("WebGLRenderer: copyTextureToTexture function signature has changed."),Z=arguments[0]||null,T=arguments[1],k=arguments[2],O=arguments[3]||0,X=null);let lt,bt,Lt,It,Xt,qt,Dt,re,_e,ye=T.isCompressedTexture?T.mipmaps[O]:T.image;X!==null?(lt=X.max.x-X.min.x,bt=X.max.y-X.min.y,Lt=X.isBox3?X.max.z-X.min.z:1,It=X.min.x,Xt=X.min.y,qt=X.isBox3?X.min.z:0):(lt=ye.width,bt=ye.height,Lt=ye.depth||1,It=0,Xt=0,qt=0),Z!==null?(Dt=Z.x,re=Z.y,_e=Z.z):(Dt=0,re=0,_e=0);let Ke=Gt.convert(k.format),le=Gt.convert(k.type),Ft;k.isData3DTexture?(A.setTexture3D(k,0),Ft=R.TEXTURE_3D):k.isDataArrayTexture||k.isCompressedArrayTexture?(A.setTexture2DArray(k,0),Ft=R.TEXTURE_2D_ARRAY):(A.setTexture2D(k,0),Ft=R.TEXTURE_2D),R.pixelStorei(R.UNPACK_FLIP_Y_WEBGL,k.flipY),R.pixelStorei(R.UNPACK_PREMULTIPLY_ALPHA_WEBGL,k.premultiplyAlpha),R.pixelStorei(R.UNPACK_ALIGNMENT,k.unpackAlignment);let Gn=R.getParameter(R.UNPACK_ROW_LENGTH),ce=R.getParameter(R.UNPACK_IMAGE_HEIGHT),_n=R.getParameter(R.UNPACK_SKIP_PIXELS),os=R.getParameter(R.UNPACK_SKIP_ROWS),sn=R.getParameter(R.UNPACK_SKIP_IMAGES);R.pixelStorei(R.UNPACK_ROW_LENGTH,ye.width),R.pixelStorei(R.UNPACK_IMAGE_HEIGHT,ye.height),R.pixelStorei(R.UNPACK_SKIP_PIXELS,It),R.pixelStorei(R.UNPACK_SKIP_ROWS,Xt),R.pixelStorei(R.UNPACK_SKIP_IMAGES,qt);let tr=T.isDataArrayTexture||T.isData3DTexture,be=k.isDataArrayTexture||k.isData3DTexture;if(T.isRenderTargetTexture||T.isDepthTexture){let Dn=At.get(T),er=At.get(k),pn=At.get(Dn.__renderTarget),ui=At.get(er.__renderTarget);dt.bindFramebuffer(R.READ_FRAMEBUFFER,pn.__webglFramebuffer),dt.bindFramebuffer(R.DRAW_FRAMEBUFFER,ui.__webglFramebuffer);for(let di=0;di<Lt;di++)tr&&R.framebufferTextureLayer(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,At.get(T).__webglTexture,O,qt+di),T.isDepthTexture?(be&&R.framebufferTextureLayer(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,At.get(k).__webglTexture,O,_e+di),R.blitFramebuffer(It,Xt,lt,bt,Dt,re,lt,bt,R.DEPTH_BUFFER_BIT,R.NEAREST)):be?R.copyTexSubImage3D(Ft,O,Dt,re,_e+di,It,Xt,lt,bt):R.copyTexSubImage2D(Ft,O,Dt,re,_e+di,It,Xt,lt,bt);dt.bindFramebuffer(R.READ_FRAMEBUFFER,null),dt.bindFramebuffer(R.DRAW_FRAMEBUFFER,null)}else be?T.isDataTexture||T.isData3DTexture?R.texSubImage3D(Ft,O,Dt,re,_e,lt,bt,Lt,Ke,le,ye.data):k.isCompressedArrayTexture?R.compressedTexSubImage3D(Ft,O,Dt,re,_e,lt,bt,Lt,Ke,ye.data):R.texSubImage3D(Ft,O,Dt,re,_e,lt,bt,Lt,Ke,le,ye):T.isDataTexture?R.texSubImage2D(R.TEXTURE_2D,O,Dt,re,lt,bt,Ke,le,ye.data):T.isCompressedTexture?R.compressedTexSubImage2D(R.TEXTURE_2D,O,Dt,re,ye.width,ye.height,Ke,ye.data):R.texSubImage2D(R.TEXTURE_2D,O,Dt,re,lt,bt,Ke,le,ye);R.pixelStorei(R.UNPACK_ROW_LENGTH,Gn),R.pixelStorei(R.UNPACK_IMAGE_HEIGHT,ce),R.pixelStorei(R.UNPACK_SKIP_PIXELS,_n),R.pixelStorei(R.UNPACK_SKIP_ROWS,os),R.pixelStorei(R.UNPACK_SKIP_IMAGES,sn),O===0&&k.generateMipmaps&&R.generateMipmap(Ft),dt.unbindTexture()},this.copyTextureToTexture3D=function(T,k,X=null,Z=null,O=0){return T.isTexture!==!0&&(gr("WebGLRenderer: copyTextureToTexture3D function signature has changed."),X=arguments[0]||null,Z=arguments[1]||null,T=arguments[2],k=arguments[3],O=arguments[4]||0),gr('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(T,k,X,Z,O)},this.initRenderTarget=function(T){At.get(T).__webglFramebuffer===void 0&&A.setupRenderTarget(T)},this.initTexture=function(T){T.isCubeTexture?A.setTextureCube(T,0):T.isData3DTexture?A.setTexture3D(T,0):T.isDataArrayTexture||T.isCompressedArrayTexture?A.setTexture2DArray(T,0):A.setTexture2D(T,0),dt.unbindTexture()},this.resetState=function(){C=0,E=0,P=null,dt.reset(),ne.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ei}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorspace=ie._getDrawingBufferColorSpace(t),e.unpackColorSpace=ie._getUnpackColorSpace()}};var $o=class extends Be{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new On,this.environmentIntensity=1,this.environmentRotation=new On,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}},bc=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=sc,this.updateRanges=[],this.version=0,this.uuid=ni()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,i){t*=this.stride,i*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[i+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=ni()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),i=new this.constructor(e,this.stride);return i.setUsage(this.usage),i}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=ni()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},Ge=new D,Wo=class n{constructor(t,e,i,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=i,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,i=this.data.count;e<i;e++)Ge.fromBufferAttribute(this,e),Ge.applyMatrix4(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Ge.fromBufferAttribute(this,e),Ge.applyNormalMatrix(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Ge.fromBufferAttribute(this,e),Ge.transformDirection(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}getComponent(t,e){let i=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(i=Tn(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=de(i,this.array)),this.data.array[t*this.data.stride+this.offset+e]=i,this}setX(t,e){return this.normalized&&(e=de(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=de(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=de(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=de(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=Tn(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=Tn(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=Tn(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=Tn(e,this.array)),e}setXY(t,e,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=de(e,this.array),i=de(i,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=i,this}setXYZ(t,e,i,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=de(e,this.array),i=de(i,this.array),s=de(s,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=de(e,this.array),i=de(i,this.array),s=de(s,this.array),r=de(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new Ye(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new n(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},Ai=class extends ai{static get type(){return"SpriteMaterial"}constructor(t){super(),this.isSpriteMaterial=!0,this.color=new ee(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Ss,ur=new D,ws=new D,Ts=new D,Es=new Wt,dr=new Wt,_d=new ge,vo=new D,fr=new D,yo=new D,Ou=new Wt,ml=new Wt,Bu=new Wt,Ji=class extends Be{constructor(t=new Ai){if(super(),this.isSprite=!0,this.type="Sprite",Ss===void 0){Ss=new tn;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new bc(e,5);Ss.setIndex([0,1,2,0,2,3]),Ss.setAttribute("position",new Wo(i,3,0,!1)),Ss.setAttribute("uv",new Wo(i,2,3,!1))}this.geometry=Ss,this.material=t,this.center=new Wt(.5,.5)}raycast(t,e){t.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),ws.setFromMatrixScale(this.matrixWorld),_d.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),Ts.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&ws.multiplyScalar(-Ts.z);let i=this.material.rotation,s,r;i!==0&&(r=Math.cos(i),s=Math.sin(i));let o=this.center;bo(vo.set(-.5,-.5,0),Ts,o,ws,s,r),bo(fr.set(.5,-.5,0),Ts,o,ws,s,r),bo(yo.set(.5,.5,0),Ts,o,ws,s,r),Ou.set(0,0),ml.set(1,0),Bu.set(1,1);let a=t.ray.intersectTriangle(vo,fr,yo,!1,ur);if(a===null&&(bo(fr.set(-.5,.5,0),Ts,o,ws,s,r),ml.set(0,1),a=t.ray.intersectTriangle(vo,yo,fr,!1,ur),a===null))return;let l=t.ray.origin.distanceTo(ur);l<t.near||l>t.far||e.push({distance:l,point:ur.clone(),uv:bi.getInterpolation(ur,vo,fr,yo,Ou,ml,Bu,new Wt),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}};function bo(n,t,e,i,s,r){Es.subVectors(n,e).addScalar(.5).multiply(i),s!==void 0?(dr.x=r*Es.x-s*Es.y,dr.y=s*Es.x+r*Es.y):dr.copy(Es),n.copy(t),n.x+=dr.x,n.y+=dr.y,n.applyMatrix4(_d)}var zs=class extends ai{static get type(){return"LineBasicMaterial"}constructor(t){super(),this.isLineBasicMaterial=!0,this.color=new ee(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},Go=new D,Xo=new D,zu=new ge,pr=new Ki,Mo=new Os,gl=new D,Hu=new D,Mc=class extends Be{constructor(t=new tn,e=new zs){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,i=[0];for(let s=1,r=e.count;s<r;s++)Go.fromBufferAttribute(e,s-1),Xo.fromBufferAttribute(e,s),i[s]=i[s-1],i[s]+=Go.distanceTo(Xo);t.setAttribute("lineDistance",new Pe(i,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){let i=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,o=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Mo.copy(i.boundingSphere),Mo.applyMatrix4(s),Mo.radius+=r,t.ray.intersectsSphere(Mo)===!1)return;zu.copy(s).invert(),pr.copy(t.ray).applyMatrix4(zu);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=this.isLineSegments?2:1,h=i.index,d=i.attributes.position;if(h!==null){let m=Math.max(0,o.start),x=Math.min(h.count,o.start+o.count);for(let g=m,p=x-1;g<p;g+=c){let u=h.getX(g),M=h.getX(g+1),_=So(this,t,pr,l,u,M);_&&e.push(_)}if(this.isLineLoop){let g=h.getX(x-1),p=h.getX(m),u=So(this,t,pr,l,g,p);u&&e.push(u)}}else{let m=Math.max(0,o.start),x=Math.min(d.count,o.start+o.count);for(let g=m,p=x-1;g<p;g+=c){let u=So(this,t,pr,l,g,g+1);u&&e.push(u)}if(this.isLineLoop){let g=So(this,t,pr,l,x-1,m);g&&e.push(g)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function So(n,t,e,i,s,r){let o=n.geometry.attributes.position;if(Go.fromBufferAttribute(o,s),Xo.fromBufferAttribute(o,r),e.distanceSqToSegment(Go,Xo,gl,Hu)>i)return;gl.applyMatrix4(n.matrixWorld);let l=t.ray.origin.distanceTo(gl);if(!(l<t.near||l>t.far))return{distance:l,point:Hu.clone().applyMatrix4(n.matrixWorld),index:s,face:null,faceIndex:null,barycoord:null,object:n}}var Vu=new D,$u=new D,Er=class extends Mc{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,i=[];for(let s=0,r=e.count;s<r;s+=2)Vu.fromBufferAttribute(e,s),$u.fromBufferAttribute(e,s+1),i[s]=s===0?0:i[s-1],i[s+1]=i[s]+Vu.distanceTo($u);t.setAttribute("lineDistance",new Pe(i,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var Hs=class extends un{constructor(t,e,i,s,r,o,a,l,c){super(t,e,i,s,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Zo=class n extends tn{constructor(t=1,e=32,i=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));let l=Math.min(o+a,Math.PI),c=0,h=[],f=new D,d=new D,m=[],x=[],g=[],p=[];for(let u=0;u<=i;u++){let M=[],_=u/i,b=0;u===0&&o===0?b=.5/e:u===i&&l===Math.PI&&(b=-.5/e);for(let L=0;L<=e;L++){let C=L/e;f.x=-t*Math.cos(s+C*r)*Math.sin(o+_*a),f.y=t*Math.cos(o+_*a),f.z=t*Math.sin(s+C*r)*Math.sin(o+_*a),x.push(f.x,f.y,f.z),d.copy(f).normalize(),g.push(d.x,d.y,d.z),p.push(C+b,1-_),M.push(c++)}h.push(M)}for(let u=0;u<i;u++)for(let M=0;M<e;M++){let _=h[u][M+1],b=h[u][M],L=h[u+1][M],C=h[u+1][M+1];(u!==0||o>0)&&m.push(_,b,C),(u!==i-1||l<Math.PI)&&m.push(b,L,C)}this.setIndex(m),this.setAttribute("position",new Pe(x,3)),this.setAttribute("normal",new Pe(g,3)),this.setAttribute("uv",new Pe(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var en=class extends ai{static get type(){return"MeshStandardMaterial"}constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.color=new ee(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new ee(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ld,this.normalScale=new Wt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new On,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};function wo(n,t,e){return!n||!e&&n.constructor===t?n:typeof t.BYTES_PER_ELEMENT=="number"?new t(n):Array.prototype.slice.call(n)}function U_(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}var Vs=class{constructor(t,e,i,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(i),this.sampleValues=e,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,i=this._cachedIndex,s=e[i],r=e[i-1];n:{t:{let o;e:{i:if(!(t<s)){for(let a=i+2;;){if(s===void 0){if(t<r)break i;return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===a)break;if(r=s,s=e[++i],t<s)break t}o=e.length;break e}if(!(t>=r)){let a=e[1];t<a&&(i=2,r=a);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=e[--i-1],t>=r)break t}o=i,i=0;break e}break n}for(;i<o;){let a=i+o>>>1;t<e[a]?o=a:i=a+1}if(s=e[i],r=e[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=t*s;for(let o=0;o!==s;++o)e[o]=i[r+o];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Sc=class extends Vs{constructor(t,e,i,s){super(t,e,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Vh,endingEnd:Vh}}intervalChanged_(t,e,i){let s=this.parameterPositions,r=t-2,o=t+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case $h:r=t,a=2*e-i;break;case Wh:r=s.length-2,a=e+s[r]-s[r+1];break;default:r=t,a=i}if(l===void 0)switch(this.getSettings_().endingEnd){case $h:o=t,l=2*i-e;break;case Wh:o=1,l=i+s[1]-s[0];break;default:o=t-1,l=e}let c=(i-e)*.5,h=this.valueSize;this._weightPrev=c/(e-a),this._weightNext=c/(l-i),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(t,e,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=this._offsetPrev,f=this._offsetNext,d=this._weightPrev,m=this._weightNext,x=(i-e)/(s-e),g=x*x,p=g*x,u=-d*p+2*d*g-d*x,M=(1+d)*p+(-1.5-2*d)*g+(-.5+d)*x+1,_=(-1-m)*p+(1.5+m)*g+.5*x,b=m*p-m*g;for(let L=0;L!==a;++L)r[L]=u*o[h+L]+M*o[c+L]+_*o[l+L]+b*o[f+L];return r}},wc=class extends Vs{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=(i-e)/(s-e),f=1-h;for(let d=0;d!==a;++d)r[d]=o[c+d]*f+o[l+d]*h;return r}},Tc=class extends Vs{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t){return this.copySampleValue_(t-1)}},Rn=class{constructor(t,e,i,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=wo(e,this.TimeBufferType),this.values=wo(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,i;if(e.toJSON!==this.toJSON)i=e.toJSON(t);else{i={name:t.name,times:wo(t.times,Array),values:wo(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(i.interpolation=s)}return i.type=t.ValueTypeName,i}InterpolantFactoryMethodDiscrete(t){return new Tc(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new wc(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Sc(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case Po:e=this.InterpolantFactoryMethodDiscrete;break;case ic:e=this.InterpolantFactoryMethodLinear;break;case Va:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return console.warn("THREE.KeyframeTrack:",i),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Po;case this.InterpolantFactoryMethodLinear:return ic;case this.InterpolantFactoryMethodSmooth:return Va}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]*=t}return this}trim(t,e){let i=this.times,s=i.length,r=0,o=s-1;for(;r!==s&&i[r]<t;)++r;for(;o!==-1&&i[o]>e;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=i.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let i=this.times,s=this.values,r=i.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let l=i[a];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,l),t=!1;break}if(o!==null&&o>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,l,o),t=!1;break}o=l}if(s!==void 0&&U_(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===Va,r=t.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=t[a],h=t[a+1];if(c!==h&&(a!==1||c!==t[0]))if(s)l=!0;else{let f=a*i,d=f-i,m=f+i;for(let x=0;x!==i;++x){let g=e[f+x];if(g!==e[d+x]||g!==e[m+x]){l=!0;break}}}if(l){if(a!==o){t[o]=t[a];let f=a*i,d=o*i;for(let m=0;m!==i;++m)e[d+m]=e[f+m]}++o}}if(r>0){t[o]=t[r];for(let a=r*i,l=o*i,c=0;c!==i;++c)e[l+c]=e[a+c];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*i)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),i=this.constructor,s=new i(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};Rn.prototype.TimeBufferType=Float32Array;Rn.prototype.ValueBufferType=Float32Array;Rn.prototype.DefaultInterpolation=ic;var Qi=class extends Rn{constructor(t,e,i){super(t,e,i)}};Qi.prototype.ValueTypeName="bool";Qi.prototype.ValueBufferType=Array;Qi.prototype.DefaultInterpolation=Po;Qi.prototype.InterpolantFactoryMethodLinear=void 0;Qi.prototype.InterpolantFactoryMethodSmooth=void 0;var Ec=class extends Rn{};Ec.prototype.ValueTypeName="color";var Ac=class extends Rn{};Ac.prototype.ValueTypeName="number";var Cc=class extends Vs{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(i-e)/(s-e),c=t*a;for(let h=c+a;c!==h;c+=4)Cn.slerpFlat(r,0,o,c-a,o,c,l);return r}},Yo=class extends Rn{InterpolantFactoryMethodLinear(t){return new Cc(this.times,this.values,this.getValueSize(),t)}};Yo.prototype.ValueTypeName="quaternion";Yo.prototype.InterpolantFactoryMethodSmooth=void 0;var ts=class extends Rn{constructor(t,e,i){super(t,e,i)}};ts.prototype.ValueTypeName="string";ts.prototype.ValueBufferType=Array;ts.prototype.DefaultInterpolation=Po;ts.prototype.InterpolantFactoryMethodLinear=void 0;ts.prototype.InterpolantFactoryMethodSmooth=void 0;var Rc=class extends Rn{};Rc.prototype.ValueTypeName="vector";var Pc=class{constructor(t,e,i){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,f){return c.push(h,f),this},this.removeHandler=function(h){let f=c.indexOf(h);return f!==-1&&c.splice(f,2),this},this.getHandler=function(h){for(let f=0,d=c.length;f<d;f+=2){let m=c[f],x=c[f+1];if(m.global&&(m.lastIndex=0),m.test(h))return x}return null}}},N_=new Pc,Lc=class{constructor(t){this.manager=t!==void 0?t:N_,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let i=this;return new Promise(function(s,r){i.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}};Lc.DEFAULT_MATERIAL_NAME="__DEFAULT";var Ar=class extends Be{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new ee(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}},qo=class extends Ar{constructor(t,e,i){super(t,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Be.DEFAULT_UP),this.updateMatrix(),this.groundColor=new ee(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}},xl=new ge,Wu=new D,Gu=new D,jo=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Wt(512,512),this.map=null,this.mapPass=null,this.matrix=new ge,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Tr,this._frameExtents=new Wt(1,1),this._viewportCount=1,this._viewports=[new me(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera,i=this.matrix;Wu.setFromMatrixPosition(t.matrixWorld),e.position.copy(Wu),Gu.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Gu),e.updateMatrixWorld(),xl.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(xl),i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(xl)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}};var Xu=new ge,mr=new D,_l=new D,Ic=class extends jo{constructor(){super(new $e(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new Wt(4,2),this._viewportCount=6,this._viewports=[new me(2,1,1,1),new me(0,1,1,1),new me(3,1,1,1),new me(1,1,1,1),new me(3,0,1,1),new me(1,0,1,1)],this._cubeDirections=[new D(1,0,0),new D(-1,0,0),new D(0,0,1),new D(0,0,-1),new D(0,1,0),new D(0,-1,0)],this._cubeUps=[new D(0,1,0),new D(0,1,0),new D(0,1,0),new D(0,1,0),new D(0,0,1),new D(0,0,-1)]}updateMatrices(t,e=0){let i=this.camera,s=this.matrix,r=t.distance||i.far;r!==i.far&&(i.far=r,i.updateProjectionMatrix()),mr.setFromMatrixPosition(t.matrixWorld),i.position.copy(mr),_l.copy(i.position),_l.add(this._cubeDirections[e]),i.up.copy(this._cubeUps[e]),i.lookAt(_l),i.updateMatrixWorld(),s.makeTranslation(-mr.x,-mr.y,-mr.z),Xu.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Xu)}},Ko=class extends Ar{constructor(t,e,i=0,s=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=s,this.shadow=new Ic}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}},Dc=class extends jo{constructor(){super(new Bo(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Cr=class extends Ar{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Be.DEFAULT_UP),this.updateMatrix(),this.target=new Be,this.shadow=new Dc}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}};var Xc="\\[\\]\\.:\\/",F_=new RegExp("["+Xc+"]","g"),Zc="[^"+Xc+"]",k_="[^"+Xc.replace("\\.","")+"]",O_=/((?:WC+[\/:])*)/.source.replace("WC",Zc),B_=/(WCOD+)?/.source.replace("WCOD",k_),z_=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Zc),H_=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Zc),V_=new RegExp("^"+O_+B_+z_+H_+"$"),$_=["material","materials","bones","map"],Uc=class{constructor(t,e,i){let s=i||Se.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(t,e)}setValue(t,e){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].unbind()}},Se=class n{constructor(t,e,i){this.path=e,this.parsedPath=i||n.parseTrackName(e),this.node=n.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new n.Composite(t,e,i):new n(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(F_,"")}static parseTrackName(t){let e=V_.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);$_.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){let i=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let l=i(a.children);if(l)return l}return null},s=i(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)t[e++]=i[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,i=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=n.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=e.objectIndex;switch(i){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(c!==void 0){if(t[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let o=t[s];if(o===void 0){let c=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.needsUpdate!==void 0?a=this.Versioning.NeedsUpdate:t.matrixWorldNeedsUpdate!==void 0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Se.Composite=Uc;Se.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Se.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Se.prototype.GetterByBindingType=[Se.prototype._getValue_direct,Se.prototype._getValue_array,Se.prototype._getValue_arrayElement,Se.prototype._getValue_toArray];Se.prototype.SetterByBindingTypeAndVersioning=[[Se.prototype._setValue_direct,Se.prototype._setValue_direct_setNeedsUpdate,Se.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Se.prototype._setValue_array,Se.prototype._setValue_array_setNeedsUpdate,Se.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Se.prototype._setValue_arrayElement,Se.prototype._setValue_arrayElement_setNeedsUpdate,Se.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Se.prototype._setValue_fromArray,Se.prototype._setValue_fromArray_setNeedsUpdate,Se.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var ay=new Float32Array(1);var Zu=new ge,Jo=class{constructor(t,e,i=0,s=1/0){this.ray=new Ki(t,e),this.near=i,this.far=s,this.camera=null,this.layers=new wr,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return Zu.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Zu),this}intersectObject(t,e=!0,i=[]){return Nc(t,this,i,e),i.sort(Yu),i}intersectObjects(t,e=!0,i=[]){for(let s=0,r=t.length;s<r;s++)Nc(t[s],this,i,e);return i.sort(Yu),i}};function Yu(n,t){return n.distance-t.distance}function Nc(n,t,e,i){let s=!0;if(n.layers.test(t.layers)&&n.raycast(t,e)===!1&&(s=!1),s===!0&&i===!0){let r=n.children;for(let o=0,a=r.length;o<a;o++)Nc(r[o],t,e,!0)}}var Rr=class{constructor(t=1,e=0,i=0){return this.radius=t,this.phi=e,this.theta=i,this}set(t,e,i){return this.radius=t,this.phi=e,this.theta=i,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=Math.max(1e-6,Math.min(Math.PI-1e-6,this.phi)),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,i){return this.radius=Math.sqrt(t*t+e*e+i*i),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,i),this.phi=Math.acos(Ve(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var Qo=class extends ri{constructor(t,e=null){super(),this.object=t,this.domElement=e,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(){}disconnect(){}dispose(){}update(){}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"170"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="170");function W_(n,t,e){let i=[];function s(r,o,a,l){let c=new D(...a),h=new D(...l);i.push({key:r,title:o,start:c,end:h,length:c.distanceTo(h)})}if(n==="kang"){let{kangX0:r,kangX1:o,kangZ0:a,kangZ1:l,kangH:c}=e;s("kangL","\u7095\u957F",[r,c,l],[o,c,l]),s("kangW","\u7095\u5BBD",[o,c,a],[o,c,l])}else if(n==="room")s("roomL","\u623F\u957F",[0,0,t.roomW],[t.roomL,0,t.roomW]),s("roomW","\u8FDB\u6DF1",[t.roomL,0,0],[t.roomL,0,t.roomW]),s("roomH","\u5C42\u9AD8",[0,0,0],[0,t.roomH,0]);else if(n==="stove"){let{stoveX0:r,stoveX1:o,stoveZ0:a,stoveZ1:l,stoveH:c}=e;s("stoveL","\u7076\u957F",[r,c,l],[o,c,l]),s("stoveW","\u7076\u5BBD",[r,c,a],[r,c,l]),s("chimH","\u70DF\u56F1\u9AD8",[e.chimX1,0,e.chimZ1],[e.chimX1,t.chimH,e.chimZ1])}else if(n==="openings"){let{window:r,door:o}=e.layout;r&&(s("windowW","\u7A97\u5BBD",[r.x0,r.y1,r.z0],[r.x1,r.y1,r.z1]),s("windowH","\u7A97\u9AD8",[r.x0,r.y0,r.z0],[r.x0,r.y1,r.z0])),o&&s("doorW","\u95E8\u5BBD",[o.x0,0,o.z0],[o.x1,0,o.z1])}return i}function G_(n,t){let e=new Jo;e.setFromCamera(t,n.camera);let i=[];for(let s of Object.values(n.groups))s.traverseVisible(r=>{r.isMesh&&i.push(r)});for(let s of e.intersectObjects(i,!1)){let r=s.object.material,o=Array.isArray(r)?r[s.face.materialIndex]:r;if(!o.visible||o.opacity===0||o.clippingPlanes?.some(l=>l.distanceToPoint(s.point)<-1e-6))continue;let a=s.point.clone().project(n.camera).z;if(a>=-1&&a<=1)return s.point}return null}var Lr=n=>Math.round(n*1e3)+" mm",Yc=(n,t,e)=>Math.max(t,Math.min(n,e));function yd(n,t,e){let i=n.renderer.domElement,s=document.querySelector("#dimensions"),r=document.querySelector("#btnMeasure"),o=s.querySelector(".dim-tags"),a=s.querySelector("svg"),l=s.querySelector("[role=status]"),c=s.querySelector("#dimClear"),h=document.querySelector("#dimensionDialog"),f=h.querySelector("#dimValue"),d="kang",m=[],x=[],g=null,p,u=new ge,M=new ge,_,b;function L(S=!1){if(s.hidden)return;let{camera:N,root:B}=n,W=i.clientWidth,H=i.clientHeight;if(M.multiplyMatrices(N.projectionMatrix,N.matrixWorldInverse),d!=="room"&&d!=="distance"&&M.multiply(B.matrixWorld),!S&&_===W&&b===H&&u.equals(M))return;u.copy(M),_=W,b=H;function $(rt){let{x:it,y:Ut,z:I}=rt.clone().applyMatrix4(M);return I>=-1&&I<=1?[(1+it)*W/2,(1-Ut)*H/2]:null}let G=rt=>`<circle cx="${rt[0]}" cy="${rt[1]}" r="3.5"/>`,z=(rt,it)=>`<path d="M${rt} L${it}"/>`,tt=[],ct=[];if(d==="distance"){let rt=m.map($).filter(Boolean);rt.length===2&&tt.push(z(...rt)),tt.push(...rt.map(G))}else{let rt=s.querySelector(".dim-tools").offsetHeight+28,it=H-l.parentElement.offsetHeight-28;for(let{start:Ut,end:I,button:q}of x){let et=$(Ut),J=$(I);if(q.hidden=!et||!J,q.hidden)continue;let at=[(et[0]+J[0])/2,(et[1]+J[1])/2],gt=Yc(at[0],60,W-60),St=[0,-36,36,-72,72,-108,108].map(Vt=>Yc(at[1],rt,it)+Vt).find(Vt=>Vt>=rt&&Vt<=it&&!ct.some(([Nt,Pt])=>Math.abs(gt-Nt)<116&&Math.abs(Vt-Pt)<34))??Yc(at[1],rt,it);ct.push([gt,St]),tt.push(z(et,J),G(et),G(J),`<path stroke-dasharray="3 3" d="M${at} L${gt},${St}"/>`),q.style.transform=`translate(${gt}px,${St}px) translate(-50%,-50%)`}}a.innerHTML=tt.join("")}function C({key:S,length:N}){let{min:B,max:W,step:H,label:$}=Zn.get(S);p=S,h.querySelector("#dimTitle").textContent=`\u4FEE\u6539${$} \xB7 ${Lr(N)}`;let G=S==="kangL"&&t.p.autoKang;h.querySelector("#dimHelp").textContent=`${B} \u81F3 ${W} m\uFF0C\u6BCF\u6B21\u8C03\u8282 ${H} m\u3002`+(G?"\u5E94\u7528\u540E\u5C06\u5173\u95ED\u7095\u957F\u81EA\u52A8\u9002\u914D\u3002":"");let z=G?B+Math.round((N-B)/H)*H:t.p[S];Object.assign(f,{min:B,max:W,step:H,value:Number(z.toFixed(6))}),h.showModal(),f.select()}h.querySelector("#dimCancel").onclick=()=>h.close(),h.querySelector("form").onsubmit=S=>{S.preventDefault(),f.checkValidity()&&(h.close(),e(p,f.valueAsNumber))};function E(){g=null,m=[],c.hidden=!0,d==="distance"&&!s.hidden&&(l.textContent="\u4F9D\u6B21\u70B9\u9009\u4E24\u4E2A\u6A21\u578B\u8868\u9762\uFF0C\u6D4B\u91CF\u7A7A\u95F4\u76F4\u7EBF\u8DDD\u79BB",L(!0))}function P(){if(!s.hidden){E(),x=W_(d,t.p,t.g),o.replaceChildren();for(let S of x){let N=S.button=document.createElement("button");N.textContent=`${S.title} ${Lr(S.length)}`,N.dataset.dimension=S.key,N.title="\u70B9\u51FB\u4FEE\u6539"+Zn.get(S.key).label,N.onclick=()=>C(S),o.append(N)}d!=="distance"&&(l.textContent="\u70B9\u51FB\u5C3A\u5BF8\u4FEE\u6539"+(d==="kang"?` \xB7 \u7095\u9AD8 ${Lr(t.g.kangH)}\uFF08\u5404\u5C42\u5408\u8BA1\uFF09`:d==="openings"&&!t.g.layout.door?" \xB7 \u5F53\u524D\u6CA1\u6709\u53EF\u6807\u6CE8\u7684\u623F\u95E8":" \xB7 \u53EF\u62D6\u52A8\u65CB\u8F6C\u89C6\u89D2")),L(!0)}}function w(S){d=S;for(let N of s.querySelectorAll("[data-measure]"))N.classList.toggle("on",N.dataset.measure===d),N.setAttribute("aria-pressed",N.dataset.measure===d);i.classList.toggle("picking",d==="distance"),P()}function v(S){s.hidden=!S,s.parentElement.classList.toggle("measuring",S),r.setAttribute("aria-pressed",S),r.classList.toggle("on",S),n.onRendered=S?L:null,S?(w(d),s.scrollIntoView({block:"nearest"})):(i.classList.remove("picking"),E())}r.onclick=()=>v(s.hidden),s.querySelector("#dimClose").onclick=()=>v(!1);for(let S of s.querySelectorAll("[data-measure]"))S.onclick=()=>w(S.dataset.measure);return c.onclick=E,i.addEventListener("pointerdown",S=>{g=!s.hidden&&d==="distance"&&S.isPrimary&&S.button===0?S:null}),i.addEventListener("pointercancel",()=>{g=null}),i.addEventListener("pointermove",S=>{g&&Math.hypot(S.clientX-g.clientX,S.clientY-g.clientY)>5&&(g=null)}),i.addEventListener("pointerup",S=>{if(!g||S.pointerId!==g.pointerId)return;g=null;let N=i.getBoundingClientRect(),B=G_(n,{x:2*(S.clientX-N.left)/N.width-1,y:1-2*(S.clientY-N.top)/N.height});if(!B){l.textContent="\u672A\u9009\u4E2D\u5B9E\u4F53\uFF0C\u8BF7\u70B9\u51FB\u53EF\u89C1\u7684\u6A21\u578B\u8868\u9762";return}m.length===2&&(m=[]),m.push(B),c.hidden=!1,l.textContent=m.length===1?"\u5DF2\u9009\u8D77\u70B9\uFF0C\u8BF7\u70B9\u9009\u7EC8\u70B9":`\u76F4\u7EBF\u8DDD\u79BB ${Lr(m[0].distanceTo(B))} \xB7 \u9AD8\u5DEE ${Lr(Math.abs(m[0].y-B.y))}`,L(!0)}),{rebuild:P,clearPoints:E,setAvailable(S){!S&&!s.hidden&&v(!1),r.disabled=!S,r.title=S?"\u4FEE\u6539\u6A21\u578B\u5C3A\u5BF8\u6216\u6D4B\u91CF\u4EFB\u610F\u4E24\u70B9\u8DDD\u79BB":"\u8BF7\u9000\u51FA\u642D\u5EFA\u6216\u6559\u5B66\u5E76\u5C06\u5C55\u5F00\u8C03\u81F3 0%"}}}var bd=400,is=38,Ir=392,Nr=56,Dr="#c2410c",Ur="#1a6fb4";function X_(n,t,e){let i="",s=0;for(let r=1;r<=n.length;r++){let o=n[s];n[r]!==o&&(o&&(i+=`<rect x="${t(s)}" y="${Nr}" width="${(t(r)-t(s)).toFixed(2)}" height="${e}" fill="${o>1?"#f6c88f":"#fdecd9"}"/>`),s=r)}return i}function Md(n,t,e,i,s){let r=!!s,o=r?1:10,a=t.length-1,l=r?142:116,c=Nr+l,h=[...t,...e,i];r&&h.push(12);let f=Math.min(...h),d=Math.max(...h),m=Math.max(d-f,1),x=S=>is+S/a*(Ir-is),g=S=>(Nr+5+(d-S)/m*(l-10)).toFixed(1),p=(S,N)=>`<path d="${S.map((B,W)=>`${W?"L":"M"}${x(W).toFixed(1)},${g(B)}`).join("")}" fill="none" stroke="${N}" stroke-linejoin="round" stroke-width="2.6"/>`,u=(S,N,B,W)=>`
    <path d="M${W} 37 h22 M${is} ${g(S)} H${Ir}" fill="none" stroke="${N}" stroke-width="1.3" stroke-dasharray="5 4" opacity=".75"/>
    <text x="${W+26}" y="41" fill="${N}">${B} ${S}\u2103</text>`,M="",_=Math.max(5,Math.round(m/25)*5);for(let S=Math.ceil(f/_)*_;S<=d;S+=_)M+=`<path stroke="#e8e3db" d="M${is} ${g(S)} H${Ir}"/>
      <text x="${is-6}" y="${g(S)}" dy="4" text-anchor="end">${S}</text>`;for(let S=0;S<=a;S+=(r?6:2)*60/o){let N=S*o/60;M+=`<path stroke="#edeae4" d="M${x(S)} ${Nr} V${c}"/>
      <text x="${x(S)}" y="${c+18}" text-anchor="${S===a?"end":"middle"}">${r?N+":00":N+"h"}</text>`}n.tabIndex=0,n.setAttribute("role","slider"),n.setAttribute("aria-label",r?"\u6A21\u62DF\u7B2C 4 \u5929\u6E29\u5EA6\uFF0C\u6309\u5206\u949F\u67E5\u770B":"\u8FDE\u7EED\u52A0\u70ED\u6E29\u5EA6\uFF0C\u6BCF 10 \u5206\u949F\u4E00\u4E2A\u8BFB\u6570"),n.setAttribute("aria-valuemin",0),n.setAttribute("aria-valuemax",a*o),n.innerHTML=`<svg viewBox="0 0 ${bd} ${c+24}" aria-hidden="true" fill="#6a635b" font-size="13" style="font-variant-numeric:tabular-nums">
    <g font-size="15" font-weight="600">
      <text x="2" y="18" fill="#3e3832"></text>
      <circle cx="148" cy="13" r="4" fill="${Dr}"/><text x="160" y="18" fill="${Dr}"></text>
      <circle cx="278" cy="13" r="4" fill="${Ur}"/><text x="290" y="18" fill="${Ur}"></text>
    </g>
    <text x="${Ir}" y="41" text-anchor="end">\u6ED1\u52A8\u67E5\u770B\u8BFB\u6570</text>
    ${r?X_(s,x,l):""}${M}
    ${u(i,Dr,"\u76EE\u6807\u7095\u6E29",2)}
    ${r?u(12,Ur,"\u5BA4\u6E29\u4E0B\u9650",142):""}
    ${p(e,Ur)}${p(t,Dr)}
    <g class="chart-cursor">
      <path d="M0 ${Nr} V${c}" stroke="#817669" stroke-dasharray="3 3"/>
      <circle r="5" fill="${Dr}" stroke="white" stroke-width="2"/>
      <circle r="5" fill="${Ur}" stroke="white" stroke-width="2"/>
    </g>
  </svg>`;let b=n.querySelectorAll("g text"),L=n.querySelector(".chart-cursor"),C=L.querySelectorAll("circle"),E;function P(S){if(S=Math.max(0,Math.min(a,S)),E===S)return;E=S;let N=S*o,B=Math.floor(N/60),W=String(N%60).padStart(2,"0"),$=[r?`${String(B).padStart(2,"0")}:${W}`:`${B} \u5C0F\u65F6 ${W} \u5206`,`\u7095\u9762 ${ht(t[S])}\u2103`,`\u5BA4\u6E29 ${ht(e[S])}\u2103`];b.forEach((G,z)=>{G.textContent=$[z]}),n.setAttribute("aria-valuenow",N),n.setAttribute("aria-valuetext",$.join("\uFF0C")),L.setAttribute("transform",`translate(${x(S)} 0)`),C[0].setAttribute("cy",g(t[S])),C[1].setAttribute("cy",g(e[S]))}let w=S=>{let N=n.getBoundingClientRect(),B=(S.clientX-N.left)/N.width*bd;P(Math.round((B-is)/(Ir-is)*a))},v;n.onpointerdown=S=>{S.pointerType==="touch"?v=S.isPrimary?S:null:w(S)},n.onpointermove=S=>{(S.pointerType!=="touch"||v&&Math.abs(S.clientX-v.clientX)>Math.abs(S.clientY-v.clientY))&&w(S)},n.onpointerup=S=>{v&&S.pointerType==="touch"&&w(S),v=null},n.onpointercancel=()=>{v=null},n.onkeydown=S=>{let N={ArrowRight:E+1,ArrowUp:E+1,ArrowLeft:E-1,ArrowDown:E-1,PageUp:E+60/o,PageDown:E-60/o,Home:0,End:a};!Object.hasOwn(N,S.key)||S.altKey||S.ctrlKey||S.metaKey||(S.preventDefault(),S.stopPropagation(),P(N[S.key]))},P(a/2)}function Sd(n,{sim:t,forecast:e},{surfT:i}){let s=e.cold.curve;Md(n.querySelector("[data-chart=cold]"),s.map(r=>r[1]),s.map(r=>r[2]),i),Md(n.querySelector("[data-chart=day]"),[t.startTk,...t.Tk],[t.startTr,...t.Tr],i,t.fire)}var wd={type:"change"},jc={type:"start"},Ed={type:"end"},ia=new Ki,Td=new cn,Z_=Math.cos(70*zn.DEG2RAD),De=new D,nn=2*Math.PI,xe={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},qc=1e-6,sa=class extends Qo{constructor(t,e=null){super(t,e),this.state=xe.NONE,this.enabled=!0,this.target=new D,this.cursor=new D,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:es.ROTATE,MIDDLE:es.DOLLY,RIGHT:es.PAN},this.touches={ONE:ns.ROTATE,TWO:ns.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this._lastPosition=new D,this._lastQuaternion=new Cn,this._lastTargetPosition=new D,this._quat=new Cn().setFromUnitVectors(t.up,new D(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new Rr,this._sphericalDelta=new Rr,this._scale=1,this._panOffset=new D,this._rotateStart=new Wt,this._rotateEnd=new Wt,this._rotateDelta=new Wt,this._panStart=new Wt,this._panEnd=new Wt,this._panDelta=new Wt,this._dollyStart=new Wt,this._dollyEnd=new Wt,this._dollyDelta=new Wt,this._dollyDirection=new D,this._mouse=new Wt,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=q_.bind(this),this._onPointerDown=Y_.bind(this),this._onPointerUp=j_.bind(this),this._onContextMenu=iv.bind(this),this._onMouseWheel=Q_.bind(this),this._onKeyDown=tv.bind(this),this._onTouchStart=ev.bind(this),this._onTouchMove=nv.bind(this),this._onMouseDown=K_.bind(this),this._onMouseMove=J_.bind(this),this._interceptControlDown=sv.bind(this),this._interceptControlUp=rv.bind(this),this.domElement!==null&&this.connect(),this.update()}connect(){this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(t){t.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=t}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(wd),this.update(),this.state=xe.NONE}update(t=null){let e=this.object.position;De.copy(e).sub(this.target),De.applyQuaternion(this._quat),this._spherical.setFromVector3(De),this.autoRotate&&this.state===xe.NONE&&this._rotateLeft(this._getAutoRotationAngle(t)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let i=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(i)&&isFinite(s)&&(i<-Math.PI?i+=nn:i>Math.PI&&(i-=nn),s<-Math.PI?s+=nn:s>Math.PI&&(s-=nn),i<=s?this._spherical.theta=Math.max(i,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(i+s)/2?Math.max(i,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let o=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=o!=this._spherical.radius}if(De.setFromSpherical(this._spherical),De.applyQuaternion(this._quatInverse),e.copy(this.target).add(De),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let o=null;if(this.object.isPerspectiveCamera){let a=De.length();o=this._clampDistance(a*this._scale);let l=a-o;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),r=!!l}else if(this.object.isOrthographicCamera){let a=new D(this._mouse.x,this._mouse.y,0);a.unproject(this.object);let l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=l!==this.object.zoom;let c=new D(this._mouse.x,this._mouse.y,0);c.unproject(this.object),this.object.position.sub(c).add(a),this.object.updateMatrixWorld(),o=De.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;o!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(o).add(this.object.position):(ia.origin.copy(this.object.position),ia.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(ia.direction))<Z_?this.object.lookAt(this.target):(Td.setFromNormalAndCoplanarPoint(this.object.up,this.target),ia.intersectPlane(Td,this.target))))}else if(this.object.isOrthographicCamera){let o=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),o!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>qc||8*(1-this._lastQuaternion.dot(this.object.quaternion))>qc||this._lastTargetPosition.distanceToSquared(this.target)>qc?(this.dispatchEvent(wd),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(t){return t!==null?nn/60*this.autoRotateSpeed*t:nn/60/60*this.autoRotateSpeed}_getZoomScale(t){let e=Math.abs(t*.01);return Math.pow(.95,this.zoomSpeed*e)}_rotateLeft(t){this._sphericalDelta.theta-=t}_rotateUp(t){this._sphericalDelta.phi-=t}_panLeft(t,e){De.setFromMatrixColumn(e,0),De.multiplyScalar(-t),this._panOffset.add(De)}_panUp(t,e){this.screenSpacePanning===!0?De.setFromMatrixColumn(e,1):(De.setFromMatrixColumn(e,0),De.crossVectors(this.object.up,De)),De.multiplyScalar(t),this._panOffset.add(De)}_pan(t,e){let i=this.domElement;if(this.object.isPerspectiveCamera){let s=this.object.position;De.copy(s).sub(this.target);let r=De.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*t*r/i.clientHeight,this.object.matrix),this._panUp(2*e*r/i.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(t*(this.object.right-this.object.left)/this.object.zoom/i.clientWidth,this.object.matrix),this._panUp(e*(this.object.top-this.object.bottom)/this.object.zoom/i.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(t,e){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let i=this.domElement.getBoundingClientRect(),s=t-i.left,r=e-i.top,o=i.width,a=i.height;this._mouse.x=s/o*2-1,this._mouse.y=-(r/a)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(t){return Math.max(this.minDistance,Math.min(this.maxDistance,t))}_handleMouseDownRotate(t){this._rotateStart.set(t.clientX,t.clientY)}_handleMouseDownDolly(t){this._updateZoomParameters(t.clientX,t.clientX),this._dollyStart.set(t.clientX,t.clientY)}_handleMouseDownPan(t){this._panStart.set(t.clientX,t.clientY)}_handleMouseMoveRotate(t){this._rotateEnd.set(t.clientX,t.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(nn*this._rotateDelta.x/e.clientHeight),this._rotateUp(nn*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(t){this._dollyEnd.set(t.clientX,t.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(t){this._panEnd.set(t.clientX,t.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(t){this._updateZoomParameters(t.clientX,t.clientY),t.deltaY<0?this._dollyIn(this._getZoomScale(t.deltaY)):t.deltaY>0&&this._dollyOut(this._getZoomScale(t.deltaY)),this.update()}_handleKeyDown(t){let e=!1;switch(t.code){case this.keys.UP:t.ctrlKey||t.metaKey||t.shiftKey?this._rotateUp(nn*this.rotateSpeed/this.domElement.clientHeight):this._pan(0,this.keyPanSpeed),e=!0;break;case this.keys.BOTTOM:t.ctrlKey||t.metaKey||t.shiftKey?this._rotateUp(-nn*this.rotateSpeed/this.domElement.clientHeight):this._pan(0,-this.keyPanSpeed),e=!0;break;case this.keys.LEFT:t.ctrlKey||t.metaKey||t.shiftKey?this._rotateLeft(nn*this.rotateSpeed/this.domElement.clientHeight):this._pan(this.keyPanSpeed,0),e=!0;break;case this.keys.RIGHT:t.ctrlKey||t.metaKey||t.shiftKey?this._rotateLeft(-nn*this.rotateSpeed/this.domElement.clientHeight):this._pan(-this.keyPanSpeed,0),e=!0;break}e&&(t.preventDefault(),this.update())}_handleTouchStartRotate(t){if(this._pointers.length===1)this._rotateStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._rotateStart.set(i,s)}}_handleTouchStartPan(t){if(this._pointers.length===1)this._panStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panStart.set(i,s)}}_handleTouchStartDolly(t){let e=this._getSecondPointerPosition(t),i=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(i*i+s*s);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enablePan&&this._handleTouchStartPan(t)}_handleTouchStartDollyRotate(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enableRotate&&this._handleTouchStartRotate(t)}_handleTouchMoveRotate(t){if(this._pointers.length==1)this._rotateEnd.set(t.pageX,t.pageY);else{let i=this._getSecondPointerPosition(t),s=.5*(t.pageX+i.x),r=.5*(t.pageY+i.y);this._rotateEnd.set(s,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(nn*this._rotateDelta.x/e.clientHeight),this._rotateUp(nn*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(t){if(this._pointers.length===1)this._panEnd.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panEnd.set(i,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(t){let e=this._getSecondPointerPosition(t),i=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(i*i+s*s);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let o=(t.pageX+e.x)*.5,a=(t.pageY+e.y)*.5;this._updateZoomParameters(o,a)}_handleTouchMoveDollyPan(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enablePan&&this._handleTouchMovePan(t)}_handleTouchMoveDollyRotate(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enableRotate&&this._handleTouchMoveRotate(t)}_addPointer(t){this._pointers.push(t.pointerId)}_removePointer(t){delete this._pointerPositions[t.pointerId];for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId){this._pointers.splice(e,1);return}}_isTrackingPointer(t){for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId)return!0;return!1}_trackPointer(t){let e=this._pointerPositions[t.pointerId];e===void 0&&(e=new Wt,this._pointerPositions[t.pointerId]=e),e.set(t.pageX,t.pageY)}_getSecondPointerPosition(t){let e=t.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[e]}_customWheelEvent(t){let e=t.deltaMode,i={clientX:t.clientX,clientY:t.clientY,deltaY:t.deltaY};switch(e){case 1:i.deltaY*=16;break;case 2:i.deltaY*=100;break}return t.ctrlKey&&!this._controlActive&&(i.deltaY*=10),i}};function Y_(n){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(n.pointerId),this.domElement.addEventListener("pointermove",this._onPointerMove),this.domElement.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(n)&&(this._addPointer(n),n.pointerType==="touch"?this._onTouchStart(n):this._onMouseDown(n)))}function q_(n){this.enabled!==!1&&(n.pointerType==="touch"?this._onTouchMove(n):this._onMouseMove(n))}function j_(n){switch(this._removePointer(n),this._pointers.length){case 0:this.domElement.releasePointerCapture(n.pointerId),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(Ed),this.state=xe.NONE;break;case 1:let t=this._pointers[0],e=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:e.x,pageY:e.y});break}}function K_(n){let t;switch(n.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case es.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(n),this.state=xe.DOLLY;break;case es.ROTATE:if(n.ctrlKey||n.metaKey||n.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(n),this.state=xe.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(n),this.state=xe.ROTATE}break;case es.PAN:if(n.ctrlKey||n.metaKey||n.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(n),this.state=xe.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(n),this.state=xe.PAN}break;default:this.state=xe.NONE}this.state!==xe.NONE&&this.dispatchEvent(jc)}function J_(n){switch(this.state){case xe.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(n);break;case xe.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(n);break;case xe.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(n);break}}function Q_(n){this.enabled===!1||this.enableZoom===!1||this.state!==xe.NONE||(n.preventDefault(),this.dispatchEvent(jc),this._handleMouseWheel(this._customWheelEvent(n)),this.dispatchEvent(Ed))}function tv(n){this.enabled===!1||this.enablePan===!1||this._handleKeyDown(n)}function ev(n){switch(this._trackPointer(n),this._pointers.length){case 1:switch(this.touches.ONE){case ns.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(n),this.state=xe.TOUCH_ROTATE;break;case ns.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(n),this.state=xe.TOUCH_PAN;break;default:this.state=xe.NONE}break;case 2:switch(this.touches.TWO){case ns.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(n),this.state=xe.TOUCH_DOLLY_PAN;break;case ns.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(n),this.state=xe.TOUCH_DOLLY_ROTATE;break;default:this.state=xe.NONE}break;default:this.state=xe.NONE}this.state!==xe.NONE&&this.dispatchEvent(jc)}function nv(n){switch(this._trackPointer(n),this.state){case xe.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(n),this.update();break;case xe.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(n),this.update();break;case xe.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(n),this.update();break;case xe.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(n),this.update();break;default:this.state=xe.NONE}}function iv(n){this.enabled!==!1&&n.preventDefault()}function sv(n){n.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function rv(n){n.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}var Fr=new D;function xn(n,t,e,i,s,r){let o=2*Math.PI*s/4,a=Math.max(r-2*s,0),l=Math.PI/4;Fr.copy(t),Fr[i]=0,Fr.normalize();let c=.5*o/(o+a),h=1-Fr.angleTo(n)/l;return Math.sign(Fr[e])===1?h*c:a/(o+a)+c+c*(1-h)}var Ci=class extends li{constructor(t=1,e=1,i=1,s=2,r=.1){if(s=s*2+1,r=Math.min(t/2,e/2,i/2,r),super(1,1,1,s,s,s),s===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let a=new D,l=new D,c=new D(t,e,i).divideScalar(2).subScalar(r),h=this.attributes.position.array,f=this.attributes.normal.array,d=this.attributes.uv.array,m=h.length/6,x=new D,g=.5/s;for(let p=0,u=0;p<h.length;p+=3,u+=2)switch(a.fromArray(h,p),l.copy(a),l.x-=Math.sign(l.x)*g,l.y-=Math.sign(l.y)*g,l.z-=Math.sign(l.z)*g,l.normalize(),h[p+0]=c.x*Math.sign(a.x)+l.x*r,h[p+1]=c.y*Math.sign(a.y)+l.y*r,h[p+2]=c.z*Math.sign(a.z)+l.z*r,f[p+0]=l.x,f[p+1]=l.y,f[p+2]=l.z,Math.floor(p/m)){case 0:x.set(1,0,0),d[u+0]=xn(x,l,"z","y",r,i),d[u+1]=1-xn(x,l,"y","z",r,e);break;case 1:x.set(-1,0,0),d[u+0]=1-xn(x,l,"z","y",r,i),d[u+1]=1-xn(x,l,"y","z",r,e);break;case 2:x.set(0,1,0),d[u+0]=1-xn(x,l,"x","z",r,t),d[u+1]=xn(x,l,"z","x",r,i);break;case 3:x.set(0,-1,0),d[u+0]=1-xn(x,l,"x","z",r,t),d[u+1]=1-xn(x,l,"z","x",r,i);break;case 4:x.set(0,0,1),d[u+0]=1-xn(x,l,"x","y",r,t),d[u+1]=1-xn(x,l,"y","x",r,e);break;case 5:x.set(0,0,-1),d[u+0]=xn(x,l,"x","y",r,t),d[u+1]=1-xn(x,l,"y","x",r,e);break}}};function We(n,t){let e=document.createElement("canvas");return e.width=n,e.height=t,e}function Pn(n){let t=n;return()=>(t=t*16807%2147483647,t%1e5/1e5)}function dn(n,t=!0){let e=new Hs(n);return t&&(e.wrapS=Ns,e.wrapT=Ns),e.colorSpace=ke,e.anisotropy=8,e}function Zs(n,t,e,i,s,r,o=4e3){for(let a=0;a<o;a++){let l=r()*t,c=r()*e,h=(r()-.5)*s;n.fillStyle=`rgba(${h>0?255:0},${h>0?255:0},${h>0?255:0},${Math.abs(h)/255})`,n.fillRect(l,c,1+r()*2,1+r()*2)}}function Ad(){let e=We(512,512),i=e.getContext("2d"),s=Pn(7);i.fillStyle="#b9b2a6",i.fillRect(0,0,512,512);let r=4,o=16,a=512/r,l=512/o,c=3;for(let h=0;h<o;h++){let f=h%2*(a/2);for(let d=-1;d<r+1;d++){let m=8+s()*14,x=38+s()*18,g=40+s()*14;i.fillStyle=`hsl(${m},${x}%,${g}%)`,i.fillRect(d*a+f+c/2,h*l+c/2,a-c,l-c);for(let p=0;p<26;p++)i.fillStyle=`rgba(${s()>.5?0:255},${s()>.5?0:255},${s()>.5?0:255},${.03+s()*.06})`,i.fillRect(d*a+f+c/2+s()*(a-c-6),h*l+c/2+s()*(l-c-4),2+s()*6,1+s()*3)}}return Zs(i,512,512,0,30,s,5e3),dn(e)}function Kc(n="#a8a8a4"){let i=We(256,256),s=i.getContext("2d"),r=Pn(21);s.fillStyle=n,s.fillRect(0,0,256,256),Zs(s,256,256,0,46,r,9e3);for(let o=0;o<40;o++)s.fillStyle=`rgba(0,0,0,${.03+r()*.05})`,s.beginPath(),s.arc(r()*256,r()*256,2+r()*14,0,7),s.fill();return dn(i)}function Cd(){let e=We(256,256),i=e.getContext("2d"),s=Pn(33);i.fillStyle="#6d6257",i.fillRect(0,0,256,256);for(let r=0;r<2600;r++){let o=60+s()*90;i.fillStyle=`rgb(${o+12},${o+4},${o-6})`,i.fillRect(s()*256,s()*256,2+s()*5,2+s()*4)}return dn(e)}function Rd(){let e=We(256,256),i=e.getContext("2d"),s=Pn(45);return i.fillStyle="#9d9b95",i.fillRect(0,0,256,256),Zs(i,256,256,0,34,s,7e3),dn(e)}function Pd(){let e=We(256,256),i=e.getContext("2d"),s=Pn(57);i.fillStyle="#a9764a",i.fillRect(0,0,256,256);for(let r=0;r<90;r++){i.strokeStyle=`rgba(${60+s()*40},${30+s()*20},${10+s()*15},${.15+s()*.25})`,i.lineWidth=1+s()*3,i.beginPath();let o=s()*256;i.moveTo(0,o),i.bezierCurveTo(256*.3,o+(s()-.5)*16,256*.7,o+(s()-.5)*16,256,o+(s()-.5)*8),i.stroke()}return dn(e)}function Ld(){let e=We(512,512),i=e.getContext("2d"),s=Pn(69);i.fillStyle="#8f8b84",i.fillRect(0,0,512,512);let r=2,o=512/r;for(let a=0;a<r;a++)for(let l=0;l<r;l++){i.fillStyle=`hsl(38,${14+s()*6}%,${82+s()*6}%)`,i.fillRect(a*o+2,l*o+2,o-4,o-4);let c=i.createLinearGradient(a*o,l*o,a*o+o,l*o+o);c.addColorStop(0,"rgba(255,255,255,0.18)"),c.addColorStop(1,"rgba(0,0,0,0.06)"),i.fillStyle=c,i.fillRect(a*o+2,l*o+2,o-4,o-4)}return Zs(i,512,512,0,14,s,3e3),dn(e)}function Id(){let e=We(256,256),i=e.getContext("2d"),s=Pn(81);i.fillStyle="#8a6f4f",i.fillRect(0,0,256,256);for(let r=0;r<60;r++)i.fillStyle=`rgba(${40+s()*40},${25+s()*20},${10+s()*10},${.1+s()*.2})`,i.fillRect(0,s()*256,256,1+s()*3);return dn(e)}function Dd(){let e=We(256,256),i=e.getContext("2d"),s=Pn(93);i.fillStyle="#c9a55e",i.fillRect(0,0,256,256);for(let r=0;r<64;r++)i.fillStyle=`rgba(${90+s()*40},${65+s()*30},${20+s()*20},${.25+s()*.2})`,i.fillRect(0,r*4,256,2);for(let r=0;r<24;r++)i.fillStyle="rgba(70,45,15,0.35)",i.fillRect(r*11,0,2,256);return dn(e)}function Ud(){let e=We(512,512),i=e.getContext("2d"),s=Pn(105);i.fillStyle="#7d7a74",i.fillRect(0,0,512,512);let r=4,o=512/r;for(let a=0;a<r;a++)for(let l=0;l<r;l++)i.fillStyle=`hsl(30,${5+s()*5}%,${52+s()*8}%)`,i.fillRect(a*o+1.5,l*o+1.5,o-3,o-3);return Zs(i,512,512,0,26,s,8e3),dn(e)}function Nd(){let e=We(256,256),i=e.getContext("2d"),s=Pn(117);return i.fillStyle="#e9e4d8",i.fillRect(0,0,256,256),Zs(i,256,256,0,12,s,4e3),dn(e)}function ra(n,t=!1){let s=We(256,256),r=s.getContext("2d"),o=Pn(129);r.fillStyle=n,r.fillRect(0,0,256,256);for(let a=0;a<256;a+=4)r.fillStyle=`rgba(255,255,255,${.03+o()*.05})`,r.fillRect(0,a,256,1),r.fillStyle=`rgba(0,0,0,${.03+o()*.05})`,r.fillRect(a,0,1,256);if(t){r.strokeStyle="rgba(100,27,12,.28)",r.lineWidth=2,r.beginPath();for(let a=-256;a<=256;a+=64)r.moveTo(a,0),r.lineTo(256+a,256),r.moveTo(a,256),r.lineTo(256+a,0);r.stroke(),r.strokeStyle="#e79865",r.strokeRect(14,14,228,228),r.strokeRect(19,19,218,218)}return dn(s)}function Jc(n,t){let e=We(2,256),i=e.getContext("2d"),s=i.createLinearGradient(0,0,0,e.height);return s.addColorStop(0,n),s.addColorStop(1,t),i.fillStyle=s,i.fillRect(0,0,e.width,e.height),dn(e,!1)}function Fd(){let n=We(256,256),t=n.getContext("2d");return t.shadowBlur=17,t.shadowColor="#283341",t.fillStyle="#283341",t.fillRect(32,32,192,192),dn(n,!1)}function Qc(n="rgba(255,220,120,1)",t="rgba(255,120,20,0)"){let i=We(128,128),s=i.getContext("2d"),r=s.createRadialGradient(128/2,128/2,0,128/2,128/2,128/2);r.addColorStop(0,n),r.addColorStop(.45,n.replace(/[\d.]+\)$/,"0.55)")),r.addColorStop(1,t),s.fillStyle=r,s.fillRect(0,0,128,128);let o=new Hs(i);return o.colorSpace=ke,o}function kd(){let t=We(128,128),e=t.getContext("2d"),i=e.createRadialGradient(128/2,128/2,0,128/2,128/2,128/2);i.addColorStop(0,"rgba(210,210,215,0.85)"),i.addColorStop(.6,"rgba(190,190,195,0.35)"),i.addColorStop(1,"rgba(180,180,185,0)"),e.fillStyle=i,e.fillRect(0,0,128,128);let s=new Hs(t);return s.colorSpace=ke,s}var Xs=[0,60];function oa(n){return zn.clamp((n-Xs[0])/(Xs[1]-Xs[0]),0,1)}var Gs=[[0,[40,70,160]],[.25,[50,160,210]],[.5,[80,200,120]],[.75,[245,200,70]],[1,[225,55,40]]];function Od(n){for(let t=0;t<Gs.length-1;t++){let[e,i]=Gs[t],[s,r]=Gs[t+1];if(n<=s){let o=(n-e)/(s-e);return[i[0]+(r[0]-i[0])*o,i[1]+(r[1]-i[1])*o,i[2]+(r[2]-i[2])*o]}}return Gs[Gs.length-1][1]}function Bd(){let n=We(220,14),t=n.getContext("2d"),e=t.createLinearGradient(0,0,220,0);for(let[i,s]of Gs)e.addColorStop(i,`rgb(${s.join(",")})`);return t.fillStyle=e,t.fillRect(0,0,220,14),n.toDataURL()}var zd={room:[0,0,0],damp:[0,0,0],base:[0,.03,0],ins:[0,.22,0],kangWall:[0,0,0],partition:[0,.95,0],slab:[0,1.75,0],plaster:[0,2.35,0],finish:[0,2.95,0],kangyan:[0,2.95,.4],port:[0,0,0],cleanout:[0,0,.3],stove:[-.75,.15,0],door:[-.75,.15,.3],grate:[-.75,.15,0],chimL:[-.45,.9,-.55],chimR:[.45,.9,-.55],furniture:[0,2.95,0],layout:[0,0,0]},av={damp:"rise",base:"rise",ins:"rise",kangWall:"rise",partition:"rise",chimL:"rise",chimR:"rise",stove:"rise",door:"rise",grate:"rise",slab:"drop",plaster:"drop",finish:"drop",kangyan:"drop",furniture:"drop",port:"pop",cleanout:"pop",layout:"pop"},lv=["glass","frame","wall","wallGhost","floor","ceiling","quilt","sheet","pillow","table"];function Hd(n,t,e){let i=n.map(a=>new D(...a)),s=a=>t&&a<2?t:a>=i.length-3?e:null,r=[],o=0;for(let a=1;a<i.length;a++){let l=i[a-1],c=i[a],h=l.distanceTo(c);h!==0&&(r.push({a:l,b:c,d:h,shiftA:s(a-1),shiftB:s(a)}),o+=h)}return{segs:r,len:o}}function Vd(n,t){for(let e of n){let i=e.off+e.speed*t;if(e.off=i%e.len,e.chimneyAt!==void 0){let r=i>=e.chimneyAt;r!==e.inChimney&&(e.inChimney=r,e.sp.material.color.set(r?"#ffd9a8":"#ffb070"),e.sp.scale.setScalar(r?.16:.11))}if(i>=e.len){let r=e.segs[e.segs.length-1];e.sp.position.copy(r.b),r.shiftB&&e.sp.position.add(r.shiftB);continue}let s=e.off;for(let r of e.segs){if(s<=r.d){let o=s/r.d;e.sp.position.lerpVectors(r.a,r.b,o),r.shiftA&&e.sp.position.addScaledVector(r.shiftA,1-o),r.shiftB&&e.sp.position.addScaledVector(r.shiftB,o);break}s-=r.d}}}var aa=class{constructor(t,e,i){this.el=t,this.labelEl=e,this.labelLines=document.createElementNS("http://www.w3.org/2000/svg","svg"),this.labelLines.setAttribute("aria-hidden","true"),e.appendChild(this.labelLines),this.renderer=new Vo({canvas:i,antialias:!0,preserveDrawingBuffer:!0}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=Fc,this.renderer.shadowMap.autoUpdate=!1,this.renderer.domElement.addEventListener("webglcontextrestored",()=>this._invalidate(!0)),this.renderer.toneMapping=kc,this.renderer.toneMappingExposure=1.05,this.renderer.localClippingEnabled=!0,t.appendChild(this.renderer.domElement),this.scene=new $o,this.camera=new $e(40,1,.05,200),this.controls=new sa(this.camera,this.renderer.domElement),this.controls.enableDamping=!0,this.controls.dampingFactor=.08,this.controls.maxPolarAngle=Math.PI*.497,this.controls.addEventListener("change",()=>this._invalidate()),this.controls.addEventListener("start",()=>{this.animTarget=null,this._alignView=!1}),this.root=new Ze,this.scene.add(this.root),this.groups={},this.M={},this.clippables=[],this.labels=[],this.walls={},this.state={explode:0,fire:!0,heat:!1,heatT:1,xray:!1,night:!1,labels:!1,ceiling:!1,season:"winter"},this.hiddenLayers=new Set,this.clip={on:!1,axis:"z",pos:.5},this.highlight=new Set,this.bst={on:!1,shown:new Set},this.t0=performance.now(),this.animTarget=null,this._initLights(),this._initTextures(),this._initEffects(),this._ro=new ResizeObserver(()=>this.resize()),this._ro.observe(t),this.resize(),this._tick=this._tick.bind(this),this.renderer.setAnimationLoop(this._tick)}_invalidate(t=!1){this._dirty=!0,t&&(this.renderer.shadowMap.needsUpdate=!0)}_initLights(){this.hemi=new qo("#ffffff","#8a7a66",1.1),this.scene.add(this.hemi),this.sun=new Cr("#fff6e6",2),this.sun.position.set(4.5,7,6),this.sun.castShadow=!0,this.sun.shadow.mapSize.set(2048,2048);let t=this.sun.shadow.camera;t.left=-6,t.right=6,t.top=6,t.bottom=-6,t.near=.5,t.far=30,this.sun.shadow.bias=-6e-4,this.sun.shadow.normalBias=.02,this.scene.add(this.sun),this.scene.add(this.sun.target),this.fill=new Cr("#cfe0ff",.5),this.fill.position.set(-5,4,3),this.scene.add(this.fill)}_initTextures(){this.T={day:Jc("#f5f7f9","#d3dce5"),night:Jc("#243246","#0e141e"),brick:Ad(),concrete:Kc("#b4b2ac"),concreteDark:Kc("#8f8d88"),slag:Cd(),mortar:Rd(),wood:Pd(),tile:Ld(),vinyl:Id(),mat:Dd(),floor:Ud(),wall:Nd(),glow:Qc(),flame:Qc("rgba(255,190,70,1)","rgba(255,60,0,0)"),smoke:kd()}}_mat(t,e){let i=e?`${e}:${t}`:`_:${t}`;if(this.M[i])return this.M[i];let s=this.T,r=l=>(this.clippables.push(l),l),o=l=>r(new en(l)),a;switch(t){case"brick":a=o({map:s.brick,roughness:.92});break;case"concrete":a=o({map:s.concrete,roughness:.85});break;case"mortar":a=o({map:s.mortar,roughness:.9}),e==="stove"&&(a.polygonOffset=!0,a.polygonOffsetFactor=-1,a.polygonOffsetUnits=-2);break;case"slag":a=o({map:s.slag,roughness:1});break;case"damp":a=o({color:"#1c2a3a",roughness:.25,metalness:.1});break;case"wood":a=o({map:s.wood,roughness:.6});break;case"tile":a=o({map:s.tile,roughness:.25,metalness:.05});break;case"vinyl":a=o({map:s.vinyl,roughness:.45});break;case"cement":a=o({map:s.mortar,color:"#b8b8b4",roughness:.7});break;case"mat":a=o({map:s.mat,roughness:.75});break;case"iron":a=o({color:"#2b2c2e",roughness:.5,metalness:.75});break;case"port":a=o({color:"#120c08",roughness:.9,emissive:"#ff6a1a",emissiveIntensity:0});break;case"glass":a=new en({color:"#bfe0f5",roughness:.05,transparent:!0,opacity:.32});break;case"frame":a=new en({color:"#6b4a2e",roughness:.6});break;case"wall":a=new en({map:s.wall,roughness:.95});break;case"wallGhost":a=new en({map:s.wall,roughness:.95,transparent:!0,opacity:.32,depthWrite:!1});break;case"floor":a=new en({map:s.floor,roughness:.8});break;case"ceiling":a=new en({color:"#f3f0e8",roughness:.95,side:hn});break;case"quilt":a=new en({map:ra("#b94a32",!0),roughness:.95});break;case"sheet":a=new en({map:ra("#e8e2d2"),roughness:.95});break;case"pillow":a=new en({map:ra("#f6f3ea"),roughness:.95});break;case"table":a=new en({map:s.wood,roughness:.5,color:"#c99a66"});break;case"pot":a=o({color:"#1b1c1e",roughness:.45,metalness:.8,side:hn});break;default:a=o({color:"#888888"})}return a.userData.base={transparent:a.transparent,opacity:a.opacity},a.userData.clip=!lv.includes(t),this.M[i]=a,t==="port"&&!this.Mport&&(this.Mport=a),a}_initEffects(){this.floorShadow=new Oe(new Ei,new Ti({map:Fd(),transparent:!0,depthWrite:!1,opacity:.36,toneMapped:!1})),this.floorShadow.rotation.x=-Math.PI/2,this.root.add(this.floorShadow),this.fire=new Ze,this.flames=[];for(let t=0;t<7;t++){let e=new Ji(new Ai({map:this.T.flame,blending:br,depthWrite:!1,transparent:!0}));this.fire.add(e),this.flames.push(e)}this.fireLight=new Ko("#ff8a2a",0,3.4,1.8),this.fire.add(this.fireLight),this.ember=new Oe(new Ei(1,1),new Ti({color:"#ff7a22",transparent:!0,opacity:.9})),this.ember.rotation.x=-Math.PI/2,this.fire.add(this.ember),this.root.add(this.fire),this.smoke=[];for(let t=0;t<16;t++){let e=new Ji(new Ai({map:this.T.smoke,depthWrite:!1,transparent:!0,opacity:0}));this.root.add(e),this.smoke.push(e)}this.flow=new Ze,this.root.add(this.flow),this.flowPts=[],this.vent=new Ze,this.root.add(this.vent),this.ventPts=[],this.heatMesh=null}build(t,e,i){this.p=t,this.g=e,this.simulatedSurfaceMean=i;let{root:s}=this;for(let I of Object.keys(this.groups)){let q=this.groups[I];s.remove(q),q.traverse(et=>{et.geometry?.dispose(),et.isLineSegments&&et.material.dispose()})}this.groups={},this.clippables=Object.values(this.M).filter(I=>I.userData.clip),this._clearLabels(),this.walls={};let r=I=>{if(!this.groups[I]){let q=new Ze;q.name=I,q.userData.explode=new D(...zd[I]||[0,0,0]),s.add(q),this.groups[I]=q}return this.groups[I]},o=(I,q,et,J=!0,at=!0)=>{let gt=new Oe(q,et);return gt.castShadow=J,gt.receiveShadow=at,I.add(gt),gt},a=r("room"),l=vn,c=e.layout,{roomL:h,roomW:f}=c,{roomH:d}=t;s.matrixAutoUpdate=!1,s.matrix.set(c.xx,0,c.zx,c.ox,0,1,0,0,c.xz,0,c.zz,c.oz,0,0,0,1),s.updateMatrixWorld(!0);let m=(I,q,et)=>{o(a,Ys(q-I,.06,f+l*2,1.2,1.2),this._mat("floor"),!1,!0).position.set((I+q)/2,et-.03,f/2)};m(-l,h+l,0),e.stoveOut&&m(e.stoveX0-.35,-l,-.02);let x=e.stoveOut?e.stoveX0-.35:-l;this.floorShadow.position.set((x+h+l)/2,-.085,f/2),this.floorShadow.scale.set((h+l-x)*4/3,(f+l*2)*4/3,1);let g=(I,q,et,J,at,gt,St,Vt,Nt="")=>{if(et-q<.001||at-J<.001)return;let Pt=I==="back"||I==="front",R=(q+et)/2,Rt=(gt+St)/2,wt=Pt?et-q:St-gt,Et=Pt?St-gt:et-q,dt=o(this.walls[I],Ys(wt,at-J,Et,1.5,1.5),this._mat(Vt),Vt!=="glass");dt.position.set(Pt?R:I==="left"?-Rt:h+Rt,(J+at)/2,Pt?I==="back"?-Rt:f+Rt:R),dt.name=Nt};for(let[I,q]of Object.entries(e.roomWalls)){let et=this.walls[I]=new Ze;a.add(et);let J=e.stoveOut&&I==="left"?"wallGhost":"wall";for(let at of q)g(I,at.z0,at.z1,at.y0,at.y1,0,l,J)}let p=c.window,{localWall:u,start:M,end:_,y0:b,y1:L}=p,C=(M+_)/2;g(u,M,_,b,b+.05,.04,.2,"frame"),g(u,M,_,L-.05,L,.04,.2,"frame"),g(u,M,M+.05,b+.05,L-.05,.04,.2,"frame"),g(u,_-.05,_,b+.05,L-.05,.04,.2,"frame"),g(u,C-.02,C+.02,b+.05,L-.05,.06,.18,"frame"),g(u,M+.05,_-.05,b+.05,L-.05,.115,.125,"glass","windowGlass");let E=c.door;if(E){g(E.localWall,E.start,E.end,0,E.y1,.02,.07,"frame","roomDoor");let I=[],q=E.reversed?[E.x1,E.z1]:[E.x0,E.z0],et=([at,gt],[St,Vt])=>I.push(at,.004,gt,St,.004,Vt);for(let at=0;at<24;at++)et(Ni(E,at*Math.PI/48),Ni(E,(at+1)*Math.PI/48));et(q,Ni(E,Math.PI/2));let J=new tn;J.setAttribute("position",new Pe(I,3)),a.add(new Er(J,new zs({color:"#6b4a2e"})))}this.ceilingMesh=new Ze,a.add(this.ceilingMesh);for(let I of e.ceilingPanels)o(this.ceilingMesh,Ys(I.x1-I.x0,.05,I.z1-I.z0,1,1),this._mat("ceiling"),!1,!1).position.set((I.x0+I.x1)/2,d+.025,(I.z0+I.z1)/2);let P={tile:"tile",vinyl:"vinyl",cement:"cement",mat:"mat"}[t.finish]||"tile";for(let I of e.boxes){let q=r(I.group),et=I.mat==="finish"?P:I.mat,J=I.wedge?dv(I.x0,I.x1,I.y0,I.y1-I.y0,I.z0,I.z1,I.wedge.lowAt):Ys(I.x1-I.x0,I.y1-I.y0,I.z1-I.z0,...uv(I.mat)),at=o(q,J,this._mat(et,I.group));I.wedge||at.position.set((I.x0+I.x1)/2,(I.y0+I.y1)/2,(I.z0+I.z1)/2),I.id==="cleanout"&&(J.translate((I.x1-I.x0)/2,0,0),at.position.x=I.x0,this.cleanoutDoor=at),at.userData.box=I,at.name=I.id}let w=r("stove"),v=new Oe(new Zo(e.pot.r,28,14,0,Math.PI*2,Math.PI*.5,Math.PI*.5),this._mat("pot","stove"));v.position.set(e.pot.x,e.stoveH+.005,e.pot.z),v.castShadow=!0,w.add(v);let S=r("furniture"),N=(e.kangX0+e.kangX1)/2,B=o(S,new Ci(e.kangL*.94,.07,e.kangW*.86,2,.026),this._mat("sheet"));B.position.set(N,e.kangH+.035,e.kangW*.5);let W=o(S,new Ci(e.kangL*.52,.12,e.kangW*.7,3,.055),this._mat("quilt"));W.position.set(e.kangX1-e.kangL*.31,e.kangH+.13,e.kangW*.48);let H=o(S,new Ci(.45,.11,.27,3,.052),this._mat("pillow"));H.position.set(W.position.x,e.kangH+.245,e.kangW*.3);let $=this.kangTable=new Ze;S.add($);let G=Math.min(.62,e.kangL*.35);$.position.set(e.kangX0+e.kangL*.23,e.kangH,e.kangW*.5);let z=o($,new Ci(G,.04,.42,1,.01),this._mat("table"));z.position.y=.28;for(let I of[-1,1])for(let q of[-1,1])o($,Ys(.04,.26,.04,1,1),this._mat("table")).position.set(I*(G/2-.04),.13,q*.17);this.winterBedding=[B,W,H];let tt=o(S,Ys(e.kangL*.96,.02,e.kangW*.9,.9,.9),this._mat("mat","furniture"));tt.position.set(N,e.kangH+.012,e.kangW*.5);let ct=o(S,new Ci(.42,.09,.26,2,.042),this._mat("pillow"));ct.position.set(H.position.x,e.kangH+.067,H.position.z),this.summerBedding=[tt,ct];{let q=[],et=(Nt,Pt,R,Rt)=>q.push(Nt,.006,R,Pt,.006,R,Pt,.006,R,Pt,.006,Rt,Pt,.006,Rt,Nt,.006,Rt,Nt,.006,Rt,Nt,.006,R),J=(Nt,Pt,R,Rt)=>q.push(Nt,.006,Pt,R,.006,Rt);et(e.kangX0,e.kangX1,e.kangZ0,e.kangZ1),et(e.inX0,e.inX1,e.inZ0,e.inZ1);for(let Nt of e.parts||[])J(e.xA,Nt,e.xB,Nt);et(e.stoveX0,e.stoveX1,e.stoveZ0,e.stoveZ1),et(e.chimX0,e.chimX1,e.chimZ0,e.chimZ1);let at=new tn;at.setAttribute("position",new Pe(q,3));let gt=new zs({color:"#c62828"}),St=new Er(at,gt);St.name="layoutLines";let Vt=r("layout");Vt.add(St),Vt.visible=!1}let rt=(e.fbX0+e.fbX1)/2,it=(e.fbZ0+e.fbZ1)/2;this.ember.scale.set(Math.max(.2,e.fbX1-e.fbX0-.06),Math.max(.2,e.fbZ1-e.fbZ0-.06),1),this.ember.position.y=.012,this.fireBox={x:rt,y:e.grateY,z:it,h:e.fireboxH},this.chimTop=new D(...e.chimOutlet),this.chimney=this.groups[e.chimLeft?"chimL":"chimR"];for(let I of this.flow.children)I.material.dispose();this.flow.clear(),this.flowPts=[];for(let I of e.smokeRoutes){let q=I.map(St=>Hd(St.pts,St.kind==="trunk"?w.position:null,St.kind==="chimney"?this.chimney.position:null)),et=q.flatMap(St=>St.segs),J=q.reduce((St,Vt)=>St+Vt.len,0);if(!J)continue;let at=J-q[q.length-1].len,gt=Math.ceil((14+7*e.nCh)/e.smokeRoutes.length);for(let St=0;St<gt;St++){let Vt=new Ji(new Ai({map:this.T.glow,blending:br,depthWrite:!1,transparent:!0,opacity:.85,color:"#ffb070"}));Vt.scale.setScalar(.11),this.flow.add(Vt),this.flowPts.push({sp:Vt,segs:et,len:J,chimneyAt:at,inChimney:!1,off:(St+Math.random())/gt*J,speed:.35+Math.random()*.12})}}for(let I of this.vent.children)I.material.dispose();this.vent.clear(),this.ventPts=[];for(let I of e.ventFlow||[]){let{segs:q,len:et}=Hd(I.pts,null,this.chimney.position);if(et)for(let J=0;J<12;J++){let at=new Ji(new Ai({map:this.T.smoke,depthWrite:!1,depthTest:!1,transparent:!0,opacity:.9,color:"#2f8fe0"}));at.scale.setScalar(.16),at.renderOrder=5,this.vent.add(at),this.ventPts.push({sp:at,segs:q,len:et,off:J/12*et,speed:.28+Math.random()*.08})}}this.heatMesh&&(this.root.remove(this.heatMesh),this.heatMesh.geometry.dispose(),this.heatMesh.material.dispose()),this._lastHeatMean=void 0;let Ut=new Ei(e.kangL,e.kangW,44,30);Ut.rotateX(-Math.PI/2),this.heatOffsets=hv(Ut,t,e),Ut.setAttribute("color",new Ye(new Float32Array(Ut.attributes.position.count*3),3)),this.heatMesh=new Oe(Ut,new Ti({vertexColors:!0,toneMapped:!1,transparent:!0,side:hn})),this.clippables.push(this.heatMesh.material),this.heatMesh.position.set((e.kangX0+e.kangX1)/2,e.kangH+.006,e.kangW/2),this.heatMesh.visible=!1,this.root.add(this.heatMesh),this._buildLabels(),this._xrayApplied=void 0,this._lblApplied=void 0,this._clipSig=void 0,this.bst.on&&this.bst.anim.clear(),this.applyState(),(!this._lastView||this._alignView)&&this.setView(this._lastView||"iso",!0)}_buildLabels(){this._clearLabels();let t=this.g,e=this.p,i=(o,a,l,c,h,f)=>{let d=document.createElement("div");d.className="lbl"+(f?" "+f:""),d.textContent=a,this.labelEl.appendChild(d),this.labels.push({el:d,group:o,pos:new D(l,c,h),tone:f||""})},s=(t.kangX0+t.kangX1)/2,r={tile:"\u5730\u7816",vinyl:"\u5730\u677F\u9769",cement:"\u6C34\u6CE5\u538B\u5149",mat:"\u7AF9\u7095\u5E2D"}[e.finish];i("finish",`\u7095\u9762\u88C5\u9970\uFF08${r}\uFF09`,s,t.kangH,t.kangW*.5,"hot"),i("plaster",`\u627E\u5E73\u62B9\u9762 ${(e.plasterT*1e3).toFixed(0)}mm`,s,t.slabTop+e.plasterT/2,t.kangW*.78),i("slab",`\u7095\u9762\u677F ${(e.slabT*1e3).toFixed(0)}mm`,s,t.slabBottom+e.slabT/2,t.kangW*.25),i("partition",`\u9694\u5899 \xD7${t.nCh-1} \xB7 \u9053\u5BBD ${(t.chW*1e3).toFixed(0)}mm`,s,t.yFloor+e.flueH/2,t.kangW*.5),i("kangWall",`\u7095\u5899 ${(e.wallT*1e3).toFixed(0)}mm`,s,t.slabBottom/2,t.kangW+.02),i("ins",`\u4FDD\u6E29 ${(e.insT*1e3).toFixed(0)}mm \xB7 \u5761\u5DEE ${(t.riseTotal*1e3).toFixed(0)}mm`,s,t.yFloor/2,t.kangW*.62),e.type==="luodi"?i("damp","\u9632\u6F6E\u5C42 30mm",s,.015,t.kangW*.9):i("base","\u67B6\u7A7A\u5E95\u677F 100mm",s,t.airGap+.05,t.kangW*.9),i("stove",`${t.stoveOut?"\u5BA4\u5916":"\u5BA4\u5185"}\u7076\u53F0 ${(t.stoveH*1e3).toFixed(0)}mm`,(t.stoveX0+t.stoveX1)/2,t.stoveH,(t.stoveZ0+t.stoveZ1)/2,"hot"),t.stoveOut&&i("stove",`\u8FC7\u5899\u70DF\u9053 ${(t.throatLen*1e3).toFixed(0)}mm`,(t.throatX0+t.throatX1)/2,t.inTop+.12,t.inZ,"fire"),i(t.chimLeft?"chimL":"chimR",`\u70DF\u56F1\u5185\u5F84 ${(e.chimIn*1e3).toFixed(0)}mm \xB7 \u9AD8 ${e.chimH}m`,(t.chimX0+t.chimX1)/2,Math.min(e.chimH,e.roomH)*.72,t.chimZ1),i("port",`\u8FDB\u706B\u53E3 ${(e.inW*1e3).toFixed(0)}\xD7${(e.inH*1e3).toFixed(0)}`,t.kangX0,(t.inBot+t.inTop)/2,t.inZ,"fire"),i("port",`\u51FA\u70DF\u53E3 ${(e.outW*1e3).toFixed(0)}\xD7${(e.outH*1e3).toFixed(0)}`,t.chimLeft?t.kangX0:t.kangX1,(t.outBot+t.outTop)/2,t.outZ,"fire"),i("cleanout","\u6E05\u626B\u53E3",t.cleanX,t.yFloor+.09,t.kangZ1+.03,"cool"),i(t.chimLeft?"chimL":"chimR","\u70DF\u56F1\u53E3\u9632\u96E8\u5E3D + \u9632\u9E1F\u7F51",...t.chimOutlet,"cool")}_clearLabels(){for(let t of this.labels)t.el.remove();this.labels=[]}setState(t){Object.assign(this.state,t),Object.keys(t).every(e=>e==="heatT")?(this._applyHeat(),this._invalidate()):this.applyState()}applyState(){this._invalidate(!0);let t=this.state;if(this._applyBuildTransforms(),this._xrayApplied!==t.xray){this._xrayApplied=t.xray;for(let o of["slab","plaster","finish","chimL","chimR"]){let a=this.groups[o];a&&a.traverse(l=>{if(!l.isMesh)return;let c=l.material;c.transparent=t.xray?!0:c.userData.base.transparent,c.opacity=t.xray?.16:c.userData.base.opacity,c.depthWrite=!t.xray,c.needsUpdate=!0})}}this.Mport&&(this.Mport.emissiveIntensity=t.fire?.6:0);let e=t.season==="winter";this.cleanoutDoor&&(this.cleanoutDoor.rotation.y=e?0:-Math.PI/2);for(let o of this.winterBedding||[])o.visible=e;for(let o of this.summerBedding||[])o.visible=t.season==="summer";this.kangTable&&(this.kangTable.position.y=this.g.kangH+(e?.07:t.season==="summer"?.022:0));for(let[o,a]of Object.entries(this.groups))a.visible=this.layerAvailable(o)&&!this.hiddenLayers.has(o);this.floorShadow.visible=this.getLayerVisible("room"),this._applyHeat(),this.ceilingMesh&&(this.ceilingMesh.visible=t.ceiling);let i=t.labels||t.explode>.12,s=t.season!=="winter",r=`${i}|${s}|${t.explode>.12}`;if(this._lblApplied!==r){this._lblApplied=r,this.labelLines.style.display=i?"":"none";for(let o of this.labels)o.el.style.display=i&&(!s||t.explode>.12||o.tone==="cool")?"":"none"}this._applyLight(),this._applyClip()}_applyLight(){let t=this.state.night;this.scene.background=t?this.T.night:this.T.day,this.hemi.intensity=t?.38:1.1,this.hemi.color.set(t?"#6f86b5":"#ffffff"),this.sun.intensity=t?.25:2,this.sun.color.set(t?"#8fa6d8":"#fff6e6"),this.fill.intensity=t?.16:.5,this.renderer.toneMappingExposure=t?1.25:1.05}_applyClip(){let t=this.clip,e=t.on?`${t.axis}:${t.pos.toFixed(4)}`:"";if(this._clipSig!==e){if(this._invalidate(),t.on&&this._clipSig){this.clipPlanes[0].setComponents(t.axis==="x"?-1:0,0,t.axis==="x"?0:-1,t.pos),this._clipSig=e;return}this._clipSig=e,this.clipPlanes=t.on?[new cn(t.axis==="x"?new D(-1,0,0):new D(0,0,-1),t.pos)]:[];for(let i of this.clippables)i.clippingPlanes=this.clipPlanes,i.needsUpdate=!0}}setClip(t,e,i){this.clip={on:t,axis:e||this.clip.axis,pos:i??this.clip.pos},this._applyClip()}layerAvailable(t){return!!this.groups[t]&&(this.bst.on?this.bst.shown.has(t):t!=="layout")&&!((t==="door"||t==="grate")&&this.hiddenLayers.has("stove"))&&!(t==="furniture"&&(this.state.xray||this.state.heat))}setLayerVisible(t,e){Object.hasOwn(this.groups,t)&&(e?this.hiddenLayers.delete(t):this.hiddenLayers.add(t),this.applyState())}getLayerVisible(t){let e=this.groups[t];return e?e.visible:!1}setBuildMode(t){this.bst={on:t,shown:new Set,anim:new Map},this.hiddenLayers.clear(),t&&this.bst.shown.add("room"),this.state.explode=0,this.applyState()}buildReveal(t,e=!1){let i=[];for(let s of t){let r=this.groups[s];r&&(this.bst.shown.has(s)||i.push(s),this.bst.shown.add(s),r.visible=this.layerAvailable(s)&&!this.hiddenLayers.has(s))}if(i.length)if(this._invalidate(!0),e){for(let s of i)this.bst.anim.delete(s);this._applyBuildTransforms()}else for(let s of i)this.bst.anim.set(s,0);return i}_applyBuildTransforms(){let t=this.state;for(let[e,i]of Object.entries(this.groups)){let s=i.userData.explode||{x:0,y:0,z:0},r=0,o=1,a=this.bst.on?this.bst.anim.get(e):void 0;if(a!==void 0&&a<1){let l=1-Math.pow(1-a,3),c=av[e]||"pop";c==="rise"?o=Math.max(.02,l):c==="drop"&&(r=(1-l)*.9)}i.position.set(s.x*t.explode,s.y*t.explode+r,s.z*t.explode),i.scale.set(1,o,1)}}buildBusy(){return this.bst.on&&this.bst.anim.size>0}setView(t,e){let i=this.p,s=this.g;if(!i)return;this._lastView=t,this._alignView=!0;let r=s.layout,o=s.stoveOut?-s.stoveX0:0,a=(i.roomL-o*r.xx)/2,l=(i.roomW-o*r.xz)/2,[c,h]=Je(r,(s.chimX0+s.chimX1)/2,s.chimOutlet[2]),f=Math.max(i.roomH,i.chimH),d=f*.47,m=Math.max(r.roomL+o,r.roomW,f)*1.35,x=(s.kangX0+s.kangX1)/2,[g,p]=Je(r,x+.35,r.roomW/2+m*.5),[u,M]=Je(r,x,s.kangW*.45),_={iso:{pos:[a+m*.3,f*.95+m*.45,l+m*1.25],tgt:[a,f*.41,l*.7]},explode:{pos:[a+m*.55,f*.6+m*1.05,l+m*1.75],tgt:[a,f*.55,l*.7]},top:{pos:[a,m*1.9,l+.01],tgt:[a,0,l]},front:{pos:[a,d*1.35,l+m*1.5],tgt:[a,d,l*.4]},left:{pos:[-m*1.35,d*1.3,l+m*.35],tgt:[a,d,l*.7]},right:{pos:[a+m*1.35,d*1.3,l+m*.35],tgt:[a,d,l*.7]},inside:{pos:[g,s.slabBottom+1.35,p],tgt:[u,s.yFloor+.12,M]},chimney:{pos:[a+m*.55,i.chimH*1.05,l+m*.95],tgt:[c,i.chimH*.5,h]}},b=_[t]||_.iso;this._camTo(b.pos,b.tgt,e,t)}focus(t,e){this._alignView=!1,this._camTo(t,e,!1)}focusLocal(t,e){let i=([s,r,o])=>{let[a,l]=Je(this.g.layout,s,o);return[a,r,l]};this.focus(i(t),i(e))}_camTo(t,e,i,s){let r={p:new D(...t),t:new D(...e)};if(s&&s!=="inside"&&s!=="chimney"){let o=r.p.clone().sub(r.t).normalize(),a=new D().crossVectors(this.camera.up,o).normalize(),l=new D().crossVectors(o,a),c=Math.tan(zn.degToRad(this.camera.fov/2))*.94,h=c*this.camera.aspect,f=new D,d=s==="explode"?1:this.state.explode,m=r.p.distanceTo(r.t),{roomL:x,roomW:g}=this.g.layout,p={group:"room",x0:-vn,x1:x+vn,y0:-.08,y1:this.p.roomH+.05,z0:-vn,z1:g+vn},u=[...this.g.boxes,p];this.g.stoveOut&&u.push({...p,x0:this.g.stoveX0-.35,x1:-vn,y1:0});for(let M of u){let[_,b,L]=zd[M.group];for(let C of[M.x0,M.x1])for(let E of[M.y0,M.y1])for(let P of[M.z0,M.z1]){let[w,v]=Je(this.g.layout,C+_*d,P+L*d);f.set(w,E+b*d,v).sub(r.t);let S=Math.max(Math.abs(f.dot(a))/h,Math.abs(f.dot(l))/c);m=Math.max(m,f.dot(o)+S)}}r.p.copy(r.t).addScaledVector(o,m)}if(i){this.camera.position.copy(r.p),this.controls.target.copy(r.t),this.controls.update(),this._invalidate(),this.animTarget=null;return}this.animTarget={from:this.camera.position.clone(),fromT:this.controls.target.clone(),to:r,t:0}}focusStep(t){this.clearStep(),this.hiddenLayers=new Set(t.view?.hide);let e=t.view||{};this.state.explode=e.explode||0,this.state.xray=!!e.xray,this.applyState(),e.cam?this.setView(e.cam):e.pos&&this.focusLocal(e.pos,e.tgt),this.highlight=new Set(t.highlight||[])}clearStep(){this._invalidate(),this.highlight=new Set;for(let t of Object.values(this.M))if(t.emissive){if(t===this.Mport){t.emissive.set("#ff6a1a");continue}t.emissive.set("#000000"),t.emissiveIntensity=0}}get displayedHeatMean(){return zn.lerp(this.p.indoorT,this.simulatedSurfaceMean,this.state.heatT)}updateSimulation(t){this.simulatedSurfaceMean=t,this.state.heat&&(this._applyHeat(),this._invalidate())}_applyHeat(){if(!this.heatMesh)return;let t=this.state,e=["finish","plaster","slab"].find(r=>this.getLayerVisible(r));if(this.heatMesh.visible=t.heat&&t.season==="winter"&&!!e,!this.heatMesh.visible)return;let i=this.groups[e];this.heatMesh.position.y=i.children[0].userData.box.y1+i.position.y+.006,this.heatMesh.material.opacity=t.xray?.55:1;let s=this.displayedHeatMean;(this._lastHeatMean!==s||this._lastIndoorT!==this.p.indoorT)&&(this._updateHeat(s),this._lastHeatMean=s,this._lastIndoorT=this.p.indoorT)}_updateHeat(t){let e=this.heatMesh.geometry.attributes.color,i=.36*Math.abs(t-this.p.indoorT),s=new ee;for(let r=0;r<e.count;r++){let o=t+this.heatOffsets[r]*i,[a,l,c]=Od(oa(o));s.setRGB(a/255,l/255,c/255,ke),e.setXYZ(r,s.r,s.g,s.b)}e.needsUpdate=!0}_tick(){let t=performance.now(),e=Math.min(.05,(t-this.t0)/1e3);this.t0=t;let i=t/1e3,s=this.state;if(this.animTarget){let r=this.animTarget;r.t=Math.min(1,r.t+e/.7);let o=1-Math.pow(1-r.t,3);this.camera.position.lerpVectors(r.from,r.to.p,o),this.controls.target.lerpVectors(r.fromT,r.to.t,o),r.t>=1&&(this.animTarget=null)}if(this.controls.update(),this.bst.on&&this.bst.anim.size){let r=!1;for(let[o,a]of this.bst.anim){if(a>=1)continue;let l=Math.min(1,a+e/1.1);this.bst.anim.set(o,l),l<1&&(r=!0)}this._applyBuildTransforms(),this._applyHeat(),this._invalidate(!0),r||this.bst.anim.clear()}if(this.p){let r=s.season==="winter",o=s.fire&&r,a=!r&&this.ventPts.length>0&&(s.xray||this._slabHidden()||s.labels);if(!this._dirty&&!this.animTarget&&!o&&!a&&!this.highlight.size)return;this._dollhouse();let l=this.fireBox;if(this.fire.visible=o&&this.groups.stove.visible,this.fire.visible){this.fire.position.set(l.x,l.y,l.z).add(this.groups.stove.position);let h=.75+.25*Math.sin(i*9)*Math.sin(i*5.3)+.1*Math.sin(i*23);this.fireLight.intensity=2.6*h,this.flames.forEach((f,d)=>{let m=i*(2.2+d*.35)+d*1.7,x=m%1.6/1.6;f.position.set((d-3)*.06+Math.sin(m*2)*.02,.05+x*Math.min(.3,l.h*.9),Math.cos(d*2.1)*.07);let g=.14+.1*Math.sin(m*3)+x*.08;f.scale.set(g,g*1.5,1),f.material.opacity=.85*(1-x*.75)}),this.ember.material.opacity=.7+.25*Math.sin(i*7)}this.smoke.forEach((h,f)=>{if(h.visible=o&&this.chimney.visible&&this.flowPts.length>0,!h.visible){h.material.opacity=0;return}let d=(i*.32+f/this.smoke.length)%1,m=this.chimTop;h.position.set(m.x+Math.sin(d*5+f)*.12*d+d*.25,m.y+.15+d*1.5,m.z+Math.cos(d*4+f)*.1*d),h.position.add(this.chimney.position);let x=.22+d*.9;h.scale.set(x,x,1),h.material.opacity=.5*(1-d)*Math.min(1,d*6)});let c=o&&this.flowPts.length>0&&(s.xray||this._slabHidden());if(this.flow.visible=c,c&&Vd(this.flowPts,e),this.vent.visible=a,a&&Vd(this.ventPts,e),this.highlight.size){let h=.3+.22*Math.sin(i*4);for(let f of this.highlight){let d=this.groups[f];d&&d.traverse(m=>{!m.isMesh||!m.material.emissive||m.material===this.Mport||(m.material.emissive.set("#ffb02e"),m.material.emissiveIntensity=h)})}}}this.renderer.render(this.scene,this.camera),this._dirty&&(s.labels||s.explode>.12)&&this._projectLabels(),this.onRendered?.(),this._dirty=!1}_dollhouse(){let t=this.camera.position,e=this.g.layout,[i,s]=vh(e,t.x,t.z),r={back:s>-.02,front:s<e.roomW+.02,left:i>-.02,right:i<e.roomL+.02};for(let[o,a]of Object.entries(this.walls))a.visible!==r[o]&&this._invalidate(!0),a.visible=r[o];this.ceilingMesh&&(this.ceilingMesh.visible=this.state.ceiling&&t.y<this.p.roomH)}_slabHidden(){let t=this.groups.slab;return t&&!t.visible}_projectLabels(){let t=this.el.clientWidth,e=this.el.clientHeight,i=this.el.parentElement.querySelector(".heat-legend"),s=i.offsetTop+i.offsetHeight+6,r=new D,o=[],a=[];for(let{group:h,el:f,pos:d}of this.labels){let m=this.groups[h];if(f.style.display==="none")continue;if(!m?.visible){a.push(f);continue}r.copy(d).applyMatrix4(m.matrixWorld);let x=this.clipPlanes.some(p=>p.distanceToPoint(r)<0);r.project(this.camera),!x&&Math.max(Math.abs(r.x),Math.abs(r.y),Math.abs(r.z))<=1?o.push({el:f,x:(r.x+1)*t/2,y:(1-r.y)*e/2,w:f.offsetWidth,h:f.offsetHeight}):a.push(f)}cv(o,t,s,e-6);for(let h of a)h.style.visibility="hidden";let l=[];for(let h of o){let{el:f,x:d,y:m,left:x,top:g}=h;f.style.visibility="",f.style.transform=`translate(${x}px,${g}px)`;let p=x<t/2?x+h.w:x;l.push(`<path d="M${d} ${m} L${p} ${g+h.h/2}"/><circle cx="${d}" cy="${m}" r="2"/>`)}let c=this.state.night?"#e6edf5":"#485766";this.labelLines.innerHTML=`<g stroke="${c}" fill="${c}" opacity=".8">${l.join("")}</g>`}resize(){let t=this.el.clientWidth||800,e=this.el.clientHeight||500;this.renderer.setSize(t,e),this.camera.aspect=t/e,this.camera.updateProjectionMatrix(),this._alignView&&this.setView(this._lastView,!this.animTarget),this._invalidate()}screenshot(){return this._invalidate(),this._tick(),this.renderer.domElement.toDataURL("image/png")}};function cv(n,t,e,i){n.sort((l,c)=>l.x-c.x);let s=l=>l.reduce((c,h)=>c+h.h,0),r=s(n)/2,o=0,a=0;for(let l of n){let c=a+l.h/2;if(c>r||c===r&&l.x>t/2)break;o++,a+=l.h}for(let[l,c]of[n.slice(0,o),n.slice(o)].entries()){c.sort((x,g)=>x.y-g.y);let h=zn.clamp(Math.floor((i-e-s(c))/Math.max(1,c.length-1)),0,7),f=[],d=e;for(let x of c){x.left=l?t-x.w-6:6,x.top=d;let g=x.y-x.h/2-d,p=1;for(;f.length&&f[f.length-1].offset>g;){let u=f.pop();g=(u.offset*u.count+g*p)/(u.count+p),p+=u.count}f.push({offset:g,count:p}),d+=x.h+h}let m=0;for(let{offset:x,count:g}of f){let p=Math.round(zn.clamp(x,0,i-d+h));for(let u=0;u<g;u++)c[m++].top+=p}}}function hv(n,t,e){let i=n.attributes.position,s=new Float32Array(i.count),r=t.flueType==="huidong",o=r?e.parts[e.nCh/2-1]:0;for(let c=0;c<i.count;c++){let h=zn.clamp((i.getX(c)+e.kangL/2-t.wallT)/e.inL,0,1),f=i.getZ(c)+e.kangW/2,d=h;r&&(d=f>=o?h/2:1-h/2),s[c]=-d}let a=n.index.array,l=a.reduce((c,h)=>c+s[h],0)/a.length;for(let c=0;c<s.length;c++)s[c]-=l;return s}function uv(n){switch(n){case"brick":return[1,1.008];case"tile":return[1.2,1.2];case"wood":return[.8,.8];default:return[1.2,1.2]}}function Ys(n,t,e,i,s){let r=new li(n,t,e),o=r.attributes.uv,a=[[e,t],[e,t],[n,e],[n,e],[n,t],[n,t]];for(let l=0;l<6;l++)for(let c=0;c<4;c++){let h=l*4+c;o.setXY(h,o.getX(h)*a[l][0]/i,o.getY(h)*a[l][1]/s)}return r}function dv(n,t,e,i,s,r,o){let a=o==="x0"?n:t,l=o==="x0"?t:n,c={a:[a,e,s],b:[l,e,s],c:[l,e+i,s],d:[a,e,r],e:[l,e,r],f:[l,e+i,r]},h=[(a+l)/2,e+i/3,(s+r)/2],f=[[c.a,c.d,c.e],[c.a,c.e,c.b],[c.b,c.e,c.f],[c.b,c.f,c.c],[c.a,c.b,c.c],[c.d,c.f,c.e],[c.a,c.c,c.f],[c.a,c.f,c.d]],d=[],m=[],x=new D,g=new D,p=new D,u=new D;for(let _ of f){x.set(_[1][0]-_[0][0],_[1][1]-_[0][1],_[1][2]-_[0][2]),g.set(_[2][0]-_[0][0],_[2][1]-_[0][1],_[2][2]-_[0][2]),p.crossVectors(x,g),u.set((_[0][0]+_[1][0]+_[2][0])/3-h[0],(_[0][1]+_[1][1]+_[2][1])/3-h[1],(_[0][2]+_[1][2]+_[2][2])/3-h[2]);let b=p.dot(u)<0?[_[0],_[2],_[1]]:_;for(let L of b)d.push(...L),m.push(L[0]/1.2,(L[2]+L[1])/1.2)}let M=new tn;return M.setAttribute("position",new Pe(d,3)),M.setAttribute("uv",new Pe(m,2)),M.computeVertexNormals(),M}var la=n=>String(n).replace(/[&<>]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;"})[t]),Ht=n=>(n*1e3).toFixed(0),fv=0,qs=class n{constructor(t,e){this.w=t,this.h=e,this.o=[]}add(t){this.o.push(t)}rect(t,e,i,s,r="none",o="#222",a=1,l=""){this.add(`<rect x="${t.toFixed(1)}" y="${e.toFixed(1)}" width="${i.toFixed(1)}" height="${s.toFixed(1)}" fill="${r}" stroke="${o}" stroke-width="${a}" ${l}/>`)}line(t,e,i,s,r="#222",o=1,a=""){this.add(`<line x1="${t.toFixed(1)}" y1="${e.toFixed(1)}" x2="${i.toFixed(1)}" y2="${s.toFixed(1)}" stroke="${r}" stroke-width="${o}" ${a?`stroke-dasharray="${a}"`:""}/>`)}text(t,e,i,s=11,r="#222",o="middle",a="normal"){this.add(`<text x="${t.toFixed(1)}" y="${e.toFixed(1)}" font-size="${s}" fill="${r}" text-anchor="${o}" font-weight="${a}" font-family="system-ui,-apple-system,'PingFang SC','Microsoft YaHei',sans-serif">${la(i)}</text>`)}static tw(t,e){let i=0;for(let s of String(t))i+=s.charCodeAt(0)>255?e:e*.56;return i}dimH(t,e,i,s,r=0){let o=i+r,a=n.tw(s,10.5)+8;this.line(t,o,e,o,"#c0392b",.9),this.line(t,o-4,t,o+4,"#c0392b",.9),this.line(e,o-4,e,o+4,"#c0392b",.9),this.add(`<rect x="${((t+e)/2-a/2).toFixed(1)}" y="${(o-8).toFixed(1)}" width="${a.toFixed(1)}" height="13" fill="#fff"/>`),this.text((t+e)/2,o+3.5,s,10.5,"#c0392b")}dimV(t,e,i,s,r=0){let o=t+r,a=n.tw(s,10.5)+8;this.line(o,e,o,i,"#1a6fb4",.9),this.line(o-4,e,o+4,e,"#1a6fb4",.9),this.line(o-4,i,o+4,i,"#1a6fb4",.9),this.add(`<g transform="translate(${o.toFixed(1)},${((e+i)/2).toFixed(1)}) rotate(-90)"><rect x="${(-a/2).toFixed(1)}" y="-8" width="${a.toFixed(1)}" height="13" fill="#fff"/><text x="0" y="3.5" font-size="10.5" fill="#1a6fb4" text-anchor="middle" font-family="system-ui,'PingFang SC','Microsoft YaHei',sans-serif">${la(s)}</text></g>`)}arrow(t,e,i,s,r="#e67e22"){this.add(`<line x1="${t.toFixed(1)}" y1="${e.toFixed(1)}" x2="${i.toFixed(1)}" y2="${s.toFixed(1)}" stroke="${r}" stroke-width="1.4" marker-end="url(#arr)"/>`)}haloText(t,e,i,s=11,r="#222",o="middle",a="normal",l=2){let c=0;for(let f of String(i))c+=f.charCodeAt(0)>255?s:s*.56;let h=o==="start"?t:o==="end"?t-c:t-c/2;this.add(`<rect x="${(h-l).toFixed(1)}" y="${(e-s*.86).toFixed(1)}" width="${(c+l*2).toFixed(1)}" height="${(s*1.16).toFixed(1)}" fill="#fff" fill-opacity="0.88" stroke="none"/>`),this.text(t,e,i,s,r,o,a)}haloVText(t,e,i,s=9.5,r="#222"){let o=n.tw(i,s)+6;this.add(`<g transform="translate(${t.toFixed(1)},${e.toFixed(1)}) rotate(-90)"><rect x="${(-o/2).toFixed(1)}" y="${(-s*.62).toFixed(1)}" width="${o.toFixed(1)}" height="${(s*1.24).toFixed(1)}" fill="#fff" fill-opacity="0.9"/><text x="0" y="${(s*.36).toFixed(1)}" font-size="${s}" fill="${r}" text-anchor="middle" font-family="system-ui,'PingFang SC','Microsoft YaHei',sans-serif">${la(i)}</text></g>`)}tag(t,e,i,s="#b8542a"){this.add(`<circle cx="${t.toFixed(1)}" cy="${(e-3.6).toFixed(1)}" r="8" fill="#fff" stroke="${s}" stroke-width="1.3"/>`),this.text(t,e,String(i),10.5,s,"middle","bold")}leader(t,e,i,s,r="#888"){this.line(t,e,i,s,r,.7,"2 2"),this.add(`<circle cx="${t.toFixed(1)}" cy="${e.toFixed(1)}" r="1.6" fill="${r}"/>`)}hatch(t,e,i,s,r="hatch"){this.add(`<rect x="${t.toFixed(1)}" y="${e.toFixed(1)}" width="${i.toFixed(1)}" height="${s.toFixed(1)}" fill="url(#${r})" stroke="none"/>`)}render(t){let e="sheet"+ ++fv+"-",i=[...t.layoutWarnings,...t.clearanceWarnings].map((s,r)=>`<text x="18" y="${this.h+r*19+13}" font-size="12" font-weight="bold" fill="#9b321c">\u5E03\u5C40\u9700\u8C03\u6574 \xB7 ${la(s)}</text>`);return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${this.w} ${this.h+i.length*19}" width="100%" style="background:#fff;font-family:system-ui,-apple-system,'PingFang SC','Microsoft YaHei',sans-serif">
<defs>
<marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#e67e22"/></marker>
<pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#b8542a" stroke-width="1.6"/></pattern>
<pattern id="hatch2" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="5" stroke="#7d6b5a" stroke-width="1.2"/></pattern>
<pattern id="conc" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="0.8" fill="#777"/><circle cx="6" cy="6" r="0.9" fill="#777"/><circle cx="6" cy="2" r="0.5" fill="#999"/></pattern>
</defs>
${this.o.join(`
`)}
${i.join(`
`)}
</svg>`.replace(/(id="|url\(#)(arr|hatch2?|conc)(?=[" )])/g,"$1"+e+"$2")}};function $d(n,t){let e=new qs(860,560),i=n.type==="jiakong",s=[{groups:[i?"base":"damp"],name:i?"\u67B6\u7A7A\u5E95\u677F":"\u9632\u6F6E\u5C42",detail:i?`\u5E95\u677F ${Ht(t.baseSlabT)} mm \xB7 \u67B6\u7A7A ${Ht(t.airGap)} mm`:`\u6784\u9020\u539A ${Ht(t.dampT)} mm`,color:"#677985"},{groups:["ins"],name:"\u4FDD\u6E29\u4E0E\u627E\u5761",detail:`${i?"\u7089\u6E23\u4FDD\u6E29\u677F":"\u5E72\u571F / \u7089\u6E23"} ${Ht(n.insT)} mm`,color:"#b6966d"},{groups:["kangWall","partition"],name:"\u7095\u5899\u4E0E\u70DF\u9053",detail:`${t.nCh} \u6761\u70DF\u9053 \xB7 \u51C0\u5BBD ${Ht(t.chW)} mm`,color:"#bc7054"},{groups:["slab"],name:"\u7095\u9762\u677F",detail:`${n.slabType==="cast"?"\u73B0\u6D47\u6DF7\u51DD\u571F":"\u9884\u5236\u7A7A\u5FC3\u677F"} ${Ht(n.slabT)} mm`,color:"#94a5ab"},{groups:["plaster"],name:"\u627E\u5E73\u5C42",detail:`\u62B9\u9762\u539A ${Ht(n.plasterT)} mm`,color:"#cfb98d"},{groups:["finish"],name:"\u88C5\u9970\u9762",detail:`${fi[n.finish].name.split("\uFF08")[0]} \xB7 ${Ht(n.finishT)} mm`,color:"#83a392"}],r=(L,C,E)=>[.86*(L-t.kangX0)-.6*E,.26*(L-t.kangX0)+.4*E-C],o=Math.max(t.kangW,t.kangL)*.13,a=L=>(L+(L>=3?2.5:0))*o,l=[],c=s.map((L,C)=>{let E=t.boxes.filter(P=>L.groups.includes(P.group));for(let P of E)for(let w of[P.x0,P.x1])for(let v of[P.z0,P.z1])for(let S of[P.y0,P.y1])l.push(r(w,S+a(C),v));return E.sort((P,w)=>P.z1+P.x1-w.z1-w.x1)}),h=l.map(L=>L[0]),f=l.map(L=>L[1]),d=Math.min(...h),m=Math.max(...h),x=Math.min(...f),g=Math.max(...f),p=Math.min(495/(m-d),418/(g-x)),u=314-(d+m)/2*p,M=303-(x+g)/2*p,_=(L,C,E)=>{let[P,w]=r(L,C,E);return[(u+p*P).toFixed(1),(M+p*w).toFixed(1)]},b=(L,C,E=0)=>{let P=L.map(w=>w.join(",")).join(" ");e.add(`<polygon points="${P}" fill="${C}" stroke="#514a40" stroke-width=".8" stroke-linejoin="round"/>`),E&&e.add(`<polygon points="${P}" fill="#282420" opacity="${E}"/>`)};return e.text(28,34,"\u7095\u4F53\u6784\u9020\u5206\u5C42\u8F74\u6D4B\u56FE",21,"#302c28","start","bold"),e.text(29,57,`${i?"\u67B6\u7A7A\u7095":"\u843D\u5730\u7095"} \xB7 ${on[n.flueType].name}\u3000 \u7095\u4F53 ${Ht(t.kangL)} \xD7 ${Ht(t.kangW)} \xD7 ${Ht(t.kangH)} mm`,12,"#655f56","start"),e.line(28,74,832,74,"#d6cec2"),e.line(598,94,598,508,"#e1dcd3"),s.forEach((L,C)=>{for(let P of c[C]){let w=P.y0+a(C),v=P.y1+a(C),S=P.wedge&&P.wedge.lowAt==="x0"?w:v,N=P.wedge&&P.wedge.lowAt!=="x0"?w:v,B=_(P.x0,S,P.z0),W=_(P.x1,N,P.z1),H=_(P.x1,N,P.z0),$=_(P.x0,S,P.z1);b([B,H,W,$],L.color),b([H,_(P.x1,w,P.z0),_(P.x1,w,P.z1),W],L.color,.22),b([$,W,_(P.x1,w,P.z1),_(P.x0,w,P.z1)],L.color,.1)}let E=129+(s.length-1-C)*63;e.rect(621,E-13,16,16,L.color,"#655f56",.7),e.text(648,E,L.name,15,"#302c28","start","bold"),e.text(648,E+20,L.detail,11.5,"#655f56","start")}),e.line(28,525,832,525,"#d6cec2"),e.text(28,546,"\u5404\u5C42\u6CBF\u7AD6\u5411\u62C9\u5F00\u5C55\u793A\uFF0C\u5C3A\u5BF8\u4EE5\u6807\u6CE8\u4E3A\u51C6\u3002",11,"#655f56","start"),e.render(t)}function th(n,t){let s=vn,r=t.stoveOut,o=new qs(760,760),a=t.layout,l=t.chimLeft,c=r?t.stoveX0-.12:-s,h=Math.max(a.roomL+s,t.kangX1,t.chimX1),f=Math.max(a.roomW+s,t.kangW,t.stoveZ1),d=[Je(a,c,-s),Je(a,h,f)];for(let R of[a.window,a.door])R&&d.push(Je(a,R.x0,R.z0),Je(a,R.x1,R.z1));let m=d.map(([R])=>R),x=d.map(([,R])=>R),g=Math.min(...m),p=Math.min(...x),u=Math.max(...m),M=Math.max(...x),_=Math.min(595/(u-g),460/(M-p)),b=R=>698/2+(R-(g+u)/2)*_,L=R=>94+(R-p)*_,C=(R,Rt)=>{let[wt,Et]=Je(a,R,Rt);return[b(wt),L(Et)]},E=(R,Rt,wt,Et,...dt)=>{let[$t,At]=C(R,Rt),[A,y]=C(wt,Et);o.rect(Math.min($t,A),Math.min(At,y),Math.abs(A-$t),Math.abs(y-At),...dt)},P=(R,Rt)=>{let wt=R.map(([Et,dt])=>C(Et,dt).map($t=>$t.toFixed(1)).join(",")).join(" ");o.add(`<polyline points="${wt}" fill="none" stroke-linejoin="round" ${Rt}/>`)},w=(R,Rt,wt,Et="#333",dt=!1)=>{let[$t,At]=C(R,Rt);dt?o.haloVText($t,At,wt,9.5,Et):o.haloText($t,At+3.5,wt,9.5,Et)},v=(R,Rt,wt,Et)=>{let[dt,$t]=C(R,Rt);o.tag(dt,$t+3.6,wt,Et)};o.text(760/2,23,`\u706B\u7095\u5E73\u9762\u56FE \xB7 ${on[n.flueType].name} \xB7 ${n.type==="luodi"?"\u843D\u5730\u7095":"\u67B6\u7A7A\u7095"} \xB7 ${r?"\u5BA4\u5916\u7076":"\u5BA4\u5185\u7076"}`,15,"#111","middle","bold"),o.text(760/2,42,`\u623F\u95F4 ${n.roomL}\xD7${n.roomW}m\u3000\u7095 ${t.kangL.toFixed(2)}\xD7${t.kangW}m\u3000\u70DF\u9053 ${t.nCh} \u6761 \xD7 ${Ht(t.chW)}mm\u3000\u70DF\u56F1\u5185\u5F84 ${Ht(n.chimIn)}mm`,11,"#555"),o.text(760/2,60,a.summary,11,"#425969"),o.text(b(n.roomL/2),L(p)-9,"\u540E\u5899",10,"#777"),r&&(E(c,-s,-s,a.roomW+s,"#eef3f7","#9fb2c4",1,'stroke-dasharray="5 3"'),w((c-s)/2,a.roomW-.1,"\u5BA4\u5916\u7076\u95F4","#5b7a94")),E(-s,-s,a.roomL+s,a.roomW+s,"#f2efe9","#333",1.2),E(0,0,a.roomL,a.roomW,"#fff","#333",1.2);for(let R of[a.window,a.door]){if(!R)continue;let Rt=R===a.window,wt={left:-s,right:s}[R.localWall]||0,Et={back:-s,front:s}[R.localWall]||0,dt=Rt?"#1a6fb4":"#6b4a2e";if(E(R.x0,R.z0,R.x1+wt,R.z1+Et,Rt?"#cfe6f7":"#fff6de",dt,1.2,`data-opening="${Rt?"window":"door"}"`),w((R.x0+R.x1+wt)/2,(R.z0+R.z1+Et)/2,`${Rt?"\u7A97":"\u95E8"} ${R.width}m`,dt,R.wall==="left"||R.wall==="right"),!Rt){let $t=R.reversed?[R.x1,R.z1]:[R.x0,R.z0];o.line(...C(...$t),...C(...Ni(R,Math.PI/2)),dt,1.5),P(Array.from({length:25},(At,A)=>Ni(R,A*Math.PI/48)),'stroke="#927655" stroke-dasharray="3 3"')}}E(t.kangX0,0,t.kangX1,t.kangW,"#fbf3e6","#333",1.6),E(t.inX0,t.inZ0,t.inX1,t.inZ1,"#fff","#b8542a",1);for(let R of t.boxes.filter(Rt=>Rt.group==="partition"))E(R.x0,R.z0,R.x1,R.z1,"url(#hatch)","#8a3d1c",.8);for(let{kind:R,pts:Rt}of t.flow)if(R==="trunk"){let[wt,Et]=Rt.slice(-2);o.arrow(...C(wt[0],wt[2]),...C(Et[0],Et[2]),"#d35400")}else if(R==="supply"||R==="return"){let wt=Rt.slice(1,l&&R==="supply"?void 0:-1);P(wt.map(([Et,,dt])=>[Et,dt]),'stroke="#e67e22" stroke-width="1.4" marker-end="url(#arr)"')}let S=t.inX0+t.headT/2,N=t.inX1-t.mergeT/2,B=(R,Rt,wt)=>w(R,Rt,wt,"#8a3d1c",!!a.xx);if(l){let R=t.parts[t.nCh/2-1];B(S,Math.min(t.inZ1-.1,t.inZ+.18),"\u5206\u70DF\u5BA4"),B(S,(R-n.partT/2)/2,"\u6C47\u70DF\u5BA4"),B(N,t.inW/2,"\u6298\u8FD4")}else B(S,t.inW*.78,"\u5206\u70DF\u5BA4"),B(N,t.inW*.78,"\u6C47\u70DF\u5BA4");for(let R of t.channels)w(t.xB-.13,R.zc,Ht(R.z1-R.z0),"#8a3d1c",!!a.xz);E(t.stoveX0,t.stoveZ0,t.stoveX1,t.stoveZ1,"#f0ece4","#333",1.4),E(t.fbX0,t.fbZ0,t.fbX1,t.fbZ1,"#fff","#8a3d1c",.8);let[W,H]=C(t.pot.x,t.pot.z);o.add(`<circle cx="${W.toFixed(1)}" cy="${H.toFixed(1)}" r="${(t.pot.r*_).toFixed(1)}" fill="#2c2c2c" stroke="#111"/>`),o.text(W,H+4,"\u9505",10,"#fff"),w((t.stoveX0+t.stoveX1)/2,t.stoveZ1+.22,`\u7076\u53F0 ${n.stoveL}\xD7${n.stoveW}`,"#333",!!a.xz);let $=n.stoveFacing==="side",G=$?t.stoveX0:t.pot.x,z=$?t.pot.z:t.stoveZ1;o.line(...C(G,z),...C(G-($?.12:0),z+($?0:.12)),"#c54313",3),w(G,z,"\u7076\u53E3","#c54313",$?!!a.xx:!!a.xz),E(t.chimX0,t.chimZ0,t.chimX1,t.chimZ1,"url(#hatch2)","#333",1.4),E(t.chimInX0,t.chimInZ0,t.chimInX1,t.chimInZ1,"#fff","#333",1),w(t.chimOutlet[0],t.chimOutlet[2],"\u70DF\u56F1");let tt=t.throatX0-.02,ct=t.throatX1+.02;E(tt,t.portZ0,ct,t.portZ1,"#ff9a3c","#b8542a",.8),v((tt+ct)/2,t.inZ,"1","#b8542a");let rt=t.chimOutside?t.chimInX1-.02:t.chimLeft?t.kangX0-.02:t.inX1-.02,it=t.chimLeft?t.inX0+.02:t.kangX1+.02;E(rt,t.outZ0,it,t.outZ1,"#5dade2","#1a6fb4",.8),v((rt+it)/2,t.outZ,"2","#1a6fb4"),E(t.cleanX-.06,t.kangZ1-.02,t.cleanX+.06,t.kangZ1+.02,"#333","#333",.6),v(t.cleanX,t.kangZ1+.11,"3","#333");let Ut=(R,Rt,wt)=>{o.line(...C(...R),...C(...Rt),"#7d3c98",1,"6 3");for(let[Et,dt]of[R,Rt])w(Et,dt,wt,"#7d3c98")};Ut([t.kangX0-.1,t.inZ],[t.kangX1+.1,t.inZ],"A");let I=(t.inX0+t.inX1)/2;Ut([I,-s-.06],[I,t.kangZ1+.06],"B");let q=b(u),et=L(M);o.dimH(b(0),b(n.roomL),et+20,`\u623F\u95F4\u957F ${n.roomL}m`),o.dimV(q+18,L(0),L(n.roomW),`\u8FDB\u6DF1 ${n.roomW}m`);let J=(R,Rt,wt,Et,dt,$t)=>{let[At,A]=C(R,Rt),[y,V]=C(wt,Et);Math.abs(At-y)>.1?o.dimH(At,y,et+dt,$t):o.dimV(q+dt,A,V,$t)};J(t.kangX0,0,t.kangX1,0,39,`\u7095\u957F ${t.kangL.toFixed(2)}m`),J(t.kangX0,0,t.kangX0,t.kangW,39,`\u7095\u5BBD ${t.kangW}m`),J(t.inX0,0,t.inX1,0,58,`\u70DF\u9053\u51C0\u957F ${t.inL.toFixed(2)}m`);let at=18,gt=641,St=724,Vt=t.outTop-n.outH,Nt=[["1",`\u8FDB\u706B\u53E3\uFF08\u5589\u773C\uFF09 ${Ht(n.inW)}\xD7${Ht(n.inH)}\uFF0C\u5E95\u8DDD\u5730 ${Ht(t.inBot)}${r?`\uFF0C\u8FC7\u5899\u957F ${Ht(t.throatLen)}`:""}`,"#b8542a"],["2",`\u51FA\u70DF\u53E3 ${Ht(n.outW)}\xD7${Ht(n.outH)}\uFF0C\u5E95\u8DDD\u5730 ${Ht(Vt)}${t.chimOutside?`\uFF0C\u8FC7\u5899\u957F ${Ht(t.outPortLen)}`:""}`,"#1a6fb4"],["3","\u6E05\u626B\u53E3 120\xD7120\uFF0C\u5E73\u65F6\u5C01\u5835","#333"]];o.rect(at,gt,St,22+Nt.length*16,"#fcfaf6","#d8d2c6",1),o.text(at+10,gt+15,"\u6D1E\u53E3\u660E\u7EC6",10.5,"#555","start","bold"),o.text(at+St-10,gt+15,"\u5BBD\xD7\u9AD8\uFF08mm\uFF09",9.5,"#999","end"),Nt.forEach((R,Rt)=>{let wt=gt+34+Rt*16;o.tag(at+18,wt,R[0],R[2]),o.text(at+34,wt,R[1],10.5,"#333","start")});let Pt=734;return o.rect(14,Pt-9,14,10,"url(#hatch)","#8a3d1c",.8),o.text(34,Pt,"\u7816\u780C\u70DF\u9053\u9694\u5899",10.5,"#333","start"),o.rect(132,Pt-9,14,10,"#ff9a3c","#b8542a",.8),o.text(152,Pt,"\u8FDB\u706B\u53E3",10.5,"#333","start"),o.rect(210,Pt-9,14,10,"#5dade2","#1a6fb4",.8),o.text(230,Pt,"\u51FA\u70DF\u53E3",10.5,"#333","start"),o.rect(288,Pt-9,14,10,"url(#hatch2)","#333",.8),o.text(308,Pt,"\u70DF\u56F1",10.5,"#333","start"),o.line(352,Pt-4,376,Pt-4,"#e67e22",1.4),o.text(382,Pt,"\u70DF\u6C14\u6D41\u5411",10.5,"#333","start"),o.line(452,Pt-4,474,Pt-4,"#7d3c98",1,"6 3"),o.text(480,Pt,"\u5256\u5207\u4F4D\u7F6E",10.5,"#333","start"),o.text(748,Pt,"\u5355\u4F4D\uFF1Amm\uFF08\u9664\u6CE8\u660E\u5916\uFF09",10,"#888","end"),o.render(t)}function Wd(n,t){let{roomL:s,walls:r}=t.layout,o=vn,a=!!t.stoveOut,l=Math.min(-.32,t.stoveX0-.25),c=Math.max(s,t.kangX1,t.chimX1,t.stoveX1)+.5,h=1.22,d=Math.min(590/(c-l),390/(h- -.16)),m=60,x=444,g=rt=>m+(rt-l)*d,p=rt=>x-rt*d,u=new qs(760,500),M=n.flueType==="huidong";u.text(760/2,22,"A-A \u7EB5\u5256\u9762\u56FE\uFF08\u6CBF\u8FDB\u706B\u53E3\u4E2D\u5FC3\u7EBF\u5256\u5F00 \xB7 \u7EC6\u90E8\u653E\u5927\uFF09",15,"#111","middle","bold"),u.text(760/2,40,`\u7095\u9AD8 ${Ht(t.kangH)}\u3000\u7076\u53F0\u9AD8 ${Ht(t.stoveH)}\u3000\u70DF\u9053\u9AD8 ${Ht(n.flueH)}\u3000\u7095\u9762\u677F\u539A ${Ht(n.slabT)}\u3000\u70DF\u56F1\u9AD8 ${n.chimH}m`,11,"#555"),u.line(g(l),p(0),g(c),p(0),"#333",1.6),u.hatch(g(l),p(0),(c-l)*d,9,"hatch2"),u.text(g(c)-2,p(0)+16,"\xB10.000",10,"#888","end"),u.rect(g(s),p(h),o*d,h*d,"#eee","#333",1),u.text(g(s+o/2),p(h)+14,Ce[r.right],10,"#777"),a?(t.inBot>0&&u.rect(g(-o),p(t.inBot),o*d,t.inBot*d,"#eee","#333",1),u.rect(g(-o),p(h),o*d,(h-t.inTop)*d,"#eee","#333",1),u.text(g(-o/2),p(h)+14,Ce[r.left],10,"#777"),u.text(g(t.stoveX0+.02),p(h)+14,"\u5BA4\u5916\uFF08\u7076\u95F4\uFF09",10,"#5b7a94","start"),u.text(g(o+.06),p(h)+14,"\u5BA4\u5185",10,"#888","start")):(u.rect(g(-o),p(h),o*d,h*d,"#eee","#333",1),u.text(g(-o/2),p(h)+14,Ce[r.left],10,"#777")),u.rect(g(t.chimX0),p(h),t.chimOuter*d,(h-t.stoveH)*d,"#f7f5f1","#aaa",1,'stroke-dasharray="6 3"'),u.rect(g(t.chimInX0),p(h),(t.chimInX1-t.chimInX0)*d,(h-t.stoveH)*d,"#fff","#aaa",.8,'stroke-dasharray="6 3"');let _=(t.chimX0+t.chimX1)/2;t.flow.length&&u.arrow(g(_),p(t.stoveH+.14),g(_),p(h-.08));let b=`\u70DF\u56F1\u5185\u5F84 ${Ht(n.chimIn)}\uFF08\u4F4D\u4E8E\u5256\u9762\u540E\u65B9\uFF09`;t.chimLeft?a?u.text(g(_),p(h)-18,b,10.5,"#666"):u.text(g(t.chimX1)+8,p(.95),b,10.5,"#666","start"):u.text(g(t.chimX1),p(h)-18,b,10.5,"#666","end");let L=(rt,it)=>{let Ut=p(h),I=5,q=(it-rt)/I,et=`M${rt.toFixed(1)},${Ut.toFixed(1)}`;for(let J=0;J<I;J++)et+=` L${(rt+q*(J+.5)).toFixed(1)},${(Ut-7).toFixed(1)} L${(rt+q*(J+1)).toFixed(1)},${Ut.toFixed(1)}`;u.add(`<path d="${et}" fill="none" stroke="#333" stroke-width="1.2"/>`)};L(g(t.chimX0)-4,g(t.chimX1)+4),L(g(-o)-3,g(0)+3),L(g(s)-3,g(s+o)+3),u.rect(g(t.stoveX0),p(t.stoveH),n.stoveL*d,t.stoveH*d,"#f0ece4","#333",1.4),u.rect(g(t.fbX0),p(t.fireboxTop),(t.fbX1-t.fbX0)*d,(t.fireboxTop-t.grateY)*d,"#fff","#b8542a",1),u.rect(g(t.fbX0),p(t.grateY),(t.fbX1-t.fbX0)*d,t.grateY*d,"#fafafa","#b8542a",1,'stroke-dasharray="4 2"'),u.line(g(t.fbX0),p(t.grateY),g(t.fbX1),p(t.grateY),"#333",2.4),u.text(g(t.fbX0)+8,p(t.grateY+(t.fireboxTop-t.grateY)*.36)+4,"\u7076\u819B",11,"#b8542a","start"),u.text(g(t.fbX0)+4,p(t.grateY)+15,"\u7089\u7BE6",10,"#555","start"),u.text(g((t.fbX0+t.fbX1)/2),p(t.grateY/2)+4,"\u7070\u5751",10.5,"#888"),u.add(`<path d="M${g(t.pot.x-t.pot.r).toFixed(1)},${p(t.stoveH).toFixed(1)} Q${g(t.pot.x).toFixed(1)},${p(t.stoveH-t.pot.r*.9).toFixed(1)} ${g(t.pot.x+t.pot.r).toFixed(1)},${p(t.stoveH).toFixed(1)}" fill="#2c2c2c" stroke="#111" stroke-width="1.2"/>`),u.text(g(t.pot.x-t.pot.r)-4,p(t.stoveH)-6,"\u94C1\u9505",10.5,"#333","end"),u.rect(g(t.kangX0),p(t.slabBottom),t.kangL*d,(t.slabBottom-t.yWall0)*d,"#fbf3e6","#333",1.4),u.rect(g(t.inX0),p(t.yFloor),t.inL*d,(t.yFloor-t.yIns0)*d,"url(#hatch2)","#7d6b5a",.8),u.haloText(g((t.inX0+t.inX1)/2),p((t.yFloor+t.yIns0)/2)+4,`\u4FDD\u6E29\u84C4\u70ED\u5C42 ${Ht(n.insT)}`,10.5,"#5d4c3e"),n.type==="luodi"?u.rect(g(t.kangX0),p(t.dampT),t.kangL*d,Math.max(1.5,t.dampT*d),"#1c2a3a","#1c2a3a",.5):(u.rect(g(t.inX0),p(t.airGap+t.baseSlabT),t.inL*d,t.baseSlabT*d,"url(#conc)","#333",.8),u.haloText(g((t.inX0+t.inX1)/2),p(t.airGap/2),`\u67B6\u7A7A\u5C42 ${Ht(t.airGap)}`,10,"#555")),u.rect(g(t.inX0),p(t.slabBottom),t.inL*d,n.flueH*d,"#fff","#b8542a",1),u.line(g(t.inX0),p(t.yFloor),g(t.inX1),p(t.yFloor+t.rise1),"#e67e22",1.8,"5 3");let C=p(t.yFloor+n.flueH*.6),E=g(t.inX0+.25),P=g(t.inX1-.2);t.flow.length&&u.arrow(E,C,P,C),u.rect(g(t.kangX0),p(t.slabTop),t.kangL*d,n.slabT*d,"url(#conc)","#333",1.2),u.rect(g(t.kangX0),p(t.kangH),t.kangL*d,Math.max(2,(n.plasterT+n.finishT)*d),"#d9c9a8","#333",.8),u.haloText(g(t.kangX0+.05),p(t.slabBottom+n.slabT/2)+3.5,`\u7095\u9762\u677F ${Ht(n.slabT)}`,9.5,"#333","start");let w=t.throatX0-.02,v=t.throatX1+.02;u.rect(g(w),p(t.inTop),(v-w)*d,n.inH*d,"#ff9a3c","#b8542a",.8),u.text(g((w+v)/2),p((t.inBot+t.inTop)/2)+3.5,a?"\u8FC7\u5899\u70DF\u9053":"\u8FDB\u706B\u53E3",9.5,"#6b2408","middle","bold"),t.flow.length&&u.arrow(g(t.throatX0-.22),p(t.inBot+n.inH*.55),g(t.throatX1+.05),p(t.inBot+n.inH*.55),"#d35400");let S=g(s+o)+40;u.dimV(S,p(0),p(t.kangH),`\u7095\u9AD8 ${Ht(t.kangH)}`),u.dimV(S+38,p(0),p(t.stoveH),`\u7076\u53F0 ${Ht(t.stoveH)}`),u.dimV(S+76,p(t.yFloor),p(t.slabBottom),`\u70DF\u9053 ${Ht(n.flueH)}`),u.dimV(g(t.stoveX0)-16,p(t.inBot),p(t.inTop),`\u8FDB\u706B\u53E3\u9AD8 ${Ht(n.inH)}`),u.dimV(g(t.stoveX0)-34,p(0),p(t.grateY),`\u7070\u5751 ${Ht(t.grateY)}`),u.dimH(g(t.stoveX0),g(t.stoveX1),p(0)+22,`\u7076\u53F0 ${n.stoveL}m`),u.dimH(g(t.kangX0),g(t.kangX1),p(0)+22,`\u7095\u957F ${t.kangL.toFixed(2)}m`),u.dimH(g(t.inX0),g(t.inX1),p(0)+42,`\u70DF\u9053\u51C0\u957F ${t.inL.toFixed(2)}m`),a&&u.dimH(g(t.throatX0),g(t.throatX1),p(0)+42,`\u8FC7\u5899 ${Ht(t.throatLen)}`);let N=128,B=190,W=760-N-16,H=54,$=a?t.stoveX0:-.3,G=Math.min((N-20)/(c-$),(B-30)/(Math.max(n.roomH,n.chimH)+.4)),z=rt=>W+10+(rt-$)*G,tt=rt=>H+B-16-rt*G;return u.rect(W,H,N,B,"#fcfaf6","#ccc",1),u.text(W+N/2,H+14,"\u5168\u9AD8\u793A\u610F",10.5,"#666"),u.line(z($),tt(0),z(s+.3),tt(0),"#333",1),u.rect(z(-o),tt(n.roomH),o*G,n.roomH*G,"#eee","#333",.8),u.rect(z(s),tt(n.roomH),o*G,n.roomH*G,"#eee","#333",.8),u.rect(z(0),tt(n.roomH),s*G,n.roomH*G,"#fff","#333",.8),u.rect(z(t.kangX0),tt(t.kangH),t.kangL*G,t.kangH*G,"#f7d9b0","#b8542a",.8),a&&u.rect(z(t.stoveX0),tt(t.stoveH),n.stoveL*G,t.stoveH*G,"#f0ece4","#b8542a",.8),u.rect(z(t.chimX0),tt(n.chimH),t.chimOuter*G,n.chimH*G,"#f0ece4","#333",.8),u.text(z(s+.3)-2,tt(n.roomH)-3,`\u5C42\u9AD8 ${n.roomH}m`,9,"#888","end"),u.text(z(s+.3)-2,tt(n.chimH)-3,`\u70DF\u56F1 ${n.chimH}m`,9,"#333","end"),["\u5355\u4F4D\uFF1Amm\uFF08\u9664\u6CE8\u660E\u5916\uFF09",`\u6A59\u8272\u865A\u7EBF = \u70DF\u9053\u5E95\u627E\u5761 ${(t.slope*1e3).toFixed(0)}\u2030\uFF0C\u603B\u62AC\u5347 ${Ht(t.riseTotal)}`,`\u8FDB\u706B\u53E3\u9876\u8DDD\u7095\u9762\u677F\u5E95 ${Ht(n.inTopGap)}\uFF08\u89C4\u8303\u8981\u6C42 50~100\uFF09`,t.flow.length?M?"\u672C\u5256\u9762\u7ECF\u8FC7\u8FDB\u70DF\u9053\uFF0C\u70DF\u6C14\u5411\u7095\u5C3E\u6D41\u52A8\uFF1B\u76F8\u90BB\u56DE\u70DF\u9053\u7684\u6298\u8FD4\u8DEF\u5F84\u89C1\u5E73\u9762\u56FE\u3002":n.flueType==="huadong"?"\u70DF\u6C14\u6CBF\u6321\u7816\u7A7A\u9699\u4EA4\u9519\u6D41\u5411\u7095\u5C3E\uFF0C\u518D\u7ECF\u6C47\u70DF\u5BA4\u8FDB\u5165\u70DF\u56F1\u3002":"\u70DF\u6C14\u6D41\u5411\uFF1A\u81EA\u8FDB\u706B\u53E3\u76F4\u901A\u7095\u5C3E \u2192 \u6C47\u70DF\u5BA4 \u2192 \u70DF\u56F1":"\u8FDB\u51FA\u70DF\u53E3\u51C0\u7A7A\u4E0D\u8DB3\uFF0C\u672A\u7ED8\u5236\u70DF\u6C14\u6D41\u5411\u3002",a?`\u5BA4\u5916\u7076\uFF1A\u7076\u819B\u5728\u5899\u5916\uFF0C\u70DF\u6C14\u7ECF ${Ht(t.throatLen)}mm \u8FC7\u5899\u70DF\u9053\u8FDB\u7095\uFF0C\u5185\u58C1\u987B\u62B9\u5149`:"\u70DF\u56F1\u3001\u51FA\u70DF\u53E3\u4F4D\u4E8E\u5256\u9762\u540E\u65B9\uFF1B\u5899\u4F53\u4E0E\u70DF\u56F1\u5728 1.2m \u5904\u6298\u65AD"].forEach((rt,it)=>u.text(14,58+it*15,rt,10,"#888","start")),u.render(t)}function Gd(n,t){let r=Math.min(390/(t.kangW+.3),350/(t.kangH+.5)),o=410,a=M=>150+M*r,l=M=>o-M*r,c=new qs(640,480),h=n.flueType==="huidong";c.text(640/2,22,"B-B \u6A2A\u5256\u9762\u56FE\uFF08\u70DF\u9053\u6392\u5E03\uFF09",15,"#111","middle","bold"),c.text(640/2,40,`${t.nCh} \u6761\u70DF\u9053 \xD7 ${Ht(t.chW)}mm\uFF0C\u9694\u5899\u539A ${Ht(n.partT)}mm\uFF0C\u70DF\u9053\u9AD8 ${Ht(n.flueH)}mm`,11,"#555"),c.line(a(-.3),l(0),a(t.kangW+.2),l(0),"#333",1.6),c.hatch(a(-.3),l(0),(t.kangW+.5)*r,8,"hatch2");let f=1.1;c.rect(a(-.24),l(f),.24*r,f*r,"#eee","#333",1),c.text(a(-.12),l(f*.62),t.layout.kangWallName,10,"#666");{let M=l(f),_=a(-.24),b=a(0),L=4,C=(b-_)/L,E=`M${_.toFixed(1)},${M.toFixed(1)}`;for(let P=0;P<L;P++)E+=` L${(_+C*(P+.5)).toFixed(1)},${(M-6).toFixed(1)} L${(_+C*(P+1)).toFixed(1)},${M.toFixed(1)}`;c.add(`<path d="${E}" fill="none" stroke="#333" stroke-width="1.1"/>`)}c.rect(a(t.kangZ1-n.wallT),l(t.slabBottom),n.wallT*r,(t.slabBottom-t.yWall0)*r,"url(#hatch)","#8a3d1c",1),c.rect(a(0),l(t.yFloor),t.inW*r,(t.yFloor-t.yIns0)*r,"url(#hatch2)","#7d6b5a",.8),n.type==="luodi"?c.rect(a(0),l(t.dampT),t.inW*r,t.dampT*r,"#1c2a3a","#1c2a3a",.5):c.rect(a(0),l(t.airGap+t.baseSlabT),t.inW*r,t.baseSlabT*r,"url(#conc)","#333",.8),c.rect(a(0),l(t.slabBottom),t.inW*r,n.flueH*r,"#fff","#b8542a",1);let d=(t.inX0+t.inX1)/2;for(let M of t.boxes.filter(_=>_.x0<=d&&d<_.x1&&(_.group==="partition"||_.group==="ins"&&_.y0>=t.yFloor))){let _=(d-M.x0)/(M.x1-M.x0),L=(M.wedge?M.wedge.lowAt==="x0"?_:1-_:1)*(M.y1-M.y0),C=M.group==="partition";c.rect(a(M.z0),l(M.y0+L),(M.z1-M.z0)*r,L*r,C?"url(#hatch)":"url(#hatch2)",C?"#8a3d1c":"#7d6b5a",.8)}for(let M=0;M<t.nCh;M++){let _=t.channels[M];c.text(a(_.zc),l(t.yFloor+n.flueH*.58),`${M+1}`,12,"#b8542a","middle","bold"),h&&c.text(a(_.zc),l(t.yFloor+n.flueH*.24),M>=t.nCh/2?"\u8FDB\u70DF":"\u56DE\u70DF",9.5,"#d35400")}c.rect(a(0),l(t.slabTop),t.kangW*r,n.slabT*r,"url(#conc)","#333",1.2),c.rect(a(0),l(t.kangH),t.kangW*r,(n.plasterT+n.finishT)*r,"#d9c9a8","#333",.8),c.rect(a(t.kangZ1-.02),l(t.kangH+.005),.07*r,(t.kangH-t.slabBottom)*r,"#a9764a","#5d3a1a",.8),c.haloText(a(t.inW/2),l((t.yIns0+t.yFloor)/2)+4,`\u4FDD\u6E29\u84C4\u70ED\u5C42 ${Ht(n.insT)}`,10,"#5d4c3e"),c.haloText(a(t.inW*.5),l(t.slabBottom+n.slabT/2)+3.5,`\u7095\u9762\u677F ${Ht(n.slabT)}`,9.5,"#333"),c.haloText(a(t.kangZ1-n.wallT/2),l((t.yWall0+t.slabBottom)/2)+4,"\u7095\u5899",9.5,"#8a3d1c");let m=14,x=54;return c.rect(m,x,232,129,"#fcfaf6","#d8d2c6",1),c.text(m+10,x+15,"\u6784\u9020\u5C42\u6B21\uFF08\u81EA\u4E0A\u800C\u4E0B\uFF09",10.5,"#555","start","bold"),[[`\u627E\u5E73 ${Ht(n.plasterT)} + ${fi[n.finish].name.split("\uFF08")[0]} ${Ht(n.finishT)}`,"#d9c9a8","#333"],[`${n.slabType==="precast"?"\u9884\u5236\u7A7A\u5FC3\u677F":"\u73B0\u6D47\u94A2\u7B4B\u6DF7\u51DD\u571F\u677F"} ${Ht(n.slabT)}`,"url(#conc)","#333"],[`\u70DF\u9053 ${Ht(n.flueH)}\uFF0C\u7816\u780C\u9694\u5899 ${Ht(n.partT)}`,"#fff","#b8542a"],[`\u4FDD\u6E29 ${Ht(n.insT)}\uFF08${n.type==="luodi"?"\u5E72\u571F / \u7089\u6E23":"\u7089\u6E23\u4FDD\u6E29\u677F"}\uFF09`,"url(#hatch2)","#7d6b5a"],[n.type==="luodi"?"\u9632\u6F6E\u5C42\uFF08\u5851\u6599\u8584\u819C\uFF09":"\u67B6\u7A7A\u5E95\u677F + \u901A\u98CE\u53E3",n.type==="luodi"?"#1c2a3a":"url(#conc)","#333"],[`\u7095\u5899 ${Ht(n.wallT)}\uFF08\u5B9E\u5FC3\u7816\uFF09`,"url(#hatch)","#8a3d1c"],["\u7095\u6CBF\u6728","#a9764a","#5d3a1a"]].forEach((M,_)=>{let b=x+30+_*15;c.rect(m+10,b-8,14,9,M[1],M[2],.8),c.text(m+30,b,M[0],9.5,"#333","start")}),c.dimH(a(0),a(t.kangW),l(0)+18,`\u7095\u5BBD ${t.kangW}m`),c.dimH(a(0),a(t.inW),l(0)+36,`\u70DF\u9053\u603B\u5BBD ${t.inW.toFixed(2)}m`),c.dimV(a(t.kangW)+20,l(0),l(t.kangH),`\u7095\u9AD8 ${Ht(t.kangH)}`),c.dimV(a(t.kangW)+50,l(t.yFloor),l(t.slabBottom),`\u70DF\u9053\u9AD8 ${Ht(n.flueH)}`),c.dimV(a(-.24)-14,l(t.yIns0),l(t.yFloor),`\u4FDD\u6E29 ${Ht(n.insT)}`),c.text(628,468,"\u5355\u4F4D\uFF1Amm\uFF08\u9664\u6CE8\u660E\u5916\uFF09",10,"#888","end"),c.render(t)}var ae=[{id:"survey",title:"\u73B0\u573A\u52D8\u5BDF\u4E0E\u653E\u7EBF\u5B9A\u4F4D",phase:"\u51C6\u5907",dur:"0.5 \u5929",goal:"\u786E\u8BA4\u623F\u95F4\u5C3A\u5BF8\u3001\u7095\u7684\u4F4D\u7F6E\u3001\u70DF\u56F1\u51FA\u53E3\u4F4D\u7F6E\uFF0C\u628A\u6240\u6709\u5C3A\u5BF8\u5F39\u7EBF\u5230\u5730\u9762\u548C\u5899\u4E0A\u3002",tools:["\u5377\u5C3A 5m","\u58A8\u6597 / \u5F39\u7EBF","\u6C34\u5E73\u5C3A","\u7EBF\u5760","\u94C5\u7B14","\u76F8\u673A\uFF08\u62CD\u7167\u7559\u5B58\uFF09"],materials:["\u2014"],points:["\u91CF\u623F\u95F4\u51C0\u957F\u3001\u51C0\u5BBD\u3001\u5C42\u9AD8\uFF0C\u786E\u8BA4\u7095\u4F53\u548C\u7076\u53F0\u6240\u5728\u5899\u4F53\u662F\u5426\u4E3A\u627F\u91CD\u5899\u3002","\u5BF9\u7167\u5E73\u9762\u56FE\u590D\u6838\u7095\u7684\u4F4D\u7F6E\u548C\u95E8\u7A97\u5F00\u53E3\u3002\u7095\u524D\u7559\u51FA \u22650.6m \u6D3B\u52A8\u7A7A\u95F4\u3002","\u786E\u5B9A\u7076\u53F0\u4F4D\u7F6E\u548C\u70DF\u56F1\u4F4D\u7F6E\u3002\u56DE\u6D1E\u5F0F\u70DF\u56F1\u4E0E\u7076\u540C\u5728\u4E00\u7AEF\uFF1B\u76F4\u6D1E\u5F0F\u70DF\u56F1\u5728\u7095\u7684\u53E6\u4E00\u7AEF\u3002","\u7528\u58A8\u6597\u5728\u5730\u9762\u5F39\u51FA\uFF1A\u7095\u5916\u8F6E\u5ED3\u7EBF\u3001\u5185\u8154\u7EBF\u3001\u70DF\u9053\u9694\u5899\u4E2D\u5FC3\u7EBF\u3001\u7076\u53F0\u8F6E\u5ED3\u3001\u70DF\u56F1\u8F6E\u5ED3\u3002","\u5728\u5899\u4E0A\u5F39\u51FA\u7095\u9762\u6807\u9AD8\u7EBF\uFF08\u7095\u9AD8\uFF09\u3001\u7076\u53F0\u6807\u9AD8\u7EBF\u3001\u8FDB\u706B\u53E3\u4F4D\u7F6E\u3002","\u786E\u8BA4\u70DF\u56F1\u7A7F\u5C4B\u9762\u4F4D\u7F6E\uFF0C\u907F\u5F00\u5C4B\u67B6\u3001\u6AA9\u6761\u548C\u7535\u7EBF\u3002"],accept:"\u6240\u6709\u7EBF\u5F39\u5B8C\u3001\u5C3A\u5BF8\u4E0E\u56FE\u7EB8\u4E00\u81F4\uFF1B\u7095\u9762\u6807\u9AD8\u7EBF\u6C34\u5E73\uFF1B\u70DF\u56F1\u4F4D\u7F6E\u4E0A\u65B9\u65E0\u6881\u3001\u65E0\u7535\u7EBF\u3002",mistakes:["\u6CA1\u91CF\u5C42\u9AD8\u5C31\u5B9A\u70DF\u56F1\u4F4D\u7F6E\uFF0C\u7ED3\u679C\u70DF\u56F1\u88AB\u5C4B\u67B6\u6321\u4F4F\u3002","\u7095\u8D34\u5916\u5899\u5374\u4E0D\u505A\u4FDD\u6E29\uFF0C\u51AC\u5929\u5916\u5899\u8FD4\u6F6E\u4F1A\u5E26\u8D70\u5927\u91CF\u70ED\u91CF\u3002"],local:"\u51AC\u5B63\u6E7F\u51B7\u3001\u5BA4\u5185\u5916\u6E29\u5DEE\u4E0D\u5927\u4F46\u6E7F\u5EA6\u9AD8\u7684\u5730\u533A\uFF0C\u7095\u5C3D\u91CF\u9760\u5185\u5899\uFF1B\u5982\u679C\u53EA\u80FD\u9760\u5916\u5899\uFF0C\u52A1\u5FC5\u5728\u7095\u4F53\u4E0E\u5916\u5899\u4E4B\u95F4\u52A0\u4E00\u5C42\u4FDD\u6E29\u3002",localBy:{huabei:"\u5317\u65B9\u51AC\u5B63\u5BA4\u5185\u5916\u6E29\u5DEE\u5927\uFF0C\u7095\u9760\u5916\u5899\u65F6\u70ED\u91CF\u635F\u5931\u660E\u663E\uFF0C\u540C\u6837\u5EFA\u8BAE\u52A0\u4FDD\u6E29\u5C42\u3002",dongbei:"\u4E25\u5BD2\u5730\u533A\u5916\u5899\u4E00\u4FA7\u6E29\u5DEE\u53EF\u8FBE 40\u2103 \u4EE5\u4E0A\uFF0C\u7095\u4F53\u4E0E\u5916\u5899\u4E4B\u95F4\u5FC5\u987B\u7559\u4FDD\u6E29\u5C42\uFF0C\u5426\u5219\u7095\u9762\u70ED\u91CF\u5927\u534A\u88AB\u5916\u5899\u5438\u8D70\u3002"},view:{cam:"top",explode:0,hide:[]},highlight:[],variants:{out:{extraPoints:["\u5148\u5B9A\u7076\u95F4\u4F4D\u7F6E\u3002\u7076\u53F0\u7D27\u8D34\u5367\u5BA4\u5916\u5899\uFF0C\u7076\u95F4\u5730\u9762\u4E0E\u5BA4\u5185\u540C\u9AD8\u6216\u6BD4\u5BA4\u5185\u4F4E 20~50mm\uFF08\u9632\u96E8\u6C34\u5012\u704C\uFF09\u3002","\u5BA4\u5916\u7076\u6A21\u578B\u4E2D\u7684\u7095\u4F53\u7D27\u8D34\u7076\u95F4\u4E00\u4FA7\u7684\u5899\uFF0C\u8FC7\u5899\u70DF\u9053\u4F4D\u7F6E\u548C\u5BC6\u5C01\u6761\u4EF6\u9700\u73B0\u573A\u590D\u6838\u3002","\u5BA4\u5916\u7076\uFF1A\u56DE\u6D1E\u5F0F\u65F6\u70DF\u56F1\u4E5F\u780C\u5728\u5899\u5916\uFF08\u7076\u95F4\u4E00\u4FA7\uFF09\uFF0C\u4E0E\u7076\u5171\u7528\u4E00\u9762\u5899\u3002"]}}},{id:"damp",title:"\u5730\u9762\u627E\u5E73\u4E0E\u9632\u6F6E\u5C42",phase:"\u57FA\u7840",dur:"0.5 \u5929",goal:"\u628A\u7095\u5E95\u5730\u9762\u505A\u5E73\u3001\u5E72\u71E5\uFF0C\u5E76\u94FA\u6EE1\u9632\u6F6E\u5C42\u2014\u2014\u8FD9\u662F\u505A\u706B\u7095\u6700\u5BB9\u6613\u5FFD\u7565\u3001\u540E\u679C\u6700\u4E25\u91CD\u7684\u4E00\u6B65\u3002",tools:["\u626B\u5E1A","\u62B9\u5B50","\u538B\u8F8A","\u7F8E\u5DE5\u5200"],materials:["1:3 \u6C34\u6CE5\u7802\u6D46\uFF08\u627E\u5E73\uFF09","0.2mm \u805A\u4E59\u70EF\u9632\u6F6E\u8584\u819C"],points:["\u6E05\u7406\u5730\u9762\u6D6E\u7070\u3001\u6CB9\u6C61\uFF0C\u51F8\u8D77\u5904\u51FF\u5E73\uFF0C\u51F9\u5904\u7528 1:3 \u6C34\u6CE5\u7802\u6D46\u8865\u5E73\u3002","\u5730\u9762\u5FC5\u987B\u5E72\u71E5\u3002\u5357\u65B9\u56DE\u5357\u5929\u3001\u6885\u96E8\u5B63\u5730\u9762\u8FD4\u6F6E\u4E25\u91CD\uFF0C\u5EFA\u8BAE\u9009\u8FDE\u7EED\u6674\u5929\u65BD\u5DE5\u3002","\u6EE1\u94FA\u9632\u6F6E\u5851\u6599\u8584\u819C\uFF0C\u642D\u63A5 \u2265100mm\uFF0C\u7528\u80F6\u5E26\u7C98\u7262\uFF0C\u56DB\u5468\u6CBF\u7095\u5899\u4E0A\u7FFB 150mm\u3002","\u8584\u819C\u4E0A\u518D\u62B9\u4E00\u5C42 20~30mm \u6C34\u6CE5\u7802\u6D46\u4FDD\u62A4\u5C42\uFF08\u907F\u514D\u540E\u7EED\u780C\u7816\u628A\u8584\u819C\u6233\u7834\uFF09\u3002"],accept:"\u5730\u9762\u5E73\u6574\uFF082m \u9760\u5C3A\u9AD8\u5DEE \u22645mm\uFF09\uFF1B\u9632\u6F6E\u5C42\u5B8C\u6574\u65E0\u7834\u6D1E\u3001\u642D\u63A5\u4E25\u5BC6\uFF1B\u4E0A\u7FFB\u5230\u4F4D\u3002",mistakes:["\u7701\u6389\u9632\u6F6E\u5C42\u3002\u7ED3\u679C\uFF1A\u7095\u4F53\u5438\u6F6E\uFF0C\u5347\u6E29\u6162\u4E00\u534A\uFF0C\u7095\u9762\u5192\u6F6E\u6C14\u3001\u5899\u53D1\u9709\u3002","\u8584\u819C\u6709\u7834\u6D1E\u6CA1\u8865\uFF0C\u6F6E\u6C14\u4ECE\u7834\u6D1E\u4E0A\u6765\u3002"],local:'\u5357\u65B9\u5E74\u964D\u6C34\u91CF 1400~1700mm\uFF0C4\u20146 \u6708\u5360\u5168\u5E74 45% \u4EE5\u4E0A\uFF0C\u5730\u4E0B\u6C34\u4F4D\u9AD8\u3002\u9632\u6F6E\u5C42\u662F"\u5FC5\u505A\u9879"\uFF0C\u4E0D\u662F"\u53EF\u9009\u9879"\u3002',localBy:{huabei:"\u5317\u65B9\u964D\u6C34\u5C11\u3001\u5730\u4E0B\u6C34\u4F4D\u4F4E\uFF0C\u9632\u6F6E\u5C42\u4ECD\u8981\u505A\uFF08\u9632\u6B62\u5730\u9762\u8FD4\u6F6E\uFF09\uFF0C\u4F46\u4E0D\u5FC5\u6309\u5357\u65B9\u6807\u51C6\u52A0\u539A\u3002",dongbei:"\u4E25\u5BD2\u5730\u533A\u9632\u6F6E\u5C42\u8FD8\u8981\u517C\u987E\u9632\u51BB\u80C0\uFF0C\u5730\u9762\u5FC5\u987B\u505A\u5728\u51BB\u571F\u7EBF\u4EE5\u4E0B\u6216\u505A\u9632\u51BB\u80C0\u5904\u7406\u3002"},view:{cam:"iso",explode:.15,hide:["finish","plaster","slab","partition","furniture"]},highlight:["damp"]},{id:"insulation",title:"\u4FDD\u6E29\u84C4\u70ED\u5C42\u4E0E\u70DF\u9053\u627E\u5761",phase:"\u57FA\u7840",dur:"1 \u5929",goal:"\u5728\u7095\u6D1E\u5E95\u90E8\u94FA\u5E72\u571F\u6216\u7089\u6E23\uFF0C\u65E2\u4FDD\u6E29\u53C8\u84C4\u70ED\uFF1B\u540C\u65F6\u628A\u70DF\u9053\u5E95\u9762\u505A\u6210\u659C\u5761\uFF0C\u8BA9\u70DF\u6C14\u987A\u7545\u6D41\u5411\u70DF\u56F1\u3002",tools:["\u6728\u592F / \u5E73\u677F\u592F","\u94C1\u9539","\u6C34\u5E73\u5C3A","\u5377\u5C3A"],materials:["\u5E72\u71E5\u9EC4\u571F\u6216\u7089\u6E23\uFF08\u672C\u5730\u77FF\u77F3\u6E23\u3001\u7089\u6E23\u5747\u53EF\uFF09"],points:["\u843D\u5730\u7095\uFF1A\u94FA 200~300mm \u539A\u5E72\u571F\u6216\u7089\u6E23\uFF0C\u5206\u5C42\u592F\u5B9E\uFF0C\u6BCF\u5C42 \u2264100mm\u3002","\u6750\u6599\u5FC5\u987B\u5E72\u71E5\u3002\u6293\u4E00\u628A\u63E1\u7D27\u540E\u677E\u5F00\u80FD\u6563\u5F00\uFF0C\u8BF4\u660E\u542B\u6C34\u7387\u5408\u683C\u3002","\u627E\u5761\uFF1A\u70DF\u9053\u5E95\u9762\u6CBF\u70DF\u6C14\u6D41\u52A8\u65B9\u5411\u9010\u6BB5\u62AC\u9AD8\uFF0C\u5761\u5EA6\u4E0D\u5C0F\u4E8E 5\u2030\u3002\u56DE\u6D1E\u5F0F\u5728\u6298\u8FD4\u901A\u9053\u5904\u4E3A\u6B21\u9AD8\u70B9\u3001\u70DF\u56F1\u8FDB\u53E3\u5904\u6700\u9AD8\u3002","\u67B6\u7A7A\u7095\uFF1A\u5148\u6D47 100mm \u6DF7\u51DD\u571F\u5E95\u677F\uFF0C\u677F\u4E0A\u94FA 50~80mm \u7089\u6E23\u4FDD\u6E29\u677F\u3002"],accept:"\u57AB\u5C42\u592F\u5B9E\uFF08\u811A\u8E29\u65E0\u660E\u663E\u4E0B\u6C89\uFF09\uFF1B\u70DF\u9053\u5E95\u9762\u5761\u5EA6 \u22655\u2030\uFF1B\u57AB\u5C42\u8868\u9762\u65E0\u79EF\u6C34\u3002",mistakes:["\u7528\u6E7F\u571F\u6216\u6E7F\u7089\u6E23\u3002\u6C34\u5206\u84B8\u53D1\u8981\u5438\u5927\u91CF\u70ED\uFF0C\u65B0\u7095\u5934\u4E24\u5929\u6839\u672C\u70E7\u4E0D\u70ED\u3002","\u4E0D\u505A\u627E\u5761\uFF0C\u70DF\u6C14\u6EDE\u7559\u3001\u79EF\u7070\uFF0C\u751A\u81F3\u5012\u70DF\u3002"],local:"\u5357\u65B9\u571F\u58E4\u542B\u6C34\u91CF\u9AD8\uFF0C\u6316\u51FA\u6765\u7684\u571F\u4E00\u5B9A\u8981\u644A\u5F00\u6652\u5E72\u518D\u7528\uFF0C\u6216\u8005\u76F4\u63A5\u4E70\u7089\u6E23\uFF08\u77FF\u77F3\u6E23\u4E00\u822C 70~80 \u5143/m\xB3\uFF09\u3002",localBy:{huabei:"\u5317\u65B9\u9EC4\u571F\u5E72\u71E5\uFF0C\u53EF\u4EE5\u76F4\u63A5\u53D6\u7528\uFF0C\u4F46\u540C\u6837\u8981\u8FC7\u7B5B\u3001\u4E0D\u80FD\u542B\u6742\u7269\u3002",dongbei:"\u4E25\u5BD2\u5730\u533A\u5EFA\u8BAE\u7528\u7089\u6E23\u6216\u73CD\u73E0\u5CA9\uFF0C\u5BFC\u70ED\u7CFB\u6570\u4F4E\u3001\u84C4\u70ED\u597D\uFF0C\u4E14\u4E0D\u53D7\u51BB\u878D\u5F71\u54CD\u3002"},view:{cam:"iso",explode:.3,hide:["finish","plaster","slab","furniture"]},highlight:["ins"]},{id:"kangwall",title:"\u780C\u7B51\u7095\u5899",phase:"\u4E3B\u4F53",dur:"1 \u5929",goal:"\u780C\u51FA\u7095\u4F53\u7684\u5916\u6846\u2014\u2014\u524D\u5899\uFF08\u7095\u6CBF\u5899\uFF09\u548C\u4E24\u4FA7\u5C71\u5899\u3002\u540E\u5899\u76F4\u63A5\u501F\u7528\u623F\u95F4\u7684\u5899\u3002",tools:["\u74E6\u5200","\u7070\u6876","\u7EBF\u5760","\u6C34\u5E73\u5C3A","\u76AE\u6570\u6746","\u5207\u5272\u673A\uFF08\u5207\u7816\uFF09"],materials:["\u9875\u5CA9\u5B9E\u5FC3\u7816 240\xD7115\xD753\uFF08MU10\uFF09","1:3 \u6C34\u6CE5\u7802\u6D46"],points:["\u7816\u63D0\u524D 1 \u5929\u6D47\u6C34\u6E7F\u6DA6\uFF08\u65AD\u9762\u6E7F\u6DA6\u6DF1\u5EA6 8~10mm\uFF09\uFF0C\u780C\u5B8C\u8868\u9762\u4E0D\u8FD4\u767D\u3002",'\u91C7\u7528"\u4E09\u4E00"\u780C\u6CD5\u6216"\u4E8C\u4E00"\u780C\u6CD5\uFF0C\u7070\u7F1D 8~12mm\uFF0C\u7802\u6D46\u9971\u6EE1\u5EA6 \u226580%\u3002',"\u5148\u780C\u89D2\u3001\u540E\u62C9\u7EBF\u780C\u4E2D\u95F4\uFF0C\u7528\u76AE\u6570\u6746\u63A7\u5236\u6BCF\u76AE\u9AD8\u5EA6\uFF0853mm \u7816 + 10mm \u7070\u7F1D = 63mm\uFF09\u3002","\u540C\u4E00\u65E5\u5185\u780C\u7B51\u9AD8\u5EA6\u4E0D\u8D85\u8FC7 1.5m\u3002","\u780C\u5230\u7095\u9762\u677F\u5E95\u6807\u9AD8\u65F6\uFF0C\u5899\u9876\u5FC5\u987B\u627E\u5E73\uFF08\u7528\u6C34\u5E73\u5C3A\u9010\u70B9\u68C0\u67E5\uFF09\uFF0C\u5426\u5219\u7095\u9762\u677F\u4F1A\u7FD8\u66F2\u3001\u5F00\u88C2\u3002","\u524D\u5899\u4E0A\u6309\u56FE\u7EB8\u9884\u7559\u6E05\u626B\u53E3\uFF08120\xD7120mm\uFF09\uFF0C\u67B6\u7A7A\u7095\u8FD8\u8981\u7559\u901A\u98CE\u53E3\u3002"],accept:"\u5899\u9762\u5782\u76F4\u5EA6\u504F\u5DEE \u22645mm/2m\uFF1B\u5899\u9876\u6807\u9AD8\u504F\u5DEE \u2264\xB15mm\uFF1B\u7070\u7F1D\u9971\u6EE1\u3001\u7EC4\u780C\u6B63\u786E\u3001\u65E0\u901A\u7F1D\u3002",mistakes:["\u5899\u9876\u4E0D\u627E\u5E73\u5C31\u652F\u6A21\uFF0C\u7095\u9762\u677F\u4E00\u8FB9\u539A\u4E00\u8FB9\u8584\uFF0C\u5F00\u88C2\u6F0F\u70DF\u3002","\u7816\u4E0D\u6D47\u6C34\u76F4\u63A5\u780C\uFF0C\u7802\u6D46\u5931\u6C34\u8FC7\u5FEB\u3001\u5F3A\u5EA6\u4E0D\u8DB3\u3002"],local:"\u9875\u5CA9\u5B9E\u5FC3\u7816\uFF08240\xD7115\xD753\uFF092025 \u5E74\u4E0B\u534A\u5E74\u5357\u65B9\u67D0\u53BF\u653F\u5E9C\u4FE1\u606F\u4EF7\u7EA6 340~440 \u5143/\u5343\u5757\uFF0C\u5404\u5730\u5DEE\u5F02\u8F83\u5927\uFF0C\u91C7\u8D2D\u65F6\u4EE5\u5F53\u5730\u6700\u65B0\u4FE1\u606F\u4EF7\u4E3A\u51C6\u3002",localBy:{huabei:"\u5317\u65B9\u5E38\u7528\u70E7\u7ED3\u666E\u901A\u7816\u6216\u7C89\u7164\u7070\u7816\uFF0C\u5F3A\u5EA6\u7B49\u7EA7\u4E0D\u4F4E\u4E8E MU10\uFF1B\u4EF7\u683C\u6309\u5F53\u5730\u4FE1\u606F\u4EF7\u3002",dongbei:"\u4E25\u5BD2\u5730\u533A\u780C\u4F53\u8981\u8003\u8651\u6297\u51BB\u6027\uFF0C\u7816\u7684\u51BB\u878D\u5FAA\u73AF\u6B21\u6570\u8981\u8FBE\u6807\uFF0C\u7802\u6D46\u5F3A\u5EA6\u4E0D\u4F4E\u4E8E M5\u3002"},view:{cam:"iso",explode:.35,hide:["finish","plaster","slab","furniture"]},highlight:["kangWall"]},{id:"ports",title:"\u780C\u7B51\u8FDB\u706B\u53E3\uFF08\u5589\u773C\uFF09\u4E0E\u51FA\u70DF\u53E3",phase:"\u4E3B\u4F53",dur:"0.5 \u5929",goal:'\u5728\u7076\u4E0E\u7095\u4E4B\u95F4\u3001\u7095\u4E0E\u70DF\u56F1\u4E4B\u95F4\u5404\u7559\u4E00\u4E2A\u5C3A\u5BF8\u51C6\u786E\u7684\u901A\u9053\u53E3\u2014\u2014\u8FD9\u662F\u706B\u7095"\u597D\u4E0D\u597D\u70E7"\u7684\u5173\u952E\u3002',tools:["\u74E6\u5200","\u5377\u5C3A","\u6C34\u5E73\u5C3A","\u89D2\u94A2\u8FC7\u6881"],materials:["\u9875\u5CA9\u7816","1:3 \u6C34\u6CE5\u7802\u6D46","\u222050\xD75 \u89D2\u94A2\u8FC7\u6881"],points:["\u8FDB\u706B\u53E3\uFF08\u5589\u773C\uFF09\u5BBD\u5EA6 200~240mm\u3001\u9AD8\u5EA6 180~240mm\uFF0C\u4E0A\u6A90\u5FC5\u987B\u4F4E\u4E8E\u7095\u9762\u677F\u4E0B\u8868\u9762 50~100mm\u3002","\u8FDB\u706B\u53E3\u4E0A\u6CBF\u7528\u8FC7\u6881\uFF08\u89D2\u94A2\u6216\u94A2\u7B4B\u7816\uFF09\u627F\u91CD\uFF0C\u4E0D\u80FD\u8BA9\u7816\u60AC\u7A7A\u3002",'\u5589\u773C\u5904\u780C"\u706B\u820C"\uFF1A\u628A\u53E3\u505A\u6210\u5587\u53ED\u5F62\u8FDB\u53E3\uFF0C\u51CF\u5C0F\u70DF\u6C14\u963B\u529B\uFF1B\u4E0D\u8981\u505A\u6210\u843D\u7070\u819B\uFF08\u6613\u79EF\u7070\uFF09\u3002',"\u51FA\u70DF\u53E3\u5F00\u5728\u70DF\u56F1\u6240\u5728\u4E00\u4FA7\u7684\u7095\u5899\u4E0A\uFF0C\u5BBD 180~220mm\uFF0C\u5E95\u9762\u6807\u9AD8\u8981\u9AD8\u4E8E\u70DF\u9053\u6700\u9AD8\u5E95\u9762\u3002","\u4E24\u4E2A\u53E3\u7684\u4F4D\u7F6E\u5FC5\u987B\u4E0E\u7076\u819B\u3001\u70DF\u56F1\u5185\u8154\u5BF9\u6B63\uFF0C\u7528\u7EBF\u5760\u548C\u5377\u5C3A\u53CD\u590D\u6838\u5BF9\u3002"],accept:"\u8FDB\u706B\u53E3\u4E0A\u6A90\u8DDD\u7095\u9762\u677F\u5E95 50~100mm\uFF1B\u51FA\u70DF\u53E3\u5E95\u4E0D\u4F4E\u4E8E\u70DF\u9053\u6700\u9AD8\u5E95\u9762\uFF1B\u4E24\u53E3\u4E0E\u7076\u819B\u3001\u70DF\u56F1\u5BF9\u6B63\u3002",mistakes:["\u8FDB\u706B\u53E3\u9876\u8D34\u7740\u7095\u9762\u677F\u5E95\u3002\u70DF\u6C14\u4E00\u8FDB\u7095\u5C31\u51B2\u5237\u677F\u5E95\uFF0C\u5C40\u90E8\u8FC7\u70ED\u5F00\u88C2\u3002","\u53EA\u6839\u636E\u8FDB\u51FA\u70DF\u53E3\u7684\u76F8\u5BF9\u5927\u5C0F\u5224\u65AD\u62BD\u529B\u548C\u5012\u70DF\u98CE\u9669\u3002"],local:"\u8FDB\u51FA\u70DF\u53E3\u5C3A\u5BF8\u9700\u7ED3\u5408\u7076\u5177\u548C\u70DF\u9053\u73B0\u573A\u590D\u6838\u3002",view:{cam:"left",explode:.2,hide:["finish","plaster","slab","furniture"]},highlight:["port"],variants:{out:{goal:'\u5728\u5899\u5916\u7684\u7076\u4E0E\u7095\u4E4B\u95F4\u780C\u51FA"\u8FC7\u5899\u70DF\u9053"\uFF0C\u5E76\u7559\u597D\u51FA\u70DF\u53E3\u2014\u2014\u8FD9\u662F\u5BA4\u5916\u7076\u597D\u4E0D\u597D\u70E7\u7684\u5173\u952E\u3002',view:{explode:.2,hide:["finish","plaster","slab","furniture"],pos:(n,t)=>[t.throatX0-1.9,t.kangH+1.7,t.inZ+2.7],tgt:(n,t)=>[(t.throatX0+t.throatX1)/2,t.inBot+.12,t.inZ]},extraPoints:["\u8FC7\u5899\u70DF\u9053\u8981\u8FDE\u7A7F\u4E24\u9053\u5899\uFF1A\u623F\u95F4\u5899 240mm + \u7095\u5899 240mm\uFF0C\u5408\u8BA1\u7EA6 480mm\u3002\u622A\u9762\u4E0E\u5589\u773C\u4E00\u81F4\uFF08\u5BBD 200~240\u3001\u9AD8 180~240\uFF09\u3002","\u7A7F\u5899\u6D1E\u53E3\u4E0A\u6CBF\u5FC5\u987B\u505A\u8FC7\u6881\uFF08\u222050\xD75 \u89D2\u94A2\u6216\u94A2\u7B4B\u7816\uFF09\uFF0C\u4E0D\u80FD\u8BA9\u7816\u60AC\u7A7A\u3002","\u8FC7\u5899\u70DF\u9053\u5185\u58C1\u7528\u6C34\u6CE5\u9EBB\u5200\u7802\u6D46\u62B9\u5149\uFF0C\u4E0D\u5F97\u7559\u7816\u68F1\uFF1B\u5E95\u90E8\u505A\u5E73\uFF0C\u4E0D\u8981\u505A\u843D\u7070\u819B\u3002","\u8FC7\u5899\u70DF\u9053\u4E0E\u623F\u95F4\u5899\u3001\u7095\u5899\u7684\u63A5\u7F1D\u662F\u6F0F\u70DF\u9AD8\u53D1\u70B9\uFF0C\u780C\u5B8C\u7ACB\u5373\u7528 1:2 \u6C34\u6CE5\u9EBB\u5200\u7802\u6D46\u5C01\u5835\u3002"],extraMistakes:["\u8FC7\u5899\u70DF\u9053\u5185\u58C1\u4E0D\u62B9\u5149\uFF0C\u7816\u68F1\u6302\u7070\u3001\u963B\u529B\u5927\uFF0C\u70E7\u4E24\u5929\u5C31\u5835\u3002","\u7A7F\u5899\u6D1E\u53E3\u6CA1\u505A\u8FC7\u6881\uFF0C\u7816\u88AB\u538B\u88C2\u3001\u6F0F\u70DF\u3002"]}}},{id:"flues",title:"\u780C\u7B51\u70DF\u9053\u9694\u5899\uFF08\u7095\u6D1E\uFF09",phase:"\u4E3B\u4F53",dur:"1 \u5929",goal:"\u5728\u7095\u6D1E\u5185\u780C\u51FA\u82E5\u5E72\u6761\u7EB5\u5411\u70DF\u9053\uFF0C\u8BA9\u70DF\u6C14\u6709\u5E8F\u6D41\u52A8\u3001\u5145\u5206\u6362\u70ED\u3002",tools:["\u74E6\u5200","\u5377\u5C3A","\u6C34\u5E73\u5C3A","\u7EBF\u7EF3"],materials:["\u9875\u5CA9\u7816\uFF08\u53EF\u53EA\u7528\u534A\u7816\uFF0C\u8282\u7701\u6750\u6599\uFF09","1:3 \u6C34\u6CE5\u7802\u6D46"],points:["\u6309\u56FE\u7EB8\u780C\u7EB5\u5411\u9694\u5899\uFF0C\u5899\u539A 120mm\uFF08\u534A\u7816\uFF09\uFF0C\u628A\u7095\u6D1E\u5206\u6210\u82E5\u5E72\u6761\u70DF\u9053\uFF0C\u6BCF\u6761\u5BBD 150~420mm\u3002","\u9694\u5899\u4ECE\u5206\u70DF\u5BA4\u8FB9\u7F18\u780C\u5230\u6C47\u70DF\u9053\u8FB9\u7F18\uFF0C\u4E24\u7AEF\u7559\u51FA\u901A\u9053\u53E3\u3002","\u56DE\u6D1E\u5F0F\u7684\u4E2D\u95F4\u9694\u5899\u8981\u901A\u5230\u5206\u70DF\u5BA4\u7AEF\uFF0C\u628A\u524D\u534A\u7A0B\u548C\u540E\u534A\u7A0B\u5F7B\u5E95\u5206\u5F00\uFF0C\u8FDC\u79BB\u7076\u53F0\u7684\u4E00\u7AEF\u5168\u90E8\u8FDE\u901A\u5F62\u6210\u6298\u8FD4\u901A\u9053\u3002","\u5206\u70DF\u677F\u7528 45\xB0 \u659C\u780C\u7684\u7816\uFF0C\u8BA9\u70DF\u6C14\u5747\u5300\u5206\u914D\u5230\u5404\u6761\u70DF\u9053\u3002","\u82B1\u6D1E\u5F0F\uFF1A\u5728\u6BCF\u6761\u70DF\u9053\u5185\u4EA4\u9519\u780C\u534A\u7816\u5BBD\u7684\u6321\u7816\uFF0C\u8BA9\u70DF\u6C14\u86C7\u5F62\u7ED5\u884C\u3002","\u9694\u5899\u9876\u9762\u4E0E\u7095\u9762\u677F\u5E95\u9762\u4E4B\u95F4\u7559 0~10mm \u7F1D\u9699\uFF08\u7528\u7802\u6D46\u586B\u5B9E\uFF09\uFF0C\u4FDD\u8BC1\u7095\u9762\u677F\u6709\u652F\u6491\u3002"],accept:"\u5404\u70DF\u9053\u5BBD\u5EA6\u4E00\u81F4\uFF1B\u9694\u5899\u5782\u76F4\uFF1B\u6298\u8FD4\u901A\u9053\u3001\u6C47\u70DF\u5BA4\u8FDE\u901A\u987A\u7545\uFF1B\u65E0\u6F0F\u70DF\u7F1D\u9699\u3002",mistakes:["\u56DE\u6D1E\u5F0F\u7684\u4E2D\u95F4\u9694\u5899\u6CA1\u780C\u5230\u5934\uFF0C\u524D\u534A\u7A0B\u548C\u540E\u534A\u7A0B\u4E32\u70DF\uFF0C\u7095\u9762\u4E00\u534A\u70ED\u4E00\u534A\u51C9\u3002","\u9694\u5899\u592A\u9AD8\u9876\u5230\u677F\u5E95\uFF0C\u6216\u8005\u592A\u77EE\u7559\u5927\u7F1D\uFF0C\u70DF\u6C14\u77ED\u8DEF\u3002"],local:"\u91C7\u6696\u671F\u77ED\u3001\u70E7\u7095\u6B21\u6570\u5C11\u7684\u5730\u533A\uFF0C\u5EFA\u8BAE\u7528\u56DE\u6D1E\u5F0F\uFF08\u5012\u5377\u5E18\uFF09\uFF1A\u70DF\u6C14\u884C\u7A0B\u957F\u3001\u84C4\u70ED\u597D\u3001\u505C\u706B\u540E\u51C9\u5F97\u6162\uFF0C\u6700\u7701\u67F4\u3002",localBy:{huabei:"\u91C7\u6696\u671F\u7EA6 4 \u4E2A\u534A\u6708\uFF0C\u56DE\u6D1E\u5F0F\u6216\u82B1\u6D1E\u5F0F\u90FD\u53EF\u4EE5\uFF1B\u8FDE\u7EED\u70E7\u7684\u8BDD\u76F4\u6D1E\u5F0F\u5347\u6E29\u66F4\u5FEB\u3002",dongbei:"\u91C7\u6696\u671F\u957F\u8FBE\u534A\u5E74\uFF0C\u84C4\u70ED\u6700\u5173\u952E\uFF0C\u63A8\u8350\u82B1\u6D1E\u5F0F\u6216\u56DE\u6D1E\u5F0F\uFF1B\u7095\u9762\u677F\u914D\u7B4B\u8981\u8DB3\u3002"},view:{cam:"top",explode:.55,hide:["finish","plaster","slab","furniture"]},highlight:["partition"]},{id:"chimney",title:"\u780C\u7B51\u70DF\u56F1",phase:"\u4E3B\u4F53",dur:"1 \u5929",goal:'\u780C\u51FA\u6392\u70DF\u901A\u9053\u3002\u70DF\u56F1\u662F\u6574\u4E2A\u7CFB\u7EDF\u7684"\u52A8\u529B\u6E90"\uFF0C\u62BD\u529B\u5168\u9760\u5B83\u3002',tools:["\u74E6\u5200","\u7EBF\u5760","\u6C34\u5E73\u5C3A","\u5207\u5272\u673A","\u540A\u7BEE\u6216\u811A\u624B\u67B6"],materials:["\u9875\u5CA9\u7816","1:3 \u6C34\u6CE5\u7802\u6D46\uFF08\u5185\u58C1\u52FE\u7F1D\u8981\u5BC6\u5B9E\uFF09","\u6C34\u6CE5\u9884\u5236\u70DF\u56F1\u5E3D"],points:["\u70DF\u56F1\u5B9C\u9760\u5185\u5899\u6216\u5BA4\u5185\u89D2\u843D\u3002\u8BBE\u5728\u5916\u5899\u65F6\u5FC5\u987B\u505A\u4FDD\u6E29\u548C\u9632\u6F6E\u3002","\u5185\u5F84\u4E0A\u5C0F\u4E0B\u5927\uFF1A\u5E95\u90E8 120~240mm\uFF0C\u9876\u90E8\u53EF\u7565\u5C0F\u3002\u5185\u58C1\u5FC5\u987B\u5149\u6ED1\u3001\u4E25\u5BC6\u3002","\u70DF\u56F1\u5E95\u90E8\u5F00\u53E3\u4E0E\u9632\u5012\u704C\u63AA\u65BD\u7531\u4E13\u4E1A\u4EBA\u5458\u6839\u636E\u73B0\u573A\u6392\u70DF\u6761\u4EF6\u786E\u8BA4\u3002","\u603B\u9AD8\u4E0D\u4F4E\u4E8E 3.5m\uFF0C\u70DF\u56F1\u53E3\u9AD8\u51FA\u5C4B\u810A 0.5m \u4EE5\u4E0A\u3002","\u6BCF\u780C 500mm \u9AD8\u7528\u7EBF\u5760\u6821\u6B63\u4E00\u6B21\u5782\u76F4\u5EA6\u3002","\u5C4B\u9762\u5904\u505A\u6CDB\u6C34\u9632\u6C34\uFF0C\u591A\u96E8\u5730\u533A\u52A1\u5FC5\u505A\u7EC6\u3002","\u9876\u90E8\u88C5\u9632\u96E8\u5E3D\uFF0C\u9632\u6B62\u96E8\u6C34\u5012\u704C\u70DF\u9053\u3002"],accept:"\u5185\u58C1\u5149\u6ED1\u65E0\u6F0F\u7F1D\uFF1B\u5782\u76F4\u5EA6\u504F\u5DEE \u226410mm/\u5168\u9AD8\uFF1B\u51FA\u53E3\u9AD8\u51FA\u5C4B\u810A \u22650.5m\uFF1B\u6CDB\u6C34\u65E0\u6E17\u6F0F\u3002",mistakes:["\u53EA\u51ED\u6A21\u578B\u4F30\u8BA1\u7684\u62BD\u529B\u81EA\u884C\u6539\u53D8\u70DF\u56F1\u9AD8\u5EA6\u6216\u8C03\u8282\u6321\u677F\u3002","\u5FFD\u7565\u63A5\u7F1D\u6F0F\u70DF\u548C\u4E00\u6C27\u5316\u78B3\u8FDB\u5165\u5BA4\u5185\u7684\u98CE\u9669\u3002"],local:"\u9634\u96E8\u3001\u9006\u6E29\u5929\u6C14\u53EF\u80FD\u5F71\u54CD\u6392\u70DF\uFF0C\u6A21\u62DF\u6D41\u901F\u65E0\u6CD5\u6392\u9664\u5012\u70DF\u98CE\u9669\u3002",localBy:{dongbei:"\u4E25\u5BD2\u5730\u533A\u70DF\u56F1\u5916\u58C1\u4F1A\u7ED3\u971C\u3001\u7ED3\u7126\uFF0C\u5BA4\u5916\u6BB5\u5EFA\u8BAE\u505A\u4FDD\u6E29\u6216\u7528\u53CC\u5C42\u70DF\u9053\uFF0C\u5185\u58C1\u5FC5\u987B\u52FE\u7F1D\u5BC6\u5B9E\u3002"},view:{cam:"chimney",explode:.2,hide:["finish","plaster","slab","furniture"]},highlight:[n=>n?n.chimLeft?"chimL":"chimR":"chimL"]},{id:"stove",title:"\u780C\u7B51\u7076\u53F0\u4E0E\u7076\u819B",phase:"\u4E3B\u4F53",dur:"1 \u5929",goal:"\u780C\u51FA\u7076\u53F0\u3001\u7076\u819B\u3001\u7070\u5751\uFF0C\u5E76\u8BA9\u7076\u819B\u4E0E\u8FDB\u706B\u53E3\u5BF9\u6B63\u3002",tools:["\u74E6\u5200","\u6C34\u5E73\u5C3A","\u5377\u5C3A","\u5207\u5272\u673A"],materials:["\u9875\u5CA9\u7816","1:3 \u6C34\u6CE5\u7802\u6D46","\u94F8\u94C1\u7089\u7BE6","\u94C1\u9505"],points:["\u7076\u53F0\u9AD8\u5EA6\u6BD4\u7095\u9762\u4F4E 100~200mm\uFF08\u4E00\u822C 450~500mm\uFF09\uFF0C\u7B26\u5408\u4EBA\u4F53\u5DE5\u5B66\u3002","\u7070\u5751\u5728\u7089\u7BE6\u4E0B\u9762\uFF0C\u6DF1\u5EA6 150~250mm\uFF0C\u524D\u58C1\u7559\u7070\u5751\u95E8\u4FBF\u4E8E\u6E05\u7070\u3002","\u7076\u819B\u51C0\u9AD8 200~300mm\uFF0C\u819B\u58C1\u7528\u8010\u706B\u6CE5\u62B9\u9762\uFF1B\u7076\u819B\u4E2D\u5FC3\u7EBF\u5FC5\u987B\u5BF9\u51C6\u8FDB\u706B\u53E3\u4E2D\u5FC3\u3002","\u9505\u5708\u76F4\u5F84\u6BD4\u9505\u53E3\u5C0F 20~30mm\uFF0C\u9505\u8FB9\u5750\u5B9E\u3001\u56DB\u5468\u4E0D\u6F0F\u70DF\u3002","\u7076\u95E8\u548C\u7070\u5751\u95E8\u8981\u88C5\u6321\u677F\uFF08\u94C1\u76AE\u6216\u7816\uFF09\uFF0C\u7528\u6765\u8C03\u8282\u8FDB\u98CE\u3001\u63A7\u5236\u706B\u529B\u3002","\u7076\u4F53\u672C\u8EAB\u4E5F\u5411\u5BA4\u5185\u6563\u70ED\uFF0C\u6240\u4EE5\u7076\u58C1\u8981\u780C\u5BC6\u5B9E\uFF0C\u62B9\u9762\u5149\u6ED1\u3002"],accept:"\u7076\u819B\u4E0E\u8FDB\u706B\u53E3\u5BF9\u6B63\uFF08\u504F\u5DEE \u226410mm\uFF09\uFF1B\u7089\u7BE6\u5E73\u6574\uFF1B\u9505\u5750\u5B9E\u4E0D\u6F0F\u70DF\uFF1B\u7076\u95E8\u3001\u7070\u5751\u95E8\u5F00\u5408\u7075\u6D3B\u3002",mistakes:["\u7076\u819B\u6CA1\u5BF9\u51C6\u8FDB\u706B\u53E3\uFF0C\u70DF\u6C14\u5728\u7076\u819B\u91CC\u6253\u8F6C\uFF0C\u67F4\u70E7\u4E0D\u900F\u3001\u5012\u70DF\u3002","\u7076\u95E8\u4E0D\u88C5\u6321\u677F\uFF0C\u51B7\u98CE\u76F4\u704C\uFF0C\u706B\u529B\u65E0\u6CD5\u63A7\u5236\u3002"],local:"\u5357\u65B9\u4F20\u7EDF\u67F4\u7076\u7076\u819B\u504F\u5927\u3002\u706B\u7095\u7076\u819B\u5EFA\u8BAE\u7565\u5C0F\u4E00\u4E9B\uFF08\u51C0\u9AD8 200~250mm\uFF09\uFF0C\u706B\u529B\u66F4\u96C6\u4E2D\u3001\u70ED\u91CF\u66F4\u591A\u8FDB\u7095\u3002",view:{cam:"left",explode:.3,hide:["finish","plaster","slab","furniture"]},highlight:["stove","door","grate"],variants:{out:{view:{explode:.3,hide:["finish","plaster","slab","furniture"],pos:(n,t)=>[t.stoveX0-1.5,t.stoveH+1.8,t.inZ+2.6],tgt:(n,t)=>[(t.stoveX0+t.stoveX1)/2,t.stoveH*.55,t.inZ]},extraPoints:["\u5BA4\u5916\u7076\u4F4D\u4E8E\u5367\u5BA4\u5899\u5916\u3002\u5BF9\u7167\u5E73\u9762\u56FE\u68C0\u67E5\u7076\u95E8\u671D\u5411\u548C\u64CD\u4F5C\u7A7A\u95F4\u3002","\u7076\u95F4\u5FC5\u987B\u505A\u9632\u96E8\u68DA\uFF08\u5F69\u94A2\u74E6\u6216\u6811\u8102\u74E6\uFF09\u3002\u591A\u96E8\u5730\u533A\u7076\u819B\u6DCB\u6E7F\u5C31\u70B9\u4E0D\u7740\u3002","\u7076\u95F4\u5730\u9762\u505A 1%~2% \u6392\u6C34\u5761\uFF0C\u7076\u53F0\u5E95\u9AD8\u51FA\u5BA4\u5916\u5730\u9762 \u2265150mm\uFF0C\u9632\u96E8\u6C34\u5012\u704C\u3002","\u6A21\u578B\u4E0D\u628A\u5BA4\u5916\u7076\u7684\u6563\u70ED\u8BA1\u5165\u5BA4\u5185\uFF0C\u5BA4\u6E29\u5DEE\u5F02\u53EF\u5728\u6982\u89C8\u4E2D\u6BD4\u8F83\u3002"],extraMistakes:["\u7076\u95F4\u4E0D\u505A\u9632\u96E8\u68DA\uFF0C\u4E00\u4E0B\u96E8\u7076\u819B\u6E7F\u900F\uFF0C\u70B9\u4E0D\u7740\u8FD8\u8FD4\u6F6E\u3002","\u7076\u95E8\u6B63\u5BF9\u5367\u5BA4\u5899\uFF0C\u6DFB\u67F4\u65F6\u706B\u661F\u3001\u70DF\u5C18\u5F80\u5367\u5BA4\u91CC\u94BB\u3002"]}}},{id:"slab",title:"\u6D47\u7B51\u7095\u9762\u677F",phase:"\u4E3B\u4F53",dur:"1 \u5929\uFF08\u542B\u517B\u62A4\uFF09",goal:"\u505A\u51FA\u4E00\u5757\u5E73\u6574\u3001\u5BC6\u5B9E\u3001\u4E0D\u6F0F\u70DF\u7684\u7095\u9762\u677F\u3002",tools:["\u6A21\u677F","\u632F\u6363\u68D2\u6216\u6728\u68D2","\u62B9\u5B50","\u94A2\u7B4B\u526A"],materials:["C25 \u6DF7\u51DD\u571F","HRB400 \u03A68 \u94A2\u7B4B","\u6A21\u677F","\u6216\u9884\u5236\u7A7A\u5FC3\u677F + \u5750\u6D46\u7802\u6D46"],points:["\u73B0\u6D47\u677F\u539A 80~100mm\uFF0C\u914D\u7B4B \u03A68@200 \u53CC\u5C42\u53CC\u5411\u3002\u4FDD\u62A4\u5C42\u539A\u5EA6 \u226525mm\u3002","\u6A21\u677F\u652F\u6491\u5728\u7095\u5899\u548C\u9694\u5899\u9876\u4E0A\uFF0C\u677F\u8FB9\u5728\u7095\u5899\u4E0A\u642D\u63A5 \u226550mm\u3002","\u6DF7\u51DD\u571F\u632F\u6363\u5BC6\u5B9E\uFF08\u7528\u6728\u68D2\u63D2\u6363\uFF09\uFF0C\u8868\u9762\u6536\u5E73\u3002","\u6D47\u7B51\u540E\u8986\u76D6\u8584\u819C\u4FDD\u6E7F\u517B\u62A4 \u22657 \u5929\u3002\u51AC\u5B63\u65BD\u5DE5\u6CE8\u610F\u4FDD\u6E29\u3002","\u9884\u5236\u677F\u65B9\u6848\uFF1A\u677F\u7F1D\u7528 1:3 \u6C34\u6CE5\u7802\u6D46\u5750\u6D46\u3001\u52FE\u7F1D\u5BC6\u5B9E\uFF0C\u677F\u4E0E\u7095\u5899\u642D\u63A5 \u226560mm\u3002"],accept:"\u677F\u9762\u5E73\u6574\uFF082m \u9760\u5C3A\u9AD8\u5DEE \u22645mm\uFF09\uFF1B\u65E0\u8D2F\u7A7F\u88C2\u7F1D\uFF1B\u677F\u4E0E\u5899\u3001\u9694\u5899\u642D\u63A5\u5BC6\u5B9E\u3002",mistakes:["\u4E0D\u632F\u6363\uFF0C\u677F\u5185\u7559\u7A7A\u6D1E\uFF0C\u627F\u91CD\u548C\u84C4\u70ED\u90FD\u53D7\u5F71\u54CD\u3002","\u517B\u62A4\u4E0D\u8DB3\u5C31\u70E7\u706B\uFF0C\u677F\u9762\u5F00\u88C2\u6F0F\u70DF\u3002"],local:"\u5546\u54C1\u783C C25 \u7EA6 400~440 \u5143/m\xB3\uFF0C\u4E00\u4E2A 4~5m\xB2 \u7684\u7095\u7EA6\u9700 0.4~0.5m\xB3\uFF0C\u5C0F\u65B9\u91CF\u53EF\u73B0\u573A\u62CC\u5408\u3002",localBy:{dongbei:"\u4E25\u5BD2\u5730\u533A\u6D47\u7B51\u540E\u5FC5\u987B\u4FDD\u6E29\u517B\u62A4\uFF0C\u9632\u6B62\u65E9\u671F\u53D7\u51BB\uFF1B\u51AC\u5B63\u65BD\u5DE5\u5EFA\u8BAE\u7528\u65E9\u5F3A\u578B\u6C34\u6CE5\u3002"},view:{cam:"iso",explode:.7,hide:["finish","furniture"]},highlight:["slab"]},{id:"plaster",title:"\u7095\u9762\u627E\u5E73\u62B9\u9762",phase:"\u9762\u5C42",dur:"1 \u5929",goal:"\u628A\u7095\u9762\u62B9\u5E73\u3001\u62B9\u4E25\uFF0C\u540C\u65F6\u7528\u539A\u5EA6\u8C03\u8282\u7095\u9762\u6E29\u5EA6\u5206\u5E03\u3002",tools:["\u62B9\u5B50","\u6728\u62B9\u5B50","\u6C34\u5E73\u5C3A","2m \u9760\u5C3A"],materials:["1:3 \u6C34\u6CE5\u7802\u6D46","\u9EBB\u5200\u6216\u6297\u88C2\u7EA4\u7EF4","\u6C34"],points:["\u62B9\u9762\u5C42\u539A 30mm \u5DE6\u53F3\uFF0C\u63BA\u9EBB\u5200\u6216\u6297\u88C2\u7EA4\u7EF4\u9632\u5F00\u88C2\u3002","\u5173\u952E\u6280\u5DE7\uFF1A\u7095\u5934\uFF08\u9760\u8FDB\u706B\u53E3\u4E00\u7AEF\uFF09\u62B9\u539A\u4E00\u4E9B\uFF0C\u7095\u68A2\uFF08\u9760\u70DF\u56F1\u4E00\u7AEF\uFF09\u62B9\u8584\u4E00\u4E9B\uFF1B\u4E2D\u95F4\u6BD4\u4E24\u4FA7\u539A\u3002\u8FD9\u6837\u80FD\u8865\u507F\u70DF\u6C14\u6CBF\u7A0B\u964D\u6E29\uFF0C\u8BA9\u7095\u9762\u6E29\u5EA6\u66F4\u5747\u5300\u3002","\u62B9\u5B8C\u7528\u6728\u62B9\u5B50\u6413\u6BDB\uFF0C\u518D\u6536\u5149\u3002","\u62B9\u9762\u5FC5\u987B\u4E0E\u7095\u5899\u3001\u7095\u6CBF\u6728\u4EA4\u754C\u5904\u5BC6\u5B9E\uFF0C\u4E0D\u80FD\u7559\u7F1D\u3002"],accept:"\u7095\u9762\u5E73\u6574\u65E0\u88C2\u7EB9\uFF1B\u4E0E\u7095\u5899\u4EA4\u754C\u5BC6\u5B9E\uFF1B\u7095\u5934\u6BD4\u7095\u68A2\u539A 5~10mm\u3002",mistakes:["\u6574\u9762\u4E00\u6837\u539A\uFF0C\u7ED3\u679C\u7095\u5934\u70EB\u3001\u7095\u68A2\u51C9\u3002","\u62B9\u9762\u7559\u7F1D\uFF0C\u70DF\u6C14\u4ECE\u7F1D\u91CC\u6F0F\u5230\u5BA4\u5185\u3002"],local:"\u663C\u591C\u6E29\u5DEE\u5927\u3001\u6E7F\u5EA6\u53D8\u5316\u5267\u70C8\u7684\u5730\u533A\uFF0C\u62B9\u9762\u4E00\u5B9A\u8981\u63BA\u9EBB\u5200\uFF0C\u5426\u5219\u7B2C\u4E00\u5E74\u51AC\u5929\u5C31\u5F00\u88C2\u3002",view:{cam:"iso",explode:.85,hide:["furniture"]},highlight:["plaster"]},{id:"seal",title:"\u6C14\u5BC6\u6027\u5904\u7406\u4E0E\u68C0\u67E5",phase:"\u9762\u5C42",dur:"0.5 \u5929",goal:"\u8BF7\u4E13\u4E1A\u4EBA\u5458\u590D\u6838\u901A\u98CE\u3001\u6392\u70DF\u548C\u6C14\u5BC6\u6027\uFF0C\u6392\u67E5\u4E00\u6C27\u5316\u78B3\u8FDB\u5165\u5BA4\u5185\u7684\u98CE\u9669\u3002",tools:["\u4E13\u4E1A\u68C0\u6D4B\u8BBE\u5907","\u73B0\u573A\u68C0\u67E5\u8BB0\u5F55"],materials:["\u6309\u73B0\u573A\u68C0\u4FEE\u65B9\u6848\u786E\u5B9A"],points:["\u68C0\u67E5\u8FDB\u51FA\u70DF\u53E3\u3001\u7095\u9762\u677F\u4E0E\u7095\u5899\u4EA4\u754C\u3001\u70DF\u56F1\u63A5\u7F1D\u53CA\u6839\u90E8\u3002","\u6838\u5B9E\u6E05\u626B\u53E3\u95E8\u3001\u70DF\u9053\u63D2\u677F\u548C\u9632\u96E8\u5E3D\u7684\u5B89\u88C5\uFF0C\u68C0\u67E5\u70DF\u9053\u662F\u5426\u5835\u585E\u6216\u7834\u635F\u3002","\u7531\u4E13\u4E1A\u4EBA\u5458\u68C0\u6D4B\u6C14\u5BC6\u6027\u548C\u6392\u70DF\u60C5\u51B5\uFF0C\u53D1\u73B0\u95EE\u9898\u540E\u68C0\u4FEE\u5E76\u590D\u6838\u3002"],accept:"\u4E13\u4E1A\u4EBA\u5458\u5DF2\u5B8C\u6210\u73B0\u573A\u68C0\u6D4B\uFF0C\u8BB0\u5F55\u68C0\u67E5\u7ED3\u679C\uFF0C\u5E76\u786E\u8BA4\u95EE\u9898\u5DF2\u5904\u7406\u3002",mistakes:Re.autumn.dont,local:"\u51AC\u5B63\u95E8\u7A97\u5E38\u5173\uFF0C\u9700\u6838\u5B9E\u5B9E\u9645\u4F7F\u7528\u6761\u4EF6\u4E0B\u7684\u8FDB\u98CE\u548C\u6392\u70DF\u3002",view:{cam:"iso",explode:0,xray:!0,hide:["furniture"]},highlight:["port","kangWall"],variants:{out:{extraPoints:['\u5BA4\u5916\u7076\u7684\u68C0\u67E5\u91CD\u70B9\u662F"\u7A7F\u5899\u90A3\u4E00\u6BB5"\uFF1A\u623F\u95F4\u5899\u4E0E\u7095\u5899\u7684\u4EA4\u754C\u3001\u8FC7\u5899\u70DF\u9053\u56DB\u5468\u3001\u51FA\u70DF\u53E3\u56DB\u5468\uFF0C\u90FD\u8981\u91CD\u70B9\u67E5\u3002']}}},{id:"dry",title:"\u70D8\u7095\uFF08\u6162\u706B\u70D8\u5E72\uFF09",phase:"\u8C03\u8BD5",dur:"\u6309\u73B0\u573A\u65B9\u6848",goal:"\u7531\u4E13\u4E1A\u4EBA\u5458\u5B89\u6392\u70D8\u5E72\u548C\u8C03\u8BD5\uFF0C\u786E\u8BA4\u7095\u4F53\u3001\u7076\u5177\u548C\u6392\u70DF\u7CFB\u7EDF\u7684\u72B6\u6001\u3002",tools:["\u6E29\u5EA6\u8BA1","\u8C03\u8BD5\u8BB0\u5F55"],materials:["\u6309\u73B0\u573A\u8C03\u8BD5\u65B9\u6848\u786E\u5B9A"],points:["\u8C03\u8BD5\u524D\u6838\u5B9E\u517B\u62A4\u60C5\u51B5\u3001\u901A\u98CE\u3001\u6392\u70DF\u548C\u4E00\u6C27\u5316\u78B3\u62A5\u8B66\u5668\u7684\u914D\u7F6E\u3002","\u7531\u4E13\u4E1A\u4EBA\u5458\u6839\u636E\u6750\u6599\u542B\u6C34\u60C5\u51B5\u548C\u73B0\u573A\u73AF\u5883\u786E\u5B9A\u70D8\u5E72\u8FC7\u7A0B\u3002","\u51FA\u73B0\u88C2\u7F1D\u3001\u6F0F\u70DF\u3001\u5012\u70DF\u6216\u5C40\u90E8\u8FC7\u70ED\u65F6\u505C\u6B62\u4F7F\u7528\uFF0C\u7531\u4E13\u4E1A\u4EBA\u5458\u68C0\u67E5\u5904\u7406\u3002"],accept:"\u70D8\u5E72\u548C\u8C03\u8BD5\u7ED3\u679C\u7ECF\u4E13\u4E1A\u4EBA\u5458\u786E\u8BA4\uFF0C\u4E0D\u80FD\u4EC5\u51ED\u7095\u9762\u5347\u6E29\u5224\u65AD\u6392\u70DF\u6B63\u5E38\u3002",mistakes:["\u7167\u642C\u56FA\u5B9A\u70D8\u5E72\u65F6\u957F\u3002","\u8DF3\u8FC7\u6C14\u5BC6\u6027\u548C\u901A\u98CE\u68C0\u67E5\u76F4\u63A5\u8BD5\u7528\u3002"],local:"\u6F6E\u6E7F\u548C\u4F4E\u6E29\u90FD\u4F1A\u5F71\u54CD\u70D8\u5E72\u8FDB\u5EA6\uFF0C\u9700\u73B0\u573A\u8BC4\u4F30\u3002",view:{cam:"iso",explode:0,hide:[]},highlight:[]},{id:"finish",title:"\u94FA\u88C5\u9970\u9762\u5C42\u4E0E\u5B89\u5168\u8BBE\u65BD",phase:"\u6536\u5C3E",dur:"0.5 \u5929",goal:"\u94FA\u4E0A\u7095\u9762\u88C5\u9970\uFF0C\u5B89\u88C5\u5B89\u5168\u8BBE\u65BD\u3002",tools:["\u62B9\u5B50","\u9F7F\u5F62\u522E\u5200","\u6A61\u80F6\u9524","\u7535\u94BB"],materials:["\u9632\u6ED1\u5730\u7816 / \u5730\u677F\u9769 / \u7AF9\u7095\u5E2D","\u74F7\u7816\u80F6","\u4E00\u6C27\u5316\u78B3\u62A5\u8B66\u5668","\u70DF\u56F1\u9632\u96E8\u5E3D"],points:["\u6E7F\u5EA6\u5927\u7684\u5730\u533A\u4F18\u5148\u9009\u9632\u6ED1\u5730\u7816\u6216\u5730\u677F\u9769\uFF1B\u4E0D\u8981\u7528\u5B9E\u6728\u5730\u677F\uFF08\u6613\u53D7\u6F6E\u53D8\u5F62\uFF09\u3002","\u5730\u7816\u7528\u74F7\u7816\u80F6\u8584\u8D34\uFF0C\u7816\u7F1D\u7528\u7F8E\u7F1D\u5242\u586B\u5B9E\u3002","\u7095\u6CBF\u6728\u5B89\u88C5\u524D\u5237\u6850\u6CB9\u9632\u8150\u3002","\u590D\u6838\u4E00\u6C27\u5316\u78B3\u62A5\u8B66\u5668\u7684\u5B89\u88C5\u4F4D\u7F6E\u3001\u6570\u91CF\u548C\u4F7F\u7528\u671F\u9650\u3002\u6309\u5F53\u5730\u8981\u6C42\u548C\u4EA7\u54C1\u8BF4\u660E\u5B89\u88C5\u3001\u6D4B\u8BD5\u548C\u7EF4\u62A4\uFF0C\u907F\u514D\u906E\u6321\u3002","\u7ED9\u7076\u95E8\u3001\u7070\u5751\u95E8\u88C5\u6321\u677F\u3002","\u7ED9\u70DF\u56F1\u88C5\u9632\u96E8\u5E3D\u3002"],accept:"\u88C5\u9970\u5C42\u5E73\u6574\u65E0\u7A7A\u9F13\uFF0C\u9632\u96E8\u5E3D\u5B89\u88C5\u7262\u56FA\u3002\u62A5\u8B66\u5668\u5DF2\u6309\u8BF4\u660E\u68C0\u67E5\uFF0C\u6392\u70DF\u7CFB\u7EDF\u53E6\u7ECF\u4E13\u4E1A\u68C0\u6D4B\u3002",mistakes:["\u7528\u62A5\u8B66\u5668\u81EA\u68C0\u4EE3\u66FF\u6392\u70DF\u7CFB\u7EDF\u68C0\u67E5\u3002","\u7528\u666E\u901A\u6728\u5730\u677F\uFF0C\u53D7\u6F6E\u540E\u7FD8\u66F2\u53D1\u9709\u3002"],local:"\u51AC\u5B63\u6CE8\u610F\u4FDD\u6301\u901A\u98CE\uFF0C\u62A5\u8B66\u5668\u65E0\u6CD5\u66FF\u4EE3\u6709\u6548\u901A\u98CE\u3002",view:{cam:"iso",explode:0,hide:[]},highlight:["finish"],variants:{out:{extraPoints:["\u5BA4\u5916\u7076\u4ECD\u9700\u6838\u5B9E\u5367\u5BA4\u53CA\u76F8\u90BB\u533A\u57DF\u7684\u4E00\u6C27\u5316\u78B3\u9632\u62A4\u63AA\u65BD\u3002"]}}},{id:"use",title:"\u65E5\u5E38\u4F7F\u7528\u4E0E\u7EF4\u62A4",phase:"\u4F7F\u7528",dur:"\u957F\u671F",goal:"\u4E86\u89E3\u65E5\u5E38\u7EF4\u62A4\u9879\u76EE\uFF0C\u8BC6\u522B\u6392\u70DF\u5F02\u5E38\u548C\u4F59\u706B\u98CE\u9669\u3002",tools:["\u6E29\u5EA6\u8BA1","CO \u62A5\u8B66\u5668"],materials:["\u6309\u8BBE\u5907\u8981\u6C42\u548C\u73B0\u573A\u65B9\u6848\u786E\u5B9A"],points:[...Re.winter.doList,"\u71C3\u6599\u672A\u5B8C\u5168\u71C3\u5C3D\u524D\u4ECD\u6709\u4E00\u6C27\u5316\u78B3\u98CE\u9669\u3002\u4E0D\u8981\u4E3A\u4FDD\u6E29\u95F7\u706B\u6216\u9650\u5236\u6392\u70DF\u3002","\u62A5\u8B66\u6216\u7591\u4F3C\u4E2D\u6BD2\u65F6\uFF0C\u7ACB\u5373\u64A4\u5230\u5BA4\u5916\u7A7A\u6C14\u65B0\u9C9C\u5904\u5E76\u547C\u53EB\u6551\u63F4\uFF0C\u7591\u4F3C\u4E2D\u6BD2\u8BF7\u62E8\u6253 120\u3002"],accept:"\u901A\u98CE\u3001\u6392\u70DF\u548C\u70DF\u9053\u6C14\u5BC6\u6027\u7ECF\u4E13\u4E1A\u4EBA\u5458\u786E\u8BA4\uFF0C\u5BB6\u4EBA\u4E86\u89E3\u62A5\u8B66\u540E\u7684\u64A4\u79BB\u548C\u6C42\u52A9\u65B9\u5F0F\u3002",mistakes:Re.winter.dont,local:"\u91C7\u6696\u671F\u77ED\u7684\u5730\u533A\uFF0C\u957F\u671F\u505C\u7528\u540E\u4E5F\u8981\u5148\u68C0\u67E5\u70DF\u9053\u518D\u6062\u590D\u4F7F\u7528\u3002",localBy:{huabei:"\u91C7\u6696\u671F\u8F83\u957F\uFF0C\u6CE8\u610F\u5B9A\u671F\u68C0\u67E5\u70DF\u9053\u53CA\u8FDE\u63A5\u5904\u3002",dongbei:"\u4E25\u5BD2\u5730\u533A\u4E5F\u9700\u4FDD\u6301\u901A\u98CE\uFF0C\u4E0D\u80FD\u4E3A\u4E86\u4FDD\u6E29\u963B\u788D\u6392\u70DF\u3002"},view:{cam:"iso",explode:0,hide:[]},highlight:[],variants:{out:{extraPoints:["\u5BA4\u5916\u7076\u4E5F\u9700\u7559\u610F\u7A7F\u5899\u70DF\u9053\u53CA\u63A5\u7F1D\uFF0C\u6F0F\u70DF\u4ECD\u53EF\u80FD\u5F71\u54CD\u5367\u5BA4\u3002"]}}},{id:"sleep",title:"\u51AC\u5B63\u7761\u7095\uFF1A\u94FA\u57AB\u3001\u63A7\u6E29\u4E0E\u901A\u98CE",phase:"\u4F7F\u7528",dur:"\u6BCF\u665A",goal:"\u7761\u524D\u6838\u5B9E\u4F59\u706B\u3001\u901A\u98CE\u548C\u6392\u70DF\u72B6\u51B5\uFF0C\u7559\u610F\u88AB\u8925\u4E0B\u7684\u5B9E\u9645\u6E29\u5EA6\u3002",tools:["\u6E29\u5EA6\u8BA1\uFF08\u8D34\u7095\u9762\uFF09","CO \u62A5\u8B66\u5668"],materials:["\u7095\u8925 / \u8925\u57AB 5~8cm","\u7095\u6BE1\u6216\u9632\u6F6E\u57AB","\u88AB\u5B50"],points:Re.winter.sleep,accept:"\u786E\u8BA4\u71C3\u6599\u5B8C\u5168\u71C3\u5C3D\u3001\u65E0\u4F59\u706B\uFF0C\u4FDD\u6301\u6709\u6548\u901A\u98CE\u548C\u6392\u70DF\u3002\u65E0\u6CD5\u786E\u8BA4\u65F6\u4E0D\u8981\u5728\u6B64\u5165\u7761\u3002",mistakes:Re.winter.dont,local:"\u5357\u65B9\u51AC\u5B63\u6E7F\u51B7\uFF0C\u6CE8\u610F\u667E\u6652\u88AB\u8925\u548C\u4FDD\u6301\u901A\u98CE\u3002",localBy:{dongbei:"\u5BA4\u5916\u4E25\u5BD2\u65F6\u4E5F\u8981\u4FDD\u6301\u901A\u98CE\uFF0C\u4E0D\u8981\u4E3A\u4FDD\u6E29\u95F7\u706B\u8FC7\u591C\u3002"},view:{cam:"iso",explode:0,hide:[]},highlight:["furniture"]},{id:"sealoff",title:"\u505C\u706B\u5C01\u7095\uFF08\u5F00\u6625\uFF09",phase:"\u4F7F\u7528",dur:"\u534A\u5929",goal:"\u91C7\u6696\u5B63\u7ED3\u675F\u540E\uFF0C\u786E\u8BA4\u65E0\u4F59\u706B\u5E76\u843D\u5B9E\u957F\u671F\u505C\u7528\u671F\u95F4\u7684\u7EF4\u62A4\u63AA\u65BD\u3002",tools:["\u624B\u7535\u7B52","\u7EF4\u62A4\u8BB0\u5F55"],materials:["\u6309\u73B0\u573A\u7EF4\u62A4\u65B9\u6848\u786E\u5B9A"],points:Re.spring.doList,accept:"\u8BBE\u5907\u5B8C\u5168\u51B7\u5374\uFF0C\u6E05\u7070\u3001\u9632\u96E8\u3001\u9632\u6F6E\u548C\u901A\u98CE\u63AA\u65BD\u5747\u6309\u7EF4\u62A4\u65B9\u6848\u590D\u6838\u3002",mistakes:Re.spring.dont,local:"\u5357\u65B9\u505C\u706B\u540E\u6709 9~10 \u4E2A\u6708\u4E0D\u7528\u7095\uFF0C<b>\u5C01\u7095\u4E0E\u901A\u98CE\u9632\u6F6E\u6BD4\u70E7\u7095\u672C\u8EAB\u66F4\u91CD\u8981</b>\u2014\u2014\u7095\u6D1E\u662F\u7A7A\u8154\uFF0C\u957F\u671F\u5C01\u95ED\u5728\u6E7F\u70ED\u73AF\u5883\u91CC\u5FC5\u7136\u53D1\u9709\u3001\u8FD4\u6F6E\u3002",localBy:{huabei:"\u5317\u65B9\u6C14\u5019\u5E72\u71E5\uFF0C\u505C\u7528\u671F\u95F4\u6CE8\u610F\u9632\u5C18\u3001\u9632\u9E1F\u7B51\u5DE2\u548C\u9632\u96E8\u3002",dongbei:"\u4E25\u5BD2\u5730\u533A\u505C\u706B\u540E\u8981\u5F7B\u5E95\u6E05\u7070\uFF0C\u9632\u6B62\u6B8B\u7070\u5438\u6F6E\u677F\u7ED3\uFF1B\u6625\u5B63\u878D\u96EA\u671F\u6CE8\u610F\u70DF\u56F1\u6839\u90E8\u6CDB\u6C34\u662F\u5426\u6E17\u6F0F\u3002"},view:{cam:"iso",explode:.25,xray:!0,hide:["furniture"]},highlight:["cleanout",n=>n?n.chimLeft?"chimL":"chimR":"chimL"]},{id:"summer",title:"\u590F\u5B63\u901A\u98CE\u9632\u6F6E\u4E0E\u7761\u51C9\u7095",phase:"\u4F7F\u7528",dur:"4~10 \u6708",goal:"\u8BA9\u7095\u6D1E\u5F62\u6210\u7A7F\u5802\u98CE\uFF0C\u628A\u6F6E\u6C14\u5E26\u8D70\uFF1B\u7095\u9762\u94FA\u7AF9\u51C9\u5E2D\uFF0C\u590F\u5929\u53EF\u4EE5\u7EE7\u7EED\u5F53\u5E8A\u7761\u3002",tools:["\u624B\u7535\u7B52","\u7AF9\u51C9\u5E2D"],materials:["\u7AF9\u51C9\u5E2D\uFF08\u4E0E\u7095\u9762\u540C\u5C3A\u5BF8\uFF09"],points:Re.summer.doList,accept:"\u7095\u9762\u5E72\u723D\uFF0C\u7AF9\u51C9\u5E2D\u5E73\u6574\u65E0\u7834\u635F\uFF0C\u505C\u7528\u671F\u95F4\u7684\u7EF4\u62A4\u63AA\u65BD\u5DF2\u843D\u5B9E\u3002",mistakes:Re.summer.dont,local:"\u5357\u65B9\u6885\u96E8\u5B63\u6CE8\u610F\u68C0\u67E5\u8FD4\u6F6E\u548C\u9709\u6591\u3002\u52A8\u753B\u4E2D\u7684\u6C14\u6D41\u65E0\u6CD5\u8BC1\u660E\u73B0\u573A\u901A\u98CE\u6548\u679C\u3002",localBy:{huabei:"\u5317\u65B9\u590F\u5B63\u5E72\u71E5\uFF0C\u901A\u98CE\u4E3B\u8981\u662F\u9632\u5F02\u5473\u548C\u9632\u866B\uFF1B\u7AF9\u51C9\u5E2D\u540C\u6837\u9002\u7528\u3002",dongbei:"\u4E1C\u5317\u590F\u5929\u51C9\u723D\uFF0C\u7095\u9762\u53EF\u4EE5\u7167\u5E38\u7761\uFF1B\u91CD\u70B9\u662F\u9632\u5C18\u548C\u9632\u866B\u9F20\u3002"},view:{cam:"iso",explode:.2,xray:!0,hide:["furniture"]},highlight:["cleanout"]},{id:"reopen",title:"\u5F00\u7095\u51C6\u5907\uFF08\u5165\u51AC\u524D\uFF09",phase:"\u4F7F\u7528",dur:"\u6309\u73B0\u573A\u65B9\u6848",goal:"\u957F\u671F\u505C\u7528\u540E\uFF0C\u5148\u68C0\u67E5\u901A\u98CE\u3001\u6392\u70DF\u548C\u62A5\u8B66\u8BBE\u65BD\uFF0C\u518D\u6062\u590D\u4F7F\u7528\u3002",tools:["\u4E13\u4E1A\u68C0\u6D4B\u8BBE\u5907","\u7EF4\u62A4\u8BB0\u5F55"],materials:["\u6309\u8BBE\u5907\u8BF4\u660E\u53CA\u73B0\u573A\u65B9\u6848\u786E\u5B9A"],points:Re.autumn.doList,accept:"\u4E13\u4E1A\u4EBA\u5458\u5DF2\u6838\u5B9E\u70DF\u9053\u6C14\u5BC6\u6027\u3001\u901A\u98CE\u548C\u6392\u70DF\u72B6\u51B5\uFF0C\u5B8C\u6210\u5FC5\u8981\u7684\u68C0\u4FEE\u548C\u8C03\u8BD5\u3002",mistakes:Re.autumn.dont,local:"\u6F6E\u6E7F\u65F6\u91CD\u70B9\u68C0\u67E5\u8FD4\u6F6E\u548C\u63A5\u7F1D\uFF0C\u4F4E\u6E29\u65F6\u6CE8\u610F\u6392\u67E5\u51BB\u635F\u3002",view:{cam:"chimney",explode:0,hide:[]},highlight:[n=>n?n.chimLeft?"chimL":"chimR":"chimL","cleanout"]}];function js(n,t){let e=n.variants&&n.variants[t.stovePos],i=e?{...n,...e,points:[...n.points,...e.extraPoints||[]],mistakes:[...n.mistakes,...e.extraMistakes||[]]}:n,s=i.localBy&&i.localBy[t.climate];return s?{...i,local:s}:i}var ca={survey:["layout"],damp:["damp","base"],insulation:["ins"],kangwall:["kangWall"],ports:["port"],flues:["partition"],chimney:["chim"],stove:["stove","door","grate"],slab:["slab"],plaster:["plaster"],seal:["cleanout"],dry:[],finish:["finish","kangyan"],use:["furniture"],sleep:[],sealoff:[],summer:[],reopen:[]},pv={layout:"\u653E\u7EBF\u58A8\u7EBF",damp:"\u9632\u6F6E\u5C42",base:"\u67B6\u7A7A\u5E95\u677F",ins:"\u4FDD\u6E29\u84C4\u70ED\u5C42 + \u70DF\u9053\u627E\u5761",kangWall:"\u7095\u5899",port:"\u8FDB\u706B\u53E3 / \u51FA\u70DF\u53E3",partition:"\u70DF\u9053\u9694\u5899\uFF08\u7095\u6D1E\uFF09",chim:"\u70DF\u56F1",stove:"\u7076\u53F0",door:"\u7076\u95E8 / \u7070\u5751\u95E8",grate:"\u7089\u7BE6",slab:"\u7095\u9762\u677F",plaster:"\u627E\u5E73\u62B9\u9762",cleanout:"\u6E05\u626B\u53E3 / \u901A\u98CE\u53E3",finish:"\u7095\u9762\u88C5\u9970\u5C42",kangyan:"\u7095\u6CBF\u6728",furniture:"\u88AB\u8925 / \u7095\u684C"};function eh(n,t){let e=[];for(let i=0;i<=n&&i<ae.length;i++)for(let s of ca[ae[i].id]||[])e.push(s==="chim"?t&&t.chimLeft?"chimL":"chimR":s);return e}function nh(n){return(ca[n]||[]).map(t=>pv[t]||t)}var Y=(n,t=document)=>t.querySelector(n),Te=(n,t=document)=>[...t.querySelectorAll(n)],jd="huokang-designer-v1",mv={type:()=>Fi[F.p.type].desc,flueType:()=>on[F.p.flueType].desc,fuel:()=>yn[F.p.fuel].note,stovePos:()=>Wr[F.p.stovePos].desc,climate:()=>`${he[F.p.climate].name}\uFF1A${he[F.p.climate].cold}`},F={p:structuredClone(bn),calibration:null,g:null,r:null,tab:"overview",step:-1,done:new Set,season:"winter",build:{on:!1,playing:!1,timer:null}};function Kd(n){return Array.isArray(n)?ae.map(t=>t.id).filter(t=>n.includes(t)):[]}function gv(){try{let n=JSON.parse(localStorage.getItem(jd)||"null");if(n&&n.p){F.p=ls(n.p),F.done=new Set(Kd(n.done)),typeof n.season=="string"&&Object.hasOwn(Re,n.season)&&(F.season=n.season);try{F.calibration=Fa(n.calibration)}catch{$n("\u6D4B\u6E29\u8BB0\u5F55\u683C\u5F0F\u5F02\u5E38\uFF0C\u4EC5\u6062\u590D\u4E86\u8BBE\u8BA1\u53C2\u6570")}}}catch{}}function ga(){try{localStorage.setItem(jd,JSON.stringify({p:F.p,calibration:F.calibration,done:[...F.done],season:F.season})),Y("#storageWarning").hidden=!0}catch{Y("#storageWarning").hidden=!1}}function Qs(n){if(!location.hash)return;let t=new URL(location.href),e=new URLSearchParams(t.hash.slice(1));e.has(n)&&(e.delete(n),t.hash=e.toString(),history.replaceState(history.state,"",t))}var In=n=>n==="prices.fuelPrice"?F.p.prices.fuelPrice??nr[F.p.fuel]:n.split(".").reduce((t,e)=>t[e],F.p),Ks=(n,t)=>{let e=n.split("."),i=F.p;for(let s=0;s<e.length-1;s++)i=i[e[s]];i[e[e.length-1]]=t};function Br(n,t){n.value=t;let e=(n.valueAsNumber-n.min)/(n.max-n.min)*100;n.style.setProperty("--fill",e+"%")}function xv(){let n=Y("#formRoot");n.innerHTML="";for(let[t,e]of Ta.entries()){Y("#paramJump").add(new Option(e.group,t));let i=document.createElement("details");i.className="fgroup",e.open&&(i.open=!0),i.innerHTML=`<summary>${e.group}</summary><div class="fbody"></div>`;let s=i.querySelector(".fbody");for(let r of e.items){let o=document.createElement("div");if(o.className="frow",o.dataset.key=r.k,r.dep&&(o.dataset.dep=r.dep),r.type==="select"){o.innerHTML=`<div class="fl"><b>${r.label}</b></div>
          <select aria-label="${r.label}">${r.options.map(([l,c])=>`<option value="${l}">${c}</option>`).join("")}</select>
          <div class="fnote" data-note></div>`;let a=o.querySelector("select");a.value=In(r.k),a.addEventListener("change",()=>{Ks(r.k,a.value),ha(r.k)})}else if(r.type==="check"){o.innerHTML=`<label class="fchk"><input type="checkbox"> ${r.label}</label>`;let a=o.querySelector("input");a.checked=!!In(r.k),a.addEventListener("change",()=>{Ks(r.k,a.checked),ha(r.k)})}else if(r.k.startsWith("prices.")){o.innerHTML=`<label class="quote-field"><span>${r.label}\uFF08${r.unit}\uFF09</span>
          <input type="number" min="0" max="${Zr}" step="0.01" required></label>`;let a=o.querySelector("input");a.value=In(r.k),a.addEventListener("change",()=>{a.validity.valid?(Ks(r.k,a.valueAsNumber),ha(r.k)):(a.value=In(r.k),$n("\u5355\u4EF7\u9700\u4E3A\u975E\u8D1F\u6570\uFF0C\u6700\u591A\u4FDD\u7559\u4E24\u4F4D\u5C0F\u6570\u3002\u5DF2\u6062\u590D\u539F\u4EF7\u3002"))})}else if(r.type==="button"){o.innerHTML=`<button class="ghost" style="width:100%">${r.text}</button>
          <div class="fnote" data-note role="status"></div>`;let a=o.querySelector("[role=status]");o.querySelector("button").addEventListener("click",()=>{Ii();let{matched:l,feedKg:c,avgT:h}=wh(F.p,F.g,F.r);if(!l){let f=c===sr.max,d=Math.abs(F.p.surfT-h),m=d<.1?"\u4E0D\u8DB3 0.1\u2103":`\u7EA6 ${ht(d)}\u2103`;a.textContent=`\u6309${f?"\u4E0A\u9650":"\u4E0B\u9650"} ${c} kg/\u6B21\u8BD5\u7B97\uFF0C\u9884\u6D4B\u7095\u9762\u5747\u6E29 ${ht(h)}\u2103\uFF08\u76EE\u6807 ${F.p.surfT}\u2103\uFF0C\u76F8\u5DEE${m}\uFF09\u3002\u5DF2\u4FDD\u7559\u539F\u6295\u6599\u91CF ${F.p.feedKg} kg/\u6B21\u3002`;return}Ks("feedKg",c),Qs("p"),Li(),Di(!1),a.textContent=`\u5DF2\u914D\u4E3A ${c} kg/\u6B21\uFF0C\u9884\u6D4B\u7095\u9762\u5747\u6E29 ${ht(h)}\u2103\u3002`})}else{let a=r.scale||1,l=In(r.k)/a;o.innerHTML=`<div class="fl"><b>${r.label}</b><span class="u">${r.unit||""}</span></div>
          <div class="fctl"><input type="range" aria-label="${r.label}\u6ED1\u6746" min="${r.min}" max="${r.max}" step="${r.step}">
          <input type="number" aria-label="${r.label}\uFF08${r.unit}\uFF09" min="${r.min}" max="${r.max}" step="${r.step}"></div>
          ${r.note?`<div class="fnote">${r.note}</div>`:""}`;let c=o.querySelector("input[type=range]"),h=o.querySelector("input[type=number]");Br(c,l),h.value=c.value;let f=d=>{if(d===""||!Number.isFinite(Number(d))){h.value=c.value;return}Br(c,d);let m=c.valueAsNumber;h.value=c.value,Math.abs(m-Number(d))>1e-8&&$n(`${r.label}\u8303\u56F4 ${r.min}\u2013${r.max} ${r.unit}\uFF0C\u6B65\u957F ${r.step}\uFF0C\u5DF2\u8C03\u6574\u4E3A ${m} ${r.unit}`),In(r.k)!==m*a&&(Ks(r.k,m*a),ha(r.k))};c.addEventListener("input",()=>f(c.value)),h.addEventListener("change",()=>f(h.value))}s.appendChild(o)}n.appendChild(i)}ch(),hh()}function ch(){for(let n of Te(".frow[data-dep]")){let t=n.dataset.dep,e=t.startsWith("!"),i=e?t.slice(1):t,s=e?!In(i):!!In(i);n.style.display=s?"":"none"}}function hh(){for(let n of Te(".frow")){let t=n.querySelector("[data-note]");if(!t)continue;let e=mv[n.dataset.key];t.textContent=e?e():""}}function Li(){for(let n of Te(".frow")){let t=n.dataset.key;if(!t)continue;let e=Zn.get(t);if(e){if(e.type==="select")n.querySelector("select").value=In(t);else if(e.type==="check")n.querySelector("input").checked=!!In(t);else if(e.type!=="button"){let i=In(t)/(e.scale||1),s=n.querySelector("input[type=range]");s&&Br(s,i),n.querySelector("input[type=number]").value=s?s.value:i}}}ch(),hh()}var Mt=null,xa=null,Js=null,zr=!1,_v=new Set(["climate","envelope","outdoorT","outSwing","indoorT","ach","fuel","feedKg","burnH","burns","surfT","slabType"]);function ha(n){if(Qs("p"),n==="climate"){let t=he[F.p.climate];Xr(F.p),Li(),$n(`\u5DF2\u5207\u6362\u5230${t.name}\uFF1A\u91C7\u6696\u671F\u7EA6 ${t.heatDays} \u5929\uFF0C\u5BA4\u5916\u8BBE\u8BA1\u6E29\u5EA6 ${t.outdoorT}\u2103`)}if(n==="type"){let t=F.p.insT;F.p.type==="jiakong"&&t>.12&&(F.p.insT=.05),F.p.type==="luodi"&&t<.12&&(F.p.insT=.2),Li()}if(n==="fuel"){let t={wood:[10,3],coal:[7,3.5],charcoal:[4.5,3.5]}[F.p.fuel];F.p.feedKg=t[0],F.p.burnH=t[1],F.p.prices.fuelPrice=nr[F.p.fuel],Li()}Zn.get(n)?.type==="check"&&ch(),hh(),clearTimeout(Js),zr||(zr=!n.startsWith("prices.")&&!_v.has(n)),Js=setTimeout(Ii,90)}function Ii(){Js!==null&&Di(zr)}function Di(n=!0){n||(n=zr),clearTimeout(Js),Js=null,zr=!1,n&&(F.g=ir(F.p)),F.r=rr(F.p,F.g),ga(),n&&Mt?(Mt.build(F.p,F.g,F.r.sim.statK.avg),xa?.rebuild(),Or(),F.build.on?Vn(F.step,!0):F.step>=0&&uf(js(ae[F.step],F.p))):Mt?Mt.updateSimulation(F.r.sim.statK.avg):n&&(Y("#fallbackPlan").innerHTML=th(F.p,F.g)),vv(),hi(),rs()}function vv(){let n=F.g.warnings,t=F.r.checks.filter(i=>i.level==="warn").length,e=Y("#warnCount");e.hidden=!t,e.textContent=t,e.title=t+" \u9879\u9700\u8C03\u6574",Y("#geomWarn").innerHTML=n.length?`<b>\u5C3A\u5BF8\u9700\u8981\u6CE8\u610F</b><ul>${n.map(i=>`<li>${i}</li>`).join("")}</ul>`:""}function sh(){let{p:n,g:t}=F,{season:e,fire:i}=Mt.state,s=Re[e],r;if(e==="winter")r=`\u51AC\u5B63 \xB7 ${i?"\u70B9\u706B\u4E2D":"\u5DF2\u7184\u706B"}`,i&&t.smokePauseReason&&(r+=` \xB7 ${t.smokePauseReason}\uFF0C\u70DF\u6C14\u52A8\u753B\u5DF2\u6682\u505C`);else{let l=Mt.state.xray||Mt.state.labels||!Mt.getLayerVisible("slab"),c=t.ventPauseReason?`${t.ventPauseReason}\uFF0C\u901A\u98CE\u52A8\u753B\u5DF2\u6682\u505C`:l?"\u84DD\u8272\u4E3A\u7095\u6D1E\u901A\u98CE\u6C14\u6D41":"\u5F00\u542F\u900F\u89C6\u67E5\u770B\u901A\u98CE\u6C14\u6D41";r=`${s.name.split(" \xB7 ")[0]} \xB7 \u505C\u706B\uFF08${c}\uFF09`}let o=e==="winter"?i&&t.smokePauseReason:t.ventPauseReason,a=Y("#canvasNote");a.classList.toggle("paused",!!o),a.classList.toggle("burning",i),a.innerHTML=`<b>${r}</b>
    <span>${on[n.flueType].short} \xB7 ${t.stoveOut?"\u5BA4\u5916\u7076":"\u5BA4\u5185\u7076"} \xB7 \u7095\u9760${t.layout.kangWallName} \xB7 ${t.nCh} \u6761\u70DF\u9053</span>
    <span class="gestures">${matchMedia("(pointer: coarse)").matches?"\u5355\u6307\u65CB\u8F6C \xB7 \u53CC\u6307\u7F29\u653E\u6216\u5E73\u79FB":"\u62D6\u52A8\u65CB\u8F6C \xB7 \u6EDA\u8F6E\u7F29\u653E"}</span>`}function hi(){let n=Y("#tabBody"),t=n.scrollTop,e={overview:yv,checks:Mv,bom:wv,draw:Av,steps:Rv,season:Iv,local:Uv}[F.tab];if(n.innerHTML=e(),F.tab==="overview"){Sd(n,F.r,F.p);for(let i of Te("[data-jump]",n))i.onclick=()=>{let s=Y(`#tabs [data-tab="${i.dataset.jump}"]`);s.click(),s.focus({preventScroll:!0}),s.scrollIntoView({block:"nearest"})};Y("#btnCalibrate").addEventListener("click",()=>{Ii(),Nh(Y("#calibrationDialog"),F,i=>{F.calibration=i,Di(!1),$n(i?"\u5DF2\u66F4\u65B0\u672C\u65B9\u6848\u7684\u6D4B\u6E29\u8BB0\u5F55":"\u5DF2\u6E05\u9664\u672C\u65B9\u6848\u7684\u6D4B\u6E29\u8BB0\u5F55")},kr)})}n.scrollTop=t,F.tab==="draw"&&Cv(),F.tab==="bom"&&(Y("#editQuotes").addEventListener("click",Tv),Y("#saveEstimate").addEventListener("click",()=>lh("csv"))),F.tab==="steps"&&Lv(),F.tab==="season"&&Dv()}function Jd(n){return"\xA5"+Math.round(n).toLocaleString("zh-CN")}function Qd(n){return(ht(n)>0?"+":"")+ht(n)+"\u2103"}function yv(){let{p:n,g:t,r:e}=F,i=e.sim,s=e.absorb,r=e.checks.filter(l=>l.level==="warn").length,o=e.checks.filter(l=>l.level==="site").length,a=[["\u9505\u5177\u505A\u996D",s.ratioPot,"#8b5a2b"],[t.stoveOut?"\u7076\u4F53\u6563\u70ED\uFF08\u7559\u5728\u5BA4\u5916\uFF09":"\u7076\u4F53\u5411\u5BA4\u5185",s.ratioStove,t.stoveOut?"#7a8b99":"#c0843c"],["\u7095\u4F53\u5438\u6536",s.ratioK,"#c2410c"],["\u70DF\u56F1\u6392\u8D70",s.ratioStack,"#9aa3ad"]];return`
  ${t.smokePauseReason?`<div class="safety"><b>${t.smokePauseReason}</b><p>\u8BF7\u5148\u590D\u6838\u5C3A\u5BF8\u3002\u6E29\u5EA6\u548C\u71C3\u6599\u4F30\u7B97\u672A\u8BA1\u5165\u8BE5\u95EE\u9898\u3002</p></div>`:""}
  <div class="card key-results">
    <h3>\u6A21\u62DF\u7ED3\u679C <span class="tag">${he[n.climate].name} \xB7 ${Fi[n.type].name} \xB7 ${t.stoveOut?"\u5BA4\u5916\u7076":"\u5BA4\u5185\u7076"}</span></h3>
    <div class="metrics">
      <div>\u7095\u9762\u5E73\u5747\u6E29\u5EA6<div class="big">${ht(i.statK.avg).toFixed(1)}<small> \u2103</small></div>
        <div class="sub">${ht(i.statK.min)}\u2013${ht(i.statK.max)}\u2103 \xB7 \u76EE\u6807 ${n.surfT}\u2103</div></div>
      <div>\u5BA4\u5185\u5E73\u5747\u6E29\u5EA6<div class="big">${ht(i.statR.avg).toFixed(1)}<small> \u2103</small></div>
        <div class="sub">${ht(i.statR.min)}\u2013${ht(i.statR.max)}\u2103 \xB7 \u8FBE\u6807 ${ht(i.comfortHours)}h</div></div>
    </div>
    <div class="result-links">
      <button data-jump="bom">${_a(e.cost)} <b>${ci(e.cost.total)}</b></button>
      <button data-jump="checks" class="${r?"needs-review":""}">${r?r+" \u9879\u9700\u8C03\u6574":o+" \u9879\u9700\u73B0\u573A\u786E\u8BA4"}</button>
    </div>
  </div>

  <div class="card">
    <h3>24 \u5C0F\u65F6\u6E29\u5EA6\u66F2\u7EBF <span class="tag">\u6A21\u62DF\u7B2C 4 \u5929</span></h3>
    <div class="temp-chart" data-chart="day"></div>
    <p class="sub">\u6D45\u6A59\u8272\u4E3A\u70E7\u706B\u65F6\u6BB5\u3002${i.fire.some(l=>l>1)?"\u6DF1\u6A59\u8272\u8868\u793A\u4E24\u6279\u71C3\u6599\u7684\u71C3\u70E7\u65F6\u6BB5\u91CD\u53E0\uFF0C\u6A21\u62DF\u6309\u6279\u6B21\u7D2F\u52A0\u70ED\u91CF\u3002":""}\u66F2\u7EBF\u4E3A\u6A21\u62DF\u503C\u3002</p>
  </div>

  <div class="card cal-entry">
    <div><b>\u5B9E\u6D4B\u6E29\u5EA6\u6821\u51C6${F.calibration?" \xB7 "+F.calibration.samples.length+" \u4E2A\u65F6\u523B":""}</b><button class="tbtn" id="btnCalibrate" aria-haspopup="dialog">${F.calibration?"\u67E5\u770B\u4E0E\u7F16\u8F91":"\u5F55\u5165\u6D4B\u6E29\u6570\u636E"}</button></div>
    ${ka(F,!1)||'<p class="sub">\u6BCF\u9879\u5F55\u5165\u81F3\u5C11 4 \u4E2A\u65F6\u523B\u7684\u6E29\u5EA6\uFF0C\u5373\u53EF\u6838\u5BF9\u9884\u6D4B\u8BEF\u5DEE\u3002</p>'}
  </div>

  ${bv()}

  <div class="card">
    <h3>\u71C3\u6599\u70ED\u91CF\u53BB\u5411</h3>
    <div class="stack">${a.map(([,l,c])=>`<div style="width:${(l*100).toFixed(1)}%;background:${c}" title="${(l*100).toFixed(0)}%">${l>.09?(l*100).toFixed(0)+"%":""}</div>`).join("")}</div>
    <div class="legend">${a.map(([l,c,h])=>`<span><i style="background:${h}"></i>${l} ${(c*100).toFixed(0)}%</span>`).join("")}</div>
    <p class="sub">\u6A21\u578B\u4F30\u7B97\u7CFB\u7EDF\u603B\u70ED\u6548\u7387\uFF08\u542B\u505A\u996D\uFF09\u7EA6 <b>${ht(s.sysEta*100)}%</b>\uFF0C\u8FDB\u5165\u5367\u5BA4\u7684\u70ED\u91CF\u7EA6\u5360\u71C3\u6599\u70ED\u91CF\u7684 <b>${ht(s.roomEta*100)}%</b>\u3002${t.stoveOut?"\u5BA4\u5916\u7076\u7684\u6563\u70ED\u672A\u8BA1\u5165\u5367\u5BA4\u3002":""}</p>
  </div>

  <div class="card">
    <h3>\u623F\u95F4\u9700\u70ED\u91CF\u6784\u6210 <span class="tag">${ht(e.heat.Qneed)} W \xB7 ${ht(e.heat.perM2)} W/m\xB2</span></h3>
    <div class="bars">
      ${e.heat.share.map(([l,c],h)=>`<div class="bar"><span>${l}</span><div class="track"><div class="fill" style="width:${(c/(e.heat.Qneed||1)*100).toFixed(1)}%;background:${["#c2410c","#c0843c","#8b7b66","#5b9bd5","#9aa3ad"][h]}"></div></div><span class="val">${ht(c)} W</span></div>`).join("")}
    </div>
    <p class="sub">\u8BBE\u8BA1\u5DE5\u51B5\uFF1A\u5BA4\u5916 ${n.outdoorT}\u2103\uFF08\u663C\u591C \xB1${n.outSwing}\u2103\uFF09/ \u5BA4\u5185 ${n.indoorT}\u2103\u3002\u5C4B\u9762\u548C\u5730\u9762\u5F80\u5F80\u662F\u5927\u5934\uFF0C\u5148\u505A\u540A\u9876\u4FDD\u6E29\u6700\u5212\u7B97\u3002</p>
  </div>

  <div class="card">
    <h3>\u5173\u952E\u5C3A\u5BF8</h3>
    <dl class="kv">
      <dt>\u7095 \u957F\xD7\u5BBD\xD7\u9AD8</dt><dd>${t.kangL.toFixed(2)} \xD7 ${t.kangW.toFixed(2)} \xD7 ${Me(t.kangH)} m</dd>
      <dt>\u6237\u578B</dt><dd>${t.layout.summary}</dd>
      <dt>\u70DF\u9053</dt><dd>${t.nCh} \u6761 \xD7 ${(t.chW*1e3).toFixed(0)}mm \u5BBD \xD7 ${(n.flueH*1e3).toFixed(0)}mm \u9AD8</dd>
      <dt>\u70DF\u9053\u5E95\u603B\u62AC\u5347</dt><dd>${(t.riseTotal*1e3).toFixed(0)} mm\uFF08${(t.slope*1e3).toFixed(0)}\u2030\uFF09</dd>
      <dt>\u7076\u53F0</dt><dd>${t.stoveOut?"\u5BA4\u5916":"\u5BA4\u5185"} \xB7 ${n.stoveL}\xD7${n.stoveW}\xD7${Me(t.stoveH)} m</dd>
      ${t.stoveOut?`<dt>\u8FC7\u5899\u70DF\u9053</dt><dd>\u957F ${(t.throatLen*1e3).toFixed(0)} mm\uFF08\u623F\u95F4\u5899 ${(t.roomWallT*1e3).toFixed(0)} + \u7095\u5899 ${(n.wallT*1e3).toFixed(0)}\uFF09</dd>`:""}
      <dt>\u8FDB\u706B\u53E3</dt><dd>${(n.inW*1e3).toFixed(0)} \xD7 ${(n.inH*1e3).toFixed(0)} mm\uFF0C\u5E95\u6807\u9AD8 ${(t.inBot*1e3).toFixed(0)}mm</dd>
      <dt>\u51FA\u70DF\u53E3</dt><dd>${(n.outW*1e3).toFixed(0)} \xD7 ${(n.outH*1e3).toFixed(0)} mm\uFF0C\u5E95\u6807\u9AD8 ${(t.outBot*1e3).toFixed(0)}mm${t.chimOutside?`\uFF0C\u8FC7\u5899\u957F ${(t.outPortLen*1e3).toFixed(0)}mm`:""}</dd>
      <dt>\u70DF\u56F1</dt><dd>\u5185\u5F84 ${(n.chimIn*1e3).toFixed(0)}mm \xD7 \u9AD8 ${n.chimH}m\uFF0C\u5728${t.layout.chimneyWallName}\u4E00\u4FA7${t.chimOutside?"\uFF08\u5BA4\u5916\uFF09":""}</dd>
      <dt>\u70DF\u6C14\u505C\u7559</dt><dd>${ht(e.flue.tRes)} \u79D2</dd>
      <dt>\u70DF\u56F1\u51FA\u53E3\u70DF\u6E29</dt><dd>${ht(e.absorb.T_top)} \u2103</dd>
    </dl>
  </div>`}function tf(n){return n.holdH===0?"\u505C\u706B\u65F6\u7095\u9762\u672A\u8D85\u8FC7 25\u2103\uFF0C\u4FDD\u6E29\u65F6\u957F\u4E3A 0 \u5C0F\u65F6":`\u505C\u706B\u4E14\u4E0D\u518D\u6DFB\u706B\uFF0C\u7095\u9762 \u226525\u2103 \u53EF\u7EF4\u6301${n.holdAllDay?"\u81F3\u5C11 24 \u5C0F\u65F6":`\u7EA6 ${ht(n.holdH)} \u5C0F\u65F6`}`}function bv(){let{p:n,g:t,r:e}=F,i=e.forecast,s=yn[n.fuel].name,r=i.cold.tTarget,o=a=>i.cold.reach[a]?`${ht(i.cold.reach[a])}h`:"\u2014";return`
  <div class="card">
    <h3>\u5347\u6E29\u4E0E\u71C3\u6599\u9884\u6D4B <span class="tag">${s}</span></h3>
    <div class="metrics">
      <div><div class="sub">\u51B7\u7095\u70E7\u5230\u76EE\u6807 ${n.surfT}\u2103</div>
        <div class="big">${r?ht(r):"\u2014"}<small> \u5C0F\u65F6</small></div>
        <div class="sub">${r?`\u8FDE\u7EED\u70E7\u7EA6 ${ht(i.cold.firstKg)} kg`:"36 \u5C0F\u65F6\u5185\u5230\u4E0D\u4E86"} \xB7 \u5934 1 \u5C0F\u65F6 ${Qd(i.cold.rate1h)}</div></div>
      <div><div class="sub">\u672B\u6B21\u6295\u6599\u65F6\u6BB5\u7095\u9762\u5347\u6E29</div>
        <div class="big">+${ht(i.burn.riseK)}<small> \u2103</small></div>
        <div class="sub">\u5CF0\u503C ${ht(i.burn.peakT)}\u2103 \xB7 ${tf(i.burn)}</div></div>
    </div>
    <div class="temp-chart" data-chart="cold"></div>
    <p class="sub" style="margin-top:4px">\u4E0A\u56FE\u6A21\u62DF\u7095\u9762\u4ECE ${ht(i.cold.startT)}\u2103 \u5F00\u59CB\u8FDE\u7EED\u52A0\u70ED\u7684\u524D 12 \u5C0F\u65F6\u3002\u8FBE\u5230 25\u2103 / 30\u2103 / 35\u2103 \u5206\u522B\u9700\u8981 ${o(25)} / ${o(30)} / ${o(35)}\u3002</p>
    <dl class="kv">
      <dt>\u6BCF\u6B21\u6295\u6599</dt><dd>${ht(i.fuel.perBurn)} kg \xD7 ${n.burnH} \u5C0F\u65F6</dd>
      <dt>\u6BCF\u5929\u71C3\u6599</dt><dd>${ht(i.fuel.perDay)} kg <small>\uFF08${n.burns} \u6B21\uFF09</small></dd>
      <dt>\u9996\u6B21\u70B9\u706B</dt><dd>${i.cold.firstKg?`\u7EA6 ${ht(i.cold.firstKg)} kg`:"\u2014"} <small>\uFF08\u51B7\u7095\u8FDE\u7EED\u70E7\u5230\u76EE\u6807\u6E29\u5EA6\uFF09</small></dd>
      <dt>\u6574\u4E2A\u91C7\u6696\u5B63</dt><dd>\u7EA6 ${Math.round(i.fuel.perSeason)} kg \u2248 ${Jd(i.fuel.costSeason)} <small>\uFF08${i.fuel.heatDays} \u5929\uFF0C${Ne(i.fuel.fuelPrice)} \u5143/kg\uFF09</small></dd>
      <dt>\u623F\u95F4\u80FD\u5347\u5230</dt><dd>\u5BA4\u6E29 ${ht(i.room.min)}~${ht(i.room.max)}\u2103\uFF08\u5747 ${ht(i.room.avg)}\u2103\uFF09\uFF0C\u226512\u2103 \u8FBE\u6807 ${ht(i.room.comfortHours)} \u5C0F\u65F6/\u5929</dd>
    </dl>
    ${t.stoveOut?'<p class="sub">\u5BA4\u5916\u7076\u7684\u7076\u4F53\u6563\u70ED\u7559\u5728\u5BA4\u5916\u3002\u53EF\u4EE5\u7528\u201C\u6309\u76EE\u6807\u7095\u6E29\u81EA\u52A8\u914D\u71C3\u6599\u201D\u6BD4\u8F83\u4E0D\u540C\u65B9\u6848\u7684\u6A21\u62DF\u7ED3\u679C\u3002</p>':""}
  </div>`}var uh={ok:"\u81EA\u52A8\u901A\u8FC7",warn:"\u9700\u8C03\u6574",site:"\u9700\u73B0\u573A\u786E\u8BA4",info:"\u8BA1\u7B97\u53C2\u8003"};function ef(n){return["ok","warn","site"].map(t=>`${n.filter(e=>e.level===t).length} \u9879${uh[t]}`).join(" \xB7 ")}var pa="\u4E00\u6C27\u5316\u78B3\u65E0\u8272\u65E0\u5473\u3002\u7761\u524D\u8981\u786E\u8BA4\u71C3\u6599\u5B8C\u5168\u71C3\u5C3D\u3001\u4F59\u706B\u7184\u706D\uFF0C\u4FDD\u6301\u901A\u98CE\u548C\u6392\u70DF\u901A\u7545\u3002\u4E0D\u80FD\u51ED\u770B\u4E0D\u89C1\u660E\u706B\u6216\u6CA1\u6709\u70DF\u5473\u5224\u65AD\u5B89\u5168\u3002",nf="\u672C\u5DE5\u5177\u4E0D\u68C0\u6D4B\u4E00\u6C27\u5316\u78B3\u6216\u5B9E\u9645\u6392\u70DF\u3002\u65BD\u5DE5\u548C\u4F7F\u7528\u524D\uFF0C\u8BF7\u4E13\u4E1A\u4EBA\u5458\u73B0\u573A\u590D\u6838\u901A\u98CE\u3001\u70DF\u9053\u6C14\u5BC6\u6027\u548C\u62A5\u8B66\u5668\u5E03\u7F6E\uFF0C\u6309\u4EA7\u54C1\u8BF4\u660E\u5B89\u88C5\u5E76\u6D4B\u8BD5\u62A5\u8B66\u5668\u3002";function Mv(){let{r:n,g:t}=F,e=["warn","site","info","ok"].flatMap(i=>n.checks.filter(s=>s.level===i));return`
  <div class="safety">
    <h3>\u26A0\uFE0F \u5B89\u5168\u987B\u77E5\uFF08\u5148\u770B\u8FD9\u4E00\u6BB5\uFF09</h3>
    <ul class="note-list">
      <li>${pa}</li>
      ${t.stoveOut?"<li><b>\u5F53\u524D\u4E3A\u5BA4\u5916\u7076\u3002</b>\u8BF7\u540C\u65F6\u6838\u67E5\u8FC7\u5899\u70DF\u9053\u548C\u63A5\u7F1D\u3002</li>":"<li><b>\u5F53\u524D\u4E3A\u5BA4\u5185\u7076\u3002</b>\u6A21\u578B\u4EC5\u7528\u4E8E\u6BD4\u8F83\u5E03\u5C40\u3002\u8BF7\u52FF\u5728\u5367\u5BA4\u5185\u4F7F\u7528\u7164\u7089\u3001\u70AD\u706B\u7B49\u53D6\u6696\u8BBE\u5907\u3002</li>"}
      <li>\u7981\u6B62\u7528\u6C7D\u6CB9\u3001\u9152\u7CBE\u7B49\u6613\u71C3\u6DB2\u4F53\u52A9\u71C3\u3002</li>
      <li>${nf}</li>
    </ul>
  </div>
  <div class="card">
    <h3>\u8BBE\u8BA1\u6821\u9A8C <span class="tag">${ef(n.checks)}</span></h3>
    ${e.map(i=>`<div class="check ${i.level}">
      <div class="ic" aria-hidden="true">${{ok:"\u2714",warn:"\u26A0",site:"\u25C7",info:"\u24D8"}[i.level]}</div>
      <div><div class="t">${i.title} \xB7 ${uh[i.level]}</div><div class="v">${i.value}</div><div class="r">${i.req}</div></div>
      <div class="n">${i.note}</div>
    </div>`).join("")}
  </div>
  <div class="card">
    <h3>\u8BA1\u7B97\u4F9D\u636E</h3>
    <p class="sub">\u5C3A\u5BF8\u7C7B\u8981\u6C42\u4F9D\u636E\u300A\u519C\u6751\u706B\u7095\u7CFB\u7EDF\u901A\u7528\u6280\u672F\u89C4\u7A0B\u300BJGJ/T 358-2015 \u53CA\u300A\u519C\u6751\u5C45\u4F4F\u5EFA\u7B51\u8282\u80FD\u8BBE\u8BA1\u6807\u51C6\u300BGB/T 50824\u3002</p>
    <p class="sub">\u6D41\u901F\u3001\u70DF\u6E29\u3001\u505C\u7559\u65F6\u95F4\u7B49\u4E3A\u7ECF\u9A8C\u533A\u95F4\uFF0C\u7528\u4E8E\u5224\u65AD"\u662F\u5426\u660E\u663E\u504F\u79BB\u5E38\u89C4"\uFF0C\u4E0D\u662F\u89C4\u8303\u5F3A\u6761\u3002</p>
    <p class="sub">\u70ED\u5DE5\u90E8\u5206\u91C7\u7528\uFF1A\u56F4\u62A4\u7ED3\u6784\u6E29\u5DEE\u6CD5 + \u51B7\u98CE\u6E17\u900F\uFF1B\u70DF\u6C14\u91CF\u6309\u71C3\u6599\u5DE5\u4E1A\u5206\u6790\u6210\u5206\u4E0E\u8FC7\u91CF\u7A7A\u6C14\u7CFB\u6570\u4F30\u7B97\uFF08\u6728\u67F4 \u03B1\u22482.2\uFF0C\u578B\u7164 \u03B1\u22481.6\uFF0C\u6728\u70AD \u03B1\u22481.5\uFF09\uFF1B\u7095\u4F53\u5438\u70ED\u53D7\u70DF\u6C14\u70ED\u5BB9\u9650\u5236\uFF1B24 \u5C0F\u65F6\u52A8\u6001\u6A21\u62DF\u6B65\u957F 1 \u5206\u949F\u3002</p>
  </div>`}var Sv=new Intl.NumberFormat("zh-CN",{style:"currency",currency:"CNY"}),ci=n=>Sv.format(n),_a=n=>n.unquoted?"\u5DF2\u62A5\u4EF7\u5408\u8BA1":"\u9884\u7B97\u5408\u8BA1";function sf(n){return`<table class="bom estimate-table"><thead><tr><th>\u9879\u76EE / \u89C4\u683C</th><th>\u6570\u91CF</th><th>\u5355\u4EF7\uFF08\u5143\uFF09</th><th>\u5408\u4EF7\uFF08\u5143\uFF09</th></tr></thead><tbody>
    ${Object.entries(as).map(([t,e])=>`<tr class="estimate-group"><th scope="rowgroup" colspan="3">${e}</th><th class="num">${n.cost[t].toFixed(2)}</th></tr>
      ${n.bom.filter(i=>i.group===t).map(i=>`<tr${i.included?"":' class="omitted"'}><td><b>${i.name}</b><small>${i.spec}</small><small class="print-estimate-note">${i.note}</small>${i.included?"":"<small>\u672A\u9009\u8D2D</small>"}</td>
        <td class="num">${i.qty}<small>${i.unit}</small></td><td class="num">${i.price?.toFixed(2)??"\u5F85\u62A5\u4EF7"}</td><td class="num">${i.price===null?"\u2014":(i.included?i.amount:0).toFixed(2)}</td></tr>`).join("")}`).join("")}
    <tr class="total"><td colspan="3">${_a(n.cost)}</td><td class="num">${n.cost.total.toFixed(2)}</td></tr></tbody></table>`}function wv(){let{r:n}=F,{cost:t,econ:e,forecast:i}=n,s=i.fuel;return`<div class="card estimate-summary">
    <div class="estimate-head"><h3>\u65BD\u5DE5\u4E0E\u91C7\u8D2D\u9884\u7B97</h3><button id="editQuotes" class="ghost">\u7F16\u8F91\u62A5\u4EF7</button></div>
    <div class="big" id="estimateTotal">${ci(t.total)}</div>
    ${t.unquoted?`<p class="quote-pending">\u5DF2\u62A5\u4EF7\u5408\u8BA1 \xB7 ${t.unquoted} \u9879\u5F85\u8BE2\u4EF7\uFF1A${n.bom.filter(r=>r.included&&r.price===null).map(r=>r.name).join("\u3001")}</p>`:""}
    <div class="cost-bar" aria-hidden="true">${Object.keys(as).map(r=>`<i class="cost-${r}" style="flex-grow:${t[r]}"></i>`).join("")}</div>
    <dl class="cost-breakdown">${Object.entries(as).map(([r,o])=>`<div><dt><i class="cost-${r}"></i>${o}</dt><dd>${ci(t[r])}</dd></div>`).join("")}</dl>
    <p class="sub">\u571F\u5EFA\u5C0F\u8BA1 ${ci(t.build)}\u3002\u8FD0\u8F93\u6309\u6574\u5355\u62A5\u4EF7\u8BA1\u5165\uFF0C\u53EF\u9009\u7528\u54C1\u6309\u52FE\u9009\u8BA1\u5165\u3002</p>
  </div>
  <div class="card"><div class="estimate-head"><h3>\u5206\u9879\u6E05\u5355</h3><button id="saveEstimate" class="ghost">\u4E0B\u8F7D CSV</button></div>${sf(n)}</div>
  <div class="card"><h3>\u91C7\u6696\u5B63\u8FD0\u884C\u8D39</h3><dl class="kv">
    <dt>\u6BCF\u6B21\u6295\u6599 / \u6BCF\u65E5\u6B21\u6570</dt><dd>${s.perBurn} kg \xD7 ${F.p.burns} \u6B21</dd>
    <dt>\u91C7\u6696\u671F / \u71C3\u6599\u5355\u4EF7</dt><dd>${e.heatDays} \u5929 \xB7 ${ci(e.fuelPrice)}/kg</dd>
    <dt>\u6309\u5F53\u524D\u6295\u6599\u65B9\u6848</dt><dd>${Ne(s.perSeason)} kg \xB7 ${ci(s.costSeason)}</dd>
    <dt>\u6309\u623F\u95F4\u9700\u70ED\u91CF\u6298\u7B97</dt><dd>${Ne(e.kgNeedDay*e.heatDays)} kg \xB7 ${ci(e.seasonFuelCost)}</dd>
    <dt>\u7535\u6696\u5668\u5BF9\u7167</dt><dd>${ci(e.elecCost)}<small>\uFF081.5 kW\uFF0C\u6BCF\u5929 10 h\uFF09</small></dd>
  </dl></div>`}function Tv(){Ii(),Y("#quoteFields").innerHTML=Object.entries(as).map(([n,t])=>`<fieldset><legend>${t}</legend>${F.r.bom.filter(e=>e.group===n).map(e=>{let i=e.key==="baseConcrete",s=Xn[e.key]===null,r=i&&F.p.prices.baseConcrete==null?"":e.price??"";return`<div class="quote-line"><label for="price-${e.key}"><b>${e.name}</b><small>${e.spec} \xB7 ${e.qty} ${e.unit}</small></label>
        <span><input id="price-${e.key}" data-price="${e.key}" type="number" min="0" max="${Zr}" step="0.01" value="${r}"
          ${i?`placeholder="${e.price}"`:s?'placeholder="\u5F85\u62A5\u4EF7"':"required"} aria-label="${e.name}\u5355\u4EF7"> \u5143/${e.unit}</span>
        ${e.opt?`<label><input type="checkbox" data-include="${e.key}" ${e.included?"checked":""}> \u8BA1\u5165\u9884\u7B97</label>`:""}
        ${i?"<small>\u7559\u7A7A\u65F6\u6839\u636E\u6C34\u6CE5\u3001\u7802\u548C\u788E\u77F3\u7684\u5355\u4EF7\u8BA1\u7B97\u3002</small>":""}${e.note?`<details><summary>\u4F30\u7B97\u8BF4\u660E</summary>${e.note}</details>`:""}</div>`}).join("")}</fieldset>`).join(""),Y("#quoteDlg").showModal(),Y("#quoteFields").scrollTop=0}function Ev(n){n.preventDefault(),Qs("p");for(let t of Te("#quoteFields [data-price]"))t.value===""?delete F.p.prices[t.dataset.price]:F.p.prices[t.dataset.price]=t.valueAsNumber;for(let t of Te("#quoteFields [data-include]"))F.p.optionalItems[t.dataset.include]=t.checked;Y("#quoteDlg").close(),Li(),Di(!1)}var Vr=[{key:"plan",id:"drawPlan",title:"\u706B\u7095\u5E73\u9762\u56FE",render:th},{key:"a",id:"drawA",title:"A-A \u7EB5\u5256\u9762\u56FE",render:Wd},{key:"b",id:"drawB",title:"B-B \u6A2A\u5256\u9762\u56FE",render:Gd},{key:"axon",id:"drawAxon",title:"\u7095\u4F53\u6784\u9020\u5206\u5C42\u8F74\u6D4B\u56FE",render:$d}];function Av(){return`<div class="card"><h3>\u8BBE\u8BA1\u56FE\u7EB8</h3><p class="sub">\u6253\u5F00\u56FE\u7EB8\u53EF\u653E\u5927\u5C3A\u5BF8\u3001\u5207\u6362\u56FE\u5E45\u6216\u4E0B\u8F7D SVG\u3002\u6807\u6CE8\u5355\u4F4D\u4E3A mm\uFF0C\u53E6\u6709\u6CE8\u660E\u7684\u9664\u5916\u3002</p></div>
    ${Vr.map(n=>`<button class="drawbox sheet-preview" id="${n.id}" data-sheet="${n.key}" aria-label="\u67E5\u770B${n.title}">
      <b>${n.title}</b>${n.render(F.p,F.g)}</button>`).join("")}`}var ih=[100,150,200,300,400],Ri=0;function ua(n){let t=Y("#drawDlgBody"),e=Y("svg",t),i=e.getBoundingClientRect().width,s=e.getBoundingClientRect().height,r=(t.scrollLeft+t.clientWidth/2)/i,o=(t.scrollTop+t.clientHeight/2)/s;Ri=Math.max(0,Math.min(n,ih.length-1));let a=ih[Ri];e.style.width=a+"%",Y("#drawZoom").textContent=a+"%",Y("#drawZoomOut").disabled=Ri===0,Y("#drawZoomIn").disabled=Ri===ih.length-1,t.scrollLeft=Ri?r*e.getBoundingClientRect().width-t.clientWidth/2:0,t.scrollTop=Ri?o*e.getBoundingClientRect().height-t.clientHeight/2:0}function rh(n){let t=Vr.find(e=>e.key===n);Y("#drawSheet").value=n,Y("#drawDlgBody").innerHTML=t.render(F.p,F.g),Y("#drawDlg").open||Y("#drawDlg").showModal(),ua(0)}function Cv(){for(let n of Te("#tabBody [data-sheet]"))n.addEventListener("click",()=>rh(n.dataset.sheet))}function Rv(){let n=F.step,t=n>=0?Pv(js(ae[n],F.p),n):"",e=F.build.on;return`
  <div class="card buildcard ${e?"on":""}" ${Mt?"":"hidden"}>
    <h3>\u{1F9F1} \u4ECE\u96F6\u5F00\u59CB\u642D\u5EFA <span class="tag">${ae.length} \u6B65\u52A8\u753B</span></h3>
    <p class="sub">${e?"\u6B63\u5728\u642D\u5EFA\uFF1A\u4E09\u7EF4\u89C6\u56FE\u4ECE\u7A7A\u623F\u95F4\u5F00\u59CB\uFF0C\u6BCF\u4E00\u6B65\u628A\u5BF9\u5E94\u7684\u90E8\u4EF6\u780C\u51FA\u6765\u3002\u53F3\u4FA7\u662F\u8FD9\u4E00\u6B65\u7684\u505A\u6CD5\u3001\u9A8C\u6536\u6807\u51C6\u548C\u5E38\u89C1\u9519\u8BEF\u3002":"\u70B9\u4E0B\u9762\u7684\u6309\u94AE\uFF0C\u4E09\u7EF4\u89C6\u56FE\u4F1A\u56DE\u5230<b>\u7A7A\u623F\u95F4</b>\uFF0C\u7136\u540E\u6309\u65BD\u5DE5\u987A\u5E8F\u4E00\u6B65\u6B65\u628A\u7095\u780C\u51FA\u6765\uFF1A\u653E\u7EBF \u2192 \u9632\u6F6E \u2192 \u4FDD\u6E29 \u2192 \u7095\u5899 \u2192 \u706B\u53E3 \u2192 \u70DF\u9053 \u2192 \u70DF\u56F1 \u2192 \u7076\u53F0 \u2192 \u7095\u9762\u677F \u2192 \u62B9\u9762 \u2192 \u6C14\u5BC6 \u2192 \u70D8\u7095 \u2192 \u9762\u5C42 \u2192 \u4F7F\u7528\u3002"}</p>
    <button id="btnBuildInline" class="build big">${e?"\u23F9 \u9000\u51FA\u642D\u5EFA":"\u25B6 \u4ECE\u96F6\u5F00\u59CB\u642D\u5EFA"}</button>
    ${e?`<div class="buildtip">\u5F53\u524D\uFF1A\u7B2C ${n+1}/${ae.length} \u6B65 \xB7 ${ae[n].title}</div>`:""}
  </div>
  ${t}
  <div class="card">
    <h3>\u5206\u6B65\u6559\u5B66 <span class="tag">${ae.length} \u6B65</span></h3>
    <p class="sub">\u70B9\u4EFB\u610F\u4E00\u6B65\u67E5\u770B\u8BE6\u60C5\uFF0C\u53EF\u52FE\u9009\u201C\u5DF2\u5B8C\u6210\u201D\u3002${Mt?"\u4E09\u7EF4\u89C6\u56FE\u4F1A\u81EA\u52A8\u5207\u6362\u89C6\u89D2\u5E76\u9AD8\u4EAE\u5BF9\u5E94\u90E8\u4EF6\u3002":""}${e?"\u642D\u5EFA\u6A21\u5F0F\u4E0B\u70B9\u51FB\u4F1A\u76F4\u63A5\u8DF3\u5230\u8BE5\u6B65\u7684\u642D\u5EFA\u8FDB\u5EA6\u3002":""}</p>
  </div>
  <div class="card">
    <h3>\u5168\u90E8\u6B65\u9AA4</h3>
    ${ae.map((i,s)=>`<button class="stepcard ${s===n?"active":""} ${F.done.has(i.id)?"done":""}" data-step="${s}">
      <span class="sh">
        <span class="no">${F.done.has(i.id)?"\u2713":s+1}</span>
        <span class="st">${i.title}</span>
        <span class="ph">${i.phase}</span>
        <span class="sd">${i.dur}</span>
      </span>
    </button>`).join("")}
  </div>`}function Pv(n,t){let e=nh(ae[t].id);return`<div class="card stepdetail">
    <h3>\u7B2C ${t+1} \u6B65 \xB7 ${n.title} <span class="tag">${n.phase} \xB7 ${n.dur}</span></h3>
    <p><b>\u76EE\u6807\uFF1A</b>${n.goal}</p>
    ${e.length?`<div class="box buildbox"><b>\u{1F9F1} \u672C\u6B65\u780C\u51FA\uFF1A</b>${e.join("\u3001")}</div>`:""}
    <h4>\u5DE5\u5177</h4><div class="chips2">${n.tools.map(i=>`<span>${i}</span>`).join("")}</div>
    <h4>\u6750\u6599</h4><div class="chips2">${n.materials.map(i=>`<span>${i}</span>`).join("")}</div>
    <h4>\u505A\u6CD5\u8981\u70B9</h4><ol>${n.points.map(i=>`<li>${i}</li>`).join("")}</ol>
    <div class="box ok"><b>\u2714 \u9A8C\u6536\u6807\u51C6\uFF1A</b>${n.accept}</div>
    <div class="box bad"><b>\u2718 \u5E38\u89C1\u9519\u8BEF\uFF1A</b><ul style="margin:4px 0 0;padding-left:18px">${n.mistakes.map(i=>`<li>${i}</li>`).join("")}</ul></div>
    <div class="box loc"><b>\u{1F4CD} ${he[F.p.climate].name}\u63D0\u9192\uFF1A</b>${n.local}</div>
    <label class="fchk" style="margin-top:10px"><input type="checkbox" id="stepDone" ${F.done.has(n.id)?"checked":""}> \u6807\u8BB0\u8FD9\u4E00\u6B65\u5DF2\u5B8C\u6210</label>
  </div>`}function Lv(){for(let e of Te(".stepcard"))e.addEventListener("click",()=>{let i=+e.dataset.step;F.build.on?(Hn(!1),Vn(i)):ss(i),Y(".stepdetail")?.scrollIntoView({block:"start"})});let n=Y("#stepDone");n&&n.addEventListener("change",()=>{let e=ae[F.step];n.checked?F.done.add(e.id):F.done.delete(e.id),ga(),hi()});let t=Y("#btnBuildInline");t&&t.addEventListener("click",()=>F.build.on?fa():pf())}var dh=["winter","spring","summer","autumn"],rf={winter:"\u2744\uFE0F",spring:"\u{1F331}",summer:"\u2600\uFE0F",autumn:"\u{1F342}"};function of(n){return`<table class="bom season-table">
      <thead><tr><th>\u90E8\u4EF6</th><th>\u2744\uFE0F \u51AC</th><th>\u{1F331} \u6625</th><th>\u2600\uFE0F \u590F</th><th>\u{1F342} \u79CB</th></tr></thead>
      <tbody>${[["\u70DF\u9053","\u4FDD\u6301\u7545\u901A","\u505C\u7528\u540E\u68C0\u67E5","\u9632\u6F6E\u68C0\u67E5","\u590D\u67E5\u6392\u70DF"],["\u6E05\u626B\u53E3 / \u901A\u98CE\u53E3","\u68C0\u67E5\u6C14\u5BC6\u6027","\u6309\u73B0\u573A\u65B9\u6848\u7EF4\u62A4","\u68C0\u67E5\u901A\u98CE","\u68C0\u67E5\u79EF\u7070\u548C\u5BC6\u5C01"],["\u70DF\u56F1\u53E3","\u68C0\u67E5\u7545\u901A","\u68C0\u67E5\u9632\u96E8\u8BBE\u65BD","\u9632\u96E8\u3001\u9632\u9E1F","\u6392\u67E5\u5835\u585E"],["\u7076\u819B / \u7070\u5751","\u68C0\u67E5\u4F59\u706B","\u5B8C\u5168\u51B7\u5374\u540E\u6E05\u7070","\u4FDD\u6301\u5E72\u71E5","\u4E13\u4E1A\u68C0\u4FEE"],["\u7095\u9762","\u68C0\u67E5\u5B9E\u9645\u6E29\u5EA6","\u6E05\u6D01\u5E72\u71E5","\u6CE8\u610F\u9632\u6F6E","\u68C0\u67E5\u88C2\u7F1D"]].map(e=>`<tr><td><b>${e[0]}</b></td>${e.slice(1).map((i,s)=>`<td class="${s===dh.indexOf(n)?"cur":""}">${i}</td>`).join("")}</tr>`).join("")}</tbody>
    </table>`}function Iv(){let{p:n}=F,t=Mt?.state.season??F.season,e=Re[t],i=he[n.climate],s=dh.map(a=>{let l=Re[a];return`<button class="seasonbtn ${a===t?"active":""}" data-season="${a}" ${F.build.on?"disabled":""} style="--sc:${l.color}">
      <span class="si">${rf[a]}</span><span class="sn">${l.name.split(" \xB7 ")[0]}</span><span class="st">${l.tag}</span>
    </button>`}).join(""),r=a=>`<ul class="note-list">${a.map(l=>`<li>${l}</li>`).join("")}</ul>`,o="";return t==="winter"?o=`
    <div class="card season-main">
      <h3 style="color:${e.color}">${e.name} \xB7 ${e.headline}</h3>
      <p class="sub">\u91C7\u6696\u671F\uFF1A<b>${i.period}</b>\uFF0C\u7EA6 <b>${i.heatDays}</b> \u5929\u3002\u5F53\u524D\u65B9\u6848\u6BCF\u6B21\u70E7 ${n.feedKg}kg \xD7 ${n.burnH}h\uFF0C\u6BCF\u5929 ${n.burns} \u6B21\u3002</p>
      <h4>\u600E\u4E48\u7761\u7095</h4>
      ${r(e.sleep)}
      <h4>\u7095\u9762\u6E29\u5EA6\u600E\u4E48\u63A7</h4>
      <table class="bom">
        <thead><tr><th>\u88AB\u8925\u4E0B\u7095\u9762\u6E29\u5EA6</th><th>\u600E\u4E48\u529E</th></tr></thead>
        <tbody>${e.temp.map(([a,l])=>`<tr><td><b>${a}</b></td><td>${l}</td></tr>`).join("")}</tbody>
      </table>
      <h4>\u6BCF\u5929\u600E\u4E48\u505A</h4>
      ${r(e.doList)}
      <h4>\u4E0D\u8981\u8FD9\u6837</h4>
      <div class="box bad"><ul style="margin:0;padding-left:18px">${e.dont.map(a=>`<li>${a}</li>`).join("")}</ul></div>
    </div>`:o=`
    <div class="card season-main">
      <h3 style="color:${e.color}">${e.name} \xB7 ${e.headline}</h3>
      ${e.when?`<p class="sub"><b>\u4EC0\u4E48\u65F6\u5019\u505A\uFF1A</b>${e.when}</p>`:""}
      ${e.core?`<div class="box key">${e.core}</div>`:""}
      <h4>\u600E\u4E48\u505A</h4>
      ${r(e.doList)}
      <h4>\u4E0D\u8981\u8FD9\u6837</h4>
      <div class="box bad"><ul style="margin:0;padding-left:18px">${e.dont.map(a=>`<li>${a}</li>`).join("")}</ul></div>
    </div>`,`
  <div class="card">
    <h3>\u56DB\u5B63\u4F7F\u7528 <span class="tag">${i.name} \xB7 \u91C7\u6696\u671F ${i.heatDays} \u5929</span></h3>
    <p class="sub">${i.offSeason}</p>
    <div class="seasonbar">${s}</div>
    <p class="sub" style="margin-top:8px" ${Mt?"":"hidden"}>\u5207\u6362\u5B63\u8282\u540E\uFF0C\u4E2D\u95F4\u4E09\u7EF4\u89C6\u56FE\u4F1A\u540C\u6B65\u53D8\u5316\u3002\u51AC\u5B63\u70B9\u706B\u5E76\u663E\u793A\u88AB\u8925\uFF0C\u5176\u4F59\u4E09\u5B63\u7184\u706B\u3002\u590F\u5B63\u7095\u9762\u6362\u6210\u7AF9\u51C9\u5E2D\uFF0C\u5F00\u542F\u900F\u89C6\u53EF\u67E5\u770B\u84DD\u8272\u7684<b>\u7095\u6D1E\u901A\u98CE\u6C14\u6D41</b>\u3002</p>
  </div>
  ${o}
  <div class="card">
    <h3>\u56DB\u5B63\u68C0\u67E5\u8981\u70B9</h3>
    ${of(t)}
    <div class="box key">${pa} \u505C\u7528\u671F\u7684\u7EF4\u62A4\u5E94\u5728\u786E\u8BA4\u6CA1\u6709\u4F59\u706B\u540E\u8FDB\u884C\u3002</div>
  </div>
  <div class="card">
    <h3>\u4E3A\u4EC0\u4E48\u590F\u5929\u8FD8\u8981\u7BA1\u7095</h3>
    <ul class="note-list">
      <li>\u7095\u6D1E\u662F\u4E00\u4E2A<b>\u5C01\u95ED\u7A7A\u8154</b>\uFF0C\u590F\u5B63\u5730\u9762\u6F6E\u6C14\u5F80\u4E0A\u8D70\uFF0C\u5982\u679C\u70DF\u9053\u4E24\u5934\u90FD\u5835\u6B7B\uFF0C\u6F6E\u6C14\u5C31\u95F7\u5728\u7095\u6D1E\u91CC\uFF0C\u7095\u9762\u8FD4\u6F6E\u3001\u88AB\u8925\u53D1\u9709\u3002</li>
      <li>\u7095\u4F53\u91CC\u7684\u5E72\u571F\u3001\u7089\u6E23\u662F<b>\u591A\u5B54\u5438\u6E7F\u6750\u6599</b>\uFF0C\u5438\u9971\u4E86\u6C34\u4E4B\u540E\u51AC\u5929\u70E7\u7095\u8981\u5148\u70E4\u5E72\u6C34\u5206\uFF0C\u5347\u6E29\u6162\u4E00\u534A\u3002</li>
      <li>\u5357\u65B9"\u590F\u5929\u7761\u7095"\u662F\u4F20\u7EDF\u505A\u6CD5\uFF1A\u7816\u77F3\u84C4\u70ED + \u7095\u6D1E\u901A\u98CE\uFF0C\u7095\u9762\u6BD4\u6728\u5E8A\u3001\u677F\u5E8A\u51C9\u5FEB\u3002\u94FA\u4E0A\u7AF9\u51C9\u5E2D\u5C31\u80FD\u76F4\u63A5\u7761\u3002</li>
      <li>\u5317\u65B9\u505C\u706B\u671F\u6CE8\u610F\u9632\u5C18\u3001\u9632\u9E1F\u7B51\u5DE2\u548C\u9632\u96E8\uFF0C\u8BF7\u6309\u73B0\u573A\u60C5\u51B5\u7EF4\u62A4\u3002</li>
    </ul>
  </div>`}function Dv(){for(let n of Te(".seasonbtn"))n.addEventListener("click",()=>va(n.dataset.season))}function va(n,t=!1){!Object.hasOwn(Re,n)||F.build.on||(t||Qs("season"),F.season=n,ga(),Mt?.setState({season:n,fire:n==="winter",heat:n==="winter"&&Mt.state.heat}),Ln&&Object.assign(Ln.effects,{season:n,fire:n==="winter",heat:Mt.state.heat}),rs(),F.tab==="season"&&hi())}function Uv(){let{p:n}=F,t=he[n.climate];return`
  <div class="card">
    <h3>${t.name}\uFF1A\u706B\u7095\u8BE5\u600E\u4E48\u505A <span class="tag">${t.sub}</span></h3>
    <dl class="kv">
      <dt>\u91C7\u6696\u671F</dt><dd>\u7EA6 ${t.heatDays} \u5929\uFF08${t.period}\uFF09</dd>
      <dt>\u8BBE\u8BA1\u5BA4\u5916\u6E29\u5EA6</dt><dd>${t.outdoorT} \u2103\uFF08\u663C\u591C \xB1${t.outSwing}\u2103\uFF09</dd>
      <dt>\u6C14\u5019\u7279\u5F81</dt><dd>${t.cold}</dd>
    </dl>
    <ul class="note-list">
      ${t.focus.map(e=>`<li>${e}</li>`).join("")}
    </ul>
    <div class="box key"><b>\u505C\u706B\u671F\u600E\u4E48\u529E\uFF1A</b>${t.offSeason}\u8BE6\u89C1"\u56DB\u5B63"\u6807\u7B7E\u9875\u3002</div>
  </div>
  <div class="card">
    <h3>\u5176\u4ED6\u6C14\u5019\u533A\u5BF9\u6BD4</h3>
    <table class="bom">
      <thead><tr><th>\u6C14\u5019\u533A</th><th class="num">\u91C7\u6696\u671F</th><th class="num">\u8BBE\u8BA1\u5BA4\u5916\u6E29\u5EA6</th><th>\u4EE3\u8868\u5730\u533A</th></tr></thead>
      <tbody>
        ${Object.entries(he).map(([e,i])=>`<tr class="${e===n.climate?"cur":""}"><td><b>${i.name}</b></td><td class="num">${i.heatDays} \u5929</td><td class="num">${i.outdoorT} \u2103</td><td>${i.sub}</td></tr>`).join("")}
      </tbody>
    </table>
    <p class="sub">\u5728\u5DE6\u4FA7"\u6C14\u5019\u533A\u4E0E\u623F\u95F4"\u91CC\u5207\u6362\u6C14\u5019\u533A\uFF0C\u8BBE\u8BA1\u6E29\u5EA6\u3001\u91C7\u6696\u671F\u3001\u71C3\u6599\u4F30\u7B97\u548C\u5206\u6B65\u6559\u5B66\u91CC\u7684\u672C\u5730\u63D0\u9192\u4F1A\u81EA\u52A8\u8DDF\u7740\u53D8\u3002</p>
  </div>
  <div class="card">
    <h3>\u53C2\u8003\u6750\u6599\u4EF7 <span class="tag">\u53EF\u6309\u5F53\u5730\u5B9E\u9645\u6539</span></h3>
    <p class="sub">\u4EE5\u4E0B\u4E3A 2025 \u5E74\u4E0B\u534A\u5E74\u5357\u65B9\u67D0\u53BF\u4F4F\u5EFA\u90E8\u95E8\u516C\u5E03\u7684\u5EFA\u8BBE\u5DE5\u7A0B\u6750\u6599\u4FE1\u606F\u4EF7\uFF08\u8D63\u53BF\u3001\u5927\u4F59\u3001\u5D07\u4E49\u3001\u77F3\u57CE\u56DB\u5730\u53D6\u4E2D\u503C\uFF09\uFF0C\u5404\u5730\u5DEE\u5F02\u8F83\u5927\uFF0C\u91C7\u8D2D\u65F6\u4EE5\u5F53\u5730\u6700\u65B0\u4FE1\u606F\u4EF7\u4E3A\u51C6\u3002\u5DE6\u4FA7"\u53C2\u8003\u5355\u4EF7"\u91CC\u53EF\u4EE5\u9010\u9879\u6539\u6210\u4F60\u6240\u5728\u5730\u7684\u4EF7\u683C\u3002</p>
    <table class="bom">
      <thead><tr><th>\u6750\u6599</th><th class="num">\u53C2\u8003\u4EF7</th><th>\u8BF4\u660E</th></tr></thead>
      <tbody>
        <tr><td>\u9875\u5CA9\u5B9E\u5FC3\u7816 240\xD7115\xD753</td><td class="num">340~436 \u5143/\u5343\u5757</td><td>\u5317\u65B9\u7528\u70E7\u7ED3\u666E\u901A\u7816\u6216\u7C89\u7164\u7070\u7816</td></tr>
        <tr><td>\u6C34\u6CE5 P.O42.5 \u888B\u88C5</td><td class="num">365~410 \u5143/\u5428</td><td>\u2014</td></tr>
        <tr><td>\u4E2D\u7C97\u7802</td><td class="num">140~170 \u5143/m\xB3</td><td>\u2014</td></tr>
        <tr><td>\u788E\u77F3 5~25mm</td><td class="num">80~113 \u5143/m\xB3</td><td>\u2014</td></tr>
        <tr><td>\u87BA\u7EB9\u94A2 HRB400 \u03A610 \u5185</td><td class="num">3405~3473 \u5143/\u5428</td><td>\u2014</td></tr>
        <tr><td>\u77FF\u77F3\u6E23 / \u7089\u6E23</td><td class="num">69~80 \u5143/m\xB3</td><td>\u4FDD\u6E29\u84C4\u70ED\u5C42\u7528\uFF0C\u5404\u5730\u4EF7\u5DEE\u5927</td></tr>
        <tr><td>\u5546\u54C1\u783C C25</td><td class="num">\u7EA6 437 \u5143/m\xB3</td><td>\u5C0F\u65B9\u91CF\u53EF\u73B0\u573A\u62CC\u5408</td></tr>
        <tr><td>\u7AF9\u51C9\u5E2D</td><td class="num">\u7EA6 25 \u5143/m\xB2</td><td>\u590F\u5B63\u94FA\u7095\u9762\u7528</td></tr>
      </tbody>
    </table>
    <p class="sub">\u4FE1\u606F\u6765\u6E90\uFF1A\u8D63\u53BF\u533A\uFF082025-12\uFF09\u3001\u5927\u4F59\u53BF\uFF082025-09\uFF09\u3001\u5D07\u4E49\u53BF\uFF082025-04\uFF09\u3001\u77F3\u57CE\u53BF\uFF082025-09\uFF09\u4F4F\u5EFA\u90E8\u95E8\u516C\u5E03\u7684\u6750\u6599\u4EF7\u683C\u4FE1\u606F\u3002</p>
  </div>
  <div class="card">
    <h3>\u71C3\u6599\u9009\u62E9</h3>
    ${Object.entries(yn).map(([,e])=>`<p><b>${e.name}</b>\u3000\u70ED\u503C\u7EA6 ${e.hv} MJ/kg<br><span class="sub">${e.note}</span></p>`).join("")}
  </div>
  <div class="card">
    <h3>\u7076\u780C\u5728\u5BA4\u5185\u8FD8\u662F\u5BA4\u5916</h3>
    <p class="sub">\u4E24\u79CD\u5E03\u5C40\u53EF\u7528\u4E8E\u6BD4\u8F83\u6A21\u578B\u548C\u9884\u7B97\u3002\u5B9E\u9645\u65B9\u6848\u8BF7\u4E13\u4E1A\u4EBA\u5458\u73B0\u573A\u590D\u6838\u3002</p>
    <table class="bom">
      <thead><tr><th>\u5BF9\u6BD4\u9879</th><th>\u5BA4\u5185\u7076</th><th>\u5BA4\u5916\u7076</th></tr></thead>
      <tbody>
        <tr><td>\u5367\u5BA4\u91CC\u6709\u65E0\u660E\u706B</td><td>\u6709</td><td><b>\u65E0</b></td></tr>
        <tr><td>CO \u4E2D\u6BD2\u98CE\u9669</td><td>\u9700\u73B0\u573A\u6838\u5B9E</td><td>\u4ECD\u9700\u6838\u5B9E\u7A7F\u5899\u63A5\u7F1D\u53CA\u6392\u70DF</td></tr>
        <tr><td>\u70DF\u5C18\u3001\u67F4\u7070</td><td>\u843D\u5728\u5367\u5BA4</td><td>\u7559\u5728\u7076\u95F4</td></tr>
        <tr><td>\u7076\u4F53 12% \u6563\u70ED</td><td>\u8FDB\u623F\u95F4</td><td>\u7559\u5728\u5BA4\u5916</td></tr>
        <tr><td>\u65BD\u5DE5</td><td>\u7B80\u5355</td><td>\u8981\u780C\u8FC7\u5899\u70DF\u9053\uFF0C\u7076\u95F4\u8981\u6709\u9632\u96E8\u68DA</td></tr>
      </tbody>
    </table>
    <p class="sub">\u5BA4\u5916\u7076\u6A21\u578B\u628A\u7076\u53F0\u653E\u5728\u5367\u5BA4\u5899\u5916\u3002\u6309\u5F53\u524D\u53C2\u6570\uFF0C\u8FC7\u5899\u70DF\u9053\u7ECF\u8FC7\u623F\u95F4\u5899 ${Me(F.g.roomWallT*1e3)} mm \u548C\u7095\u5899 ${Me(n.wallT*1e3)} mm\u3002\u56DE\u6D1E\u5F0F\u70DF\u56F1\u4E5F\u4F4D\u4E8E\u5899\u5916\u3002</p>
    <p class="sub">\u5728\u5DE6\u4FA7"\u7076\u53F0\u4E0E\u8FDB\u51FA\u706B\u53E3"\u91CC\u5207\u6362"\u7076\u53F0\u4F4D\u7F6E"\uFF0C\u4E09\u7EF4\u6A21\u578B\u3001\u65BD\u5DE5\u56FE\u3001\u6750\u6599\u6E05\u5355\u548C\u9020\u4EF7\u4F1A\u81EA\u52A8\u8DDF\u7740\u53D8\u3002</p>
  </div>
  <div class="card">
    <h3>\u4EC0\u4E48\u65F6\u5019\u4E0D\u5EFA\u8BAE\u505A\u706B\u7095</h3>
    <ul class="note-list">
      <li>\u623F\u5C4B\u5DF2\u7ECF\u505A\u4E86\u5730\u6696\u6216\u4E2D\u592E\u7A7A\u8C03\u2014\u2014\u91CD\u590D\u6295\u8D44\u3002</li>
      <li>\u623F\u95F4\u9762\u79EF\u5F88\u5C0F\uFF08&lt;8m\xB2\uFF09\u4E14\u65E0\u6CD5\u8BBE\u7F6E\u72EC\u7ACB\u70DF\u56F1\u2014\u2014\u6392\u70DF\u6761\u4EF6\u5DEE\u3002</li>
      <li>\u4F4F\u5B85\u4F4D\u4E8E\u57CE\u533A\u3001\u65E0\u6CD5\u780C\u7B51\u7A7F\u5C4B\u9762\u70DF\u56F1\u2014\u2014\u53EF\u7528"\u7535\u70ED\u7095"\u66FF\u4EE3\uFF0C\u4F46\u8212\u9002\u5EA6\u4E0D\u540C\u3002</li>
      <li>\u5BB6\u4EBA\u5BF9\u70DF\u5C18\u654F\u611F\uFF0C\u6216\u65E0\u6CD5\u4FDD\u969C\u901A\u98CE\u548C\u6392\u70DF\u3002</li>
      <li>\u4E00\u5E74\u91CC\u771F\u6B63\u9700\u8981\u53D6\u6696\u7684\u65F6\u95F4\u4E0D\u5230 30 \u5929\uFF0C\u4E14\u65E0\u6CD5\u63A5\u53D7\u505C\u706B\u671F\u7684\u5C01\u7095\u7EF4\u62A4\u2014\u2014\u706B\u7095\u7684\u6027\u4EF7\u6BD4\u4E0D\u9AD8\u3002</li>
    </ul>
  </div>`}var Nv=[["room","\u623F\u95F4"],["kangWall","\u7095\u5899"],["partition","\u70DF\u9053\u9694\u5899"],["slab","\u7095\u9762\u677F"],["plaster","\u627E\u5E73\u5C42"],["finish","\u88C5\u9970\u9762"],["ins","\u4FDD\u6E29\u5C42"],["damp","\u9632\u6F6E\u5C42"],["stove","\u7076\u53F0"],["port","\u706B\u53E3"],["kangyan","\u7095\u6CBF\u6728"],["furniture","\u5BB6\u5177"]];function Fv(){let n=Y("#layerChips");for(let[t,e]of[...Nv,["chimL","\u70DF\u56F1"],["chimR","\u70DF\u56F1"],["base","\u67B6\u7A7A\u5E95\u677F"]]){let i=document.createElement("button");i.className="chip",i.textContent=e,i.dataset.layer=t,i.addEventListener("click",()=>{Mt.setLayerVisible(t,!Mt.getLayerVisible(t)),oh(),sh()}),n.insertBefore(i,Y("#showLayers"))}Y("#btnLayers").onclick=()=>{let t=Y("#layerPanel");t.hidden=!t.hidden,Y("#btnLayers").setAttribute("aria-expanded",!t.hidden),t.hidden||t.scrollIntoView({block:"nearest"})},Y("#showLayers").onclick=()=>{Mt.hiddenLayers.clear(),Mt.applyState(),oh(),sh()}}function oh(){let n=0,t=0;for(let e of Te("#layerChips .chip")){let i=e.dataset.layer,s=Mt.getLayerVisible(i);e.hidden=!Mt.groups[i],e.disabled=!Mt.layerAvailable(i),e.className="chip "+(s?"on":"off"),e.setAttribute("aria-pressed",s),!e.hidden&&!e.disabled&&(t++,s&&n++)}Y("#layerCount").textContent=n+"/"+t,Y("#showLayers").disabled=n===t}var Pi=0,da=0;function ah(){let{explode:n,labels:t}=Mt.state;xa?.setAvailable(F.step<0&&!F.build.on&&n===0);let e=Math.round(n*100);Br(Y("#explode"),e),Y("#explodeOut").textContent=e+"%",Y("#btnExplodeAnim").textContent=n>.5?"\u5408\u62E2":"\u6F14\u793A";let i=n>.12,s=Y("#btnLabels");s.classList.toggle("on",t||i),s.setAttribute("aria-pressed",t||i),s.disabled=i,s.title=i?"\u5C55\u5F00\u89C6\u56FE\u81EA\u52A8\u663E\u793A\u6807\u6CE8":""}function rs(){if(!Mt)return;let n=Mt.state,t=n.season==="winter"&&(!F.build.on||F.step>=fh);for(let e of Te("#seasonSel button"))e.classList.toggle("active",e.dataset.season===n.season),e.setAttribute("aria-pressed",e.dataset.season===n.season),e.disabled=F.build.on;for(let[e,i]of[["#btnFire","fire"],["#btnHeat","heat"],["#btnNight","night"],["#btnXray","xray"]])Y(e).classList.toggle("on",n[i]),Y(e).setAttribute("aria-pressed",n[i]);Y("#btnFire").disabled=!t,Y("#btnHeat").disabled=!t,Y("#heatLegend").hidden=!n.heat,Y("#btnHeatPlay").disabled=!n.heat,n.heat?af():cancelAnimationFrame(da),ah(),oh(),sh()}function Hr(n){for(let t of Te("[data-view]")){let e=t.dataset.view===n;t.classList.toggle("active",e),t.setAttribute("aria-pressed",e)}}function ma(n,t=!1){Mt.setView(n,t),Hr(n)}function Or(){let n=Y("#cutAxis").value,t=n==="x"?F.p.roomL:F.p.roomW,e=Y("#cutPos");Br(e,e.value),Y("#cutOut").textContent=e.value+"%";let i=Y("#cutOn").checked;(i||Mt.clip.on)&&xa?.clearPoints(),Mt.setClip(i,n,e.valueAsNumber/100*t)}function kv(){let n=Y("#btnExpandView"),t=0;function e(){let i=document.body.classList.toggle("expanded-view");n.setAttribute("aria-pressed",i),n.title=i?"\u8FD8\u539F\u89C6\u56FE\uFF08Esc\uFF09":"\u653E\u5927\u89C6\u56FE",n.setAttribute("aria-label",n.title),i?(window.scrollTo(0,0),Y(".stage").scrollTop=0):window.scrollTo(0,t),n.focus({preventScroll:!0})}n.onclick=()=>{document.body.classList.contains("expanded-view")||(t=window.scrollY),e()},window.addEventListener("keydown",i=>{i.key!=="Escape"||i.defaultPrevented||Y("dialog[open]")||!document.body.classList.contains("expanded-view")||e()})}function Ov(){if(Y("#stepPrev").addEventListener("click",()=>ss(F.step-1)),Y("#stepNext").addEventListener("click",()=>ss(F.step===ae.length-1?-1:F.step+1)),Y("#stepExit").addEventListener("click",()=>ss(-1)),!Mt)return;kv(),Hr("iso"),Mt.controls.addEventListener("start",()=>Hr(null)),xa=yd(Mt,F,(t,e)=>{t==="kangL"&&(F.p.autoKang=!1),Ks(t,e),Qs("p"),Li(),Di(),F.g.layoutWarnings.length&&$n(F.g.layoutWarnings[0])});for(let t of Te("[data-view]"))t.addEventListener("click",()=>ma(t.dataset.view));let n=Y("#explode");n.addEventListener("input",()=>{cancelAnimationFrame(Pi),Mt.setState({explode:n.valueAsNumber/100}),ah()}),Y("#btnExplodeAnim").addEventListener("click",()=>{cancelAnimationFrame(Pi);let t=Mt.state.explode,e=t>.5?0:1;ma(e?"explode":"iso");let i=performance.now(),s=r=>{let o=Math.min(1,(r-i)/1400);Mt.setState({explode:t+(e-t)*(1-Math.pow(1-o,3))}),ah(),o<1&&(Pi=requestAnimationFrame(s))};Pi=requestAnimationFrame(s)}),Y("#cutOn").addEventListener("change",Or),Y("#cutAxis").addEventListener("change",Or),Y("#cutPos").addEventListener("input",Or);for(let[t,e]of[["#btnFire","fire"],["#btnXray","xray"],["#btnLabels","labels"],["#btnNight","night"],["#btnHeat","heat"]])Y(t).addEventListener("click",()=>{let i={[e]:!Mt.state[e]};e==="heat"&&(i.heatT=1),Mt.setState(i),rs()});for(let t of Te("#seasonSel .tbtn"))t.addEventListener("click",()=>va(t.dataset.season));Y("#btnHeatPlay").addEventListener("click",()=>{cancelAnimationFrame(da);let t=performance.now(),e=i=>{let s=Math.min(1,(i-t)/7e3);Mt.setState({heatT:s}),af(),s<1&&(da=requestAnimationFrame(e))};da=requestAnimationFrame(e)})}function af(){let n=Mt.displayedHeatMean,t=Mt.state.heatT;Y("#heatNow").textContent=t>=1?`\u6A21\u62DF\u7095\u9762\u5747\u6E29 ${ht(n)}\u2103`:`\u6F14\u793A\u7095\u9762\u5747\u6E29 ${ht(n)}\u2103\uFF08${Math.round(t*100)}%\uFF09`,Y("#heatMarker").style.left=oa(n)*100+"%"}var Ln=null,lf={sleep:"winter",sealoff:"spring",summer:"summer",reopen:"autumn"};function cf(){cancelAnimationFrame(Pi),!(Ln||!Mt)&&(Ln={effects:{...Mt.state},layers:new Set(Mt.hiddenLayers),view:Mt._lastView,position:Mt.camera.position.toArray(),target:Mt.controls.target.toArray()})}function hf(){cancelAnimationFrame(Pi),Mt?.clearStep(),Ln&&(Mt.hiddenLayers=Ln.layers,Mt.setState(Ln.effects),ma(Ln.view),Mt.focus(Ln.position,Ln.target),Ln=null),F.step=-1,rs()}function uf(n){if(Y("#stepTitle").textContent=`${n.title} \xB7 ${n.dur}`,!Mt)return;let t=lf[n.id]||F.season,e=ff(n);Mt.setState({season:t,fire:t==="winter"&&n.id!=="sleep",heat:t==="winter"&&Mt.state.heat}),Mt.focusStep({...n,view:e,highlight:df(n)}),Hr(e.cam)}function df(n){return(n.highlight||[]).map(t=>typeof t=="function"?t(F.g):t)}function ff(n){let t={...n.view};for(let e of["pos","tgt"])typeof t[e]=="function"&&(t[e]=t[e](F.p,F.g));return t}function ss(n){if(!Number.isInteger(n)||n<-1||n>=ae.length)return;if(F.build.on){Vn(n);return}let t=Y("#stepBar");if(n<0){t.hidden=!0,hf(),(F.tab==="steps"||F.tab==="season")&&hi();return}cf(),F.step=n;let e=js(ae[n],F.p);t.hidden=!1,Y("#stepNo").textContent=`\u7B2C ${n+1}/${ae.length} \u6B65`,Y("#stepPrev").disabled=n===0,Y("#stepNext").textContent=n===ae.length-1?"\u5B8C\u6210":"\u4E0B\u4E00\u6B65 \u2192",uf(e),rs(),F.tab="steps";for(let i of Te("#tabs button"))i.classList.toggle("active",i.dataset.tab==="steps");hi()}var Bv=5.5,fh=ae.findIndex(n=>n.id==="dry");function pf(){cf(),F.build.on=!0,Y("#stepBar").hidden=!0,Y("#buildBar").hidden=!1,Y("#btnBuild").classList.add("on"),Y("#btnBuild span").textContent="\u642D\u5EFA\u4E2D\u2026",F.tab="steps";for(let n of Te("#tabs button"))n.classList.toggle("active",n.dataset.tab==="steps");zv(),Vn(0,!0),Hn(!0),Y("#bbPlay").focus({preventScroll:!0}),matchMedia("(max-width: 1040px)").matches&&Y(".canvas-wrap").scrollIntoView({block:"start"})}function fa(){ph(),F.build.on=!1,F.build.playing=!1,Y("#buildBar").hidden=!0,Y("#btnBuild").classList.remove("on"),Y("#btnBuild span").textContent="\u4ECE\u96F6\u5F00\u59CB\u642D\u5EFA",Mt.setBuildMode(!1),hf(),hi(),$n("\u5DF2\u9000\u51FA\u642D\u5EFA\u6A21\u5F0F")}function ph(){F.build.timer&&(clearTimeout(F.build.timer),F.build.timer=null)}function mf(){ph(),!(!F.build.on||!F.build.playing)&&(F.build.timer=setTimeout(()=>{!F.build.on||!F.build.playing||(Vn(F.step+1),mf())},Bv*1e3))}function Hn(n){n&&F.step===ae.length-1&&Vn(0,!0),F.build.playing=n;let t=Y("#bbPlay");t&&(t.textContent=n?"\u23F8 \u6682\u505C":F.step===ae.length-1?"\u25B6 \u91CD\u65B0\u64AD\u653E":"\u25B6 \u7EE7\u7EED\u64AD\u653E"),n?mf():ph()}function zv(){let n=Y("#bbTrack");if(n){n.innerHTML=ae.map((t,e)=>`<button class="bb-dot" data-i="${e}" title="\u7B2C ${e+1} \u6B65 \xB7 ${t.title}"><i></i><span>${e+1}</span></button>`).join("");for(let t of Te(".bb-dot",n))t.addEventListener("click",()=>{Hn(!1),Vn(+t.dataset.i)})}}function Vn(n,t=!1){if(n<0||n>=ae.length)return;let e=F.step;cancelAnimationFrame(Pi),Mt.clearStep(),F.step=n;let i=js(ae[n],F.p);if(n<e||t){Mt.setBuildMode(!0),Mt.buildReveal(eh(n,F.g),!0);let l=(ca[ae[n].id]||[]).map(c=>c==="chim"?F.g.chimLeft?"chimL":"chimR":c);if(!t)for(let c of l)Mt.bst.shown.delete(c);Mt.buildReveal(l,t)}else Mt.buildReveal(eh(n,F.g),!1);let s=ff(i),r=lf[i.id]||"winter",o=r==="winter"&&n>=fh;Mt.setState({explode:0,xray:!!s.xray,season:r,fire:o&&i.id!=="sleep",heat:o&&Mt.state.heat}),s.pos?Mt.focusLocal(s.pos,s.tgt):Mt.setView(s.cam||"iso"),Mt.highlight=new Set(df(i)),Hr(s.cam),Y("#bbNo").textContent=`\u7B2C ${n+1}/${ae.length} \u6B65`,Y("#bbTitle").textContent=`${i.title} \xB7 ${i.dur}`;let a=nh(ae[n].id);Y("#bbNew").textContent=a.length?`\u672C\u6B65\u780C\u51FA\uFF1A${a.join("\u3001")}`:"\u672C\u6B65\u4E0D\u65B0\u589E\u90E8\u4EF6\uFF08\u68C0\u67E5 / \u70D8\u7095 / \u4F7F\u7528\uFF09",Y("#bbPrev").disabled=n===0,Y("#bbNext").textContent=n===ae.length-1?"\u5B8C\u6210":"\u4E0B\u4E00\u6B65 \u2192";for(let l of Te("#bbTrack .bb-dot")){let c=+l.dataset.i;l.classList.toggle("done",c<n),l.classList.toggle("cur",c===n)}n===ae.length-1?Hn(!1):F.build.playing||(Y("#bbPlay").textContent="\u25B6 \u7EE7\u7EED\u64AD\u653E"),rs(),(F.tab==="steps"||F.tab==="season")&&hi()}function Hv(){Y("#btnBuild").addEventListener("click",()=>F.build.on?fa():pf()),Y("#bbPrev").addEventListener("click",()=>{Hn(!1),Vn(F.step-1)}),Y("#bbNext").addEventListener("click",()=>{if(Hn(!1),F.step>=ae.length-1){fa();return}Vn(F.step+1)}),Y("#bbPlay").addEventListener("click",()=>Hn(!F.build.playing)),Y("#bbExit").addEventListener("click",fa)}function gf(){return Ii(),structuredClone({params:F.p,calibration:F.calibration,done:[...F.done]})}function xf(n){return{params:Ah(n),calibration:Fa(n.calibration),done:Kd(n.done)}}function mh({params:n,calibration:t=null,done:e=[]},i){Qs("p"),F.p=structuredClone(n),F.calibration=structuredClone(t),F.done=new Set(e),Li(),Di(),$n(i)}function Xd(n,t){F.calibration&&!confirm("\u66F4\u6362\u65B9\u6848\u4F1A\u6E05\u9664\u5F53\u524D\u7684\u6D4B\u6E29\u8BB0\u5F55\u3002\u8BF7\u5148\u7528\u300C\u4FDD\u5B58\u4E0E\u5BF9\u6BD4\u300D\u4FDD\u5B58\u9700\u8981\u4FDD\u7559\u7684\u65B9\u6848\u3002\u786E\u5B9A\u7EE7\u7EED\u5417\uFF1F")||mh({params:n},t)}function Vv(){let n=Y("#importDlg"),t=Y("#importFile"),e=Y("#importStatus"),i=Y("#importApply"),s;Y("#btnImport").addEventListener("click",()=>{s=null,t.value="",e.textContent="",i.disabled=!0,n.showModal()}),t.addEventListener("change",async()=>{s=null,i.disabled=!0;let r=t.files[0];if(e.textContent="",!!r){if(r.size>1024*1024){e.textContent="\u6587\u4EF6\u8D85\u8FC7 1 MB\uFF0C\u8BF7\u68C0\u67E5\u662F\u5426\u4E3A\u5BFC\u51FA\u7684\u8BBE\u8BA1 JSON\u3002";return}try{let o=xf(Ea(await r.text()));if(t.files[0]!==r)return;let{params:a,calibration:l}=o,c=ir(a),h=rr(a,c);e.textContent=`${he[a.climate].name} \xB7 \u623F\u95F4 ${a.roomL} \xD7 ${a.roomW} m \xB7 ${on[a.flueType].name}\u3002
${_a(h.cost)} ${ci(h.cost.total)}\uFF0C${h.checks.filter(f=>f.level==="warn").length} \u9879\u9700\u8C03\u6574\u3002`,e.textContent+=l?`
\u542B ${l.samples.length} \u6761\u6D4B\u6E29\u8BB0\u5F55\u3002`:`
\u4E0D\u542B\u6D4B\u6E29\u8BB0\u5F55\u3002`,s=o,i.disabled=!1}catch(o){t.files[0]===r&&(e.textContent=o.message||"\u65E0\u6CD5\u8BFB\u53D6\u8BBE\u8BA1\u6587\u4EF6\u3002")}}}),Y("#importCancel").addEventListener("click",()=>n.close()),Y("#importForm").addEventListener("submit",r=>{r.preventDefault(),s&&(n.close(),mh(s,"\u5DF2\u8F7D\u5165\u8BBE\u8BA1\u5E76\u91CD\u65B0\u8BA1\u7B97"))})}function kr(n,t,e){let i=t instanceof Blob?t:new Blob([t],{type:e}),s=document.createElement("a");s.href=URL.createObjectURL(i),s.download=n,s.click(),setTimeout(()=>URL.revokeObjectURL(s.href),2e3)}function lh(n){Ii();let{p:t,g:e,r:i}=F,s=new Date,r=[s.getFullYear(),s.getMonth()+1,s.getDate()].map(o=>String(o).padStart(2,"0")).join("-");if(n==="json")kr(`\u706B\u7095\u8BBE\u8BA1_${r}.json`,JSON.stringify({...gf(),derived:{kangH:e.kangH,nCh:e.nCh,chW:e.chW,riseTotal:e.riseTotal},cost:i.cost.total,budget:i.cost,items:i.bom},null,2),"application/json");else if(n==="measurements")kr(`\u6D4B\u6E29\u8BB0\u5F55_${r}.csv`,Oa(F.calibration.samples),"text/csv;charset=utf-8");else if(n==="csv"){let o=[["\u7C7B\u522B","\u540D\u79F0","\u89C4\u683C","\u6570\u91CF","\u5355\u4F4D","\u5355\u4EF7(\u5143)","\u8BA1\u5165\u5408\u4EF7(\u5143)","\u72B6\u6001","\u5907\u6CE8"]];for(let[l,c]of Object.entries(as)){for(let h of i.bom.filter(f=>f.group===l))o.push([c,h.name,h.spec,h.qty,h.unit,h.price?.toFixed(2)??"",h.price===null?"":(h.included?h.amount:0).toFixed(2),h.included?h.price===null?"\u5F85\u62A5\u4EF7":"\u5DF2\u8BA1\u5165":"\u672A\u9009\u8D2D",h.note]);o.push([c,"\u5C0F\u8BA1","","","","",i.cost[l].toFixed(2),"",""])}o.push(["",_a(i.cost),"","","","",i.cost.total.toFixed(2),"",i.cost.unquoted?`${i.cost.unquoted} \u9879\u5F85\u62A5\u4EF7`:""]);let a="\uFEFF"+o.map(l=>l.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(",")).join(`\r
`);kr(`\u706B\u7095\u6750\u6599\u6E05\u5355_${r}.csv`,a,"text/csv;charset=utf-8")}else if(n.startsWith("svg-")){let o=Vr.find(a=>a.key===n.slice(4));kr(`${o.title}_${r}.svg`,o.render(t,e),"image/svg+xml")}else if(n==="png"){let o=Mt.screenshot(),a=document.createElement("a");a.href=o,a.download=`\u706B\u7095\u6548\u679C\u56FE_${r}.png`,a.click()}$n("\u5DF2\u5BFC\u51FA")}function $v(){let{p:n,g:t,r:e}=F,i=(o,a)=>`<div class="p-sec"><h2>${o}</h2>${a}</div>`,s=o=>`<table><tbody>${o.map(([a,l])=>`<tr><th style="width:34%">${a}</th><td>${l}</td></tr>`).join("")}</tbody></table>`,r=Y("#printable");r.innerHTML=`
  <div class="p-page">
    <div class="p-head"><h1>\u706B\u7095\u65BD\u5DE5\u8BF4\u660E\u4E66</h1>
      <p>\u751F\u6210\u65E5\u671F ${new Date().toLocaleDateString("zh-CN")}\u3000\xB7\u3000${on[n.flueType].name}\u3000\xB7\u3000${Fi[n.type].name}\u3000\xB7\u3000${t.stoveOut?"\u5BA4\u5916\u7076":"\u5BA4\u5185\u7076"}\u3000\xB7\u3000\u623F\u95F4 ${n.roomL}\xD7${n.roomW}\xD7${n.roomH}m</p></div>
    <div class="p-warn"><b>\u5B89\u5168\u987B\u77E5\u3000</b>${pa}${t.stoveOut?"\u8BF7\u540C\u65F6\u6838\u67E5\u8FC7\u5899\u70DF\u9053\u548C\u63A5\u7F1D\u3002":"\u8BF7\u52FF\u5728\u5367\u5BA4\u5185\u4F7F\u7528\u7164\u7089\u3001\u70AD\u706B\u7B49\u53D6\u6696\u8BBE\u5907\u3002"}${nf}</div>
    ${i("\u4E00\u3001\u8BBE\u8BA1\u53C2\u6570",s([["\u623F\u95F4 \u957F\xD7\u8FDB\u6DF1\xD7\u5C42\u9AD8",`${n.roomL} \xD7 ${n.roomW} \xD7 ${n.roomH} m`],["\u6237\u578B\u5E03\u7F6E",t.layout.summary],["\u56F4\u62A4\u7ED3\u6784",Nn[n.envelope].name],["\u8BBE\u8BA1\u6E29\u5EA6",`\u5BA4\u5916 ${n.outdoorT}\u2103\uFF08\u663C\u591C \xB1${n.outSwing}\u2103\uFF09/ \u5BA4\u5185 ${n.indoorT}\u2103`],["\u7095 \u957F\xD7\u5BBD\xD7\u9AD8",`${t.kangL.toFixed(2)} \xD7 ${t.kangW.toFixed(2)} \xD7 ${Me(t.kangH)} m`],["\u7095\u578B / \u4FDD\u6E29\u5C42",`${Fi[n.type].name} / ${(n.insT*1e3).toFixed(0)} mm`],["\u70DF\u9053",`${on[n.flueType].name}\uFF0C${t.nCh} \u6761 \xD7 ${(t.chW*1e3).toFixed(0)}mm \u5BBD \xD7 ${(n.flueH*1e3).toFixed(0)}mm \u9AD8\uFF0C\u5761\u5EA6 ${(t.slope*1e3).toFixed(0)}\u2030\uFF08\u603B\u62AC\u5347 ${(t.riseTotal*1e3).toFixed(0)}mm\uFF09`],["\u7095\u9762\u677F",`${n.slabType==="cast"?"\u73B0\u6D47 C25 \u94A2\u7B4B\u6DF7\u51DD\u571F":"\u9884\u5236\u7A7A\u5FC3\u677F"}\uFF0C\u539A ${(n.slabT*1e3).toFixed(0)}mm`],["\u7076\u53F0",`${t.stoveOut?"\u5BA4\u5916":"\u5BA4\u5185"}\uFF0C${n.stoveL}\xD7${n.stoveW}\xD7${Me(t.stoveH)} m${t.stoveOut?`\uFF0C\u8FC7\u5899\u70DF\u9053\u957F ${(t.throatLen*1e3).toFixed(0)}mm`:""}`],["\u8FDB\u706B\u53E3\uFF08\u5589\u773C\uFF09",`${(n.inW*1e3).toFixed(0)} \xD7 ${(n.inH*1e3).toFixed(0)} mm\uFF0C\u5E95\u6807\u9AD8 ${(t.inBot*1e3).toFixed(0)}mm\uFF0C\u4E0A\u6A90\u8DDD\u677F\u5E95 ${(n.inTopGap*1e3).toFixed(0)}mm`],["\u51FA\u70DF\u53E3",`${(n.outW*1e3).toFixed(0)} \xD7 ${(n.outH*1e3).toFixed(0)} mm\uFF0C\u5E95\u6807\u9AD8 ${(t.outBot*1e3).toFixed(0)}mm${t.chimOutside?`\uFF0C\u8FC7\u5899\u957F ${(t.outPortLen*1e3).toFixed(0)}mm`:""}`],["\u70DF\u56F1",`\u5185\u5F84 ${(n.chimIn*1e3).toFixed(0)}mm\uFF0C\u9AD8 ${n.chimH}m\uFF0C\u4F4D\u4E8E${t.layout.chimneyWallName}\u4E00\u4FA7${t.chimOutside?"\uFF08\u5BA4\u5916\uFF09":""}`],["\u71C3\u6599\u4E0E\u8FD0\u884C",`${yn[n.fuel].name}\uFF0C\u6BCF\u6B21 ${n.feedKg}kg \xD7 ${n.burnH}h\uFF0C\u6BCF\u5929 ${n.burns} \u6B21\uFF0C\u76EE\u6807\u7095\u9762 ${n.surfT}\u2103`]]))}
    ${i("\u4E8C\u3001\u70ED\u5DE5\u4E0E\u6392\u70DF\u6821\u6838",s([["\u623F\u95F4\u9700\u70ED\u91CF",`${ht(e.heat.Qneed)} W\uFF08${ht(e.heat.perM2)} W/m\xB2\uFF09`],["\u71C3\u6599\u653E\u70ED\u529F\u7387",`${ht(e.flue.P_fuel)} kW\uFF0C\u70DF\u6C14\u91CF ${ht(e.flue.Vg)} m\xB3/h`],["\u7095\u4F53\u5438\u70ED\u529F\u7387",`${ht(e.absorb.Qk)} kW\uFF08\u5360\u71C3\u6599 ${ht(e.absorb.ratioK*100)}%\uFF09`],["\u7CFB\u7EDF\u70ED\u6548\u7387\uFF08\u542B\u505A\u996D\uFF09",`${ht(e.absorb.sysEta*100)}%\uFF0C\u5176\u4E2D\u8FDB\u5165\u5367\u5BA4 ${ht(e.absorb.roomEta*100)}%`],["\u70DF\u56F1\u51FA\u53E3\u70DF\u6E29",`${ht(e.absorb.T_top)} \u2103`],["\u5589\u773C / \u70DF\u56F1 / \u70DF\u9053\u6D41\u901F",`${Me(e.flue.v_throat)} / ${Me(e.flue.v_chim)} / ${Me(e.flue.v_leg)} m/s`],["\u70DF\u6C14\u505C\u7559\u65F6\u95F4",`${ht(e.flue.tRes)} \u79D2`],["\u70DF\u56F1\u62BD\u529B / \u7CFB\u7EDF\u963B\u529B",`${ht(e.draft.dP_avail)} Pa / ${Ne(e.draft.dP_req)} Pa`],["24h \u6A21\u62DF\u7ED3\u679C",`\u7095\u9762 ${ht(e.sim.statK.min)}~${ht(e.sim.statK.max)}\u2103\uFF08\u5747 ${ht(e.sim.statK.avg)}\u2103\uFF09\uFF0C\u5BA4\u6E29 ${ht(e.sim.statR.min)}~${ht(e.sim.statR.max)}\u2103\uFF08\u5747 ${ht(e.sim.statR.avg)}\u2103\uFF09`]]))}
    ${i("\u4E09\u3001\u5347\u6E29\u4E0E\u71C3\u6599\u9884\u6D4B",s([["\u51B7\u7095\u70E7\u5230\u76EE\u6807\u7095\u6E29",e.forecast.cold.tTarget?`${ht(e.forecast.cold.tTarget)} \u5C0F\u65F6\uFF0C\u7EA6\u9700 ${ht(e.forecast.cold.firstKg)} kg`:"36 \u5C0F\u65F6\u5185\u5230\u4E0D\u4E86"],["\u5934 1 \u5C0F\u65F6\u6E29\u5EA6\u53D8\u5316",Qd(e.forecast.cold.rate1h)],["\u672B\u6B21\u6295\u6599\u65F6\u6BB5\u7095\u9762\u5347\u6E29",`+${ht(e.forecast.burn.riseK)} \u2103\uFF0C\u5CF0\u503C ${ht(e.forecast.burn.peakT)}\u2103${e.sim.fire.some(o=>o>1)?"\uFF08\u91CD\u53E0\u65F6\u6BB5\u6309\u6279\u6B21\u7D2F\u52A0\u70ED\u91CF\uFF09":""}`],["\u505C\u706B\u540E\u4FDD\u6E29\u65F6\u95F4",tf(e.forecast.burn)],["\u6BCF\u5929\u71C3\u6599",`${ht(e.forecast.fuel.perDay)} kg\uFF08\u6BCF\u6B21 ${ht(e.forecast.fuel.perBurn)} kg \xD7 ${n.burns} \u6B21\uFF09`],["\u9996\u6B21\u70B9\u706B",e.forecast.cold.firstKg?`\u7EA6 ${ht(e.forecast.cold.firstKg)} kg`:"\u2014"],["\u6574\u4E2A\u91C7\u6696\u5B63",`\u7EA6 ${Math.round(e.forecast.fuel.perSeason)} kg \u2248 ${Jd(e.forecast.fuel.costSeason)}\uFF08${e.forecast.fuel.heatDays} \u5929\uFF09`]]))}
    <div class="p-warn"><b>\u8BBE\u8BA1\u6821\u9A8C\u3000${ef(e.checks)}</b>
      ${e.checks.filter(o=>o.level==="warn"||o.level==="site").map(o=>`<div>${uh[o.level]} \xB7 ${o.title}\uFF1A${o.value}\uFF08${o.req}\uFF09\u3002${o.note}</div>`).join("")}
    </div>
  </div>

  ${Vr.map(o=>`<div class="p-page print-sheet">${i(o.title,o.render(n,t))}</div>`).join("")}

  <div class="p-page">
    ${i("\u4E94\u3001\u56DB\u5B63\u4F7F\u7528\u4E0E\u5C01\u7095",`
      <p><b>${he[n.climate].name}\uFF08${he[n.climate].sub}\uFF09\u91C7\u6696\u671F\u7EA6 ${he[n.climate].heatDays} \u5929\uFF08${he[n.climate].period}\uFF09\u3002</b>${he[n.climate].offSeason}</p>
      ${of()}
      <p>${pa} \u505C\u7528\u671F\u7684\u7EF4\u62A4\u5E94\u5728\u786E\u8BA4\u6CA1\u6709\u4F59\u706B\u540E\u8FDB\u884C\u3002</p>
      ${dh.map(o=>{let a=Re[o],l=o==="winter"?a.sleep:a.doList;return`<h3>${rf[o]} ${a.name} \xB7 ${a.headline}</h3>
      ${a.when?`<p><b>\u4EC0\u4E48\u65F6\u5019\u505A\uFF1A</b>${a.when}</p>`:""}
      ${a.core?`<p>${a.core}</p>`:""}
      <ul>${l.map(c=>`<li>${c}</li>`).join("")}</ul>
      <p><b>\u4E0D\u8981\u8FD9\u6837\uFF1A</b>${a.dont.join("\uFF1B")}</p>`}).join("")}
    `)}
  </div>

  <div class="p-page">
    ${i("\u516D\u3001\u65BD\u5DE5\u4E0E\u91C7\u8D2D\u9884\u7B97",sf(e))}
    ${ka(F)}
  </div>

  ${ae.map((o,a)=>{let l=js(o,n);return`<div class="p-page">
    <div class="p-head"><h1>\u7B2C ${a+1} \u6B65 \xB7 ${l.title}</h1><p>${l.phase} \xB7 \u9884\u8BA1 ${l.dur}</p></div>
    <p><b>\u76EE\u6807\uFF1A</b>${l.goal}</p>
    ${i("\u5DE5\u5177",l.tools.join("\u3001"))}
    ${i("\u6750\u6599",l.materials.join("\u3001"))}
    ${i("\u505A\u6CD5\u8981\u70B9",`<ol>${l.points.map(c=>`<li>${c}</li>`).join("")}</ol>`)}
    ${i("\u9A8C\u6536\u6807\u51C6",l.accept)}
    ${i("\u5E38\u89C1\u9519\u8BEF",`<ul>${l.mistakes.map(c=>`<li>${c}</li>`).join("")}</ul>`)}
    ${i(`${he[n.climate].name}\u63D0\u9192`,l.local)}
  </div>`}).join("")}`}function Zd(n=!1){let t=new URLSearchParams(location.hash.slice(1)),e=!1;if(t.has("p")){let i;try{i=JSON.parse(t.get("p"))}catch{$n("\u94FE\u63A5\u4E2D\u7684\u8BBE\u8BA1\u53C2\u6570\u65E0\u6548\uFF0C\u5DF2\u4FDD\u7559\u5F53\u524D\u65B9\u6848")}i&&typeof i=="object"&&!Array.isArray(i)&&(F.p=ls(i,F.p),Li(),e=!0)}if((n||e)&&Di(),!!location.hash){if(t.has("tab")){let i=Te("#tabs button").find(s=>s.dataset.tab===t.get("tab"));i&&i.click()}t.has("season")&&va(t.get("season"),!0),Mt&&Wv(t),t.has("step")&&/^\d+$/.test(t.get("step"))&&ss(Number(t.get("step"))),rs(),hi()}}function Wv(n){let t=n.get("view");(t==="explode"||Te("[data-view]").some(i=>i.dataset.view===t))&&ma(t,!0);let e={};for(let i of["xray","heat","night","labels","fire"])n.has(i)&&(e[i]=n.get(i)==="1");if((Mt.state.season!=="winter"||F.build.on&&F.step<fh)&&(e.fire=!1,e.heat=!1),n.has("explode")&&Number.isFinite(Number(n.get("explode")))&&(cancelAnimationFrame(Pi),e.explode=Math.max(0,Math.min(100,Number(n.get("explode"))))/100),Mt.setState(e),n.has("cut")){let[i,s,r]=n.get("cut").split(",");["x","z"].includes(i)&&Number.isFinite(Number(s))&&(Y("#cutAxis").value=i,Y("#cutPos").value=s,Y("#cutOn").checked=r==="1",Or())}if(n.has("hide"))for(let i of n.get("hide").split(","))Mt.setLayerVisible(i,!1)}var Yd=null;function $n(n){let t=Y("#toast");t.textContent=n,t.hidden=!1,clearTimeout(Yd),Yd=setTimeout(()=>{t.hidden=!0},2200)}function qd(){gv(),xv();let n=document.createElement("canvas");if(n.getContext("webgl2",{antialias:!0,preserveDrawingBuffer:!0}))Mt=new aa(Y("#canvas3d"),Y("#labels3d"),n),Fv(),Hv(),Y("#heatBar").src=Bd(),Y("#heatMin").textContent="\u2264"+Xs[0]+"\u2103",Y("#heatMax").textContent="\u2265"+Xs[1]+"\u2103";else{for(let r of Te(".toolbar, #btnBuild, #canvas3d, #exportDlg [value=png]"))r.hidden=!0;Y("#fallbackView").hidden=!1,Y("#fallbackPlan").addEventListener("click",()=>{Ii(),rh("plan")})}Ov(),Vv();let t=Oh(Y("#projectsDlg"),{getSnapshot:gf,loadSnapshot:mh,normalizeSnapshot:xf});Y("#btnProjects").addEventListener("click",()=>{F.build.playing&&Hn(!1),t()}),Y("#paramsToggle").addEventListener("click",r=>{let o=Y("#paramsPane").classList.toggle("params-open");r.currentTarget.textContent=o?"\u6536\u8D77\u53C2\u6570":"\u5C55\u5F00\u53C2\u6570",r.currentTarget.setAttribute("aria-expanded",o),o||Y("#paramsPane").scrollIntoView({block:"nearest"})});function e(r){matchMedia("(max-width: 1040px)").matches&&!Y("#paramsPane").classList.contains("params-open")&&Y("#paramsToggle").click(),r.open=!0,r.scrollIntoView({block:"start"}),Y("summary",r).focus({preventScroll:!0})}Y("#btnLayout").addEventListener("click",()=>e(Y("[data-key=kangWall]").closest("details"))),Y("#paramJump").addEventListener("change",r=>{r.target.value&&(e(Y("#formRoot").children[r.target.value]),r.target.value="")});for(let r of Te("#tabs button"))r.addEventListener("click",()=>{F.tab!==r.dataset.tab&&(Y("#tabBody").scrollTop=0),F.tab=r.dataset.tab;for(let o of Te("#tabs button"))o.classList.toggle("active",o===r);hi()});Y("#preset").addEventListener("change",r=>{let o=r.target.value;o&&(Xd(Eh(o,F.p),"\u5DF2\u8F7D\u5165\u9884\u8BBE\u65B9\u6848"),r.target.value="")}),Y("#btnReset").addEventListener("click",()=>{Xd(structuredClone(bn),"\u5DF2\u6062\u590D\u9ED8\u8BA4")}),Y("#btnExport").addEventListener("click",()=>{Y("#exportDlg [value=measurements]").hidden=!F.calibration,Y("#exportDlg").showModal()}),Y("#exportDlg form").addEventListener("submit",r=>{let o=r.submitter?.value;o&&o!=="cancel"&&lh(o)}),Y("#drawDlgClose").addEventListener("click",()=>Y("#drawDlg").close()),Y("#quoteForm").addEventListener("submit",Ev),Y("#quoteCancel").addEventListener("click",()=>Y("#quoteDlg").close()),Y("#drawSheet").innerHTML=Vr.map(r=>`<option value="${r.key}">${r.title}</option>`).join(""),Y("#drawSheet").addEventListener("change",r=>rh(r.target.value)),Y("#drawZoomOut").addEventListener("click",()=>ua(Ri-1)),Y("#drawZoomIn").addEventListener("click",()=>ua(Ri+1)),Y("#drawFit").addEventListener("click",()=>ua(0)),Y("#drawDlgSave").addEventListener("click",()=>lh("svg-"+Y("#drawSheet").value)),Y("#drawDlg").addEventListener("click",r=>{r.target.id==="drawDlg"&&Y("#drawDlg").close()});let i;function s(){Ii(),i!==F.r&&($v(),i=F.r)}window.addEventListener("beforeprint",s),window.addEventListener("afterprint",()=>{i=null}),Y("#btnPrint").addEventListener("click",()=>{s(),window.print()}),Mt?.setState({season:F.season,fire:F.season==="winter"}),Zd(!0),window.__kang={state:F,scene3d:Mt,gotoStep:ss,refresh:Di,setSeason:va},window.addEventListener("hashchange",()=>Zd()),window.addEventListener("pagehide",()=>{Js!==null&&ga()}),window.addEventListener("keydown",r=>{if(!(Y("dialog[open]")||r.target.closest('input, select, textarea, [contenteditable="true"]')||r.altKey||r.ctrlKey||r.metaKey)){if(F.build.on){if(r.key===" "&&!r.target.closest("button, summary")){r.preventDefault(),Hn(!F.build.playing);return}(r.key==="ArrowRight"||r.key==="ArrowLeft")&&(r.preventDefault(),Hn(!1),Vn(F.step+(r.key==="ArrowRight"?1:-1)));return}F.step>=0&&(r.key==="ArrowRight"||r.key==="ArrowLeft")&&(r.preventDefault(),ss(Math.max(0,F.step+(r.key==="ArrowRight"?1:-1))))}})}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",qd):qd();})();
