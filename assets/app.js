(()=>{var Ce={back:"\u540E\u5899",front:"\u524D\u5899",left:"\u5DE6\u5899",right:"\u53F3\u5899"},sa={kangWall:"back",stoveSide:"left",stoveFacing:"front",windowWall:"auto",windowOffset:0,doorWall:"auto",doorOffset:.25,doorW:.9},an=1e-9,ia=(n,t)=>n?n<0?"left":"right":t<0?"back":"front",Dn=n=>n==="back"||n==="front";function Jc(n){let t=n.kangWall??"back",[e,i]={back:[0,1],front:[0,-1],left:[1,0],right:[-1,0]}[t],s=n.stoveSide==="right"?-1:1,r=s*i,a=-s*e,o=r+e<0?n.roomL:0,l=a+i<0?n.roomW:0,c={back:t,front:ia(e,i),left:ia(-r,-a),right:ia(r,a)};return{xx:r,xz:a,zx:e,zz:i,ox:o,oz:l,walls:c,roomL:e?n.roomW:n.roomL,roomW:e?n.roomL:n.roomW,kangWallName:Ce[t],stoveWallName:Ce[c.left],chimneyWallName:Ce[n.flueType==="huidong"?c.left:c.right],facingName:Ce[n.stoveFacing==="side"?c.left:c.front]}}function tn(n,t,e){return[n.ox+t*n.xx+e*n.zx,n.oz+t*n.xz+e*n.zz]}function Qc(n,t,e){return[(t-n.ox)*n.xx+(e-n.oz)*n.xz,(t-n.ox)*n.zx+(e-n.oz)*n.zz]}function Kc(n,t,e,i,s,r){let a=Object.keys(n.walls).find(d=>n.walls[d]===t),o=Dn(a),l=o?n.xx+n.xz<0:n.zx+n.zz<0,c=l?(o?n.roomL:n.roomW)-e-i:e,h=c+i,m=a==="right"?n.roomL:0,p=a==="front"?n.roomW:0;return{wall:t,localWall:a,start:c,end:h,roomStart:e,width:i,y0:s,y1:r,reversed:l,x0:o?c:m,x1:o?h:m,z0:o?p:c,z1:o?p:h}}function Ei(n,t){let{localWall:e,width:i,reversed:s}=n,r=(s?-1:1)*Math.cos(t)*i,a=(e==="right"||e==="front"?-1:1)*Math.sin(t)*i;return[(s?n.x1:n.x0)+(Dn(e)?r:a),(s?n.z1:n.z0)+(Dn(e)?a:r)]}function th(n,t){let e=t.layout,i=c=>Dn(c)?n.roomL:n.roomW,s=[["\u7095\u4F53",t.kangX0,t.kangX1,0,t.kangW,t.kangH],["\u7076\u53F0",t.stoveX0,t.stoveX1,t.stoveZ0,t.stoveZ1,t.stoveH],["\u70DF\u56F1",t.chimX0,t.chimX1,t.chimZ0,t.chimZ1,n.chimH]].map(([c,h,m,p,d,g])=>{let[x,f]=tn(e,h,p),[u,y]=tn(e,m,d);return{name:c,height:g,x0:Math.min(x,u),x1:Math.max(x,u),z0:Math.min(f,y),z1:Math.max(f,y)}}),r=(c,h,m,p)=>{let d=[];for(let g of s){if(m>=g.height-an)continue;let x={back:g.z0,front:n.roomW-g.z1,left:g.x0,right:n.roomL-g.x1}[c];if(x+(Dn(c)?g.z1-g.z0:g.x1-g.x0)<-t.roomWallT-an||(p?x>=h-an:x>an))continue;let u=p&&x>0?Math.sqrt(h**2-x**2):h;d.push({lo:(Dn(c)?g.x0:g.z0)-u,hi:Dn(c)?g.x1:g.z1,name:g.name})}if(p&&e.window.wall===c&&e.window.y0<2-an&&d.push({lo:e.window.roomStart-h,hi:e.window.roomStart+e.window.width,name:"\u7A97\u6237"}),!p&&n.windowWall==="auto"&&n.doorWall===c&&m<2-an){let g=i(c)-n.doorOffset;d.push({lo:g-n.doorW-h,hi:g,name:"\u623F\u95E8"})}return d},a=(c,h,m,p,d,g)=>{let x=d==="auto",f=x?c?["right","front","left","back"]:["back","left","right","front"]:[d];for(let u of f){let y=i(u)-h,_=c?y-g:y/2+g,b=r(u,h,m,c),L=v=>b.filter(({lo:M,hi:T})=>v>M+an&&v<T-an),A=_;if(x&&!(u==="back"&&!c&&y<-an)&&(A=[_,0,y,...b.flatMap(M=>[M.lo,M.hi])].filter(M=>M>=-an&&M<=y+an&&!L(M).length).sort((M,T)=>Math.abs(M-_)-Math.abs(T-_))[0],A===void 0))continue;let R=c?"\u623F\u95E8":"\u7A97\u6237",E=(v,M)=>{M>an&&t.layoutWarnings.push(`${R}\u8D85\u51FA\u623F\u95F4${v} ${Math.round(M*1e3)||"\u4E0D\u8DB3 1"} mm`)};if(E(Dn(u)?"\u5DE6\u5899":"\u540E\u6CBF",-A),E(Dn(u)?"\u53F3\u5899":"\u524D\u6CBF",A-y),!x)for(let{name:v}of L(A))t.layoutWarnings.push(`${Ce[u]}${c?"\u623F\u95E8\u5F00\u542F\u8303\u56F4":"\u7A97\u6237"}\u4E0E${v}\u91CD\u53E0`);return Kc(e,u,A,h,m,p)}return null},o=Math.min(n.roomH-n.windowH-.12,Math.max(t.kangH+.22,.95));e.window=a(!1,n.windowW,o,o+n.windowH,n.windowWall,n.windowOffset),e.window||(t.layoutWarnings.push("\u7A97\u6237\u65E0\u6CD5\u81EA\u52A8\u907F\u5F00\u6784\u4EF6\uFF0C\u8BF7\u8C03\u6574\u7A97\u5BBD\u6216\u4F4D\u7F6E"),e.window=Kc(e,"back",(n.roomL-n.windowW)/2,n.windowW,o,o+n.windowH)),e.door=a(!0,n.doorW,0,2,n.doorWall,n.doorOffset),e.door||t.warnings.push("\u623F\u95E8\u65E0\u6CD5\u81EA\u52A8\u907F\u5F00\u6784\u4EF6\uFF0C\u672A\u5E03\u7F6E\u623F\u95E8\u3002\u8BF7\u8C03\u6574\u95E8\u5BBD\u6216\u4F4D\u7F6E\u3002"),!t.stoveOut&&n.stoveFacing==="side"&&t.stoveX0<=an&&t.layoutWarnings.push(`\u7076\u53E3\u7D27\u8D34${e.stoveWallName}\uFF0C\u5F00\u53E3\u53D7\u963B`);let l=(c,h)=>{if(!h)return`${c}\u672A\u5E03\u7F6E`;let m=Dn(h.wall)?"\u53F3":"\u524D",p=Number((i(h.wall)-h.roomStart-h.width).toFixed(3));return`${c}\u5728${Ce[h.wall]}\uFF0C\u8DDD${m}\u7AEF ${p} m`};e.summary=`\u7095\u9760${e.kangWallName} \xB7 \u7076\u5728${n.stoveSide==="right"?"\u53F3":"\u5DE6"}\u7AEF\uFF0C\u7076\u53E3\u671D${e.facingName} \xB7 ${l("\u95E8",e.door)} \xB7 ${l("\u7A97",e.window)}`}var ke={huidong:{name:"\u56DE\u6D1E\u5F0F\uFF08\u5012\u5377\u5E18\uFF09",short:"\u56DE\u6D1E",desc:"\u70DF\u56F1\u4E0E\u7076\u540C\u5728\u4E00\u7AEF\u3002\u70DF\u6C14\u5148\u8FDB\u5916\u4FA7\u70DF\u9053\u8D70\u5230\u7095\u5C3E\uFF0C\u6298\u8FD4\u540E\u4ECE\u9760\u540E\u5899\u7684\u70DF\u9053\u56DE\u5230\u70DF\u56F1\u3002\u70DF\u6C14\u884C\u7A0B\u6700\u957F\u3001\u6362\u70ED\u6700\u5145\u5206\u3001\u7095\u9762\u6700\u5747\u5300\uFF0C\u9002\u5408\u51AC\u5B63\u95F4\u6B47\u70E7\u7095\u3001\u8981\u6C42\u84C4\u70ED\u7684\u60C5\u51B5\u3002"},zhidong:{name:"\u76F4\u6D1E\u5F0F",short:"\u76F4\u6D1E",desc:"\u70DF\u6C14\u7531\u5206\u70DF\u677F\u5206\u914D\u5230\u5404\u6761\u5E73\u884C\u70DF\u9053\uFF0C\u76F4\u884C\u5230\u7095\u5C3E\u6C47\u5408\u540E\u8FDB\u70DF\u56F1\u3002\u5B9E\u9645\u6392\u70DF\u6548\u679C\u548C\u5012\u70DF\u98CE\u9669\u9700\u73B0\u573A\u8BC4\u4F30\u3002"},huadong:{name:"\u82B1\u6D1E\u5F0F",short:"\u82B1\u6D1E",desc:"\u76F4\u6D1E\u5E03\u7F6E\uFF0C\u4F46\u5728\u6BCF\u6761\u70DF\u9053\u5185\u4EA4\u9519\u780C\u6321\u7816\uFF0C\u8BA9\u70DF\u6C14\u86C7\u5F62\u7ED5\u884C\u3002\u6362\u70ED\u9762\u79EF\u6700\u5927\u3001\u84C4\u70ED\u6700\u5F3A\uFF0C\u963B\u529B\u4E5F\u6700\u5927\uFF0C\u9002\u5408\u67F4\u591A\u3001\u80FD\u957F\u65F6\u95F4\u6301\u7EED\u70E7\u7095\u7684\u5BB6\u5EAD\u3002"}},Vn={luodi:{name:"\u843D\u5730\u7095",desc:"\u7095\u6D1E\u5E95\u90E8\u94FA 200~300mm \u5E72\u571F\u6216\u7089\u6E23\u505A\u4FDD\u6E29\u84C4\u70ED\u5C42\uFF0C\u9020\u4EF7\u4F4E\u3001\u84C4\u70ED\u597D\uFF0C\u519C\u6751\u81EA\u5EFA\u623F\u9996\u9009\u3002"},jiakong:{name:"\u67B6\u7A7A\u7095",desc:"\u7095\u5E95\u67B6\u7A7A\uFF0C\u5E95\u90E8\u5411\u5BA4\u5185\u6563\u70ED\uFF0C\u5347\u6E29\u5FEB\u3001\u70ED\u6548\u7387\u9AD8\uFF0C\u4F46\u84C4\u70ED\u8F83\u5F31\u3001\u9020\u4EF7\u7565\u9AD8\u3002"}},Qt={nanfang:{name:"\u5357\u65B9\u6E7F\u51B7\u533A",sub:"\u8D63\u5DDE\u3001\u6E58\u8D63\u3001\u6C5F\u5357\u3001\u95FD\u897F\u5317",heatDays:75,outdoorT:4,outSwing:3,indoorT:14,period:"12 \u6708\u4E2D ~ 2 \u6708\u4E2D",cold:"\u6700\u51B7\u6708\u5E73\u5747 7~9\u2103\uFF0C\u6781\u7AEF\u6700\u4F4E\u53EF\u5230 \u22125\u2103\uFF08\u8D63\u5DDE\u77F3\u57CE 2025-01-12 \u5B9E\u6D4B \u22125.3\u2103\uFF09\uFF1B\u5E74\u964D\u6C34\u91CF 1400~1700mm\uFF0C4\u20146 \u6708\u5360\u5168\u5E74 45% \u4EE5\u4E0A\u3002",focus:["<b>\u6E7F\u51B7\u662F\u4E3B\u8981\u77DB\u76FE\u3002</b>\u7EDD\u5BF9\u6E29\u5EA6\u4E0D\u7B97\u4F4E\uFF0C\u4F46\u6E7F\u5EA6\u9AD8\u3001\u9634\u96E8\u591A\uFF0C\u4F53\u611F\u6E29\u5EA6\u660E\u663E\u504F\u4F4E\u3002\u706B\u7095\u7684<b>\u8F90\u5C04\u53D6\u6696</b>\u5728\u8FD9\u79CD\u6C14\u5019\u4E0B\u6BD4\u7A7A\u8C03\u3001\u7535\u6696\u5668\u66F4\u8212\u670D\u3002","<b>\u91C7\u6696\u671F\u77ED \u2192 \u95F4\u6B47\u8FD0\u884C\u3002</b>\u63A8\u8350\u56DE\u6D1E\u5F0F\uFF08\u5012\u5377\u5E18\uFF09\uFF1A\u70DF\u6C14\u884C\u7A0B\u957F\u3001\u84C4\u70ED\u597D\u3001\u505C\u706B\u540E\u51C9\u5F97\u6162\uFF0C\u6700\u7701\u67F4\u3002","<b>\u9632\u6F6E\u662F\u7B2C\u4E00\u4F4D\u3002</b>\u56DE\u5357\u5929\u3001\u6885\u96E8\u5B63\u5730\u9762\u8FD4\u6F6E\u4E25\u91CD\uFF0C\u7095\u5E95\u5FC5\u987B\u6EE1\u94FA\u9632\u6F6E\u5C42\uFF0C\u4FDD\u6E29\u6750\u6599\u5FC5\u987B\u5E72\u71E5\u3002","<b>\u65E0\u971C\u671F\u957F\u3001\u51BB\u571F\u6D45\u3002</b>\u4E0D\u9700\u8981\u6DF1\u57FA\u7840\uFF0C\u843D\u5730\u7095\u5373\u53EF\u3002","<b>\u6CE8\u610F\u5012\u70DF\u98CE\u9669\u3002</b>\u70DF\u56F1\u51FA\u53E3\u6D41\u901F\u4E3A\u4F30\u7B97\u503C\uFF0C\u5B9E\u9645\u6392\u70DF\u60C5\u51B5\u9700\u73B0\u573A\u590D\u6838\u3002"],offSeason:"\u4E00\u5E74\u6709 9~10 \u4E2A\u6708\u4E0D\u70E7\u7095\uFF0C<b>\u5C01\u7095\u4E0E\u901A\u98CE\u9632\u6F6E\u6BD4\u70E7\u7095\u672C\u8EAB\u66F4\u91CD\u8981</b>\u2014\u2014\u7095\u6D1E\u662F\u7A7A\u8154\uFF0C\u957F\u671F\u5C01\u95ED\u5728\u6E7F\u70ED\u73AF\u5883\u91CC\u5FC5\u7136\u53D1\u9709\u3001\u8FD4\u6F6E\u3002"},jianghuai:{name:"\u6C5F\u6DEE\u8FC7\u6E21\u533A",sub:"\u5408\u80A5\u3001\u5357\u4EAC\u3001\u7696\u5317\u3001\u9102\u5317",heatDays:95,outdoorT:0,outSwing:4,indoorT:15,period:"11 \u6708\u5E95 ~ 3 \u6708\u521D",cold:"\u6700\u51B7\u6708\u5E73\u5747 2~4\u2103\uFF0C\u6781\u7AEF\u6700\u4F4E \u22128\u2103 \u5DE6\u53F3\uFF1B\u51AC\u5B63\u5E72\u6E7F\u4EA4\u66FF\uFF0C\u517C\u987E\u9632\u6F6E\u4E0E\u4FDD\u6E29\u3002",focus:["<b>\u51B7\u70ED\u4E24\u5934\u90FD\u8981\u7BA1\u3002</b>\u91C7\u6696\u671F\u6BD4\u5357\u65B9\u957F\u7EA6 20 \u5929\uFF0C\u4F46\u590F\u5B63\u540C\u6837\u6E7F\u70ED\uFF0C\u5C01\u7095\u9632\u6F6E\u4E0D\u80FD\u7701\u3002","<b>\u63A8\u8350\u56DE\u6D1E\u5F0F\u6216\u82B1\u6D1E\u5F0F\u3002</b>\u91C7\u6696\u671F\u63A5\u8FD1 3 \u4E2A\u6708\uFF0C\u84C4\u70ED\u597D\u7684\u7095\u578B\u66F4\u7701\u67F4\u3002","<b>\u56F4\u62A4\u7ED3\u6784\u6BD4\u706B\u91CF\u66F4\u503C\u94B1\u3002</b>\u5148\u628A\u540A\u9876\u4FDD\u6E29\u505A\u4E0A\uFF0C\u6BD4\u52A0\u5927\u6BCF\u6B21\u6295\u6599\u91CF\u5212\u7B97\u5F97\u591A\u3002"],offSeason:"\u6625\u79CB\u4E24\u5B63\u5404 2~3 \u4E2A\u6708\u4E0D\u70E7\u7095\uFF0C\u590F\u5B63\u5FC5\u987B\u901A\u98CE\u9632\u6F6E\uFF1B\u51AC\u5B63\u53EF\u8FDE\u7EED\u70E7\uFF0C\u84C4\u70ED\u5C42\u53EF\u4EE5\u8584\u4E00\u70B9\u3002"},huabei:{name:"\u5317\u65B9\u5BD2\u51B7\u533A",sub:"\u534E\u5317\u3001\u5173\u4E2D\u3001\u9C81\u897F\u5317",heatDays:135,outdoorT:-10,outSwing:6,indoorT:16,period:"11 \u6708\u4E2D ~ 3 \u6708\u4E2D",cold:"\u6700\u51B7\u6708\u5E73\u5747 \u22125~\u22121\u2103\uFF0C\u6781\u7AEF\u6700\u4F4E \u221218\u2103 \u5DE6\u53F3\uFF1B\u7A7A\u6C14\u5E72\u71E5\u3001\u96E8\u96EA\u5C11\u3002",focus:["<b>\u91C7\u6696\u671F\u8F83\u957F\u3002</b>\u6295\u6599\u9891\u7387\u548C\u65F6\u957F\u53EA\u7528\u4E8E\u6BD4\u8F83\u6A21\u62DF\u7ED3\u679C\uFF0C\u5B9E\u9645\u8FD0\u884C\u9700\u9075\u5FAA\u73B0\u573A\u65B9\u6848\u3002","<b>\u5E72\u71E5\u5C11\u96E8\uFF0C\u9632\u6F6E\u538B\u529B\u5C0F\u3002</b>\u9632\u6F6E\u5C42\u4ECD\u8981\u505A\uFF08\u9632\u6B62\u5730\u9762\u8FD4\u6F6E\uFF09\uFF0C\u4F46\u4E0D\u5FC5\u6309\u5357\u65B9\u6807\u51C6\u52A0\u539A\u3002","<b>\u4FDD\u6E29\u5C42\u53EF\u4EE5\u8584\u4E00\u4E9B\u3002</b>\u84C4\u70ED\u6BD4\u4FDD\u6E29\u66F4\u91CD\u8981\uFF0C\u843D\u5730\u7095 150~200mm \u5E72\u571F\u5373\u53EF\u3002","<b>\u70DF\u56F1\u8981\u4FDD\u6E29\u3002</b>\u5BA4\u5916\u6BB5\u70DF\u56F1\u7ED3\u9732\u7ED3\u971C\u4F1A\u8150\u8680\uFF0C\u5185\u58C1\u8981\u52FE\u7F1D\u5BC6\u5B9E\u3002"],offSeason:"4~10 \u6708\u4E0D\u70E7\u7095\uFF0C\u6C14\u5019\u5E72\u71E5\uFF0C<b>\u91CD\u70B9\u662F\u9632\u5C18\u3001\u9632\u9E1F\u7B51\u5DE2\u3001\u70DF\u56F1\u9632\u96E8</b>\uFF0C\u800C\u4E0D\u662F\u9632\u6F6E\u3002"},dongbei:{name:"\u4E1C\u5317\u4E25\u5BD2\u533A",sub:"\u8FBD\u5B81\u3001\u5409\u6797\u3001\u9ED1\u9F99\u6C5F",heatDays:180,outdoorT:-22,outSwing:8,indoorT:18,period:"10 \u6708\u4E2D ~ 4 \u6708\u4E2D",cold:"\u6700\u51B7\u6708\u5E73\u5747 \u221218~\u221210\u2103\uFF0C\u6781\u7AEF\u6700\u4F4E \u221230\u2103 \u4EE5\u4E0B\uFF1B\u91C7\u6696\u671F\u957F\u8FBE\u534A\u5E74\u3002",focus:["<b>\u8FD9\u662F\u706B\u7095\u7684\u8001\u5BB6\u3002</b>\u7095\u662F\u4E3B\u91C7\u6696\u8BBE\u5907\u800C\u975E\u8865\u5145\uFF0C\u84C4\u70ED\u5C42\u8981\u539A\uFF08250~300mm\uFF09\uFF0C\u7095\u9762\u677F\u914D\u7B4B\u8981\u8DB3\u3002","<b>\u6CE8\u610F\u51AC\u5B63\u901A\u98CE\u3002</b>\u52FF\u56E0\u5BA4\u5916\u5BD2\u51B7\u963B\u788D\u8FDB\u98CE\u6216\u6392\u70DF\u3002","<b>\u70DF\u56F1\u5FC5\u987B\u4FDD\u6E29\u3002</b>\u4E25\u5BD2\u5730\u533A\u70DF\u56F1\u5916\u58C1\u7ED3\u971C\u3001\u7ED3\u7126\u5F88\u5E38\u89C1\uFF0C\u5BA4\u5916\u6BB5\u5EFA\u8BAE\u505A\u4FDD\u6E29\u6216\u7528\u53CC\u5C42\u70DF\u9053\u3002","<b>\u51BB\u571F\u6DF1\u3002</b>\u843D\u5730\u7095\u7684\u5730\u9762\u5FC5\u987B\u505A\u5728\u51BB\u571F\u7EBF\u4EE5\u4E0B\u6216\u505A\u9632\u51BB\u80C0\u5904\u7406\u3002"],offSeason:"5~9 \u6708\u4E0D\u70E7\u7095\uFF0C\u6C14\u5019\u5E72\u71E5\u51C9\u723D\uFF0C<b>\u5C01\u7095\u4EE5\u9632\u5C18\u3001\u9632\u866B\u9F20\u3001\u9632\u96E8\u4E3A\u4E3B</b>\uFF1B\u505C\u706B\u540E\u8981\u5F7B\u5E95\u6E05\u7070\uFF0C\u9632\u6B62\u6B8B\u7070\u5438\u6F6E\u677F\u7ED3\u3002"}},Se={winter:{name:"\u51AC\u5B63 \xB7 \u91C7\u6696\u5B63",tag:"\u70E7\u7095",color:"#c2410c",headline:"\u70E7\u7095\u3001\u7761\u7095\u3001\u63A7\u6E29",sleep:["<b>\u5148\u786E\u8BA4\u71C3\u6599\u5B8C\u5168\u71C3\u5C3D\u3002</b>\u6CA1\u6709\u660E\u706B\u65F6\uFF0C\u4F59\u70EC\u4ECD\u53EF\u80FD\u4EA7\u751F\u4E00\u6C27\u5316\u78B3\uFF08CO\uFF09\u3002\u6709\u4F59\u706B\u6216\u65E0\u6CD5\u786E\u8BA4\u65F6\uFF0C\u4E0D\u8981\u5165\u7761\uFF0C\u4E0D\u8981\u4E3A\u4FDD\u6E29\u9650\u5236\u6392\u70DF\u3002","<b>\u4FDD\u6301\u901A\u98CE\u548C\u6392\u70DF\u7545\u901A\u3002</b>\u8BF7\u4E13\u4E1A\u4EBA\u5458\u73B0\u573A\u6838\u5B9E\u8FDB\u98CE\u3001\u6392\u70DF\u548C\u70DF\u9053\u6C14\u5BC6\u6027\u3002\u53EA\u7559\u7A97\u7F1D\u65E0\u6CD5\u4FDD\u8BC1\u901A\u98CE\u91CF\u3002","<b>\u5B89\u88C5\u5E76\u7EF4\u62A4 CO \u62A5\u8B66\u5668\u3002</b>\u6309\u4EA7\u54C1\u8BF4\u660E\u548C\u5F53\u5730\u8981\u6C42\u786E\u5B9A\u4F4D\u7F6E\u3001\u6D4B\u8BD5\u548C\u66F4\u6362\u3002CO \u65E0\u8272\u65E0\u5473\uFF0C\u6CA1\u95FB\u5230\u70DF\u5473\u6216\u62A5\u8B66\u5668\u672A\u54CD\u90FD\u4E0D\u80FD\u6392\u9664\u5371\u9669\u3002","<b>\u62A5\u8B66\u6216\u6000\u7591\u4E2D\u6BD2\u65F6\uFF0C\u7ACB\u5373\u64A4\u5230\u5BA4\u5916\u7A7A\u6C14\u65B0\u9C9C\u5904\u3002</b>\u4ECE\u5BA4\u5916\u547C\u53EB\u6551\u63F4\uFF0C\u7591\u4F3C\u4E2D\u6BD2\u8BF7\u62E8\u6253 120\u3002\u672A\u7ECF\u6551\u63F4\u4EBA\u5458\u786E\u8BA4\u5B89\u5168\uFF0C\u4E0D\u8981\u8FD4\u56DE\u3002","\u7559\u610F\u88AB\u8925\u4E0B\u7684\u5B9E\u9645\u6E29\u5EA6\uFF0C\u907F\u514D\u957F\u65F6\u95F4\u63A5\u89E6\u8FC7\u70ED\u7684\u7095\u9762\u3002"],temp:[["30~45\u2103","\u8212\u9002\u533A\uFF0C\u88AB\u8925\u4E0B\u4F53\u611F\u521A\u597D"],["45~50\u2103","\u504F\u70ED\uFF0C\u8925\u5B50\u52A0\u539A\u5230 8~10cm"],[">55\u2103","\u8FC7\u70EB\uFF0C\u5FC5\u987B\u51CF\u706B\u6216\u52A0\u8925\u5B50"],["<25\u2103","\u504F\u51C9\uFF0C\u52FF\u9760\u9650\u5236\u6392\u70DF\u4FDD\u6E29"]],doList:["\u8BF7\u4E13\u4E1A\u4EBA\u5458\u5B9A\u671F\u68C0\u67E5\u7076\u5177\u3001\u70DF\u56F1\u548C\u70DF\u9053\uFF0C\u53CA\u65F6\u5904\u7406\u5835\u585E\u3001\u7834\u635F\u548C\u63A5\u7F1D\u677E\u52A8\u3002","\u53D1\u73B0\u6F0F\u70DF\u3001\u5012\u70DF\u6216\u6392\u70DF\u5F02\u5E38\u65F6\uFF0C\u505C\u6B62\u4F7F\u7528\uFF0C\u64A4\u5230\u5BA4\u5916\u5E76\u6C42\u52A9\u3002\u7ECF\u4E13\u4E1A\u4EBA\u5458\u68C0\u67E5\u5904\u7406\u540E\u518D\u4F7F\u7528\u3002","\u4F7F\u7528\u524D\u6838\u5B9E\u8BBE\u5907\u9002\u7528\u7684\u71C3\u6599\u3002\u6295\u6599\u91CF\u548C\u71C3\u70E7\u65F6\u957F\u53EA\u7528\u4E8E\u6A21\u62DF\u3002"],dont:["\u4E3A\u4FDD\u6E29\u95F7\u706B\u8FC7\u591C\u6216\u963B\u788D\u6392\u70DF\u3002","\u4EC5\u51ED\u706B\u7130\u7184\u706D\u3001\u95FB\u4E0D\u5230\u70DF\u5473\u6216\u62A5\u8B66\u5668\u672A\u54CD\u5224\u65AD\u5B89\u5168\u3002","\u7528\u62A5\u8B66\u5668\u4EE3\u66FF\u65E5\u5E38\u901A\u98CE\u548C\u70DF\u9053\u68C0\u67E5\u3002"]},spring:{name:"\u6625\u5B63 \xB7 \u505C\u706B\u5C01\u7095",tag:"\u5C01\u7095",color:"#7a8b99",headline:"\u505C\u7528\u524D\u786E\u8BA4\u65E0\u4F59\u706B\uFF0C\u68C0\u67E5\u79EF\u7070\u548C\u9632\u6F6E\u63AA\u65BD",when:"\u91C7\u6696\u5B63\u7ED3\u675F\u3001\u51C6\u5907\u957F\u671F\u505C\u7528\u65F6",doList:["<b>\u5148\u786E\u8BA4\u71C3\u6599\u5B8C\u5168\u71C3\u5C3D\u3001\u8BBE\u5907\u5F7B\u5E95\u51B7\u5374\u3002</b>\u65E0\u6CD5\u786E\u8BA4\u65F6\u4E0D\u8981\u6E05\u7070\u6216\u5C01\u95ED\u70DF\u9053\uFF0C\u8BF7\u4E13\u4E1A\u4EBA\u5458\u68C0\u67E5\u3002","\u6309\u7EF4\u62A4\u65B9\u6848\u6E05\u7406\u7076\u819B\u3001\u7095\u6D1E\u548C\u70DF\u56F1\u7684\u79EF\u7070\uFF0C\u68C0\u67E5\u63A5\u7F1D\u3001\u88C2\u7EB9\u53CA\u9632\u96E8\u8BBE\u65BD\u3002","\u8BF7\u4E13\u4E1A\u4EBA\u5458\u6839\u636E\u70DF\u9053\u7ED3\u6784\u548C\u73B0\u573A\u901A\u98CE\u6761\u4EF6\u786E\u5B9A\u505C\u7528\u671F\u95F4\u63D2\u677F\u3001\u6E05\u626B\u53E3\u548C\u901A\u98CE\u53E3\u7684\u72B6\u6001\u3002","\u6E05\u7406\u7095\u9762\uFF0C\u4FDD\u6301\u5E72\u71E5\uFF0C\u68C0\u67E5\u662F\u5426\u6709\u79EF\u6C34\u6216\u8FD4\u6F6E\u3002"],dont:["\u628A\u6BCF\u5929\u505C\u706B\u5F53\u4F5C\u957F\u671F\u505C\u7528\uFF0C\u672A\u786E\u8BA4\u65E0\u4F59\u706B\u5C31\u5C01\u95ED\u70DF\u9053\u3002","\u53EA\u6309\u5B63\u8282\u6216\u56FA\u5B9A\u5929\u6570\u5224\u65AD\u8BBE\u5907\u5DF2\u51B7\u5374\u3002"]},summer:{name:"\u590F\u5B63 \xB7 \u9694\u70ED\u9632\u6F6E",tag:"\u9694\u70ED",color:"#1a6fb4",headline:"\u957F\u671F\u505C\u7528\u65F6\u68C0\u67E5\u901A\u98CE\u4E0E\u9632\u6F6E",when:"\u505C\u7528\u671F\u95F4\uFF0C\u5C24\u5176\u662F\u6F6E\u6E7F\u591A\u96E8\u7684\u65F6\u6BB5",core:"\u84DD\u8272\u6C14\u6D41\u4EC5\u793A\u610F\u53EF\u80FD\u7684\u901A\u98CE\u8DEF\u5F84\u3002\u5B9E\u9645\u6C14\u6D41\u65B9\u5411\u548C\u901A\u98CE\u91CF\u53D6\u51B3\u4E8E\u73B0\u573A\u6761\u4EF6\u3002",doList:["<b>\u786E\u8BA4\u8BBE\u5907\u5DF2\u5B8C\u5168\u505C\u7528\u3002</b>\u6309\u73B0\u573A\u7EF4\u62A4\u65B9\u6848\u68C0\u67E5\u901A\u98CE\u3001\u9632\u96E8\u548C\u9632\u6F6E\u63AA\u65BD\u3002\u7076\u5177\u4ECD\u5728\u4F7F\u7528\u65F6\uFF0C\u4E0D\u80FD\u5957\u7528\u505C\u7528\u65B9\u6848\u3002","<b>\u7095\u9762\u94FA\u7AF9\u51C9\u5E2D\u3002</b>\u7AF9\u5E2D\u67B6\u7A7A\u900F\u6C14\uFF0C\u662F\u5357\u65B9\u590F\u5929\u7761\u7095\u7684\u6807\u914D\uFF1B\u4E0D\u8981\u94FA\u5851\u6599\u5E03\u6216\u4E0D\u900F\u6C14\u7684\u57AB\u5B50\u3002",'<b>\u590F\u5929\u53EF\u4EE5\u7EE7\u7EED\u7761\u7095\u3002</b>\u7816\u77F3\u84C4\u70ED + \u7095\u6D1E\u901A\u98CE\uFF0C\u7095\u9762\u6BD4\u6728\u5E8A\u3001\u677F\u5E8A\u51C9\u5FEB\uFF0C\u662F\u5357\u65B9"\u590F\u5929\u7761\u7095"\u7684\u4F20\u7EDF\u505A\u6CD5\u3002',"<b>\u6885\u96E8\u5B63\u6BCF\u6708\u67E5\u4E00\u6B21\u7095\u9762\u3002</b>\u6478\u4E00\u6478\u6709\u6CA1\u6709\u8FD4\u6F6E\u3001\u95FB\u4E00\u95FB\u6709\u6CA1\u6709\u9709\u5473\uFF1B\u53D1\u73B0\u9709\u70B9\u7528\u9152\u7CBE\u64E6\u51C0\u5E76\u52A0\u5F3A\u901A\u98CE\u3002","<b>\u7095\u4E0A\u4E0D\u8981\u5806\u6742\u7269\u3002</b>\u8863\u67DC\u3001\u7EB8\u7BB1\u538B\u5728\u7095\u9762\u4E0A\u4F1A\u6321\u4F4F\u901A\u98CE\uFF0C\u4E5F\u5BB9\u6613\u53D1\u9709\u3002","\u5BA4\u5916\u7076\u8FD8\u8981\u68C0\u67E5\u7076\u95F4\u7684\u901A\u98CE\u3001\u9632\u96E8\u548C\u6392\u6C34\u60C5\u51B5\u3002"],dont:["\u6309\u52A8\u753B\u81EA\u884C\u8C03\u6574\u63D2\u677F\u6216\u6253\u5F00\u70DF\u9053\u68C0\u4FEE\u53E3\u3002","\u5728\u7095\u9762\u4E0A\u94FA\u5851\u6599\u5E03\u3001\u6A61\u80F6\u57AB\u9694\u6F6E\u2014\u2014\u6F6E\u6C14\u6563\u4E0D\u6389\uFF0C\u53CD\u800C\u5168\u90E8\u51DD\u7ED3\u5728\u57AB\u5B50\u4E0B\u9762\u3002","\u5F80\u7095\u6D1E\u91CC\u55B7\u6740\u866B\u5242\u6216\u653E\u6A1F\u8111\u4E38\u2014\u2014\u590F\u5B63\u70E7\u7095\u65F6\u6B8B\u7559\u7269\u4F1A\u968F\u70DF\u6C14\u8FDB\u5C4B\u3002"]},autumn:{name:"\u79CB\u5B63 \xB7 \u5F00\u7095\u51C6\u5907",tag:"\u5F00\u7095",color:"#c0843c",headline:"\u91CD\u65B0\u542F\u7528\u524D\u68C0\u67E5\u70DF\u9053\u548C\u901A\u98CE",when:"\u957F\u671F\u505C\u7528\u540E\u3001\u91CD\u65B0\u542F\u7528\u524D",doList:["<b>\u8BF7\u4E13\u4E1A\u4EBA\u5458\u68C0\u67E5\u6392\u70DF\u7CFB\u7EDF\u3002</b>\u91CD\u70B9\u6392\u67E5\u7095\u6D1E\u548C\u70DF\u56F1\u5185\u7684\u79EF\u7070\u3001\u6742\u7269\u3001\u9E1F\u5DE2\u53CA\u63A5\u7F1D\u677E\u52A8\u3002","\u7531\u4E13\u4E1A\u4EBA\u5458\u5904\u7406\u88C2\u7F1D\u548C\u635F\u574F\u90E8\u4EF6\uFF0C\u5E76\u590D\u6838\u6C14\u5BC6\u6027\u3001\u8FDB\u98CE\u3001\u6392\u70DF\u548C\u9632\u5012\u704C\u63AA\u65BD\u3002","\u6309\u4EA7\u54C1\u8BF4\u660E\u68C0\u67E5 CO \u62A5\u8B66\u5668\u7684\u5B89\u88C5\u4F4D\u7F6E\u3001\u4F9B\u7535\u3001\u6D4B\u8BD5\u7ED3\u679C\u548C\u4F7F\u7528\u671F\u9650\u3002","\u7531\u4E13\u4E1A\u4EBA\u5458\u6309\u73B0\u573A\u6761\u4EF6\u5B89\u6392\u70D8\u5E72\u548C\u8C03\u8BD5\uFF0C\u786E\u8BA4\u53EF\u4EE5\u4F7F\u7528\u540E\u518D\u542F\u7528\u3002"],dont:["\u81EA\u884C\u5C01\u5835\u6392\u70DF\u53E3\u8BD5\u70DF\u3002","\u4EC5\u51ED\u8089\u773C\u89C2\u5BDF\u6216\u62A5\u8B66\u5668\u81EA\u68C0\u7ED3\u679C\u5224\u65AD\u6392\u70DF\u6B63\u5E38\u3002"]}},bn=.24,Rr={in:{name:"\u5BA4\u5185\u7076",desc:"\u7076\u53F0\u4F4D\u4E8E\u5367\u5BA4\u5185\uFF0C\u6A21\u578B\u5C06\u7076\u4F53\u6563\u70ED\u8BA1\u5165\u623F\u95F4\u3002\u660E\u706B\u3001\u70DF\u5C18\u548C\u4E00\u6C27\u5316\u78B3\u98CE\u9669\u9700\u73B0\u573A\u8BC4\u4F30\uFF0C\u8BF7\u4E13\u4E1A\u4EBA\u5458\u6838\u5B9E\u8BE5\u5E03\u7F6E\u662F\u5426\u9002\u7528\u3002"},out:{name:"\u5BA4\u5916\u7076\uFF08\u7076\u5728\u5899\u5916\uFF09",desc:"\u7076\u53F0\u4F4D\u4E8E\u5367\u5BA4\u5916\uFF0C\u6A21\u578B\u4E0D\u8BA1\u7076\u4F53\u5411\u5367\u5BA4\u6563\u70ED\u3002\u7A7F\u5899\u70DF\u9053\u53CA\u63A5\u7F1D\u4ECD\u53EF\u80FD\u6F0F\u70DF\uFF0C\u8BF7\u4E13\u4E1A\u4EBA\u5458\u590D\u6838\u901A\u98CE\u3001\u6392\u70DF\u548C\u6C14\u5BC6\u6027\u3002"}},en={wood:{name:"\u6728\u67F4\uFF08\u677E\u67F4/\u6742\u6728\uFF09",hv:15,vg:8,pot:.3,stove:.12,ash:.02,note:"\u6797\u533A\u677E\u67F4\u3001\u6742\u6728\u6613\u5F97\uFF0C\u70ED\u503C\u7EA6 15 MJ/kg\uFF0C\u71C3\u70E7\u5FEB\u3001\u706B\u529B\u731B\uFF0C\u9700\u6CE8\u610F\u6DFB\u67F4\u8282\u594F\u3002"},coal:{name:"\u8702\u7A9D\u7164 / \u578B\u7164",hv:20,vg:6.8,pot:.3,stove:.12,ash:.08,note:"\u706B\u529B\u7A33\u3001\u71C3\u70E7\u65F6\u95F4\u957F\u3001\u70DF\u6C14\u91CF\u8F83\u5C0F\uFF0C\u4F46\u70DF\u5C18\u548C\u4E8C\u6C27\u5316\u786B\u8F83\u591A\uFF0C\u5FC5\u987B\u4FDD\u8BC1\u70DF\u9053\u5BC6\u95ED\u3002"},charcoal:{name:"\u673A\u5236\u6728\u70AD",hv:30,vg:6.6,pot:.3,stove:.12,ash:.03,note:"\u6728\u70AD\u71C3\u70E7\u53EF\u80FD\u4EA7\u751F\u4E00\u6C27\u5316\u78B3\u3002\u6B64\u9009\u9879\u4EC5\u4F9B\u6A21\u62DF\uFF0C\u5207\u52FF\u5728\u5BA4\u5185\u70E7\u6728\u70AD\u3002"}},Zs={wood:.5,coal:.9,charcoal:2.2},ai={tile:{name:"\u94FA\u5730\u7816\uFF08600\xD7600\uFF09",price:22,unit:"m\xB2"},vinyl:{name:"\u5730\u677F\u9769 / \u7095\u9769",price:18,unit:"m\xB2"},cement:{name:"\u6C34\u6CE5\u538B\u5149\u62B9\u9762",price:6,unit:"m\xB2"},mat:{name:"\u7AF9\u7095\u5E2D",price:25,unit:"m\xB2"}},$n={brick:.4,cement:.4,sand:155,gravel:105,steel:3.45,slag:80,film:3,formwork:35.67,wood:1051,precast:50,labor:300,labor2:220,misc:550,alarm:130,rainCap:80,birdMesh:25,damper:60,grate:60,cleanDoor:40,pot:120,flashing:150,fibre:12,lintel:45,shelter:320,summerMat:25,bedding:90,transport:0,stoveDoor:null,ashDoor:null,ventCover:null,...Object.fromEntries(Object.entries(ai).map(([n,t])=>["finish_"+n,t.price]))},xn={climate:"nanfang",roomL:3.6,roomW:3.3,roomH:2.8,windowW:1.5,windowH:1.2,...sa,outdoorT:4,outSwing:3,indoorT:14,ach:.5,envelope:"raw",autoKang:!1,kangL:2.4,kangW:1.8,type:"luodi",insT:.2,flueH:.25,slabT:.1,plasterT:.03,finishT:.01,wallT:.24,partT:.12,flueType:"huidong",slabType:"cast",finish:"tile",stovePos:"in",stoveL:.9,stoveW:.9,inW:.24,inH:.2,inTopGap:.08,outW:.2,outH:.17,slope:.006,chimIn:.13,chimH:4.2,fuel:"wood",feedKg:10,burnH:3,burns:2,surfT:35,prices:{...$n},optionalItems:{summerMat:!0,bedding:!0}},gn=1e-9,eh=.24*.115*.053+.01*(.24*.053+.115*.053+.24*.115);function lf(n,t,e){let i=e.flatMap(o=>[o.z0,o.z1]).filter(o=>n<o&&o<t),s=[n,...i.sort((o,l)=>o-l),t],r=0,a=null;for(let o=1;o<s.length;o++){let l=s[o]-s[o-1],c=(s[o]+s[o-1])/2;l>Math.max(r,gn)&&!e.some(h=>h.z0<=c&&c<=h.z1)&&(r=l,a=c)}return a}function Ki(n){let t={...sa,...n},e=Jc(t),i={...t,roomL:e.roomL,roomW:e.roomW},s={warnings:[],layout:e},r=mt=>s.warnings.push(mt),a=i.wallT,o=i.partT,l=i.type==="luodi",c=l?.03:0,h=l?0:.1,m=l?0:.1;s.dampT=c,s.airGap=h,s.baseSlabT=m,s.insT=i.insT,s.yIns0=c+h+m,s.yFloor=s.yIns0+i.insT,s.slabBottom=s.yFloor+i.flueH,s.slabTop=s.slabBottom+i.slabT,s.kangH=s.slabTop+i.plasterT+i.finishT,s.stoveH=s.kangH-.15,s.inTop=s.slabBottom-i.inTopGap,s.inBot=s.inTop-i.inH,s.grateY=Math.max(.06,s.inBot-.02),s.ashDepth=s.grateY,s.fireboxTop=s.stoveH-.06,s.fireboxH=s.fireboxTop-s.grateY,s.outTop=s.slabBottom-.05,s.outBot=s.outTop-i.outH,s.inBot<.08-gn&&r(`\u8FDB\u706B\u53E3\u5E95\u6807\u9AD8\u4EC5 ${(s.inBot*1e3).toFixed(0)}mm\uFF0C\u4F4E\u4E8E\u6A21\u578B\u53C2\u8003\u503C 80mm\u3002\u8BF7\u590D\u6838\u8FDB\u706B\u53E3\u53CA\u7070\u5751\u5C3A\u5BF8\u3002`),s.fireboxH<.18-gn&&r(`\u7076\u819B\u51C0\u9AD8\u4EC5 ${(s.fireboxH*1e3).toFixed(0)}mm\uFF0C\u4F4E\u4E8E\u6A21\u578B\u53C2\u8003\u503C 180mm\u3002\u8BF7\u590D\u6838\u7076\u53F0\u548C\u7089\u7BE6\u6807\u9AD8\u3002`),(i.inTopGap<.05||i.inTopGap>.1)&&r(`\u8FDB\u706B\u53E3\u4E0A\u6A90\u8DDD\u7095\u9762\u677F\u5E95 ${(i.inTopGap*1e3).toFixed(0)}mm\uFF0C\u89C4\u8303\u8981\u6C42 50~100mm\u3002`);let p=i.chimIn+.21;s.chimOuter=p;let d=i.flueType==="huidong";s.chimLeft=d;let g=i.stovePos==="out",x=bn;s.stoveOut=g,s.roomWallT=x;let f=g&&d;s.chimOutside=f;let u=g?0:Math.max(i.stoveL,d?p:0),y=d?0:p,_=i.kangL;i.autoKang&&(_=i.roomL-u-y,_=Math.max(1.4,Math.min(4.2,_)),i.roomL-u-y<1.4-gn&&r(`\u623F\u95F4\u957F ${i.roomL}m \u6263\u9664\u7076\u53F0\u548C\u70DF\u56F1\u540E\uFF0C\u7095\u957F\u53EA\u5269 ${(i.roomL-u-y).toFixed(2)}m\uFF0C\u5DF2\u6309 1.4m \u53D6\u503C\u3002\u5EFA\u8BAE\u52A0\u5927\u623F\u95F4\u6216\u7F29\u5C0F\u7076\u53F0\u3002`)),s.kangL=_,s.kangW=i.kangW,i.kangW>i.roomW-.6+gn&&r(`\u7095\u5BBD ${i.kangW}m \u8FC7\u5927\uFF0C\u623F\u95F4\u8FDB\u6DF1\u4EC5 ${i.roomW}m\uFF0C\u7095\u524D\u6D3B\u52A8\u7A7A\u95F4\u4E0D\u8DB3 0.6m\u3002`),i.kangW<1.2&&r(`\u7095\u5BBD ${i.kangW}m \u504F\u5C0F\uFF0C\u70DF\u9053\u6392\u5E03\u56F0\u96BE\uFF0C\u5EFA\u8BAE\u4E0D\u5C0F\u4E8E 1.5m\u3002`);let b=u+_+y;s.kangX0=g?0:u+Math.max(0,(i.roomL-b)/2),s.kangX1=s.kangX0+_,s.kangZ0=0,s.kangZ1=i.kangW,g&&!i.autoKang&&s.kangX1+y<i.roomL-.05&&r(`\u5BA4\u5916\u7076\u6A21\u578B\u4E2D\u7095\u4F53\u8D34\u8FD1${e.stoveWallName}\uFF0C\u53E6\u4E00\u7AEF\u8DDD${Ce[e.walls.right]}\u8FD8\u6709 ${(i.roomL-y-s.kangX1).toFixed(2)}m\u3002\u53EF\u52FE\u9009\u201C\u7095\u957F\u81EA\u52A8\u9002\u914D\u623F\u95F4\u201D\u3002`),s.inX0=s.kangX0+a,s.inX1=s.kangX1-a,s.inZ0=0,s.inZ1=i.kangW-a,s.inL=s.inX1-s.inX0,s.inW=s.inZ1-s.inZ0,s.slope=i.slope,s.rise1=s.slope*Math.max(.5,s.inL),s.riseTotal=i.flueType==="huidong"?s.rise1*2:s.rise1,s.yFlueMax=s.yFloor+s.riseTotal,s.slope<.005&&r(`\u70DF\u9053\u5761\u5EA6 ${(s.slope*1e3).toFixed(1)}\u2030\uFF0C\u89C4\u8303\u8981\u6C42\u4E0D\u5C0F\u4E8E 5\u2030\u3002`),s.outBot<s.yFlueMax-gn&&r(`\u51FA\u70DF\u53E3\u5E95\u6807\u9AD8 ${(s.outBot*1e3).toFixed(0)}mm \u4F4E\u4E8E\u70DF\u9053\u6700\u9AD8\u5E95\u9762 ${(s.yFlueMax*1e3).toFixed(0)}mm\uFF0C\u4F1A\u5F62\u6210\u5012\u5761\u79EF\u7070\u3002\u5EFA\u8BAE\u51CF\u5C0F\u51FA\u70DF\u53E3\u9AD8\u5EA6\u6216\u52A0\u5927\u70DF\u9053\u9AD8\u5EA6\u3002`);let A=i.flueType==="huidong"?[2,4,6]:[2,3,4,5,6],R=null;for(let mt of A){let Ot=(s.inW-(mt-1)*o)/mt;if(Ot<.15||Ot>.42)continue;let qt=Math.abs(Ot-.24);(!R||qt<R.score)&&(R={n:mt,w:Ot,score:qt})}R||(R={n:2,w:(s.inW-o)/2,score:99},r(`\u7095\u5BBD ${i.kangW}m \u4E0B\u65E0\u6CD5\u6392\u5E03\u51FA\u5BBD\u5EA6\u5408\u7406\u7684\u70DF\u9053\uFF0815~42cm\uFF09\uFF0C\u5DF2\u6309 2 \u6761\u70DF\u9053\u5904\u7406\uFF0C\u8BF7\u68C0\u67E5\u7095\u5BBD\u3002`)),s.nCh=R.n,s.chW=R.w,s.channels=[];for(let mt=0;mt<s.nCh;mt++){let Ot=mt*(s.chW+o);s.channels.push({i:mt,z0:Ot,z1:Ot+s.chW,zc:Ot+s.chW/2,baffles:[]})}s.parts=[];for(let mt=0;mt<s.nCh-1;mt++)s.parts.push(s.channels[mt].z1+o/2);let E=.24,v=.24;s.headT=E,s.mergeT=v,s.xA=s.inX0+E,s.xB=s.inX1-v,s.partLen=s.xB-s.xA;let M=s.nCh/2,T;if(i.flueType==="huidong"){let mt=s.channels[M],Ot=s.channels[s.nCh-1];T=(mt.z0+Ot.z1)/2}else T=s.inW/2;let U=T-i.stoveW/2,I=d?p:0;U<I&&(U=I,T=U+i.stoveW/2);let F=U+i.stoveW;F>i.roomW-.5&&(F=i.roomW-.5,U=Math.max(I,F-i.stoveW),T=U+i.stoveW/2,r(`\u7076\u53F0\u8D85\u51FA\u623F\u95F4\u6D3B\u52A8\u533A\uFF0C\u5DF2\u6536\u81F3 z=${U.toFixed(2)}~${F.toFixed(2)}m\u3002`)),s.stoveX1=g?-x:s.kangX0,s.stoveX0=s.stoveX1-i.stoveL,s.stoveZ0=U,s.stoveZ1=F,s.inZ=T,s.portZ0=T-i.inW/2,s.portZ1=T+i.inW/2,s.throatX0=s.stoveX1,s.throatX1=s.inX0,s.throatLen=s.throatX1-s.throatX0,s.outZ=Math.min(p/2,.18),s.outZ0=s.outZ-i.outW/2,s.outZ1=s.outZ+i.outW/2,i.outW>p-.04+gn&&r(`\u51FA\u70DF\u53E3\u5BBD ${i.outW}m \u8D85\u8FC7\u6A21\u578B\u53EF\u7528\u5BBD\u5EA6 ${(p-.04).toFixed(2)}m\u3002`),s.outBot<.1-gn&&r(`\u51FA\u70DF\u53E3\u5E95\u6807\u9AD8\u4EC5 ${(s.outBot*1e3).toFixed(0)}mm\uFF0C\u8FC7\u4F4E\u6613\u79EF\u7070\uFF0C\u5EFA\u8BAE \u2265100mm\u3002`),f?(s.chimX0=-(x+p),s.chimX1=-x):d?(s.chimX0=s.kangX0-p,s.chimX1=s.kangX0):(s.chimX0=s.kangX1,s.chimX1=s.kangX1+p),s.chimZ0=0,s.chimZ1=p;let D=(s.chimX0+s.chimX1)/2,z=(s.chimZ0+s.chimZ1)/2;s.chimOutlet=[D,i.chimH,z],s.layoutWarnings=[];let $=(mt,Ot,qt)=>{if(!(qt>gn))return"";let jt=Math.round(qt*1e3),Me=`${mt}${Ot} ${jt||"\u4E0D\u8DB3 1"} mm`;return s.layoutWarnings.push(Me),Me},O=(mt,Ot,qt,jt,Me,_e)=>{let he=Te=>"\u8D85\u51FA\u623F\u95F4"+{...Ce,back:"\u540E\u6CBF",front:"\u524D\u6CBF"}[e.walls[Te]];_e?$(mt,"\u4FB5\u5165\u623F\u95F4"+e.stoveWallName,qt+x):$(mt,he("left"),-Ot);let re=_e?"":$(mt,he("right"),qt-i.roomL);$(mt,he("back"),-jt);let le=$(mt,he("front"),Me-i.roomW);return{right:re,front:le}},q=O("\u7095\u4F53",s.kangX0,s.kangX1,s.kangZ0,s.kangZ1,!1);O("\u7076\u53F0",s.stoveX0,s.stoveX1,s.stoveZ0,s.stoveZ1,g);let ot=O("\u70DF\u56F1\u5916\u58C1",s.chimX0,s.chimX1,s.chimZ0,s.chimZ1,f);th(t,s),s.warnings.push(...s.layoutWarnings),g&&s.stoveX0<-(x+2.4)&&r(`\u7076\u53F0\u79BB\u623F\u95F4\u5DE6\u5899 ${(x+i.stoveL).toFixed(2)}m\uFF0C\u5BA4\u5916\u7076\u95F4\u8FDB\u6DF1\u8F83\u5927\uFF0C\u6CE8\u610F\u9632\u96E8\u906E\u853D\u3002`),s.pathLen=i.flueType==="huidong"?2*s.partLen+2*v:s.partLen+E+v;let rt=[],nt=(mt,Ot,qt,jt,Me,_e,he,re,le,Te={})=>{Me-jt<1e-4||he-_e<1e-4||le-re<1e-4||rt.push({id:mt,group:Ot,mat:qt,x0:jt,x1:Me,y0:_e,y1:he,z0:re,z1:le,...Te})};l&&nt("damp","damp","damp",s.kangX0,s.kangX1,0,c,s.kangZ0,s.kangZ1),l||nt("base","base","concrete",s.inX0,s.inX1,h,h+m,s.inZ0,s.inZ1),nt("ins","ins","slag",s.inX0,s.inX1,s.yIns0,s.yFloor,s.inZ0,s.inZ1);let Bt=c;s.yWall0=Bt;let Y=d?s.xB-.15:s.xA+.15;s.cleanX=Y;let Q=Y-.06,lt=Y+.06,V=s.yFloor+.03,st=s.yFloor+.15,dt=(mt,Ot,qt,jt,Me)=>nt(mt,"kangWall","brick",Ot,qt,jt,Me,s.inZ1,s.kangZ1);dt("kangWallFrontLeft",s.kangX0,Q,Bt,s.slabBottom),dt("kangWallFrontRight",lt,s.kangX1,Bt,s.slabBottom),dt("kangWallFrontSill",Q,lt,Bt,V),dt("kangWallFrontLintel",Q,lt,st,s.slabBottom);let wt=(mt,Ot,qt,jt,Me)=>{let _e=[],he=Me.flatMap(le=>[le.z0,le.z1]).filter(le=>le>qt&&le<jt),re=[qt,...new Set(he),jt].sort((le,Te)=>le-Te);for(let le=0;le<re.length-1;le++){let Te=re[le],zn=re[le+1],w=Me.filter(X=>X.z0<zn&&X.z1>Te).sort((X,Z)=>X.y0-Z.y0),B=mt;for(let[X,Z]of w.entries()){let H=Math.min(Z.y0,Ot);H>B&&_e.push({suffix:`${le}Below${X}`,y0:B,y1:H,z0:Te,z1:zn}),B=Math.max(B,Z.y1)}Ot>B&&_e.push({suffix:le,y0:B,y1:Ot,z0:Te,z1:zn})}return _e},Et=(mt,Ot,qt,jt,Me,_e,he,re,le)=>{for(let Te of wt(Me,_e,he,re,le))nt(mt+Te.suffix,Ot,"brick",qt,jt,Te.y0,Te.y1,Te.z0,Te.z1)},Rt=[{z0:s.portZ0,z1:s.portZ1,y0:s.inBot,y1:s.inTop}],Pt={z0:s.outZ0,z1:s.outZ1,y0:s.outBot,y1:s.outTop};d&&Rt.push(Pt),s.roomWalls={};for(let mt of["back","front","left","right"]){let Ot=[e.window,e.door].filter(jt=>jt?.localWall===mt).map(jt=>({z0:jt.start,z1:jt.end,y0:jt.y0,y1:jt.y1}));mt==="left"&&g&&Ot.push(...Rt);let qt=mt==="back"||mt==="front";s.roomWalls[mt]=wt(0,i.roomH,qt?0:-x,qt?i.roomL:i.roomW+x,Ot)}s.roomLeftWall=s.roomWalls.left;let P=!f&&i.chimH>=i.roomH&&s.chimX0<i.roomL+x?[{y0:s.chimX0,y1:s.chimX1,z0:s.chimZ0,z1:s.chimZ1}]:[];s.ceilingPanels=wt(-x,i.roomL+x,-x,i.roomW,P).map(({y0:mt,y1:Ot,z0:qt,z1:jt})=>({x0:mt,x1:Ot,z0:qt,z1:jt})),Et("leftWall","kangWall",s.kangX0,s.inX0,Bt,s.slabBottom,s.inZ0,s.inZ1,Rt),Et("rightWall","kangWall",s.inX1,s.kangX1,Bt,s.slabBottom,s.inZ0,s.inZ1,d?[]:[Pt]);let At=(mt,Ot,qt)=>{let jt=s.parts[mt];nt(`part${mt}`,"partition","brick",Ot,qt,s.yFloor,s.slabBottom,jt-o/2,jt+o/2)};if(i.flueType==="huidong"){for(let mt=0;mt<s.nCh-1;mt++){let Ot=mt===M-1;At(mt,Ot?s.inX0:s.xA,s.xB)}nt("splitBoard","partition","brick",s.inX0,s.inX0+.12,s.yFloor,s.slabBottom,s.inZ-.03,s.inZ+.03,{wedge:!0})}else{for(let mt=0;mt<s.nCh-1;mt++)At(mt,s.xA,s.xB);for(let mt=0;mt<s.nCh-1;mt++){let Ot=s.parts[mt];nt(`split${mt}`,"partition","brick",s.inX0,s.inX0+.12,s.yFloor,s.slabBottom,Ot-.03,Ot+.03,{wedge:!0})}if(i.flueType==="huadong"){let mt=Math.max(.45,s.chW*1.6),Ot=.12,qt=Math.max(2,Math.floor(s.partLen/mt)),jt=s.partLen/qt>Ot+1e-8?qt:1,Me=Array.from({length:jt},(he,re)=>s.xA+(re+.5)*s.partLen/jt),_e=Me.findIndex(he=>Math.abs(he-Y)<=Ot/2+1e-8);s.baffles=[];for(let he=0;he<s.nCh;he++){let re=s.channels[he],le=he===s.nCh-1&&_e>=0?_e%2===0:he%2===1;for(let[Te,zn]of Me.entries()){let w=Te%2===0?le:!le,B=s.chW*.5,X=zn-Ot/2,Z=zn+Ot/2,H=w?re.z0:re.z1-B,ct=w?re.z0+B:re.z1;nt(`baffle${he}_${Te+1}`,"partition","brick",X,Z,s.yFloor,s.slabBottom,H,ct);let Mt={x:zn,x0:X,x1:Z,z0:H,z1:ct,gapZ:w?(ct+re.z1)/2:(re.z0+H)/2};s.baffles.push(Mt),re.baffles.push(Mt)}}}}let ft=i.flueType==="huidong"?s.parts[M-1]:null;if(i.flueType==="huidong"?(nt("slopeSupply","ins","slag",s.inX0,s.inX1,s.yFloor,s.yFloor+s.rise1,ft,s.inZ1,{wedge:{lowAt:"x0"}}),nt("slopeReturnPad","ins","slag",s.inX0,s.inX1,s.yFloor,s.yFloor+s.rise1,s.inZ0,ft),nt("slopeReturn","ins","slag",s.inX0,s.inX1,s.yFloor+s.rise1,s.yFloor+s.rise1*2,s.inZ0,ft,{wedge:{lowAt:"x1"}})):nt("slopeMain","ins","slag",s.inX0,s.inX1,s.yFloor,s.yFloor+s.rise1,s.inZ0,s.inZ1,{wedge:{lowAt:"x0"}}),nt("slab","slab","concrete",s.kangX0,s.kangX1,s.slabBottom,s.slabTop,s.kangZ0,s.kangZ1),nt("plaster","plaster","mortar",s.kangX0,s.kangX1,s.slabTop,s.slabTop+i.plasterT,s.kangZ0,s.kangZ1),nt("finish","finish","finish",s.kangX0,s.kangX1,s.slabTop+i.plasterT,s.kangH,s.kangZ0,s.kangZ1),nt("kangyan","kangyan","wood",s.kangX0,s.kangX1,s.slabBottom+.02,s.kangH+.005,s.kangZ1-.02,s.kangZ1+.05),nt("cleanout","cleanout","iron",Q,lt,V,st,s.kangZ1-.005,s.kangZ1+.02),!l)for(let mt of[.3,.7]){let Ot=s.kangX0+s.kangL*mt;nt(`vent${mt}`,"cleanout","iron",Ot-.08,Ot+.08,.02,.12,s.kangZ1-.005,s.kangZ1+.02)}let _t=.12,at=s.stoveX1;s.fbX0=s.stoveX0+_t,s.fbX1=at,s.fbZ0=s.stoveZ0+_t,s.fbZ1=s.stoveZ1-_t,nt("stoveBack","stove","brick",s.stoveX0,at,0,s.stoveH,s.stoveZ0,s.fbZ0),i.stoveFacing==="side"?(nt("stoveFront","stove","brick",s.stoveX0,at,0,s.stoveH,s.fbZ1,s.stoveZ1),nt("stoveLeftB","stove","brick",s.stoveX0,s.fbX0,s.fireboxTop,s.stoveH,s.fbZ0,s.fbZ1),nt("stoveLeftC","stove","brick",s.stoveX0,s.fbX0,s.grateY,s.grateY+.04,s.fbZ0,s.fbZ1)):(nt("stoveLeft","stove","brick",s.stoveX0,s.fbX0,0,s.stoveH,s.fbZ0,s.fbZ1),nt("stoveFrontA","stove","brick",s.stoveX0,s.fbX0,0,s.stoveH,s.fbZ1,s.stoveZ1),nt("stoveFrontB","stove","brick",s.fbX0,at,s.fireboxTop,s.stoveH,s.fbZ1,s.stoveZ1),nt("stoveFrontC","stove","brick",s.fbX0,at,s.grateY,s.grateY+.04,s.fbZ1,s.stoveZ1)),nt("grate","grate","iron",s.fbX0,s.fbX1,s.grateY-.02,s.grateY,s.fbZ0,s.fbZ1);let Nt=Math.min(.26,(s.fbX1-s.fbX0)/2-.03),Tt=(s.fbX0+s.fbX1)/2,C=(s.fbZ0+s.fbZ1)/2;s.pot={x:Tt,z:C,r:Nt},nt("stoveTopA","stove","mortar",s.stoveX0,at,s.stoveH-.06,s.stoveH,s.stoveZ0,C-Nt),nt("stoveTopB","stove","mortar",s.stoveX0,at,s.stoveH-.06,s.stoveH,C+Nt,s.stoveZ1),nt("stoveTopC","stove","mortar",s.stoveX0,Tt-Nt,s.stoveH-.06,s.stoveH,C-Nt,C+Nt),nt("stoveTopD","stove","mortar",Tt+Nt,at,s.stoveH-.06,s.stoveH,C-Nt,C+Nt);for(let[mt,Ot,qt]of[["fireDoor",s.grateY+.04,s.fireboxTop],["ashDoor",.02,s.grateY-.03]])i.stoveFacing==="side"?nt(mt,"door","iron",s.stoveX0-.012,s.stoveX0+.01,Ot,qt,s.fbZ0+.03,s.fbZ1-.03,{open:!0}):nt(mt,"door","iron",s.fbX0+.03,s.fbX1-.03,Ot,qt,s.stoveZ1-.01,s.stoveZ1+.012,{open:!0});let S=.105,W=s.chimX0,J=s.chimX1,et=s.chimZ0,K=s.chimZ1,Ct=W+S,xt=J-S,bt=et+S,Gt=K-S;s.chimInX0=Ct,s.chimInX1=xt,s.chimInZ0=bt,s.chimInZ1=Gt;let it=d?"chimL":"chimR";nt("chimBack",it,"brick",W,J,0,i.chimH,et,bt),nt("chimFront",it,"brick",W,J,0,i.chimH,Gt,K),d?(nt("chimLeft",it,"brick",W,Ct,0,i.chimH,bt,Gt),Et("chimRight",it,xt,J,0,i.chimH,bt,Gt,[Pt])):(Et("chimLeft",it,W,Ct,0,i.chimH,bt,Gt,[Pt]),nt("chimRight",it,"brick",xt,J,0,i.chimH,bt,Gt)),nt("chimCap",it,"concrete",W-.05,J+.05,i.chimH,i.chimH+.04,et-.05,K+.05),nt("chimCap2",it,"concrete",W-.02,J+.02,i.chimH+.1,i.chimH+.14,et-.02,K+.02),nt("chimCapPost",it,"iron",D-.02,D+.02,i.chimH+.04,i.chimH+.1,z-.02,z+.02),nt("huifeng",it,"iron",D-.06,D+.06,.03,.13,K-.005,K+.02),f?(nt("outPort","port","port",s.chimInX1-.02,s.inX0+.02,s.outBot,s.outTop,s.outZ0,s.outZ1),s.outPortLen=a+x+S):d?(nt("outPort","port","port",s.kangX0-.02,s.inX0+.02,s.outBot,s.outTop,s.outZ0,s.outZ1),s.outPortLen=a):(nt("outPort","port","port",s.inX1-.02,s.kangX1+.02,s.outBot,s.outTop,s.outZ0,s.outZ1),s.outPortLen=a),nt("inPort","port","port",s.throatX0-.02,s.throatX1+.02,s.inBot,s.inTop,s.portZ0,s.portZ1),s.boxes=rt;let gt=(s.yFlueMax+s.slabBottom)/2,Ft=(Math.max(s.yFlueMax,s.outBot)+s.outTop)/2,kt=s.xB+v/2,St=d?s.xA-E/2:kt,Xt={kind:"chimney",pts:[[St,Ft,s.outZ],[d?xt:Ct,Ft,s.outZ],[D,Ft,z],s.chimOutlet]},Vt=rt.filter(mt=>mt.group==="partition"&&mt.wedge),ee=d?M:0,k=lf(Math.max(s.fbZ0,s.portZ0,s.channels[ee].z0),Math.min(s.fbZ1,s.portZ1,s.inZ1),Vt),vt=Math.max(s.grateY,s.yFloor,s.inBot),j=Math.min(s.fireboxTop,s.inTop);s.flow=[],s.smokeRoutes=[];let tt=k===null||j-vt<=gn,pt=s.outTop-s.yFlueMax<=gn,ut=tt?"\u8FDB\u706B\u53E3\u6CA1\u6709\u8D2F\u901A\u51C0\u7A7A":"",$t=pt?"\u51FA\u70DF\u53E3\u6CA1\u6709\u8D2F\u901A\u51C0\u7A7A":"";if(s.clearanceWarnings=[ut,$t].filter(Boolean),s.clearanceWarnings.length)r(s.clearanceWarnings.join("\u3001")+(pt?"\uFF0C\u70DF\u6C14\u548C\u901A\u98CE\u52A8\u753B\u5DF2\u6682\u505C\u3002":"\uFF0C\u70DF\u6C14\u52A8\u753B\u5DF2\u6682\u505C\u3002"));else{let mt=(vt+j)/2,Ot=(Math.max(...Vt.map(jt=>jt.x1))+s.xA)/2,qt={kind:"trunk",pts:[[(s.fbX0+s.fbX1)/2,(s.grateY+s.fireboxTop)/2,(s.fbZ0+s.fbZ1)/2],[s.stoveX1,mt,k],[s.inX0,mt,k],[Ot,gt,k]]};s.flow.push(qt);for(let jt of s.channels.slice(ee)){let Me=[kt,gt,jt.zc],_e={kind:"supply",pts:[qt.pts[3],[Ot,gt,jt.zc]]};for(let re of jt.baffles)_e.pts.push([re.x0,gt,re.gapZ],[re.x1,gt,re.gapZ]);_e.pts.push(Me);let he=[qt,_e];if(s.flow.push(_e),d){let re=s.channels[s.nCh-1-jt.i].zc,le={kind:"return",pts:[Me,[kt,gt,re],[St,gt,re],Xt.pts[0]]};he.push(le),s.flow.push(le)}else _e.pts.push(Xt.pts[0]);he.push(Xt),s.smokeRoutes.push(he)}s.flow.push(Xt)}let ge=(d?kt:D)>=i.roomL-gn;s.smokeHitsRightWall=s.smokeRoutes.length>0&&ge;let Ie=[q.right,ot.right].filter(Boolean).join("\u3001");s.rightWallPauseReason=Ie||(ge?`\u70DF\u9053\u4E0E\u623F\u95F4${Ce[e.walls.right]}\u76F8\u4EA4`:""),s.flowPauseReason=[s.rightWallPauseReason,q.front].filter(Boolean).join("\u3001"),s.smokePauseReason=[s.flowPauseReason,...s.clearanceWarnings].filter(Boolean).join("\u3001"),s.ventPauseReason=[s.flowPauseReason,$t].filter(Boolean).join("\u3001"),s.flowPauseReason&&(s.smokeRoutes=[],r("\u70DF\u6C14\u52A8\u753B\u5DF2\u6682\u505C\uFF0C\u901A\u98CE\u52A8\u753B\u5DF2\u6682\u505C\u3002\u4FEE\u6B63\u8D8A\u754C\u5C3A\u5BF8\u540E\u81EA\u52A8\u6062\u590D\u3002"));let ie=(V+st)/2,Ke=s.channels[s.nCh-1],pn=Ke.zc,Ti=Ke.baffles.filter(mt=>mt.x1>Y),Cr=Ti.length&&Ti[0].x0<=Y?Ti[0].gapZ:pn,Je=[[Y,ie,s.kangZ1+.06],[Y,ie,s.inZ1],[Y,gt,Cr]];for(let{x0:mt,x1:Ot,gapZ:qt}of Ti)mt>Y&&Je.push([mt,gt,qt]),Je.push([Ot,gt,qt]);if(Je.push([kt,gt,pn]),d){let mt=s.channels[0].zc;Je.push([kt,gt,mt],[St,gt,mt])}return Je.push(...Xt.pts),s.ventHitsRightWall=!pt&&ge,s.ventFlow=s.ventPauseReason?[]:[{pts:Je,kind:"vent"}],s.dim={kangH:s.kangH,stoveH:s.stoveH,flueH:i.flueH,slabT:i.slabT,inBot:s.inBot,inTop:s.inTop,outBot:s.outBot,outTop:s.outTop,yFloor:s.yFloor,slabBottom:s.slabBottom,slabTop:s.slabTop,throatLen:s.throatLen,outPortLen:s.outPortLen},s}var we=n=>Math.round(n*100)/100,me=n=>Math.round(n*1e3)/1e3;function Pr(n,t,e){let{econ:i,forecast:s}=e,r=n.prices.fuelPrice??Zs[n.fuel],a=i.kgNeedDay*i.heatDays*r,o=Math.round(s.fuel.perSeason*Math.round(r*100))/100,l=cf(n,t);return{...e,econ:{...i,fuelPrice:r,seasonFuelCost:a},forecast:{...s,fuel:{...s.fuel,fuelPrice:r,costSeason:o}},bom:l,cost:nh(l)}}var li={materials:"\u6750\u6599\u4E0E\u914D\u4EF6",labor:"\u65BD\u5DE5\u4EBA\u5DE5",transport:"\u8FD0\u8F93\u642C\u8FD0",extra:"\u53EF\u9009\u7528\u54C1"};function nh(n){let t={materials:0,labor:0,transport:0,extra:0};for(let i of n)i.included&&(t[i.group]+=Math.round(i.amount*100));let e=t.materials+t.labor;return{materials:t.materials/100,labor:t.labor/100,build:e/100,transport:t.transport/100,extra:t.extra/100,total:(e+t.transport+t.extra)/100,unquoted:n.filter(i=>i.included&&i.price===null).length}}function cf(n,t){let e={...$n,...n.prices};e.baseConcrete??(e.baseConcrete=we(e.cement*350+e.sand*.45+e.gravel*.85));let i=Qt[n.climate]||Qt.nanfang,s=n.climate==="nanfang"||n.climate==="jianghuai",r=D=>t.boxes.filter(D).reduce((z,$)=>z+($.x1-$.x0)*($.y1-$.y0)*($.z1-$.z0)*($.wedge?.5:1),0),a=[],o=(D,z,$,O,q,ot="",rt="materials")=>{let nt=q==="m\xB3"?me(O):we(O),Bt=e[D]==null?null:we(e[D]),Y=rt==="extra",Q=!Y||n.optionalItems?.[D]!==!1,lt=Bt===null?0:Math.round(Math.round(nt*1e3)*Math.round(Bt*100)/1e3);a.push({key:D,name:z,spec:$,qty:nt,unit:q,price:Bt,note:ot,group:rt,opt:Y,included:Q,amount:lt/100})},l=t.kangL*t.kangW,c=r(D=>D.mat==="brick"),h=r(D=>D.group==="partition"),m=r(D=>D.group==="kangWall"),p=r(D=>(D.group==="chimL"||D.group==="chimR")&&D.mat==="brick"),d=r(D=>D.group==="stove"&&D.mat==="brick"),g=r(D=>D.group==="ins"),x=r(D=>D.group==="base"),f=l*n.slabT,u=l*n.plasterT,y=Math.ceil(c/eh*1.05);o("brick","\u9875\u5CA9\u5B9E\u5FC3\u7816","240\xD7115\xD753 MU10",y,"\u5757",`\u780C\u4F53\u603B\u65B9\u91CF ${we(c)} m\xB3\uFF08\u7095\u5899 ${we(m)}\u3001\u70DF\u9053 ${we(h)}\u3001\u70DF\u56F1 ${we(p)}\u3001\u7076\u53F0 ${we(d)}\uFF09\uFF0C\u542B 5% \u635F\u8017`);let _=c*.25,b=_*380,L=n.slabType==="cast"?f*350:0,A=u*400+l*.012*400*.3,E=b+L+A+20;o("cement","\u6C34\u6CE5","P.O 42.5 \u888B\u88C5",E,"kg","\u780C\u7B51\u7802\u6D46 1:3 + \u7095\u9762\u677F\u6DF7\u51DD\u571F + \u627E\u5E73\u62B9\u9762");let v=_*.9+(n.slabType==="cast"?f*.45:0)+u*.9+.05;if(o("sand","\u4E2D\u7C97\u7802","\u6CB3\u7802",v,"m\xB3",""),n.slabType==="cast")o("gravel","\u788E\u77F3","5~25mm",f*.85,"m\xB3","\u73B0\u6D47\u7095\u9762\u677F\u7528"),o("steel","\u87BA\u7EB9\u94A2\u7B4B","HRB400 \u03A68",l*7.9*1.05,"kg","\u03A68@200 \u53CC\u5C42\u53CC\u5411"),o("formwork","\u590D\u5408\u677F\u6A21\u677F","15mm",l*1.2*.5,"m\xB2","\u652F\u6A21\u7528\uFF0C\u6309\u5468\u8F6C 2 \u6B21\u644A\u9500 50%");else{let D=Math.ceil(l/.72*1.05);o("precast","\u9884\u5236\u7A7A\u5FC3\u677F",`1200\xD7600\xD7${Math.round(n.slabT*1e3)} mm`,D,"\u5757","\u6309\u6BCF\u5757 0.72 m\xB2\u30015% \u4F59\u91CF\u53D6\u6574\uFF0C\u6309\u9009\u5B9A\u539A\u5EA6\u8BE2\u4EF7")}o("slag",n.type==="luodi"?"\u5E72\u571F / \u7089\u6E23":"\u7089\u6E23\u4FDD\u6E29\u677F",n.type==="luodi"?"\u592F\u5B9E\u5E72\u571F\u6216\u7089\u6E23":`${Math.round(n.insT*1e3)}mm \u7089\u6E23\u677F`,g,"m\xB3",n.type==="luodi"?"\u5FC5\u987B\u5E72\u71E5\u3001\u592F\u5B9E\uFF0C\u662F\u7095\u4F53\u4FDD\u6E29\u84C4\u70ED\u7684\u5173\u952E":"\u67B6\u7A7A\u7095\u5E95\u677F\u4E0A\u7684\u4FDD\u6E29\u5C42"),n.type==="luodi"?o("film","\u9632\u6F6E\u5851\u6599\u8584\u819C","0.2mm \u805A\u4E59\u70EF",l*1.15,"m\xB2",s?`${i.name}\u56DE\u5357\u5929\u3001\u6885\u96E8\u5B63\u8FD4\u6F6E\u4E25\u91CD\uFF0C\u52A1\u5FC5\u6EE1\u94FA\u5E76\u4E0A\u7FFB 150mm`:"\u9632\u6B62\u5730\u9762\u8FD4\u6F6E\uFF0C\u6EE1\u94FA\u5E76\u4E0A\u7FFB 150mm"):o("baseConcrete","\u6DF7\u51DD\u571F\u5E95\u677F","C20 \u73B0\u573A\u62CC",x,"m\xB3","\u67B6\u7A7A\u7095\u5E95\u677F");let M=ai[n.finish];o("finish_"+n.finish,"\u7095\u9762\u88C5\u9970",M.name,l*1.08,"m\xB2",s?"\u6E7F\u5EA6\u5927\uFF0C\u5EFA\u8BAE\u9009\u9632\u6ED1\u5730\u7816\u6216\u5730\u677F\u9769":"\u6309\u559C\u597D\u9009\u62E9"),o("wood","\u7095\u6CBF\u6728","\u677E\u6728 100\xD740",(t.kangL+.1)*.1*.04,"m\xB3","\u5B89\u88C5\u524D\u5237\u6850\u6CB9\u9632\u8150");let T=[["alarm","\u4E00\u6C27\u5316\u78B3\u62A5\u8B66\u5668","\u5E26\u6570\u5B57\u663E\u793A",t.stoveOut?2:1,"\u4E2A","\u6570\u91CF\u4EC5\u7528\u4E8E\u4F30\u4EF7\u3002\u8BF7\u6839\u636E\u73B0\u573A\u60C5\u51B5\u548C\u4EA7\u54C1\u8BF4\u660E\u786E\u5B9A\u6570\u91CF\u4E0E\u5B89\u88C5\u4F4D\u7F6E"],["rainCap","\u70DF\u56F1\u9632\u96E8\u5E3D","\u9540\u950C\u94C1\u76AE\u6216\u6C34\u6CE5\u9884\u5236",1,"\u4E2A","\u9632\u6B62\u96E8\u6C34\u5012\u704C\u70DF\u9053"],["birdMesh","\u70DF\u56F1\u53E3\u9632\u9E1F\u7F51","\u9540\u950C\u94C1\u4E1D\u7F51 10mm \u76EE",1,"\u4E2A","\u5C01\u7095\u671F\u9632\u9E1F\u7B51\u5DE2\u3001\u9632\u9F20\u9632\u866B\u6389\u8FDB\u70DF\u9053\uFF0C\u590F\u5B63\u5FC5\u987B\u88C5"],["damper","\u70DF\u9053\u63D2\u677F\u9600","\u94F8\u94C1 200\xD7200",1,"\u4E2A","\u662F\u5426\u9002\u7528\u53CA\u89C4\u683C\u9700\u7531\u4E13\u4E1A\u4EBA\u5458\u73B0\u573A\u786E\u8BA4"],["grate","\u94F8\u94C1\u7089\u7BE6","\u914D\u5408\u7076\u819B\u5C3A\u5BF8",1,"\u4E2A",""],["cleanDoor","\u6E05\u626B\u53E3\u95E8","\u94F8\u94C1\u6216\u94C1\u76AE 120\xD7120",t.boxes.filter(D=>D.id==="cleanout").length,"\u4E2A","\u6309\u56FE\u4E2D\u6E05\u626B\u53E3\u6570\u91CF\u4F30\u7B97\uFF0C\u67B6\u7A7A\u5C42\u901A\u98CE\u53E3\u76D6\u5355\u72EC\u8BA1\u4EF7"],["pot","\u94C1\u9505","\u03A6500 \u751F\u94C1",1,"\u53E3","\u82E5\u5BB6\u91CC\u5DF2\u6709\u53EF\u7701"],["flashing","\u5C4B\u9762\u6CDB\u6C34","\u70DF\u56F1\u6839\u90E8\u9632\u6C34",1,"\u9879","\u70DF\u56F1\u7A7F\u5C4B\u9762\u5904\u5FC5\u987B\u505A\uFF0C\u9632\u6B62\u6F0F\u6C34"],["fibre","\u9EBB\u5200 / \u6297\u88C2\u7EA4\u7EF4","\u62B9\u9762\u63BA\u6599",3,"kg","\u9632\u6B62\u7095\u9762\u5F00\u88C2\u6F0F\u70DF"]],U=[["summerMat","\u7AF9\u51C9\u5E2D","\u4E0E\u7095\u9762\u540C\u5C3A\u5BF8",l,"m\xB2","\u590F\u5B63\u94FA\u5728\u7095\u9762\u4E0A\uFF0C\u67B6\u7A7A\u900F\u6C14\u3001\u9694\u6F6E\uFF0C\u662F\u590F\u5929\u7761\u7095\u7684\u6807\u914D"],["bedding","\u7095\u8925 / \u8925\u57AB","\u68C9\u82B1\u8925 5~8cm \u539A",Math.ceil(l/2),"\u5E8A","\u51AC\u5B63\u94FA\u5728\u7095\u9762\u4E0A\uFF0C\u4E0D\u8981\u76F4\u63A5\u7761\u786C\u7095\u9762"]];for(let D of U)o(...D,"extra");t.stoveOut&&(T.push(["lintel","\u8FC7\u5899\u70DF\u9053\u8FC7\u6881","\u222050\xD75 \u89D2\u94A2 / \u94A2\u7B4B\u7816",2,"\u6839",`\u7A7F\u623F\u95F4\u5899 ${me(t.roomWallT*1e3)}mm + \u7095\u5899 ${me(n.wallT*1e3)}mm\uFF0C\u6D1E\u53E3\u4E0A\u6CBF\u5FC5\u987B\u6709\u8FC7\u6881\u627F\u91CD`]),T.push(["shelter","\u7076\u95F4\u9632\u96E8\u68DA","\u5F69\u94A2\u74E6 / \u6811\u8102\u74E6",1,"\u9879","\u5BA4\u5916\u7076\u5FC5\u987B\u6709\u906E\u853D\uFF0C\u7076\u819B\u6DCB\u6E7F\u5C31\u70B9\u4E0D\u7740"]));for(let D of T)o(...D);for(let[D,z,$]of[["stoveDoor","fireDoor","\u7076\u95E8"],["ashDoor","ashDoor","\u7070\u5751\u95E8"]]){let O=t.boxes.find(q=>q.id===z);if(O){let q=Math.max(O.x1-O.x0,O.z1-O.z0);o(D,$,`${Math.round(q*1e3)}\xD7${Math.round((O.y1-O.y0)*1e3)} mm`,1,"\u6247","\u6309\u5F53\u524D\u6A21\u578B\u5C3A\u5BF8\u8BE2\u4EF7")}}let I=t.boxes.filter(D=>D.group==="cleanout"&&D.id.startsWith("vent"));I.length&&o("ventCover","\u67B6\u7A7A\u5C42\u901A\u98CE\u53E3\u76D6","160\xD7100 mm",I.length,"\u4E2A","\u67B6\u7A7A\u5C42\u524D\u4FA7\u901A\u98CE\u53E3");let F=c*1+1.5;return o("labor","\u74E6\u5DE5\u4EBA\u5DE5","\u780C\u7B51 + \u6D47\u7B51 + \u62B9\u9762",F,"\u5DE5\u65E5",`${we(c)} m\xB3 \u780C\u4F53 + \u7095\u9762\u677F + \u62B9\u9762`,"labor"),o("labor2","\u5C0F\u5DE5\u4EBA\u5DE5","\u8FD0\u6599\u3001\u62CC\u7070",F*.4,"\u5DE5\u65E5","","labor"),o("transport","\u8FD0\u8F93\u53CA\u642C\u8FD0\u8D39","\u6574\u5355\u62A5\u4EF7",1,"\u9879","\u6309\u73B0\u573A\u9001\u8D27\u548C\u642C\u8FD0\u62A5\u4EF7\u586B\u5199","transport"),a}var hf=1100,oa=1.293,ra={wood:320,coal:280,charcoal:300},uf=30,Ys={min:.5,max:40,step:.5},Un={raw:{name:"\u73B0\u72B6\uFF1A240 \u7816\u5899\u65E0\u4FDD\u6E29 + \u5355\u5C42\u73BB\u7483 + \u65E0\u540A\u9876\u4FDD\u6E29",wallK:1.5,roofK:2,winK:2.8},roof:{name:"\u5DF2\u505A\u540A\u9876\u4FDD\u6E29\uFF08\u63A8\u8350\uFF0C\u6027\u4EF7\u6BD4\u6700\u9AD8\uFF09",wallK:1.5,roofK:1,winK:2.8},full:{name:"\u5916\u5899\u4FDD\u6E29 + \u540A\u9876\u4FDD\u6E29 + \u53CC\u5C42\u73BB\u7483",wallK:.9,roofK:.8,winK:2.2}},ht=n=>Math.round(n*10)/10;function df(n){return(Qt[n.climate]||Qt.nanfang).heatDays}function Ji(n,t){let e=en[n.fuel],i=Un[n.envelope]||Un.raw,s={},r=Math.max(0,n.indoorT-n.outdoorT),a=n.windowW*n.windowH,o=2*(n.roomL+n.roomW)*n.roomH-a,l=n.roomL*n.roomW,c=n.roomL*n.roomW,h=n.roomL*n.roomW*n.roomH,m=i.wallK*o*r,p=i.roofK*l*r,d=.8*c*r,g=i.winK*a*r,x=.28*1.005*oa*n.ach*h*r,f=m+p+d+g+x;s.heat={dT:r,wallArea:o,roofArea:l,floorArea:c,winArea:a,V:h,Qwall:m,Qroof:p,Qfloor:d,Qwin:g,Qinf:x,Qneed:f,perM2:f/c,share:[["\u5916\u5899",m],["\u5C4B\u9762/\u697C\u677F",p],["\u5730\u9762",d],["\u7A97",g],["\u51B7\u98CE\u6E17\u900F",x]].sort((pt,ut)=>ut[1]-pt[1])};let u=n.feedKg*e.hv/(n.burnH*3.6),y=n.feedKg/n.burnH,_=y*e.vg,b=_/3600*oa,L=b*hf,A=n.inW*n.inH,R=n.chimIn*n.chimIn,E=t.nCh*t.chW*n.flueH,M=(n.flueType==="huidong"?t.nCh/2:t.nCh)*t.chW*n.flueH,T=_/3600/A,U=_/3600/R,I=_/3600/M,F=E*t.partLen+(n.flueType==="huidong"?2:1)*.24*t.inW*n.flueH*.5,D=F/(_/3600),z=ra[n.fuel]-uf*Math.max(0,t.throatLen-.24);s.flue={P_fuel:u,burnRate:y,Vg:_,mDot:b,mCp:L,A_throat:A,A_chim:R,A_flueAll:E,A_leg:M,v_throat:T,v_chim:U,v_leg:I,cavityVol:F,tRes:D,dailyKg:n.feedKg*n.burns,T_g0:z};let $=(n.surfT+n.indoorT)/2+8,q=L*(z-$)*.85/1e3,ot=q,rt=u*e.stove,nt=t.stoveOut?0:rt,Bt=t.stoveOut?rt:0,Y=u*e.pot,Q=Math.max(0,u-ot-rt-Y),lt=z-ot*1e3/L,V=Math.max(25,lt-.08*(lt-20)),st=e.pot+e.stove+ot/u,dt=ot/u+nt/u;s.absorb={QkMax:q,Qk:ot,Qstove:rt,QstoveRoom:nt,QstoveOut:Bt,Qpot:Y,Qstack:Q,T_g1:lt,T_top:V,sysEta:st,roomEta:dt,ratioK:ot/u,ratioStove:rt/u,ratioStoveRoom:nt/u,ratioPot:Y/u,ratioStack:Q/u};let wt=t.kangL*t.kangW,Et=wt*(n.slabT+n.plasterT)*2400,Rt=t.boxes.filter(pt=>pt.group==="partition").reduce((pt,ut)=>pt+(ut.x1-ut.x0)*(ut.z1-ut.z0)*.05*1800,0),Pt=t.boxes.filter(pt=>pt.group==="kangWall"&&pt.y1===t.slabBottom).reduce((pt,ut)=>pt+(ut.x1-ut.x0)*(ut.z1-ut.z0)*Math.min(.05,ut.y1-ut.y0)*1800,0),P=Et*.92+(Rt+Pt)*.88,At=P*(n.surfT-n.indoorT)/1e3,ft=ot*n.burnH*3.6,_t=At/Math.max(.01,ft),at=ft*1e3/P;s.warm={kangArea:wt,mSlab:Et,mPartTop:Rt,mWallTop:Pt,Ckang:P,E_store:At,E_perBurn:ft,burnsToTarget:_t,dTperBurn:at,firstHours:_t*n.burnH,firstFuelKg:_t*n.feedKg};let Nt=Math.max(60,V),Tt=353/(273+n.outdoorT),C=353/(273+Nt),S=9.81*n.chimH*(Tt-C),W=353/(273+ra[n.fuel]),J=353/(273+Math.max(80,(ra[n.fuel]+lt)/2)),et=2*t.chW*n.flueH/(t.chW+n.flueH),K=2*n.inW*n.inH/(n.inW+n.inH),Ct=2*n.outW*n.outH/(n.outW+n.outH),xt=_/3600/(n.outW*n.outH),bt=.05*(n.chimH/n.chimIn)*C*U*U/2,Gt=1.6*W*T*T/2,it=.05*(t.throatLen/K)*W*T*T/2,gt=.05*(t.outPortLen/Ct)*J*xt*xt/2,Ft=.05*(t.pathLen/et)*J*I*I/2,kt=1.2*J*I*I/2,St=2*C*U*U/2,Xt=bt+Gt+it+gt+Ft+kt+St;s.draft={dP_avail:S,dP_req:Xt,dP_chim:bt,dP_throat:Gt,dP_throatLen:it,dP_outPort:gt,dP_flue:Ft,dP_turn:kt,dP_chimIO:St,Dh:et,Dh_throat:K,Dh_out:Ct,TchimGas:Nt,rhoOut:Tt,rhoChim:C,ratio:S/Math.max(.01,Xt)},s.sim=ih(n,t,{Ckang:s.warm.Ckang*1e3,QkW:s.absorb.Qk*1e3,QstoveW:s.absorb.QstoveRoom*1e3,V:s.heat.V});let Vt=f*24*3.6/1e3,ee=s.absorb.roomEta,k=n.feedKg*n.burns*e.hv*ee,vt=Vt/(e.hv*ee),j=df(n),tt=1.5*10*.62*j;return s.econ={E_need_day:Vt,E_give_day:k,kgNeedDay:vt,kgGiveDay:s.flue.dailyKg,roomFrac:ee,balance:Vt>0?k/Vt:null,heatDays:j,elecCost:tt},s.forecast=ff(n,s),s.checks=pf(n,t,s),Pr(n,t,s)}function aa(n,t){return n.outdoorT+(n.outSwing||0)*Math.cos((t-14)/24*2*Math.PI)}function Lr(n,t,e,i,s){let r=n.kangRoomUA*(t-e),a=n.UA*(e-i);return[Math.max(n.minT,t+(s*n.QkW-r)*60/n.Ckang),Math.max(n.minT,e+(r+s*n.QstoveW-a)*60/n.Croom)]}function ih(n,t,e){let i=e.Ckang,s=e.V,r=s*1.2*1005+60*.02*1800*880,a=t.kangL*t.kangW,o=(t.kangL+t.kangW)*t.kangH*.8,l=n.type==="jiakong"?8.5:7,c=e.QkW,h=e.QstoveW,m=Un[n.envelope]||Un.raw,p=n.windowW*n.windowH,d=m.wallK*(2*(n.roomL+n.roomW)*n.roomH-p)+m.roofK*n.roomL*n.roomW+.8*n.roomL*n.roomW+m.winK*p+.28*1.005*oa*n.ach*s,g=n.indoorT-2,x=n.indoorT-3,f=Math.min(g,x,n.outdoorT-(n.outSwing||0)),u={Ckang:i,Croom:r,UA:d,QkW:c,QstoveW:h,minT:f,kangRoomUA:l*a+1.5*o*.6},y={1:[17],2:[6,17],3:[6,12,18],4:[6,11,16,21]}[n.burns]||Array.from({length:n.burns},($,O)=>(6+O*(16/n.burns))%24),_=Array(1440).fill(0),b=n.burnH*60;for(let $ of y){let O=Math.round($*60);for(let q=0;q<b;q++)_[(O+q)%_.length]+=Math.min(1,b-q)}let A=4*_.length,R={t:[],Tk:[],Tr:[]},E,v;for(let $=0;$<A;$++){let O=$%_.length,q=O/60;$===A-_.length&&(E=g,v=x),[g,x]=Lr(u,g,x,aa(n,q),_[O]),$>=A-_.length&&(R.t.push(q),R.Tk.push(g),R.Tr.push(x))}let M=R.Tk,T=R.Tr,U=$=>({max:Math.max(...$),min:Math.min(...$),avg:$.reduce((O,q)=>O+q,0)/$.length}),I=U(M),F=U(T),D=M.filter($=>$>=35).length/60,z=T.filter($=>$>=12).length/60;return{t:R.t,Tk:R.Tk,Tr:R.Tr,startTk:E,startTr:v,fire:_,starts:y,statK:I,statR:F,okHours:D,comfortHours:z,Kk:l,sideArea:o,...u}}function ff(n,t){let e=t.sim,i=60,s=n.indoorT-2,r=n.indoorT-3,a=s,o=[25,30,35,n.surfT],l={},c=[[0,s,r]],h=0;for(let E=0;E<2160;E++){[s,r]=Lr(e,s,r,n.outdoorT,1);let v=(E+1)*i/3600;for(let M of o)l[M]===void 0&&s>=M&&(l[M]=v);Math.abs(v-1)<1e-6&&(h=s-a),(E+1)%10===0&&v<=12&&c.push([v,s,r])}let m=l[n.surfT],p=m?m/n.burnH*n.feedKg:null,d=e.t.length,g=Math.round(e.starts[e.starts.length-1]*60),x=g+Math.ceil(n.burnH*60),f=e.Tk[g-1],u=Math.max(...e.Tk.slice(g-1,x)),y=Math.min(x,d)-1;s=e.Tk[y],r=e.Tr[y];for(let E=d;E<x;E++)[s,r]=Lr(e,s,r,aa(n,E/60),e.fire[E-d]),u=Math.max(u,s);let _=0;for(let E=0;E<1440&&s>=25;E++){let v=s;[s,r]=Lr(e,s,r,aa(n,(x+E)/60),0),_+=s<25?(v-25)/(v-s):1}let b=u-f,{kgGiveDay:L,heatDays:A}=t.econ,R=L*A;return{cold:{reach:l,tTarget:m,firstKg:p,rate1h:h,curve:c,startT:a},burn:{riseK:b,peakT:u,holdH:_/60,holdAllDay:_===1440,burnH:n.burnH},fuel:{perBurn:n.feedKg,perDay:L,perSeason:R,heatDays:A,firstKg:p},room:{...e.statR,comfortHours:e.comfortHours}}}function pf(n,t,e){let i=[],s=Qt[n.climate]||Qt.nanfang,r=(h,m,p,d,g)=>i.push({title:h,level:m,value:p,req:d,note:g}),a=(h,m,p,d,g)=>r(h,m?"ok":"warn",p,d,g),o=t.layout.door?t.layoutWarnings:[...t.layoutWarnings,"\u623F\u95E8\u65E0\u6CD5\u81EA\u52A8\u907F\u5F00\u6784\u4EF6\uFF0C\u672A\u5E03\u7F6E\u623F\u95E8"];a("\u5E73\u9762\u5E03\u5C40\u8FB9\u754C",!o.length,o.join("\u3001")||"\u5404\u90E8\u4EF6\u5747\u5728\u8BBE\u8BA1\u533A\u57DF\u5185","\u6838\u5BF9\u623F\u95F4\u51C0\u5C3A\u5BF8\u3001\u95E8\u7A97\u5F00\u53E3\u548C\u8BBE\u5907\u4F4D\u7F6E","\u8D8A\u754C\u6216\u91CD\u53E0\u65F6\u8BF7\u8C03\u6574\u5C3A\u5BF8\u6216\u4F4D\u7F6E\u3002\u623F\u95E8\u6309\u5411\u5185\u5F00\u542F 90\xB0 \u68C0\u67E5\u3002"),t.clearanceWarnings.length&&r("\u8FDB\u51FA\u70DF\u53E3\u51C0\u7A7A","warn",t.clearanceWarnings.join("\u3001"),"\u6A21\u578B\u4E2D\u7684\u5F00\u53E3\u4E0E\u70DF\u9053\u5E94\u6709\u91CD\u53E0\u51C0\u7A7A","\u5F53\u524D\u51E0\u4F55\u65E0\u6CD5\u751F\u6210\u5B8C\u6574\u70DF\u6C14\u8DEF\u5F84\u3002\u70ED\u5DE5\u4F30\u7B97\u672A\u6A21\u62DF\u5835\u585E\uFF0C\u8BF7\u5148\u590D\u6838\u5C3A\u5BF8\u3002"),e.sim.fire.some(h=>h>1)&&r("\u71C3\u70E7\u65F6\u6BB5\u91CD\u53E0","info",`\u6BCF\u5929 ${n.burns} \u6B21\uFF0C\u6BCF\u6B21 ${n.burnH} \u5C0F\u65F6`,"\u5404\u6279\u71C3\u6599\u6309\u5404\u81EA\u7684\u71C3\u70E7\u65F6\u957F\u8BA1\u5165","\u6A21\u62DF\u6309\u6279\u6B21\u53E0\u52A0\u91CD\u53E0\u65F6\u6BB5\u7684\u70ED\u91CF\u3002\u672B\u6B21\u6295\u6599\u540E\u7684\u5347\u6E29\u4E5F\u5305\u62EC\u524D\u4E00\u6279\u5C1A\u672A\u91CA\u653E\u5B8C\u7684\u70ED\u91CF\u3002"),a("\u70DF\u9053\u9AD8\u5EA6",n.flueH>=.18&&n.flueH<=.4,`${me(n.flueH*1e3)} mm`,"180~400 mm\uFF08JGJ/T 358-2015\uFF09",n.flueH<.18?"\u8FC7\u4F4E\uFF1A\u963B\u529B\u5927\u3001\u79EF\u7070\u5FEB\uFF0C\u6E05\u638F\u56F0\u96BE\u3002":n.flueH>.4?"\u8FC7\u9AD8\uFF1A\u7095\u9762\u677F\u8DE8\u5EA6\u8FC7\u5927\u3001\u6613\u5F00\u88C2\uFF0C\u4E14\u5347\u6E29\u53D8\u6162\u3002":"\u7B26\u5408\u89C4\u8303\u3002"),a("\u70DF\u9053\u5761\u5EA6",t.slope>=.005,`${ht(t.slope*1e3)}\u2030\uFF08\u603B\u62AC\u5347 ${ht(t.riseTotal*1e3)} mm\uFF09`,"\u22655\u2030\uFF0C\u70DF\u56F1\u4FA7\u9AD8\u4E8E\u7076\u53F0\u4FA7",t.slope<.005?"\u5761\u5EA6\u4E0D\u8DB3\uFF0C\u70DF\u6C14\u6613\u6EDE\u7559\u3001\u79EF\u7070\u3002":`\u65BD\u5DE5\u65F6\u628A\u70DF\u9053\u5E95\u9762\u505A\u6210\u659C\u7684\uFF0C\u70DF\u56F1\u4E00\u7AEF\u6BD4\u7076\u53F0\u4E00\u7AEF\u9AD8\u7EA6 ${ht(t.riseTotal*1e3)}mm\u3002`),a("\u8FDB\u706B\u53E3\u4E0A\u6A90\u8DDD\u7095\u9762\u677F\u5E95",n.inTopGap>=.05&&n.inTopGap<=.1,`${me(n.inTopGap*1e3)} mm`,"50~100 mm",'\u7559\u51FA\u8FD9\u5C42"\u706B\u820C"\u7A7A\u95F4\uFF0C\u53EF\u907F\u514D\u70DF\u6C14\u4E00\u8FDB\u7095\u5C31\u51B2\u5237\u677F\u5E95\u3001\u5C40\u90E8\u8FC7\u70ED\u5F00\u88C2\u3002');let l=me(t.stoveH*1e3);a("\u7076\u53F0\u9AD8\u5EA6",l>=400&&l<=600,`${l} mm`,"\u672C\u6A21\u578B\u91C7\u7528 400~600 mm \u7684\u8BBE\u8BA1\u8303\u56F4",l<400?"\u7076\u53F0\u4F4E\u4E8E\u8BBE\u8BA1\u8303\u56F4\u3002":l>600?"\u7076\u53F0\u9AD8\u4E8E\u8BBE\u8BA1\u8303\u56F4\u3002":"\u7B26\u5408\u8BBE\u8BA1\u8303\u56F4\u3002"),a("\u5589\u773C\uFF08\u8FDB\u706B\u53E3\uFF09\u6D41\u901F",e.flue.v_throat>=.08&&e.flue.v_throat<=.6,`${me(e.flue.v_throat)} m/s`,"\u7ECF\u9A8C\u533A\u95F4 0.08~0.60 m/s",e.flue.v_throat<.08?"\u70DF\u6C14\u6D41\u901F\u8FC7\u4F4E\uFF0C\u5BB9\u6613\u5012\u70DF\u3001\u8FD4\u5473\u3002\u53EF\u52A0\u5927\u8FDB\u706B\u53E3\u6216\u63D0\u9AD8\u5355\u4F4D\u65F6\u95F4\u71C3\u6599\u91CF\u3002":e.flue.v_throat>.6?"\u6D41\u901F\u8FC7\u9AD8\uFF0C\u62BD\u529B\u8FC7\u731B\uFF0C\u67F4\u70E7\u5F97\u592A\u5FEB\u3001\u70ED\u91CF\u88AB\u62BD\u8D70\u3002\u53EF\u7F29\u5C0F\u8FDB\u706B\u53E3\u6216\u52A0\u7076\u95E8\u6321\u677F\u3002":"\u6D41\u901F\u5408\u7406\u3002"),a("\u70DF\u56F1\u51FA\u53E3\u6D41\u901F",e.flue.v_chim>=.3&&e.flue.v_chim<=1,`${me(e.flue.v_chim)} m/s`,"\u7ECF\u9A8C\u533A\u95F4 0.30~1.00 m/s",e.flue.v_chim<.3?`\u6392\u70DF\u504F\u6162\uFF0C\u51AC\u5B63\u9634\u96E8\u9006\u6E29\u5929\u5BB9\u6613\u5012\u704C\u3002\u5EFA\u8BAE\u70DF\u56F1\u5185\u5F84\u51CF\u5230 ${me(Math.max(.12,Math.sqrt(e.flue.Vg/3600/.45))*1e3)}mm \u5DE6\u53F3\u3002`:e.flue.v_chim>1?"\u6392\u70DF\u8FC7\u5FEB\uFF0C\u62BD\u529B\u8FC7\u5F3A\uFF0C\u70ED\u91CF\u635F\u5931\u5927\u3002\u5EFA\u8BAE\u52A0\u5927\u70DF\u56F1\u5185\u5F84\u6216\u7F29\u77ED\u9AD8\u5EA6\u3002":"\u6392\u70DF\u901F\u5EA6\u5408\u7406\u3002"),a("\u70DF\u6C14\u5728\u7095\u6D1E\u5185\u505C\u7559\u65F6\u95F4",e.flue.tRes>=40&&e.flue.tRes<=400,`${ht(e.flue.tRes)} \u79D2`,"\u7ECF\u9A8C\u533A\u95F4 40~400 \u79D2",e.flue.tRes<40?"\u505C\u7559\u65F6\u95F4\u592A\u77ED\uFF0C\u6362\u70ED\u4E0D\u5145\u5206\uFF0C\u7095\u9762\u70ED\u4E0D\u5300\u3002\u53EF\u589E\u52A0\u70DF\u9053\u6761\u6570\u3001\u964D\u4F4E\u70DF\u9053\u9AD8\u5EA6\u6216\u7528\u56DE\u6D1E\u5F0F\u3002":e.flue.tRes>400?"\u505C\u7559\u65F6\u95F4\u8FC7\u957F\uFF0C\u963B\u529B\u5927\u3001\u79EF\u7070\u591A\u3002\u53EF\u51CF\u5C11\u70DF\u9053\u6761\u6570\u6216\u52A0\u5927\u70DF\u9053\u9AD8\u5EA6\u3002":"\u6362\u70ED\u65F6\u95F4\u5145\u5206\u3002"),a("\u70DF\u56F1\u51FA\u53E3\u70DF\u6E29",e.absorb.T_top>=60&&e.absorb.T_top<=220,`${ht(e.absorb.T_top)} \u2103`,"\u7ECF\u9A8C\u533A\u95F4 60~220 \u2103",e.absorb.T_top<60?"\u70DF\u6E29\u8FC7\u4F4E\uFF0C\u4F1A\u5728\u70DF\u56F1\u5185\u7ED3\u9732\u3001\u7ED3\u7126\u3001\u8150\u8680\uFF0C\u6E7F\u51B7\u5730\u533A\u66F4\u660E\u663E\u3002\u53EF\u51CF\u5C11\u70DF\u9053\u6761\u6570\u6216\u63D0\u9AD8\u5355\u4F4D\u65F6\u95F4\u71C3\u6599\u91CF\u3002":e.absorb.T_top>220?"\u70DF\u6E29\u8FC7\u9AD8\uFF0C\u5927\u91CF\u70ED\u91CF\u4ECE\u70DF\u56F1\u8DD1\u6389\uFF0C\u6D6A\u8D39\u71C3\u6599\u3002\u53EF\u589E\u52A0\u70DF\u9053\u6761\u6570\u3001\u52A0\u957F\u70DF\u9053\uFF08\u56DE\u6D1E\u5F0F\uFF09\u6216\u964D\u4F4E\u706B\u91CF\u3002":"\u70DF\u6E29\u5408\u7406\uFF0C\u70ED\u91CF\u5229\u7528\u5145\u5206\u3002"),a("\u7095\u4F53\u5438\u70ED\u5360\u6BD4",e.absorb.ratioK>=.15,`${ht(e.absorb.ratioK*100)}%`,"\u6728\u67F4\u7ECF\u9A8C\u503C 15~25%",e.absorb.ratioK<.15?"\u71C3\u6599\u70ED\u91CF\u8FDB\u5165\u7095\u4F53\u7684\u6BD4\u4F8B\u504F\u4F4E\u3002\u70DF\u6C14\u70ED\u5BB9\u51B3\u5B9A\u4E86\u6362\u70ED\u4E0A\u9650\u2014\u2014\u52A0\u5927\u7076\u95E8\u8FDB\u98CE\uFF08\u66F4\u591A\u8FC7\u91CF\u7A7A\u6C14\uFF09\u3001\u63D0\u9AD8\u5355\u4F4D\u65F6\u95F4\u71C3\u6599\u91CF\u3001\u589E\u52A0\u70DF\u9053\u6362\u70ED\u9762\u79EF\u90FD\u80FD\u63D0\u9AD8\u5B83\u3002":`\u53D7\u70DF\u6C14\u70ED\u5BB9\u9650\u5236\uFF0C\u8FD9\u662F\u67F4\u7076\u8FDE\u7095\u7684\u6B63\u5E38\u6C34\u5E73\u3002\u7CFB\u7EDF\u603B\u70ED\u6548\u7387\uFF08\u542B\u505A\u996D\uFF09\u7EA6 ${ht(e.absorb.sysEta*100)}%\uFF0C\u5176\u4E2D\u771F\u6B63\u8FDB\u5165\u5367\u5BA4\u7684\u7EA6 ${ht(e.absorb.roomEta*100)}%${t.stoveOut?"\uFF08\u5BA4\u5916\u7076\u5C11\u4E86\u7076\u4F53\u90A3 12%\uFF09":""}\u3002`),a("\u70DF\u56F1\u62BD\u529B",e.draft.dP_avail>=e.draft.dP_req*1.5,`${ht(e.draft.dP_avail)} Pa\uFF08\u963B\u529B ${we(e.draft.dP_req)} Pa\uFF09`,"\u62BD\u529B \u2265 1.5 \u500D\u7CFB\u7EDF\u963B\u529B",e.draft.dP_avail<e.draft.dP_req*1.5?"\u62BD\u529B\u4E0D\u8DB3\uFF0C\u4F1A\u5012\u70DF\u3002\u8BF7\u52A0\u9AD8\u70DF\u56F1\uFF08\u9AD8\u51FA\u5C4B\u810A 0.5m \u4EE5\u4E0A\uFF0C\u603B\u9AD8 \u22653.5m\uFF09\u6216\u51CF\u5C0F\u70DF\u9053\u963B\u529B\u3002":`\u6A21\u578B\u4F30\u7B97\u62BD\u529B\u4E3A\u963B\u529B\u7684 ${ht(e.draft.ratio)} \u500D\u3002\u5B9E\u9645\u6392\u70DF\u60C5\u51B5\u9700\u7531\u4E13\u4E1A\u4EBA\u5458\u73B0\u573A\u590D\u6838\u3002`),a("\u70DF\u56F1\u603B\u9AD8",n.chimH>=3.5,`${ht(n.chimH)} m`,"\u603B\u9AD8 \u22653.5 m",n.chimH<3.5?"\u8BBE\u8BA1\u603B\u9AD8\u504F\u4F4E\u3002":"\u8BBE\u8BA1\u603B\u9AD8\u8FBE\u5230\u8BBE\u5B9A\u503C\u3002"),r("\u70DF\u56F1\u53E3\u4E0E\u5C4B\u810A\u9AD8\u5DEE","site","\u5C1A\u65E0\u73B0\u573A\u9AD8\u5DEE\u6570\u636E","\u672C\u65B9\u6848\u7684\u8BBE\u8BA1\u8981\u6C42\u4E3A\u9AD8\u51FA\u5C4B\u810A\u81F3\u5C11 0.5 m","\u8BF7\u73B0\u573A\u6D4B\u91CF\u70DF\u56F1\u53E3\u4E0E\u5C4B\u810A\u7684\u9AD8\u5DEE\uFF0C\u5E76\u6309\u73B0\u573A\u5C4B\u9762\u6761\u4EF6\u590D\u6838\u3002");let c=e.sim.statK;return a("\u7095\u9762\u5E73\u5747\u6E29\u5EA6\uFF0824h \u6A21\u62DF\uFF09",c.avg>=n.surfT-3,`${ht(c.avg)} \u2103\uFF08\u76EE\u6807 ${n.surfT}\u2103\uFF09`,"\u5E73\u5747 \u2265 \u76EE\u6807 \u22123\u2103",c.avg<n.surfT-3?'\u7095\u9762\u70E7\u4E0D\u5230\u76EE\u6807\u6E29\u5EA6\u3002\u53EF\u70B9"\u6309\u76EE\u6807\u7095\u6E29\u914D\u71C3\u6599"\u81EA\u52A8\u52A0\u5927\u706B\u91CF\uFF0C\u6216\u6539\u5584\u56F4\u62A4\u7ED3\u6784\uFF08\u540A\u9876\u4FDD\u6E29\u6700\u5212\u7B97\uFF09\u3002':"\u7095\u9762\u6E29\u5EA6\u8FBE\u6807\u3002"),a("\u7095\u9762\u663C\u591C\u6E29\u5DEE",c.max-c.min<=25,`${ht(c.max-c.min)} K\uFF08${ht(c.min)}~${ht(c.max)}\u2103\uFF09`,"\u226425 K\uFF08\u84C4\u70ED\u7A33\u5B9A\u6027\uFF09",c.max-c.min>25?"\u663C\u591C\u6E29\u5DEE\u5927\uFF0C\u8BF4\u660E\u84C4\u70ED\u4E0D\u8DB3\u3001\u505C\u706B\u540E\u51C9\u5F97\u5FEB\u3002\u843D\u5730\u7095\u52A0\u539A\u4FDD\u6E29\u5C42\u3001\u6216\u6539\u7528\u56DE\u6D1E\u5F0F\u52A0\u957F\u70DF\u9053\u53EF\u6539\u5584\u3002":"\u84C4\u70ED\u7A33\u5B9A\uFF0C\u505C\u706B\u540E\u80FD\u6301\u7EED\u653E\u70ED\u3002"),a("\u7095\u9762\u6700\u9AD8\u6E29\u5EA6",c.max<=60,`${ht(c.max)} \u2103`,"\u226460\u2103\uFF08\u9632\u70EB\u4F24\u3001\u9632\u5F00\u88C2\uFF09",c.max>60?"\u6A21\u62DF\u5CF0\u503C\u8D85\u8FC7\u53C2\u8003\u4E0A\u9650\uFF0C\u8BF7\u590D\u6838\u65B9\u6848\u3002":"\u6A21\u62DF\u5CF0\u503C\u5728\u53C2\u8003\u8303\u56F4\u5185\uFF0C\u5C40\u90E8\u5B9E\u9645\u6E29\u5EA6\u9700\u73B0\u573A\u786E\u8BA4\u3002"),a("\u5BA4\u6E29\u8FBE\u6807\u5C0F\u65F6\u6570\uFF08\u226512\u2103\uFF09",e.sim.comfortHours>=18,`${ht(e.sim.comfortHours)} \u5C0F\u65F6/\u5929`,"\u226518 \u5C0F\u65F6/\u5929",e.sim.comfortHours<18?`\u5BA4\u6E29\u8FBE\u6807\u65F6\u95F4\u4E0D\u8DB3\u3002\u623F\u95F4\u5E73\u5747 ${ht(e.sim.statR.avg)}\u2103\u3002\u706B\u7095\u623F\u95F4\u9760\u8F90\u5C04\u53D6\u6696\uFF0C\u5BA4\u6E29 12~16\u2103 \u5373\u53EF\uFF0C\u4F46\u4F4E\u4E8E 12\u2103 \u5C31\u504F\u51B7\u4E86\u3002\u53EF\u52A0\u5927\u706B\u91CF\u6216\u505A\u540A\u9876\u4FDD\u6E29\u3002`:`\u5BA4\u6E29\u5E73\u5747 ${ht(e.sim.statR.avg)}\u2103\uFF0C\u53EF\u4EE5\u63A5\u53D7\u3002`),r("\u623F\u95F4\u9700\u70ED\u91CF","info",`${ht(e.heat.Qneed)} W\uFF08${ht(e.heat.perM2)} W/m\xB2\uFF09`,"\u8BBE\u8BA1\u5DE5\u51B5\uFF1A\u5BA4\u5916 "+n.outdoorT+"\u2103 / \u5BA4\u5185 "+n.indoorT+"\u2103",`\u56F4\u62A4\u7ED3\u6784\u6761\u4EF6\uFF1A${(Un[n.envelope]||Un.raw).name}\u3002${s.name}\u91C7\u6696\u671F\u7EA6 ${s.heatDays} \u5929\uFF08${s.period}\uFF09\uFF0C\u505A\u540A\u9876\u4FDD\u6E29\u901A\u5E38\u6BD4\u52A0\u5927\u706B\u91CF\u66F4\u7701\u94B1\u3002`),a("\u70DF\u9053\u6761\u6570\u4E0E\u5BBD\u5EA6",t.chW>=.15&&t.chW<=.42,`${t.nCh} \u6761 \xD7 ${me(t.chW*1e3)} mm`,"\u6BCF\u6761 150~420 mm",t.chW>.42?"\u70DF\u9053\u8FC7\u5BBD\uFF0C\u70DF\u6C14\u6613\u8D70\u4E2D\u95F4\u3001\u4E24\u4FA7\u6362\u70ED\u5DEE\u3002\u53EF\u51CF\u5C0F\u7095\u5BBD\u6216\u6539\u7528\u66F4\u591A\u70DF\u9053\u3002":t.chW<.15?"\u70DF\u9053\u8FC7\u7A84\uFF0C\u963B\u529B\u5927\u3001\u6613\u79EF\u7070\u3002":"\u70DF\u9053\u5BBD\u5EA6\u5408\u7406\u3002"),a("\u70DF\u56F1\u5E95\u90E8\u5185\u5F84",n.chimIn>=.12&&n.chimIn<=.24,`${me(n.chimIn*1e3)} mm`,"\u5E95\u90E8 120~240 mm",n.chimIn<.12?"\u5185\u5F84\u8FC7\u5C0F\uFF0C\u963B\u529B\u5927\u3002":n.chimIn>.24?"\u5185\u5F84\u8FC7\u5927\uFF0C\u62BD\u529B\u8FC7\u5269\u4E14\u6613\u5012\u704C\u3002":"\u7B26\u5408\u8981\u6C42\u3002"),r("\u4E00\u6C27\u5316\u78B3\u98CE\u9669\uFF08\u7076\u53F0\u4F4D\u7F6E\uFF09","site",t.stoveOut?"\u5BA4\u5916\u7076":"\u5BA4\u5185\u7076","\u73B0\u573A\u6838\u5B9E\u62A5\u8B66\u5668\u3001\u901A\u98CE\u53CA\u70DF\u9053\u6C14\u5BC6\u6027",t.stoveOut?"\u8BF7\u540C\u65F6\u68C0\u67E5\u8FC7\u5899\u70DF\u9053\u53CA\u5176\u63A5\u7F1D\u3002":"\u7076\u819B\u4F4D\u4E8E\u5BA4\u5185\uFF0C\u8BF7\u6838\u5B9E\u5367\u5BA4\u7684\u901A\u98CE\u53CA\u62A5\u8B66\u6761\u4EF6\u3002"),t.stoveOut&&a("\u8FC7\u5899\u70DF\u9053\u957F\u5EA6",t.throatLen<=.62,`${me(t.throatLen*1e3)} mm\uFF08\u623F\u95F4\u5899 ${me(t.roomWallT*1e3)} + \u7095\u5899 ${me(n.wallT*1e3)}\uFF09`,"\u5B9C \u2264620 mm",t.throatLen>.62?"\u8FC7\u5899\u70DF\u9053\u504F\u957F\uFF0C\u963B\u529B\u5927\u3001\u6613\u79EF\u7070\u3001\u6E29\u964D\u660E\u663E\u3002\u53EF\u628A\u7095\u5899\u51CF\u8584\u5230 120mm\uFF0C\u6216\u628A\u7076\u7D27\u8D34\u5916\u5899\u3002":"\u957F\u5EA6\u5408\u9002\u3002\u5185\u58C1\u5FC5\u987B\u7528\u6C34\u6CE5\u9EBB\u5200\u7802\u6D46\u62B9\u5149\uFF0C\u4E0D\u5F97\u6709\u7816\u68F1\uFF1B\u9876\u90E8\u505A\u8FC7\u6881\uFF0C\u5E95\u90E8\u4E0D\u5F97\u505A\u6210\u843D\u7070\u819B\u3002"),i}function sh(n,t,e){let{min:i,max:s,step:r}=Ys,a=h=>{let m=h/n.feedKg,p=ih({...n,feedKg:h},t,{Ckang:e.sim.Ckang,V:e.heat.V,QkW:e.sim.QkW*m,QstoveW:e.sim.QstoveW*m});return{feedKg:h,avgT:p.statK.avg}},o=a(s);if(o.avgT<n.surfT)return{matched:!1,...o};let l=a(i);if(l.avgT>n.surfT)return{matched:!1,...l};for(;o.feedKg-l.feedKg>r;){let h=Math.floor((o.feedKg-l.feedKg)/(2*r)),m=a(l.feedKg+h*r);m.avgT<n.surfT?l=m:o=m}return{matched:!0,...n.surfT-l.avgT<o.avgT-n.surfT?l:o}}var rh=[["auto","\u81EA\u52A8\u907F\u8BA9"],...Object.entries(Ce)],la=[{group:"\u6C14\u5019\u533A\u4E0E\u623F\u95F4",open:!0,items:[{k:"climate",label:"\u6C14\u5019\u533A",type:"select",options:Object.entries(Qt).map(([n,t])=>[n,`${t.name}\uFF08${t.sub}\uFF09`]),noteKey:"climate"},{k:"roomL",label:"\u623F\u95F4\u957F",unit:"m",min:2.4,max:8,step:.1},{k:"roomW",label:"\u623F\u95F4\u8FDB\u6DF1",unit:"m",min:2.2,max:6,step:.1},{k:"roomH",label:"\u5C42\u9AD8",unit:"m",min:2.4,max:4,step:.05},{k:"windowW",label:"\u7A97\u5BBD",unit:"m",min:.6,max:3,step:.1},{k:"windowH",label:"\u7A97\u9AD8",unit:"m",min:.6,max:2,step:.05},{k:"envelope",label:"\u56F4\u62A4\u7ED3\u6784\u6761\u4EF6",type:"select",options:Object.entries(Un).map(([n,t])=>[n,t.name]),note:"\u91C7\u6696\u671F\u77ED\u7684\u5730\u533A\uFF0C\u505A\u540A\u9876\u4FDD\u6E29\u901A\u5E38\u6BD4\u52A0\u5927\u706B\u91CF\u66F4\u7701\u94B1\u3002"},{k:"outdoorT",label:"\u5BA4\u5916\u8BBE\u8BA1\u6E29\u5EA6",unit:"\u2103",min:-30,max:10,step:.5,note:"\u5207\u6362\u6C14\u5019\u533A\u65F6\u4F1A\u81EA\u52A8\u5E26\u5165\u8BE5\u533A\u5178\u578B\u503C\uFF0C\u53EF\u518D\u624B\u52A8\u8C03\u6574\u3002"},{k:"outSwing",label:"\u663C\u591C\u6E29\u5DEE",unit:"\u2103",min:0,max:12,step:.5},{k:"indoorT",label:"\u5BA4\u5185\u76EE\u6807\u6E29\u5EA6",unit:"\u2103",min:10,max:22,step:1,note:"\u706B\u7095\u623F\u95F4\u9760\u8F90\u5C04\u53D6\u6696\uFF0C\u5357\u65B9 12~16\u2103 \u5373\u53EF\uFF0C\u5317\u65B9\u53EF\u5230 16~18\u2103\u3002"},{k:"ach",label:"\u6362\u6C14\u6B21\u6570",unit:"\u6B21/h",min:.2,max:1.5,step:.1}]},{group:"\u6237\u578B\u4E0E\u95E8\u7A97",open:!1,items:[{k:"kangWall",label:"\u7095\u4F53\u9760\u5899",type:"select",options:Object.entries(Ce)},{k:"stoveSide",label:"\u9762\u5411\u7095\u770B\u7076\u53F0\u4F4D\u7F6E",type:"select",options:[["left","\u7095\u5DE6\u7AEF"],["right","\u7095\u53F3\u7AEF"]]},{k:"stoveFacing",label:"\u7076\u53E3\u671D\u5411",type:"select",options:[["front","\u671D\u7095\u524D\u65B9"],["side","\u671D\u7095\u7AEF\u5916\u4FA7"]]},{k:"doorWall",label:"\u623F\u95E8\u6240\u5728\u5899",type:"select",options:rh},{k:"doorW",label:"\u623F\u95E8\u5BBD\u5EA6",unit:"m",min:.6,max:1.5,step:.05},{k:"doorOffset",label:"\u623F\u95E8\u8DDD\u5899\u7AEF",unit:"m",min:0,max:7.4,step:.05,note:"\u4FEF\u89C6\u56FE\u4E0A\u65B9\u4E3A\u540E\u5899\u3002\u6A2A\u5899\u4ECE\u53F3\u7AEF\u91CF\uFF0C\u7AD6\u5899\u4ECE\u524D\u7AEF\u91CF\u3002\u95E8\u9AD8 2 m\uFF0C\u6309\u5411\u5185\u5F00\u542F 90\xB0 \u68C0\u67E5\u3002"},{k:"windowWall",label:"\u7A97\u6237\u6240\u5728\u5899",type:"select",options:rh},{k:"windowOffset",label:"\u7A97\u4E2D\u5FC3\u504F\u79FB",unit:"m",min:-3.7,max:3.7,step:.05,note:"0 \u8868\u793A\u5C45\u4E2D\uFF0C\u6B63\u6570\u5411\u53F3\u6216\u5411\u524D\u3002\u81EA\u52A8\u907F\u8BA9\u4F1A\u8C03\u6574\u4F4D\u7F6E\uFF0C\u9009\u5B9A\u5899\u9762\u540E\u6309\u8F93\u5165\u503C\u5E03\u7F6E\u3002"}]},{group:"\u7095\u4F53",open:!0,items:[{k:"autoKang",label:"\u7095\u957F\u81EA\u52A8\u9002\u914D\u623F\u95F4",type:"check"},{k:"kangL",label:"\u7095\u957F",unit:"m",min:1.4,max:4.2,step:.05,dep:"!autoKang"},{k:"kangW",label:"\u7095\u5BBD",unit:"m",min:1.2,max:2.6,step:.05},{k:"type",label:"\u7095\u578B",type:"select",options:Object.entries(Vn).map(([n,t])=>[n,t.name]),noteKey:"type"},{k:"insT",label:"\u4FDD\u6E29\u5C42\u539A",unit:"m",min:.03,max:.35,step:.01,note:"\u843D\u5730\u7095 200~300mm\uFF08\u5E72\u571F/\u7089\u6E23\uFF09\uFF1B\u67B6\u7A7A\u7095 50~80mm\uFF08\u7089\u6E23\u677F\uFF09\u3002"},{k:"flueH",label:"\u70DF\u9053\u9AD8\u5EA6",unit:"m",min:.15,max:.45,step:.01,note:"\u89C4\u8303 180~400mm\u3002"},{k:"slabT",label:"\u7095\u9762\u677F\u539A",unit:"m",min:.06,max:.15,step:.01,note:"\u89C4\u8303\u63A8\u8350 80~100mm\u3002"},{k:"plasterT",label:"\u627E\u5E73\u62B9\u9762\u539A",unit:"m",min:.02,max:.06,step:.005},{k:"wallT",label:"\u7095\u5899\u539A",unit:"m",min:.12,max:.37,step:.01},{k:"slope",label:"\u70DF\u9053\u5761\u5EA6",unit:"\u2030",min:2,max:20,step:1,scale:.001,note:"\u89C4\u8303 \u22655\u2030\u3002\u5E95\u9762\u6CBF\u70DF\u6C14\u6D41\u52A8\u65B9\u5411\u62AC\u9AD8\uFF0C\u70DF\u56F1\u4FA7\u6700\u9AD8\u3002"}]},{group:"\u70DF\u9053\u5F62\u5F0F",open:!0,items:[{k:"flueType",label:"\u70DF\u9053\u5E03\u7F6E",type:"select",options:Object.entries(ke).map(([n,t])=>[n,t.name]),noteKey:"flueType"}]},{group:"\u7076\u53F0\u4E0E\u8FDB\u51FA\u706B\u53E3",open:!0,items:[{k:"stovePos",label:"\u7076\u53F0\u4F4D\u7F6E",type:"select",options:Object.entries(Rr).map(([n,t])=>[n,t.name]),noteKey:"stovePos"},{k:"stoveL",label:"\u7076\u53F0\u957F",unit:"m",min:.6,max:1.4,step:.05},{k:"stoveW",label:"\u7076\u53F0\u5BBD",unit:"m",min:.6,max:1.2,step:.05},{k:"inW",label:"\u8FDB\u706B\u53E3\u5BBD\uFF08\u5589\u773C\uFF09",unit:"m",min:.16,max:.36,step:.01,note:"\u89C4\u8303 200~240mm\u3002"},{k:"inH",label:"\u8FDB\u706B\u53E3\u9AD8",unit:"m",min:.14,max:.3,step:.01,note:"\u89C4\u8303 180~240mm\u3002"},{k:"inTopGap",label:"\u8FDB\u706B\u53E3\u4E0A\u6A90\u8DDD\u677F\u5E95",unit:"m",min:.03,max:.15,step:.01,note:'\u89C4\u8303 50~100mm\u3002\u7559\u51FA"\u706B\u820C"\u7A7A\u95F4\uFF0C\u9632\u6B62\u677F\u5E95\u5C40\u90E8\u8FC7\u70ED\u5F00\u88C2\u3002'},{k:"outW",label:"\u51FA\u70DF\u53E3\u5BBD",unit:"m",min:.14,max:.3,step:.01},{k:"outH",label:"\u51FA\u70DF\u53E3\u9AD8",unit:"m",min:.12,max:.3,step:.01}]},{group:"\u70DF\u56F1",open:!0,items:[{k:"chimIn",label:"\u70DF\u56F1\u5185\u5F84",unit:"m",min:.1,max:.26,step:.01,note:"\u4E0A\u5C0F\u4E0B\u5927\uFF0C\u5E95\u90E8 120~240mm\u3002"},{k:"chimH",label:"\u70DF\u56F1\u603B\u9AD8",unit:"m",min:2.5,max:7,step:.1,note:"\u603B\u9AD8 \u22653.5m \u4E14\u9AD8\u51FA\u5C4B\u810A 0.5m\u3002\u4E0D\u662F\u8D8A\u9AD8\u8D8A\u597D\u3002"}]},{group:"\u71C3\u6599\u4E0E\u8FD0\u884C",open:!0,items:[{k:"fuel",label:"\u71C3\u6599",type:"select",options:Object.entries(en).map(([n,t])=>[n,t.name]),noteKey:"fuel"},{k:"feedKg",label:"\u6BCF\u6B21\u6295\u6599\u91CF",unit:"kg",...Ys},{k:"burnH",label:"\u6BCF\u6B21\u71C3\u70E7\u65F6\u957F",unit:"h",min:.5,max:8,step:.5},{k:"burns",label:"\u6BCF\u5929\u70E7\u706B\u6B21\u6570",unit:"\u6B21",min:1,max:4,step:1},{k:"surfT",label:"\u76EE\u6807\u7095\u9762\u6E29\u5EA6",unit:"\u2103",min:25,max:55,step:1,note:"\u88AB\u8925\u4E0B 30~45\u2103 \u8212\u9002\uFF1B\u8D85\u8FC7 60\u2103 \u4F1A\u70EB\u4F24\u5E76\u52A0\u901F\u5F00\u88C2\u3002"},{k:"_match",label:"",type:"button",text:"\u6309\u76EE\u6807\u7095\u6E29\u81EA\u52A8\u914D\u71C3\u6599"}]},{group:"\u9762\u5C42\u4E0E\u7095\u9762\u677F",open:!1,items:[{k:"finish",label:"\u7095\u9762\u88C5\u9970",type:"select",options:Object.entries(ai).map(([n,t])=>[n,t.name])},{k:"slabType",label:"\u7095\u9762\u677F\u505A\u6CD5",type:"select",options:[["cast","\u73B0\u6D47 C25 \u94A2\u7B4B\u6DF7\u51DD\u571F\u677F"],["precast","\u9884\u5236\u7A7A\u5FC3\u677F\uFF08\u7701\u5DE5\u7701\u94A2\u7B4B\uFF09"]]}]},{group:"\u53C2\u8003\u5355\u4EF7\uFF08\u53EF\u6309\u5F53\u5730\u5B9E\u9645\u6539\uFF09",open:!1,items:[{k:"prices.brick",label:"\u9875\u5CA9\u5B9E\u5FC3\u7816",unit:"\u5143/\u5757"},{k:"prices.cement",label:"\u6C34\u6CE5 P.O42.5",unit:"\u5143/kg"},{k:"prices.sand",label:"\u4E2D\u7C97\u7802",unit:"\u5143/m\xB3"},{k:"prices.gravel",label:"\u788E\u77F3",unit:"\u5143/m\xB3"},{k:"prices.steel",label:"\u87BA\u7EB9\u94A2 \u03A68",unit:"\u5143/kg"},{k:"prices.slag",label:"\u7089\u6E23 / \u5E72\u571F",unit:"\u5143/m\xB3"},{k:"prices.labor",label:"\u74E6\u5DE5",unit:"\u5143/\u5DE5\u65E5"},{k:"prices.labor2",label:"\u5C0F\u5DE5",unit:"\u5143/\u5DE5\u65E5"},{k:"prices.fuelPrice",label:"\u71C3\u6599",unit:"\u5143/kg",note:"\u67F4\u81EA\u780D\u53EF\u586B 0\uFF1B\u5916\u8D2D\u677E\u67F4\u7EA6 0.4~0.6 \u5143/kg\u3002"}]}],Qi=new Map(la.flatMap(n=>n.items.map(t=>[t.k,t]))),mf={std:{},outdoor:{stovePos:"out",autoKang:!0,flueH:.26,feedKg:12},small:{roomL:3,roomW:2.7,roomH:2.7,kangL:2.1,kangW:1.6,windowW:1.2},big:{roomL:4.5,roomW:3.9,roomH:3,kangW:2,windowW:2},elder:{roomL:3.3,roomW:3,roomH:2.7,kangW:1.7,type:"jiakong",insT:.05,windowW:1.2},long:{roomL:4.2,roomW:3,roomH:2.8,kangW:1.7,flueType:"zhidong",kangL:2.95},flower:{flueType:"huadong",kangL:2.35,feedKg:12,burnH:4,burns:2},north:{climate:"huabei",roomL:3.9,roomW:3.6,roomH:2.8,kangW:1.9,envelope:"roof",burns:3,feedKg:12,insT:.18},dongbei:{climate:"dongbei",roomL:4.2,roomW:3.9,roomH:2.8,kangW:2,envelope:"full",flueType:"huadong",burns:3,burnH:4,feedKg:14,insT:.26,chimH:4.8}};function oh(n,t){let e=mf[n],i={...structuredClone(xn),...e};return e.climate&&Ir(i,e),i.prices={...t.prices},i.fuel!==t.fuel&&delete i.prices.fuelPrice,i.optionalItems={...t.optionalItems},i}function Ir(n,t={}){for(let e of["outdoorT","outSwing","indoorT"])Number.isFinite(t[e])||(n[e]=Qt[n.climate][e])}var js=9999999999e-2,qs=n=>n!==null&&typeof n=="object"&&!Array.isArray(n);function Ai(n,t=xn,e=!1){let i=structuredClone(t),s=r=>{if(e)throw new Error("\u53C2\u6570\u65E0\u6548\u6216\u8D85\u51FA\u8303\u56F4\uFF08"+r+"\uFF09")};if(!qs(n))return s("params"),i;typeof n.climate=="string"&&Object.hasOwn(Qt,n.climate)&&(i.climate=n.climate,Ir(i,n));for(let[r,a]of Qi){if(a.type==="button"||r.startsWith("prices.")||!Object.hasOwn(n,r))continue;let o=n[r];if(a.type==="select")a.options.some(([l])=>l===o)?i[r]=o:s(r);else if(a.type==="check")typeof o=="boolean"?i[r]=o:s(r);else if(Number.isFinite(o)){let l=a.scale||1,c=Math.max(a.min,Math.min(a.max,o/l)),h=Math.round((c-a.min)/a.step+1e-9),m=Number(((a.min+h*a.step)*l).toFixed(6));Math.abs(m-o)>1e-9&&s(r),i[r]=m}else s(r)}for(let[r,a]of[["partT",Qi.get("wallT").max],["finishT",Qi.get("slabT").max]]){if(!Object.hasOwn(n,r))continue;let o=n[r];Number.isFinite(o)&&o>0&&o<=a?i[r]=o:s(r)}if(i.fuel!==t.fuel&&delete i.prices.fuelPrice,Object.hasOwn(n,"prices")&&!qs(n.prices)&&s("prices"),qs(n.prices))for(let r of[...Object.keys($n),"baseConcrete","fuelPrice"]){if(!Object.hasOwn(n.prices,r))continue;let a=n.prices[r];a===null&&$n[r]===null?i.prices[r]=null:a===null&&$n[r]===void 0?delete i.prices[r]:Number.isFinite(a)&&a>=0&&a<=js?(Math.abs(we(a)-a)>1e-9&&s("prices."+r),i.prices[r]=we(a)):s("prices."+r)}Object.hasOwn(n,"optionalItems")&&!qs(n.optionalItems)&&s("optionalItems");for(let r of Object.keys(xn.optionalItems)){if(!Object.hasOwn(n.optionalItems??{},r))continue;let a=n.optionalItems[r];typeof a=="boolean"?i.optionalItems[r]=a:s("optionalItems."+r)}return i}function ca(n){try{return JSON.parse(n.replace(/^\uFEFF/,""))}catch{throw new Error("JSON \u683C\u5F0F\u9519\u8BEF\uFF0C\u8BF7\u9009\u62E9\u672C\u5DE5\u5177\u5BFC\u51FA\u7684\u8BBE\u8BA1\u6587\u4EF6")}}function ah(n){let t=typeof n=="string"?ca(n):n;if(!qs(t?.params)||!["roomL","roomW","kangL","kangW","flueType"].every(e=>Object.hasOwn(t.params,e)))throw new Error("\u7F3A\u5C11\u8BBE\u8BA1\u53C2\u6570\uFF0C\u8BF7\u9009\u62E9\u672C\u5DE5\u5177\u5BFC\u51FA\u7684 JSON \u6587\u4EF6");return Ai(t.params,xn,!0)}var ga={surface:"\u7095\u9762",room:"\u5BA4\u6E29"},fa=Object.keys(xn).filter(n=>n!=="prices"&&n!=="optionalItems"),pa=2880,hh=256*1024,xa=4,_a=n=>n!==null&&typeof n=="object"&&!Array.isArray(n),ha=n=>String(n).padStart(2,"0");function gf(n,t){let e=typeof n=="string"&&/^(?:(\d{4})[-/](\d{1,2})[-/](\d{1,2})[ T])?(\d{1,2}):(\d{2})(?::00)?$/.exec(n.trim());if(!e||+e[4]>23||+e[5]>59)throw new Error(`\u7B2C ${t} \u884C\u65F6\u523B\u65E0\u6548\uFF0C\u8BF7\u7528 HH:mm \u6216 YYYY-MM-DD HH:mm\uFF0C\u7CBE\u786E\u5230\u5206\u949F`);let[,i,s,r,a,o]=e,l=ha(a)+":"+o;if(!i)return l;if(+s<1||+s>12||+r<1||+r>new Date(Date.UTC(+i,+s,0)).getUTCDate()||+i<1e3)throw new Error(`\u7B2C ${t} \u884C\u65E5\u671F\u65E0\u6548`);return`${i}-${ha(s)}-${ha(r)} ${l}`}function Ur(n,t=!1){if(!Array.isArray(n)||!n.length||n.length>pa)throw new Error(`\u8BF7\u63D0\u4F9B 1 \u81F3 ${pa} \u884C\u5B9E\u6D4B\u8BB0\u5F55`);let e=new Set,i;return Array.from(n,(r,a)=>{let o=t&&r?.line||a+1;if(!_a(r))throw new Error(`\u7B2C ${o} \u884C\u8BB0\u5F55\u65E0\u6548`);let l=gf(r.time,o);if(i??(i=l.length>5),i!==l.length>5)throw new Error(`\u7B2C ${o} \u884C\u65E5\u671F\u683C\u5F0F\u4E0D\u4E00\u81F4\uFF0C\u8DE8\u5929\u8BB0\u5F55\u8BF7\u5168\u90E8\u5E26\u65E5\u671F`);if(e.has(l))throw new Error(`\u7B2C ${o} \u884C\u65F6\u523B\u91CD\u590D\uFF0C\u8BF7\u5C06\u540C\u4E00\u65F6\u523B\u7684\u4E24\u9879\u6E29\u5EA6\u586B\u5728\u4E00\u884C`);e.add(l);let c={time:l};for(let[h,m]of Object.entries(ga)){let p=r[h];if(p==null||t&&p==="")p=null;else if(t&&/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(p)&&(p=Number(p)),!Number.isFinite(p)||p<-100||p>200)throw new Error(`\u7B2C ${o} \u884C${m}\u8BFB\u6570\u65E0\u6548\uFF0C\u8BF7\u586B \u2212100 \u81F3 200 \u4E4B\u95F4\u7684\u6444\u6C0F\u6E29\u5EA6\u6570\u503C`);c[h]=p}if(c.surface===null&&c.room===null)throw new Error(`\u7B2C ${o} \u884C\u81F3\u5C11\u586B\u5199\u4E00\u9879\u6E29\u5EA6`);return c}).sort((r,a)=>r.time<a.time?-1:r.time>a.time?1:0)}var lh={time:/^(时间|时刻|日期时间|time|datetime|timestamp)$/i,surface:/^(炕面|炕温|炕面温度|surface|tk)$/i,room:/^(室温|室内温度|room|tr)$/i};function ua(n){if(typeof n!="string"||n.length>hh)throw new Error("\u5B9E\u6D4B\u6587\u672C\u8FC7\u957F\u6216\u683C\u5F0F\u65E0\u6548");let t=[];for(let[r,a]of n.split(/\r\n?|\n/).entries()){if(!a.trim())continue;let o=a.split(/[,，;\t；]/).map(l=>l.trim().replace(/^"(.*)"$/,"$1").trim());t.push({line:r+1,cells:o})}if(!t.length)throw new Error("\u8BF7\u586B\u5199\u5B9E\u6D4B\u8BB0\u5F55");let e=t[0].cells.map(r=>{let a=r.replace(/\s|[()（）]|℃|°C/gi,"");return Object.keys(lh).find(o=>lh[o].test(a))}),i=e.some(Boolean);if(i){if(e.some(r=>!r)||!e.includes("time")||e.length<2||new Set(e).size!==e.length)throw new Error("\u8868\u5934\u9700\u5305\u542B\u65F6\u523B\uFF0C\u4EE5\u53CA\u7095\u9762\u6216\u5BA4\u6E29\uFF0C\u5217\u540D\u4E0D\u80FD\u91CD\u590D");t.shift()}let s=i?e:["time","surface","room"];return Ur(t.map(({line:r,cells:a})=>{if(a.length<2||a.length>s.length||i&&a.length!==s.length)throw new Error(`\u7B2C ${r} \u884C\u5217\u6570\u4E0D\u7B26\uFF0C\u8BF7\u7528\u9017\u53F7\u6216\u5236\u8868\u7B26\u5206\u9694\uFF0C\u7F3A\u6D4B\u9879\u7559\u7A7A`);let o={line:r};return a.forEach((l,c)=>{o[s[c]]=l}),o}),!0)}function uh(n){if(!_a(n)||!fa.every(e=>Object.hasOwn(n,e)))throw new Error("\u5B9E\u6D4B\u8BB0\u5F55\u7F3A\u5C11\u539F\u65B9\u6848\u53C2\u6570");let t=e=>Object.fromEntries(fa.map(i=>[i,e[i]]));return t(Ai(t(n),xn,!0))}function dh(n,t){return{version:1,basis:uh(n),samples:Ur(t)}}function va(n){if(n==null)return null;if(!_a(n)||n.version!==1)throw new Error("\u5B9E\u6D4B\u6821\u51C6\u6570\u636E\u7248\u672C\u65E0\u6548");return dh(n.basis,n.samples)}function da(n,t){let e=n.map(s=>s[t]-s.actual),i=s=>e.reduce((r,a)=>r+s(a),0)/e.length;return{mae:i(Math.abs),rmse:Math.sqrt(i(s=>s*s)),bias:i(s=>s)}}function ch(n,t,e,i){let s=n.filter(h=>h[t]!=null).map(h=>{let[m,p]=h.time.slice(-5).split(":").map(Number),d=m*60+p,g=d===0?i:e[d-1];if(!Number.isFinite(g))throw new Error("\u7F3A\u5C11\u8BE5\u65F6\u523B\u7684\u6A21\u62DF\u6E29\u5EA6\uFF0C\u8BF7\u68C0\u67E5\u539F\u65B9\u6848");return{time:h.time,actual:h[t],raw:g}}),r=s.length;if(r<xa)return{points:s,count:r,fitCount:0,testCount:0,offset:null,raw:null,corrected:null};let a=Math.floor(r*2/3),o=-da(s.slice(0,a),"raw").bias;for(let[h,m]of s.entries())m.validation=h>=a,m.corrected=m.raw+o;let l=s.slice(a),c=e.reduce((h,m)=>h+m,0)/e.length;return{count:r,points:s,fitCount:a,testCount:l.length,offset:o,dayMean:c,adjustedMean:c+o,raw:da(l,"raw"),corrected:da(l,"corrected")}}function ma({p:n,r:t,calibration:e}){if(!e)return{status:"empty",count:0};let{samples:i,basis:s}=e,r=i.length,a=uh(n);if(fa.some(c=>s[c]!==a[c]))return{status:"stale",count:r};let o=ch(i,"surface",t.sim.Tk,t.sim.startTk),l=ch(i,"room",t.sim.Tr,t.sim.startTr);return{status:o.testCount||l.testCount?"ready":"insufficient",count:r,surface:o,room:l}}var Ci=n=>(Math.abs(n)<.05?0:n).toFixed(1),fh=n=>(n>=.05?"+":"")+Ci(n),xf=n=>`\u5DF2\u6709 ${n.count} \u6761\uFF0C\u8FD8\u9700 ${xa-n.count} \u6761\u624D\u80FD\u62DF\u5408\u548C\u9A8C\u8BC1\u3002`;function _f(n){let t=(e,i)=>`<tr><th scope="row">${e}</th><td>${Ci(i.mae)}</td><td>${Ci(i.rmse)}</td><td>${fh(i.bias)}</td></tr>`;return`<table class="cal-metrics"><thead><tr><th>\u9A8C\u8BC1\u96C6 \xB7 \u2103</th><th>MAE</th><th>RMSE</th><th>\u504F\u5DEE</th></tr></thead>
    <tbody>${t("\u539F\u59CB",n.raw)}${t("\u6821\u51C6\u540E",n.corrected)}</tbody></table>`}function ph(n,t){if(!t.testCount)return`<p><b>${n}</b>\u3000${xf(t)}</p>`;let e=t.corrected.mae-t.raw.mae>1e-8?'<p class="cal-warning">\u6821\u51C6\u540E\u9A8C\u8BC1\u96C6\u5E73\u5747\u7EDD\u5BF9\u8BEF\u5DEE\u589E\u5927\u3002</p>':"";return`<p><b>${n}\u4FEE\u6B63 ${fh(t.offset)} \u2103</b>\u3000\u62DF\u5408 ${t.fitCount} \u6761 \xB7 \u9A8C\u8BC1 ${t.testCount} \u6761</p>
    <p>24 \u5C0F\u65F6\u5747\u6E29\u3000\u539F\u59CB ${Ci(t.dayMean)} \u2103 \xB7 \u4FEE\u6B63\u540E ${Ci(t.adjustedMean)} \u2103</p>${_f(t)}${e}`}function Nr(n,t=!0){let e=ma(n);if(!e.count)return"";let i=e.status==="stale"?'<p class="cal-warning">\u8BBE\u8BA1\u53C2\u6570\u5DF2\u6539\u53D8\uFF0C\u5B9E\u6D4B\u8BB0\u5F55\u4ECD\u4FDD\u7559\u3002\u8BF7\u5148\u786E\u8BA4\u8FD9\u4E9B\u8BB0\u5F55\u662F\u5426\u9002\u7528\u4E8E\u5F53\u524D\u65B9\u6848\u3002</p>':Object.entries(ga).filter(([s])=>e[s].count).map(([s,r])=>ph(r,e[s])).join("");return`<section class="cal-summary">${t?`<h3>\u5B9E\u6D4B\u6821\u51C6 \xB7 ${e.count} \u4E2A\u65F6\u523B</h3>`:""}${i}
    ${e.status==="ready"?'<p class="cal-muted">\u8BEF\u5DEE\u4EC5\u53D6\u672A\u53C2\u4E0E\u62DF\u5408\u7684\u8BB0\u5F55\uFF0C\u504F\u5DEE\u4E3A\u9884\u6D4B\u51CF\u5B9E\u6D4B\u3002\u6821\u51C6\u4EC5\u4F9B\u5BF9\u7167\uFF0C\u672A\u6539\u52A8\u539F\u6A21\u578B\u3002</p>':""}</section>`}function vf(n,t){let{points:e,count:i,fitCount:s}=n,r=e.flatMap(x=>[x.actual,x.raw,x.corrected??x.raw]),a=Math.floor(Math.min(...r))-1,o=Math.ceil(Math.max(...r))+1,l=x=>i===1?192:36+x*314/(i-1),c=x=>122-(x-a)*110/(o-a),h=(x,f,u)=>i===1?`<circle cx="192" cy="${c(e[0][x])}" fill="${f}" r="3"/>`:`<polyline stroke="${f}" stroke-width="1.8" fill="none" ${u?'stroke-dasharray="5 3"':""}
        points="${e.map((y,_)=>l(_).toFixed(1)+","+c(y[x]).toFixed(1)).join(" ")}"/>`,m=l(s-.5),p=[a,(o+a)/2,o].map(x=>`<line x1="34" x2="352" y1="${c(x)}" y2="${c(x)}" stroke="#e3dccf"/>
      <text x="29" y="${c(x)+3}" text-anchor="end">${x}</text>`).join(""),d=(x,f,u)=>`<text x="${f}" y="155" text-anchor="${u}">${x.time.slice(-11)}</text>`,g=i>100?1.4:3;return`<svg viewBox="0 0 362 163" class="cal-plot" role="img" aria-label="${t}\u5B9E\u6D4B\u4E0E\u9884\u6D4B\u5BF9\u7167\uFF0C\u6309\u8BB0\u5F55\u987A\u5E8F\u7B49\u8DDD\u6392\u5217\uFF0C\u5355\u4F4D\u6444\u6C0F\u5EA6">
    <g fill="#655c50" font-size="10">
      ${s?`<rect x="${m}" y="5" width="${355-m}" height="123" fill="#edf4fb"/>
        <text x="${(m+36)/2}" y="140" text-anchor="middle">\u62DF\u5408</text>
        <text x="${(m+350)/2}" y="140" text-anchor="middle" fill="#1a6fb4">\u9A8C\u8BC1</text>`:""}
      ${p}
      ${h("raw","#bd491b",!0)}
      ${s?h("corrected","#126db1",!1):""}
      ${e.map((x,f)=>`<circle cx="${l(f).toFixed(1)}" cy="${c(x.actual).toFixed(1)}" r="${g}" fill="#29241e"><title>${x.time} \u5B9E\u6D4B ${x.actual} \u2103</title></circle>`).join("")}
      ${i===1?d(e[0],192,"middle"):d(e[0],34,"start")+d(e[i-1],352,"end")}
    </g></svg>`}function yf(n){return`<div class="cal-table-scroll"><table class="cal-metrics"><thead><tr><th>\u65F6\u523B</th><th>\u7528\u9014</th>
    <th>\u5B9E\u6D4B</th><th>\u539F\u59CB</th><th>\u6821\u51C6\u540E</th></tr></thead><tbody>${n.points.map(e=>`<tr><td>${e.time}</td><td>${n.fitCount?e.validation?"\u9A8C\u8BC1":"\u62DF\u5408":"\u5F85\u8865"}</td>
      <td>${e.actual}</td><td>${Ci(e.raw)}</td><td>${n.fitCount?Ci(e.corrected):"\u2014"}</td></tr>`).join("")}</tbody></table></div>`}function bf(n){return Object.entries(ga).filter(([t])=>n[t].count).map(([t,e])=>{let i=n[t];return`<section class="cal-series">${ph(e,i)}
      <div class="cal-legend"><span>\u25CF \u5B9E\u6D4B</span><span>\u2504 \u539F\u59CB</span>${i.testCount?"<span>\u2501 \u6821\u51C6\u540E</span>":""}<small>\u6309\u91C7\u6837\u987A\u5E8F \xB7 \u2103</small></div>
      ${vf(i,e)}
      <details data-channel="${t}"><summary>\u67E5\u770B ${e} \u9010\u6761\u5BF9\u7167\u8868\uFF08${i.count} \u6761\uFF09</summary></details></section>`}).join("")+'<p class="cal-muted">MAE \u4E3A\u5E73\u5747\u7EDD\u5BF9\u8BEF\u5DEE\uFF0CRMSE \u4E3A\u5747\u65B9\u6839\u8BEF\u5DEE\u3002\u504F\u5DEE\u662F\u9884\u6D4B\u51CF\u5B9E\u6D4B\u7684\u5E73\u5747\u503C\uFF0C\u6B63\u503C\u8868\u793A\u9884\u6D4B\u504F\u9AD8\u3002</p>'}var Dr=n=>n.map(t=>[t.time,t.surface,t.room].join(",")).join(`
`);function ya(n){return`\uFEFF\u65F6\u523B,\u7095\u9762,\u5BA4\u6E29\r
`+(n?.length?Dr(n):`06:00,,
09:00,,
12:00,,
15:00,,
18:00,,
21:00,,`).replaceAll(`
`,`\r
`)+`\r
`}function mh(n,t,e,i){let s=t.calibration,r=ma(t).status==="stale";n.innerHTML=`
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
        <p class="cal-muted">\u8F7D\u5165\u4F1A\u66FF\u6362\u8349\u7A3F\uFF0C\u4EC5\u5728\u672C\u673A\u5904\u7406\u3002\u652F\u6301 UTF-8\uFF0C\u6700\u591A 256 KB\u3001${pa} \u884C\u3002\u53D6\u6D88\u53EF\u4FDD\u7559\u539F\u8BB0\u5F55\u3002</p>
        <label class="cal-confirm" ${r?"":"hidden"}><input id="calConfirm" type="checkbox">\u65B9\u6848\u53C2\u6570\u5DF2\u6539\u53D8\u3002\u6211\u786E\u8BA4\u8FD9\u4E9B\u8BB0\u5F55\u9002\u7528\u4E8E\u5F53\u524D\u65B9\u6848\uFF0C\u540C\u610F\u91CD\u65B0\u6821\u51C6\u3002</label>
        <p id="calStatus" role="status" aria-live="polite"></p>
      </section>
      <section class="cal-results">
        <h4>\u7559\u51FA\u9A8C\u8BC1</h4>
        <p class="cal-muted">\u6BCF\u9879\u81F3\u5C11 ${xa} \u6761\u3002\u6309\u65F6\u95F4\u5148\u540E\uFF0C\u7528\u524D 2/3 \u7684\u8BB0\u5F55\uFF08\u5411\u4E0B\u53D6\u6574\uFF09\u8BA1\u7B97\u5E73\u5747\u6E29\u5DEE\uFF0C\u4F5C\u4E3A\u56FA\u5B9A\u4FEE\u6B63\u503C\u3002\u5176\u4F59\u8BB0\u5F55\u53EA\u7528\u4E8E\u9A8C\u8BC1\u3002\u8DE8\u5929\u6309\u76F8\u540C\u65E5\u7A0B\u6BD4\u8F83\uFF0C\u6837\u672C\u5C11\u65F6\u4E0D\u80FD\u63A8\u65AD\u5176\u4ED6\u65E5\u671F\u7684\u8868\u73B0\u3002</p>
        <div id="calPreview"></div>
      </section>
    </div>
    <footer><button type="button" id="calCancel" class="ghost">\u53D6\u6D88</button>
      <button type="button" id="calSave" class="primary">\u4FDD\u5B58\u5B9E\u6D4B</button></footer>`;let a=_=>n.querySelector("#"+_),o=a("calData"),l=a("calFile"),c=a("calStatus"),h=a("calSave"),m=a("calPreview"),p=a("calConfirm"),d=a("calEntry"),g=["calTime","calSurface","calRoom"].map(a);o.value=Dr(s?.samples??[]);let x=null;function f(_){c.textContent=_,c.classList.add("cal-warning"),h.disabled=!0,m.replaceChildren()}function u(_=!0){let b=!o.value.trim();if(h.textContent=b&&s?"\u4FDD\u5B58\u5E76\u6E05\u9664\u8BB0\u5F55":"\u4FDD\u5B58\u5B9E\u6D4B",c.classList.remove("cal-warning"),b)return c.textContent=s?"\u4FDD\u5B58\u540E\u5C06\u6E05\u9664\u672C\u65B9\u6848\u5B9E\u6D4B\u8BB0\u5F55\u3002":"",m.innerHTML='<p class="cal-empty">\u5F55\u5165\u8BB0\u5F55\u540E\uFF0C\u6B64\u5904\u4F1A\u663E\u793A\u5B9E\u6D4B\u70B9\u4E0E\u539F\u59CB\u9884\u6D4B\u3002\u6570\u636E\u8DB3\u591F\u65F6\u53EF\u67E5\u770B\u6821\u51C6\u7ED3\u679C\u3002</p>',h.disabled=!s,null;try{let L=ua(o.value),A=dh(t.p,L);if(h.disabled=r&&!p.checked,m.replaceChildren(),h.disabled){c.classList.add("cal-warning"),c.textContent="\u8BF7\u6838\u5B9E\u65B9\u6848\u4E0E\u8BB0\u5F55\u7684\u5173\u8054\u540E\u518D\u4FDD\u5B58\u3002";return}if(!_)return A;let R=ma({...t,calibration:A});c.textContent=`\u5171 ${L.length} \u4E2A\u65F6\u523B \xB7 \u7095\u9762 ${R.surface.count} \u6761 \xB7 \u5BA4\u6E29 ${R.room.count} \u6761`,m.innerHTML=bf(R);for(let E of m.querySelectorAll("details"))E.addEventListener("toggle",()=>{E.open&&!E.querySelector("table")&&E.insertAdjacentHTML("beforeend",yf(R[E.dataset.channel]))});return A}catch(L){f(L.message)}}d.onsubmit=_=>{_.preventDefault(),x=null;try{let[b,L,A]=g.map(v=>v.value.trim()),R=Ur([{time:b,surface:L,room:A}],!0),E=o.value.trim()?ua(o.value):[];o.value=Dr(Ur([...E,...R])),d.reset(),g[0].focus(),u()}catch(b){f(b.message)}};function y(){x=null,g.some(_=>_.value.trim())?f("\u8BF7\u5148\u6DFB\u52A0\u5355\u6761\u8BB0\u5F55\uFF0C\u6216\u6E05\u7A7A\u4E0A\u65B9\u8F93\u5165\u540E\u518D\u4FDD\u5B58\u3002"):u()}d.oninput=o.oninput=p.onchange=y,a("calClear").onclick=()=>{o.value="",d.reset(),y()},a("calLoad").onclick=()=>l.click(),a("calTemplate").onclick=()=>i("\u6D4B\u6E29\u8BB0\u5F55\u6A21\u677F.csv",ya(),"text/csv;charset=utf-8"),l.onchange=async()=>{let _=l.files[0];if(!_)return;l.value="",x=_;let b=()=>x===_&&n.open&&o.isConnected;h.disabled=!0,c.classList.remove("cal-warning"),c.textContent="\u6B63\u5728\u8BFB\u53D6\u6D4B\u6E29\u8BB0\u5F55\u2026";try{if(_.size>hh)throw new Error("\u6587\u4EF6\u8FC7\u5927\uFF0C\u8BF7\u9009\u62E9 256 KB \u4EE5\u5185\u7684\u5B9E\u6D4B\u6587\u4EF6");let L=await _.text();if(!b())return;o.value=Dr(ua(L)),d.reset(),y()}catch(L){if(!b())return;y(),c.classList.add("cal-warning"),c.textContent=`\u672A\u8F7D\u5165\u6587\u4EF6\uFF0C\u539F\u8349\u7A3F\u5DF2\u4FDD\u7559\u3002${L.message}`}},a("calCancel").onclick=()=>n.close(),h.onclick=()=>{let _=u(!1);_===void 0||h.disabled||(e(_),n.close())},u(),n.showModal()}var te=[{id:"survey",title:"\u73B0\u573A\u52D8\u5BDF\u4E0E\u653E\u7EBF\u5B9A\u4F4D",phase:"\u51C6\u5907",dur:"0.5 \u5929",goal:"\u786E\u8BA4\u623F\u95F4\u5C3A\u5BF8\u3001\u7095\u7684\u4F4D\u7F6E\u3001\u70DF\u56F1\u51FA\u53E3\u4F4D\u7F6E\uFF0C\u628A\u6240\u6709\u5C3A\u5BF8\u5F39\u7EBF\u5230\u5730\u9762\u548C\u5899\u4E0A\u3002",tools:["\u5377\u5C3A 5m","\u58A8\u6597 / \u5F39\u7EBF","\u6C34\u5E73\u5C3A","\u7EBF\u5760","\u94C5\u7B14","\u76F8\u673A\uFF08\u62CD\u7167\u7559\u5B58\uFF09"],materials:["\u2014"],points:["\u91CF\u623F\u95F4\u51C0\u957F\u3001\u51C0\u5BBD\u3001\u5C42\u9AD8\uFF0C\u786E\u8BA4\u7095\u4F53\u548C\u7076\u53F0\u6240\u5728\u5899\u4F53\u662F\u5426\u4E3A\u627F\u91CD\u5899\u3002","\u5BF9\u7167\u5E73\u9762\u56FE\u590D\u6838\u7095\u7684\u4F4D\u7F6E\u548C\u95E8\u7A97\u5F00\u53E3\u3002\u7095\u524D\u7559\u51FA \u22650.6m \u6D3B\u52A8\u7A7A\u95F4\u3002","\u786E\u5B9A\u7076\u53F0\u4F4D\u7F6E\u548C\u70DF\u56F1\u4F4D\u7F6E\u3002\u56DE\u6D1E\u5F0F\u70DF\u56F1\u4E0E\u7076\u540C\u5728\u4E00\u7AEF\uFF1B\u76F4\u6D1E\u5F0F\u70DF\u56F1\u5728\u7095\u7684\u53E6\u4E00\u7AEF\u3002","\u7528\u58A8\u6597\u5728\u5730\u9762\u5F39\u51FA\uFF1A\u7095\u5916\u8F6E\u5ED3\u7EBF\u3001\u5185\u8154\u7EBF\u3001\u70DF\u9053\u9694\u5899\u4E2D\u5FC3\u7EBF\u3001\u7076\u53F0\u8F6E\u5ED3\u3001\u70DF\u56F1\u8F6E\u5ED3\u3002","\u5728\u5899\u4E0A\u5F39\u51FA\u7095\u9762\u6807\u9AD8\u7EBF\uFF08\u7095\u9AD8\uFF09\u3001\u7076\u53F0\u6807\u9AD8\u7EBF\u3001\u8FDB\u706B\u53E3\u4F4D\u7F6E\u3002","\u786E\u8BA4\u70DF\u56F1\u7A7F\u5C4B\u9762\u4F4D\u7F6E\uFF0C\u907F\u5F00\u5C4B\u67B6\u3001\u6AA9\u6761\u548C\u7535\u7EBF\u3002"],accept:"\u6240\u6709\u7EBF\u5F39\u5B8C\u3001\u5C3A\u5BF8\u4E0E\u56FE\u7EB8\u4E00\u81F4\uFF1B\u7095\u9762\u6807\u9AD8\u7EBF\u6C34\u5E73\uFF1B\u70DF\u56F1\u4F4D\u7F6E\u4E0A\u65B9\u65E0\u6881\u3001\u65E0\u7535\u7EBF\u3002",mistakes:["\u6CA1\u91CF\u5C42\u9AD8\u5C31\u5B9A\u70DF\u56F1\u4F4D\u7F6E\uFF0C\u7ED3\u679C\u70DF\u56F1\u88AB\u5C4B\u67B6\u6321\u4F4F\u3002","\u7095\u8D34\u5916\u5899\u5374\u4E0D\u505A\u4FDD\u6E29\uFF0C\u51AC\u5929\u5916\u5899\u8FD4\u6F6E\u4F1A\u5E26\u8D70\u5927\u91CF\u70ED\u91CF\u3002"],local:"\u51AC\u5B63\u6E7F\u51B7\u3001\u5BA4\u5185\u5916\u6E29\u5DEE\u4E0D\u5927\u4F46\u6E7F\u5EA6\u9AD8\u7684\u5730\u533A\uFF0C\u7095\u5C3D\u91CF\u9760\u5185\u5899\uFF1B\u5982\u679C\u53EA\u80FD\u9760\u5916\u5899\uFF0C\u52A1\u5FC5\u5728\u7095\u4F53\u4E0E\u5916\u5899\u4E4B\u95F4\u52A0\u4E00\u5C42\u4FDD\u6E29\u3002",localBy:{huabei:"\u5317\u65B9\u51AC\u5B63\u5BA4\u5185\u5916\u6E29\u5DEE\u5927\uFF0C\u7095\u9760\u5916\u5899\u65F6\u70ED\u91CF\u635F\u5931\u660E\u663E\uFF0C\u540C\u6837\u5EFA\u8BAE\u52A0\u4FDD\u6E29\u5C42\u3002",dongbei:"\u4E25\u5BD2\u5730\u533A\u5916\u5899\u4E00\u4FA7\u6E29\u5DEE\u53EF\u8FBE 40\u2103 \u4EE5\u4E0A\uFF0C\u7095\u4F53\u4E0E\u5916\u5899\u4E4B\u95F4\u5FC5\u987B\u7559\u4FDD\u6E29\u5C42\uFF0C\u5426\u5219\u7095\u9762\u70ED\u91CF\u5927\u534A\u88AB\u5916\u5899\u5438\u8D70\u3002"},view:{cam:"top",explode:0,hide:[]},highlight:[],variants:{out:{extraPoints:["\u5148\u5B9A\u7076\u95F4\u4F4D\u7F6E\u3002\u7076\u53F0\u7D27\u8D34\u5367\u5BA4\u5916\u5899\uFF0C\u7076\u95F4\u5730\u9762\u4E0E\u5BA4\u5185\u540C\u9AD8\u6216\u6BD4\u5BA4\u5185\u4F4E 20~50mm\uFF08\u9632\u96E8\u6C34\u5012\u704C\uFF09\u3002","\u5BA4\u5916\u7076\u6A21\u578B\u4E2D\u7684\u7095\u4F53\u7D27\u8D34\u7076\u95F4\u4E00\u4FA7\u7684\u5899\uFF0C\u8FC7\u5899\u70DF\u9053\u4F4D\u7F6E\u548C\u5BC6\u5C01\u6761\u4EF6\u9700\u73B0\u573A\u590D\u6838\u3002","\u5BA4\u5916\u7076\uFF1A\u56DE\u6D1E\u5F0F\u65F6\u70DF\u56F1\u4E5F\u780C\u5728\u5899\u5916\uFF08\u7076\u95F4\u4E00\u4FA7\uFF09\uFF0C\u4E0E\u7076\u5171\u7528\u4E00\u9762\u5899\u3002"]}}},{id:"damp",title:"\u5730\u9762\u627E\u5E73\u4E0E\u9632\u6F6E\u5C42",phase:"\u57FA\u7840",dur:"0.5 \u5929",goal:"\u628A\u7095\u5E95\u5730\u9762\u505A\u5E73\u3001\u5E72\u71E5\uFF0C\u5E76\u94FA\u6EE1\u9632\u6F6E\u5C42\u2014\u2014\u8FD9\u662F\u505A\u706B\u7095\u6700\u5BB9\u6613\u5FFD\u7565\u3001\u540E\u679C\u6700\u4E25\u91CD\u7684\u4E00\u6B65\u3002",tools:["\u626B\u5E1A","\u62B9\u5B50","\u538B\u8F8A","\u7F8E\u5DE5\u5200"],materials:["1:3 \u6C34\u6CE5\u7802\u6D46\uFF08\u627E\u5E73\uFF09","0.2mm \u805A\u4E59\u70EF\u9632\u6F6E\u8584\u819C"],points:["\u6E05\u7406\u5730\u9762\u6D6E\u7070\u3001\u6CB9\u6C61\uFF0C\u51F8\u8D77\u5904\u51FF\u5E73\uFF0C\u51F9\u5904\u7528 1:3 \u6C34\u6CE5\u7802\u6D46\u8865\u5E73\u3002","\u5730\u9762\u5FC5\u987B\u5E72\u71E5\u3002\u5357\u65B9\u56DE\u5357\u5929\u3001\u6885\u96E8\u5B63\u5730\u9762\u8FD4\u6F6E\u4E25\u91CD\uFF0C\u5EFA\u8BAE\u9009\u8FDE\u7EED\u6674\u5929\u65BD\u5DE5\u3002","\u6EE1\u94FA\u9632\u6F6E\u5851\u6599\u8584\u819C\uFF0C\u642D\u63A5 \u2265100mm\uFF0C\u7528\u80F6\u5E26\u7C98\u7262\uFF0C\u56DB\u5468\u6CBF\u7095\u5899\u4E0A\u7FFB 150mm\u3002","\u8584\u819C\u4E0A\u518D\u62B9\u4E00\u5C42 20~30mm \u6C34\u6CE5\u7802\u6D46\u4FDD\u62A4\u5C42\uFF08\u907F\u514D\u540E\u7EED\u780C\u7816\u628A\u8584\u819C\u6233\u7834\uFF09\u3002"],accept:"\u5730\u9762\u5E73\u6574\uFF082m \u9760\u5C3A\u9AD8\u5DEE \u22645mm\uFF09\uFF1B\u9632\u6F6E\u5C42\u5B8C\u6574\u65E0\u7834\u6D1E\u3001\u642D\u63A5\u4E25\u5BC6\uFF1B\u4E0A\u7FFB\u5230\u4F4D\u3002",mistakes:["\u7701\u6389\u9632\u6F6E\u5C42\u3002\u7ED3\u679C\uFF1A\u7095\u4F53\u5438\u6F6E\uFF0C\u5347\u6E29\u6162\u4E00\u534A\uFF0C\u7095\u9762\u5192\u6F6E\u6C14\u3001\u5899\u53D1\u9709\u3002","\u8584\u819C\u6709\u7834\u6D1E\u6CA1\u8865\uFF0C\u6F6E\u6C14\u4ECE\u7834\u6D1E\u4E0A\u6765\u3002"],local:'\u5357\u65B9\u5E74\u964D\u6C34\u91CF 1400~1700mm\uFF0C4\u20146 \u6708\u5360\u5168\u5E74 45% \u4EE5\u4E0A\uFF0C\u5730\u4E0B\u6C34\u4F4D\u9AD8\u3002\u9632\u6F6E\u5C42\u662F"\u5FC5\u505A\u9879"\uFF0C\u4E0D\u662F"\u53EF\u9009\u9879"\u3002',localBy:{huabei:"\u5317\u65B9\u964D\u6C34\u5C11\u3001\u5730\u4E0B\u6C34\u4F4D\u4F4E\uFF0C\u9632\u6F6E\u5C42\u4ECD\u8981\u505A\uFF08\u9632\u6B62\u5730\u9762\u8FD4\u6F6E\uFF09\uFF0C\u4F46\u4E0D\u5FC5\u6309\u5357\u65B9\u6807\u51C6\u52A0\u539A\u3002",dongbei:"\u4E25\u5BD2\u5730\u533A\u9632\u6F6E\u5C42\u8FD8\u8981\u517C\u987E\u9632\u51BB\u80C0\uFF0C\u5730\u9762\u5FC5\u987B\u505A\u5728\u51BB\u571F\u7EBF\u4EE5\u4E0B\u6216\u505A\u9632\u51BB\u80C0\u5904\u7406\u3002"},view:{cam:"iso",explode:.15,hide:["finish","plaster","slab","partition","furniture"]},highlight:["damp"]},{id:"insulation",title:"\u4FDD\u6E29\u84C4\u70ED\u5C42\u4E0E\u70DF\u9053\u627E\u5761",phase:"\u57FA\u7840",dur:"1 \u5929",goal:"\u5728\u7095\u6D1E\u5E95\u90E8\u94FA\u5E72\u571F\u6216\u7089\u6E23\uFF0C\u65E2\u4FDD\u6E29\u53C8\u84C4\u70ED\uFF1B\u540C\u65F6\u628A\u70DF\u9053\u5E95\u9762\u505A\u6210\u659C\u5761\uFF0C\u8BA9\u70DF\u6C14\u987A\u7545\u6D41\u5411\u70DF\u56F1\u3002",tools:["\u6728\u592F / \u5E73\u677F\u592F","\u94C1\u9539","\u6C34\u5E73\u5C3A","\u5377\u5C3A"],materials:["\u5E72\u71E5\u9EC4\u571F\u6216\u7089\u6E23\uFF08\u672C\u5730\u77FF\u77F3\u6E23\u3001\u7089\u6E23\u5747\u53EF\uFF09"],points:["\u843D\u5730\u7095\uFF1A\u94FA 200~300mm \u539A\u5E72\u571F\u6216\u7089\u6E23\uFF0C\u5206\u5C42\u592F\u5B9E\uFF0C\u6BCF\u5C42 \u2264100mm\u3002","\u6750\u6599\u5FC5\u987B\u5E72\u71E5\u3002\u6293\u4E00\u628A\u63E1\u7D27\u540E\u677E\u5F00\u80FD\u6563\u5F00\uFF0C\u8BF4\u660E\u542B\u6C34\u7387\u5408\u683C\u3002","\u627E\u5761\uFF1A\u70DF\u9053\u5E95\u9762\u6CBF\u70DF\u6C14\u6D41\u52A8\u65B9\u5411\u9010\u6BB5\u62AC\u9AD8\uFF0C\u5761\u5EA6\u4E0D\u5C0F\u4E8E 5\u2030\u3002\u56DE\u6D1E\u5F0F\u5728\u6298\u8FD4\u901A\u9053\u5904\u4E3A\u6B21\u9AD8\u70B9\u3001\u70DF\u56F1\u8FDB\u53E3\u5904\u6700\u9AD8\u3002","\u67B6\u7A7A\u7095\uFF1A\u5148\u6D47 100mm \u6DF7\u51DD\u571F\u5E95\u677F\uFF0C\u677F\u4E0A\u94FA 50~80mm \u7089\u6E23\u4FDD\u6E29\u677F\u3002"],accept:"\u57AB\u5C42\u592F\u5B9E\uFF08\u811A\u8E29\u65E0\u660E\u663E\u4E0B\u6C89\uFF09\uFF1B\u70DF\u9053\u5E95\u9762\u5761\u5EA6 \u22655\u2030\uFF1B\u57AB\u5C42\u8868\u9762\u65E0\u79EF\u6C34\u3002",mistakes:["\u7528\u6E7F\u571F\u6216\u6E7F\u7089\u6E23\u3002\u6C34\u5206\u84B8\u53D1\u8981\u5438\u5927\u91CF\u70ED\uFF0C\u65B0\u7095\u5934\u4E24\u5929\u6839\u672C\u70E7\u4E0D\u70ED\u3002","\u4E0D\u505A\u627E\u5761\uFF0C\u70DF\u6C14\u6EDE\u7559\u3001\u79EF\u7070\uFF0C\u751A\u81F3\u5012\u70DF\u3002"],local:"\u5357\u65B9\u571F\u58E4\u542B\u6C34\u91CF\u9AD8\uFF0C\u6316\u51FA\u6765\u7684\u571F\u4E00\u5B9A\u8981\u644A\u5F00\u6652\u5E72\u518D\u7528\uFF0C\u6216\u8005\u76F4\u63A5\u4E70\u7089\u6E23\uFF08\u77FF\u77F3\u6E23\u4E00\u822C 70~80 \u5143/m\xB3\uFF09\u3002",localBy:{huabei:"\u5317\u65B9\u9EC4\u571F\u5E72\u71E5\uFF0C\u53EF\u4EE5\u76F4\u63A5\u53D6\u7528\uFF0C\u4F46\u540C\u6837\u8981\u8FC7\u7B5B\u3001\u4E0D\u80FD\u542B\u6742\u7269\u3002",dongbei:"\u4E25\u5BD2\u5730\u533A\u5EFA\u8BAE\u7528\u7089\u6E23\u6216\u73CD\u73E0\u5CA9\uFF0C\u5BFC\u70ED\u7CFB\u6570\u4F4E\u3001\u84C4\u70ED\u597D\uFF0C\u4E14\u4E0D\u53D7\u51BB\u878D\u5F71\u54CD\u3002"},view:{cam:"iso",explode:.3,hide:["finish","plaster","slab","furniture"]},highlight:["ins"]},{id:"kangwall",title:"\u780C\u7B51\u7095\u5899",phase:"\u4E3B\u4F53",dur:"1 \u5929",goal:"\u780C\u51FA\u7095\u4F53\u7684\u5916\u6846\u2014\u2014\u524D\u5899\uFF08\u7095\u6CBF\u5899\uFF09\u548C\u4E24\u4FA7\u5C71\u5899\u3002\u540E\u5899\u76F4\u63A5\u501F\u7528\u623F\u95F4\u7684\u5899\u3002",tools:["\u74E6\u5200","\u7070\u6876","\u7EBF\u5760","\u6C34\u5E73\u5C3A","\u76AE\u6570\u6746","\u5207\u5272\u673A\uFF08\u5207\u7816\uFF09"],materials:["\u9875\u5CA9\u5B9E\u5FC3\u7816 240\xD7115\xD753\uFF08MU10\uFF09","1:3 \u6C34\u6CE5\u7802\u6D46"],points:["\u7816\u63D0\u524D 1 \u5929\u6D47\u6C34\u6E7F\u6DA6\uFF08\u65AD\u9762\u6E7F\u6DA6\u6DF1\u5EA6 8~10mm\uFF09\uFF0C\u780C\u5B8C\u8868\u9762\u4E0D\u8FD4\u767D\u3002",'\u91C7\u7528"\u4E09\u4E00"\u780C\u6CD5\u6216"\u4E8C\u4E00"\u780C\u6CD5\uFF0C\u7070\u7F1D 8~12mm\uFF0C\u7802\u6D46\u9971\u6EE1\u5EA6 \u226580%\u3002',"\u5148\u780C\u89D2\u3001\u540E\u62C9\u7EBF\u780C\u4E2D\u95F4\uFF0C\u7528\u76AE\u6570\u6746\u63A7\u5236\u6BCF\u76AE\u9AD8\u5EA6\uFF0853mm \u7816 + 10mm \u7070\u7F1D = 63mm\uFF09\u3002","\u540C\u4E00\u65E5\u5185\u780C\u7B51\u9AD8\u5EA6\u4E0D\u8D85\u8FC7 1.5m\u3002","\u780C\u5230\u7095\u9762\u677F\u5E95\u6807\u9AD8\u65F6\uFF0C\u5899\u9876\u5FC5\u987B\u627E\u5E73\uFF08\u7528\u6C34\u5E73\u5C3A\u9010\u70B9\u68C0\u67E5\uFF09\uFF0C\u5426\u5219\u7095\u9762\u677F\u4F1A\u7FD8\u66F2\u3001\u5F00\u88C2\u3002","\u524D\u5899\u4E0A\u6309\u56FE\u7EB8\u9884\u7559\u6E05\u626B\u53E3\uFF08120\xD7120mm\uFF09\uFF0C\u67B6\u7A7A\u7095\u8FD8\u8981\u7559\u901A\u98CE\u53E3\u3002"],accept:"\u5899\u9762\u5782\u76F4\u5EA6\u504F\u5DEE \u22645mm/2m\uFF1B\u5899\u9876\u6807\u9AD8\u504F\u5DEE \u2264\xB15mm\uFF1B\u7070\u7F1D\u9971\u6EE1\u3001\u7EC4\u780C\u6B63\u786E\u3001\u65E0\u901A\u7F1D\u3002",mistakes:["\u5899\u9876\u4E0D\u627E\u5E73\u5C31\u652F\u6A21\uFF0C\u7095\u9762\u677F\u4E00\u8FB9\u539A\u4E00\u8FB9\u8584\uFF0C\u5F00\u88C2\u6F0F\u70DF\u3002","\u7816\u4E0D\u6D47\u6C34\u76F4\u63A5\u780C\uFF0C\u7802\u6D46\u5931\u6C34\u8FC7\u5FEB\u3001\u5F3A\u5EA6\u4E0D\u8DB3\u3002"],local:"\u9875\u5CA9\u5B9E\u5FC3\u7816\uFF08240\xD7115\xD753\uFF092025 \u5E74\u4E0B\u534A\u5E74\u5357\u65B9\u67D0\u53BF\u653F\u5E9C\u4FE1\u606F\u4EF7\u7EA6 340~440 \u5143/\u5343\u5757\uFF0C\u5404\u5730\u5DEE\u5F02\u8F83\u5927\uFF0C\u91C7\u8D2D\u65F6\u4EE5\u5F53\u5730\u6700\u65B0\u4FE1\u606F\u4EF7\u4E3A\u51C6\u3002",localBy:{huabei:"\u5317\u65B9\u5E38\u7528\u70E7\u7ED3\u666E\u901A\u7816\u6216\u7C89\u7164\u7070\u7816\uFF0C\u5F3A\u5EA6\u7B49\u7EA7\u4E0D\u4F4E\u4E8E MU10\uFF1B\u4EF7\u683C\u6309\u5F53\u5730\u4FE1\u606F\u4EF7\u3002",dongbei:"\u4E25\u5BD2\u5730\u533A\u780C\u4F53\u8981\u8003\u8651\u6297\u51BB\u6027\uFF0C\u7816\u7684\u51BB\u878D\u5FAA\u73AF\u6B21\u6570\u8981\u8FBE\u6807\uFF0C\u7802\u6D46\u5F3A\u5EA6\u4E0D\u4F4E\u4E8E M5\u3002"},view:{cam:"iso",explode:.35,hide:["finish","plaster","slab","furniture"]},highlight:["kangWall"]},{id:"ports",title:"\u780C\u7B51\u8FDB\u706B\u53E3\uFF08\u5589\u773C\uFF09\u4E0E\u51FA\u70DF\u53E3",phase:"\u4E3B\u4F53",dur:"0.5 \u5929",goal:'\u5728\u7076\u4E0E\u7095\u4E4B\u95F4\u3001\u7095\u4E0E\u70DF\u56F1\u4E4B\u95F4\u5404\u7559\u4E00\u4E2A\u5C3A\u5BF8\u51C6\u786E\u7684\u901A\u9053\u53E3\u2014\u2014\u8FD9\u662F\u706B\u7095"\u597D\u4E0D\u597D\u70E7"\u7684\u5173\u952E\u3002',tools:["\u74E6\u5200","\u5377\u5C3A","\u6C34\u5E73\u5C3A","\u89D2\u94A2\u8FC7\u6881"],materials:["\u9875\u5CA9\u7816","1:3 \u6C34\u6CE5\u7802\u6D46","\u222050\xD75 \u89D2\u94A2\u8FC7\u6881"],points:["\u8FDB\u706B\u53E3\uFF08\u5589\u773C\uFF09\u5BBD\u5EA6 200~240mm\u3001\u9AD8\u5EA6 180~240mm\uFF0C\u4E0A\u6A90\u5FC5\u987B\u4F4E\u4E8E\u7095\u9762\u677F\u4E0B\u8868\u9762 50~100mm\u3002","\u8FDB\u706B\u53E3\u4E0A\u6CBF\u7528\u8FC7\u6881\uFF08\u89D2\u94A2\u6216\u94A2\u7B4B\u7816\uFF09\u627F\u91CD\uFF0C\u4E0D\u80FD\u8BA9\u7816\u60AC\u7A7A\u3002",'\u5589\u773C\u5904\u780C"\u706B\u820C"\uFF1A\u628A\u53E3\u505A\u6210\u5587\u53ED\u5F62\u8FDB\u53E3\uFF0C\u51CF\u5C0F\u70DF\u6C14\u963B\u529B\uFF1B\u4E0D\u8981\u505A\u6210\u843D\u7070\u819B\uFF08\u6613\u79EF\u7070\uFF09\u3002',"\u51FA\u70DF\u53E3\u5F00\u5728\u70DF\u56F1\u6240\u5728\u4E00\u4FA7\u7684\u7095\u5899\u4E0A\uFF0C\u5BBD 180~220mm\uFF0C\u5E95\u9762\u6807\u9AD8\u8981\u9AD8\u4E8E\u70DF\u9053\u6700\u9AD8\u5E95\u9762\u3002","\u4E24\u4E2A\u53E3\u7684\u4F4D\u7F6E\u5FC5\u987B\u4E0E\u7076\u819B\u3001\u70DF\u56F1\u5185\u8154\u5BF9\u6B63\uFF0C\u7528\u7EBF\u5760\u548C\u5377\u5C3A\u53CD\u590D\u6838\u5BF9\u3002"],accept:"\u8FDB\u706B\u53E3\u4E0A\u6A90\u8DDD\u7095\u9762\u677F\u5E95 50~100mm\uFF1B\u51FA\u70DF\u53E3\u5E95\u4E0D\u4F4E\u4E8E\u70DF\u9053\u6700\u9AD8\u5E95\u9762\uFF1B\u4E24\u53E3\u4E0E\u7076\u819B\u3001\u70DF\u56F1\u5BF9\u6B63\u3002",mistakes:["\u8FDB\u706B\u53E3\u9876\u8D34\u7740\u7095\u9762\u677F\u5E95\u3002\u70DF\u6C14\u4E00\u8FDB\u7095\u5C31\u51B2\u5237\u677F\u5E95\uFF0C\u5C40\u90E8\u8FC7\u70ED\u5F00\u88C2\u3002","\u53EA\u6839\u636E\u8FDB\u51FA\u70DF\u53E3\u7684\u76F8\u5BF9\u5927\u5C0F\u5224\u65AD\u62BD\u529B\u548C\u5012\u70DF\u98CE\u9669\u3002"],local:"\u8FDB\u51FA\u70DF\u53E3\u5C3A\u5BF8\u9700\u7ED3\u5408\u7076\u5177\u548C\u70DF\u9053\u73B0\u573A\u590D\u6838\u3002",view:{cam:"left",explode:.2,hide:["finish","plaster","slab","furniture"]},highlight:["port"],variants:{out:{goal:'\u5728\u5899\u5916\u7684\u7076\u4E0E\u7095\u4E4B\u95F4\u780C\u51FA"\u8FC7\u5899\u70DF\u9053"\uFF0C\u5E76\u7559\u597D\u51FA\u70DF\u53E3\u2014\u2014\u8FD9\u662F\u5BA4\u5916\u7076\u597D\u4E0D\u597D\u70E7\u7684\u5173\u952E\u3002',view:{explode:.2,hide:["finish","plaster","slab","furniture"],pos:(n,t)=>[t.throatX0-1.9,t.kangH+1.7,t.inZ+2.7],tgt:(n,t)=>[(t.throatX0+t.throatX1)/2,t.inBot+.12,t.inZ]},extraPoints:["\u8FC7\u5899\u70DF\u9053\u8981\u8FDE\u7A7F\u4E24\u9053\u5899\uFF1A\u623F\u95F4\u5899 240mm + \u7095\u5899 240mm\uFF0C\u5408\u8BA1\u7EA6 480mm\u3002\u622A\u9762\u4E0E\u5589\u773C\u4E00\u81F4\uFF08\u5BBD 200~240\u3001\u9AD8 180~240\uFF09\u3002","\u7A7F\u5899\u6D1E\u53E3\u4E0A\u6CBF\u5FC5\u987B\u505A\u8FC7\u6881\uFF08\u222050\xD75 \u89D2\u94A2\u6216\u94A2\u7B4B\u7816\uFF09\uFF0C\u4E0D\u80FD\u8BA9\u7816\u60AC\u7A7A\u3002","\u8FC7\u5899\u70DF\u9053\u5185\u58C1\u7528\u6C34\u6CE5\u9EBB\u5200\u7802\u6D46\u62B9\u5149\uFF0C\u4E0D\u5F97\u7559\u7816\u68F1\uFF1B\u5E95\u90E8\u505A\u5E73\uFF0C\u4E0D\u8981\u505A\u843D\u7070\u819B\u3002","\u8FC7\u5899\u70DF\u9053\u4E0E\u623F\u95F4\u5899\u3001\u7095\u5899\u7684\u63A5\u7F1D\u662F\u6F0F\u70DF\u9AD8\u53D1\u70B9\uFF0C\u780C\u5B8C\u7ACB\u5373\u7528 1:2 \u6C34\u6CE5\u9EBB\u5200\u7802\u6D46\u5C01\u5835\u3002"],extraMistakes:["\u8FC7\u5899\u70DF\u9053\u5185\u58C1\u4E0D\u62B9\u5149\uFF0C\u7816\u68F1\u6302\u7070\u3001\u963B\u529B\u5927\uFF0C\u70E7\u4E24\u5929\u5C31\u5835\u3002","\u7A7F\u5899\u6D1E\u53E3\u6CA1\u505A\u8FC7\u6881\uFF0C\u7816\u88AB\u538B\u88C2\u3001\u6F0F\u70DF\u3002"]}}},{id:"flues",title:"\u780C\u7B51\u70DF\u9053\u9694\u5899\uFF08\u7095\u6D1E\uFF09",phase:"\u4E3B\u4F53",dur:"1 \u5929",goal:"\u5728\u7095\u6D1E\u5185\u780C\u51FA\u82E5\u5E72\u6761\u7EB5\u5411\u70DF\u9053\uFF0C\u8BA9\u70DF\u6C14\u6709\u5E8F\u6D41\u52A8\u3001\u5145\u5206\u6362\u70ED\u3002",tools:["\u74E6\u5200","\u5377\u5C3A","\u6C34\u5E73\u5C3A","\u7EBF\u7EF3"],materials:["\u9875\u5CA9\u7816\uFF08\u53EF\u53EA\u7528\u534A\u7816\uFF0C\u8282\u7701\u6750\u6599\uFF09","1:3 \u6C34\u6CE5\u7802\u6D46"],points:["\u6309\u56FE\u7EB8\u780C\u7EB5\u5411\u9694\u5899\uFF0C\u5899\u539A 120mm\uFF08\u534A\u7816\uFF09\uFF0C\u628A\u7095\u6D1E\u5206\u6210\u82E5\u5E72\u6761\u70DF\u9053\uFF0C\u6BCF\u6761\u5BBD 150~420mm\u3002","\u9694\u5899\u4ECE\u5206\u70DF\u5BA4\u8FB9\u7F18\u780C\u5230\u6C47\u70DF\u9053\u8FB9\u7F18\uFF0C\u4E24\u7AEF\u7559\u51FA\u901A\u9053\u53E3\u3002","\u56DE\u6D1E\u5F0F\u7684\u4E2D\u95F4\u9694\u5899\u8981\u901A\u5230\u5206\u70DF\u5BA4\u7AEF\uFF0C\u628A\u524D\u534A\u7A0B\u548C\u540E\u534A\u7A0B\u5F7B\u5E95\u5206\u5F00\uFF0C\u8FDC\u79BB\u7076\u53F0\u7684\u4E00\u7AEF\u5168\u90E8\u8FDE\u901A\u5F62\u6210\u6298\u8FD4\u901A\u9053\u3002","\u5206\u70DF\u677F\u7528 45\xB0 \u659C\u780C\u7684\u7816\uFF0C\u8BA9\u70DF\u6C14\u5747\u5300\u5206\u914D\u5230\u5404\u6761\u70DF\u9053\u3002","\u82B1\u6D1E\u5F0F\uFF1A\u5728\u6BCF\u6761\u70DF\u9053\u5185\u4EA4\u9519\u780C\u534A\u7816\u5BBD\u7684\u6321\u7816\uFF0C\u8BA9\u70DF\u6C14\u86C7\u5F62\u7ED5\u884C\u3002","\u9694\u5899\u9876\u9762\u4E0E\u7095\u9762\u677F\u5E95\u9762\u4E4B\u95F4\u7559 0~10mm \u7F1D\u9699\uFF08\u7528\u7802\u6D46\u586B\u5B9E\uFF09\uFF0C\u4FDD\u8BC1\u7095\u9762\u677F\u6709\u652F\u6491\u3002"],accept:"\u5404\u70DF\u9053\u5BBD\u5EA6\u4E00\u81F4\uFF1B\u9694\u5899\u5782\u76F4\uFF1B\u6298\u8FD4\u901A\u9053\u3001\u6C47\u70DF\u5BA4\u8FDE\u901A\u987A\u7545\uFF1B\u65E0\u6F0F\u70DF\u7F1D\u9699\u3002",mistakes:["\u56DE\u6D1E\u5F0F\u7684\u4E2D\u95F4\u9694\u5899\u6CA1\u780C\u5230\u5934\uFF0C\u524D\u534A\u7A0B\u548C\u540E\u534A\u7A0B\u4E32\u70DF\uFF0C\u7095\u9762\u4E00\u534A\u70ED\u4E00\u534A\u51C9\u3002","\u9694\u5899\u592A\u9AD8\u9876\u5230\u677F\u5E95\uFF0C\u6216\u8005\u592A\u77EE\u7559\u5927\u7F1D\uFF0C\u70DF\u6C14\u77ED\u8DEF\u3002"],local:"\u91C7\u6696\u671F\u77ED\u3001\u70E7\u7095\u6B21\u6570\u5C11\u7684\u5730\u533A\uFF0C\u5EFA\u8BAE\u7528\u56DE\u6D1E\u5F0F\uFF08\u5012\u5377\u5E18\uFF09\uFF1A\u70DF\u6C14\u884C\u7A0B\u957F\u3001\u84C4\u70ED\u597D\u3001\u505C\u706B\u540E\u51C9\u5F97\u6162\uFF0C\u6700\u7701\u67F4\u3002",localBy:{huabei:"\u91C7\u6696\u671F\u7EA6 4 \u4E2A\u534A\u6708\uFF0C\u56DE\u6D1E\u5F0F\u6216\u82B1\u6D1E\u5F0F\u90FD\u53EF\u4EE5\uFF1B\u8FDE\u7EED\u70E7\u7684\u8BDD\u76F4\u6D1E\u5F0F\u5347\u6E29\u66F4\u5FEB\u3002",dongbei:"\u91C7\u6696\u671F\u957F\u8FBE\u534A\u5E74\uFF0C\u84C4\u70ED\u6700\u5173\u952E\uFF0C\u63A8\u8350\u82B1\u6D1E\u5F0F\u6216\u56DE\u6D1E\u5F0F\uFF1B\u7095\u9762\u677F\u914D\u7B4B\u8981\u8DB3\u3002"},view:{cam:"top",explode:.55,hide:["finish","plaster","slab","furniture"]},highlight:["partition"]},{id:"chimney",title:"\u780C\u7B51\u70DF\u56F1",phase:"\u4E3B\u4F53",dur:"1 \u5929",goal:'\u780C\u51FA\u6392\u70DF\u901A\u9053\u3002\u70DF\u56F1\u662F\u6574\u4E2A\u7CFB\u7EDF\u7684"\u52A8\u529B\u6E90"\uFF0C\u62BD\u529B\u5168\u9760\u5B83\u3002',tools:["\u74E6\u5200","\u7EBF\u5760","\u6C34\u5E73\u5C3A","\u5207\u5272\u673A","\u540A\u7BEE\u6216\u811A\u624B\u67B6"],materials:["\u9875\u5CA9\u7816","1:3 \u6C34\u6CE5\u7802\u6D46\uFF08\u5185\u58C1\u52FE\u7F1D\u8981\u5BC6\u5B9E\uFF09","\u6C34\u6CE5\u9884\u5236\u70DF\u56F1\u5E3D"],points:["\u70DF\u56F1\u5B9C\u9760\u5185\u5899\u6216\u5BA4\u5185\u89D2\u843D\u3002\u8BBE\u5728\u5916\u5899\u65F6\u5FC5\u987B\u505A\u4FDD\u6E29\u548C\u9632\u6F6E\u3002","\u5185\u5F84\u4E0A\u5C0F\u4E0B\u5927\uFF1A\u5E95\u90E8 120~240mm\uFF0C\u9876\u90E8\u53EF\u7565\u5C0F\u3002\u5185\u58C1\u5FC5\u987B\u5149\u6ED1\u3001\u4E25\u5BC6\u3002","\u70DF\u56F1\u5E95\u90E8\u5F00\u53E3\u4E0E\u9632\u5012\u704C\u63AA\u65BD\u7531\u4E13\u4E1A\u4EBA\u5458\u6839\u636E\u73B0\u573A\u6392\u70DF\u6761\u4EF6\u786E\u8BA4\u3002","\u603B\u9AD8\u4E0D\u4F4E\u4E8E 3.5m\uFF0C\u70DF\u56F1\u53E3\u9AD8\u51FA\u5C4B\u810A 0.5m \u4EE5\u4E0A\u3002","\u6BCF\u780C 500mm \u9AD8\u7528\u7EBF\u5760\u6821\u6B63\u4E00\u6B21\u5782\u76F4\u5EA6\u3002","\u5C4B\u9762\u5904\u505A\u6CDB\u6C34\u9632\u6C34\uFF0C\u591A\u96E8\u5730\u533A\u52A1\u5FC5\u505A\u7EC6\u3002","\u9876\u90E8\u88C5\u9632\u96E8\u5E3D\uFF0C\u9632\u6B62\u96E8\u6C34\u5012\u704C\u70DF\u9053\u3002"],accept:"\u5185\u58C1\u5149\u6ED1\u65E0\u6F0F\u7F1D\uFF1B\u5782\u76F4\u5EA6\u504F\u5DEE \u226410mm/\u5168\u9AD8\uFF1B\u51FA\u53E3\u9AD8\u51FA\u5C4B\u810A \u22650.5m\uFF1B\u6CDB\u6C34\u65E0\u6E17\u6F0F\u3002",mistakes:["\u53EA\u51ED\u6A21\u578B\u4F30\u8BA1\u7684\u62BD\u529B\u81EA\u884C\u6539\u53D8\u70DF\u56F1\u9AD8\u5EA6\u6216\u8C03\u8282\u6321\u677F\u3002","\u5FFD\u7565\u63A5\u7F1D\u6F0F\u70DF\u548C\u4E00\u6C27\u5316\u78B3\u8FDB\u5165\u5BA4\u5185\u7684\u98CE\u9669\u3002"],local:"\u9634\u96E8\u3001\u9006\u6E29\u5929\u6C14\u53EF\u80FD\u5F71\u54CD\u6392\u70DF\uFF0C\u6A21\u62DF\u6D41\u901F\u65E0\u6CD5\u6392\u9664\u5012\u70DF\u98CE\u9669\u3002",localBy:{dongbei:"\u4E25\u5BD2\u5730\u533A\u70DF\u56F1\u5916\u58C1\u4F1A\u7ED3\u971C\u3001\u7ED3\u7126\uFF0C\u5BA4\u5916\u6BB5\u5EFA\u8BAE\u505A\u4FDD\u6E29\u6216\u7528\u53CC\u5C42\u70DF\u9053\uFF0C\u5185\u58C1\u5FC5\u987B\u52FE\u7F1D\u5BC6\u5B9E\u3002"},view:{cam:"chimney",explode:.2,hide:["finish","plaster","slab","furniture"]},highlight:[n=>n?n.chimLeft?"chimL":"chimR":"chimL"]},{id:"stove",title:"\u780C\u7B51\u7076\u53F0\u4E0E\u7076\u819B",phase:"\u4E3B\u4F53",dur:"1 \u5929",goal:"\u780C\u51FA\u7076\u53F0\u3001\u7076\u819B\u3001\u7070\u5751\uFF0C\u5E76\u8BA9\u7076\u819B\u4E0E\u8FDB\u706B\u53E3\u5BF9\u6B63\u3002",tools:["\u74E6\u5200","\u6C34\u5E73\u5C3A","\u5377\u5C3A","\u5207\u5272\u673A"],materials:["\u9875\u5CA9\u7816","1:3 \u6C34\u6CE5\u7802\u6D46","\u94F8\u94C1\u7089\u7BE6","\u94C1\u9505"],points:["\u7076\u53F0\u9AD8\u5EA6\u6BD4\u7095\u9762\u4F4E 100~200mm\uFF08\u4E00\u822C 450~500mm\uFF09\uFF0C\u7B26\u5408\u4EBA\u4F53\u5DE5\u5B66\u3002","\u7070\u5751\u5728\u7089\u7BE6\u4E0B\u9762\uFF0C\u6DF1\u5EA6 150~250mm\uFF0C\u524D\u58C1\u7559\u7070\u5751\u95E8\u4FBF\u4E8E\u6E05\u7070\u3002","\u7076\u819B\u51C0\u9AD8 200~300mm\uFF0C\u819B\u58C1\u7528\u8010\u706B\u6CE5\u62B9\u9762\uFF1B\u7076\u819B\u4E2D\u5FC3\u7EBF\u5FC5\u987B\u5BF9\u51C6\u8FDB\u706B\u53E3\u4E2D\u5FC3\u3002","\u9505\u5708\u76F4\u5F84\u6BD4\u9505\u53E3\u5C0F 20~30mm\uFF0C\u9505\u8FB9\u5750\u5B9E\u3001\u56DB\u5468\u4E0D\u6F0F\u70DF\u3002","\u7076\u95E8\u548C\u7070\u5751\u95E8\u8981\u88C5\u6321\u677F\uFF08\u94C1\u76AE\u6216\u7816\uFF09\uFF0C\u7528\u6765\u8C03\u8282\u8FDB\u98CE\u3001\u63A7\u5236\u706B\u529B\u3002","\u7076\u4F53\u672C\u8EAB\u4E5F\u5411\u5BA4\u5185\u6563\u70ED\uFF0C\u6240\u4EE5\u7076\u58C1\u8981\u780C\u5BC6\u5B9E\uFF0C\u62B9\u9762\u5149\u6ED1\u3002"],accept:"\u7076\u819B\u4E0E\u8FDB\u706B\u53E3\u5BF9\u6B63\uFF08\u504F\u5DEE \u226410mm\uFF09\uFF1B\u7089\u7BE6\u5E73\u6574\uFF1B\u9505\u5750\u5B9E\u4E0D\u6F0F\u70DF\uFF1B\u7076\u95E8\u3001\u7070\u5751\u95E8\u5F00\u5408\u7075\u6D3B\u3002",mistakes:["\u7076\u819B\u6CA1\u5BF9\u51C6\u8FDB\u706B\u53E3\uFF0C\u70DF\u6C14\u5728\u7076\u819B\u91CC\u6253\u8F6C\uFF0C\u67F4\u70E7\u4E0D\u900F\u3001\u5012\u70DF\u3002","\u7076\u95E8\u4E0D\u88C5\u6321\u677F\uFF0C\u51B7\u98CE\u76F4\u704C\uFF0C\u706B\u529B\u65E0\u6CD5\u63A7\u5236\u3002"],local:"\u5357\u65B9\u4F20\u7EDF\u67F4\u7076\u7076\u819B\u504F\u5927\u3002\u706B\u7095\u7076\u819B\u5EFA\u8BAE\u7565\u5C0F\u4E00\u4E9B\uFF08\u51C0\u9AD8 200~250mm\uFF09\uFF0C\u706B\u529B\u66F4\u96C6\u4E2D\u3001\u70ED\u91CF\u66F4\u591A\u8FDB\u7095\u3002",view:{cam:"left",explode:.3,hide:["finish","plaster","slab","furniture"]},highlight:["stove","door","grate"],variants:{out:{view:{explode:.3,hide:["finish","plaster","slab","furniture"],pos:(n,t)=>[t.stoveX0-1.5,t.stoveH+1.8,t.inZ+2.6],tgt:(n,t)=>[(t.stoveX0+t.stoveX1)/2,t.stoveH*.55,t.inZ]},extraPoints:["\u5BA4\u5916\u7076\u4F4D\u4E8E\u5367\u5BA4\u5899\u5916\u3002\u5BF9\u7167\u5E73\u9762\u56FE\u68C0\u67E5\u7076\u95E8\u671D\u5411\u548C\u64CD\u4F5C\u7A7A\u95F4\u3002","\u7076\u95F4\u5FC5\u987B\u505A\u9632\u96E8\u68DA\uFF08\u5F69\u94A2\u74E6\u6216\u6811\u8102\u74E6\uFF09\u3002\u591A\u96E8\u5730\u533A\u7076\u819B\u6DCB\u6E7F\u5C31\u70B9\u4E0D\u7740\u3002","\u7076\u95F4\u5730\u9762\u505A 1%~2% \u6392\u6C34\u5761\uFF0C\u7076\u53F0\u5E95\u9AD8\u51FA\u5BA4\u5916\u5730\u9762 \u2265150mm\uFF0C\u9632\u96E8\u6C34\u5012\u704C\u3002","\u6A21\u578B\u4E0D\u628A\u5BA4\u5916\u7076\u7684\u6563\u70ED\u8BA1\u5165\u5BA4\u5185\uFF0C\u5BA4\u6E29\u5DEE\u5F02\u53EF\u5728\u6982\u89C8\u4E2D\u6BD4\u8F83\u3002"],extraMistakes:["\u7076\u95F4\u4E0D\u505A\u9632\u96E8\u68DA\uFF0C\u4E00\u4E0B\u96E8\u7076\u819B\u6E7F\u900F\uFF0C\u70B9\u4E0D\u7740\u8FD8\u8FD4\u6F6E\u3002","\u7076\u95E8\u6B63\u5BF9\u5367\u5BA4\u5899\uFF0C\u6DFB\u67F4\u65F6\u706B\u661F\u3001\u70DF\u5C18\u5F80\u5367\u5BA4\u91CC\u94BB\u3002"]}}},{id:"slab",title:"\u6D47\u7B51\u7095\u9762\u677F",phase:"\u4E3B\u4F53",dur:"1 \u5929\uFF08\u542B\u517B\u62A4\uFF09",goal:"\u505A\u51FA\u4E00\u5757\u5E73\u6574\u3001\u5BC6\u5B9E\u3001\u4E0D\u6F0F\u70DF\u7684\u7095\u9762\u677F\u3002",tools:["\u6A21\u677F","\u632F\u6363\u68D2\u6216\u6728\u68D2","\u62B9\u5B50","\u94A2\u7B4B\u526A"],materials:["C25 \u6DF7\u51DD\u571F","HRB400 \u03A68 \u94A2\u7B4B","\u6A21\u677F","\u6216\u9884\u5236\u7A7A\u5FC3\u677F + \u5750\u6D46\u7802\u6D46"],points:["\u73B0\u6D47\u677F\u539A 80~100mm\uFF0C\u914D\u7B4B \u03A68@200 \u53CC\u5C42\u53CC\u5411\u3002\u4FDD\u62A4\u5C42\u539A\u5EA6 \u226525mm\u3002","\u6A21\u677F\u652F\u6491\u5728\u7095\u5899\u548C\u9694\u5899\u9876\u4E0A\uFF0C\u677F\u8FB9\u5728\u7095\u5899\u4E0A\u642D\u63A5 \u226550mm\u3002","\u6DF7\u51DD\u571F\u632F\u6363\u5BC6\u5B9E\uFF08\u7528\u6728\u68D2\u63D2\u6363\uFF09\uFF0C\u8868\u9762\u6536\u5E73\u3002","\u6D47\u7B51\u540E\u8986\u76D6\u8584\u819C\u4FDD\u6E7F\u517B\u62A4 \u22657 \u5929\u3002\u51AC\u5B63\u65BD\u5DE5\u6CE8\u610F\u4FDD\u6E29\u3002","\u9884\u5236\u677F\u65B9\u6848\uFF1A\u677F\u7F1D\u7528 1:3 \u6C34\u6CE5\u7802\u6D46\u5750\u6D46\u3001\u52FE\u7F1D\u5BC6\u5B9E\uFF0C\u677F\u4E0E\u7095\u5899\u642D\u63A5 \u226560mm\u3002"],accept:"\u677F\u9762\u5E73\u6574\uFF082m \u9760\u5C3A\u9AD8\u5DEE \u22645mm\uFF09\uFF1B\u65E0\u8D2F\u7A7F\u88C2\u7F1D\uFF1B\u677F\u4E0E\u5899\u3001\u9694\u5899\u642D\u63A5\u5BC6\u5B9E\u3002",mistakes:["\u4E0D\u632F\u6363\uFF0C\u677F\u5185\u7559\u7A7A\u6D1E\uFF0C\u627F\u91CD\u548C\u84C4\u70ED\u90FD\u53D7\u5F71\u54CD\u3002","\u517B\u62A4\u4E0D\u8DB3\u5C31\u70E7\u706B\uFF0C\u677F\u9762\u5F00\u88C2\u6F0F\u70DF\u3002"],local:"\u5546\u54C1\u783C C25 \u7EA6 400~440 \u5143/m\xB3\uFF0C\u4E00\u4E2A 4~5m\xB2 \u7684\u7095\u7EA6\u9700 0.4~0.5m\xB3\uFF0C\u5C0F\u65B9\u91CF\u53EF\u73B0\u573A\u62CC\u5408\u3002",localBy:{dongbei:"\u4E25\u5BD2\u5730\u533A\u6D47\u7B51\u540E\u5FC5\u987B\u4FDD\u6E29\u517B\u62A4\uFF0C\u9632\u6B62\u65E9\u671F\u53D7\u51BB\uFF1B\u51AC\u5B63\u65BD\u5DE5\u5EFA\u8BAE\u7528\u65E9\u5F3A\u578B\u6C34\u6CE5\u3002"},view:{cam:"iso",explode:.7,hide:["finish","furniture"]},highlight:["slab"]},{id:"plaster",title:"\u7095\u9762\u627E\u5E73\u62B9\u9762",phase:"\u9762\u5C42",dur:"1 \u5929",goal:"\u628A\u7095\u9762\u62B9\u5E73\u3001\u62B9\u4E25\uFF0C\u540C\u65F6\u7528\u539A\u5EA6\u8C03\u8282\u7095\u9762\u6E29\u5EA6\u5206\u5E03\u3002",tools:["\u62B9\u5B50","\u6728\u62B9\u5B50","\u6C34\u5E73\u5C3A","2m \u9760\u5C3A"],materials:["1:3 \u6C34\u6CE5\u7802\u6D46","\u9EBB\u5200\u6216\u6297\u88C2\u7EA4\u7EF4","\u6C34"],points:["\u62B9\u9762\u5C42\u539A 30mm \u5DE6\u53F3\uFF0C\u63BA\u9EBB\u5200\u6216\u6297\u88C2\u7EA4\u7EF4\u9632\u5F00\u88C2\u3002","\u5173\u952E\u6280\u5DE7\uFF1A\u7095\u5934\uFF08\u9760\u8FDB\u706B\u53E3\u4E00\u7AEF\uFF09\u62B9\u539A\u4E00\u4E9B\uFF0C\u7095\u68A2\uFF08\u9760\u70DF\u56F1\u4E00\u7AEF\uFF09\u62B9\u8584\u4E00\u4E9B\uFF1B\u4E2D\u95F4\u6BD4\u4E24\u4FA7\u539A\u3002\u8FD9\u6837\u80FD\u8865\u507F\u70DF\u6C14\u6CBF\u7A0B\u964D\u6E29\uFF0C\u8BA9\u7095\u9762\u6E29\u5EA6\u66F4\u5747\u5300\u3002","\u62B9\u5B8C\u7528\u6728\u62B9\u5B50\u6413\u6BDB\uFF0C\u518D\u6536\u5149\u3002","\u62B9\u9762\u5FC5\u987B\u4E0E\u7095\u5899\u3001\u7095\u6CBF\u6728\u4EA4\u754C\u5904\u5BC6\u5B9E\uFF0C\u4E0D\u80FD\u7559\u7F1D\u3002"],accept:"\u7095\u9762\u5E73\u6574\u65E0\u88C2\u7EB9\uFF1B\u4E0E\u7095\u5899\u4EA4\u754C\u5BC6\u5B9E\uFF1B\u7095\u5934\u6BD4\u7095\u68A2\u539A 5~10mm\u3002",mistakes:["\u6574\u9762\u4E00\u6837\u539A\uFF0C\u7ED3\u679C\u7095\u5934\u70EB\u3001\u7095\u68A2\u51C9\u3002","\u62B9\u9762\u7559\u7F1D\uFF0C\u70DF\u6C14\u4ECE\u7F1D\u91CC\u6F0F\u5230\u5BA4\u5185\u3002"],local:"\u663C\u591C\u6E29\u5DEE\u5927\u3001\u6E7F\u5EA6\u53D8\u5316\u5267\u70C8\u7684\u5730\u533A\uFF0C\u62B9\u9762\u4E00\u5B9A\u8981\u63BA\u9EBB\u5200\uFF0C\u5426\u5219\u7B2C\u4E00\u5E74\u51AC\u5929\u5C31\u5F00\u88C2\u3002",view:{cam:"iso",explode:.85,hide:["furniture"]},highlight:["plaster"]},{id:"seal",title:"\u6C14\u5BC6\u6027\u5904\u7406\u4E0E\u68C0\u67E5",phase:"\u9762\u5C42",dur:"0.5 \u5929",goal:"\u8BF7\u4E13\u4E1A\u4EBA\u5458\u590D\u6838\u901A\u98CE\u3001\u6392\u70DF\u548C\u6C14\u5BC6\u6027\uFF0C\u6392\u67E5\u4E00\u6C27\u5316\u78B3\u8FDB\u5165\u5BA4\u5185\u7684\u98CE\u9669\u3002",tools:["\u4E13\u4E1A\u68C0\u6D4B\u8BBE\u5907","\u73B0\u573A\u68C0\u67E5\u8BB0\u5F55"],materials:["\u6309\u73B0\u573A\u68C0\u4FEE\u65B9\u6848\u786E\u5B9A"],points:["\u68C0\u67E5\u8FDB\u51FA\u70DF\u53E3\u3001\u7095\u9762\u677F\u4E0E\u7095\u5899\u4EA4\u754C\u3001\u70DF\u56F1\u63A5\u7F1D\u53CA\u6839\u90E8\u3002","\u6838\u5B9E\u6E05\u626B\u53E3\u95E8\u3001\u70DF\u9053\u63D2\u677F\u548C\u9632\u96E8\u5E3D\u7684\u5B89\u88C5\uFF0C\u68C0\u67E5\u70DF\u9053\u662F\u5426\u5835\u585E\u6216\u7834\u635F\u3002","\u7531\u4E13\u4E1A\u4EBA\u5458\u68C0\u6D4B\u6C14\u5BC6\u6027\u548C\u6392\u70DF\u60C5\u51B5\uFF0C\u53D1\u73B0\u95EE\u9898\u540E\u68C0\u4FEE\u5E76\u590D\u6838\u3002"],accept:"\u4E13\u4E1A\u4EBA\u5458\u5DF2\u5B8C\u6210\u73B0\u573A\u68C0\u6D4B\uFF0C\u8BB0\u5F55\u68C0\u67E5\u7ED3\u679C\uFF0C\u5E76\u786E\u8BA4\u95EE\u9898\u5DF2\u5904\u7406\u3002",mistakes:Se.autumn.dont,local:"\u51AC\u5B63\u95E8\u7A97\u5E38\u5173\uFF0C\u9700\u6838\u5B9E\u5B9E\u9645\u4F7F\u7528\u6761\u4EF6\u4E0B\u7684\u8FDB\u98CE\u548C\u6392\u70DF\u3002",view:{cam:"iso",explode:0,xray:!0,hide:["furniture"]},highlight:["port","kangWall"],variants:{out:{extraPoints:['\u5BA4\u5916\u7076\u7684\u68C0\u67E5\u91CD\u70B9\u662F"\u7A7F\u5899\u90A3\u4E00\u6BB5"\uFF1A\u623F\u95F4\u5899\u4E0E\u7095\u5899\u7684\u4EA4\u754C\u3001\u8FC7\u5899\u70DF\u9053\u56DB\u5468\u3001\u51FA\u70DF\u53E3\u56DB\u5468\uFF0C\u90FD\u8981\u91CD\u70B9\u67E5\u3002']}}},{id:"dry",title:"\u70D8\u7095\uFF08\u6162\u706B\u70D8\u5E72\uFF09",phase:"\u8C03\u8BD5",dur:"\u6309\u73B0\u573A\u65B9\u6848",goal:"\u7531\u4E13\u4E1A\u4EBA\u5458\u5B89\u6392\u70D8\u5E72\u548C\u8C03\u8BD5\uFF0C\u786E\u8BA4\u7095\u4F53\u3001\u7076\u5177\u548C\u6392\u70DF\u7CFB\u7EDF\u7684\u72B6\u6001\u3002",tools:["\u6E29\u5EA6\u8BA1","\u8C03\u8BD5\u8BB0\u5F55"],materials:["\u6309\u73B0\u573A\u8C03\u8BD5\u65B9\u6848\u786E\u5B9A"],points:["\u8C03\u8BD5\u524D\u6838\u5B9E\u517B\u62A4\u60C5\u51B5\u3001\u901A\u98CE\u3001\u6392\u70DF\u548C\u4E00\u6C27\u5316\u78B3\u62A5\u8B66\u5668\u7684\u914D\u7F6E\u3002","\u7531\u4E13\u4E1A\u4EBA\u5458\u6839\u636E\u6750\u6599\u542B\u6C34\u60C5\u51B5\u548C\u73B0\u573A\u73AF\u5883\u786E\u5B9A\u70D8\u5E72\u8FC7\u7A0B\u3002","\u51FA\u73B0\u88C2\u7F1D\u3001\u6F0F\u70DF\u3001\u5012\u70DF\u6216\u5C40\u90E8\u8FC7\u70ED\u65F6\u505C\u6B62\u4F7F\u7528\uFF0C\u7531\u4E13\u4E1A\u4EBA\u5458\u68C0\u67E5\u5904\u7406\u3002"],accept:"\u70D8\u5E72\u548C\u8C03\u8BD5\u7ED3\u679C\u7ECF\u4E13\u4E1A\u4EBA\u5458\u786E\u8BA4\uFF0C\u4E0D\u80FD\u4EC5\u51ED\u7095\u9762\u5347\u6E29\u5224\u65AD\u6392\u70DF\u6B63\u5E38\u3002",mistakes:["\u7167\u642C\u56FA\u5B9A\u70D8\u5E72\u65F6\u957F\u3002","\u8DF3\u8FC7\u6C14\u5BC6\u6027\u548C\u901A\u98CE\u68C0\u67E5\u76F4\u63A5\u8BD5\u7528\u3002"],local:"\u6F6E\u6E7F\u548C\u4F4E\u6E29\u90FD\u4F1A\u5F71\u54CD\u70D8\u5E72\u8FDB\u5EA6\uFF0C\u9700\u73B0\u573A\u8BC4\u4F30\u3002",view:{cam:"iso",explode:0,hide:[]},highlight:[]},{id:"finish",title:"\u94FA\u88C5\u9970\u9762\u5C42\u4E0E\u5B89\u5168\u8BBE\u65BD",phase:"\u6536\u5C3E",dur:"0.5 \u5929",goal:"\u94FA\u4E0A\u7095\u9762\u88C5\u9970\uFF0C\u5B89\u88C5\u5B89\u5168\u8BBE\u65BD\u3002",tools:["\u62B9\u5B50","\u9F7F\u5F62\u522E\u5200","\u6A61\u80F6\u9524","\u7535\u94BB"],materials:["\u9632\u6ED1\u5730\u7816 / \u5730\u677F\u9769 / \u7AF9\u7095\u5E2D","\u74F7\u7816\u80F6","\u4E00\u6C27\u5316\u78B3\u62A5\u8B66\u5668","\u70DF\u56F1\u9632\u96E8\u5E3D"],points:["\u6E7F\u5EA6\u5927\u7684\u5730\u533A\u4F18\u5148\u9009\u9632\u6ED1\u5730\u7816\u6216\u5730\u677F\u9769\uFF1B\u4E0D\u8981\u7528\u5B9E\u6728\u5730\u677F\uFF08\u6613\u53D7\u6F6E\u53D8\u5F62\uFF09\u3002","\u5730\u7816\u7528\u74F7\u7816\u80F6\u8584\u8D34\uFF0C\u7816\u7F1D\u7528\u7F8E\u7F1D\u5242\u586B\u5B9E\u3002","\u7095\u6CBF\u6728\u5B89\u88C5\u524D\u5237\u6850\u6CB9\u9632\u8150\u3002","\u590D\u6838\u4E00\u6C27\u5316\u78B3\u62A5\u8B66\u5668\u7684\u5B89\u88C5\u4F4D\u7F6E\u3001\u6570\u91CF\u548C\u4F7F\u7528\u671F\u9650\u3002\u6309\u5F53\u5730\u8981\u6C42\u548C\u4EA7\u54C1\u8BF4\u660E\u5B89\u88C5\u3001\u6D4B\u8BD5\u548C\u7EF4\u62A4\uFF0C\u907F\u514D\u906E\u6321\u3002","\u7ED9\u7076\u95E8\u3001\u7070\u5751\u95E8\u88C5\u6321\u677F\u3002","\u7ED9\u70DF\u56F1\u88C5\u9632\u96E8\u5E3D\u3002"],accept:"\u88C5\u9970\u5C42\u5E73\u6574\u65E0\u7A7A\u9F13\uFF0C\u9632\u96E8\u5E3D\u5B89\u88C5\u7262\u56FA\u3002\u62A5\u8B66\u5668\u5DF2\u6309\u8BF4\u660E\u68C0\u67E5\uFF0C\u6392\u70DF\u7CFB\u7EDF\u53E6\u7ECF\u4E13\u4E1A\u68C0\u6D4B\u3002",mistakes:["\u7528\u62A5\u8B66\u5668\u81EA\u68C0\u4EE3\u66FF\u6392\u70DF\u7CFB\u7EDF\u68C0\u67E5\u3002","\u7528\u666E\u901A\u6728\u5730\u677F\uFF0C\u53D7\u6F6E\u540E\u7FD8\u66F2\u53D1\u9709\u3002"],local:"\u51AC\u5B63\u6CE8\u610F\u4FDD\u6301\u901A\u98CE\uFF0C\u62A5\u8B66\u5668\u65E0\u6CD5\u66FF\u4EE3\u6709\u6548\u901A\u98CE\u3002",view:{cam:"iso",explode:0,hide:[]},highlight:["finish"],variants:{out:{extraPoints:["\u5BA4\u5916\u7076\u4ECD\u9700\u6838\u5B9E\u5367\u5BA4\u53CA\u76F8\u90BB\u533A\u57DF\u7684\u4E00\u6C27\u5316\u78B3\u9632\u62A4\u63AA\u65BD\u3002"]}}},{id:"use",title:"\u65E5\u5E38\u4F7F\u7528\u4E0E\u7EF4\u62A4",phase:"\u4F7F\u7528",dur:"\u957F\u671F",goal:"\u4E86\u89E3\u65E5\u5E38\u7EF4\u62A4\u9879\u76EE\uFF0C\u8BC6\u522B\u6392\u70DF\u5F02\u5E38\u548C\u4F59\u706B\u98CE\u9669\u3002",tools:["\u6E29\u5EA6\u8BA1","CO \u62A5\u8B66\u5668"],materials:["\u6309\u8BBE\u5907\u8981\u6C42\u548C\u73B0\u573A\u65B9\u6848\u786E\u5B9A"],points:[...Se.winter.doList,"\u71C3\u6599\u672A\u5B8C\u5168\u71C3\u5C3D\u524D\u4ECD\u6709\u4E00\u6C27\u5316\u78B3\u98CE\u9669\u3002\u4E0D\u8981\u4E3A\u4FDD\u6E29\u95F7\u706B\u6216\u9650\u5236\u6392\u70DF\u3002","\u62A5\u8B66\u6216\u7591\u4F3C\u4E2D\u6BD2\u65F6\uFF0C\u7ACB\u5373\u64A4\u5230\u5BA4\u5916\u7A7A\u6C14\u65B0\u9C9C\u5904\u5E76\u547C\u53EB\u6551\u63F4\uFF0C\u7591\u4F3C\u4E2D\u6BD2\u8BF7\u62E8\u6253 120\u3002"],accept:"\u901A\u98CE\u3001\u6392\u70DF\u548C\u70DF\u9053\u6C14\u5BC6\u6027\u7ECF\u4E13\u4E1A\u4EBA\u5458\u786E\u8BA4\uFF0C\u5BB6\u4EBA\u4E86\u89E3\u62A5\u8B66\u540E\u7684\u64A4\u79BB\u548C\u6C42\u52A9\u65B9\u5F0F\u3002",mistakes:Se.winter.dont,local:"\u91C7\u6696\u671F\u77ED\u7684\u5730\u533A\uFF0C\u957F\u671F\u505C\u7528\u540E\u4E5F\u8981\u5148\u68C0\u67E5\u70DF\u9053\u518D\u6062\u590D\u4F7F\u7528\u3002",localBy:{huabei:"\u91C7\u6696\u671F\u8F83\u957F\uFF0C\u6CE8\u610F\u5B9A\u671F\u68C0\u67E5\u70DF\u9053\u53CA\u8FDE\u63A5\u5904\u3002",dongbei:"\u4E25\u5BD2\u5730\u533A\u4E5F\u9700\u4FDD\u6301\u901A\u98CE\uFF0C\u4E0D\u80FD\u4E3A\u4E86\u4FDD\u6E29\u963B\u788D\u6392\u70DF\u3002"},view:{cam:"iso",explode:0,hide:[]},highlight:[],variants:{out:{extraPoints:["\u5BA4\u5916\u7076\u4E5F\u9700\u7559\u610F\u7A7F\u5899\u70DF\u9053\u53CA\u63A5\u7F1D\uFF0C\u6F0F\u70DF\u4ECD\u53EF\u80FD\u5F71\u54CD\u5367\u5BA4\u3002"]}}},{id:"sleep",title:"\u51AC\u5B63\u7761\u7095\uFF1A\u94FA\u57AB\u3001\u63A7\u6E29\u4E0E\u901A\u98CE",phase:"\u4F7F\u7528",dur:"\u6BCF\u665A",goal:"\u7761\u524D\u6838\u5B9E\u4F59\u706B\u3001\u901A\u98CE\u548C\u6392\u70DF\u72B6\u51B5\uFF0C\u7559\u610F\u88AB\u8925\u4E0B\u7684\u5B9E\u9645\u6E29\u5EA6\u3002",tools:["\u6E29\u5EA6\u8BA1\uFF08\u8D34\u7095\u9762\uFF09","CO \u62A5\u8B66\u5668"],materials:["\u7095\u8925 / \u8925\u57AB 5~8cm","\u7095\u6BE1\u6216\u9632\u6F6E\u57AB","\u88AB\u5B50"],points:Se.winter.sleep,accept:"\u786E\u8BA4\u71C3\u6599\u5B8C\u5168\u71C3\u5C3D\u3001\u65E0\u4F59\u706B\uFF0C\u4FDD\u6301\u6709\u6548\u901A\u98CE\u548C\u6392\u70DF\u3002\u65E0\u6CD5\u786E\u8BA4\u65F6\u4E0D\u8981\u5728\u6B64\u5165\u7761\u3002",mistakes:Se.winter.dont,local:"\u5357\u65B9\u51AC\u5B63\u6E7F\u51B7\uFF0C\u6CE8\u610F\u667E\u6652\u88AB\u8925\u548C\u4FDD\u6301\u901A\u98CE\u3002",localBy:{dongbei:"\u5BA4\u5916\u4E25\u5BD2\u65F6\u4E5F\u8981\u4FDD\u6301\u901A\u98CE\uFF0C\u4E0D\u8981\u4E3A\u4FDD\u6E29\u95F7\u706B\u8FC7\u591C\u3002"},view:{cam:"iso",explode:0,hide:[]},highlight:["furniture"]},{id:"sealoff",title:"\u505C\u706B\u5C01\u7095\uFF08\u5F00\u6625\uFF09",phase:"\u4F7F\u7528",dur:"\u534A\u5929",goal:"\u91C7\u6696\u5B63\u7ED3\u675F\u540E\uFF0C\u786E\u8BA4\u65E0\u4F59\u706B\u5E76\u843D\u5B9E\u957F\u671F\u505C\u7528\u671F\u95F4\u7684\u7EF4\u62A4\u63AA\u65BD\u3002",tools:["\u624B\u7535\u7B52","\u7EF4\u62A4\u8BB0\u5F55"],materials:["\u6309\u73B0\u573A\u7EF4\u62A4\u65B9\u6848\u786E\u5B9A"],points:Se.spring.doList,accept:"\u8BBE\u5907\u5B8C\u5168\u51B7\u5374\uFF0C\u6E05\u7070\u3001\u9632\u96E8\u3001\u9632\u6F6E\u548C\u901A\u98CE\u63AA\u65BD\u5747\u6309\u7EF4\u62A4\u65B9\u6848\u590D\u6838\u3002",mistakes:Se.spring.dont,local:"\u5357\u65B9\u505C\u706B\u540E\u6709 9~10 \u4E2A\u6708\u4E0D\u7528\u7095\uFF0C<b>\u5C01\u7095\u4E0E\u901A\u98CE\u9632\u6F6E\u6BD4\u70E7\u7095\u672C\u8EAB\u66F4\u91CD\u8981</b>\u2014\u2014\u7095\u6D1E\u662F\u7A7A\u8154\uFF0C\u957F\u671F\u5C01\u95ED\u5728\u6E7F\u70ED\u73AF\u5883\u91CC\u5FC5\u7136\u53D1\u9709\u3001\u8FD4\u6F6E\u3002",localBy:{huabei:"\u5317\u65B9\u6C14\u5019\u5E72\u71E5\uFF0C\u505C\u7528\u671F\u95F4\u6CE8\u610F\u9632\u5C18\u3001\u9632\u9E1F\u7B51\u5DE2\u548C\u9632\u96E8\u3002",dongbei:"\u4E25\u5BD2\u5730\u533A\u505C\u706B\u540E\u8981\u5F7B\u5E95\u6E05\u7070\uFF0C\u9632\u6B62\u6B8B\u7070\u5438\u6F6E\u677F\u7ED3\uFF1B\u6625\u5B63\u878D\u96EA\u671F\u6CE8\u610F\u70DF\u56F1\u6839\u90E8\u6CDB\u6C34\u662F\u5426\u6E17\u6F0F\u3002"},view:{cam:"iso",explode:.25,xray:!0,hide:["furniture"]},highlight:["cleanout",n=>n?n.chimLeft?"chimL":"chimR":"chimL"]},{id:"summer",title:"\u590F\u5B63\u901A\u98CE\u9632\u6F6E\u4E0E\u7761\u51C9\u7095",phase:"\u4F7F\u7528",dur:"4~10 \u6708",goal:"\u8BA9\u7095\u6D1E\u5F62\u6210\u7A7F\u5802\u98CE\uFF0C\u628A\u6F6E\u6C14\u5E26\u8D70\uFF1B\u7095\u9762\u94FA\u7AF9\u51C9\u5E2D\uFF0C\u590F\u5929\u53EF\u4EE5\u7EE7\u7EED\u5F53\u5E8A\u7761\u3002",tools:["\u624B\u7535\u7B52","\u7AF9\u51C9\u5E2D"],materials:["\u7AF9\u51C9\u5E2D\uFF08\u4E0E\u7095\u9762\u540C\u5C3A\u5BF8\uFF09"],points:Se.summer.doList,accept:"\u7095\u9762\u5E72\u723D\uFF0C\u7AF9\u51C9\u5E2D\u5E73\u6574\u65E0\u7834\u635F\uFF0C\u505C\u7528\u671F\u95F4\u7684\u7EF4\u62A4\u63AA\u65BD\u5DF2\u843D\u5B9E\u3002",mistakes:Se.summer.dont,local:"\u5357\u65B9\u6885\u96E8\u5B63\u6CE8\u610F\u68C0\u67E5\u8FD4\u6F6E\u548C\u9709\u6591\u3002\u52A8\u753B\u4E2D\u7684\u6C14\u6D41\u65E0\u6CD5\u8BC1\u660E\u73B0\u573A\u901A\u98CE\u6548\u679C\u3002",localBy:{huabei:"\u5317\u65B9\u590F\u5B63\u5E72\u71E5\uFF0C\u901A\u98CE\u4E3B\u8981\u662F\u9632\u5F02\u5473\u548C\u9632\u866B\uFF1B\u7AF9\u51C9\u5E2D\u540C\u6837\u9002\u7528\u3002",dongbei:"\u4E1C\u5317\u590F\u5929\u51C9\u723D\uFF0C\u7095\u9762\u53EF\u4EE5\u7167\u5E38\u7761\uFF1B\u91CD\u70B9\u662F\u9632\u5C18\u548C\u9632\u866B\u9F20\u3002"},view:{cam:"iso",explode:.2,xray:!0,hide:["furniture"]},highlight:["cleanout"]},{id:"reopen",title:"\u5F00\u7095\u51C6\u5907\uFF08\u5165\u51AC\u524D\uFF09",phase:"\u4F7F\u7528",dur:"\u6309\u73B0\u573A\u65B9\u6848",goal:"\u957F\u671F\u505C\u7528\u540E\uFF0C\u5148\u68C0\u67E5\u901A\u98CE\u3001\u6392\u70DF\u548C\u62A5\u8B66\u8BBE\u65BD\uFF0C\u518D\u6062\u590D\u4F7F\u7528\u3002",tools:["\u4E13\u4E1A\u68C0\u6D4B\u8BBE\u5907","\u7EF4\u62A4\u8BB0\u5F55"],materials:["\u6309\u8BBE\u5907\u8BF4\u660E\u53CA\u73B0\u573A\u65B9\u6848\u786E\u5B9A"],points:Se.autumn.doList,accept:"\u4E13\u4E1A\u4EBA\u5458\u5DF2\u6838\u5B9E\u70DF\u9053\u6C14\u5BC6\u6027\u3001\u901A\u98CE\u548C\u6392\u70DF\u72B6\u51B5\uFF0C\u5B8C\u6210\u5FC5\u8981\u7684\u68C0\u4FEE\u548C\u8C03\u8BD5\u3002",mistakes:Se.autumn.dont,local:"\u6F6E\u6E7F\u65F6\u91CD\u70B9\u68C0\u67E5\u8FD4\u6F6E\u548C\u63A5\u7F1D\uFF0C\u4F4E\u6E29\u65F6\u6CE8\u610F\u6392\u67E5\u51BB\u635F\u3002",view:{cam:"chimney",explode:0,hide:[]},highlight:[n=>n?n.chimLeft?"chimL":"chimR":"chimL","cleanout"]}];function ci(n,t){let e=n.variants&&n.variants[t.stovePos],i=e?{...n,...e,points:[...n.points,...e.extraPoints||[]],mistakes:[...n.mistakes,...e.extraMistakes||[]]}:n,s=i.localBy&&i.localBy[t.climate];return s?{...i,local:s}:i}var Ks=te.findIndex(n=>n.id==="dry");var Fr={survey:["layout"],damp:["damp","base"],insulation:["ins"],kangwall:["kangWall"],ports:["port"],flues:["partition"],chimney:["chim"],stove:["stove","door","grate"],slab:["slab"],plaster:["plaster"],seal:["cleanout"],dry:[],finish:["finish","kangyan"],use:["furniture"],sleep:[],sealoff:[],summer:[],reopen:[]},Mf={layout:"\u653E\u7EBF\u58A8\u7EBF",damp:"\u9632\u6F6E\u5C42",base:"\u67B6\u7A7A\u5E95\u677F",ins:"\u4FDD\u6E29\u84C4\u70ED\u5C42 + \u70DF\u9053\u627E\u5761",kangWall:"\u7095\u5899",port:"\u8FDB\u706B\u53E3 / \u51FA\u70DF\u53E3",partition:"\u70DF\u9053\u9694\u5899\uFF08\u7095\u6D1E\uFF09",chim:"\u70DF\u56F1",stove:"\u7076\u53F0",door:"\u7076\u95E8 / \u7070\u5751\u95E8",grate:"\u7089\u7BE6",slab:"\u7095\u9762\u677F",plaster:"\u627E\u5E73\u62B9\u9762",cleanout:"\u6E05\u626B\u53E3 / \u901A\u98CE\u53E3",finish:"\u7095\u9762\u88C5\u9970\u5C42",kangyan:"\u7095\u6CBF\u6728",furniture:"\u88AB\u8925 / \u7095\u684C"};function ba(n,t){let e=[];for(let i=0;i<=n&&i<te.length;i++)for(let s of Fr[te[i].id]||[])e.push(s==="chim"?t&&t.chimLeft?"chimL":"chimR":s);return e}function kr(n){return(Fr[n]||[]).map(t=>Mf[t]||t)}var gh="huokang-designer-v1";function xh(n){return Array.isArray(n)?te.map(t=>t.id).filter(t=>n.includes(t)):[]}function Ma(n){return{params:ah(n),calibration:va(n.calibration),done:xh(n.done)}}function _h(n){let t={p:structuredClone(xn),calibration:null,g:null,r:null,tab:"overview",step:-1,done:new Set,season:"winter",build:{on:!1,playing:!1,timer:null}};try{let e=JSON.parse(localStorage.getItem(gh)||"null");if(e&&e.p){t.p=Ai(e.p),t.done=new Set(xh(e.done)),typeof e.season=="string"&&Object.hasOwn(Se,e.season)&&(t.season=e.season);try{t.calibration=va(e.calibration)}catch{n("\u6D4B\u6E29\u8BB0\u5F55\u683C\u5F0F\u5F02\u5E38\uFF0C\u4EC5\u6062\u590D\u4E86\u8BBE\u8BA1\u53C2\u6570")}}}catch{}return t}function vh(n){try{return localStorage.setItem(gh,JSON.stringify({p:n.p,calibration:n.calibration,done:[...n.done],season:n.season})),!0}catch{return!1}}var Sf=1,Sa=2,Or=3,wf=new Set(["climate","envelope","outdoorT","outSwing","indoorT","ach","fuel","feedKg","burnH","burns","surfT"]);function Tf(n){return n==="slabType"||n==="optionalItems"||n==="prices"||n.startsWith("prices.")?Sf:wf.has(n)?Sa:Or}function yh(n,t,e=window){let i=0,s=null,r=null;function a(){if(!i)return;s!==null&&e.clearTimeout(s),r!==null&&e.cancelAnimationFrame(r),s=r=null;let h=!n.g||i===Or,m=h||!n.r||i>=Sa;i=0,h&&(n.g=Ki(n.p)),n.r=m?Ji(n.p,n.g):Pr(n.p,n.g,n.r),t({geometry:h,simulation:m})}function o(){s!==null&&e.clearTimeout(s),s=null,i&&r===null&&(r=e.requestAnimationFrame(a))}function l(h,m=!1){i=Math.max(i,Tf(h)),m?s===null&&r===null&&(s=e.setTimeout(o,i===Or?100:50)):o()}function c(h=!0){i=Math.max(i,h?Or:Sa),a()}return{change:l,finish:o,flush:a,refresh:c,get pending(){return!!i}}}var Br=n=>String(n).replace(/[&<>]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;"})[t]),zt=n=>(n*1e3).toFixed(0),Ef=0,ts=class n{constructor(t,e){this.w=t,this.h=e,this.o=[]}add(t){this.o.push(t)}rect(t,e,i,s,r="none",a="#222",o=1,l=""){this.add(`<rect x="${t.toFixed(1)}" y="${e.toFixed(1)}" width="${i.toFixed(1)}" height="${s.toFixed(1)}" fill="${r}" stroke="${a}" stroke-width="${o}" ${l}/>`)}line(t,e,i,s,r="#222",a=1,o=""){this.add(`<line x1="${t.toFixed(1)}" y1="${e.toFixed(1)}" x2="${i.toFixed(1)}" y2="${s.toFixed(1)}" stroke="${r}" stroke-width="${a}" ${o?`stroke-dasharray="${o}"`:""}/>`)}text(t,e,i,s=11,r="#222",a="middle",o="normal"){this.add(`<text x="${t.toFixed(1)}" y="${e.toFixed(1)}" font-size="${s}" fill="${r}" text-anchor="${a}" font-weight="${o}" font-family="system-ui,-apple-system,'PingFang SC','Microsoft YaHei',sans-serif">${Br(i)}</text>`)}static tw(t,e){let i=0;for(let s of String(t))i+=s.charCodeAt(0)>255?e:e*.56;return i}dimH(t,e,i,s,r=0){let a=i+r,o=n.tw(s,10.5)+8;this.line(t,a,e,a,"#c0392b",.9),this.line(t,a-4,t,a+4,"#c0392b",.9),this.line(e,a-4,e,a+4,"#c0392b",.9),this.add(`<rect x="${((t+e)/2-o/2).toFixed(1)}" y="${(a-8).toFixed(1)}" width="${o.toFixed(1)}" height="13" fill="#fff"/>`),this.text((t+e)/2,a+3.5,s,10.5,"#c0392b")}dimV(t,e,i,s,r=0){let a=t+r,o=n.tw(s,10.5)+8;this.line(a,e,a,i,"#1a6fb4",.9),this.line(a-4,e,a+4,e,"#1a6fb4",.9),this.line(a-4,i,a+4,i,"#1a6fb4",.9),this.add(`<g transform="translate(${a.toFixed(1)},${((e+i)/2).toFixed(1)}) rotate(-90)"><rect x="${(-o/2).toFixed(1)}" y="-8" width="${o.toFixed(1)}" height="13" fill="#fff"/><text x="0" y="3.5" font-size="10.5" fill="#1a6fb4" text-anchor="middle" font-family="system-ui,'PingFang SC','Microsoft YaHei',sans-serif">${Br(s)}</text></g>`)}arrow(t,e,i,s,r="#e67e22"){this.add(`<line x1="${t.toFixed(1)}" y1="${e.toFixed(1)}" x2="${i.toFixed(1)}" y2="${s.toFixed(1)}" stroke="${r}" stroke-width="1.4" marker-end="url(#arr)"/>`)}haloText(t,e,i,s=11,r="#222",a="middle",o="normal",l=2){let c=0;for(let m of String(i))c+=m.charCodeAt(0)>255?s:s*.56;let h=a==="start"?t:a==="end"?t-c:t-c/2;this.add(`<rect x="${(h-l).toFixed(1)}" y="${(e-s*.86).toFixed(1)}" width="${(c+l*2).toFixed(1)}" height="${(s*1.16).toFixed(1)}" fill="#fff" fill-opacity="0.88" stroke="none"/>`),this.text(t,e,i,s,r,a,o)}haloVText(t,e,i,s=9.5,r="#222"){let a=n.tw(i,s)+6;this.add(`<g transform="translate(${t.toFixed(1)},${e.toFixed(1)}) rotate(-90)"><rect x="${(-a/2).toFixed(1)}" y="${(-s*.62).toFixed(1)}" width="${a.toFixed(1)}" height="${(s*1.24).toFixed(1)}" fill="#fff" fill-opacity="0.9"/><text x="0" y="${(s*.36).toFixed(1)}" font-size="${s}" fill="${r}" text-anchor="middle" font-family="system-ui,'PingFang SC','Microsoft YaHei',sans-serif">${Br(i)}</text></g>`)}tag(t,e,i,s="#b8542a"){this.add(`<circle cx="${t.toFixed(1)}" cy="${(e-3.6).toFixed(1)}" r="8" fill="#fff" stroke="${s}" stroke-width="1.3"/>`),this.text(t,e,String(i),10.5,s,"middle","bold")}leader(t,e,i,s,r="#888"){this.line(t,e,i,s,r,.7,"2 2"),this.add(`<circle cx="${t.toFixed(1)}" cy="${e.toFixed(1)}" r="1.6" fill="${r}"/>`)}hatch(t,e,i,s,r="hatch"){this.add(`<rect x="${t.toFixed(1)}" y="${e.toFixed(1)}" width="${i.toFixed(1)}" height="${s.toFixed(1)}" fill="url(#${r})" stroke="none"/>`)}render(t){let e="sheet"+ ++Ef+"-",i=[...t.layoutWarnings,...t.clearanceWarnings].map((s,r)=>`<text x="18" y="${this.h+r*19+13}" font-size="12" font-weight="bold" fill="#9b321c">\u5E03\u5C40\u9700\u8C03\u6574 \xB7 ${Br(s)}</text>`);return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${this.w} ${this.h+i.length*19}" width="100%" style="background:#fff;font-family:system-ui,-apple-system,'PingFang SC','Microsoft YaHei',sans-serif">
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
</svg>`.replace(/(id="|url\(#)(arr|hatch2?|conc)(?=[" )])/g,"$1"+e+"$2")}};function bh(n,t){let e=new ts(860,560),i=n.type==="jiakong",s=[{groups:[i?"base":"damp"],name:i?"\u67B6\u7A7A\u5E95\u677F":"\u9632\u6F6E\u5C42",detail:i?`\u5E95\u677F ${zt(t.baseSlabT)} mm \xB7 \u67B6\u7A7A ${zt(t.airGap)} mm`:`\u6784\u9020\u539A ${zt(t.dampT)} mm`,color:"#677985"},{groups:["ins"],name:"\u4FDD\u6E29\u4E0E\u627E\u5761",detail:`${i?"\u7089\u6E23\u4FDD\u6E29\u677F":"\u5E72\u571F / \u7089\u6E23"} ${zt(n.insT)} mm`,color:"#b6966d"},{groups:["kangWall","partition"],name:"\u7095\u5899\u4E0E\u70DF\u9053",detail:`${t.nCh} \u6761\u70DF\u9053 \xB7 \u51C0\u5BBD ${zt(t.chW)} mm`,color:"#bc7054"},{groups:["slab"],name:"\u7095\u9762\u677F",detail:`${n.slabType==="cast"?"\u73B0\u6D47\u6DF7\u51DD\u571F":"\u9884\u5236\u7A7A\u5FC3\u677F"} ${zt(n.slabT)} mm`,color:"#94a5ab"},{groups:["plaster"],name:"\u627E\u5E73\u5C42",detail:`\u62B9\u9762\u539A ${zt(n.plasterT)} mm`,color:"#cfb98d"},{groups:["finish"],name:"\u88C5\u9970\u9762",detail:`${ai[n.finish].name.split("\uFF08")[0]} \xB7 ${zt(n.finishT)} mm`,color:"#83a392"}],r=(L,A,R)=>[.86*(L-t.kangX0)-.6*R,.26*(L-t.kangX0)+.4*R-A],a=Math.max(t.kangW,t.kangL)*.13,o=L=>(L+(L>=3?2.5:0))*a,l=[],c=s.map((L,A)=>{let R=t.boxes.filter(E=>L.groups.includes(E.group));for(let E of R)for(let v of[E.x0,E.x1])for(let M of[E.z0,E.z1])for(let T of[E.y0,E.y1])l.push(r(v,T+o(A),M));return R.sort((E,v)=>E.z1+E.x1-v.z1-v.x1)}),h=l.map(L=>L[0]),m=l.map(L=>L[1]),p=Math.min(...h),d=Math.max(...h),g=Math.min(...m),x=Math.max(...m),f=Math.min(495/(d-p),418/(x-g)),u=314-(p+d)/2*f,y=303-(g+x)/2*f,_=(L,A,R)=>{let[E,v]=r(L,A,R);return[(u+f*E).toFixed(1),(y+f*v).toFixed(1)]},b=(L,A,R=0)=>{let E=L.map(v=>v.join(",")).join(" ");e.add(`<polygon points="${E}" fill="${A}" stroke="#514a40" stroke-width=".8" stroke-linejoin="round"/>`),R&&e.add(`<polygon points="${E}" fill="#282420" opacity="${R}"/>`)};return e.text(28,34,"\u7095\u4F53\u6784\u9020\u5206\u5C42\u8F74\u6D4B\u56FE",21,"#302c28","start","bold"),e.text(29,57,`${i?"\u67B6\u7A7A\u7095":"\u843D\u5730\u7095"} \xB7 ${ke[n.flueType].name}\u3000 \u7095\u4F53 ${zt(t.kangL)} \xD7 ${zt(t.kangW)} \xD7 ${zt(t.kangH)} mm`,12,"#655f56","start"),e.line(28,74,832,74,"#d6cec2"),e.line(598,94,598,508,"#e1dcd3"),s.forEach((L,A)=>{for(let E of c[A]){let v=E.y0+o(A),M=E.y1+o(A),T=E.wedge&&E.wedge.lowAt==="x0"?v:M,U=E.wedge&&E.wedge.lowAt!=="x0"?v:M,I=_(E.x0,T,E.z0),F=_(E.x1,U,E.z1),D=_(E.x1,U,E.z0),z=_(E.x0,T,E.z1);b([I,D,F,z],L.color),b([D,_(E.x1,v,E.z0),_(E.x1,v,E.z1),F],L.color,.22),b([z,F,_(E.x1,v,E.z1),_(E.x0,v,E.z1)],L.color,.1)}let R=129+(s.length-1-A)*63;e.rect(621,R-13,16,16,L.color,"#655f56",.7),e.text(648,R,L.name,15,"#302c28","start","bold"),e.text(648,R+20,L.detail,11.5,"#655f56","start")}),e.line(28,525,832,525,"#d6cec2"),e.text(28,546,"\u5404\u5C42\u6CBF\u7AD6\u5411\u62C9\u5F00\u5C55\u793A\uFF0C\u5C3A\u5BF8\u4EE5\u6807\u6CE8\u4E3A\u51C6\u3002",11,"#655f56","start"),e.render(t)}function zr(n,t){let s=bn,r=t.stoveOut,a=new ts(760,760),o=t.layout,l=t.chimLeft,c=r?t.stoveX0-.12:-s,h=Math.max(o.roomL+s,t.kangX1,t.chimX1),m=Math.max(o.roomW+s,t.kangW,t.stoveZ1),p=[tn(o,c,-s),tn(o,h,m)];for(let P of[o.window,o.door])P&&p.push(tn(o,P.x0,P.z0),tn(o,P.x1,P.z1));let d=p.map(([P])=>P),g=p.map(([,P])=>P),x=Math.min(...d),f=Math.min(...g),u=Math.max(...d),y=Math.max(...g),_=Math.min(595/(u-x),460/(y-f)),b=P=>698/2+(P-(x+u)/2)*_,L=P=>94+(P-f)*_,A=(P,At)=>{let[ft,_t]=tn(o,P,At);return[b(ft),L(_t)]},R=(P,At,ft,_t,...at)=>{let[Nt,Tt]=A(P,At),[C,S]=A(ft,_t);a.rect(Math.min(Nt,C),Math.min(Tt,S),Math.abs(C-Nt),Math.abs(S-Tt),...at)},E=(P,At)=>{let ft=P.map(([_t,at])=>A(_t,at).map(Nt=>Nt.toFixed(1)).join(",")).join(" ");a.add(`<polyline points="${ft}" fill="none" stroke-linejoin="round" ${At}/>`)},v=(P,At,ft,_t="#333",at=!1)=>{let[Nt,Tt]=A(P,At);at?a.haloVText(Nt,Tt,ft,9.5,_t):a.haloText(Nt,Tt+3.5,ft,9.5,_t)},M=(P,At,ft,_t)=>{let[at,Nt]=A(P,At);a.tag(at,Nt+3.6,ft,_t)};a.text(760/2,23,`\u706B\u7095\u5E73\u9762\u56FE \xB7 ${ke[n.flueType].name} \xB7 ${n.type==="luodi"?"\u843D\u5730\u7095":"\u67B6\u7A7A\u7095"} \xB7 ${r?"\u5BA4\u5916\u7076":"\u5BA4\u5185\u7076"}`,15,"#111","middle","bold"),a.text(760/2,42,`\u623F\u95F4 ${n.roomL}\xD7${n.roomW}m\u3000\u7095 ${t.kangL.toFixed(2)}\xD7${t.kangW}m\u3000\u70DF\u9053 ${t.nCh} \u6761 \xD7 ${zt(t.chW)}mm\u3000\u70DF\u56F1\u5185\u5F84 ${zt(n.chimIn)}mm`,11,"#555"),a.text(760/2,60,o.summary,11,"#425969"),a.text(b(n.roomL/2),L(f)-9,"\u540E\u5899",10,"#777"),r&&(R(c,-s,-s,o.roomW+s,"#eef3f7","#9fb2c4",1,'stroke-dasharray="5 3"'),v((c-s)/2,o.roomW-.1,"\u5BA4\u5916\u7076\u95F4","#5b7a94")),R(-s,-s,o.roomL+s,o.roomW+s,"#f2efe9","#333",1.2),R(0,0,o.roomL,o.roomW,"#fff","#333",1.2);for(let P of[o.window,o.door]){if(!P)continue;let At=P===o.window,ft={left:-s,right:s}[P.localWall]||0,_t={back:-s,front:s}[P.localWall]||0,at=At?"#1a6fb4":"#6b4a2e";if(R(P.x0,P.z0,P.x1+ft,P.z1+_t,At?"#cfe6f7":"#fff6de",at,1.2,`data-opening="${At?"window":"door"}"`),v((P.x0+P.x1+ft)/2,(P.z0+P.z1+_t)/2,`${At?"\u7A97":"\u95E8"} ${P.width}m`,at,P.wall==="left"||P.wall==="right"),!At){let Nt=P.reversed?[P.x1,P.z1]:[P.x0,P.z0];a.line(...A(...Nt),...A(...Ei(P,Math.PI/2)),at,1.5),E(Array.from({length:25},(Tt,C)=>Ei(P,C*Math.PI/48)),'stroke="#927655" stroke-dasharray="3 3"')}}R(t.kangX0,0,t.kangX1,t.kangW,"#fbf3e6","#333",1.6),R(t.inX0,t.inZ0,t.inX1,t.inZ1,"#fff","#b8542a",1);for(let P of t.boxes.filter(At=>At.group==="partition"))R(P.x0,P.z0,P.x1,P.z1,"url(#hatch)","#8a3d1c",.8);for(let{kind:P,pts:At}of t.flow)if(P==="trunk"){let[ft,_t]=At.slice(-2);a.arrow(...A(ft[0],ft[2]),...A(_t[0],_t[2]),"#d35400")}else if(P==="supply"||P==="return"){let ft=At.slice(1,l&&P==="supply"?void 0:-1);E(ft.map(([_t,,at])=>[_t,at]),'stroke="#e67e22" stroke-width="1.4" marker-end="url(#arr)"')}let T=t.inX0+t.headT/2,U=t.inX1-t.mergeT/2,I=(P,At,ft)=>v(P,At,ft,"#8a3d1c",!!o.xx);if(l){let P=t.parts[t.nCh/2-1];I(T,Math.min(t.inZ1-.1,t.inZ+.18),"\u5206\u70DF\u5BA4"),I(T,(P-n.partT/2)/2,"\u6C47\u70DF\u5BA4"),I(U,t.inW/2,"\u6298\u8FD4")}else I(T,t.inW*.78,"\u5206\u70DF\u5BA4"),I(U,t.inW*.78,"\u6C47\u70DF\u5BA4");for(let P of t.channels)v(t.xB-.13,P.zc,zt(P.z1-P.z0),"#8a3d1c",!!o.xz);R(t.stoveX0,t.stoveZ0,t.stoveX1,t.stoveZ1,"#f0ece4","#333",1.4),R(t.fbX0,t.fbZ0,t.fbX1,t.fbZ1,"#fff","#8a3d1c",.8);let[F,D]=A(t.pot.x,t.pot.z);a.add(`<circle cx="${F.toFixed(1)}" cy="${D.toFixed(1)}" r="${(t.pot.r*_).toFixed(1)}" fill="#2c2c2c" stroke="#111"/>`),a.text(F,D+4,"\u9505",10,"#fff"),v((t.stoveX0+t.stoveX1)/2,t.stoveZ1+.22,`\u7076\u53F0 ${n.stoveL}\xD7${n.stoveW}`,"#333",!!o.xz);let z=n.stoveFacing==="side",$=z?t.stoveX0:t.pot.x,O=z?t.pot.z:t.stoveZ1;a.line(...A($,O),...A($-(z?.12:0),O+(z?0:.12)),"#c54313",3),v($,O,"\u7076\u53E3","#c54313",z?!!o.xx:!!o.xz),R(t.chimX0,t.chimZ0,t.chimX1,t.chimZ1,"url(#hatch2)","#333",1.4),R(t.chimInX0,t.chimInZ0,t.chimInX1,t.chimInZ1,"#fff","#333",1),v(t.chimOutlet[0],t.chimOutlet[2],"\u70DF\u56F1");let q=t.throatX0-.02,ot=t.throatX1+.02;R(q,t.portZ0,ot,t.portZ1,"#ff9a3c","#b8542a",.8),M((q+ot)/2,t.inZ,"1","#b8542a");let rt=t.chimOutside?t.chimInX1-.02:t.chimLeft?t.kangX0-.02:t.inX1-.02,nt=t.chimLeft?t.inX0+.02:t.kangX1+.02;R(rt,t.outZ0,nt,t.outZ1,"#5dade2","#1a6fb4",.8),M((rt+nt)/2,t.outZ,"2","#1a6fb4"),R(t.cleanX-.06,t.kangZ1-.02,t.cleanX+.06,t.kangZ1+.02,"#333","#333",.6),M(t.cleanX,t.kangZ1+.11,"3","#333");let Bt=(P,At,ft)=>{a.line(...A(...P),...A(...At),"#7d3c98",1,"6 3");for(let[_t,at]of[P,At])v(_t,at,ft,"#7d3c98")};Bt([t.kangX0-.1,t.inZ],[t.kangX1+.1,t.inZ],"A");let Y=(t.inX0+t.inX1)/2;Bt([Y,-s-.06],[Y,t.kangZ1+.06],"B");let Q=b(u),lt=L(y);a.dimH(b(0),b(n.roomL),lt+20,`\u623F\u95F4\u957F ${n.roomL}m`),a.dimV(Q+18,L(0),L(n.roomW),`\u8FDB\u6DF1 ${n.roomW}m`);let V=(P,At,ft,_t,at,Nt)=>{let[Tt,C]=A(P,At),[S,W]=A(ft,_t);Math.abs(Tt-S)>.1?a.dimH(Tt,S,lt+at,Nt):a.dimV(Q+at,C,W,Nt)};V(t.kangX0,0,t.kangX1,0,39,`\u7095\u957F ${t.kangL.toFixed(2)}m`),V(t.kangX0,0,t.kangX0,t.kangW,39,`\u7095\u5BBD ${t.kangW}m`),V(t.inX0,0,t.inX1,0,58,`\u70DF\u9053\u51C0\u957F ${t.inL.toFixed(2)}m`);let st=18,dt=641,wt=724,Et=t.outTop-n.outH,Rt=[["1",`\u8FDB\u706B\u53E3\uFF08\u5589\u773C\uFF09 ${zt(n.inW)}\xD7${zt(n.inH)}\uFF0C\u5E95\u8DDD\u5730 ${zt(t.inBot)}${r?`\uFF0C\u8FC7\u5899\u957F ${zt(t.throatLen)}`:""}`,"#b8542a"],["2",`\u51FA\u70DF\u53E3 ${zt(n.outW)}\xD7${zt(n.outH)}\uFF0C\u5E95\u8DDD\u5730 ${zt(Et)}${t.chimOutside?`\uFF0C\u8FC7\u5899\u957F ${zt(t.outPortLen)}`:""}`,"#1a6fb4"],["3","\u6E05\u626B\u53E3 120\xD7120\uFF0C\u5E73\u65F6\u5C01\u5835","#333"]];a.rect(st,dt,wt,22+Rt.length*16,"#fcfaf6","#d8d2c6",1),a.text(st+10,dt+15,"\u6D1E\u53E3\u660E\u7EC6",10.5,"#555","start","bold"),a.text(st+wt-10,dt+15,"\u5BBD\xD7\u9AD8\uFF08mm\uFF09",9.5,"#999","end"),Rt.forEach((P,At)=>{let ft=dt+34+At*16;a.tag(st+18,ft,P[0],P[2]),a.text(st+34,ft,P[1],10.5,"#333","start")});let Pt=734;return a.rect(14,Pt-9,14,10,"url(#hatch)","#8a3d1c",.8),a.text(34,Pt,"\u7816\u780C\u70DF\u9053\u9694\u5899",10.5,"#333","start"),a.rect(132,Pt-9,14,10,"#ff9a3c","#b8542a",.8),a.text(152,Pt,"\u8FDB\u706B\u53E3",10.5,"#333","start"),a.rect(210,Pt-9,14,10,"#5dade2","#1a6fb4",.8),a.text(230,Pt,"\u51FA\u70DF\u53E3",10.5,"#333","start"),a.rect(288,Pt-9,14,10,"url(#hatch2)","#333",.8),a.text(308,Pt,"\u70DF\u56F1",10.5,"#333","start"),a.line(352,Pt-4,376,Pt-4,"#e67e22",1.4),a.text(382,Pt,"\u70DF\u6C14\u6D41\u5411",10.5,"#333","start"),a.line(452,Pt-4,474,Pt-4,"#7d3c98",1,"6 3"),a.text(480,Pt,"\u5256\u5207\u4F4D\u7F6E",10.5,"#333","start"),a.text(748,Pt,"\u5355\u4F4D\uFF1Amm\uFF08\u9664\u6CE8\u660E\u5916\uFF09",10,"#888","end"),a.render(t)}function Mh(n,t){let{roomL:s,walls:r}=t.layout,a=bn,o=!!t.stoveOut,l=Math.min(-.32,t.stoveX0-.25),c=Math.max(s,t.kangX1,t.chimX1,t.stoveX1)+.5,h=1.22,p=Math.min(590/(c-l),390/(h- -.16)),d=60,g=444,x=rt=>d+(rt-l)*p,f=rt=>g-rt*p,u=new ts(760,500),y=n.flueType==="huidong";u.text(760/2,22,"A-A \u7EB5\u5256\u9762\u56FE\uFF08\u6CBF\u8FDB\u706B\u53E3\u4E2D\u5FC3\u7EBF\u5256\u5F00 \xB7 \u7EC6\u90E8\u653E\u5927\uFF09",15,"#111","middle","bold"),u.text(760/2,40,`\u7095\u9AD8 ${zt(t.kangH)}\u3000\u7076\u53F0\u9AD8 ${zt(t.stoveH)}\u3000\u70DF\u9053\u9AD8 ${zt(n.flueH)}\u3000\u7095\u9762\u677F\u539A ${zt(n.slabT)}\u3000\u70DF\u56F1\u9AD8 ${n.chimH}m`,11,"#555"),u.line(x(l),f(0),x(c),f(0),"#333",1.6),u.hatch(x(l),f(0),(c-l)*p,9,"hatch2"),u.text(x(c)-2,f(0)+16,"\xB10.000",10,"#888","end"),u.rect(x(s),f(h),a*p,h*p,"#eee","#333",1),u.text(x(s+a/2),f(h)+14,Ce[r.right],10,"#777"),o?(t.inBot>0&&u.rect(x(-a),f(t.inBot),a*p,t.inBot*p,"#eee","#333",1),u.rect(x(-a),f(h),a*p,(h-t.inTop)*p,"#eee","#333",1),u.text(x(-a/2),f(h)+14,Ce[r.left],10,"#777"),u.text(x(t.stoveX0+.02),f(h)+14,"\u5BA4\u5916\uFF08\u7076\u95F4\uFF09",10,"#5b7a94","start"),u.text(x(a+.06),f(h)+14,"\u5BA4\u5185",10,"#888","start")):(u.rect(x(-a),f(h),a*p,h*p,"#eee","#333",1),u.text(x(-a/2),f(h)+14,Ce[r.left],10,"#777")),u.rect(x(t.chimX0),f(h),t.chimOuter*p,(h-t.stoveH)*p,"#f7f5f1","#aaa",1,'stroke-dasharray="6 3"'),u.rect(x(t.chimInX0),f(h),(t.chimInX1-t.chimInX0)*p,(h-t.stoveH)*p,"#fff","#aaa",.8,'stroke-dasharray="6 3"');let _=(t.chimX0+t.chimX1)/2;t.flow.length&&u.arrow(x(_),f(t.stoveH+.14),x(_),f(h-.08));let b=`\u70DF\u56F1\u5185\u5F84 ${zt(n.chimIn)}\uFF08\u4F4D\u4E8E\u5256\u9762\u540E\u65B9\uFF09`;t.chimLeft?o?u.text(x(_),f(h)-18,b,10.5,"#666"):u.text(x(t.chimX1)+8,f(.95),b,10.5,"#666","start"):u.text(x(t.chimX1),f(h)-18,b,10.5,"#666","end");let L=(rt,nt)=>{let Bt=f(h),Y=5,Q=(nt-rt)/Y,lt=`M${rt.toFixed(1)},${Bt.toFixed(1)}`;for(let V=0;V<Y;V++)lt+=` L${(rt+Q*(V+.5)).toFixed(1)},${(Bt-7).toFixed(1)} L${(rt+Q*(V+1)).toFixed(1)},${Bt.toFixed(1)}`;u.add(`<path d="${lt}" fill="none" stroke="#333" stroke-width="1.2"/>`)};L(x(t.chimX0)-4,x(t.chimX1)+4),L(x(-a)-3,x(0)+3),L(x(s)-3,x(s+a)+3),u.rect(x(t.stoveX0),f(t.stoveH),n.stoveL*p,t.stoveH*p,"#f0ece4","#333",1.4),u.rect(x(t.fbX0),f(t.fireboxTop),(t.fbX1-t.fbX0)*p,(t.fireboxTop-t.grateY)*p,"#fff","#b8542a",1),u.rect(x(t.fbX0),f(t.grateY),(t.fbX1-t.fbX0)*p,t.grateY*p,"#fafafa","#b8542a",1,'stroke-dasharray="4 2"'),u.line(x(t.fbX0),f(t.grateY),x(t.fbX1),f(t.grateY),"#333",2.4),u.text(x(t.fbX0)+8,f(t.grateY+(t.fireboxTop-t.grateY)*.36)+4,"\u7076\u819B",11,"#b8542a","start"),u.text(x(t.fbX0)+4,f(t.grateY)+15,"\u7089\u7BE6",10,"#555","start"),u.text(x((t.fbX0+t.fbX1)/2),f(t.grateY/2)+4,"\u7070\u5751",10.5,"#888"),u.add(`<path d="M${x(t.pot.x-t.pot.r).toFixed(1)},${f(t.stoveH).toFixed(1)} Q${x(t.pot.x).toFixed(1)},${f(t.stoveH-t.pot.r*.9).toFixed(1)} ${x(t.pot.x+t.pot.r).toFixed(1)},${f(t.stoveH).toFixed(1)}" fill="#2c2c2c" stroke="#111" stroke-width="1.2"/>`),u.text(x(t.pot.x-t.pot.r)-4,f(t.stoveH)-6,"\u94C1\u9505",10.5,"#333","end"),u.rect(x(t.kangX0),f(t.slabBottom),t.kangL*p,(t.slabBottom-t.yWall0)*p,"#fbf3e6","#333",1.4),u.rect(x(t.inX0),f(t.yFloor),t.inL*p,(t.yFloor-t.yIns0)*p,"url(#hatch2)","#7d6b5a",.8),u.haloText(x((t.inX0+t.inX1)/2),f((t.yFloor+t.yIns0)/2)+4,`\u4FDD\u6E29\u84C4\u70ED\u5C42 ${zt(n.insT)}`,10.5,"#5d4c3e"),n.type==="luodi"?u.rect(x(t.kangX0),f(t.dampT),t.kangL*p,Math.max(1.5,t.dampT*p),"#1c2a3a","#1c2a3a",.5):(u.rect(x(t.inX0),f(t.airGap+t.baseSlabT),t.inL*p,t.baseSlabT*p,"url(#conc)","#333",.8),u.haloText(x((t.inX0+t.inX1)/2),f(t.airGap/2),`\u67B6\u7A7A\u5C42 ${zt(t.airGap)}`,10,"#555")),u.rect(x(t.inX0),f(t.slabBottom),t.inL*p,n.flueH*p,"#fff","#b8542a",1),u.line(x(t.inX0),f(t.yFloor),x(t.inX1),f(t.yFloor+t.rise1),"#e67e22",1.8,"5 3");let A=f(t.yFloor+n.flueH*.6),R=x(t.inX0+.25),E=x(t.inX1-.2);t.flow.length&&u.arrow(R,A,E,A),u.rect(x(t.kangX0),f(t.slabTop),t.kangL*p,n.slabT*p,"url(#conc)","#333",1.2),u.rect(x(t.kangX0),f(t.kangH),t.kangL*p,Math.max(2,(n.plasterT+n.finishT)*p),"#d9c9a8","#333",.8),u.haloText(x(t.kangX0+.05),f(t.slabBottom+n.slabT/2)+3.5,`\u7095\u9762\u677F ${zt(n.slabT)}`,9.5,"#333","start");let v=t.throatX0-.02,M=t.throatX1+.02;u.rect(x(v),f(t.inTop),(M-v)*p,n.inH*p,"#ff9a3c","#b8542a",.8),u.text(x((v+M)/2),f((t.inBot+t.inTop)/2)+3.5,o?"\u8FC7\u5899\u70DF\u9053":"\u8FDB\u706B\u53E3",9.5,"#6b2408","middle","bold"),t.flow.length&&u.arrow(x(t.throatX0-.22),f(t.inBot+n.inH*.55),x(t.throatX1+.05),f(t.inBot+n.inH*.55),"#d35400");let T=x(s+a)+40;u.dimV(T,f(0),f(t.kangH),`\u7095\u9AD8 ${zt(t.kangH)}`),u.dimV(T+38,f(0),f(t.stoveH),`\u7076\u53F0 ${zt(t.stoveH)}`),u.dimV(T+76,f(t.yFloor),f(t.slabBottom),`\u70DF\u9053 ${zt(n.flueH)}`),u.dimV(x(t.stoveX0)-16,f(t.inBot),f(t.inTop),`\u8FDB\u706B\u53E3\u9AD8 ${zt(n.inH)}`),u.dimV(x(t.stoveX0)-34,f(0),f(t.grateY),`\u7070\u5751 ${zt(t.grateY)}`),u.dimH(x(t.stoveX0),x(t.stoveX1),f(0)+22,`\u7076\u53F0 ${n.stoveL}m`),u.dimH(x(t.kangX0),x(t.kangX1),f(0)+22,`\u7095\u957F ${t.kangL.toFixed(2)}m`),u.dimH(x(t.inX0),x(t.inX1),f(0)+42,`\u70DF\u9053\u51C0\u957F ${t.inL.toFixed(2)}m`),o&&u.dimH(x(t.throatX0),x(t.throatX1),f(0)+42,`\u8FC7\u5899 ${zt(t.throatLen)}`);let U=128,I=190,F=760-U-16,D=54,z=o?t.stoveX0:-.3,$=Math.min((U-20)/(c-z),(I-30)/(Math.max(n.roomH,n.chimH)+.4)),O=rt=>F+10+(rt-z)*$,q=rt=>D+I-16-rt*$;return u.rect(F,D,U,I,"#fcfaf6","#ccc",1),u.text(F+U/2,D+14,"\u5168\u9AD8\u793A\u610F",10.5,"#666"),u.line(O(z),q(0),O(s+.3),q(0),"#333",1),u.rect(O(-a),q(n.roomH),a*$,n.roomH*$,"#eee","#333",.8),u.rect(O(s),q(n.roomH),a*$,n.roomH*$,"#eee","#333",.8),u.rect(O(0),q(n.roomH),s*$,n.roomH*$,"#fff","#333",.8),u.rect(O(t.kangX0),q(t.kangH),t.kangL*$,t.kangH*$,"#f7d9b0","#b8542a",.8),o&&u.rect(O(t.stoveX0),q(t.stoveH),n.stoveL*$,t.stoveH*$,"#f0ece4","#b8542a",.8),u.rect(O(t.chimX0),q(n.chimH),t.chimOuter*$,n.chimH*$,"#f0ece4","#333",.8),u.text(O(s+.3)-2,q(n.roomH)-3,`\u5C42\u9AD8 ${n.roomH}m`,9,"#888","end"),u.text(O(s+.3)-2,q(n.chimH)-3,`\u70DF\u56F1 ${n.chimH}m`,9,"#333","end"),["\u5355\u4F4D\uFF1Amm\uFF08\u9664\u6CE8\u660E\u5916\uFF09",`\u6A59\u8272\u865A\u7EBF = \u70DF\u9053\u5E95\u627E\u5761 ${(t.slope*1e3).toFixed(0)}\u2030\uFF0C\u603B\u62AC\u5347 ${zt(t.riseTotal)}`,`\u8FDB\u706B\u53E3\u9876\u8DDD\u7095\u9762\u677F\u5E95 ${zt(n.inTopGap)}\uFF08\u89C4\u8303\u8981\u6C42 50~100\uFF09`,t.flow.length?y?"\u672C\u5256\u9762\u7ECF\u8FC7\u8FDB\u70DF\u9053\uFF0C\u70DF\u6C14\u5411\u7095\u5C3E\u6D41\u52A8\uFF1B\u76F8\u90BB\u56DE\u70DF\u9053\u7684\u6298\u8FD4\u8DEF\u5F84\u89C1\u5E73\u9762\u56FE\u3002":n.flueType==="huadong"?"\u70DF\u6C14\u6CBF\u6321\u7816\u7A7A\u9699\u4EA4\u9519\u6D41\u5411\u7095\u5C3E\uFF0C\u518D\u7ECF\u6C47\u70DF\u5BA4\u8FDB\u5165\u70DF\u56F1\u3002":"\u70DF\u6C14\u6D41\u5411\uFF1A\u81EA\u8FDB\u706B\u53E3\u76F4\u901A\u7095\u5C3E \u2192 \u6C47\u70DF\u5BA4 \u2192 \u70DF\u56F1":"\u8FDB\u51FA\u70DF\u53E3\u51C0\u7A7A\u4E0D\u8DB3\uFF0C\u672A\u7ED8\u5236\u70DF\u6C14\u6D41\u5411\u3002",o?`\u5BA4\u5916\u7076\uFF1A\u7076\u819B\u5728\u5899\u5916\uFF0C\u70DF\u6C14\u7ECF ${zt(t.throatLen)}mm \u8FC7\u5899\u70DF\u9053\u8FDB\u7095\uFF0C\u5185\u58C1\u987B\u62B9\u5149`:"\u70DF\u56F1\u3001\u51FA\u70DF\u53E3\u4F4D\u4E8E\u5256\u9762\u540E\u65B9\uFF1B\u5899\u4F53\u4E0E\u70DF\u56F1\u5728 1.2m \u5904\u6298\u65AD"].forEach((rt,nt)=>u.text(14,58+nt*15,rt,10,"#888","start")),u.render(t)}function Sh(n,t){let r=Math.min(390/(t.kangW+.3),350/(t.kangH+.5)),a=410,o=y=>150+y*r,l=y=>a-y*r,c=new ts(640,480),h=n.flueType==="huidong";c.text(640/2,22,"B-B \u6A2A\u5256\u9762\u56FE\uFF08\u70DF\u9053\u6392\u5E03\uFF09",15,"#111","middle","bold"),c.text(640/2,40,`${t.nCh} \u6761\u70DF\u9053 \xD7 ${zt(t.chW)}mm\uFF0C\u9694\u5899\u539A ${zt(n.partT)}mm\uFF0C\u70DF\u9053\u9AD8 ${zt(n.flueH)}mm`,11,"#555"),c.line(o(-.3),l(0),o(t.kangW+.2),l(0),"#333",1.6),c.hatch(o(-.3),l(0),(t.kangW+.5)*r,8,"hatch2");let m=1.1;c.rect(o(-.24),l(m),.24*r,m*r,"#eee","#333",1),c.text(o(-.12),l(m*.62),t.layout.kangWallName,10,"#666");{let y=l(m),_=o(-.24),b=o(0),L=4,A=(b-_)/L,R=`M${_.toFixed(1)},${y.toFixed(1)}`;for(let E=0;E<L;E++)R+=` L${(_+A*(E+.5)).toFixed(1)},${(y-6).toFixed(1)} L${(_+A*(E+1)).toFixed(1)},${y.toFixed(1)}`;c.add(`<path d="${R}" fill="none" stroke="#333" stroke-width="1.1"/>`)}c.rect(o(t.kangZ1-n.wallT),l(t.slabBottom),n.wallT*r,(t.slabBottom-t.yWall0)*r,"url(#hatch)","#8a3d1c",1),c.rect(o(0),l(t.yFloor),t.inW*r,(t.yFloor-t.yIns0)*r,"url(#hatch2)","#7d6b5a",.8),n.type==="luodi"?c.rect(o(0),l(t.dampT),t.inW*r,t.dampT*r,"#1c2a3a","#1c2a3a",.5):c.rect(o(0),l(t.airGap+t.baseSlabT),t.inW*r,t.baseSlabT*r,"url(#conc)","#333",.8),c.rect(o(0),l(t.slabBottom),t.inW*r,n.flueH*r,"#fff","#b8542a",1);let p=(t.inX0+t.inX1)/2;for(let y of t.boxes.filter(_=>_.x0<=p&&p<_.x1&&(_.group==="partition"||_.group==="ins"&&_.y0>=t.yFloor))){let _=(p-y.x0)/(y.x1-y.x0),L=(y.wedge?y.wedge.lowAt==="x0"?_:1-_:1)*(y.y1-y.y0),A=y.group==="partition";c.rect(o(y.z0),l(y.y0+L),(y.z1-y.z0)*r,L*r,A?"url(#hatch)":"url(#hatch2)",A?"#8a3d1c":"#7d6b5a",.8)}for(let y=0;y<t.nCh;y++){let _=t.channels[y];c.text(o(_.zc),l(t.yFloor+n.flueH*.58),`${y+1}`,12,"#b8542a","middle","bold"),h&&c.text(o(_.zc),l(t.yFloor+n.flueH*.24),y>=t.nCh/2?"\u8FDB\u70DF":"\u56DE\u70DF",9.5,"#d35400")}c.rect(o(0),l(t.slabTop),t.kangW*r,n.slabT*r,"url(#conc)","#333",1.2),c.rect(o(0),l(t.kangH),t.kangW*r,(n.plasterT+n.finishT)*r,"#d9c9a8","#333",.8),c.rect(o(t.kangZ1-.02),l(t.kangH+.005),.07*r,(t.kangH-t.slabBottom)*r,"#a9764a","#5d3a1a",.8),c.haloText(o(t.inW/2),l((t.yIns0+t.yFloor)/2)+4,`\u4FDD\u6E29\u84C4\u70ED\u5C42 ${zt(n.insT)}`,10,"#5d4c3e"),c.haloText(o(t.inW*.5),l(t.slabBottom+n.slabT/2)+3.5,`\u7095\u9762\u677F ${zt(n.slabT)}`,9.5,"#333"),c.haloText(o(t.kangZ1-n.wallT/2),l((t.yWall0+t.slabBottom)/2)+4,"\u7095\u5899",9.5,"#8a3d1c");let d=14,g=54;return c.rect(d,g,232,129,"#fcfaf6","#d8d2c6",1),c.text(d+10,g+15,"\u6784\u9020\u5C42\u6B21\uFF08\u81EA\u4E0A\u800C\u4E0B\uFF09",10.5,"#555","start","bold"),[[`\u627E\u5E73 ${zt(n.plasterT)} + ${ai[n.finish].name.split("\uFF08")[0]} ${zt(n.finishT)}`,"#d9c9a8","#333"],[`${n.slabType==="precast"?"\u9884\u5236\u7A7A\u5FC3\u677F":"\u73B0\u6D47\u94A2\u7B4B\u6DF7\u51DD\u571F\u677F"} ${zt(n.slabT)}`,"url(#conc)","#333"],[`\u70DF\u9053 ${zt(n.flueH)}\uFF0C\u7816\u780C\u9694\u5899 ${zt(n.partT)}`,"#fff","#b8542a"],[`\u4FDD\u6E29 ${zt(n.insT)}\uFF08${n.type==="luodi"?"\u5E72\u571F / \u7089\u6E23":"\u7089\u6E23\u4FDD\u6E29\u677F"}\uFF09`,"url(#hatch2)","#7d6b5a"],[n.type==="luodi"?"\u9632\u6F6E\u5C42\uFF08\u5851\u6599\u8584\u819C\uFF09":"\u67B6\u7A7A\u5E95\u677F + \u901A\u98CE\u53E3",n.type==="luodi"?"#1c2a3a":"url(#conc)","#333"],[`\u7095\u5899 ${zt(n.wallT)}\uFF08\u5B9E\u5FC3\u7816\uFF09`,"url(#hatch)","#8a3d1c"],["\u7095\u6CBF\u6728","#a9764a","#5d3a1a"]].forEach((y,_)=>{let b=g+30+_*15;c.rect(d+10,b-8,14,9,y[1],y[2],.8),c.text(d+30,b,y[0],9.5,"#333","start")}),c.dimH(o(0),o(t.kangW),l(0)+18,`\u7095\u5BBD ${t.kangW}m`),c.dimH(o(0),o(t.inW),l(0)+36,`\u70DF\u9053\u603B\u5BBD ${t.inW.toFixed(2)}m`),c.dimV(o(t.kangW)+20,l(0),l(t.kangH),`\u7095\u9AD8 ${zt(t.kangH)}`),c.dimV(o(t.kangW)+50,l(t.yFloor),l(t.slabBottom),`\u70DF\u9053\u9AD8 ${zt(n.flueH)}`),c.dimV(o(-.24)-14,l(t.yIns0),l(t.yFloor),`\u4FDD\u6E29 ${zt(n.insT)}`),c.text(628,468,"\u5355\u4F4D\uFF1Amm\uFF08\u9664\u6CE8\u660E\u5916\uFF09",10,"#888","end"),c.render(t)}var G=(n,t=document)=>t.querySelector(n),Oe=(n,t=document)=>[...t.querySelectorAll(n)];function es(n,t){n.value!==String(t)&&(n.value=t);let e=(n.valueAsNumber-n.min)/(n.max-n.min)*100;n.style.setProperty("--fill",e+"%")}var wh=null;function We(n){let t=G("#toast");t.textContent=n,t.hidden=!1,clearTimeout(wh),wh=setTimeout(()=>{t.hidden=!0},2200)}function Nn(n){if(!location.hash)return;let t=new URL(location.href),e=new URLSearchParams(t.hash.slice(1));e.has(n)&&(e.delete(n),t.hash=e.toString(),history.replaceState(history.state,"",t))}var wa={type:n=>Vn[n.type].desc,flueType:n=>ke[n.flueType].desc,fuel:n=>en[n.fuel].note,stovePos:n=>Rr[n.stovePos].desc,climate:n=>`${Qt[n.climate].name}\uFF1A${Qt[n.climate].cold}`};function Th(n,t){let e=new Map,i=[],s,r=d=>d==="prices.fuelPrice"?n.p.prices.fuelPrice??Zs[n.p.fuel]:d.startsWith("prices.")?n.p.prices[d.slice(7)]:n.p[d];function a(d=e.keys()){for(let g of d)e.get(g)(r(g));for(let{row:g,key:x,invert:f}of i)g.hidden=!!r(x)===f;s.textContent&&(s.textContent="")}function o(d,g,x=!1){if(d.startsWith("prices.")?n.p.prices[d.slice(7)]=g:n.p[d]=g,Nn("p"),s.textContent&&(s.textContent=""),d==="climate"){let f=Qt[n.p.climate];Ir(n.p),a([d,"outdoorT","outSwing","indoorT"]),We(`\u5DF2\u5207\u6362\u5230${f.name}\uFF1A\u91C7\u6696\u671F\u7EA6 ${f.heatDays} \u5929\uFF0C\u5BA4\u5916\u8BBE\u8BA1\u6E29\u5EA6 ${f.outdoorT}\u2103`)}else if(d==="type"){let f=n.p.insT;n.p.type==="jiakong"&&f>.12&&(n.p.insT=.05),n.p.type==="luodi"&&f<.12&&(n.p.insT=.2),a([d,"insT"])}else if(d==="fuel"){let f={wood:[10,3],coal:[7,3.5],charcoal:[4.5,3.5]}[n.p.fuel];n.p.feedKg=f[0],n.p.burnH=f[1],n.p.prices.fuelPrice=Zs[n.p.fuel],a([d,"feedKg","burnH","prices.fuelPrice"])}else!x&&(wa[d]||i.some(f=>f.key===d))&&a([d]);t.change(d,x)}function l(){t.flush();let{matched:d,feedKg:g,avgT:x}=sh(n.p,n.g,n.r);if(!d){let f=g===Ys.max,u=Math.abs(n.p.surfT-x),y=u<.1?"\u4E0D\u8DB3 0.1\u2103":`\u7EA6 ${ht(u)}\u2103`;s.textContent=`\u6309${f?"\u4E0A\u9650":"\u4E0B\u9650"} ${g} kg/\u6B21\u8BD5\u7B97\uFF0C\u9884\u6D4B\u7095\u9762\u5747\u6E29 ${ht(x)}\u2103\uFF08\u76EE\u6807 ${n.p.surfT}\u2103\uFF0C\u76F8\u5DEE${y}\uFF09\u3002\u5DF2\u4FDD\u7559\u539F\u6295\u6599\u91CF ${n.p.feedKg} kg/\u6B21\u3002`;return}n.p.feedKg=g,Nn("p"),a(["feedKg"]),t.refresh(!1),s.textContent=`\u5DF2\u914D\u4E3A ${g} kg/\u6B21\uFF0C\u9884\u6D4B\u7095\u9762\u5747\u6E29 ${ht(x)}\u2103\u3002`}function c(d,g){let x=g.k;if(g.dep&&(d.dataset.dep=g.dep,i.push({row:d,key:g.dep.replace(/^!/,""),invert:g.dep.startsWith("!")})),g.type==="select"){d.innerHTML=`<div class="fl"><b>${g.label}</b></div>
        <select aria-label="${g.label}">${g.options.map(([y,_])=>`<option value="${y}">${_}</option>`).join("")}</select>
        <div class="fnote" data-note></div>`;let f=d.querySelector("select"),u=d.querySelector("[data-note]");f.addEventListener("change",()=>o(x,f.value)),e.set(x,y=>{f.value=y,wa[x]&&(u.textContent=wa[x](n.p))})}else if(g.type==="check"){d.innerHTML=`<label class="fchk"><input type="checkbox"> ${g.label}</label>`;let f=d.querySelector("input");f.addEventListener("change",()=>o(x,f.checked)),e.set(x,u=>{f.checked=u})}else if(x.startsWith("prices.")){d.innerHTML=`<label class="quote-field"><span>${g.label}\uFF08${g.unit}\uFF09</span>
        <input type="number" min="0" max="${js}" step="0.01" required></label>`;let f=d.querySelector("input");e.set(x,u=>{f.value=u}),f.addEventListener("change",()=>{f.validity.valid?o(x,f.valueAsNumber):(f.value=r(x),We("\u5355\u4EF7\u9700\u4E3A\u975E\u8D1F\u6570\uFF0C\u6700\u591A\u4FDD\u7559\u4E24\u4F4D\u5C0F\u6570\u3002\u5DF2\u6062\u590D\u539F\u4EF7\u3002"))})}else if(g.type==="button")d.innerHTML=`<button class="ghost" style="width:100%">${g.text}</button>
        <div class="fnote" data-note role="status"></div>`,s=d.querySelector("[role=status]"),d.querySelector("button").addEventListener("click",l);else{let f=g.scale||1;d.innerHTML=`<div class="fl"><b>${g.label}</b><span class="u">${g.unit||""}</span></div>
        <div class="fctl"><input type="range" aria-label="${g.label}\u6ED1\u6746" min="${g.min}" max="${g.max}" step="${g.step}">
        <input type="number" aria-label="${g.label}\uFF08${g.unit}\uFF09" min="${g.min}" max="${g.max}" step="${g.step}"></div>
        ${g.note?`<div class="fnote">${g.note}</div>`:""}`;let u=d.querySelector("input[type=range]"),y=d.querySelector("input[type=number]");e.set(x,b=>{es(u,b/f),y.value=u.value});let _=(b,L)=>{if(b===""||!Number.isFinite(Number(b))){y.value=u.value;return}es(u,b);let A=u.valueAsNumber;y.value=u.value,Math.abs(A-Number(b))>1e-8&&We(`${g.label}\u8303\u56F4 ${g.min}\u2013${g.max} ${g.unit}\uFF0C\u6B65\u957F ${g.step}\uFF0C\u5DF2\u8C03\u6574\u4E3A ${A} ${g.unit}`),r(x)!==A*f&&o(x,A*f,L)};u.addEventListener("input",()=>_(u.value,!0)),u.addEventListener("change",t.finish),y.addEventListener("change",()=>_(y.value,!1))}}let h=G("#formRoot");h.innerHTML="";for(let[d,g]of la.entries()){G("#paramJump").add(new Option(g.group,d));let x=document.createElement("details");x.className="fgroup",g.open&&(x.open=!0),x.innerHTML=`<summary>${g.group}</summary><div class="fbody"></div>`;let f=x.querySelector(".fbody");for(let u of g.items){let y=document.createElement("div");y.className="frow",y.dataset.key=u.k,c(y,u),f.appendChild(y)}h.appendChild(x)}a(),G("#paramsToggle").addEventListener("click",d=>{let g=G("#paramsPane").classList.toggle("params-open");d.currentTarget.textContent=g?"\u6536\u8D77\u53C2\u6570":"\u5C55\u5F00\u53C2\u6570",d.currentTarget.setAttribute("aria-expanded",g),g||G("#paramsPane").scrollIntoView({block:"nearest"})});function m(d){matchMedia("(max-width: 1040px)").matches&&!G("#paramsPane").classList.contains("params-open")&&G("#paramsToggle").click(),d.open=!0,d.scrollIntoView({block:"start"}),G("summary",d).focus({preventScroll:!0})}G("#btnLayout").addEventListener("click",()=>m(G("[data-key=kangWall]").closest("details"))),G("#paramJump").addEventListener("change",d=>{d.target.value&&(m(G("#formRoot").children[d.target.value]),d.target.value="")});function p(d,g){d==="kangL"&&(n.p.autoKang=!1),n.p[d]=g,Nn("p"),a([d,"autoKang"]),t.refresh(),n.g.layoutWarnings.length&&We(n.g.layoutWarnings[0])}return{syncForm:a,applyDimension:p}}var Xi={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},Zi={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},Af=0,Eh=1,Cf=2;var Fu=1,yc=2,qn=3,yi=0,nn=1,un=2,_i=0,bs=1,Ts=2,Ah=3,Ch=4,Rf=5,Fi=100,Pf=101,Lf=102,If=103,Df=104,Uf=200,Nf=201,Ff=202,kf=203,il=204,sl=205,Of=206,Bf=207,zf=208,Hf=209,Vf=210,$f=211,Wf=212,Gf=213,Xf=214,rl=0,ol=1,al=2,Es=3,ll=4,cl=5,hl=6,ul=7,ku=0,Zf=1,Yf=2,vi=0,qf=1,jf=2,Kf=3,bc=4,Jf=5,Qf=6,tp=7;var Ou=300,As=301,Cs=302,dl=303,fl=304,Wo=306,Rs=1e3,Oi=1001,pl=1002,An=1003,ep=1004;var Hr=1005;var kn=1006,Ta=1007;var Bi=1008;var ti=1009,Bu=1010,zu=1011,dr=1012,Mc=1013,zi=1014,jn=1015,vr=1016,Sc=1017,wc=1018,Ps=1020,Hu=35902,Vu=1021,$u=1022,En=1023,Wu=1024,Gu=1025,Ms=1026,Ls=1027,Xu=1028,Tc=1029,Zu=1030,Ec=1031;var Ac=1033,mo=33776,go=33777,xo=33778,_o=33779,ml=35840,gl=35841,xl=35842,_l=35843,vl=36196,yl=37492,bl=37496,Ml=37808,Sl=37809,wl=37810,Tl=37811,El=37812,Al=37813,Cl=37814,Rl=37815,Pl=37816,Ll=37817,Il=37818,Dl=37819,Ul=37820,Nl=37821,vo=36492,Fl=36494,kl=36495,Yu=36283,Ol=36284,Bl=36285,zl=36286;var yo=2300,Hl=2301,Ea=2302,Rh=2400,Ph=2401,Lh=2402;var np=3200,ip=3201;var qu=0,sp=1,gi="",Ue="srgb",ks="srgb-linear",Go="linear",ue="srgb";var ns=7680;var Ih=519,rp=512,op=513,ap=514,ju=515,lp=516,cp=517,hp=518,up=519,Vl=35044;var Dh="300 es",Kn=2e3,bo=2001,ei=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;let i=this._listeners;return i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;let s=this._listeners[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;let i=this._listeners[t.type];if(i!==void 0){t.target=this;let s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},Be=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Uh=1234567,cr=Math.PI/180,fr=180/Math.PI;function Jn(){let n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Be[n&255]+Be[n>>8&255]+Be[n>>16&255]+Be[n>>24&255]+"-"+Be[t&255]+Be[t>>8&255]+"-"+Be[t>>16&15|64]+Be[t>>24&255]+"-"+Be[e&63|128]+Be[e>>8&255]+"-"+Be[e>>16&255]+Be[e>>24&255]+Be[i&255]+Be[i>>8&255]+Be[i>>16&255]+Be[i>>24&255]).toLowerCase()}function He(n,t,e){return Math.max(t,Math.min(e,n))}function Cc(n,t){return(n%t+t)%t}function dp(n,t,e,i,s){return i+(n-t)*(s-i)/(e-t)}function fp(n,t,e){return n!==t?(e-n)/(t-n):0}function hr(n,t,e){return(1-e)*n+e*t}function pp(n,t,e,i){return hr(n,t,1-Math.exp(-e*i))}function mp(n,t=1){return t-Math.abs(Cc(n,t*2)-t)}function gp(n,t,e){return n<=t?0:n>=e?1:(n=(n-t)/(e-t),n*n*(3-2*n))}function xp(n,t,e){return n<=t?0:n>=e?1:(n=(n-t)/(e-t),n*n*n*(n*(n*6-15)+10))}function _p(n,t){return n+Math.floor(Math.random()*(t-n+1))}function vp(n,t){return n+Math.random()*(t-n)}function yp(n){return n*(.5-Math.random())}function bp(n){n!==void 0&&(Uh=n);let t=Uh+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Mp(n){return n*cr}function Sp(n){return n*fr}function wp(n){return(n&n-1)===0&&n!==0}function Tp(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function Ep(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function Ap(n,t,e,i,s){let r=Math.cos,a=Math.sin,o=r(e/2),l=a(e/2),c=r((t+i)/2),h=a((t+i)/2),m=r((t-i)/2),p=a((t-i)/2),d=r((i-t)/2),g=a((i-t)/2);switch(s){case"XYX":n.set(o*h,l*m,l*p,o*c);break;case"YZY":n.set(l*p,o*h,l*m,o*c);break;case"ZXZ":n.set(l*m,l*p,o*h,o*c);break;case"XZX":n.set(o*h,l*g,l*d,o*c);break;case"YXY":n.set(l*d,o*h,l*g,o*c);break;case"ZYZ":n.set(l*g,l*d,o*h,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Tn(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function ce(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}var je={DEG2RAD:cr,RAD2DEG:fr,generateUUID:Jn,clamp:He,euclideanModulo:Cc,mapLinear:dp,inverseLerp:fp,lerp:hr,damp:pp,pingpong:mp,smoothstep:gp,smootherstep:xp,randInt:_p,randFloat:vp,randFloatSpread:yp,seededRandom:bp,degToRad:Mp,radToDeg:Sp,isPowerOfTwo:wp,ceilPowerOfTwo:Tp,floorPowerOfTwo:Ep,setQuaternionFromProperEuler:Ap,normalize:ce,denormalize:Tn},Ht=class n{constructor(t=0,e=0){n.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,i=this.y,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6],this.y=s[1]*e+s[4]*i+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(He(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let i=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*i-a*s+t.x,this.y=r*s+a*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Yt=class n{constructor(t,e,i,s,r,a,o,l,c){n.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,a,o,l,c)}set(t,e,i,s,r,a,o,l,c){let h=this.elements;return h[0]=t,h[1]=s,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=i,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],h=i[4],m=i[7],p=i[2],d=i[5],g=i[8],x=s[0],f=s[3],u=s[6],y=s[1],_=s[4],b=s[7],L=s[2],A=s[5],R=s[8];return r[0]=a*x+o*y+l*L,r[3]=a*f+o*_+l*A,r[6]=a*u+o*b+l*R,r[1]=c*x+h*y+m*L,r[4]=c*f+h*_+m*A,r[7]=c*u+h*b+m*R,r[2]=p*x+d*y+g*L,r[5]=p*f+d*_+g*A,r[8]=p*u+d*b+g*R,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-i*r*h+i*o*l+s*r*c-s*a*l}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],m=h*a-o*c,p=o*l-h*r,d=c*r-a*l,g=e*m+i*p+s*d;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/g;return t[0]=m*x,t[1]=(s*c-h*i)*x,t[2]=(o*i-s*a)*x,t[3]=p*x,t[4]=(h*e-s*l)*x,t[5]=(s*r-o*e)*x,t[6]=d*x,t[7]=(i*l-c*e)*x,t[8]=(a*e-i*r)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+t,-s*c,s*l,-s*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(Aa.makeScale(t,e)),this}rotate(t){return this.premultiply(Aa.makeRotation(-t)),this}translate(t,e){return this.premultiply(Aa.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<9;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Aa=new Yt;function Ku(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}function Mo(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Cp(){let n=Mo("canvas");return n.style.display="block",n}var Nh={};function ar(n){n in Nh||(Nh[n]=!0,console.warn(n))}function Rp(n,t,e){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(t,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:i()}}setTimeout(r,e)})}function Pp(n){let t=n.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function Lp(n){let t=n.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}var ne={enabled:!0,workingColorSpace:ks,spaces:{},convert:function(n,t,e){return this.enabled===!1||t===e||!t||!e||(this.spaces[t].transfer===ue&&(n.r=Qn(n.r),n.g=Qn(n.g),n.b=Qn(n.b)),this.spaces[t].primaries!==this.spaces[e].primaries&&(n.applyMatrix3(this.spaces[t].toXYZ),n.applyMatrix3(this.spaces[e].fromXYZ)),this.spaces[e].transfer===ue&&(n.r=Ss(n.r),n.g=Ss(n.g),n.b=Ss(n.b))),n},fromWorkingColorSpace:function(n,t){return this.convert(n,this.workingColorSpace,t)},toWorkingColorSpace:function(n,t){return this.convert(n,t,this.workingColorSpace)},getPrimaries:function(n){return this.spaces[n].primaries},getTransfer:function(n){return n===gi?Go:this.spaces[n].transfer},getLuminanceCoefficients:function(n,t=this.workingColorSpace){return n.fromArray(this.spaces[t].luminanceCoefficients)},define:function(n){Object.assign(this.spaces,n)},_getMatrix:function(n,t,e){return n.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ)},_getDrawingBufferColorSpace:function(n){return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(n=this.workingColorSpace){return this.spaces[n].workingColorSpaceConfig.unpackColorSpace}};function Qn(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Ss(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var Fh=[.64,.33,.3,.6,.15,.06],kh=[.2126,.7152,.0722],Oh=[.3127,.329],Bh=new Yt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),zh=new Yt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);ne.define({[ks]:{primaries:Fh,whitePoint:Oh,transfer:Go,toXYZ:Bh,fromXYZ:zh,luminanceCoefficients:kh,workingColorSpaceConfig:{unpackColorSpace:Ue},outputColorSpaceConfig:{drawingBufferColorSpace:Ue}},[Ue]:{primaries:Fh,whitePoint:Oh,transfer:ue,toXYZ:Bh,fromXYZ:zh,luminanceCoefficients:kh,outputColorSpaceConfig:{drawingBufferColorSpace:Ue}}});var is,$l=class{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{is===void 0&&(is=Mo("canvas")),is.width=t.width,is.height=t.height;let i=is.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),e=is}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Mo("canvas");e.width=t.width,e.height=t.height;let i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let s=i.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Qn(r[a]/255)*255;return i.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(Qn(e[i]/255)*255):e[i]=Qn(e[i]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Ip=0,So=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Ip++}),this.uuid=Jn(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Ca(s[a].image)):r.push(Ca(s[a]))}else r=Ca(s);i.url=r}return e||(t.images[this.uuid]=i),i}};function Ca(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?$l.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Dp=0,dn=class n extends ei{constructor(t=n.DEFAULT_IMAGE,e=n.DEFAULT_MAPPING,i=Oi,s=Oi,r=kn,a=Bi,o=En,l=ti,c=n.DEFAULT_ANISOTROPY,h=gi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Dp++}),this.uuid=Jn(),this.name="",this.source=new So(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Ht(0,0),this.repeat=new Ht(1,1),this.center=new Ht(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Yt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Ou)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Rs:t.x=t.x-Math.floor(t.x);break;case Oi:t.x=t.x<0?0:1;break;case pl:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Rs:t.y=t.y-Math.floor(t.y);break;case Oi:t.y=t.y<0?0:1;break;case pl:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};dn.DEFAULT_IMAGE=null;dn.DEFAULT_MAPPING=Ou;dn.DEFAULT_ANISOTROPY=1;var de=class n{constructor(t=0,e=0,i=0,s=1){n.prototype.isVector4=!0,this.x=t,this.y=e,this.z=i,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,s){return this.x=t,this.y=e,this.z=i,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*i+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,s,r,l=t.elements,c=l[0],h=l[4],m=l[8],p=l[1],d=l[5],g=l[9],x=l[2],f=l[6],u=l[10];if(Math.abs(h-p)<.01&&Math.abs(m-x)<.01&&Math.abs(g-f)<.01){if(Math.abs(h+p)<.1&&Math.abs(m+x)<.1&&Math.abs(g+f)<.1&&Math.abs(c+d+u-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let _=(c+1)/2,b=(d+1)/2,L=(u+1)/2,A=(h+p)/4,R=(m+x)/4,E=(g+f)/4;return _>b&&_>L?_<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(_),s=A/i,r=R/i):b>L?b<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(b),i=A/s,r=E/s):L<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(L),i=R/r,s=E/r),this.set(i,s,r,e),this}let y=Math.sqrt((f-g)*(f-g)+(m-x)*(m-x)+(p-h)*(p-h));return Math.abs(y)<.001&&(y=1),this.x=(f-g)/y,this.y=(m-x)/y,this.z=(p-h)/y,this.w=Math.acos((c+d+u-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Wl=class extends ei{constructor(t=1,e=1,i={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new de(0,0,t,e),this.scissorTest=!1,this.viewport=new de(0,0,t,e);let s={width:t,height:e,depth:1};i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:kn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},i);let r=new dn(s,i.mapping,i.wrapS,i.wrapT,i.magFilter,i.minFilter,i.format,i.type,i.anisotropy,i.colorSpace);r.flipY=!1,r.generateMipmaps=i.generateMipmaps,r.internalFormat=i.internalFormat,this.textures=[];let a=i.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0;this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.depthTexture=i.depthTexture,this.samples=i.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=i;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let i=0,s=t.textures.length;i<s;i++)this.textures[i]=t.textures[i].clone(),this.textures[i].isRenderTargetTexture=!0;let e=Object.assign({},t.texture.image);return this.texture.source=new So(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},ni=class extends Wl{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}},wo=class extends dn{constructor(t=null,e=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=An,this.minFilter=An,this.wrapR=Oi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var Gl=class extends dn{constructor(t=null,e=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=An,this.minFilter=An,this.wrapR=Oi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Cn=class{constructor(t=0,e=0,i=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=s}static slerpFlat(t,e,i,s,r,a,o){let l=i[s+0],c=i[s+1],h=i[s+2],m=i[s+3],p=r[a+0],d=r[a+1],g=r[a+2],x=r[a+3];if(o===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=m;return}if(o===1){t[e+0]=p,t[e+1]=d,t[e+2]=g,t[e+3]=x;return}if(m!==x||l!==p||c!==d||h!==g){let f=1-o,u=l*p+c*d+h*g+m*x,y=u>=0?1:-1,_=1-u*u;if(_>Number.EPSILON){let L=Math.sqrt(_),A=Math.atan2(L,u*y);f=Math.sin(f*A)/L,o=Math.sin(o*A)/L}let b=o*y;if(l=l*f+p*b,c=c*f+d*b,h=h*f+g*b,m=m*f+x*b,f===1-o){let L=1/Math.sqrt(l*l+c*c+h*h+m*m);l*=L,c*=L,h*=L,m*=L}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=m}static multiplyQuaternionsFlat(t,e,i,s,r,a){let o=i[s],l=i[s+1],c=i[s+2],h=i[s+3],m=r[a],p=r[a+1],d=r[a+2],g=r[a+3];return t[e]=o*g+h*m+l*d-c*p,t[e+1]=l*g+h*p+c*m-o*d,t[e+2]=c*g+h*d+o*p-l*m,t[e+3]=h*g-o*m-l*p-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,s){return this._x=t,this._y=e,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let i=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(i/2),h=o(s/2),m=o(r/2),p=l(i/2),d=l(s/2),g=l(r/2);switch(a){case"XYZ":this._x=p*h*m+c*d*g,this._y=c*d*m-p*h*g,this._z=c*h*g+p*d*m,this._w=c*h*m-p*d*g;break;case"YXZ":this._x=p*h*m+c*d*g,this._y=c*d*m-p*h*g,this._z=c*h*g-p*d*m,this._w=c*h*m+p*d*g;break;case"ZXY":this._x=p*h*m-c*d*g,this._y=c*d*m+p*h*g,this._z=c*h*g+p*d*m,this._w=c*h*m-p*d*g;break;case"ZYX":this._x=p*h*m-c*d*g,this._y=c*d*m+p*h*g,this._z=c*h*g-p*d*m,this._w=c*h*m+p*d*g;break;case"YZX":this._x=p*h*m+c*d*g,this._y=c*d*m+p*h*g,this._z=c*h*g-p*d*m,this._w=c*h*m-p*d*g;break;case"XZY":this._x=p*h*m-c*d*g,this._y=c*d*m-p*h*g,this._z=c*h*g+p*d*m,this._w=c*h*m+p*d*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let i=e/2,s=Math.sin(i);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,i=e[0],s=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],m=e[10],p=i+o+m;if(p>0){let d=.5/Math.sqrt(p+1);this._w=.25/d,this._x=(h-l)*d,this._y=(r-c)*d,this._z=(a-s)*d}else if(i>o&&i>m){let d=2*Math.sqrt(1+i-o-m);this._w=(h-l)/d,this._x=.25*d,this._y=(s+a)/d,this._z=(r+c)/d}else if(o>m){let d=2*Math.sqrt(1+o-i-m);this._w=(r-c)/d,this._x=(s+a)/d,this._y=.25*d,this._z=(l+h)/d}else{let d=2*Math.sqrt(1+m-i-o);this._w=(a-s)/d,this._x=(r+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<Number.EPSILON?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(He(this.dot(t),-1,1)))}rotateTowards(t,e){let i=this.angleTo(t);if(i===0)return this;let s=Math.min(1,e/i);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let i=t._x,s=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=i*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-i*c,this._z=r*h+a*c+i*l-s*o,this._w=a*h-i*o-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let i=this._x,s=this._y,r=this._z,a=this._w,o=a*t._w+i*t._x+s*t._y+r*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=i,this._y=s,this._z=r,this;let l=1-o*o;if(l<=Number.EPSILON){let d=1-e;return this._w=d*a+e*this._w,this._x=d*i+e*this._x,this._y=d*s+e*this._y,this._z=d*r+e*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,o),m=Math.sin((1-e)*h)/c,p=Math.sin(e*h)/c;return this._w=a*m+this._w*p,this._x=i*m+this._x*p,this._y=s*m+this._y*p,this._z=r*m+this._z*p,this._onChangeCallback(),this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},N=class n{constructor(t=0,e=0,i=0){n.prototype.isVector3=!0,this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Hh.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Hh.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*s,this.y=r[1]*e+r[4]*i+r[7]*s,this.z=r[2]*e+r[5]*i+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,i=this.y,s=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*s-o*i),h=2*(o*e-r*s),m=2*(r*i-a*e);return this.x=e+l*c+a*m-o*h,this.y=i+l*h+o*c-r*m,this.z=s+l*m+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*s,this.y=r[1]*e+r[5]*i+r[9]*s,this.z=r[2]*e+r[6]*i+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let i=t.x,s=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=s*l-r*o,this.y=r*a-i*l,this.z=i*o-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return Ra.copy(this).projectOnVector(t),this.sub(Ra)}reflect(t){return this.sub(Ra.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(He(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y,s=this.z-t.z;return e*e+i*i+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){let s=Math.sin(e)*t;return this.x=s*Math.sin(i),this.y=Math.cos(e)*t,this.z=s*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Ra=new N,Hh=new Cn,Hi=class{constructor(t=new N(1/0,1/0,1/0),e=new N(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(Mn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(Mn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=Mn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Mn):Mn.fromBufferAttribute(r,a),Mn.applyMatrix4(t.matrixWorld),this.expandByPoint(Mn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Vr.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Vr.copy(i.boundingBox)),Vr.applyMatrix4(t.matrixWorld),this.union(Vr)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Mn),Mn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Js),$r.subVectors(this.max,Js),ss.subVectors(t.a,Js),rs.subVectors(t.b,Js),os.subVectors(t.c,Js),hi.subVectors(rs,ss),ui.subVectors(os,rs),Ri.subVectors(ss,os);let e=[0,-hi.z,hi.y,0,-ui.z,ui.y,0,-Ri.z,Ri.y,hi.z,0,-hi.x,ui.z,0,-ui.x,Ri.z,0,-Ri.x,-hi.y,hi.x,0,-ui.y,ui.x,0,-Ri.y,Ri.x,0];return!Pa(e,ss,rs,os,$r)||(e=[1,0,0,0,1,0,0,0,1],!Pa(e,ss,rs,os,$r))?!1:(Wr.crossVectors(hi,ui),e=[Wr.x,Wr.y,Wr.z],Pa(e,ss,rs,os,$r))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Mn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Mn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Wn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Wn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Wn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Wn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Wn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Wn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Wn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Wn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Wn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},Wn=[new N,new N,new N,new N,new N,new N,new N,new N],Mn=new N,Vr=new Hi,ss=new N,rs=new N,os=new N,hi=new N,ui=new N,Ri=new N,Js=new N,$r=new N,Wr=new N,Pi=new N;function Pa(n,t,e,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){Pi.fromArray(n,r);let o=s.x*Math.abs(Pi.x)+s.y*Math.abs(Pi.y)+s.z*Math.abs(Pi.z),l=t.dot(Pi),c=e.dot(Pi),h=i.dot(Pi);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var Up=new Hi,Qs=new N,La=new N,Is=class{constructor(t=new N,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let i=this.center;e!==void 0?i.copy(e):Up.setFromPoints(t).getCenter(i);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Qs.subVectors(t,this.center);let e=Qs.lengthSq();if(e>this.radius*this.radius){let i=Math.sqrt(e),s=(i-this.radius)*.5;this.center.addScaledVector(Qs,s/i),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(La.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Qs.copy(t.center).add(La)),this.expandByPoint(Qs.copy(t.center).sub(La))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}},Gn=new N,Ia=new N,Gr=new N,di=new N,Da=new N,Xr=new N,Ua=new N,Vi=class{constructor(t=new N,e=new N(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Gn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Gn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Gn.copy(this.origin).addScaledVector(this.direction,e),Gn.distanceToSquared(t))}distanceSqToSegment(t,e,i,s){Ia.copy(t).add(e).multiplyScalar(.5),Gr.copy(e).sub(t).normalize(),di.copy(this.origin).sub(Ia);let r=t.distanceTo(e)*.5,a=-this.direction.dot(Gr),o=di.dot(this.direction),l=-di.dot(Gr),c=di.lengthSq(),h=Math.abs(1-a*a),m,p,d,g;if(h>0)if(m=a*l-o,p=a*o-l,g=r*h,m>=0)if(p>=-g)if(p<=g){let x=1/h;m*=x,p*=x,d=m*(m+a*p+2*o)+p*(a*m+p+2*l)+c}else p=r,m=Math.max(0,-(a*p+o)),d=-m*m+p*(p+2*l)+c;else p=-r,m=Math.max(0,-(a*p+o)),d=-m*m+p*(p+2*l)+c;else p<=-g?(m=Math.max(0,-(-a*r+o)),p=m>0?-r:Math.min(Math.max(-r,-l),r),d=-m*m+p*(p+2*l)+c):p<=g?(m=0,p=Math.min(Math.max(-r,-l),r),d=p*(p+2*l)+c):(m=Math.max(0,-(a*r+o)),p=m>0?r:Math.min(Math.max(-r,-l),r),d=-m*m+p*(p+2*l)+c);else p=a>0?-r:r,m=Math.max(0,-(a*p+o)),d=-m*m+p*(p+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,m),s&&s.copy(Ia).addScaledVector(Gr,p),d}intersectSphere(t,e){Gn.subVectors(t.center,this.origin);let i=Gn.dot(this.direction),s=Gn.dot(Gn)-i*i,r=t.radius*t.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){let i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,m=1/this.direction.z,p=this.origin;return c>=0?(i=(t.min.x-p.x)*c,s=(t.max.x-p.x)*c):(i=(t.max.x-p.x)*c,s=(t.min.x-p.x)*c),h>=0?(r=(t.min.y-p.y)*h,a=(t.max.y-p.y)*h):(r=(t.max.y-p.y)*h,a=(t.min.y-p.y)*h),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),m>=0?(o=(t.min.z-p.z)*m,l=(t.max.z-p.z)*m):(o=(t.max.z-p.z)*m,l=(t.min.z-p.z)*m),i>l||o>s)||((o>i||i!==i)&&(i=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,e)}intersectsBox(t){return this.intersectBox(t,Gn)!==null}intersectTriangle(t,e,i,s,r){Da.subVectors(e,t),Xr.subVectors(i,t),Ua.crossVectors(Da,Xr);let a=this.direction.dot(Ua),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;di.subVectors(this.origin,t);let l=o*this.direction.dot(Xr.crossVectors(di,Xr));if(l<0)return null;let c=o*this.direction.dot(Da.cross(di));if(c<0||l+c>a)return null;let h=-o*di.dot(Ua);return h<0?null:this.at(h/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},fe=class n{constructor(t,e,i,s,r,a,o,l,c,h,m,p,d,g,x,f){n.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,a,o,l,c,h,m,p,d,g,x,f)}set(t,e,i,s,r,a,o,l,c,h,m,p,d,g,x,f){let u=this.elements;return u[0]=t,u[4]=e,u[8]=i,u[12]=s,u[1]=r,u[5]=a,u[9]=o,u[13]=l,u[2]=c,u[6]=h,u[10]=m,u[14]=p,u[3]=d,u[7]=g,u[11]=x,u[15]=f,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){let e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,i=t.elements,s=1/as.setFromMatrixColumn(t,0).length(),r=1/as.setFromMatrixColumn(t,1).length(),a=1/as.setFromMatrixColumn(t,2).length();return e[0]=i[0]*s,e[1]=i[1]*s,e[2]=i[2]*s,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*a,e[9]=i[9]*a,e[10]=i[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,i=t.x,s=t.y,r=t.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),m=Math.sin(r);if(t.order==="XYZ"){let p=a*h,d=a*m,g=o*h,x=o*m;e[0]=l*h,e[4]=-l*m,e[8]=c,e[1]=d+g*c,e[5]=p-x*c,e[9]=-o*l,e[2]=x-p*c,e[6]=g+d*c,e[10]=a*l}else if(t.order==="YXZ"){let p=l*h,d=l*m,g=c*h,x=c*m;e[0]=p+x*o,e[4]=g*o-d,e[8]=a*c,e[1]=a*m,e[5]=a*h,e[9]=-o,e[2]=d*o-g,e[6]=x+p*o,e[10]=a*l}else if(t.order==="ZXY"){let p=l*h,d=l*m,g=c*h,x=c*m;e[0]=p-x*o,e[4]=-a*m,e[8]=g+d*o,e[1]=d+g*o,e[5]=a*h,e[9]=x-p*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let p=a*h,d=a*m,g=o*h,x=o*m;e[0]=l*h,e[4]=g*c-d,e[8]=p*c+x,e[1]=l*m,e[5]=x*c+p,e[9]=d*c-g,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let p=a*l,d=a*c,g=o*l,x=o*c;e[0]=l*h,e[4]=x-p*m,e[8]=g*m+d,e[1]=m,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=d*m+g,e[10]=p-x*m}else if(t.order==="XZY"){let p=a*l,d=a*c,g=o*l,x=o*c;e[0]=l*h,e[4]=-m,e[8]=c*h,e[1]=p*m+x,e[5]=a*h,e[9]=d*m-g,e[2]=g*m-d,e[6]=o*h,e[10]=x*m+p}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Np,t,Fp)}lookAt(t,e,i){let s=this.elements;return ln.subVectors(t,e),ln.lengthSq()===0&&(ln.z=1),ln.normalize(),fi.crossVectors(i,ln),fi.lengthSq()===0&&(Math.abs(i.z)===1?ln.x+=1e-4:ln.z+=1e-4,ln.normalize(),fi.crossVectors(i,ln)),fi.normalize(),Zr.crossVectors(ln,fi),s[0]=fi.x,s[4]=Zr.x,s[8]=ln.x,s[1]=fi.y,s[5]=Zr.y,s[9]=ln.y,s[2]=fi.z,s[6]=Zr.z,s[10]=ln.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],h=i[1],m=i[5],p=i[9],d=i[13],g=i[2],x=i[6],f=i[10],u=i[14],y=i[3],_=i[7],b=i[11],L=i[15],A=s[0],R=s[4],E=s[8],v=s[12],M=s[1],T=s[5],U=s[9],I=s[13],F=s[2],D=s[6],z=s[10],$=s[14],O=s[3],q=s[7],ot=s[11],rt=s[15];return r[0]=a*A+o*M+l*F+c*O,r[4]=a*R+o*T+l*D+c*q,r[8]=a*E+o*U+l*z+c*ot,r[12]=a*v+o*I+l*$+c*rt,r[1]=h*A+m*M+p*F+d*O,r[5]=h*R+m*T+p*D+d*q,r[9]=h*E+m*U+p*z+d*ot,r[13]=h*v+m*I+p*$+d*rt,r[2]=g*A+x*M+f*F+u*O,r[6]=g*R+x*T+f*D+u*q,r[10]=g*E+x*U+f*z+u*ot,r[14]=g*v+x*I+f*$+u*rt,r[3]=y*A+_*M+b*F+L*O,r[7]=y*R+_*T+b*D+L*q,r[11]=y*E+_*U+b*z+L*ot,r[15]=y*v+_*I+b*$+L*rt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[4],s=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],m=t[6],p=t[10],d=t[14],g=t[3],x=t[7],f=t[11],u=t[15];return g*(+r*l*m-s*c*m-r*o*p+i*c*p+s*o*d-i*l*d)+x*(+e*l*d-e*c*p+r*a*p-s*a*d+s*c*h-r*l*h)+f*(+e*c*m-e*o*d-r*a*m+i*a*d+r*o*h-i*c*h)+u*(-s*o*h-e*l*m+e*o*p+s*a*m-i*a*p+i*l*h)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=i),this}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],m=t[9],p=t[10],d=t[11],g=t[12],x=t[13],f=t[14],u=t[15],y=m*f*c-x*p*c+x*l*d-o*f*d-m*l*u+o*p*u,_=g*p*c-h*f*c-g*l*d+a*f*d+h*l*u-a*p*u,b=h*x*c-g*m*c+g*o*d-a*x*d-h*o*u+a*m*u,L=g*m*l-h*x*l-g*o*p+a*x*p+h*o*f-a*m*f,A=e*y+i*_+s*b+r*L;if(A===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let R=1/A;return t[0]=y*R,t[1]=(x*p*r-m*f*r-x*s*d+i*f*d+m*s*u-i*p*u)*R,t[2]=(o*f*r-x*l*r+x*s*c-i*f*c-o*s*u+i*l*u)*R,t[3]=(m*l*r-o*p*r-m*s*c+i*p*c+o*s*d-i*l*d)*R,t[4]=_*R,t[5]=(h*f*r-g*p*r+g*s*d-e*f*d-h*s*u+e*p*u)*R,t[6]=(g*l*r-a*f*r-g*s*c+e*f*c+a*s*u-e*l*u)*R,t[7]=(a*p*r-h*l*r+h*s*c-e*p*c-a*s*d+e*l*d)*R,t[8]=b*R,t[9]=(g*m*r-h*x*r-g*i*d+e*x*d+h*i*u-e*m*u)*R,t[10]=(a*x*r-g*o*r+g*i*c-e*x*c-a*i*u+e*o*u)*R,t[11]=(h*o*r-a*m*r-h*i*c+e*m*c+a*i*d-e*o*d)*R,t[12]=L*R,t[13]=(h*x*s-g*m*s+g*i*p-e*x*p-h*i*f+e*m*f)*R,t[14]=(g*o*s-a*x*s-g*i*l+e*x*l+a*i*f-e*o*f)*R,t[15]=(a*m*s-h*o*s+h*i*l-e*m*l-a*i*p+e*o*p)*R,this}scale(t){let e=this.elements,i=t.x,s=t.y,r=t.z;return e[0]*=i,e[4]*=s,e[8]*=r,e[1]*=i,e[5]*=s,e[9]*=r,e[2]*=i,e[6]*=s,e[10]*=r,e[3]*=i,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,s))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let i=Math.cos(e),s=Math.sin(e),r=1-i,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+i,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+i,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,s,r,a){return this.set(1,i,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,i){let s=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,m=o+o,p=r*c,d=r*h,g=r*m,x=a*h,f=a*m,u=o*m,y=l*c,_=l*h,b=l*m,L=i.x,A=i.y,R=i.z;return s[0]=(1-(x+u))*L,s[1]=(d+b)*L,s[2]=(g-_)*L,s[3]=0,s[4]=(d-b)*A,s[5]=(1-(p+u))*A,s[6]=(f+y)*A,s[7]=0,s[8]=(g+_)*R,s[9]=(f-y)*R,s[10]=(1-(p+x))*R,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,i){let s=this.elements,r=as.set(s[0],s[1],s[2]).length(),a=as.set(s[4],s[5],s[6]).length(),o=as.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],Sn.copy(this);let c=1/r,h=1/a,m=1/o;return Sn.elements[0]*=c,Sn.elements[1]*=c,Sn.elements[2]*=c,Sn.elements[4]*=h,Sn.elements[5]*=h,Sn.elements[6]*=h,Sn.elements[8]*=m,Sn.elements[9]*=m,Sn.elements[10]*=m,e.setFromRotationMatrix(Sn),i.x=r,i.y=a,i.z=o,this}makePerspective(t,e,i,s,r,a,o=Kn){let l=this.elements,c=2*r/(e-t),h=2*r/(i-s),m=(e+t)/(e-t),p=(i+s)/(i-s),d,g;if(o===Kn)d=-(a+r)/(a-r),g=-2*a*r/(a-r);else if(o===bo)d=-a/(a-r),g=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=m,l[12]=0,l[1]=0,l[5]=h,l[9]=p,l[13]=0,l[2]=0,l[6]=0,l[10]=d,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,i,s,r,a,o=Kn){let l=this.elements,c=1/(e-t),h=1/(i-s),m=1/(a-r),p=(e+t)*c,d=(i+s)*h,g,x;if(o===Kn)g=(a+r)*m,x=-2*m;else if(o===bo)g=r*m,x=-1*m;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-p,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-d,l[2]=0,l[6]=0,l[10]=x,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<16;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}},as=new N,Sn=new fe,Np=new N(0,0,0),Fp=new N(1,1,1),fi=new N,Zr=new N,ln=new N,Vh=new fe,$h=new Cn,On=class n{constructor(t=0,e=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,s=this._order){return this._x=t,this._y=e,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){let s=t.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],m=s[2],p=s[6],d=s[10];switch(e){case"XYZ":this._y=Math.asin(He(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(p,c),this._z=0);break;case"YXZ":this._x=Math.asin(-He(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-m,r),this._z=0);break;case"ZXY":this._x=Math.asin(He(p,-1,1)),Math.abs(p)<.9999999?(this._y=Math.atan2(-m,d),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-He(m,-1,1)),Math.abs(m)<.9999999?(this._x=Math.atan2(p,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(He(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-m,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-He(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(p,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return Vh.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Vh,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return $h.setFromEuler(this),this.setFromQuaternion($h,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};On.DEFAULT_ORDER="XYZ";var pr=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},kp=0,Wh=new N,ls=new Cn,Xn=new fe,Yr=new N,tr=new N,Op=new N,Bp=new Cn,Gh=new N(1,0,0),Xh=new N(0,1,0),Zh=new N(0,0,1),Yh={type:"added"},zp={type:"removed"},cs={type:"childadded",child:null},Na={type:"childremoved",child:null},Fe=class n extends ei{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:kp++}),this.uuid=Jn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let t=new N,e=new On,i=new Cn,s=new N(1,1,1);function r(){i.setFromEuler(e,!1)}function a(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new fe},normalMatrix:{value:new Yt}}),this.matrix=new fe,this.matrixWorld=new fe,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new pr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return ls.setFromAxisAngle(t,e),this.quaternion.multiply(ls),this}rotateOnWorldAxis(t,e){return ls.setFromAxisAngle(t,e),this.quaternion.premultiply(ls),this}rotateX(t){return this.rotateOnAxis(Gh,t)}rotateY(t){return this.rotateOnAxis(Xh,t)}rotateZ(t){return this.rotateOnAxis(Zh,t)}translateOnAxis(t,e){return Wh.copy(t).applyQuaternion(this.quaternion),this.position.add(Wh.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Gh,t)}translateY(t){return this.translateOnAxis(Xh,t)}translateZ(t){return this.translateOnAxis(Zh,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Xn.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?Yr.copy(t):Yr.set(t,e,i);let s=this.parent;this.updateWorldMatrix(!0,!1),tr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Xn.lookAt(tr,Yr,this.up):Xn.lookAt(Yr,tr,this.up),this.quaternion.setFromRotationMatrix(Xn),s&&(Xn.extractRotation(s.matrixWorld),ls.setFromRotationMatrix(Xn),this.quaternion.premultiply(ls.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Yh),cs.child=t,this.dispatchEvent(cs),cs.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(zp),Na.child=t,this.dispatchEvent(Na),Na.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Xn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Xn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Xn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Yh),cs.child=t,this.dispatchEvent(cs),cs.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,s=this.children.length;i<s;i++){let a=this.children[i].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(tr,t,Op),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(tr,Bp,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e){let i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let m=l[c];r(t.shapes,m)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),m=a(t.shapes),p=a(t.skeletons),d=a(t.animations),g=a(t.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),m.length>0&&(i.shapes=m),p.length>0&&(i.skeletons=p),d.length>0&&(i.animations=d),g.length>0&&(i.nodes=g)}return i.object=s,i;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){let s=t.children[i];this.add(s.clone())}return this}};Fe.DEFAULT_UP=new N(0,1,0);Fe.DEFAULT_MATRIX_AUTO_UPDATE=!0;Fe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var wn=new N,Zn=new N,Fa=new N,Yn=new N,hs=new N,us=new N,qh=new N,ka=new N,Oa=new N,Ba=new N,za=new de,Ha=new de,Va=new de,xi=class n{constructor(t=new N,e=new N,i=new N){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,s){s.subVectors(i,e),wn.subVectors(t,e),s.cross(wn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,i,s,r){wn.subVectors(s,e),Zn.subVectors(i,e),Fa.subVectors(t,e);let a=wn.dot(wn),o=wn.dot(Zn),l=wn.dot(Fa),c=Zn.dot(Zn),h=Zn.dot(Fa),m=a*c-o*o;if(m===0)return r.set(0,0,0),null;let p=1/m,d=(c*l-o*h)*p,g=(a*h-o*l)*p;return r.set(1-d-g,g,d)}static containsPoint(t,e,i,s){return this.getBarycoord(t,e,i,s,Yn)===null?!1:Yn.x>=0&&Yn.y>=0&&Yn.x+Yn.y<=1}static getInterpolation(t,e,i,s,r,a,o,l){return this.getBarycoord(t,e,i,s,Yn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Yn.x),l.addScaledVector(a,Yn.y),l.addScaledVector(o,Yn.z),l)}static getInterpolatedAttribute(t,e,i,s,r,a){return za.setScalar(0),Ha.setScalar(0),Va.setScalar(0),za.fromBufferAttribute(t,e),Ha.fromBufferAttribute(t,i),Va.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(za,r.x),a.addScaledVector(Ha,r.y),a.addScaledVector(Va,r.z),a}static isFrontFacing(t,e,i,s){return wn.subVectors(i,e),Zn.subVectors(t,e),wn.cross(Zn).dot(s)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,s){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,i,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return wn.subVectors(this.c,this.b),Zn.subVectors(this.a,this.b),wn.cross(Zn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return n.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return n.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,s,r){return n.getInterpolation(t,this.a,this.b,this.c,e,i,s,r)}containsPoint(t){return n.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return n.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let i=this.a,s=this.b,r=this.c,a,o;hs.subVectors(s,i),us.subVectors(r,i),ka.subVectors(t,i);let l=hs.dot(ka),c=us.dot(ka);if(l<=0&&c<=0)return e.copy(i);Oa.subVectors(t,s);let h=hs.dot(Oa),m=us.dot(Oa);if(h>=0&&m<=h)return e.copy(s);let p=l*m-h*c;if(p<=0&&l>=0&&h<=0)return a=l/(l-h),e.copy(i).addScaledVector(hs,a);Ba.subVectors(t,r);let d=hs.dot(Ba),g=us.dot(Ba);if(g>=0&&d<=g)return e.copy(r);let x=d*c-l*g;if(x<=0&&c>=0&&g<=0)return o=c/(c-g),e.copy(i).addScaledVector(us,o);let f=h*g-d*m;if(f<=0&&m-h>=0&&d-g>=0)return qh.subVectors(r,s),o=(m-h)/(m-h+(d-g)),e.copy(s).addScaledVector(qh,o);let u=1/(f+x+p);return a=x*u,o=p*u,e.copy(i).addScaledVector(hs,a).addScaledVector(us,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Ju={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},pi={h:0,s:0,l:0},qr={h:0,s:0,l:0};function $a(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}var Jt=class{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ue){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ne.toWorkingColorSpace(this,e),this}setRGB(t,e,i,s=ne.workingColorSpace){return this.r=t,this.g=e,this.b=i,ne.toWorkingColorSpace(this,s),this}setHSL(t,e,i,s=ne.workingColorSpace){if(t=Cc(t,1),e=He(e,0,1),i=He(i,0,1),e===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+e):i+e-i*e,a=2*i-r;this.r=$a(a,r,t+1/3),this.g=$a(a,r,t),this.b=$a(a,r,t-1/3)}return ne.toWorkingColorSpace(this,s),this}setStyle(t,e=Ue){function i(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ue){let i=Ju[t.toLowerCase()];return i!==void 0?this.setHex(i,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Qn(t.r),this.g=Qn(t.g),this.b=Qn(t.b),this}copyLinearToSRGB(t){return this.r=Ss(t.r),this.g=Ss(t.g),this.b=Ss(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ue){return ne.fromWorkingColorSpace(ze.copy(this),t),Math.round(He(ze.r*255,0,255))*65536+Math.round(He(ze.g*255,0,255))*256+Math.round(He(ze.b*255,0,255))}getHexString(t=Ue){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ne.workingColorSpace){ne.fromWorkingColorSpace(ze.copy(this),e);let i=ze.r,s=ze.g,r=ze.b,a=Math.max(i,s,r),o=Math.min(i,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let m=a-o;switch(c=h<=.5?m/(a+o):m/(2-a-o),a){case i:l=(s-r)/m+(s<r?6:0);break;case s:l=(r-i)/m+2;break;case r:l=(i-s)/m+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=ne.workingColorSpace){return ne.fromWorkingColorSpace(ze.copy(this),e),t.r=ze.r,t.g=ze.g,t.b=ze.b,t}getStyle(t=Ue){ne.fromWorkingColorSpace(ze.copy(this),t);let e=ze.r,i=ze.g,s=ze.b;return t!==Ue?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(t,e,i){return this.getHSL(pi),this.setHSL(pi.h+t,pi.s+e,pi.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(pi),t.getHSL(qr);let i=hr(pi.h,qr.h,e),s=hr(pi.s,qr.s,e),r=hr(pi.l,qr.l,e);return this.setHSL(i,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,i=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*s,this.g=r[1]*e+r[4]*i+r[7]*s,this.b=r[2]*e+r[5]*i+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},ze=new Jt;Jt.NAMES=Ju;var Hp=0,ii=class extends ei{static get type(){return"Material"}get type(){return this.constructor.type}set type(t){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Hp++}),this.uuid=Jn(),this.name="",this.blending=bs,this.side=yi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=il,this.blendDst=sl,this.blendEquation=Fi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Jt(0,0,0),this.blendAlpha=0,this.depthFunc=Es,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Ih,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ns,this.stencilZFail=ns,this.stencilZPass=ns,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let i=t[e];if(i===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let i={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==bs&&(i.blending=this.blending),this.side!==yi&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==il&&(i.blendSrc=this.blendSrc),this.blendDst!==sl&&(i.blendDst=this.blendDst),this.blendEquation!==Fi&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==Es&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Ih&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==ns&&(i.stencilFail=this.stencilFail),this.stencilZFail!==ns&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==ns&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=s(t.textures),a=s(t.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,i=null;if(e!==null){let s=e.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},bi=class extends ii{static get type(){return"MeshBasicMaterial"}constructor(t){super(),this.isMeshBasicMaterial=!0,this.color=new Jt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new On,this.combine=ku,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var Ee=new N,jr=new Ht,Ye=class{constructor(t,e,i=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=Vl,this.updateRanges=[],this.gpuType=jn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[i+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)jr.fromBufferAttribute(this,e),jr.applyMatrix3(t),this.setXY(e,jr.x,jr.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)Ee.fromBufferAttribute(this,e),Ee.applyMatrix3(t),this.setXYZ(e,Ee.x,Ee.y,Ee.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)Ee.fromBufferAttribute(this,e),Ee.applyMatrix4(t),this.setXYZ(e,Ee.x,Ee.y,Ee.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Ee.fromBufferAttribute(this,e),Ee.applyNormalMatrix(t),this.setXYZ(e,Ee.x,Ee.y,Ee.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Ee.fromBufferAttribute(this,e),Ee.transformDirection(t),this.setXYZ(e,Ee.x,Ee.y,Ee.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=Tn(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=ce(i,this.array)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Tn(e,this.array)),e}setX(t,e){return this.normalized&&(e=ce(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Tn(e,this.array)),e}setY(t,e){return this.normalized&&(e=ce(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Tn(e,this.array)),e}setZ(t,e){return this.normalized&&(e=ce(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Tn(e,this.array)),e}setW(t,e){return this.normalized&&(e=ce(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=ce(e,this.array),i=ce(i,this.array)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,s){return t*=this.itemSize,this.normalized&&(e=ce(e,this.array),i=ce(i,this.array),s=ce(s,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t*=this.itemSize,this.normalized&&(e=ce(e,this.array),i=ce(i,this.array),s=ce(s,this.array),r=ce(r,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Vl&&(t.usage=this.usage),t}};var To=class extends Ye{constructor(t,e,i){super(new Uint16Array(t),e,i)}};var Eo=class extends Ye{constructor(t,e,i){super(new Uint32Array(t),e,i)}};var Ae=class extends Ye{constructor(t,e,i){super(new Float32Array(t),e,i)}},Vp=0,_n=new fe,Wa=new Fe,ds=new N,cn=new Hi,er=new Hi,De=new N,qe=class n extends ei{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Vp++}),this.uuid=Jn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Ku(t)?Eo:To)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new Yt().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return _n.makeRotationFromQuaternion(t),this.applyMatrix4(_n),this}rotateX(t){return _n.makeRotationX(t),this.applyMatrix4(_n),this}rotateY(t){return _n.makeRotationY(t),this.applyMatrix4(_n),this}rotateZ(t){return _n.makeRotationZ(t),this.applyMatrix4(_n),this}translate(t,e,i){return _n.makeTranslation(t,e,i),this.applyMatrix4(_n),this}scale(t,e,i){return _n.makeScale(t,e,i),this.applyMatrix4(_n),this}lookAt(t){return Wa.lookAt(t),Wa.updateMatrix(),this.applyMatrix4(Wa.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ds).negate(),this.translate(ds.x,ds.y,ds.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let i=[];for(let s=0,r=t.length;s<r;s++){let a=t[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Ae(i,3))}else{for(let i=0,s=e.count;i<s;i++){let r=t[i];e.setXYZ(i,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Hi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new N(-1/0,-1/0,-1/0),new N(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,s=e.length;i<s;i++){let r=e[i];cn.setFromBufferAttribute(r),this.morphTargetsRelative?(De.addVectors(this.boundingBox.min,cn.min),this.boundingBox.expandByPoint(De),De.addVectors(this.boundingBox.max,cn.max),this.boundingBox.expandByPoint(De)):(this.boundingBox.expandByPoint(cn.min),this.boundingBox.expandByPoint(cn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Is);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new N,1/0);return}if(t){let i=this.boundingSphere.center;if(cn.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];er.setFromBufferAttribute(o),this.morphTargetsRelative?(De.addVectors(cn.min,er.min),cn.expandByPoint(De),De.addVectors(cn.max,er.max),cn.expandByPoint(De)):(cn.expandByPoint(er.min),cn.expandByPoint(er.max))}cn.getCenter(i);let s=0;for(let r=0,a=t.count;r<a;r++)De.fromBufferAttribute(t,r),s=Math.max(s,i.distanceToSquared(De));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)De.fromBufferAttribute(o,c),l&&(ds.fromBufferAttribute(t,c),De.add(ds)),s=Math.max(s,i.distanceToSquared(De))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Ye(new Float32Array(4*i.count),4));let a=this.getAttribute("tangent"),o=[],l=[];for(let E=0;E<i.count;E++)o[E]=new N,l[E]=new N;let c=new N,h=new N,m=new N,p=new Ht,d=new Ht,g=new Ht,x=new N,f=new N;function u(E,v,M){c.fromBufferAttribute(i,E),h.fromBufferAttribute(i,v),m.fromBufferAttribute(i,M),p.fromBufferAttribute(r,E),d.fromBufferAttribute(r,v),g.fromBufferAttribute(r,M),h.sub(c),m.sub(c),d.sub(p),g.sub(p);let T=1/(d.x*g.y-g.x*d.y);isFinite(T)&&(x.copy(h).multiplyScalar(g.y).addScaledVector(m,-d.y).multiplyScalar(T),f.copy(m).multiplyScalar(d.x).addScaledVector(h,-g.x).multiplyScalar(T),o[E].add(x),o[v].add(x),o[M].add(x),l[E].add(f),l[v].add(f),l[M].add(f))}let y=this.groups;y.length===0&&(y=[{start:0,count:t.count}]);for(let E=0,v=y.length;E<v;++E){let M=y[E],T=M.start,U=M.count;for(let I=T,F=T+U;I<F;I+=3)u(t.getX(I+0),t.getX(I+1),t.getX(I+2))}let _=new N,b=new N,L=new N,A=new N;function R(E){L.fromBufferAttribute(s,E),A.copy(L);let v=o[E];_.copy(v),_.sub(L.multiplyScalar(L.dot(v))).normalize(),b.crossVectors(A,v);let T=b.dot(l[E])<0?-1:1;a.setXYZW(E,_.x,_.y,_.z,T)}for(let E=0,v=y.length;E<v;++E){let M=y[E],T=M.start,U=M.count;for(let I=T,F=T+U;I<F;I+=3)R(t.getX(I+0)),R(t.getX(I+1)),R(t.getX(I+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new Ye(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let p=0,d=i.count;p<d;p++)i.setXYZ(p,0,0,0);let s=new N,r=new N,a=new N,o=new N,l=new N,c=new N,h=new N,m=new N;if(t)for(let p=0,d=t.count;p<d;p+=3){let g=t.getX(p+0),x=t.getX(p+1),f=t.getX(p+2);s.fromBufferAttribute(e,g),r.fromBufferAttribute(e,x),a.fromBufferAttribute(e,f),h.subVectors(a,r),m.subVectors(s,r),h.cross(m),o.fromBufferAttribute(i,g),l.fromBufferAttribute(i,x),c.fromBufferAttribute(i,f),o.add(h),l.add(h),c.add(h),i.setXYZ(g,o.x,o.y,o.z),i.setXYZ(x,l.x,l.y,l.z),i.setXYZ(f,c.x,c.y,c.z)}else for(let p=0,d=e.count;p<d;p+=3)s.fromBufferAttribute(e,p+0),r.fromBufferAttribute(e,p+1),a.fromBufferAttribute(e,p+2),h.subVectors(a,r),m.subVectors(s,r),h.cross(m),i.setXYZ(p+0,h.x,h.y,h.z),i.setXYZ(p+1,h.x,h.y,h.z),i.setXYZ(p+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)De.fromBufferAttribute(t,e),De.normalize(),t.setXYZ(e,De.x,De.y,De.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,m=o.normalized,p=new c.constructor(l.length*h),d=0,g=0;for(let x=0,f=l.length;x<f;x++){o.isInterleavedBufferAttribute?d=l[x]*o.data.stride+o.offset:d=l[x]*h;for(let u=0;u<h;u++)p[g++]=c[d++]}return new Ye(p,h,m)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new n,i=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=t(l,i);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,m=c.length;h<m;h++){let p=c[h],d=t(p,i);l.push(d)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let i=this.attributes;for(let l in i){let c=i[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let m=0,p=c.length;m<p;m++){let d=c[m];h.push(d.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone(e));let s=t.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],m=r[c];for(let p=0,d=m.length;p<d;p++)h.push(m[p].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let m=a[c];this.addGroup(m.start,m.count,m.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},jh=new fe,Li=new Vi,Kr=new Is,Kh=new N,Jr=new N,Qr=new N,to=new N,Ga=new N,eo=new N,Jh=new N,no=new N,Ne=class extends Fe{constructor(t=new qe,e=new bi){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;e.fromBufferAttribute(s,t);let o=this.morphTargetInfluences;if(r&&o){eo.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=o[l],m=r[l];h!==0&&(Ga.fromBufferAttribute(m,t),a?eo.addScaledVector(Ga,h):eo.addScaledVector(Ga.sub(e),h))}e.add(eo)}return e}raycast(t,e){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Kr.copy(i.boundingSphere),Kr.applyMatrix4(r),Li.copy(t.ray).recast(t.near),!(Kr.containsPoint(Li.origin)===!1&&(Li.intersectSphere(Kr,Kh)===null||Li.origin.distanceToSquared(Kh)>(t.far-t.near)**2))&&(jh.copy(r).invert(),Li.copy(t.ray).applyMatrix4(jh),!(i.boundingBox!==null&&Li.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,Li)))}_computeIntersections(t,e,i){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,m=r.attributes.normal,p=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,x=p.length;g<x;g++){let f=p[g],u=a[f.materialIndex],y=Math.max(f.start,d.start),_=Math.min(o.count,Math.min(f.start+f.count,d.start+d.count));for(let b=y,L=_;b<L;b+=3){let A=o.getX(b),R=o.getX(b+1),E=o.getX(b+2);s=io(this,u,t,i,c,h,m,A,R,E),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=f.materialIndex,e.push(s))}}else{let g=Math.max(0,d.start),x=Math.min(o.count,d.start+d.count);for(let f=g,u=x;f<u;f+=3){let y=o.getX(f),_=o.getX(f+1),b=o.getX(f+2);s=io(this,a,t,i,c,h,m,y,_,b),s&&(s.faceIndex=Math.floor(f/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,x=p.length;g<x;g++){let f=p[g],u=a[f.materialIndex],y=Math.max(f.start,d.start),_=Math.min(l.count,Math.min(f.start+f.count,d.start+d.count));for(let b=y,L=_;b<L;b+=3){let A=b,R=b+1,E=b+2;s=io(this,u,t,i,c,h,m,A,R,E),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=f.materialIndex,e.push(s))}}else{let g=Math.max(0,d.start),x=Math.min(l.count,d.start+d.count);for(let f=g,u=x;f<u;f+=3){let y=f,_=f+1,b=f+2;s=io(this,a,t,i,c,h,m,y,_,b),s&&(s.faceIndex=Math.floor(f/3),e.push(s))}}}};function $p(n,t,e,i,s,r,a,o){let l;if(t.side===nn?l=i.intersectTriangle(a,r,s,!0,o):l=i.intersectTriangle(s,r,a,t.side===yi,o),l===null)return null;no.copy(o),no.applyMatrix4(n.matrixWorld);let c=e.ray.origin.distanceTo(no);return c<e.near||c>e.far?null:{distance:c,point:no.clone(),object:n}}function io(n,t,e,i,s,r,a,o,l,c){n.getVertexPosition(o,Jr),n.getVertexPosition(l,Qr),n.getVertexPosition(c,to);let h=$p(n,t,e,i,Jr,Qr,to,Jh);if(h){let m=new N;xi.getBarycoord(Jh,Jr,Qr,to,m),s&&(h.uv=xi.getInterpolatedAttribute(s,o,l,c,m,new Ht)),r&&(h.uv1=xi.getInterpolatedAttribute(r,o,l,c,m,new Ht)),a&&(h.normal=xi.getInterpolatedAttribute(a,o,l,c,m,new N),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let p={a:o,b:l,c,normal:new N,materialIndex:0};xi.getNormal(Jr,Qr,to,p.normal),h.face=p,h.barycoord=m}return h}var si=class n extends qe{constructor(t=1,e=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],m=[],p=0,d=0;g("z","y","x",-1,-1,i,e,t,a,r,0),g("z","y","x",1,-1,i,e,-t,a,r,1),g("x","z","y",1,1,t,i,e,s,a,2),g("x","z","y",1,-1,t,i,-e,s,a,3),g("x","y","z",1,-1,t,e,i,s,r,4),g("x","y","z",-1,-1,t,e,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new Ae(c,3)),this.setAttribute("normal",new Ae(h,3)),this.setAttribute("uv",new Ae(m,2));function g(x,f,u,y,_,b,L,A,R,E,v){let M=b/R,T=L/E,U=b/2,I=L/2,F=A/2,D=R+1,z=E+1,$=0,O=0,q=new N;for(let ot=0;ot<z;ot++){let rt=ot*T-I;for(let nt=0;nt<D;nt++){let Bt=nt*M-U;q[x]=Bt*y,q[f]=rt*_,q[u]=F,c.push(q.x,q.y,q.z),q[x]=0,q[f]=0,q[u]=A>0?1:-1,h.push(q.x,q.y,q.z),m.push(nt/R),m.push(1-ot/E),$+=1}}for(let ot=0;ot<E;ot++)for(let rt=0;rt<R;rt++){let nt=p+rt+D*ot,Bt=p+rt+D*(ot+1),Y=p+(rt+1)+D*(ot+1),Q=p+(rt+1)+D*ot;l.push(nt,Bt,Q),l.push(Bt,Y,Q),O+=6}o.addGroup(d,O,v),d+=O,p+=$}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function Ds(n){let t={};for(let e in n){t[e]={};for(let i in n[e]){let s=n[e][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=s.clone():Array.isArray(s)?t[e][i]=s.slice():t[e][i]=s}}return t}function Xe(n){let t={};for(let e=0;e<n.length;e++){let i=Ds(n[e]);for(let s in i)t[s]=i[s]}return t}function Wp(n){let t=[];for(let e=0;e<n.length;e++)t.push(n[e].clone());return t}function Qu(n){let t=n.getRenderTarget();return t===null?n.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ne.workingColorSpace}var Gp={clone:Ds,merge:Xe},Xp=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Zp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Bn=class extends ii{static get type(){return"ShaderMaterial"}constructor(t){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Xp,this.fragmentShader=Zp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Ds(t.uniforms),this.uniformsGroups=Wp(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}},Ao=class extends Fe{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new fe,this.projectionMatrix=new fe,this.projectionMatrixInverse=new fe,this.coordinateSystem=Kn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},mi=new N,Qh=new Ht,tu=new Ht,Ve=class extends Ao{constructor(t=50,e=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=fr*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(cr*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return fr*2*Math.atan(Math.tan(cr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){mi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(mi.x,mi.y).multiplyScalar(-t/mi.z),mi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(mi.x,mi.y).multiplyScalar(-t/mi.z)}getViewSize(t,e){return this.getViewBounds(t,Qh,tu),e.subVectors(tu,Qh)}setViewOffset(t,e,i,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(cr*.5*this.fov)/this.zoom,i=2*e,s=this.aspect*i,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,e-=a.offsetY*i/c,s*=a.width/l,i*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-i,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},fs=-90,ps=1,Xl=class extends Fe{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Ve(fs,ps,t,e);s.layers=this.layers,this.add(s);let r=new Ve(fs,ps,t,e);r.layers=this.layers,this.add(r);let a=new Ve(fs,ps,t,e);a.layers=this.layers,this.add(a);let o=new Ve(fs,ps,t,e);o.layers=this.layers,this.add(o);let l=new Ve(fs,ps,t,e);l.layers=this.layers,this.add(l);let c=new Ve(fs,ps,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[i,s,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===Kn)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===bo)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,m=t.getRenderTarget(),p=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;let x=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,t.setRenderTarget(i,0,s),t.render(e,r),t.setRenderTarget(i,1,s),t.render(e,a),t.setRenderTarget(i,2,s),t.render(e,o),t.setRenderTarget(i,3,s),t.render(e,l),t.setRenderTarget(i,4,s),t.render(e,c),i.texture.generateMipmaps=x,t.setRenderTarget(i,5,s),t.render(e,h),t.setRenderTarget(m,p,d),t.xr.enabled=g,i.texture.needsPMREMUpdate=!0}},Co=class extends dn{constructor(t,e,i,s,r,a,o,l,c,h){t=t!==void 0?t:[],e=e!==void 0?e:As,super(t,e,i,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Zl=class extends ni{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let i={width:t,height:t,depth:1},s=[i,i,i,i,i,i];this.texture=new Co(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:kn}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new si(5,5,5),r=new Bn({name:"CubemapFromEquirect",uniforms:Ds(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:nn,blending:_i});r.uniforms.tEquirect.value=e;let a=new Ne(s,r),o=e.minFilter;return e.minFilter===Bi&&(e.minFilter=kn),new Xl(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e,i,s){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,i,s);t.setRenderTarget(r)}},Xa=new N,Yp=new N,qp=new Yt,hn=class{constructor(t=new N(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,s){return this.normal.set(t,e,i),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){let s=Xa.subVectors(i,e).cross(Yp.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let i=t.delta(Xa),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(i,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let i=e||qp.getNormalMatrix(t),s=this.coplanarPoint(Xa).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},Ii=new Is,so=new N,mr=class{constructor(t=new hn,e=new hn,i=new hn,s=new hn,r=new hn,a=new hn){this.planes=[t,e,i,s,r,a]}set(t,e,i,s,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=Kn){let i=this.planes,s=t.elements,r=s[0],a=s[1],o=s[2],l=s[3],c=s[4],h=s[5],m=s[6],p=s[7],d=s[8],g=s[9],x=s[10],f=s[11],u=s[12],y=s[13],_=s[14],b=s[15];if(i[0].setComponents(l-r,p-c,f-d,b-u).normalize(),i[1].setComponents(l+r,p+c,f+d,b+u).normalize(),i[2].setComponents(l+a,p+h,f+g,b+y).normalize(),i[3].setComponents(l-a,p-h,f-g,b-y).normalize(),i[4].setComponents(l-o,p-m,f-x,b-_).normalize(),e===Kn)i[5].setComponents(l+o,p+m,f+x,b+_).normalize();else if(e===bo)i[5].setComponents(o,m,x,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Ii.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Ii.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Ii)}intersectsSprite(t){return Ii.center.set(0,0,0),Ii.radius=.7071067811865476,Ii.applyMatrix4(t.matrixWorld),this.intersectsSphere(Ii)}intersectsSphere(t){let e=this.planes,i=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let i=0;i<6;i++){let s=e[i];if(so.x=s.normal.x>0?t.max.x:t.min.x,so.y=s.normal.y>0?t.max.y:t.min.y,so.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(so)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function td(){let n=null,t=!1,e=null,i=null;function s(r,a){e(r,a),i=n.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(i=n.requestAnimationFrame(s),t=!0)},stop:function(){n.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){n=r}}}function jp(n){let t=new WeakMap;function e(o,l){let c=o.array,h=o.usage,m=c.byteLength,p=n.createBuffer();n.bindBuffer(l,p),n.bufferData(l,c,h),o.onUploadCallback();let d;if(c instanceof Float32Array)d=n.FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?d=n.HALF_FLOAT:d=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=n.SHORT;else if(c instanceof Uint32Array)d=n.UNSIGNED_INT;else if(c instanceof Int32Array)d=n.INT;else if(c instanceof Int8Array)d=n.BYTE;else if(c instanceof Uint8Array)d=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:p,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:m}}function i(o,l,c){let h=l.array,m=l.updateRanges;if(n.bindBuffer(c,o),m.length===0)n.bufferSubData(c,0,h);else{m.sort((d,g)=>d.start-g.start);let p=0;for(let d=1;d<m.length;d++){let g=m[p],x=m[d];x.start<=g.start+g.count+1?g.count=Math.max(g.count,x.start+x.count-g.start):(++p,m[p]=x)}m.length=p+1;for(let d=0,g=m.length;d<g;d++){let x=m[d];n.bufferSubData(c,x.start*h.BYTES_PER_ELEMENT,h,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=t.get(o);l&&(n.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var Mi=class n extends qe{constructor(t=1,e=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:s};let r=t/2,a=e/2,o=Math.floor(i),l=Math.floor(s),c=o+1,h=l+1,m=t/o,p=e/l,d=[],g=[],x=[],f=[];for(let u=0;u<h;u++){let y=u*p-a;for(let _=0;_<c;_++){let b=_*m-r;g.push(b,-y,0),x.push(0,0,1),f.push(_/o),f.push(1-u/l)}}for(let u=0;u<l;u++)for(let y=0;y<o;y++){let _=y+c*u,b=y+c*(u+1),L=y+1+c*(u+1),A=y+1+c*u;d.push(_,b,A),d.push(b,L,A)}this.setIndex(d),this.setAttribute("position",new Ae(g,3)),this.setAttribute("normal",new Ae(x,3)),this.setAttribute("uv",new Ae(f,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.widthSegments,t.heightSegments)}},Kp=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Jp=`#ifdef USE_ALPHAHASH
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
#endif`,Qp=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,tm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,em=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,nm=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,im=`#ifdef USE_AOMAP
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
#endif`,sm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,rm=`#ifdef USE_BATCHING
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
#endif`,om=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,am=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,lm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,cm=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,hm=`#ifdef USE_IRIDESCENCE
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
#endif`,um=`#ifdef USE_BUMPMAP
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
#endif`,dm=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,fm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,pm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,mm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,gm=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,xm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,_m=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,vm=`#if defined( USE_COLOR_ALPHA )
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
#endif`,ym=`#define PI 3.141592653589793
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
} // validated`,bm=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Mm=`vec3 transformedNormal = objectNormal;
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
#endif`,Sm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,wm=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Tm=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Em=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Am="gl_FragColor = linearToOutputTexel( gl_FragColor );",Cm=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Rm=`#ifdef USE_ENVMAP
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
#endif`,Pm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Lm=`#ifdef USE_ENVMAP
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
#endif`,Im=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Dm=`#ifdef USE_ENVMAP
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
#endif`,Um=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Nm=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Fm=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,km=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Om=`#ifdef USE_GRADIENTMAP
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
}`,Bm=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,zm=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Hm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Vm=`uniform bool receiveShadow;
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
#endif`,$m=`#ifdef USE_ENVMAP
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
#endif`,Wm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Gm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Xm=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Zm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Ym=`PhysicalMaterial material;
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
#endif`,qm=`struct PhysicalMaterial {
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
}`,jm=`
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
#endif`,Km=`#if defined( RE_IndirectDiffuse )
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
#endif`,Jm=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Qm=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,t0=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,e0=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,n0=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,i0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,s0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,r0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,o0=`#if defined( USE_POINTS_UV )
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
#endif`,a0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,l0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,c0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,h0=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,u0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,d0=`#ifdef USE_MORPHTARGETS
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
#endif`,f0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,p0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,m0=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,g0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,x0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,_0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,v0=`#ifdef USE_NORMALMAP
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
#endif`,y0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,b0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,M0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,S0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,w0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,T0=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,E0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,A0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,C0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,R0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,P0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,L0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,I0=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,D0=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,U0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,N0=`float getShadowMask() {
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
}`,F0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,k0=`#ifdef USE_SKINNING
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
#endif`,O0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,B0=`#ifdef USE_SKINNING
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
#endif`,z0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,H0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,V0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,$0=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,W0=`#ifdef USE_TRANSMISSION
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
#endif`,G0=`#ifdef USE_TRANSMISSION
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
#endif`,X0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Z0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Y0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,q0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,j0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,K0=`uniform sampler2D t2D;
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
}`,J0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Q0=`#ifdef ENVMAP_TYPE_CUBE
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
}`,tg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,eg=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ng=`#include <common>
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
}`,ig=`#if DEPTH_PACKING == 3200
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
}`,sg=`#define DISTANCE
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
}`,rg=`#define DISTANCE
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
}`,og=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,ag=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,lg=`uniform float scale;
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
}`,cg=`uniform vec3 diffuse;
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
}`,hg=`#include <common>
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
}`,ug=`uniform vec3 diffuse;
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
}`,dg=`#define LAMBERT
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
}`,fg=`#define LAMBERT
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
}`,pg=`#define MATCAP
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
}`,mg=`#define MATCAP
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
}`,gg=`#define NORMAL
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
}`,xg=`#define NORMAL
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
}`,_g=`#define PHONG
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
}`,vg=`#define PHONG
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
}`,yg=`#define STANDARD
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
}`,bg=`#define STANDARD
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
}`,Mg=`#define TOON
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
}`,Sg=`#define TOON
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
}`,wg=`uniform float size;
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
}`,Tg=`uniform vec3 diffuse;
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
}`,Eg=`#include <common>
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
}`,Ag=`uniform vec3 color;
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
}`,Cg=`uniform float rotation;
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
}`,Rg=`uniform vec3 diffuse;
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
}`,Kt={alphahash_fragment:Kp,alphahash_pars_fragment:Jp,alphamap_fragment:Qp,alphamap_pars_fragment:tm,alphatest_fragment:em,alphatest_pars_fragment:nm,aomap_fragment:im,aomap_pars_fragment:sm,batching_pars_vertex:rm,batching_vertex:om,begin_vertex:am,beginnormal_vertex:lm,bsdfs:cm,iridescence_fragment:hm,bumpmap_pars_fragment:um,clipping_planes_fragment:dm,clipping_planes_pars_fragment:fm,clipping_planes_pars_vertex:pm,clipping_planes_vertex:mm,color_fragment:gm,color_pars_fragment:xm,color_pars_vertex:_m,color_vertex:vm,common:ym,cube_uv_reflection_fragment:bm,defaultnormal_vertex:Mm,displacementmap_pars_vertex:Sm,displacementmap_vertex:wm,emissivemap_fragment:Tm,emissivemap_pars_fragment:Em,colorspace_fragment:Am,colorspace_pars_fragment:Cm,envmap_fragment:Rm,envmap_common_pars_fragment:Pm,envmap_pars_fragment:Lm,envmap_pars_vertex:Im,envmap_physical_pars_fragment:$m,envmap_vertex:Dm,fog_vertex:Um,fog_pars_vertex:Nm,fog_fragment:Fm,fog_pars_fragment:km,gradientmap_pars_fragment:Om,lightmap_pars_fragment:Bm,lights_lambert_fragment:zm,lights_lambert_pars_fragment:Hm,lights_pars_begin:Vm,lights_toon_fragment:Wm,lights_toon_pars_fragment:Gm,lights_phong_fragment:Xm,lights_phong_pars_fragment:Zm,lights_physical_fragment:Ym,lights_physical_pars_fragment:qm,lights_fragment_begin:jm,lights_fragment_maps:Km,lights_fragment_end:Jm,logdepthbuf_fragment:Qm,logdepthbuf_pars_fragment:t0,logdepthbuf_pars_vertex:e0,logdepthbuf_vertex:n0,map_fragment:i0,map_pars_fragment:s0,map_particle_fragment:r0,map_particle_pars_fragment:o0,metalnessmap_fragment:a0,metalnessmap_pars_fragment:l0,morphinstance_vertex:c0,morphcolor_vertex:h0,morphnormal_vertex:u0,morphtarget_pars_vertex:d0,morphtarget_vertex:f0,normal_fragment_begin:p0,normal_fragment_maps:m0,normal_pars_fragment:g0,normal_pars_vertex:x0,normal_vertex:_0,normalmap_pars_fragment:v0,clearcoat_normal_fragment_begin:y0,clearcoat_normal_fragment_maps:b0,clearcoat_pars_fragment:M0,iridescence_pars_fragment:S0,opaque_fragment:w0,packing:T0,premultiplied_alpha_fragment:E0,project_vertex:A0,dithering_fragment:C0,dithering_pars_fragment:R0,roughnessmap_fragment:P0,roughnessmap_pars_fragment:L0,shadowmap_pars_fragment:I0,shadowmap_pars_vertex:D0,shadowmap_vertex:U0,shadowmask_pars_fragment:N0,skinbase_vertex:F0,skinning_pars_vertex:k0,skinning_vertex:O0,skinnormal_vertex:B0,specularmap_fragment:z0,specularmap_pars_fragment:H0,tonemapping_fragment:V0,tonemapping_pars_fragment:$0,transmission_fragment:W0,transmission_pars_fragment:G0,uv_pars_fragment:X0,uv_pars_vertex:Z0,uv_vertex:Y0,worldpos_vertex:q0,background_vert:j0,background_frag:K0,backgroundCube_vert:J0,backgroundCube_frag:Q0,cube_vert:tg,cube_frag:eg,depth_vert:ng,depth_frag:ig,distanceRGBA_vert:sg,distanceRGBA_frag:rg,equirect_vert:og,equirect_frag:ag,linedashed_vert:lg,linedashed_frag:cg,meshbasic_vert:hg,meshbasic_frag:ug,meshlambert_vert:dg,meshlambert_frag:fg,meshmatcap_vert:pg,meshmatcap_frag:mg,meshnormal_vert:gg,meshnormal_frag:xg,meshphong_vert:_g,meshphong_frag:vg,meshphysical_vert:yg,meshphysical_frag:bg,meshtoon_vert:Mg,meshtoon_frag:Sg,points_vert:wg,points_frag:Tg,shadow_vert:Eg,shadow_frag:Ag,sprite_vert:Cg,sprite_frag:Rg},yt={common:{diffuse:{value:new Jt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Yt},alphaMap:{value:null},alphaMapTransform:{value:new Yt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Yt}},envmap:{envMap:{value:null},envMapRotation:{value:new Yt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Yt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Yt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Yt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Yt},normalScale:{value:new Ht(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Yt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Yt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Yt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Yt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Jt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Jt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Yt},alphaTest:{value:0},uvTransform:{value:new Yt}},sprite:{diffuse:{value:new Jt(16777215)},opacity:{value:1},center:{value:new Ht(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Yt},alphaMap:{value:null},alphaMapTransform:{value:new Yt},alphaTest:{value:0}}},Fn={basic:{uniforms:Xe([yt.common,yt.specularmap,yt.envmap,yt.aomap,yt.lightmap,yt.fog]),vertexShader:Kt.meshbasic_vert,fragmentShader:Kt.meshbasic_frag},lambert:{uniforms:Xe([yt.common,yt.specularmap,yt.envmap,yt.aomap,yt.lightmap,yt.emissivemap,yt.bumpmap,yt.normalmap,yt.displacementmap,yt.fog,yt.lights,{emissive:{value:new Jt(0)}}]),vertexShader:Kt.meshlambert_vert,fragmentShader:Kt.meshlambert_frag},phong:{uniforms:Xe([yt.common,yt.specularmap,yt.envmap,yt.aomap,yt.lightmap,yt.emissivemap,yt.bumpmap,yt.normalmap,yt.displacementmap,yt.fog,yt.lights,{emissive:{value:new Jt(0)},specular:{value:new Jt(1118481)},shininess:{value:30}}]),vertexShader:Kt.meshphong_vert,fragmentShader:Kt.meshphong_frag},standard:{uniforms:Xe([yt.common,yt.envmap,yt.aomap,yt.lightmap,yt.emissivemap,yt.bumpmap,yt.normalmap,yt.displacementmap,yt.roughnessmap,yt.metalnessmap,yt.fog,yt.lights,{emissive:{value:new Jt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Kt.meshphysical_vert,fragmentShader:Kt.meshphysical_frag},toon:{uniforms:Xe([yt.common,yt.aomap,yt.lightmap,yt.emissivemap,yt.bumpmap,yt.normalmap,yt.displacementmap,yt.gradientmap,yt.fog,yt.lights,{emissive:{value:new Jt(0)}}]),vertexShader:Kt.meshtoon_vert,fragmentShader:Kt.meshtoon_frag},matcap:{uniforms:Xe([yt.common,yt.bumpmap,yt.normalmap,yt.displacementmap,yt.fog,{matcap:{value:null}}]),vertexShader:Kt.meshmatcap_vert,fragmentShader:Kt.meshmatcap_frag},points:{uniforms:Xe([yt.points,yt.fog]),vertexShader:Kt.points_vert,fragmentShader:Kt.points_frag},dashed:{uniforms:Xe([yt.common,yt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Kt.linedashed_vert,fragmentShader:Kt.linedashed_frag},depth:{uniforms:Xe([yt.common,yt.displacementmap]),vertexShader:Kt.depth_vert,fragmentShader:Kt.depth_frag},normal:{uniforms:Xe([yt.common,yt.bumpmap,yt.normalmap,yt.displacementmap,{opacity:{value:1}}]),vertexShader:Kt.meshnormal_vert,fragmentShader:Kt.meshnormal_frag},sprite:{uniforms:Xe([yt.sprite,yt.fog]),vertexShader:Kt.sprite_vert,fragmentShader:Kt.sprite_frag},background:{uniforms:{uvTransform:{value:new Yt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Kt.background_vert,fragmentShader:Kt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Yt}},vertexShader:Kt.backgroundCube_vert,fragmentShader:Kt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Kt.cube_vert,fragmentShader:Kt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Kt.equirect_vert,fragmentShader:Kt.equirect_frag},distanceRGBA:{uniforms:Xe([yt.common,yt.displacementmap,{referencePosition:{value:new N},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Kt.distanceRGBA_vert,fragmentShader:Kt.distanceRGBA_frag},shadow:{uniforms:Xe([yt.lights,yt.fog,{color:{value:new Jt(0)},opacity:{value:1}}]),vertexShader:Kt.shadow_vert,fragmentShader:Kt.shadow_frag}};Fn.physical={uniforms:Xe([Fn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Yt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Yt},clearcoatNormalScale:{value:new Ht(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Yt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Yt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Yt},sheen:{value:0},sheenColor:{value:new Jt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Yt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Yt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Yt},transmissionSamplerSize:{value:new Ht},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Yt},attenuationDistance:{value:0},attenuationColor:{value:new Jt(0)},specularColor:{value:new Jt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Yt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Yt},anisotropyVector:{value:new Ht},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Yt}}]),vertexShader:Kt.meshphysical_vert,fragmentShader:Kt.meshphysical_frag};var ro={r:0,b:0,g:0},Di=new On,Pg=new fe;function Lg(n,t,e,i,s,r,a){let o=new Jt(0),l=r===!0?0:1,c,h,m=null,p=0,d=null;function g(y){let _=y.isScene===!0?y.background:null;return _&&_.isTexture&&(_=(y.backgroundBlurriness>0?e:t).get(_)),_}function x(y){let _=!1,b=g(y);b===null?u(o,l):b&&b.isColor&&(u(b,1),_=!0);let L=n.xr.getEnvironmentBlendMode();L==="additive"?i.buffers.color.setClear(0,0,0,1,a):L==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,a),(n.autoClear||_)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function f(y,_){let b=g(_);b&&(b.isCubeTexture||b.mapping===Wo)?(h===void 0&&(h=new Ne(new si(1,1,1),new Bn({name:"BackgroundCubeMaterial",uniforms:Ds(Fn.backgroundCube.uniforms),vertexShader:Fn.backgroundCube.vertexShader,fragmentShader:Fn.backgroundCube.fragmentShader,side:nn,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(L,A,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),Di.copy(_.backgroundRotation),Di.x*=-1,Di.y*=-1,Di.z*=-1,b.isCubeTexture&&b.isRenderTargetTexture===!1&&(Di.y*=-1,Di.z*=-1),h.material.uniforms.envMap.value=b,h.material.uniforms.flipEnvMap.value=b.isCubeTexture&&b.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=_.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Pg.makeRotationFromEuler(Di)),h.material.toneMapped=ne.getTransfer(b.colorSpace)!==ue,(m!==b||p!==b.version||d!==n.toneMapping)&&(h.material.needsUpdate=!0,m=b,p=b.version,d=n.toneMapping),h.layers.enableAll(),y.unshift(h,h.geometry,h.material,0,0,null)):b&&b.isTexture&&(c===void 0&&(c=new Ne(new Mi(2,2),new Bn({name:"BackgroundMaterial",uniforms:Ds(Fn.background.uniforms),vertexShader:Fn.background.vertexShader,fragmentShader:Fn.background.fragmentShader,side:yi,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=b,c.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,c.material.toneMapped=ne.getTransfer(b.colorSpace)!==ue,b.matrixAutoUpdate===!0&&b.updateMatrix(),c.material.uniforms.uvTransform.value.copy(b.matrix),(m!==b||p!==b.version||d!==n.toneMapping)&&(c.material.needsUpdate=!0,m=b,p=b.version,d=n.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null))}function u(y,_){y.getRGB(ro,Qu(n)),i.buffers.color.setClear(ro.r,ro.g,ro.b,_,a)}return{getClearColor:function(){return o},setClearColor:function(y,_=1){o.set(y),l=_,u(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(y){l=y,u(o,l)},render:x,addToRenderList:f}}function Ig(n,t){let e=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=p(null),r=s,a=!1;function o(M,T,U,I,F){let D=!1,z=m(I,U,T);r!==z&&(r=z,c(r.object)),D=d(M,I,U,F),D&&g(M,I,U,F),F!==null&&t.update(F,n.ELEMENT_ARRAY_BUFFER),(D||a)&&(a=!1,b(M,T,U,I),F!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,t.get(F).buffer))}function l(){return n.createVertexArray()}function c(M){return n.bindVertexArray(M)}function h(M){return n.deleteVertexArray(M)}function m(M,T,U){let I=U.wireframe===!0,F=i[M.id];F===void 0&&(F={},i[M.id]=F);let D=F[T.id];D===void 0&&(D={},F[T.id]=D);let z=D[I];return z===void 0&&(z=p(l()),D[I]=z),z}function p(M){let T=[],U=[],I=[];for(let F=0;F<e;F++)T[F]=0,U[F]=0,I[F]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:T,enabledAttributes:U,attributeDivisors:I,object:M,attributes:{},index:null}}function d(M,T,U,I){let F=r.attributes,D=T.attributes,z=0,$=U.getAttributes();for(let O in $)if($[O].location>=0){let ot=F[O],rt=D[O];if(rt===void 0&&(O==="instanceMatrix"&&M.instanceMatrix&&(rt=M.instanceMatrix),O==="instanceColor"&&M.instanceColor&&(rt=M.instanceColor)),ot===void 0||ot.attribute!==rt||rt&&ot.data!==rt.data)return!0;z++}return r.attributesNum!==z||r.index!==I}function g(M,T,U,I){let F={},D=T.attributes,z=0,$=U.getAttributes();for(let O in $)if($[O].location>=0){let ot=D[O];ot===void 0&&(O==="instanceMatrix"&&M.instanceMatrix&&(ot=M.instanceMatrix),O==="instanceColor"&&M.instanceColor&&(ot=M.instanceColor));let rt={};rt.attribute=ot,ot&&ot.data&&(rt.data=ot.data),F[O]=rt,z++}r.attributes=F,r.attributesNum=z,r.index=I}function x(){let M=r.newAttributes;for(let T=0,U=M.length;T<U;T++)M[T]=0}function f(M){u(M,0)}function u(M,T){let U=r.newAttributes,I=r.enabledAttributes,F=r.attributeDivisors;U[M]=1,I[M]===0&&(n.enableVertexAttribArray(M),I[M]=1),F[M]!==T&&(n.vertexAttribDivisor(M,T),F[M]=T)}function y(){let M=r.newAttributes,T=r.enabledAttributes;for(let U=0,I=T.length;U<I;U++)T[U]!==M[U]&&(n.disableVertexAttribArray(U),T[U]=0)}function _(M,T,U,I,F,D,z){z===!0?n.vertexAttribIPointer(M,T,U,F,D):n.vertexAttribPointer(M,T,U,I,F,D)}function b(M,T,U,I){x();let F=I.attributes,D=U.getAttributes(),z=T.defaultAttributeValues;for(let $ in D){let O=D[$];if(O.location>=0){let q=F[$];if(q===void 0&&($==="instanceMatrix"&&M.instanceMatrix&&(q=M.instanceMatrix),$==="instanceColor"&&M.instanceColor&&(q=M.instanceColor)),q!==void 0){let ot=q.normalized,rt=q.itemSize,nt=t.get(q);if(nt===void 0)continue;let Bt=nt.buffer,Y=nt.type,Q=nt.bytesPerElement,lt=Y===n.INT||Y===n.UNSIGNED_INT||q.gpuType===Mc;if(q.isInterleavedBufferAttribute){let V=q.data,st=V.stride,dt=q.offset;if(V.isInstancedInterleavedBuffer){for(let wt=0;wt<O.locationSize;wt++)u(O.location+wt,V.meshPerAttribute);M.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=V.meshPerAttribute*V.count)}else for(let wt=0;wt<O.locationSize;wt++)f(O.location+wt);n.bindBuffer(n.ARRAY_BUFFER,Bt);for(let wt=0;wt<O.locationSize;wt++)_(O.location+wt,rt/O.locationSize,Y,ot,st*Q,(dt+rt/O.locationSize*wt)*Q,lt)}else{if(q.isInstancedBufferAttribute){for(let V=0;V<O.locationSize;V++)u(O.location+V,q.meshPerAttribute);M.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=q.meshPerAttribute*q.count)}else for(let V=0;V<O.locationSize;V++)f(O.location+V);n.bindBuffer(n.ARRAY_BUFFER,Bt);for(let V=0;V<O.locationSize;V++)_(O.location+V,rt/O.locationSize,Y,ot,rt*Q,rt/O.locationSize*V*Q,lt)}}else if(z!==void 0){let ot=z[$];if(ot!==void 0)switch(ot.length){case 2:n.vertexAttrib2fv(O.location,ot);break;case 3:n.vertexAttrib3fv(O.location,ot);break;case 4:n.vertexAttrib4fv(O.location,ot);break;default:n.vertexAttrib1fv(O.location,ot)}}}}y()}function L(){E();for(let M in i){let T=i[M];for(let U in T){let I=T[U];for(let F in I)h(I[F].object),delete I[F];delete T[U]}delete i[M]}}function A(M){if(i[M.id]===void 0)return;let T=i[M.id];for(let U in T){let I=T[U];for(let F in I)h(I[F].object),delete I[F];delete T[U]}delete i[M.id]}function R(M){for(let T in i){let U=i[T];if(U[M.id]===void 0)continue;let I=U[M.id];for(let F in I)h(I[F].object),delete I[F];delete U[M.id]}}function E(){v(),a=!0,r!==s&&(r=s,c(r.object))}function v(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:E,resetDefaultState:v,dispose:L,releaseStatesOfGeometry:A,releaseStatesOfProgram:R,initAttributes:x,enableAttribute:f,disableUnusedAttributes:y}}function Dg(n,t,e){let i;function s(c){i=c}function r(c,h){n.drawArrays(i,c,h),e.update(h,i,1)}function a(c,h,m){m!==0&&(n.drawArraysInstanced(i,c,h,m),e.update(h,i,m))}function o(c,h,m){if(m===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,h,0,m);let d=0;for(let g=0;g<m;g++)d+=h[g];e.update(d,i,1)}function l(c,h,m,p){if(m===0)return;let d=t.get("WEBGL_multi_draw");if(d===null)for(let g=0;g<c.length;g++)a(c[g],h[g],p[g]);else{d.multiDrawArraysInstancedWEBGL(i,c,0,h,0,p,0,m);let g=0;for(let x=0;x<m;x++)g+=h[x]*p[x];e.update(g,i,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function Ug(n,t,e,i){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let R=t.get("EXT_texture_filter_anisotropic");s=n.getParameter(R.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(R){return!(R!==En&&i.convert(R)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(R){let E=R===vr&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(R!==ti&&i.convert(R)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&R!==jn&&!E)}function l(R){if(R==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";R="mediump"}return R==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let m=e.logarithmicDepthBuffer===!0,p=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),d=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=n.getParameter(n.MAX_TEXTURE_SIZE),f=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),u=n.getParameter(n.MAX_VERTEX_ATTRIBS),y=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),_=n.getParameter(n.MAX_VARYING_VECTORS),b=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),L=g>0,A=n.getParameter(n.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:m,reverseDepthBuffer:p,maxTextures:d,maxVertexTextures:g,maxTextureSize:x,maxCubemapSize:f,maxAttributes:u,maxVertexUniforms:y,maxVaryings:_,maxFragmentUniforms:b,vertexTextures:L,maxSamples:A}}function Ng(n){let t=this,e=null,i=0,s=!1,r=!1,a=new hn,o=new Yt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(m,p){let d=m.length!==0||p||i!==0||s;return s=p,i=m.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(m,p){e=h(m,p,0)},this.setState=function(m,p,d){let g=m.clippingPlanes,x=m.clipIntersection,f=m.clipShadows,u=n.get(m);if(!s||g===null||g.length===0||r&&!f)r?h(null):c();else{let y=r?0:i,_=y*4,b=u.clippingState||null;l.value=b,b=h(g,p,_,d);for(let L=0;L!==_;++L)b[L]=e[L];u.clippingState=b,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function h(m,p,d,g){let x=m!==null?m.length:0,f=null;if(x!==0){if(f=l.value,g!==!0||f===null){let u=d+x*4,y=p.matrixWorldInverse;o.getNormalMatrix(y),(f===null||f.length<u)&&(f=new Float32Array(u));for(let _=0,b=d;_!==x;++_,b+=4)a.copy(m[_]).applyMatrix4(y,o),a.normal.toArray(f,b),f[b+3]=a.constant}l.value=f,l.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,f}}function Fg(n){let t=new WeakMap;function e(a,o){return o===dl?a.mapping=As:o===fl&&(a.mapping=Cs),a}function i(a){if(a&&a.isTexture){let o=a.mapping;if(o===dl||o===fl)if(t.has(a)){let l=t.get(a).texture;return e(l,a.mapping)}else{let l=a.image;if(l&&l.height>0){let c=new Zl(l.height);return c.fromEquirectangularTexture(n,a),t.set(a,c),a.addEventListener("dispose",s),e(c.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let l=t.get(o);l!==void 0&&(t.delete(o),l.dispose())}function r(){t=new WeakMap}return{get:i,dispose:r}}var Ro=class extends Ao{constructor(t=-1,e=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-t,a=i+t,o=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},ys=4,eu=[.125,.215,.35,.446,.526,.582],ki=20,Za=new Ro,nu=new Jt,Ya=null,qa=0,ja=0,Ka=!1,Ni=(1+Math.sqrt(5))/2,ms=1/Ni,iu=[new N(-Ni,ms,0),new N(Ni,ms,0),new N(-ms,0,Ni),new N(ms,0,Ni),new N(0,Ni,-ms),new N(0,Ni,ms),new N(-1,1,-1),new N(1,1,-1),new N(-1,1,1),new N(1,1,1)],Po=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,i=.1,s=100){Ya=this._renderer.getRenderTarget(),qa=this._renderer.getActiveCubeFace(),ja=this._renderer.getActiveMipmapLevel(),Ka=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,i,s,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=ou(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=ru(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Ya,qa,ja),this._renderer.xr.enabled=Ka,t.scissorTest=!1,oo(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===As||t.mapping===Cs?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Ya=this._renderer.getRenderTarget(),qa=this._renderer.getActiveCubeFace(),ja=this._renderer.getActiveMipmapLevel(),Ka=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=e||this._allocateTargets();return this._textureToCubeUV(t,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,i={magFilter:kn,minFilter:kn,generateMipmaps:!1,type:vr,format:En,colorSpace:ks,depthBuffer:!1},s=su(t,e,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=su(t,e,i);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=kg(r)),this._blurMaterial=Og(r,t,e)}return s}_compileMaterial(t){let e=new Ne(this._lodPlanes[0],t);this._renderer.compile(e,Za)}_sceneToCubeUV(t,e,i,s){let o=new Ve(90,1,e,i),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,m=h.autoClear,p=h.toneMapping;h.getClearColor(nu),h.toneMapping=vi,h.autoClear=!1;let d=new bi({name:"PMREM.Background",side:nn,depthWrite:!1,depthTest:!1}),g=new Ne(new si,d),x=!1,f=t.background;f?f.isColor&&(d.color.copy(f),t.background=null,x=!0):(d.color.copy(nu),x=!0);for(let u=0;u<6;u++){let y=u%3;y===0?(o.up.set(0,l[u],0),o.lookAt(c[u],0,0)):y===1?(o.up.set(0,0,l[u]),o.lookAt(0,c[u],0)):(o.up.set(0,l[u],0),o.lookAt(0,0,c[u]));let _=this._cubeSize;oo(s,y*_,u>2?_:0,_,_),h.setRenderTarget(s),x&&h.render(g,o),h.render(t,o)}g.geometry.dispose(),g.material.dispose(),h.toneMapping=p,h.autoClear=m,t.background=f}_textureToCubeUV(t,e){let i=this._renderer,s=t.mapping===As||t.mapping===Cs;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=ou()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=ru());let r=s?this._cubemapMaterial:this._equirectMaterial,a=new Ne(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=t;let l=this._cubeSize;oo(e,0,0,3*l,2*l),i.setRenderTarget(e),i.render(a,Za)}_applyPMREM(t){let e=this._renderer,i=e.autoClear;e.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=iu[(s-r-1)%iu.length];this._blur(t,r-1,r,a,o)}e.autoClear=i}_blur(t,e,i,s,r){let a=this._pingPongRenderTarget;this._halfBlur(t,a,e,i,s,"latitudinal",r),this._halfBlur(a,t,i,i,s,"longitudinal",r)}_halfBlur(t,e,i,s,r,a,o){let l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,m=new Ne(this._lodPlanes[s],c),p=c.uniforms,d=this._sizeLods[i]-1,g=isFinite(r)?Math.PI/(2*d):2*Math.PI/(2*ki-1),x=r/g,f=isFinite(r)?1+Math.floor(h*x):ki;f>ki&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${f} samples when the maximum is set to ${ki}`);let u=[],y=0;for(let R=0;R<ki;++R){let E=R/x,v=Math.exp(-E*E/2);u.push(v),R===0?y+=v:R<f&&(y+=2*v)}for(let R=0;R<u.length;R++)u[R]=u[R]/y;p.envMap.value=t.texture,p.samples.value=f,p.weights.value=u,p.latitudinal.value=a==="latitudinal",o&&(p.poleAxis.value=o);let{_lodMax:_}=this;p.dTheta.value=g,p.mipInt.value=_-i;let b=this._sizeLods[s],L=3*b*(s>_-ys?s-_+ys:0),A=4*(this._cubeSize-b);oo(e,L,A,3*b,2*b),l.setRenderTarget(e),l.render(m,Za)}};function kg(n){let t=[],e=[],i=[],s=n,r=n-ys+1+eu.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);e.push(o);let l=1/o;a>n-ys?l=eu[a-n+ys-1]:a===0&&(l=0),i.push(l);let c=1/(o-2),h=-c,m=1+c,p=[h,h,m,h,m,m,h,h,m,m,h,m],d=6,g=6,x=3,f=2,u=1,y=new Float32Array(x*g*d),_=new Float32Array(f*g*d),b=new Float32Array(u*g*d);for(let A=0;A<d;A++){let R=A%3*2/3-1,E=A>2?0:-1,v=[R,E,0,R+2/3,E,0,R+2/3,E+1,0,R,E,0,R+2/3,E+1,0,R,E+1,0];y.set(v,x*g*A),_.set(p,f*g*A);let M=[A,A,A,A,A,A];b.set(M,u*g*A)}let L=new qe;L.setAttribute("position",new Ye(y,x)),L.setAttribute("uv",new Ye(_,f)),L.setAttribute("faceIndex",new Ye(b,u)),t.push(L),s>ys&&s--}return{lodPlanes:t,sizeLods:e,sigmas:i}}function su(n,t,e){let i=new ni(n,t,e);return i.texture.mapping=Wo,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function oo(n,t,e,i,s){n.viewport.set(t,e,i,s),n.scissor.set(t,e,i,s)}function Og(n,t,e){let i=new Float32Array(ki),s=new N(0,1,0);return new Bn({name:"SphericalGaussianBlur",defines:{n:ki,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Rc(),fragmentShader:`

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
		`,blending:_i,depthTest:!1,depthWrite:!1})}function ru(){return new Bn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Rc(),fragmentShader:`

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
		`,blending:_i,depthTest:!1,depthWrite:!1})}function ou(){return new Bn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Rc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:_i,depthTest:!1,depthWrite:!1})}function Rc(){return`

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
	`}function Bg(n){let t=new WeakMap,e=null;function i(o){if(o&&o.isTexture){let l=o.mapping,c=l===dl||l===fl,h=l===As||l===Cs;if(c||h){let m=t.get(o),p=m!==void 0?m.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==p)return e===null&&(e=new Po(n)),m=c?e.fromEquirectangular(o,m):e.fromCubemap(o,m),m.texture.pmremVersion=o.pmremVersion,t.set(o,m),m.texture;if(m!==void 0)return m.texture;{let d=o.image;return c&&d&&d.height>0||h&&d&&s(d)?(e===null&&(e=new Po(n)),m=c?e.fromEquirectangular(o):e.fromCubemap(o),m.texture.pmremVersion=o.pmremVersion,t.set(o,m),o.addEventListener("dispose",r),m.texture):null}}}return o}function s(o){let l=0,c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function r(o){let l=o.target;l.removeEventListener("dispose",r);let c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:i,dispose:a}}function zg(n){let t={};function e(i){if(t[i]!==void 0)return t[i];let s;switch(i){case"WEBGL_depth_texture":s=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=n.getExtension(i)}return t[i]=s,s}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){let s=e(i);return s===null&&ar("THREE.WebGLRenderer: "+i+" extension not supported."),s}}}function Hg(n,t,e,i){let s={},r=new WeakMap;function a(m){let p=m.target;p.index!==null&&t.remove(p.index);for(let g in p.attributes)t.remove(p.attributes[g]);for(let g in p.morphAttributes){let x=p.morphAttributes[g];for(let f=0,u=x.length;f<u;f++)t.remove(x[f])}p.removeEventListener("dispose",a),delete s[p.id];let d=r.get(p);d&&(t.remove(d),r.delete(p)),i.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function o(m,p){return s[p.id]===!0||(p.addEventListener("dispose",a),s[p.id]=!0,e.memory.geometries++),p}function l(m){let p=m.attributes;for(let g in p)t.update(p[g],n.ARRAY_BUFFER);let d=m.morphAttributes;for(let g in d){let x=d[g];for(let f=0,u=x.length;f<u;f++)t.update(x[f],n.ARRAY_BUFFER)}}function c(m){let p=[],d=m.index,g=m.attributes.position,x=0;if(d!==null){let y=d.array;x=d.version;for(let _=0,b=y.length;_<b;_+=3){let L=y[_+0],A=y[_+1],R=y[_+2];p.push(L,A,A,R,R,L)}}else if(g!==void 0){let y=g.array;x=g.version;for(let _=0,b=y.length/3-1;_<b;_+=3){let L=_+0,A=_+1,R=_+2;p.push(L,A,A,R,R,L)}}else return;let f=new(Ku(p)?Eo:To)(p,1);f.version=x;let u=r.get(m);u&&t.remove(u),r.set(m,f)}function h(m){let p=r.get(m);if(p){let d=m.index;d!==null&&p.version<d.version&&c(m)}else c(m);return r.get(m)}return{get:o,update:l,getWireframeAttribute:h}}function Vg(n,t,e){let i;function s(p){i=p}let r,a;function o(p){r=p.type,a=p.bytesPerElement}function l(p,d){n.drawElements(i,d,r,p*a),e.update(d,i,1)}function c(p,d,g){g!==0&&(n.drawElementsInstanced(i,d,r,p*a,g),e.update(d,i,g))}function h(p,d,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,r,p,0,g);let f=0;for(let u=0;u<g;u++)f+=d[u];e.update(f,i,1)}function m(p,d,g,x){if(g===0)return;let f=t.get("WEBGL_multi_draw");if(f===null)for(let u=0;u<p.length;u++)c(p[u]/a,d[u],x[u]);else{f.multiDrawElementsInstancedWEBGL(i,d,0,r,p,0,x,0,g);let u=0;for(let y=0;y<g;y++)u+=d[y]*x[y];e.update(u,i,1)}}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=m}function $g(n){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(e.calls++,a){case n.TRIANGLES:e.triangles+=o*(r/3);break;case n.LINES:e.lines+=o*(r/2);break;case n.LINE_STRIP:e.lines+=o*(r-1);break;case n.LINE_LOOP:e.lines+=o*r;break;case n.POINTS:e.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:i}}function Wg(n,t,e){let i=new WeakMap,s=new de;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,m=h!==void 0?h.length:0,p=i.get(o);if(p===void 0||p.count!==m){let v=function(){R.dispose(),i.delete(o),o.removeEventListener("dispose",v)};p!==void 0&&p.texture.dispose();let d=o.morphAttributes.position!==void 0,g=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,f=o.morphAttributes.position||[],u=o.morphAttributes.normal||[],y=o.morphAttributes.color||[],_=0;d===!0&&(_=1),g===!0&&(_=2),x===!0&&(_=3);let b=o.attributes.position.count*_,L=1;b>t.maxTextureSize&&(L=Math.ceil(b/t.maxTextureSize),b=t.maxTextureSize);let A=new Float32Array(b*L*4*m),R=new wo(A,b,L,m);R.type=jn,R.needsUpdate=!0;let E=_*4;for(let M=0;M<m;M++){let T=f[M],U=u[M],I=y[M],F=b*L*4*M;for(let D=0;D<T.count;D++){let z=D*E;d===!0&&(s.fromBufferAttribute(T,D),A[F+z+0]=s.x,A[F+z+1]=s.y,A[F+z+2]=s.z,A[F+z+3]=0),g===!0&&(s.fromBufferAttribute(U,D),A[F+z+4]=s.x,A[F+z+5]=s.y,A[F+z+6]=s.z,A[F+z+7]=0),x===!0&&(s.fromBufferAttribute(I,D),A[F+z+8]=s.x,A[F+z+9]=s.y,A[F+z+10]=s.z,A[F+z+11]=I.itemSize===4?s.w:1)}}p={count:m,texture:R,size:new Ht(b,L)},i.set(o,p),o.addEventListener("dispose",v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",a.morphTexture,e);else{let d=0;for(let x=0;x<c.length;x++)d+=c[x];let g=o.morphTargetsRelative?1:1-d;l.getUniforms().setValue(n,"morphTargetBaseInfluence",g),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",p.texture,e),l.getUniforms().setValue(n,"morphTargetsTextureSize",p.size)}return{update:r}}function Gg(n,t,e,i){let s=new WeakMap;function r(l){let c=i.render.frame,h=l.geometry,m=t.get(l,h);if(s.get(m)!==c&&(t.update(m),s.set(m,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(e.update(l.instanceMatrix,n.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,n.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let p=l.skeleton;s.get(p)!==c&&(p.update(),s.set(p,c))}return m}function a(){s=new WeakMap}function o(l){let c=l.target;c.removeEventListener("dispose",o),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:a}}var Lo=class extends dn{constructor(t,e,i,s,r,a,o,l,c,h=Ms){if(h!==Ms&&h!==Ls)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");i===void 0&&h===Ms&&(i=zi),i===void 0&&h===Ls&&(i=Ps),super(null,s,r,a,o,l,h,i,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=o!==void 0?o:An,this.minFilter=l!==void 0?l:An,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},ed=new dn,au=new Lo(1,1),nd=new wo,id=new Gl,sd=new Co,lu=[],cu=[],hu=new Float32Array(16),uu=new Float32Array(9),du=new Float32Array(4);function Os(n,t,e){let i=n[0];if(i<=0||i>0)return n;let s=t*e,r=lu[s];if(r===void 0&&(r=new Float32Array(s),lu[s]=r),t!==0){i.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,n[a].toArray(r,o)}return r}function Re(n,t){if(n.length!==t.length)return!1;for(let e=0,i=n.length;e<i;e++)if(n[e]!==t[e])return!1;return!0}function Pe(n,t){for(let e=0,i=t.length;e<i;e++)n[e]=t[e]}function Xo(n,t){let e=cu[t];e===void 0&&(e=new Int32Array(t),cu[t]=e);for(let i=0;i!==t;++i)e[i]=n.allocateTextureUnit();return e}function Xg(n,t){let e=this.cache;e[0]!==t&&(n.uniform1f(this.addr,t),e[0]=t)}function Zg(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Re(e,t))return;n.uniform2fv(this.addr,t),Pe(e,t)}}function Yg(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(n.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Re(e,t))return;n.uniform3fv(this.addr,t),Pe(e,t)}}function qg(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Re(e,t))return;n.uniform4fv(this.addr,t),Pe(e,t)}}function jg(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(Re(e,t))return;n.uniformMatrix2fv(this.addr,!1,t),Pe(e,t)}else{if(Re(e,i))return;du.set(i),n.uniformMatrix2fv(this.addr,!1,du),Pe(e,i)}}function Kg(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(Re(e,t))return;n.uniformMatrix3fv(this.addr,!1,t),Pe(e,t)}else{if(Re(e,i))return;uu.set(i),n.uniformMatrix3fv(this.addr,!1,uu),Pe(e,i)}}function Jg(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(Re(e,t))return;n.uniformMatrix4fv(this.addr,!1,t),Pe(e,t)}else{if(Re(e,i))return;hu.set(i),n.uniformMatrix4fv(this.addr,!1,hu),Pe(e,i)}}function Qg(n,t){let e=this.cache;e[0]!==t&&(n.uniform1i(this.addr,t),e[0]=t)}function tx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Re(e,t))return;n.uniform2iv(this.addr,t),Pe(e,t)}}function ex(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Re(e,t))return;n.uniform3iv(this.addr,t),Pe(e,t)}}function nx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Re(e,t))return;n.uniform4iv(this.addr,t),Pe(e,t)}}function ix(n,t){let e=this.cache;e[0]!==t&&(n.uniform1ui(this.addr,t),e[0]=t)}function sx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Re(e,t))return;n.uniform2uiv(this.addr,t),Pe(e,t)}}function rx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Re(e,t))return;n.uniform3uiv(this.addr,t),Pe(e,t)}}function ox(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Re(e,t))return;n.uniform4uiv(this.addr,t),Pe(e,t)}}function ax(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?(au.compareFunction=ju,r=au):r=ed,e.setTexture2D(t||r,s)}function lx(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture3D(t||id,s)}function cx(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTextureCube(t||sd,s)}function hx(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture2DArray(t||nd,s)}function ux(n){switch(n){case 5126:return Xg;case 35664:return Zg;case 35665:return Yg;case 35666:return qg;case 35674:return jg;case 35675:return Kg;case 35676:return Jg;case 5124:case 35670:return Qg;case 35667:case 35671:return tx;case 35668:case 35672:return ex;case 35669:case 35673:return nx;case 5125:return ix;case 36294:return sx;case 36295:return rx;case 36296:return ox;case 35678:case 36198:case 36298:case 36306:case 35682:return ax;case 35679:case 36299:case 36307:return lx;case 35680:case 36300:case 36308:case 36293:return cx;case 36289:case 36303:case 36311:case 36292:return hx}}function dx(n,t){n.uniform1fv(this.addr,t)}function fx(n,t){let e=Os(t,this.size,2);n.uniform2fv(this.addr,e)}function px(n,t){let e=Os(t,this.size,3);n.uniform3fv(this.addr,e)}function mx(n,t){let e=Os(t,this.size,4);n.uniform4fv(this.addr,e)}function gx(n,t){let e=Os(t,this.size,4);n.uniformMatrix2fv(this.addr,!1,e)}function xx(n,t){let e=Os(t,this.size,9);n.uniformMatrix3fv(this.addr,!1,e)}function _x(n,t){let e=Os(t,this.size,16);n.uniformMatrix4fv(this.addr,!1,e)}function vx(n,t){n.uniform1iv(this.addr,t)}function yx(n,t){n.uniform2iv(this.addr,t)}function bx(n,t){n.uniform3iv(this.addr,t)}function Mx(n,t){n.uniform4iv(this.addr,t)}function Sx(n,t){n.uniform1uiv(this.addr,t)}function wx(n,t){n.uniform2uiv(this.addr,t)}function Tx(n,t){n.uniform3uiv(this.addr,t)}function Ex(n,t){n.uniform4uiv(this.addr,t)}function Ax(n,t,e){let i=this.cache,s=t.length,r=Xo(e,s);Re(i,r)||(n.uniform1iv(this.addr,r),Pe(i,r));for(let a=0;a!==s;++a)e.setTexture2D(t[a]||ed,r[a])}function Cx(n,t,e){let i=this.cache,s=t.length,r=Xo(e,s);Re(i,r)||(n.uniform1iv(this.addr,r),Pe(i,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||id,r[a])}function Rx(n,t,e){let i=this.cache,s=t.length,r=Xo(e,s);Re(i,r)||(n.uniform1iv(this.addr,r),Pe(i,r));for(let a=0;a!==s;++a)e.setTextureCube(t[a]||sd,r[a])}function Px(n,t,e){let i=this.cache,s=t.length,r=Xo(e,s);Re(i,r)||(n.uniform1iv(this.addr,r),Pe(i,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||nd,r[a])}function Lx(n){switch(n){case 5126:return dx;case 35664:return fx;case 35665:return px;case 35666:return mx;case 35674:return gx;case 35675:return xx;case 35676:return _x;case 5124:case 35670:return vx;case 35667:case 35671:return yx;case 35668:case 35672:return bx;case 35669:case 35673:return Mx;case 5125:return Sx;case 36294:return wx;case 36295:return Tx;case 36296:return Ex;case 35678:case 36198:case 36298:case 36306:case 35682:return Ax;case 35679:case 36299:case 36307:return Cx;case 35680:case 36300:case 36308:case 36293:return Rx;case 36289:case 36303:case 36311:case 36292:return Px}}var Yl=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=ux(e.type)}},ql=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Lx(e.type)}},jl=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(t,e[o.id],i)}}},Ja=/(\w+)(\])?(\[|\.)?/g;function fu(n,t){n.seq.push(t),n.map[t.id]=t}function Ix(n,t,e){let i=n.name,s=i.length;for(Ja.lastIndex=0;;){let r=Ja.exec(i),a=Ja.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){fu(e,c===void 0?new Yl(o,n,t):new ql(o,n,t));break}else{let m=e.map[o];m===void 0&&(m=new jl(o),fu(e,m)),e=m}}}var ws=class{constructor(t,e){this.seq=[],this.map={};let i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<i;++s){let r=t.getActiveUniform(e,s),a=t.getUniformLocation(e,r.name);Ix(r,a,this)}}setValue(t,e,i,s){let r=this.map[e];r!==void 0&&r.setValue(t,i,s)}setOptional(t,e,i){let s=e[i];s!==void 0&&this.setValue(t,i,s)}static upload(t,e,i,s){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,s)}}static seqWithValue(t,e){let i=[];for(let s=0,r=t.length;s!==r;++s){let a=t[s];a.id in e&&i.push(a)}return i}};function pu(n,t,e){let i=n.createShader(t);return n.shaderSource(i,e),n.compileShader(i),i}var Dx=37297,Ux=0;function Nx(n,t){let e=n.split(`
`),i=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){let o=a+1;i.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return i.join(`
`)}var mu=new Yt;function Fx(n){ne._getMatrix(mu,ne.workingColorSpace,n);let t=`mat3( ${mu.elements.map(e=>e.toFixed(4))} )`;switch(ne.getTransfer(n)){case Go:return[t,"LinearTransferOETF"];case ue:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",n),[t,"LinearTransferOETF"]}}function gu(n,t,e){let i=n.getShaderParameter(t,n.COMPILE_STATUS),s=n.getShaderInfoLog(t).trim();if(i&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let a=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+Nx(n.getShaderSource(t),a)}else return s}function kx(n,t){let e=Fx(t);return[`vec4 ${n}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function Ox(n,t){let e;switch(t){case qf:e="Linear";break;case jf:e="Reinhard";break;case Kf:e="Cineon";break;case bc:e="ACESFilmic";break;case Qf:e="AgX";break;case tp:e="Neutral";break;case Jf:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+n+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var ao=new N;function Bx(){ne.getLuminanceCoefficients(ao);let n=ao.x.toFixed(4),t=ao.y.toFixed(4),e=ao.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function zx(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(lr).join(`
`)}function Hx(n){let t=[];for(let e in n){let i=n[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function Vx(n,t){let e={},i=n.getProgramParameter(t,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(t,s),a=r.name,o=1;r.type===n.FLOAT_MAT2&&(o=2),r.type===n.FLOAT_MAT3&&(o=3),r.type===n.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:n.getAttribLocation(t,a),locationSize:o}}return e}function lr(n){return n!==""}function xu(n,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function _u(n,t){return n.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var $x=/^[ \t]*#include +<([\w\d./]+)>/gm;function Kl(n){return n.replace($x,Gx)}var Wx=new Map;function Gx(n,t){let e=Kt[t];if(e===void 0){let i=Wx.get(t);if(i!==void 0)e=Kt[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i);else throw new Error("Can not resolve #include <"+t+">")}return Kl(e)}var Xx=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function vu(n){return n.replace(Xx,Zx)}function Zx(n,t,e,i){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function yu(n){let t=`precision ${n.precision} float;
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
#define LOW_PRECISION`),t}function Yx(n){let t="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===Fu?t="SHADOWMAP_TYPE_PCF":n.shadowMapType===yc?t="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===qn&&(t="SHADOWMAP_TYPE_VSM"),t}function qx(n){let t="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case As:case Cs:t="ENVMAP_TYPE_CUBE";break;case Wo:t="ENVMAP_TYPE_CUBE_UV";break}return t}function jx(n){let t="ENVMAP_MODE_REFLECTION";return n.envMap&&n.envMapMode===Cs&&(t="ENVMAP_MODE_REFRACTION"),t}function Kx(n){let t="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case ku:t="ENVMAP_BLENDING_MULTIPLY";break;case Zf:t="ENVMAP_BLENDING_MIX";break;case Yf:t="ENVMAP_BLENDING_ADD";break}return t}function Jx(n){let t=n.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,i=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:i,maxMip:e}}function Qx(n,t,e,i){let s=n.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=Yx(e),c=qx(e),h=jx(e),m=Kx(e),p=Jx(e),d=zx(e),g=Hx(r),x=s.createProgram(),f,u,y=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(f=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(lr).join(`
`),f.length>0&&(f+=`
`),u=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(lr).join(`
`),u.length>0&&(u+=`
`)):(f=[yu(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(lr).join(`
`),u=[yu(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+m:"",p?"#define CUBEUV_TEXEL_WIDTH "+p.texelWidth:"",p?"#define CUBEUV_TEXEL_HEIGHT "+p.texelHeight:"",p?"#define CUBEUV_MAX_MIP "+p.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==vi?"#define TONE_MAPPING":"",e.toneMapping!==vi?Kt.tonemapping_pars_fragment:"",e.toneMapping!==vi?Ox("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Kt.colorspace_pars_fragment,kx("linearToOutputTexel",e.outputColorSpace),Bx(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(lr).join(`
`)),a=Kl(a),a=xu(a,e),a=_u(a,e),o=Kl(o),o=xu(o,e),o=_u(o,e),a=vu(a),o=vu(o),e.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,f=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+f,u=["#define varying in",e.glslVersion===Dh?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Dh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+u);let _=y+f+a,b=y+u+o,L=pu(s,s.VERTEX_SHADER,_),A=pu(s,s.FRAGMENT_SHADER,b);s.attachShader(x,L),s.attachShader(x,A),e.index0AttributeName!==void 0?s.bindAttribLocation(x,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function R(T){if(n.debug.checkShaderErrors){let U=s.getProgramInfoLog(x).trim(),I=s.getShaderInfoLog(L).trim(),F=s.getShaderInfoLog(A).trim(),D=!0,z=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(D=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,x,L,A);else{let $=gu(s,L,"vertex"),O=gu(s,A,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+T.name+`
Material Type: `+T.type+`

Program Info Log: `+U+`
`+$+`
`+O)}else U!==""?console.warn("THREE.WebGLProgram: Program Info Log:",U):(I===""||F==="")&&(z=!1);z&&(T.diagnostics={runnable:D,programLog:U,vertexShader:{log:I,prefix:f},fragmentShader:{log:F,prefix:u}})}s.deleteShader(L),s.deleteShader(A),E=new ws(s,x),v=Vx(s,x)}let E;this.getUniforms=function(){return E===void 0&&R(this),E};let v;this.getAttributes=function(){return v===void 0&&R(this),v};let M=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return M===!1&&(M=s.getProgramParameter(x,Dx)),M},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Ux++,this.cacheKey=t,this.usedTimes=1,this.program=x,this.vertexShader=L,this.fragmentShader=A,this}var t_=0,Jl=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,i=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(i),a=this._getShaderCacheForMaterial(t);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){let e=this.shaderCache,i=e.get(t);return i===void 0&&(i=new Ql(t),e.set(t,i)),i}},Ql=class{constructor(t){this.id=t_++,this.code=t,this.usedTimes=0}};function e_(n,t,e,i,s,r,a){let o=new pr,l=new Jl,c=new Set,h=[],m=s.logarithmicDepthBuffer,p=s.vertexTextures,d=s.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(v){return c.add(v),v===0?"uv":`uv${v}`}function f(v,M,T,U,I){let F=U.fog,D=I.geometry,z=v.isMeshStandardMaterial?U.environment:null,$=(v.isMeshStandardMaterial?e:t).get(v.envMap||z),O=$&&$.mapping===Wo?$.image.height:null,q=g[v.type];v.precision!==null&&(d=s.getMaxPrecision(v.precision),d!==v.precision&&console.warn("THREE.WebGLProgram.getParameters:",v.precision,"not supported, using",d,"instead."));let ot=D.morphAttributes.position||D.morphAttributes.normal||D.morphAttributes.color,rt=ot!==void 0?ot.length:0,nt=0;D.morphAttributes.position!==void 0&&(nt=1),D.morphAttributes.normal!==void 0&&(nt=2),D.morphAttributes.color!==void 0&&(nt=3);let Bt,Y,Q,lt;if(q){let ie=Fn[q];Bt=ie.vertexShader,Y=ie.fragmentShader}else Bt=v.vertexShader,Y=v.fragmentShader,l.update(v),Q=l.getVertexShaderID(v),lt=l.getFragmentShaderID(v);let V=n.getRenderTarget(),st=n.state.buffers.depth.getReversed(),dt=I.isInstancedMesh===!0,wt=I.isBatchedMesh===!0,Et=!!v.map,Rt=!!v.matcap,Pt=!!$,P=!!v.aoMap,At=!!v.lightMap,ft=!!v.bumpMap,_t=!!v.normalMap,at=!!v.displacementMap,Nt=!!v.emissiveMap,Tt=!!v.metalnessMap,C=!!v.roughnessMap,S=v.anisotropy>0,W=v.clearcoat>0,J=v.dispersion>0,et=v.iridescence>0,K=v.sheen>0,Ct=v.transmission>0,xt=S&&!!v.anisotropyMap,bt=W&&!!v.clearcoatMap,Gt=W&&!!v.clearcoatNormalMap,it=W&&!!v.clearcoatRoughnessMap,gt=et&&!!v.iridescenceMap,Ft=et&&!!v.iridescenceThicknessMap,kt=K&&!!v.sheenColorMap,St=K&&!!v.sheenRoughnessMap,Xt=!!v.specularMap,Vt=!!v.specularColorMap,ee=!!v.specularIntensityMap,k=Ct&&!!v.transmissionMap,vt=Ct&&!!v.thicknessMap,j=!!v.gradientMap,tt=!!v.alphaMap,pt=v.alphaTest>0,ut=!!v.alphaHash,$t=!!v.extensions,ge=vi;v.toneMapped&&(V===null||V.isXRRenderTarget===!0)&&(ge=n.toneMapping);let Ie={shaderID:q,shaderType:v.type,shaderName:v.name,vertexShader:Bt,fragmentShader:Y,defines:v.defines,customVertexShaderID:Q,customFragmentShaderID:lt,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:d,batching:wt,batchingColor:wt&&I._colorsTexture!==null,instancing:dt,instancingColor:dt&&I.instanceColor!==null,instancingMorph:dt&&I.morphTexture!==null,supportsVertexTextures:p,outputColorSpace:V===null?n.outputColorSpace:V.isXRRenderTarget===!0?V.texture.colorSpace:ks,alphaToCoverage:!!v.alphaToCoverage,map:Et,matcap:Rt,envMap:Pt,envMapMode:Pt&&$.mapping,envMapCubeUVHeight:O,aoMap:P,lightMap:At,bumpMap:ft,normalMap:_t,displacementMap:p&&at,emissiveMap:Nt,normalMapObjectSpace:_t&&v.normalMapType===sp,normalMapTangentSpace:_t&&v.normalMapType===qu,metalnessMap:Tt,roughnessMap:C,anisotropy:S,anisotropyMap:xt,clearcoat:W,clearcoatMap:bt,clearcoatNormalMap:Gt,clearcoatRoughnessMap:it,dispersion:J,iridescence:et,iridescenceMap:gt,iridescenceThicknessMap:Ft,sheen:K,sheenColorMap:kt,sheenRoughnessMap:St,specularMap:Xt,specularColorMap:Vt,specularIntensityMap:ee,transmission:Ct,transmissionMap:k,thicknessMap:vt,gradientMap:j,opaque:v.transparent===!1&&v.blending===bs&&v.alphaToCoverage===!1,alphaMap:tt,alphaTest:pt,alphaHash:ut,combine:v.combine,mapUv:Et&&x(v.map.channel),aoMapUv:P&&x(v.aoMap.channel),lightMapUv:At&&x(v.lightMap.channel),bumpMapUv:ft&&x(v.bumpMap.channel),normalMapUv:_t&&x(v.normalMap.channel),displacementMapUv:at&&x(v.displacementMap.channel),emissiveMapUv:Nt&&x(v.emissiveMap.channel),metalnessMapUv:Tt&&x(v.metalnessMap.channel),roughnessMapUv:C&&x(v.roughnessMap.channel),anisotropyMapUv:xt&&x(v.anisotropyMap.channel),clearcoatMapUv:bt&&x(v.clearcoatMap.channel),clearcoatNormalMapUv:Gt&&x(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:it&&x(v.clearcoatRoughnessMap.channel),iridescenceMapUv:gt&&x(v.iridescenceMap.channel),iridescenceThicknessMapUv:Ft&&x(v.iridescenceThicknessMap.channel),sheenColorMapUv:kt&&x(v.sheenColorMap.channel),sheenRoughnessMapUv:St&&x(v.sheenRoughnessMap.channel),specularMapUv:Xt&&x(v.specularMap.channel),specularColorMapUv:Vt&&x(v.specularColorMap.channel),specularIntensityMapUv:ee&&x(v.specularIntensityMap.channel),transmissionMapUv:k&&x(v.transmissionMap.channel),thicknessMapUv:vt&&x(v.thicknessMap.channel),alphaMapUv:tt&&x(v.alphaMap.channel),vertexTangents:!!D.attributes.tangent&&(_t||S),vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!D.attributes.color&&D.attributes.color.itemSize===4,pointsUvs:I.isPoints===!0&&!!D.attributes.uv&&(Et||tt),fog:!!F,useFog:v.fog===!0,fogExp2:!!F&&F.isFogExp2,flatShading:v.flatShading===!0,sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:m,reverseDepthBuffer:st,skinning:I.isSkinnedMesh===!0,morphTargets:D.morphAttributes.position!==void 0,morphNormals:D.morphAttributes.normal!==void 0,morphColors:D.morphAttributes.color!==void 0,morphTargetsCount:rt,morphTextureStride:nt,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:v.dithering,shadowMapEnabled:n.shadowMap.enabled&&T.length>0,shadowMapType:n.shadowMap.type,toneMapping:ge,decodeVideoTexture:Et&&v.map.isVideoTexture===!0&&ne.getTransfer(v.map.colorSpace)===ue,decodeVideoTextureEmissive:Nt&&v.emissiveMap.isVideoTexture===!0&&ne.getTransfer(v.emissiveMap.colorSpace)===ue,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===un,flipSided:v.side===nn,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionClipCullDistance:$t&&v.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:($t&&v.extensions.multiDraw===!0||wt)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()};return Ie.vertexUv1s=c.has(1),Ie.vertexUv2s=c.has(2),Ie.vertexUv3s=c.has(3),c.clear(),Ie}function u(v){let M=[];if(v.shaderID?M.push(v.shaderID):(M.push(v.customVertexShaderID),M.push(v.customFragmentShaderID)),v.defines!==void 0)for(let T in v.defines)M.push(T),M.push(v.defines[T]);return v.isRawShaderMaterial===!1&&(y(M,v),_(M,v),M.push(n.outputColorSpace)),M.push(v.customProgramCacheKey),M.join()}function y(v,M){v.push(M.precision),v.push(M.outputColorSpace),v.push(M.envMapMode),v.push(M.envMapCubeUVHeight),v.push(M.mapUv),v.push(M.alphaMapUv),v.push(M.lightMapUv),v.push(M.aoMapUv),v.push(M.bumpMapUv),v.push(M.normalMapUv),v.push(M.displacementMapUv),v.push(M.emissiveMapUv),v.push(M.metalnessMapUv),v.push(M.roughnessMapUv),v.push(M.anisotropyMapUv),v.push(M.clearcoatMapUv),v.push(M.clearcoatNormalMapUv),v.push(M.clearcoatRoughnessMapUv),v.push(M.iridescenceMapUv),v.push(M.iridescenceThicknessMapUv),v.push(M.sheenColorMapUv),v.push(M.sheenRoughnessMapUv),v.push(M.specularMapUv),v.push(M.specularColorMapUv),v.push(M.specularIntensityMapUv),v.push(M.transmissionMapUv),v.push(M.thicknessMapUv),v.push(M.combine),v.push(M.fogExp2),v.push(M.sizeAttenuation),v.push(M.morphTargetsCount),v.push(M.morphAttributeCount),v.push(M.numDirLights),v.push(M.numPointLights),v.push(M.numSpotLights),v.push(M.numSpotLightMaps),v.push(M.numHemiLights),v.push(M.numRectAreaLights),v.push(M.numDirLightShadows),v.push(M.numPointLightShadows),v.push(M.numSpotLightShadows),v.push(M.numSpotLightShadowsWithMaps),v.push(M.numLightProbes),v.push(M.shadowMapType),v.push(M.toneMapping),v.push(M.numClippingPlanes),v.push(M.numClipIntersection),v.push(M.depthPacking)}function _(v,M){o.disableAll(),M.supportsVertexTextures&&o.enable(0),M.instancing&&o.enable(1),M.instancingColor&&o.enable(2),M.instancingMorph&&o.enable(3),M.matcap&&o.enable(4),M.envMap&&o.enable(5),M.normalMapObjectSpace&&o.enable(6),M.normalMapTangentSpace&&o.enable(7),M.clearcoat&&o.enable(8),M.iridescence&&o.enable(9),M.alphaTest&&o.enable(10),M.vertexColors&&o.enable(11),M.vertexAlphas&&o.enable(12),M.vertexUv1s&&o.enable(13),M.vertexUv2s&&o.enable(14),M.vertexUv3s&&o.enable(15),M.vertexTangents&&o.enable(16),M.anisotropy&&o.enable(17),M.alphaHash&&o.enable(18),M.batching&&o.enable(19),M.dispersion&&o.enable(20),M.batchingColor&&o.enable(21),v.push(o.mask),o.disableAll(),M.fog&&o.enable(0),M.useFog&&o.enable(1),M.flatShading&&o.enable(2),M.logarithmicDepthBuffer&&o.enable(3),M.reverseDepthBuffer&&o.enable(4),M.skinning&&o.enable(5),M.morphTargets&&o.enable(6),M.morphNormals&&o.enable(7),M.morphColors&&o.enable(8),M.premultipliedAlpha&&o.enable(9),M.shadowMapEnabled&&o.enable(10),M.doubleSided&&o.enable(11),M.flipSided&&o.enable(12),M.useDepthPacking&&o.enable(13),M.dithering&&o.enable(14),M.transmission&&o.enable(15),M.sheen&&o.enable(16),M.opaque&&o.enable(17),M.pointsUvs&&o.enable(18),M.decodeVideoTexture&&o.enable(19),M.decodeVideoTextureEmissive&&o.enable(20),M.alphaToCoverage&&o.enable(21),v.push(o.mask)}function b(v){let M=g[v.type],T;if(M){let U=Fn[M];T=Gp.clone(U.uniforms)}else T=v.uniforms;return T}function L(v,M){let T;for(let U=0,I=h.length;U<I;U++){let F=h[U];if(F.cacheKey===M){T=F,++T.usedTimes;break}}return T===void 0&&(T=new Qx(n,M,v,r),h.push(T)),T}function A(v){if(--v.usedTimes===0){let M=h.indexOf(v);h[M]=h[h.length-1],h.pop(),v.destroy()}}function R(v){l.remove(v)}function E(){l.dispose()}return{getParameters:f,getProgramCacheKey:u,getUniforms:b,acquireProgram:L,releaseProgram:A,releaseShaderCache:R,programs:h,dispose:E}}function n_(){let n=new WeakMap;function t(a){return n.has(a)}function e(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function s(a,o,l){n.get(a)[o]=l}function r(){n=new WeakMap}return{has:t,get:e,remove:i,update:s,dispose:r}}function i_(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.material.id!==t.material.id?n.material.id-t.material.id:n.z!==t.z?n.z-t.z:n.id-t.id}function bu(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.z!==t.z?t.z-n.z:n.id-t.id}function Mu(){let n=[],t=0,e=[],i=[],s=[];function r(){t=0,e.length=0,i.length=0,s.length=0}function a(m,p,d,g,x,f){let u=n[t];return u===void 0?(u={id:m.id,object:m,geometry:p,material:d,groupOrder:g,renderOrder:m.renderOrder,z:x,group:f},n[t]=u):(u.id=m.id,u.object=m,u.geometry=p,u.material=d,u.groupOrder=g,u.renderOrder=m.renderOrder,u.z=x,u.group=f),t++,u}function o(m,p,d,g,x,f){let u=a(m,p,d,g,x,f);d.transmission>0?i.push(u):d.transparent===!0?s.push(u):e.push(u)}function l(m,p,d,g,x,f){let u=a(m,p,d,g,x,f);d.transmission>0?i.unshift(u):d.transparent===!0?s.unshift(u):e.unshift(u)}function c(m,p){e.length>1&&e.sort(m||i_),i.length>1&&i.sort(p||bu),s.length>1&&s.sort(p||bu)}function h(){for(let m=t,p=n.length;m<p;m++){let d=n[m];if(d.id===null)break;d.id=null,d.object=null,d.geometry=null,d.material=null,d.group=null}}return{opaque:e,transmissive:i,transparent:s,init:r,push:o,unshift:l,finish:h,sort:c}}function s_(){let n=new WeakMap;function t(i,s){let r=n.get(i),a;return r===void 0?(a=new Mu,n.set(i,[a])):s>=r.length?(a=new Mu,r.push(a)):a=r[s],a}function e(){n=new WeakMap}return{get:t,dispose:e}}function r_(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new N,color:new Jt};break;case"SpotLight":e={position:new N,direction:new N,color:new Jt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new N,color:new Jt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new N,skyColor:new Jt,groundColor:new Jt};break;case"RectAreaLight":e={color:new Jt,position:new N,halfWidth:new N,halfHeight:new N};break}return n[t.id]=e,e}}}function o_(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ht};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ht};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ht,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[t.id]=e,e}}}var a_=0;function l_(n,t){return(t.castShadow?2:0)-(n.castShadow?2:0)+(t.map?1:0)-(n.map?1:0)}function c_(n){let t=new r_,e=o_(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new N);let s=new N,r=new fe,a=new fe;function o(c){let h=0,m=0,p=0;for(let v=0;v<9;v++)i.probe[v].set(0,0,0);let d=0,g=0,x=0,f=0,u=0,y=0,_=0,b=0,L=0,A=0,R=0;c.sort(l_);for(let v=0,M=c.length;v<M;v++){let T=c[v],U=T.color,I=T.intensity,F=T.distance,D=T.shadow&&T.shadow.map?T.shadow.map.texture:null;if(T.isAmbientLight)h+=U.r*I,m+=U.g*I,p+=U.b*I;else if(T.isLightProbe){for(let z=0;z<9;z++)i.probe[z].addScaledVector(T.sh.coefficients[z],I);R++}else if(T.isDirectionalLight){let z=t.get(T);if(z.color.copy(T.color).multiplyScalar(T.intensity),T.castShadow){let $=T.shadow,O=e.get(T);O.shadowIntensity=$.intensity,O.shadowBias=$.bias,O.shadowNormalBias=$.normalBias,O.shadowRadius=$.radius,O.shadowMapSize=$.mapSize,i.directionalShadow[d]=O,i.directionalShadowMap[d]=D,i.directionalShadowMatrix[d]=T.shadow.matrix,y++}i.directional[d]=z,d++}else if(T.isSpotLight){let z=t.get(T);z.position.setFromMatrixPosition(T.matrixWorld),z.color.copy(U).multiplyScalar(I),z.distance=F,z.coneCos=Math.cos(T.angle),z.penumbraCos=Math.cos(T.angle*(1-T.penumbra)),z.decay=T.decay,i.spot[x]=z;let $=T.shadow;if(T.map&&(i.spotLightMap[L]=T.map,L++,$.updateMatrices(T),T.castShadow&&A++),i.spotLightMatrix[x]=$.matrix,T.castShadow){let O=e.get(T);O.shadowIntensity=$.intensity,O.shadowBias=$.bias,O.shadowNormalBias=$.normalBias,O.shadowRadius=$.radius,O.shadowMapSize=$.mapSize,i.spotShadow[x]=O,i.spotShadowMap[x]=D,b++}x++}else if(T.isRectAreaLight){let z=t.get(T);z.color.copy(U).multiplyScalar(I),z.halfWidth.set(T.width*.5,0,0),z.halfHeight.set(0,T.height*.5,0),i.rectArea[f]=z,f++}else if(T.isPointLight){let z=t.get(T);if(z.color.copy(T.color).multiplyScalar(T.intensity),z.distance=T.distance,z.decay=T.decay,T.castShadow){let $=T.shadow,O=e.get(T);O.shadowIntensity=$.intensity,O.shadowBias=$.bias,O.shadowNormalBias=$.normalBias,O.shadowRadius=$.radius,O.shadowMapSize=$.mapSize,O.shadowCameraNear=$.camera.near,O.shadowCameraFar=$.camera.far,i.pointShadow[g]=O,i.pointShadowMap[g]=D,i.pointShadowMatrix[g]=T.shadow.matrix,_++}i.point[g]=z,g++}else if(T.isHemisphereLight){let z=t.get(T);z.skyColor.copy(T.color).multiplyScalar(I),z.groundColor.copy(T.groundColor).multiplyScalar(I),i.hemi[u]=z,u++}}f>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=yt.LTC_FLOAT_1,i.rectAreaLTC2=yt.LTC_FLOAT_2):(i.rectAreaLTC1=yt.LTC_HALF_1,i.rectAreaLTC2=yt.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=m,i.ambient[2]=p;let E=i.hash;(E.directionalLength!==d||E.pointLength!==g||E.spotLength!==x||E.rectAreaLength!==f||E.hemiLength!==u||E.numDirectionalShadows!==y||E.numPointShadows!==_||E.numSpotShadows!==b||E.numSpotMaps!==L||E.numLightProbes!==R)&&(i.directional.length=d,i.spot.length=x,i.rectArea.length=f,i.point.length=g,i.hemi.length=u,i.directionalShadow.length=y,i.directionalShadowMap.length=y,i.pointShadow.length=_,i.pointShadowMap.length=_,i.spotShadow.length=b,i.spotShadowMap.length=b,i.directionalShadowMatrix.length=y,i.pointShadowMatrix.length=_,i.spotLightMatrix.length=b+L-A,i.spotLightMap.length=L,i.numSpotLightShadowsWithMaps=A,i.numLightProbes=R,E.directionalLength=d,E.pointLength=g,E.spotLength=x,E.rectAreaLength=f,E.hemiLength=u,E.numDirectionalShadows=y,E.numPointShadows=_,E.numSpotShadows=b,E.numSpotMaps=L,E.numLightProbes=R,i.version=a_++)}function l(c,h){let m=0,p=0,d=0,g=0,x=0,f=h.matrixWorldInverse;for(let u=0,y=c.length;u<y;u++){let _=c[u];if(_.isDirectionalLight){let b=i.directional[m];b.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(f),m++}else if(_.isSpotLight){let b=i.spot[d];b.position.setFromMatrixPosition(_.matrixWorld),b.position.applyMatrix4(f),b.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(f),d++}else if(_.isRectAreaLight){let b=i.rectArea[g];b.position.setFromMatrixPosition(_.matrixWorld),b.position.applyMatrix4(f),a.identity(),r.copy(_.matrixWorld),r.premultiply(f),a.extractRotation(r),b.halfWidth.set(_.width*.5,0,0),b.halfHeight.set(0,_.height*.5,0),b.halfWidth.applyMatrix4(a),b.halfHeight.applyMatrix4(a),g++}else if(_.isPointLight){let b=i.point[p];b.position.setFromMatrixPosition(_.matrixWorld),b.position.applyMatrix4(f),p++}else if(_.isHemisphereLight){let b=i.hemi[x];b.direction.setFromMatrixPosition(_.matrixWorld),b.direction.transformDirection(f),x++}}}return{setup:o,setupView:l,state:i}}function Su(n){let t=new c_(n),e=[],i=[];function s(h){c.camera=h,e.length=0,i.length=0}function r(h){e.push(h)}function a(h){i.push(h)}function o(){t.setup(e)}function l(h){t.setupView(e,h)}let c={lightsArray:e,shadowsArray:i,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function h_(n){let t=new WeakMap;function e(s,r=0){let a=t.get(s),o;return a===void 0?(o=new Su(n),t.set(s,[o])):r>=a.length?(o=new Su(n),a.push(o)):o=a[r],o}function i(){t=new WeakMap}return{get:e,dispose:i}}var tc=class extends ii{static get type(){return"MeshDepthMaterial"}constructor(t){super(),this.isMeshDepthMaterial=!0,this.depthPacking=np,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},ec=class extends ii{static get type(){return"MeshDistanceMaterial"}constructor(t){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}},u_=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,d_=`uniform sampler2D shadow_pass;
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
}`;function f_(n,t,e){let i=new mr,s=new Ht,r=new Ht,a=new de,o=new tc({depthPacking:ip}),l=new ec,c={},h=e.maxTextureSize,m={[yi]:nn,[nn]:yi,[un]:un},p=new Bn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ht},radius:{value:4}},vertexShader:u_,fragmentShader:d_}),d=p.clone();d.defines.HORIZONTAL_PASS=1;let g=new qe;g.setAttribute("position",new Ye(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new Ne(g,p),f=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Fu;let u=this.type;this.render=function(A,R,E){if(f.enabled===!1||f.autoUpdate===!1&&f.needsUpdate===!1||A.length===0)return;let v=n.getRenderTarget(),M=n.getActiveCubeFace(),T=n.getActiveMipmapLevel(),U=n.state;U.setBlending(_i),U.buffers.color.setClear(1,1,1,1),U.buffers.depth.setTest(!0),U.setScissorTest(!1);let I=u!==qn&&this.type===qn,F=u===qn&&this.type!==qn;for(let D=0,z=A.length;D<z;D++){let $=A[D],O=$.shadow;if(O===void 0){console.warn("THREE.WebGLShadowMap:",$,"has no shadow.");continue}if(O.autoUpdate===!1&&O.needsUpdate===!1)continue;s.copy(O.mapSize);let q=O.getFrameExtents();if(s.multiply(q),r.copy(O.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/q.x),s.x=r.x*q.x,O.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/q.y),s.y=r.y*q.y,O.mapSize.y=r.y)),O.map===null||I===!0||F===!0){let rt=this.type!==qn?{minFilter:An,magFilter:An}:{};O.map!==null&&O.map.dispose(),O.map=new ni(s.x,s.y,rt),O.map.texture.name=$.name+".shadowMap",O.camera.updateProjectionMatrix()}n.setRenderTarget(O.map),n.clear();let ot=O.getViewportCount();for(let rt=0;rt<ot;rt++){let nt=O.getViewport(rt);a.set(r.x*nt.x,r.y*nt.y,r.x*nt.z,r.y*nt.w),U.viewport(a),O.updateMatrices($,rt),i=O.getFrustum(),b(R,E,O.camera,$,this.type)}O.isPointLightShadow!==!0&&this.type===qn&&y(O,E),O.needsUpdate=!1}u=this.type,f.needsUpdate=!1,n.setRenderTarget(v,M,T)};function y(A,R){let E=t.update(x);p.defines.VSM_SAMPLES!==A.blurSamples&&(p.defines.VSM_SAMPLES=A.blurSamples,d.defines.VSM_SAMPLES=A.blurSamples,p.needsUpdate=!0,d.needsUpdate=!0),A.mapPass===null&&(A.mapPass=new ni(s.x,s.y)),p.uniforms.shadow_pass.value=A.map.texture,p.uniforms.resolution.value=A.mapSize,p.uniforms.radius.value=A.radius,n.setRenderTarget(A.mapPass),n.clear(),n.renderBufferDirect(R,null,E,p,x,null),d.uniforms.shadow_pass.value=A.mapPass.texture,d.uniforms.resolution.value=A.mapSize,d.uniforms.radius.value=A.radius,n.setRenderTarget(A.map),n.clear(),n.renderBufferDirect(R,null,E,d,x,null)}function _(A,R,E,v){let M=null,T=E.isPointLight===!0?A.customDistanceMaterial:A.customDepthMaterial;if(T!==void 0)M=T;else if(M=E.isPointLight===!0?l:o,n.localClippingEnabled&&R.clipShadows===!0&&Array.isArray(R.clippingPlanes)&&R.clippingPlanes.length!==0||R.displacementMap&&R.displacementScale!==0||R.alphaMap&&R.alphaTest>0||R.map&&R.alphaTest>0){let U=M.uuid,I=R.uuid,F=c[U];F===void 0&&(F={},c[U]=F);let D=F[I];D===void 0&&(D=M.clone(),F[I]=D,R.addEventListener("dispose",L)),M=D}if(M.visible=R.visible,M.wireframe=R.wireframe,v===qn?M.side=R.shadowSide!==null?R.shadowSide:R.side:M.side=R.shadowSide!==null?R.shadowSide:m[R.side],M.alphaMap=R.alphaMap,M.alphaTest=R.alphaTest,M.map=R.map,M.clipShadows=R.clipShadows,M.clippingPlanes=R.clippingPlanes,M.clipIntersection=R.clipIntersection,M.displacementMap=R.displacementMap,M.displacementScale=R.displacementScale,M.displacementBias=R.displacementBias,M.wireframeLinewidth=R.wireframeLinewidth,M.linewidth=R.linewidth,E.isPointLight===!0&&M.isMeshDistanceMaterial===!0){let U=n.properties.get(M);U.light=E}return M}function b(A,R,E,v,M){if(A.visible===!1)return;if(A.layers.test(R.layers)&&(A.isMesh||A.isLine||A.isPoints)&&(A.castShadow||A.receiveShadow&&M===qn)&&(!A.frustumCulled||i.intersectsObject(A))){A.modelViewMatrix.multiplyMatrices(E.matrixWorldInverse,A.matrixWorld);let I=t.update(A),F=A.material;if(Array.isArray(F)){let D=I.groups;for(let z=0,$=D.length;z<$;z++){let O=D[z],q=F[O.materialIndex];if(q&&q.visible){let ot=_(A,q,v,M);A.onBeforeShadow(n,A,R,E,I,ot,O),n.renderBufferDirect(E,null,I,ot,A,O),A.onAfterShadow(n,A,R,E,I,ot,O)}}}else if(F.visible){let D=_(A,F,v,M);A.onBeforeShadow(n,A,R,E,I,D,null),n.renderBufferDirect(E,null,I,D,A,null),A.onAfterShadow(n,A,R,E,I,D,null)}}let U=A.children;for(let I=0,F=U.length;I<F;I++)b(U[I],R,E,v,M)}function L(A){A.target.removeEventListener("dispose",L);for(let E in c){let v=c[E],M=A.target.uuid;M in v&&(v[M].dispose(),delete v[M])}}}var p_={[rl]:ol,[al]:hl,[ll]:ul,[Es]:cl,[ol]:rl,[hl]:al,[ul]:ll,[cl]:Es};function m_(n,t){function e(){let k=!1,vt=new de,j=null,tt=new de(0,0,0,0);return{setMask:function(pt){j!==pt&&!k&&(n.colorMask(pt,pt,pt,pt),j=pt)},setLocked:function(pt){k=pt},setClear:function(pt,ut,$t,ge,Ie){Ie===!0&&(pt*=ge,ut*=ge,$t*=ge),vt.set(pt,ut,$t,ge),tt.equals(vt)===!1&&(n.clearColor(pt,ut,$t,ge),tt.copy(vt))},reset:function(){k=!1,j=null,tt.set(-1,0,0,0)}}}function i(){let k=!1,vt=!1,j=null,tt=null,pt=null;return{setReversed:function(ut){if(vt!==ut){let $t=t.get("EXT_clip_control");vt?$t.clipControlEXT($t.LOWER_LEFT_EXT,$t.ZERO_TO_ONE_EXT):$t.clipControlEXT($t.LOWER_LEFT_EXT,$t.NEGATIVE_ONE_TO_ONE_EXT);let ge=pt;pt=null,this.setClear(ge)}vt=ut},getReversed:function(){return vt},setTest:function(ut){ut?V(n.DEPTH_TEST):st(n.DEPTH_TEST)},setMask:function(ut){j!==ut&&!k&&(n.depthMask(ut),j=ut)},setFunc:function(ut){if(vt&&(ut=p_[ut]),tt!==ut){switch(ut){case rl:n.depthFunc(n.NEVER);break;case ol:n.depthFunc(n.ALWAYS);break;case al:n.depthFunc(n.LESS);break;case Es:n.depthFunc(n.LEQUAL);break;case ll:n.depthFunc(n.EQUAL);break;case cl:n.depthFunc(n.GEQUAL);break;case hl:n.depthFunc(n.GREATER);break;case ul:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}tt=ut}},setLocked:function(ut){k=ut},setClear:function(ut){pt!==ut&&(vt&&(ut=1-ut),n.clearDepth(ut),pt=ut)},reset:function(){k=!1,j=null,tt=null,pt=null,vt=!1}}}function s(){let k=!1,vt=null,j=null,tt=null,pt=null,ut=null,$t=null,ge=null,Ie=null;return{setTest:function(ie){k||(ie?V(n.STENCIL_TEST):st(n.STENCIL_TEST))},setMask:function(ie){vt!==ie&&!k&&(n.stencilMask(ie),vt=ie)},setFunc:function(ie,Ke,pn){(j!==ie||tt!==Ke||pt!==pn)&&(n.stencilFunc(ie,Ke,pn),j=ie,tt=Ke,pt=pn)},setOp:function(ie,Ke,pn){(ut!==ie||$t!==Ke||ge!==pn)&&(n.stencilOp(ie,Ke,pn),ut=ie,$t=Ke,ge=pn)},setLocked:function(ie){k=ie},setClear:function(ie){Ie!==ie&&(n.clearStencil(ie),Ie=ie)},reset:function(){k=!1,vt=null,j=null,tt=null,pt=null,ut=null,$t=null,ge=null,Ie=null}}}let r=new e,a=new i,o=new s,l=new WeakMap,c=new WeakMap,h={},m={},p=new WeakMap,d=[],g=null,x=!1,f=null,u=null,y=null,_=null,b=null,L=null,A=null,R=new Jt(0,0,0),E=0,v=!1,M=null,T=null,U=null,I=null,F=null,D=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),z=!1,$=0,O=n.getParameter(n.VERSION);O.indexOf("WebGL")!==-1?($=parseFloat(/^WebGL (\d)/.exec(O)[1]),z=$>=1):O.indexOf("OpenGL ES")!==-1&&($=parseFloat(/^OpenGL ES (\d)/.exec(O)[1]),z=$>=2);let q=null,ot={},rt=n.getParameter(n.SCISSOR_BOX),nt=n.getParameter(n.VIEWPORT),Bt=new de().fromArray(rt),Y=new de().fromArray(nt);function Q(k,vt,j,tt){let pt=new Uint8Array(4),ut=n.createTexture();n.bindTexture(k,ut),n.texParameteri(k,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(k,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let $t=0;$t<j;$t++)k===n.TEXTURE_3D||k===n.TEXTURE_2D_ARRAY?n.texImage3D(vt,0,n.RGBA,1,1,tt,0,n.RGBA,n.UNSIGNED_BYTE,pt):n.texImage2D(vt+$t,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,pt);return ut}let lt={};lt[n.TEXTURE_2D]=Q(n.TEXTURE_2D,n.TEXTURE_2D,1),lt[n.TEXTURE_CUBE_MAP]=Q(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),lt[n.TEXTURE_2D_ARRAY]=Q(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),lt[n.TEXTURE_3D]=Q(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),V(n.DEPTH_TEST),a.setFunc(Es),ft(!1),_t(Eh),V(n.CULL_FACE),P(_i);function V(k){h[k]!==!0&&(n.enable(k),h[k]=!0)}function st(k){h[k]!==!1&&(n.disable(k),h[k]=!1)}function dt(k,vt){return m[k]!==vt?(n.bindFramebuffer(k,vt),m[k]=vt,k===n.DRAW_FRAMEBUFFER&&(m[n.FRAMEBUFFER]=vt),k===n.FRAMEBUFFER&&(m[n.DRAW_FRAMEBUFFER]=vt),!0):!1}function wt(k,vt){let j=d,tt=!1;if(k){j=p.get(vt),j===void 0&&(j=[],p.set(vt,j));let pt=k.textures;if(j.length!==pt.length||j[0]!==n.COLOR_ATTACHMENT0){for(let ut=0,$t=pt.length;ut<$t;ut++)j[ut]=n.COLOR_ATTACHMENT0+ut;j.length=pt.length,tt=!0}}else j[0]!==n.BACK&&(j[0]=n.BACK,tt=!0);tt&&n.drawBuffers(j)}function Et(k){return g!==k?(n.useProgram(k),g=k,!0):!1}let Rt={[Fi]:n.FUNC_ADD,[Pf]:n.FUNC_SUBTRACT,[Lf]:n.FUNC_REVERSE_SUBTRACT};Rt[If]=n.MIN,Rt[Df]=n.MAX;let Pt={[Uf]:n.ZERO,[Nf]:n.ONE,[Ff]:n.SRC_COLOR,[il]:n.SRC_ALPHA,[Vf]:n.SRC_ALPHA_SATURATE,[zf]:n.DST_COLOR,[Of]:n.DST_ALPHA,[kf]:n.ONE_MINUS_SRC_COLOR,[sl]:n.ONE_MINUS_SRC_ALPHA,[Hf]:n.ONE_MINUS_DST_COLOR,[Bf]:n.ONE_MINUS_DST_ALPHA,[$f]:n.CONSTANT_COLOR,[Wf]:n.ONE_MINUS_CONSTANT_COLOR,[Gf]:n.CONSTANT_ALPHA,[Xf]:n.ONE_MINUS_CONSTANT_ALPHA};function P(k,vt,j,tt,pt,ut,$t,ge,Ie,ie){if(k===_i){x===!0&&(st(n.BLEND),x=!1);return}if(x===!1&&(V(n.BLEND),x=!0),k!==Rf){if(k!==f||ie!==v){if((u!==Fi||b!==Fi)&&(n.blendEquation(n.FUNC_ADD),u=Fi,b=Fi),ie)switch(k){case bs:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Ts:n.blendFunc(n.ONE,n.ONE);break;case Ah:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Ch:n.blendFuncSeparate(n.ZERO,n.SRC_COLOR,n.ZERO,n.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",k);break}else switch(k){case bs:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Ts:n.blendFunc(n.SRC_ALPHA,n.ONE);break;case Ah:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Ch:n.blendFunc(n.ZERO,n.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",k);break}y=null,_=null,L=null,A=null,R.set(0,0,0),E=0,f=k,v=ie}return}pt=pt||vt,ut=ut||j,$t=$t||tt,(vt!==u||pt!==b)&&(n.blendEquationSeparate(Rt[vt],Rt[pt]),u=vt,b=pt),(j!==y||tt!==_||ut!==L||$t!==A)&&(n.blendFuncSeparate(Pt[j],Pt[tt],Pt[ut],Pt[$t]),y=j,_=tt,L=ut,A=$t),(ge.equals(R)===!1||Ie!==E)&&(n.blendColor(ge.r,ge.g,ge.b,Ie),R.copy(ge),E=Ie),f=k,v=!1}function At(k,vt){k.side===un?st(n.CULL_FACE):V(n.CULL_FACE);let j=k.side===nn;vt&&(j=!j),ft(j),k.blending===bs&&k.transparent===!1?P(_i):P(k.blending,k.blendEquation,k.blendSrc,k.blendDst,k.blendEquationAlpha,k.blendSrcAlpha,k.blendDstAlpha,k.blendColor,k.blendAlpha,k.premultipliedAlpha),a.setFunc(k.depthFunc),a.setTest(k.depthTest),a.setMask(k.depthWrite),r.setMask(k.colorWrite);let tt=k.stencilWrite;o.setTest(tt),tt&&(o.setMask(k.stencilWriteMask),o.setFunc(k.stencilFunc,k.stencilRef,k.stencilFuncMask),o.setOp(k.stencilFail,k.stencilZFail,k.stencilZPass)),Nt(k.polygonOffset,k.polygonOffsetFactor,k.polygonOffsetUnits),k.alphaToCoverage===!0?V(n.SAMPLE_ALPHA_TO_COVERAGE):st(n.SAMPLE_ALPHA_TO_COVERAGE)}function ft(k){M!==k&&(k?n.frontFace(n.CW):n.frontFace(n.CCW),M=k)}function _t(k){k!==Af?(V(n.CULL_FACE),k!==T&&(k===Eh?n.cullFace(n.BACK):k===Cf?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):st(n.CULL_FACE),T=k}function at(k){k!==U&&(z&&n.lineWidth(k),U=k)}function Nt(k,vt,j){k?(V(n.POLYGON_OFFSET_FILL),(I!==vt||F!==j)&&(n.polygonOffset(vt,j),I=vt,F=j)):st(n.POLYGON_OFFSET_FILL)}function Tt(k){k?V(n.SCISSOR_TEST):st(n.SCISSOR_TEST)}function C(k){k===void 0&&(k=n.TEXTURE0+D-1),q!==k&&(n.activeTexture(k),q=k)}function S(k,vt,j){j===void 0&&(q===null?j=n.TEXTURE0+D-1:j=q);let tt=ot[j];tt===void 0&&(tt={type:void 0,texture:void 0},ot[j]=tt),(tt.type!==k||tt.texture!==vt)&&(q!==j&&(n.activeTexture(j),q=j),n.bindTexture(k,vt||lt[k]),tt.type=k,tt.texture=vt)}function W(){let k=ot[q];k!==void 0&&k.type!==void 0&&(n.bindTexture(k.type,null),k.type=void 0,k.texture=void 0)}function J(){try{n.compressedTexImage2D.apply(n,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function et(){try{n.compressedTexImage3D.apply(n,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function K(){try{n.texSubImage2D.apply(n,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function Ct(){try{n.texSubImage3D.apply(n,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function xt(){try{n.compressedTexSubImage2D.apply(n,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function bt(){try{n.compressedTexSubImage3D.apply(n,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function Gt(){try{n.texStorage2D.apply(n,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function it(){try{n.texStorage3D.apply(n,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function gt(){try{n.texImage2D.apply(n,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function Ft(){try{n.texImage3D.apply(n,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function kt(k){Bt.equals(k)===!1&&(n.scissor(k.x,k.y,k.z,k.w),Bt.copy(k))}function St(k){Y.equals(k)===!1&&(n.viewport(k.x,k.y,k.z,k.w),Y.copy(k))}function Xt(k,vt){let j=c.get(vt);j===void 0&&(j=new WeakMap,c.set(vt,j));let tt=j.get(k);tt===void 0&&(tt=n.getUniformBlockIndex(vt,k.name),j.set(k,tt))}function Vt(k,vt){let tt=c.get(vt).get(k);l.get(vt)!==tt&&(n.uniformBlockBinding(vt,tt,k.__bindingPointIndex),l.set(vt,tt))}function ee(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),h={},q=null,ot={},m={},p=new WeakMap,d=[],g=null,x=!1,f=null,u=null,y=null,_=null,b=null,L=null,A=null,R=new Jt(0,0,0),E=0,v=!1,M=null,T=null,U=null,I=null,F=null,Bt.set(0,0,n.canvas.width,n.canvas.height),Y.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:V,disable:st,bindFramebuffer:dt,drawBuffers:wt,useProgram:Et,setBlending:P,setMaterial:At,setFlipSided:ft,setCullFace:_t,setLineWidth:at,setPolygonOffset:Nt,setScissorTest:Tt,activeTexture:C,bindTexture:S,unbindTexture:W,compressedTexImage2D:J,compressedTexImage3D:et,texImage2D:gt,texImage3D:Ft,updateUBOMapping:Xt,uniformBlockBinding:Vt,texStorage2D:Gt,texStorage3D:it,texSubImage2D:K,texSubImage3D:Ct,compressedTexSubImage2D:xt,compressedTexSubImage3D:bt,scissor:kt,viewport:St,reset:ee}}function wu(n,t,e,i){let s=g_(i);switch(e){case Vu:return n*t;case Wu:return n*t;case Gu:return n*t*2;case Xu:return n*t/s.components*s.byteLength;case Tc:return n*t/s.components*s.byteLength;case Zu:return n*t*2/s.components*s.byteLength;case Ec:return n*t*2/s.components*s.byteLength;case $u:return n*t*3/s.components*s.byteLength;case En:return n*t*4/s.components*s.byteLength;case Ac:return n*t*4/s.components*s.byteLength;case mo:case go:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case xo:case _o:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case gl:case _l:return Math.max(n,16)*Math.max(t,8)/4;case ml:case xl:return Math.max(n,8)*Math.max(t,8)/2;case vl:case yl:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case bl:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Ml:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Sl:return Math.floor((n+4)/5)*Math.floor((t+3)/4)*16;case wl:return Math.floor((n+4)/5)*Math.floor((t+4)/5)*16;case Tl:return Math.floor((n+5)/6)*Math.floor((t+4)/5)*16;case El:return Math.floor((n+5)/6)*Math.floor((t+5)/6)*16;case Al:return Math.floor((n+7)/8)*Math.floor((t+4)/5)*16;case Cl:return Math.floor((n+7)/8)*Math.floor((t+5)/6)*16;case Rl:return Math.floor((n+7)/8)*Math.floor((t+7)/8)*16;case Pl:return Math.floor((n+9)/10)*Math.floor((t+4)/5)*16;case Ll:return Math.floor((n+9)/10)*Math.floor((t+5)/6)*16;case Il:return Math.floor((n+9)/10)*Math.floor((t+7)/8)*16;case Dl:return Math.floor((n+9)/10)*Math.floor((t+9)/10)*16;case Ul:return Math.floor((n+11)/12)*Math.floor((t+9)/10)*16;case Nl:return Math.floor((n+11)/12)*Math.floor((t+11)/12)*16;case vo:case Fl:case kl:return Math.ceil(n/4)*Math.ceil(t/4)*16;case Yu:case Ol:return Math.ceil(n/4)*Math.ceil(t/4)*8;case Bl:case zl:return Math.ceil(n/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function g_(n){switch(n){case ti:case Bu:return{byteLength:1,components:1};case dr:case zu:case vr:return{byteLength:2,components:1};case Sc:case wc:return{byteLength:2,components:4};case zi:case Mc:case jn:return{byteLength:4,components:1};case Hu:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}function x_(n,t,e,i,s,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Ht,h=new WeakMap,m,p=new WeakMap,d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(C,S){return d?new OffscreenCanvas(C,S):Mo("canvas")}function x(C,S,W){let J=1,et=Tt(C);if((et.width>W||et.height>W)&&(J=W/Math.max(et.width,et.height)),J<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){let K=Math.floor(J*et.width),Ct=Math.floor(J*et.height);m===void 0&&(m=g(K,Ct));let xt=S?g(K,Ct):m;return xt.width=K,xt.height=Ct,xt.getContext("2d").drawImage(C,0,0,K,Ct),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+et.width+"x"+et.height+") to ("+K+"x"+Ct+")."),xt}else return"data"in C&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+et.width+"x"+et.height+")."),C;return C}function f(C){return C.generateMipmaps}function u(C){n.generateMipmap(C)}function y(C){return C.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?n.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function _(C,S,W,J,et=!1){if(C!==null){if(n[C]!==void 0)return n[C];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let K=S;if(S===n.RED&&(W===n.FLOAT&&(K=n.R32F),W===n.HALF_FLOAT&&(K=n.R16F),W===n.UNSIGNED_BYTE&&(K=n.R8)),S===n.RED_INTEGER&&(W===n.UNSIGNED_BYTE&&(K=n.R8UI),W===n.UNSIGNED_SHORT&&(K=n.R16UI),W===n.UNSIGNED_INT&&(K=n.R32UI),W===n.BYTE&&(K=n.R8I),W===n.SHORT&&(K=n.R16I),W===n.INT&&(K=n.R32I)),S===n.RG&&(W===n.FLOAT&&(K=n.RG32F),W===n.HALF_FLOAT&&(K=n.RG16F),W===n.UNSIGNED_BYTE&&(K=n.RG8)),S===n.RG_INTEGER&&(W===n.UNSIGNED_BYTE&&(K=n.RG8UI),W===n.UNSIGNED_SHORT&&(K=n.RG16UI),W===n.UNSIGNED_INT&&(K=n.RG32UI),W===n.BYTE&&(K=n.RG8I),W===n.SHORT&&(K=n.RG16I),W===n.INT&&(K=n.RG32I)),S===n.RGB_INTEGER&&(W===n.UNSIGNED_BYTE&&(K=n.RGB8UI),W===n.UNSIGNED_SHORT&&(K=n.RGB16UI),W===n.UNSIGNED_INT&&(K=n.RGB32UI),W===n.BYTE&&(K=n.RGB8I),W===n.SHORT&&(K=n.RGB16I),W===n.INT&&(K=n.RGB32I)),S===n.RGBA_INTEGER&&(W===n.UNSIGNED_BYTE&&(K=n.RGBA8UI),W===n.UNSIGNED_SHORT&&(K=n.RGBA16UI),W===n.UNSIGNED_INT&&(K=n.RGBA32UI),W===n.BYTE&&(K=n.RGBA8I),W===n.SHORT&&(K=n.RGBA16I),W===n.INT&&(K=n.RGBA32I)),S===n.RGB&&W===n.UNSIGNED_INT_5_9_9_9_REV&&(K=n.RGB9_E5),S===n.RGBA){let Ct=et?Go:ne.getTransfer(J);W===n.FLOAT&&(K=n.RGBA32F),W===n.HALF_FLOAT&&(K=n.RGBA16F),W===n.UNSIGNED_BYTE&&(K=Ct===ue?n.SRGB8_ALPHA8:n.RGBA8),W===n.UNSIGNED_SHORT_4_4_4_4&&(K=n.RGBA4),W===n.UNSIGNED_SHORT_5_5_5_1&&(K=n.RGB5_A1)}return(K===n.R16F||K===n.R32F||K===n.RG16F||K===n.RG32F||K===n.RGBA16F||K===n.RGBA32F)&&t.get("EXT_color_buffer_float"),K}function b(C,S){let W;return C?S===null||S===zi||S===Ps?W=n.DEPTH24_STENCIL8:S===jn?W=n.DEPTH32F_STENCIL8:S===dr&&(W=n.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===zi||S===Ps?W=n.DEPTH_COMPONENT24:S===jn?W=n.DEPTH_COMPONENT32F:S===dr&&(W=n.DEPTH_COMPONENT16),W}function L(C,S){return f(C)===!0||C.isFramebufferTexture&&C.minFilter!==An&&C.minFilter!==kn?Math.log2(Math.max(S.width,S.height))+1:C.mipmaps!==void 0&&C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?S.mipmaps.length:1}function A(C){let S=C.target;S.removeEventListener("dispose",A),E(S),S.isVideoTexture&&h.delete(S)}function R(C){let S=C.target;S.removeEventListener("dispose",R),M(S)}function E(C){let S=i.get(C);if(S.__webglInit===void 0)return;let W=C.source,J=p.get(W);if(J){let et=J[S.__cacheKey];et.usedTimes--,et.usedTimes===0&&v(C),Object.keys(J).length===0&&p.delete(W)}i.remove(C)}function v(C){let S=i.get(C);n.deleteTexture(S.__webglTexture);let W=C.source,J=p.get(W);delete J[S.__cacheKey],a.memory.textures--}function M(C){let S=i.get(C);if(C.depthTexture&&(C.depthTexture.dispose(),i.remove(C.depthTexture)),C.isWebGLCubeRenderTarget)for(let J=0;J<6;J++){if(Array.isArray(S.__webglFramebuffer[J]))for(let et=0;et<S.__webglFramebuffer[J].length;et++)n.deleteFramebuffer(S.__webglFramebuffer[J][et]);else n.deleteFramebuffer(S.__webglFramebuffer[J]);S.__webglDepthbuffer&&n.deleteRenderbuffer(S.__webglDepthbuffer[J])}else{if(Array.isArray(S.__webglFramebuffer))for(let J=0;J<S.__webglFramebuffer.length;J++)n.deleteFramebuffer(S.__webglFramebuffer[J]);else n.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&n.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&n.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let J=0;J<S.__webglColorRenderbuffer.length;J++)S.__webglColorRenderbuffer[J]&&n.deleteRenderbuffer(S.__webglColorRenderbuffer[J]);S.__webglDepthRenderbuffer&&n.deleteRenderbuffer(S.__webglDepthRenderbuffer)}let W=C.textures;for(let J=0,et=W.length;J<et;J++){let K=i.get(W[J]);K.__webglTexture&&(n.deleteTexture(K.__webglTexture),a.memory.textures--),i.remove(W[J])}i.remove(C)}let T=0;function U(){T=0}function I(){let C=T;return C>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+C+" texture units while this GPU supports only "+s.maxTextures),T+=1,C}function F(C){let S=[];return S.push(C.wrapS),S.push(C.wrapT),S.push(C.wrapR||0),S.push(C.magFilter),S.push(C.minFilter),S.push(C.anisotropy),S.push(C.internalFormat),S.push(C.format),S.push(C.type),S.push(C.generateMipmaps),S.push(C.premultiplyAlpha),S.push(C.flipY),S.push(C.unpackAlignment),S.push(C.colorSpace),S.join()}function D(C,S){let W=i.get(C);if(C.isVideoTexture&&at(C),C.isRenderTargetTexture===!1&&C.version>0&&W.__version!==C.version){let J=C.image;if(J===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(J.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{Y(W,C,S);return}}e.bindTexture(n.TEXTURE_2D,W.__webglTexture,n.TEXTURE0+S)}function z(C,S){let W=i.get(C);if(C.version>0&&W.__version!==C.version){Y(W,C,S);return}e.bindTexture(n.TEXTURE_2D_ARRAY,W.__webglTexture,n.TEXTURE0+S)}function $(C,S){let W=i.get(C);if(C.version>0&&W.__version!==C.version){Y(W,C,S);return}e.bindTexture(n.TEXTURE_3D,W.__webglTexture,n.TEXTURE0+S)}function O(C,S){let W=i.get(C);if(C.version>0&&W.__version!==C.version){Q(W,C,S);return}e.bindTexture(n.TEXTURE_CUBE_MAP,W.__webglTexture,n.TEXTURE0+S)}let q={[Rs]:n.REPEAT,[Oi]:n.CLAMP_TO_EDGE,[pl]:n.MIRRORED_REPEAT},ot={[An]:n.NEAREST,[ep]:n.NEAREST_MIPMAP_NEAREST,[Hr]:n.NEAREST_MIPMAP_LINEAR,[kn]:n.LINEAR,[Ta]:n.LINEAR_MIPMAP_NEAREST,[Bi]:n.LINEAR_MIPMAP_LINEAR},rt={[rp]:n.NEVER,[up]:n.ALWAYS,[op]:n.LESS,[ju]:n.LEQUAL,[ap]:n.EQUAL,[hp]:n.GEQUAL,[lp]:n.GREATER,[cp]:n.NOTEQUAL};function nt(C,S){if(S.type===jn&&t.has("OES_texture_float_linear")===!1&&(S.magFilter===kn||S.magFilter===Ta||S.magFilter===Hr||S.magFilter===Bi||S.minFilter===kn||S.minFilter===Ta||S.minFilter===Hr||S.minFilter===Bi)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(C,n.TEXTURE_WRAP_S,q[S.wrapS]),n.texParameteri(C,n.TEXTURE_WRAP_T,q[S.wrapT]),(C===n.TEXTURE_3D||C===n.TEXTURE_2D_ARRAY)&&n.texParameteri(C,n.TEXTURE_WRAP_R,q[S.wrapR]),n.texParameteri(C,n.TEXTURE_MAG_FILTER,ot[S.magFilter]),n.texParameteri(C,n.TEXTURE_MIN_FILTER,ot[S.minFilter]),S.compareFunction&&(n.texParameteri(C,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(C,n.TEXTURE_COMPARE_FUNC,rt[S.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===An||S.minFilter!==Hr&&S.minFilter!==Bi||S.type===jn&&t.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||i.get(S).__currentAnisotropy){let W=t.get("EXT_texture_filter_anisotropic");n.texParameterf(C,W.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,s.getMaxAnisotropy())),i.get(S).__currentAnisotropy=S.anisotropy}}}function Bt(C,S){let W=!1;C.__webglInit===void 0&&(C.__webglInit=!0,S.addEventListener("dispose",A));let J=S.source,et=p.get(J);et===void 0&&(et={},p.set(J,et));let K=F(S);if(K!==C.__cacheKey){et[K]===void 0&&(et[K]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,W=!0),et[K].usedTimes++;let Ct=et[C.__cacheKey];Ct!==void 0&&(et[C.__cacheKey].usedTimes--,Ct.usedTimes===0&&v(S)),C.__cacheKey=K,C.__webglTexture=et[K].texture}return W}function Y(C,S,W){let J=n.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(J=n.TEXTURE_2D_ARRAY),S.isData3DTexture&&(J=n.TEXTURE_3D);let et=Bt(C,S),K=S.source;e.bindTexture(J,C.__webglTexture,n.TEXTURE0+W);let Ct=i.get(K);if(K.version!==Ct.__version||et===!0){e.activeTexture(n.TEXTURE0+W);let xt=ne.getPrimaries(ne.workingColorSpace),bt=S.colorSpace===gi?null:ne.getPrimaries(S.colorSpace),Gt=S.colorSpace===gi||xt===bt?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,S.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,S.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Gt);let it=x(S.image,!1,s.maxTextureSize);it=Nt(S,it);let gt=r.convert(S.format,S.colorSpace),Ft=r.convert(S.type),kt=_(S.internalFormat,gt,Ft,S.colorSpace,S.isVideoTexture);nt(J,S);let St,Xt=S.mipmaps,Vt=S.isVideoTexture!==!0,ee=Ct.__version===void 0||et===!0,k=K.dataReady,vt=L(S,it);if(S.isDepthTexture)kt=b(S.format===Ls,S.type),ee&&(Vt?e.texStorage2D(n.TEXTURE_2D,1,kt,it.width,it.height):e.texImage2D(n.TEXTURE_2D,0,kt,it.width,it.height,0,gt,Ft,null));else if(S.isDataTexture)if(Xt.length>0){Vt&&ee&&e.texStorage2D(n.TEXTURE_2D,vt,kt,Xt[0].width,Xt[0].height);for(let j=0,tt=Xt.length;j<tt;j++)St=Xt[j],Vt?k&&e.texSubImage2D(n.TEXTURE_2D,j,0,0,St.width,St.height,gt,Ft,St.data):e.texImage2D(n.TEXTURE_2D,j,kt,St.width,St.height,0,gt,Ft,St.data);S.generateMipmaps=!1}else Vt?(ee&&e.texStorage2D(n.TEXTURE_2D,vt,kt,it.width,it.height),k&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,it.width,it.height,gt,Ft,it.data)):e.texImage2D(n.TEXTURE_2D,0,kt,it.width,it.height,0,gt,Ft,it.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){Vt&&ee&&e.texStorage3D(n.TEXTURE_2D_ARRAY,vt,kt,Xt[0].width,Xt[0].height,it.depth);for(let j=0,tt=Xt.length;j<tt;j++)if(St=Xt[j],S.format!==En)if(gt!==null)if(Vt){if(k)if(S.layerUpdates.size>0){let pt=wu(St.width,St.height,S.format,S.type);for(let ut of S.layerUpdates){let $t=St.data.subarray(ut*pt/St.data.BYTES_PER_ELEMENT,(ut+1)*pt/St.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,j,0,0,ut,St.width,St.height,1,gt,$t)}S.clearLayerUpdates()}else e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,j,0,0,0,St.width,St.height,it.depth,gt,St.data)}else e.compressedTexImage3D(n.TEXTURE_2D_ARRAY,j,kt,St.width,St.height,it.depth,0,St.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Vt?k&&e.texSubImage3D(n.TEXTURE_2D_ARRAY,j,0,0,0,St.width,St.height,it.depth,gt,Ft,St.data):e.texImage3D(n.TEXTURE_2D_ARRAY,j,kt,St.width,St.height,it.depth,0,gt,Ft,St.data)}else{Vt&&ee&&e.texStorage2D(n.TEXTURE_2D,vt,kt,Xt[0].width,Xt[0].height);for(let j=0,tt=Xt.length;j<tt;j++)St=Xt[j],S.format!==En?gt!==null?Vt?k&&e.compressedTexSubImage2D(n.TEXTURE_2D,j,0,0,St.width,St.height,gt,St.data):e.compressedTexImage2D(n.TEXTURE_2D,j,kt,St.width,St.height,0,St.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Vt?k&&e.texSubImage2D(n.TEXTURE_2D,j,0,0,St.width,St.height,gt,Ft,St.data):e.texImage2D(n.TEXTURE_2D,j,kt,St.width,St.height,0,gt,Ft,St.data)}else if(S.isDataArrayTexture)if(Vt){if(ee&&e.texStorage3D(n.TEXTURE_2D_ARRAY,vt,kt,it.width,it.height,it.depth),k)if(S.layerUpdates.size>0){let j=wu(it.width,it.height,S.format,S.type);for(let tt of S.layerUpdates){let pt=it.data.subarray(tt*j/it.data.BYTES_PER_ELEMENT,(tt+1)*j/it.data.BYTES_PER_ELEMENT);e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,tt,it.width,it.height,1,gt,Ft,pt)}S.clearLayerUpdates()}else e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,it.width,it.height,it.depth,gt,Ft,it.data)}else e.texImage3D(n.TEXTURE_2D_ARRAY,0,kt,it.width,it.height,it.depth,0,gt,Ft,it.data);else if(S.isData3DTexture)Vt?(ee&&e.texStorage3D(n.TEXTURE_3D,vt,kt,it.width,it.height,it.depth),k&&e.texSubImage3D(n.TEXTURE_3D,0,0,0,0,it.width,it.height,it.depth,gt,Ft,it.data)):e.texImage3D(n.TEXTURE_3D,0,kt,it.width,it.height,it.depth,0,gt,Ft,it.data);else if(S.isFramebufferTexture){if(ee)if(Vt)e.texStorage2D(n.TEXTURE_2D,vt,kt,it.width,it.height);else{let j=it.width,tt=it.height;for(let pt=0;pt<vt;pt++)e.texImage2D(n.TEXTURE_2D,pt,kt,j,tt,0,gt,Ft,null),j>>=1,tt>>=1}}else if(Xt.length>0){if(Vt&&ee){let j=Tt(Xt[0]);e.texStorage2D(n.TEXTURE_2D,vt,kt,j.width,j.height)}for(let j=0,tt=Xt.length;j<tt;j++)St=Xt[j],Vt?k&&e.texSubImage2D(n.TEXTURE_2D,j,0,0,gt,Ft,St):e.texImage2D(n.TEXTURE_2D,j,kt,gt,Ft,St);S.generateMipmaps=!1}else if(Vt){if(ee){let j=Tt(it);e.texStorage2D(n.TEXTURE_2D,vt,kt,j.width,j.height)}k&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,gt,Ft,it)}else e.texImage2D(n.TEXTURE_2D,0,kt,gt,Ft,it);f(S)&&u(J),Ct.__version=K.version,S.onUpdate&&S.onUpdate(S)}C.__version=S.version}function Q(C,S,W){if(S.image.length!==6)return;let J=Bt(C,S),et=S.source;e.bindTexture(n.TEXTURE_CUBE_MAP,C.__webglTexture,n.TEXTURE0+W);let K=i.get(et);if(et.version!==K.__version||J===!0){e.activeTexture(n.TEXTURE0+W);let Ct=ne.getPrimaries(ne.workingColorSpace),xt=S.colorSpace===gi?null:ne.getPrimaries(S.colorSpace),bt=S.colorSpace===gi||Ct===xt?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,S.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,S.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,bt);let Gt=S.isCompressedTexture||S.image[0].isCompressedTexture,it=S.image[0]&&S.image[0].isDataTexture,gt=[];for(let tt=0;tt<6;tt++)!Gt&&!it?gt[tt]=x(S.image[tt],!0,s.maxCubemapSize):gt[tt]=it?S.image[tt].image:S.image[tt],gt[tt]=Nt(S,gt[tt]);let Ft=gt[0],kt=r.convert(S.format,S.colorSpace),St=r.convert(S.type),Xt=_(S.internalFormat,kt,St,S.colorSpace),Vt=S.isVideoTexture!==!0,ee=K.__version===void 0||J===!0,k=et.dataReady,vt=L(S,Ft);nt(n.TEXTURE_CUBE_MAP,S);let j;if(Gt){Vt&&ee&&e.texStorage2D(n.TEXTURE_CUBE_MAP,vt,Xt,Ft.width,Ft.height);for(let tt=0;tt<6;tt++){j=gt[tt].mipmaps;for(let pt=0;pt<j.length;pt++){let ut=j[pt];S.format!==En?kt!==null?Vt?k&&e.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,pt,0,0,ut.width,ut.height,kt,ut.data):e.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,pt,Xt,ut.width,ut.height,0,ut.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Vt?k&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,pt,0,0,ut.width,ut.height,kt,St,ut.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,pt,Xt,ut.width,ut.height,0,kt,St,ut.data)}}}else{if(j=S.mipmaps,Vt&&ee){j.length>0&&vt++;let tt=Tt(gt[0]);e.texStorage2D(n.TEXTURE_CUBE_MAP,vt,Xt,tt.width,tt.height)}for(let tt=0;tt<6;tt++)if(it){Vt?k&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,0,0,gt[tt].width,gt[tt].height,kt,St,gt[tt].data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,Xt,gt[tt].width,gt[tt].height,0,kt,St,gt[tt].data);for(let pt=0;pt<j.length;pt++){let $t=j[pt].image[tt].image;Vt?k&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,pt+1,0,0,$t.width,$t.height,kt,St,$t.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,pt+1,Xt,$t.width,$t.height,0,kt,St,$t.data)}}else{Vt?k&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,0,0,kt,St,gt[tt]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,Xt,kt,St,gt[tt]);for(let pt=0;pt<j.length;pt++){let ut=j[pt];Vt?k&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,pt+1,0,0,kt,St,ut.image[tt]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,pt+1,Xt,kt,St,ut.image[tt])}}}f(S)&&u(n.TEXTURE_CUBE_MAP),K.__version=et.version,S.onUpdate&&S.onUpdate(S)}C.__version=S.version}function lt(C,S,W,J,et,K){let Ct=r.convert(W.format,W.colorSpace),xt=r.convert(W.type),bt=_(W.internalFormat,Ct,xt,W.colorSpace),Gt=i.get(S),it=i.get(W);if(it.__renderTarget=S,!Gt.__hasExternalTextures){let gt=Math.max(1,S.width>>K),Ft=Math.max(1,S.height>>K);et===n.TEXTURE_3D||et===n.TEXTURE_2D_ARRAY?e.texImage3D(et,K,bt,gt,Ft,S.depth,0,Ct,xt,null):e.texImage2D(et,K,bt,gt,Ft,0,Ct,xt,null)}e.bindFramebuffer(n.FRAMEBUFFER,C),_t(S)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,J,et,it.__webglTexture,0,ft(S)):(et===n.TEXTURE_2D||et>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&et<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,J,et,it.__webglTexture,K),e.bindFramebuffer(n.FRAMEBUFFER,null)}function V(C,S,W){if(n.bindRenderbuffer(n.RENDERBUFFER,C),S.depthBuffer){let J=S.depthTexture,et=J&&J.isDepthTexture?J.type:null,K=b(S.stencilBuffer,et),Ct=S.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,xt=ft(S);_t(S)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,xt,K,S.width,S.height):W?n.renderbufferStorageMultisample(n.RENDERBUFFER,xt,K,S.width,S.height):n.renderbufferStorage(n.RENDERBUFFER,K,S.width,S.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,Ct,n.RENDERBUFFER,C)}else{let J=S.textures;for(let et=0;et<J.length;et++){let K=J[et],Ct=r.convert(K.format,K.colorSpace),xt=r.convert(K.type),bt=_(K.internalFormat,Ct,xt,K.colorSpace),Gt=ft(S);W&&_t(S)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,Gt,bt,S.width,S.height):_t(S)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Gt,bt,S.width,S.height):n.renderbufferStorage(n.RENDERBUFFER,bt,S.width,S.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function st(C,S){if(S&&S.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(n.FRAMEBUFFER,C),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let J=i.get(S.depthTexture);J.__renderTarget=S,(!J.__webglTexture||S.depthTexture.image.width!==S.width||S.depthTexture.image.height!==S.height)&&(S.depthTexture.image.width=S.width,S.depthTexture.image.height=S.height,S.depthTexture.needsUpdate=!0),D(S.depthTexture,0);let et=J.__webglTexture,K=ft(S);if(S.depthTexture.format===Ms)_t(S)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,et,0,K):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,et,0);else if(S.depthTexture.format===Ls)_t(S)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,et,0,K):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,et,0);else throw new Error("Unknown depthTexture format")}function dt(C){let S=i.get(C),W=C.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==C.depthTexture){let J=C.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),J){let et=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,J.removeEventListener("dispose",et)};J.addEventListener("dispose",et),S.__depthDisposeCallback=et}S.__boundDepthTexture=J}if(C.depthTexture&&!S.__autoAllocateDepthBuffer){if(W)throw new Error("target.depthTexture not supported in Cube render targets");st(S.__webglFramebuffer,C)}else if(W){S.__webglDepthbuffer=[];for(let J=0;J<6;J++)if(e.bindFramebuffer(n.FRAMEBUFFER,S.__webglFramebuffer[J]),S.__webglDepthbuffer[J]===void 0)S.__webglDepthbuffer[J]=n.createRenderbuffer(),V(S.__webglDepthbuffer[J],C,!1);else{let et=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,K=S.__webglDepthbuffer[J];n.bindRenderbuffer(n.RENDERBUFFER,K),n.framebufferRenderbuffer(n.FRAMEBUFFER,et,n.RENDERBUFFER,K)}}else if(e.bindFramebuffer(n.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=n.createRenderbuffer(),V(S.__webglDepthbuffer,C,!1);else{let J=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,et=S.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,et),n.framebufferRenderbuffer(n.FRAMEBUFFER,J,n.RENDERBUFFER,et)}e.bindFramebuffer(n.FRAMEBUFFER,null)}function wt(C,S,W){let J=i.get(C);S!==void 0&&lt(J.__webglFramebuffer,C,C.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),W!==void 0&&dt(C)}function Et(C){let S=C.texture,W=i.get(C),J=i.get(S);C.addEventListener("dispose",R);let et=C.textures,K=C.isWebGLCubeRenderTarget===!0,Ct=et.length>1;if(Ct||(J.__webglTexture===void 0&&(J.__webglTexture=n.createTexture()),J.__version=S.version,a.memory.textures++),K){W.__webglFramebuffer=[];for(let xt=0;xt<6;xt++)if(S.mipmaps&&S.mipmaps.length>0){W.__webglFramebuffer[xt]=[];for(let bt=0;bt<S.mipmaps.length;bt++)W.__webglFramebuffer[xt][bt]=n.createFramebuffer()}else W.__webglFramebuffer[xt]=n.createFramebuffer()}else{if(S.mipmaps&&S.mipmaps.length>0){W.__webglFramebuffer=[];for(let xt=0;xt<S.mipmaps.length;xt++)W.__webglFramebuffer[xt]=n.createFramebuffer()}else W.__webglFramebuffer=n.createFramebuffer();if(Ct)for(let xt=0,bt=et.length;xt<bt;xt++){let Gt=i.get(et[xt]);Gt.__webglTexture===void 0&&(Gt.__webglTexture=n.createTexture(),a.memory.textures++)}if(C.samples>0&&_t(C)===!1){W.__webglMultisampledFramebuffer=n.createFramebuffer(),W.__webglColorRenderbuffer=[],e.bindFramebuffer(n.FRAMEBUFFER,W.__webglMultisampledFramebuffer);for(let xt=0;xt<et.length;xt++){let bt=et[xt];W.__webglColorRenderbuffer[xt]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,W.__webglColorRenderbuffer[xt]);let Gt=r.convert(bt.format,bt.colorSpace),it=r.convert(bt.type),gt=_(bt.internalFormat,Gt,it,bt.colorSpace,C.isXRRenderTarget===!0),Ft=ft(C);n.renderbufferStorageMultisample(n.RENDERBUFFER,Ft,gt,C.width,C.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+xt,n.RENDERBUFFER,W.__webglColorRenderbuffer[xt])}n.bindRenderbuffer(n.RENDERBUFFER,null),C.depthBuffer&&(W.__webglDepthRenderbuffer=n.createRenderbuffer(),V(W.__webglDepthRenderbuffer,C,!0)),e.bindFramebuffer(n.FRAMEBUFFER,null)}}if(K){e.bindTexture(n.TEXTURE_CUBE_MAP,J.__webglTexture),nt(n.TEXTURE_CUBE_MAP,S);for(let xt=0;xt<6;xt++)if(S.mipmaps&&S.mipmaps.length>0)for(let bt=0;bt<S.mipmaps.length;bt++)lt(W.__webglFramebuffer[xt][bt],C,S,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+xt,bt);else lt(W.__webglFramebuffer[xt],C,S,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+xt,0);f(S)&&u(n.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(Ct){for(let xt=0,bt=et.length;xt<bt;xt++){let Gt=et[xt],it=i.get(Gt);e.bindTexture(n.TEXTURE_2D,it.__webglTexture),nt(n.TEXTURE_2D,Gt),lt(W.__webglFramebuffer,C,Gt,n.COLOR_ATTACHMENT0+xt,n.TEXTURE_2D,0),f(Gt)&&u(n.TEXTURE_2D)}e.unbindTexture()}else{let xt=n.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(xt=C.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(xt,J.__webglTexture),nt(xt,S),S.mipmaps&&S.mipmaps.length>0)for(let bt=0;bt<S.mipmaps.length;bt++)lt(W.__webglFramebuffer[bt],C,S,n.COLOR_ATTACHMENT0,xt,bt);else lt(W.__webglFramebuffer,C,S,n.COLOR_ATTACHMENT0,xt,0);f(S)&&u(xt),e.unbindTexture()}C.depthBuffer&&dt(C)}function Rt(C){let S=C.textures;for(let W=0,J=S.length;W<J;W++){let et=S[W];if(f(et)){let K=y(C),Ct=i.get(et).__webglTexture;e.bindTexture(K,Ct),u(K),e.unbindTexture()}}}let Pt=[],P=[];function At(C){if(C.samples>0){if(_t(C)===!1){let S=C.textures,W=C.width,J=C.height,et=n.COLOR_BUFFER_BIT,K=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Ct=i.get(C),xt=S.length>1;if(xt)for(let bt=0;bt<S.length;bt++)e.bindFramebuffer(n.FRAMEBUFFER,Ct.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+bt,n.RENDERBUFFER,null),e.bindFramebuffer(n.FRAMEBUFFER,Ct.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+bt,n.TEXTURE_2D,null,0);e.bindFramebuffer(n.READ_FRAMEBUFFER,Ct.__webglMultisampledFramebuffer),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ct.__webglFramebuffer);for(let bt=0;bt<S.length;bt++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(et|=n.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(et|=n.STENCIL_BUFFER_BIT)),xt){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,Ct.__webglColorRenderbuffer[bt]);let Gt=i.get(S[bt]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Gt,0)}n.blitFramebuffer(0,0,W,J,0,0,W,J,et,n.NEAREST),l===!0&&(Pt.length=0,P.length=0,Pt.push(n.COLOR_ATTACHMENT0+bt),C.depthBuffer&&C.resolveDepthBuffer===!1&&(Pt.push(K),P.push(K),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,P)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,Pt))}if(e.bindFramebuffer(n.READ_FRAMEBUFFER,null),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),xt)for(let bt=0;bt<S.length;bt++){e.bindFramebuffer(n.FRAMEBUFFER,Ct.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+bt,n.RENDERBUFFER,Ct.__webglColorRenderbuffer[bt]);let Gt=i.get(S[bt]).__webglTexture;e.bindFramebuffer(n.FRAMEBUFFER,Ct.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+bt,n.TEXTURE_2D,Gt,0)}e.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ct.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.resolveDepthBuffer===!1&&l){let S=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[S])}}}function ft(C){return Math.min(s.maxSamples,C.samples)}function _t(C){let S=i.get(C);return C.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function at(C){let S=a.render.frame;h.get(C)!==S&&(h.set(C,S),C.update())}function Nt(C,S){let W=C.colorSpace,J=C.format,et=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||W!==ks&&W!==gi&&(ne.getTransfer(W)===ue?(J!==En||et!==ti)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",W)),S}function Tt(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(c.width=C.naturalWidth||C.width,c.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(c.width=C.displayWidth,c.height=C.displayHeight):(c.width=C.width,c.height=C.height),c}this.allocateTextureUnit=I,this.resetTextureUnits=U,this.setTexture2D=D,this.setTexture2DArray=z,this.setTexture3D=$,this.setTextureCube=O,this.rebindTextures=wt,this.setupRenderTarget=Et,this.updateRenderTargetMipmap=Rt,this.updateMultisampleRenderTarget=At,this.setupDepthRenderbuffer=dt,this.setupFrameBufferTexture=lt,this.useMultisampledRTT=_t}function __(n,t){function e(i,s=gi){let r,a=ne.getTransfer(s);if(i===ti)return n.UNSIGNED_BYTE;if(i===Sc)return n.UNSIGNED_SHORT_4_4_4_4;if(i===wc)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Hu)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Bu)return n.BYTE;if(i===zu)return n.SHORT;if(i===dr)return n.UNSIGNED_SHORT;if(i===Mc)return n.INT;if(i===zi)return n.UNSIGNED_INT;if(i===jn)return n.FLOAT;if(i===vr)return n.HALF_FLOAT;if(i===Vu)return n.ALPHA;if(i===$u)return n.RGB;if(i===En)return n.RGBA;if(i===Wu)return n.LUMINANCE;if(i===Gu)return n.LUMINANCE_ALPHA;if(i===Ms)return n.DEPTH_COMPONENT;if(i===Ls)return n.DEPTH_STENCIL;if(i===Xu)return n.RED;if(i===Tc)return n.RED_INTEGER;if(i===Zu)return n.RG;if(i===Ec)return n.RG_INTEGER;if(i===Ac)return n.RGBA_INTEGER;if(i===mo||i===go||i===xo||i===_o)if(a===ue)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===mo)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===go)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===xo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===_o)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===mo)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===go)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===xo)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===_o)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===ml||i===gl||i===xl||i===_l)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===ml)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===gl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===xl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===_l)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===vl||i===yl||i===bl)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===vl||i===yl)return a===ue?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===bl)return a===ue?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===Ml||i===Sl||i===wl||i===Tl||i===El||i===Al||i===Cl||i===Rl||i===Pl||i===Ll||i===Il||i===Dl||i===Ul||i===Nl)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Ml)return a===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Sl)return a===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===wl)return a===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Tl)return a===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===El)return a===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Al)return a===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Cl)return a===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Rl)return a===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Pl)return a===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Ll)return a===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Il)return a===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Dl)return a===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Ul)return a===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Nl)return a===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===vo||i===Fl||i===kl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===vo)return a===ue?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Fl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===kl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Yu||i===Ol||i===Bl||i===zl)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===vo)return r.COMPRESSED_RED_RGTC1_EXT;if(i===Ol)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Bl)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===zl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Ps?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:e}}var nc=class extends Ve{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}},Ze=class extends Fe{constructor(){super(),this.isGroup=!0,this.type="Group"}},v_={type:"move"},ur=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ze,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ze,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new N,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new N),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ze,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new N,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new N),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let x of t.hand.values()){let f=e.getJointPose(x,i),u=this._getHandJoint(c,x);f!==null&&(u.matrix.fromArray(f.transform.matrix),u.matrix.decompose(u.position,u.rotation,u.scale),u.matrixWorldNeedsUpdate=!0,u.jointRadius=f.radius),u.visible=f!==null}let h=c.joints["index-finger-tip"],m=c.joints["thumb-tip"],p=h.position.distanceTo(m.position),d=.02,g=.005;c.inputState.pinching&&p>d+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&p<=d-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=e.getPose(t.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(v_)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let i=new Ze;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}},y_=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,b_=`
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

}`,ic=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,i){if(this.texture===null){let s=new dn,r=t.properties.get(s);r.__webglTexture=e.texture,(e.depthNear!=i.depthNear||e.depthFar!=i.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,i=new Bn({vertexShader:y_,fragmentShader:b_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Ne(new Mi(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},sc=class extends ei{constructor(t,e){super();let i=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,m=null,p=null,d=null,g=null,x=new ic,f=e.getContextAttributes(),u=null,y=null,_=[],b=[],L=new Ht,A=null,R=new Ve;R.viewport=new de;let E=new Ve;E.viewport=new de;let v=[R,E],M=new nc,T=null,U=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let Q=_[Y];return Q===void 0&&(Q=new ur,_[Y]=Q),Q.getTargetRaySpace()},this.getControllerGrip=function(Y){let Q=_[Y];return Q===void 0&&(Q=new ur,_[Y]=Q),Q.getGripSpace()},this.getHand=function(Y){let Q=_[Y];return Q===void 0&&(Q=new ur,_[Y]=Q),Q.getHandSpace()};function I(Y){let Q=b.indexOf(Y.inputSource);if(Q===-1)return;let lt=_[Q];lt!==void 0&&(lt.update(Y.inputSource,Y.frame,c||a),lt.dispatchEvent({type:Y.type,data:Y.inputSource}))}function F(){s.removeEventListener("select",I),s.removeEventListener("selectstart",I),s.removeEventListener("selectend",I),s.removeEventListener("squeeze",I),s.removeEventListener("squeezestart",I),s.removeEventListener("squeezeend",I),s.removeEventListener("end",F),s.removeEventListener("inputsourceschange",D);for(let Y=0;Y<_.length;Y++){let Q=b[Y];Q!==null&&(b[Y]=null,_[Y].disconnect(Q))}T=null,U=null,x.reset(),t.setRenderTarget(u),d=null,p=null,m=null,s=null,y=null,Bt.stop(),i.isPresenting=!1,t.setPixelRatio(A),t.setSize(L.width,L.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){o=Y,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Y){c=Y},this.getBaseLayer=function(){return p!==null?p:d},this.getBinding=function(){return m},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(Y){if(s=Y,s!==null){if(u=t.getRenderTarget(),s.addEventListener("select",I),s.addEventListener("selectstart",I),s.addEventListener("selectend",I),s.addEventListener("squeeze",I),s.addEventListener("squeezestart",I),s.addEventListener("squeezeend",I),s.addEventListener("end",F),s.addEventListener("inputsourceschange",D),f.xrCompatible!==!0&&await e.makeXRCompatible(),A=t.getPixelRatio(),t.getSize(L),s.renderState.layers===void 0){let Q={antialias:f.antialias,alpha:!0,depth:f.depth,stencil:f.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,e,Q),s.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),y=new ni(d.framebufferWidth,d.framebufferHeight,{format:En,type:ti,colorSpace:t.outputColorSpace,stencilBuffer:f.stencil})}else{let Q=null,lt=null,V=null;f.depth&&(V=f.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Q=f.stencil?Ls:Ms,lt=f.stencil?Ps:zi);let st={colorFormat:e.RGBA8,depthFormat:V,scaleFactor:r};m=new XRWebGLBinding(s,e),p=m.createProjectionLayer(st),s.updateRenderState({layers:[p]}),t.setPixelRatio(1),t.setSize(p.textureWidth,p.textureHeight,!1),y=new ni(p.textureWidth,p.textureHeight,{format:En,type:ti,depthTexture:new Lo(p.textureWidth,p.textureHeight,lt,void 0,void 0,void 0,void 0,void 0,void 0,Q),stencilBuffer:f.stencil,colorSpace:t.outputColorSpace,samples:f.antialias?4:0,resolveDepthBuffer:p.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),Bt.setContext(s),Bt.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function D(Y){for(let Q=0;Q<Y.removed.length;Q++){let lt=Y.removed[Q],V=b.indexOf(lt);V>=0&&(b[V]=null,_[V].disconnect(lt))}for(let Q=0;Q<Y.added.length;Q++){let lt=Y.added[Q],V=b.indexOf(lt);if(V===-1){for(let dt=0;dt<_.length;dt++)if(dt>=b.length){b.push(lt),V=dt;break}else if(b[dt]===null){b[dt]=lt,V=dt;break}if(V===-1)break}let st=_[V];st&&st.connect(lt)}}let z=new N,$=new N;function O(Y,Q,lt){z.setFromMatrixPosition(Q.matrixWorld),$.setFromMatrixPosition(lt.matrixWorld);let V=z.distanceTo($),st=Q.projectionMatrix.elements,dt=lt.projectionMatrix.elements,wt=st[14]/(st[10]-1),Et=st[14]/(st[10]+1),Rt=(st[9]+1)/st[5],Pt=(st[9]-1)/st[5],P=(st[8]-1)/st[0],At=(dt[8]+1)/dt[0],ft=wt*P,_t=wt*At,at=V/(-P+At),Nt=at*-P;if(Q.matrixWorld.decompose(Y.position,Y.quaternion,Y.scale),Y.translateX(Nt),Y.translateZ(at),Y.matrixWorld.compose(Y.position,Y.quaternion,Y.scale),Y.matrixWorldInverse.copy(Y.matrixWorld).invert(),st[10]===-1)Y.projectionMatrix.copy(Q.projectionMatrix),Y.projectionMatrixInverse.copy(Q.projectionMatrixInverse);else{let Tt=wt+at,C=Et+at,S=ft-Nt,W=_t+(V-Nt),J=Rt*Et/C*Tt,et=Pt*Et/C*Tt;Y.projectionMatrix.makePerspective(S,W,J,et,Tt,C),Y.projectionMatrixInverse.copy(Y.projectionMatrix).invert()}}function q(Y,Q){Q===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(Q.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(s===null)return;let Q=Y.near,lt=Y.far;x.texture!==null&&(x.depthNear>0&&(Q=x.depthNear),x.depthFar>0&&(lt=x.depthFar)),M.near=E.near=R.near=Q,M.far=E.far=R.far=lt,(T!==M.near||U!==M.far)&&(s.updateRenderState({depthNear:M.near,depthFar:M.far}),T=M.near,U=M.far),R.layers.mask=Y.layers.mask|2,E.layers.mask=Y.layers.mask|4,M.layers.mask=R.layers.mask|E.layers.mask;let V=Y.parent,st=M.cameras;q(M,V);for(let dt=0;dt<st.length;dt++)q(st[dt],V);st.length===2?O(M,R,E):M.projectionMatrix.copy(R.projectionMatrix),ot(Y,M,V)};function ot(Y,Q,lt){lt===null?Y.matrix.copy(Q.matrixWorld):(Y.matrix.copy(lt.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(Q.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(Q.projectionMatrix),Y.projectionMatrixInverse.copy(Q.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=fr*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return M},this.getFoveation=function(){if(!(p===null&&d===null))return l},this.setFoveation=function(Y){l=Y,p!==null&&(p.fixedFoveation=Y),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=Y)},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(M)};let rt=null;function nt(Y,Q){if(h=Q.getViewerPose(c||a),g=Q,h!==null){let lt=h.views;d!==null&&(t.setRenderTargetFramebuffer(y,d.framebuffer),t.setRenderTarget(y));let V=!1;lt.length!==M.cameras.length&&(M.cameras.length=0,V=!0);for(let dt=0;dt<lt.length;dt++){let wt=lt[dt],Et=null;if(d!==null)Et=d.getViewport(wt);else{let Pt=m.getViewSubImage(p,wt);Et=Pt.viewport,dt===0&&(t.setRenderTargetTextures(y,Pt.colorTexture,p.ignoreDepthValues?void 0:Pt.depthStencilTexture),t.setRenderTarget(y))}let Rt=v[dt];Rt===void 0&&(Rt=new Ve,Rt.layers.enable(dt),Rt.viewport=new de,v[dt]=Rt),Rt.matrix.fromArray(wt.transform.matrix),Rt.matrix.decompose(Rt.position,Rt.quaternion,Rt.scale),Rt.projectionMatrix.fromArray(wt.projectionMatrix),Rt.projectionMatrixInverse.copy(Rt.projectionMatrix).invert(),Rt.viewport.set(Et.x,Et.y,Et.width,Et.height),dt===0&&(M.matrix.copy(Rt.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale)),V===!0&&M.cameras.push(Rt)}let st=s.enabledFeatures;if(st&&st.includes("depth-sensing")){let dt=m.getDepthInformation(lt[0]);dt&&dt.isValid&&dt.texture&&x.init(t,dt,s.renderState)}}for(let lt=0;lt<_.length;lt++){let V=b[lt],st=_[lt];V!==null&&st!==void 0&&st.update(V,Q,c||a)}rt&&rt(Y,Q),Q.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:Q}),g=null}let Bt=new td;Bt.setAnimationLoop(nt),this.setAnimationLoop=function(Y){rt=Y},this.dispose=function(){}}},Ui=new On,M_=new fe;function S_(n,t){function e(f,u){f.matrixAutoUpdate===!0&&f.updateMatrix(),u.value.copy(f.matrix)}function i(f,u){u.color.getRGB(f.fogColor.value,Qu(n)),u.isFog?(f.fogNear.value=u.near,f.fogFar.value=u.far):u.isFogExp2&&(f.fogDensity.value=u.density)}function s(f,u,y,_,b){u.isMeshBasicMaterial||u.isMeshLambertMaterial?r(f,u):u.isMeshToonMaterial?(r(f,u),m(f,u)):u.isMeshPhongMaterial?(r(f,u),h(f,u)):u.isMeshStandardMaterial?(r(f,u),p(f,u),u.isMeshPhysicalMaterial&&d(f,u,b)):u.isMeshMatcapMaterial?(r(f,u),g(f,u)):u.isMeshDepthMaterial?r(f,u):u.isMeshDistanceMaterial?(r(f,u),x(f,u)):u.isMeshNormalMaterial?r(f,u):u.isLineBasicMaterial?(a(f,u),u.isLineDashedMaterial&&o(f,u)):u.isPointsMaterial?l(f,u,y,_):u.isSpriteMaterial?c(f,u):u.isShadowMaterial?(f.color.value.copy(u.color),f.opacity.value=u.opacity):u.isShaderMaterial&&(u.uniformsNeedUpdate=!1)}function r(f,u){f.opacity.value=u.opacity,u.color&&f.diffuse.value.copy(u.color),u.emissive&&f.emissive.value.copy(u.emissive).multiplyScalar(u.emissiveIntensity),u.map&&(f.map.value=u.map,e(u.map,f.mapTransform)),u.alphaMap&&(f.alphaMap.value=u.alphaMap,e(u.alphaMap,f.alphaMapTransform)),u.bumpMap&&(f.bumpMap.value=u.bumpMap,e(u.bumpMap,f.bumpMapTransform),f.bumpScale.value=u.bumpScale,u.side===nn&&(f.bumpScale.value*=-1)),u.normalMap&&(f.normalMap.value=u.normalMap,e(u.normalMap,f.normalMapTransform),f.normalScale.value.copy(u.normalScale),u.side===nn&&f.normalScale.value.negate()),u.displacementMap&&(f.displacementMap.value=u.displacementMap,e(u.displacementMap,f.displacementMapTransform),f.displacementScale.value=u.displacementScale,f.displacementBias.value=u.displacementBias),u.emissiveMap&&(f.emissiveMap.value=u.emissiveMap,e(u.emissiveMap,f.emissiveMapTransform)),u.specularMap&&(f.specularMap.value=u.specularMap,e(u.specularMap,f.specularMapTransform)),u.alphaTest>0&&(f.alphaTest.value=u.alphaTest);let y=t.get(u),_=y.envMap,b=y.envMapRotation;_&&(f.envMap.value=_,Ui.copy(b),Ui.x*=-1,Ui.y*=-1,Ui.z*=-1,_.isCubeTexture&&_.isRenderTargetTexture===!1&&(Ui.y*=-1,Ui.z*=-1),f.envMapRotation.value.setFromMatrix4(M_.makeRotationFromEuler(Ui)),f.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,f.reflectivity.value=u.reflectivity,f.ior.value=u.ior,f.refractionRatio.value=u.refractionRatio),u.lightMap&&(f.lightMap.value=u.lightMap,f.lightMapIntensity.value=u.lightMapIntensity,e(u.lightMap,f.lightMapTransform)),u.aoMap&&(f.aoMap.value=u.aoMap,f.aoMapIntensity.value=u.aoMapIntensity,e(u.aoMap,f.aoMapTransform))}function a(f,u){f.diffuse.value.copy(u.color),f.opacity.value=u.opacity,u.map&&(f.map.value=u.map,e(u.map,f.mapTransform))}function o(f,u){f.dashSize.value=u.dashSize,f.totalSize.value=u.dashSize+u.gapSize,f.scale.value=u.scale}function l(f,u,y,_){f.diffuse.value.copy(u.color),f.opacity.value=u.opacity,f.size.value=u.size*y,f.scale.value=_*.5,u.map&&(f.map.value=u.map,e(u.map,f.uvTransform)),u.alphaMap&&(f.alphaMap.value=u.alphaMap,e(u.alphaMap,f.alphaMapTransform)),u.alphaTest>0&&(f.alphaTest.value=u.alphaTest)}function c(f,u){f.diffuse.value.copy(u.color),f.opacity.value=u.opacity,f.rotation.value=u.rotation,u.map&&(f.map.value=u.map,e(u.map,f.mapTransform)),u.alphaMap&&(f.alphaMap.value=u.alphaMap,e(u.alphaMap,f.alphaMapTransform)),u.alphaTest>0&&(f.alphaTest.value=u.alphaTest)}function h(f,u){f.specular.value.copy(u.specular),f.shininess.value=Math.max(u.shininess,1e-4)}function m(f,u){u.gradientMap&&(f.gradientMap.value=u.gradientMap)}function p(f,u){f.metalness.value=u.metalness,u.metalnessMap&&(f.metalnessMap.value=u.metalnessMap,e(u.metalnessMap,f.metalnessMapTransform)),f.roughness.value=u.roughness,u.roughnessMap&&(f.roughnessMap.value=u.roughnessMap,e(u.roughnessMap,f.roughnessMapTransform)),u.envMap&&(f.envMapIntensity.value=u.envMapIntensity)}function d(f,u,y){f.ior.value=u.ior,u.sheen>0&&(f.sheenColor.value.copy(u.sheenColor).multiplyScalar(u.sheen),f.sheenRoughness.value=u.sheenRoughness,u.sheenColorMap&&(f.sheenColorMap.value=u.sheenColorMap,e(u.sheenColorMap,f.sheenColorMapTransform)),u.sheenRoughnessMap&&(f.sheenRoughnessMap.value=u.sheenRoughnessMap,e(u.sheenRoughnessMap,f.sheenRoughnessMapTransform))),u.clearcoat>0&&(f.clearcoat.value=u.clearcoat,f.clearcoatRoughness.value=u.clearcoatRoughness,u.clearcoatMap&&(f.clearcoatMap.value=u.clearcoatMap,e(u.clearcoatMap,f.clearcoatMapTransform)),u.clearcoatRoughnessMap&&(f.clearcoatRoughnessMap.value=u.clearcoatRoughnessMap,e(u.clearcoatRoughnessMap,f.clearcoatRoughnessMapTransform)),u.clearcoatNormalMap&&(f.clearcoatNormalMap.value=u.clearcoatNormalMap,e(u.clearcoatNormalMap,f.clearcoatNormalMapTransform),f.clearcoatNormalScale.value.copy(u.clearcoatNormalScale),u.side===nn&&f.clearcoatNormalScale.value.negate())),u.dispersion>0&&(f.dispersion.value=u.dispersion),u.iridescence>0&&(f.iridescence.value=u.iridescence,f.iridescenceIOR.value=u.iridescenceIOR,f.iridescenceThicknessMinimum.value=u.iridescenceThicknessRange[0],f.iridescenceThicknessMaximum.value=u.iridescenceThicknessRange[1],u.iridescenceMap&&(f.iridescenceMap.value=u.iridescenceMap,e(u.iridescenceMap,f.iridescenceMapTransform)),u.iridescenceThicknessMap&&(f.iridescenceThicknessMap.value=u.iridescenceThicknessMap,e(u.iridescenceThicknessMap,f.iridescenceThicknessMapTransform))),u.transmission>0&&(f.transmission.value=u.transmission,f.transmissionSamplerMap.value=y.texture,f.transmissionSamplerSize.value.set(y.width,y.height),u.transmissionMap&&(f.transmissionMap.value=u.transmissionMap,e(u.transmissionMap,f.transmissionMapTransform)),f.thickness.value=u.thickness,u.thicknessMap&&(f.thicknessMap.value=u.thicknessMap,e(u.thicknessMap,f.thicknessMapTransform)),f.attenuationDistance.value=u.attenuationDistance,f.attenuationColor.value.copy(u.attenuationColor)),u.anisotropy>0&&(f.anisotropyVector.value.set(u.anisotropy*Math.cos(u.anisotropyRotation),u.anisotropy*Math.sin(u.anisotropyRotation)),u.anisotropyMap&&(f.anisotropyMap.value=u.anisotropyMap,e(u.anisotropyMap,f.anisotropyMapTransform))),f.specularIntensity.value=u.specularIntensity,f.specularColor.value.copy(u.specularColor),u.specularColorMap&&(f.specularColorMap.value=u.specularColorMap,e(u.specularColorMap,f.specularColorMapTransform)),u.specularIntensityMap&&(f.specularIntensityMap.value=u.specularIntensityMap,e(u.specularIntensityMap,f.specularIntensityMapTransform))}function g(f,u){u.matcap&&(f.matcap.value=u.matcap)}function x(f,u){let y=t.get(u).light;f.referencePosition.value.setFromMatrixPosition(y.matrixWorld),f.nearDistance.value=y.shadow.camera.near,f.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function w_(n,t,e,i){let s={},r={},a=[],o=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function l(y,_){let b=_.program;i.uniformBlockBinding(y,b)}function c(y,_){let b=s[y.id];b===void 0&&(g(y),b=h(y),s[y.id]=b,y.addEventListener("dispose",f));let L=_.program;i.updateUBOMapping(y,L);let A=t.render.frame;r[y.id]!==A&&(p(y),r[y.id]=A)}function h(y){let _=m();y.__bindingPointIndex=_;let b=n.createBuffer(),L=y.__size,A=y.usage;return n.bindBuffer(n.UNIFORM_BUFFER,b),n.bufferData(n.UNIFORM_BUFFER,L,A),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,_,b),b}function m(){for(let y=0;y<o;y++)if(a.indexOf(y)===-1)return a.push(y),y;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function p(y){let _=s[y.id],b=y.uniforms,L=y.__cache;n.bindBuffer(n.UNIFORM_BUFFER,_);for(let A=0,R=b.length;A<R;A++){let E=Array.isArray(b[A])?b[A]:[b[A]];for(let v=0,M=E.length;v<M;v++){let T=E[v];if(d(T,A,v,L)===!0){let U=T.__offset,I=Array.isArray(T.value)?T.value:[T.value],F=0;for(let D=0;D<I.length;D++){let z=I[D],$=x(z);typeof z=="number"||typeof z=="boolean"?(T.__data[0]=z,n.bufferSubData(n.UNIFORM_BUFFER,U+F,T.__data)):z.isMatrix3?(T.__data[0]=z.elements[0],T.__data[1]=z.elements[1],T.__data[2]=z.elements[2],T.__data[3]=0,T.__data[4]=z.elements[3],T.__data[5]=z.elements[4],T.__data[6]=z.elements[5],T.__data[7]=0,T.__data[8]=z.elements[6],T.__data[9]=z.elements[7],T.__data[10]=z.elements[8],T.__data[11]=0):(z.toArray(T.__data,F),F+=$.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,U,T.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function d(y,_,b,L){let A=y.value,R=_+"_"+b;if(L[R]===void 0)return typeof A=="number"||typeof A=="boolean"?L[R]=A:L[R]=A.clone(),!0;{let E=L[R];if(typeof A=="number"||typeof A=="boolean"){if(E!==A)return L[R]=A,!0}else if(E.equals(A)===!1)return E.copy(A),!0}return!1}function g(y){let _=y.uniforms,b=0,L=16;for(let R=0,E=_.length;R<E;R++){let v=Array.isArray(_[R])?_[R]:[_[R]];for(let M=0,T=v.length;M<T;M++){let U=v[M],I=Array.isArray(U.value)?U.value:[U.value];for(let F=0,D=I.length;F<D;F++){let z=I[F],$=x(z),O=b%L,q=O%$.boundary,ot=O+q;b+=q,ot!==0&&L-ot<$.storage&&(b+=L-ot),U.__data=new Float32Array($.storage/Float32Array.BYTES_PER_ELEMENT),U.__offset=b,b+=$.storage}}}let A=b%L;return A>0&&(b+=L-A),y.__size=b,y.__cache={},this}function x(y){let _={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(_.boundary=4,_.storage=4):y.isVector2?(_.boundary=8,_.storage=8):y.isVector3||y.isColor?(_.boundary=16,_.storage=12):y.isVector4?(_.boundary=16,_.storage=16):y.isMatrix3?(_.boundary=48,_.storage=48):y.isMatrix4?(_.boundary=64,_.storage=64):y.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",y),_}function f(y){let _=y.target;_.removeEventListener("dispose",f);let b=a.indexOf(_.__bindingPointIndex);a.splice(b,1),n.deleteBuffer(s[_.id]),delete s[_.id],delete r[_.id]}function u(){for(let y in s)n.deleteBuffer(s[y]);a=[],s={},r={}}return{bind:l,update:c,dispose:u}}var Io=class{constructor(t={}){let{canvas:e=Cp(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:m=!1,reverseDepthBuffer:p=!1}=t;this.isWebGLRenderer=!0;let d;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=i.getContextAttributes().alpha}else d=a;let g=new Uint32Array(4),x=new Int32Array(4),f=null,u=null,y=[],_=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Ue,this.toneMapping=vi,this.toneMappingExposure=1;let b=this,L=!1,A=0,R=0,E=null,v=-1,M=null,T=new de,U=new de,I=null,F=new Jt(0),D=0,z=e.width,$=e.height,O=1,q=null,ot=null,rt=new de(0,0,z,$),nt=new de(0,0,z,$),Bt=!1,Y=new mr,Q=!1,lt=!1,V=new fe,st=new fe,dt=new N,wt=new de,Et={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Rt=!1;function Pt(){return E===null?O:1}let P=i;function At(w,B){return e.getContext(w,B)}try{let w={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:m};if("setAttribute"in e&&e.setAttribute("data-engine","three.js r170"),e.addEventListener("webglcontextlost",tt,!1),e.addEventListener("webglcontextrestored",pt,!1),e.addEventListener("webglcontextcreationerror",ut,!1),P===null){let B="webgl2";if(P=At(B,w),P===null)throw At(B)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(w){throw console.error("THREE.WebGLRenderer: "+w.message),w}let ft,_t,at,Nt,Tt,C,S,W,J,et,K,Ct,xt,bt,Gt,it,gt,Ft,kt,St,Xt,Vt,ee,k;function vt(){ft=new zg(P),ft.init(),Vt=new __(P,ft),_t=new Ug(P,ft,t,Vt),at=new m_(P,ft),_t.reverseDepthBuffer&&p&&at.buffers.depth.setReversed(!0),Nt=new $g(P),Tt=new n_,C=new x_(P,ft,at,Tt,_t,Vt,Nt),S=new Fg(b),W=new Bg(b),J=new jp(P),ee=new Ig(P,J),et=new Hg(P,J,Nt,ee),K=new Gg(P,et,J,Nt),kt=new Wg(P,_t,C),it=new Ng(Tt),Ct=new e_(b,S,W,ft,_t,ee,it),xt=new S_(b,Tt),bt=new s_,Gt=new h_(ft),Ft=new Lg(b,S,W,at,K,d,l),gt=new f_(b,K,_t),k=new w_(P,Nt,_t,at),St=new Dg(P,ft,Nt),Xt=new Vg(P,ft,Nt),Nt.programs=Ct.programs,b.capabilities=_t,b.extensions=ft,b.properties=Tt,b.renderLists=bt,b.shadowMap=gt,b.state=at,b.info=Nt}vt();let j=new sc(b,P);this.xr=j,this.getContext=function(){return P},this.getContextAttributes=function(){return P.getContextAttributes()},this.forceContextLoss=function(){let w=ft.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){let w=ft.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return O},this.setPixelRatio=function(w){w!==void 0&&(O=w,this.setSize(z,$,!1))},this.getSize=function(w){return w.set(z,$)},this.setSize=function(w,B,X=!0){if(j.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}z=w,$=B,e.width=Math.floor(w*O),e.height=Math.floor(B*O),X===!0&&(e.style.width=w+"px",e.style.height=B+"px"),this.setViewport(0,0,w,B)},this.getDrawingBufferSize=function(w){return w.set(z*O,$*O).floor()},this.setDrawingBufferSize=function(w,B,X){z=w,$=B,O=X,e.width=Math.floor(w*X),e.height=Math.floor(B*X),this.setViewport(0,0,w,B)},this.getCurrentViewport=function(w){return w.copy(T)},this.getViewport=function(w){return w.copy(rt)},this.setViewport=function(w,B,X,Z){w.isVector4?rt.set(w.x,w.y,w.z,w.w):rt.set(w,B,X,Z),at.viewport(T.copy(rt).multiplyScalar(O).round())},this.getScissor=function(w){return w.copy(nt)},this.setScissor=function(w,B,X,Z){w.isVector4?nt.set(w.x,w.y,w.z,w.w):nt.set(w,B,X,Z),at.scissor(U.copy(nt).multiplyScalar(O).round())},this.getScissorTest=function(){return Bt},this.setScissorTest=function(w){at.setScissorTest(Bt=w)},this.setOpaqueSort=function(w){q=w},this.setTransparentSort=function(w){ot=w},this.getClearColor=function(w){return w.copy(Ft.getClearColor())},this.setClearColor=function(){Ft.setClearColor.apply(Ft,arguments)},this.getClearAlpha=function(){return Ft.getClearAlpha()},this.setClearAlpha=function(){Ft.setClearAlpha.apply(Ft,arguments)},this.clear=function(w=!0,B=!0,X=!0){let Z=0;if(w){let H=!1;if(E!==null){let ct=E.texture.format;H=ct===Ac||ct===Ec||ct===Tc}if(H){let ct=E.texture.type,Mt=ct===ti||ct===zi||ct===dr||ct===Ps||ct===Sc||ct===wc,Lt=Ft.getClearColor(),It=Ft.getClearAlpha(),Wt=Lt.r,Zt=Lt.g,Dt=Lt.b;Mt?(g[0]=Wt,g[1]=Zt,g[2]=Dt,g[3]=It,P.clearBufferuiv(P.COLOR,0,g)):(x[0]=Wt,x[1]=Zt,x[2]=Dt,x[3]=It,P.clearBufferiv(P.COLOR,0,x))}else Z|=P.COLOR_BUFFER_BIT}B&&(Z|=P.DEPTH_BUFFER_BIT),X&&(Z|=P.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),P.clear(Z)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",tt,!1),e.removeEventListener("webglcontextrestored",pt,!1),e.removeEventListener("webglcontextcreationerror",ut,!1),bt.dispose(),Gt.dispose(),Tt.dispose(),S.dispose(),W.dispose(),K.dispose(),ee.dispose(),k.dispose(),Ct.dispose(),j.dispose(),j.removeEventListener("sessionstart",Ti),j.removeEventListener("sessionend",Cr),Je.stop()};function tt(w){w.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),L=!0}function pt(){console.log("THREE.WebGLRenderer: Context Restored."),L=!1;let w=Nt.autoReset,B=gt.enabled,X=gt.autoUpdate,Z=gt.needsUpdate,H=gt.type;vt(),Nt.autoReset=w,gt.enabled=B,gt.autoUpdate=X,gt.needsUpdate=Z,gt.type=H}function ut(w){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function $t(w){let B=w.target;B.removeEventListener("dispose",$t),ge(B)}function ge(w){Ie(w),Tt.remove(w)}function Ie(w){let B=Tt.get(w).programs;B!==void 0&&(B.forEach(function(X){Ct.releaseProgram(X)}),w.isShaderMaterial&&Ct.releaseShaderCache(w))}this.renderBufferDirect=function(w,B,X,Z,H,ct){B===null&&(B=Et);let Mt=H.isMesh&&H.matrixWorld.determinant()<0,Lt=le(w,B,X,Z,H);at.setMaterial(Z,Mt);let It=X.index,Wt=1;if(Z.wireframe===!0){if(It=et.getWireframeAttribute(X),It===void 0)return;Wt=2}let Zt=X.drawRange,Dt=X.attributes.position,se=Zt.start*Wt,xe=(Zt.start+Zt.count)*Wt;ct!==null&&(se=Math.max(se,ct.start*Wt),xe=Math.min(xe,(ct.start+ct.count)*Wt)),It!==null?(se=Math.max(se,0),xe=Math.min(xe,It.count)):Dt!=null&&(se=Math.max(se,0),xe=Math.min(xe,Dt.count));let ve=xe-se;if(ve<0||ve===1/0)return;ee.setup(H,Z,Lt,X,It);let Qe,oe=St;if(It!==null&&(Qe=J.get(It),oe=Xt,oe.setIndex(Qe)),H.isMesh)Z.wireframe===!0?(at.setLineWidth(Z.wireframeLinewidth*Pt()),oe.setMode(P.LINES)):oe.setMode(P.TRIANGLES);else if(H.isLine){let Ut=Z.linewidth;Ut===void 0&&(Ut=1),at.setLineWidth(Ut*Pt()),H.isLineSegments?oe.setMode(P.LINES):H.isLineLoop?oe.setMode(P.LINE_LOOP):oe.setMode(P.LINE_STRIP)}else H.isPoints?oe.setMode(P.POINTS):H.isSprite&&oe.setMode(P.TRIANGLES);if(H.isBatchedMesh)if(H._multiDrawInstances!==null)oe.renderMultiDrawInstances(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount,H._multiDrawInstances);else if(ft.get("WEBGL_multi_draw"))oe.renderMultiDraw(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount);else{let Ut=H._multiDrawStarts,Hn=H._multiDrawCounts,ae=H._multiDrawCount,yn=It?J.get(It).bytesPerElement:1,ji=Tt.get(Z).currentProgram.getUniforms();for(let on=0;on<ae;on++)ji.setValue(P,"_gl_DrawID",on),oe.render(Ut[on]/yn,Hn[on])}else if(H.isInstancedMesh)oe.renderInstances(se,ve,H.count);else if(X.isInstancedBufferGeometry){let Ut=X._maxInstanceCount!==void 0?X._maxInstanceCount:1/0,Hn=Math.min(X.instanceCount,Ut);oe.renderInstances(se,ve,Hn)}else oe.render(se,ve)};function ie(w,B,X){w.transparent===!0&&w.side===un&&w.forceSinglePass===!1?(w.side=nn,w.needsUpdate=!0,_e(w,B,X),w.side=yi,w.needsUpdate=!0,_e(w,B,X),w.side=un):_e(w,B,X)}this.compile=function(w,B,X=null){X===null&&(X=w),u=Gt.get(X),u.init(B),_.push(u),X.traverseVisible(function(H){H.isLight&&H.layers.test(B.layers)&&(u.pushLight(H),H.castShadow&&u.pushShadow(H))}),w!==X&&w.traverseVisible(function(H){H.isLight&&H.layers.test(B.layers)&&(u.pushLight(H),H.castShadow&&u.pushShadow(H))}),u.setupLights();let Z=new Set;return w.traverse(function(H){if(!(H.isMesh||H.isPoints||H.isLine||H.isSprite))return;let ct=H.material;if(ct)if(Array.isArray(ct))for(let Mt=0;Mt<ct.length;Mt++){let Lt=ct[Mt];ie(Lt,X,H),Z.add(Lt)}else ie(ct,X,H),Z.add(ct)}),_.pop(),u=null,Z},this.compileAsync=function(w,B,X=null){let Z=this.compile(w,B,X);return new Promise(H=>{function ct(){if(Z.forEach(function(Mt){Tt.get(Mt).currentProgram.isReady()&&Z.delete(Mt)}),Z.size===0){H(w);return}setTimeout(ct,10)}ft.get("KHR_parallel_shader_compile")!==null?ct():setTimeout(ct,10)})};let Ke=null;function pn(w){Ke&&Ke(w)}function Ti(){Je.stop()}function Cr(){Je.start()}let Je=new td;Je.setAnimationLoop(pn),typeof self<"u"&&Je.setContext(self),this.setAnimationLoop=function(w){Ke=w,j.setAnimationLoop(w),w===null?Je.stop():Je.start()},j.addEventListener("sessionstart",Ti),j.addEventListener("sessionend",Cr),this.render=function(w,B){if(B!==void 0&&B.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(L===!0)return;if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),B.parent===null&&B.matrixWorldAutoUpdate===!0&&B.updateMatrixWorld(),j.enabled===!0&&j.isPresenting===!0&&(j.cameraAutoUpdate===!0&&j.updateCamera(B),B=j.getCamera()),w.isScene===!0&&w.onBeforeRender(b,w,B,E),u=Gt.get(w,_.length),u.init(B),_.push(u),st.multiplyMatrices(B.projectionMatrix,B.matrixWorldInverse),Y.setFromProjectionMatrix(st),lt=this.localClippingEnabled,Q=it.init(this.clippingPlanes,lt),f=bt.get(w,y.length),f.init(),y.push(f),j.enabled===!0&&j.isPresenting===!0){let ct=b.xr.getDepthSensingMesh();ct!==null&&mt(ct,B,-1/0,b.sortObjects)}mt(w,B,0,b.sortObjects),f.finish(),b.sortObjects===!0&&f.sort(q,ot),Rt=j.enabled===!1||j.isPresenting===!1||j.hasDepthSensing()===!1,Rt&&Ft.addToRenderList(f,w),this.info.render.frame++,Q===!0&&it.beginShadows();let X=u.state.shadowsArray;gt.render(X,w,B),Q===!0&&it.endShadows(),this.info.autoReset===!0&&this.info.reset();let Z=f.opaque,H=f.transmissive;if(u.setupLights(),B.isArrayCamera){let ct=B.cameras;if(H.length>0)for(let Mt=0,Lt=ct.length;Mt<Lt;Mt++){let It=ct[Mt];qt(Z,H,w,It)}Rt&&Ft.render(w);for(let Mt=0,Lt=ct.length;Mt<Lt;Mt++){let It=ct[Mt];Ot(f,w,It,It.viewport)}}else H.length>0&&qt(Z,H,w,B),Rt&&Ft.render(w),Ot(f,w,B);E!==null&&(C.updateMultisampleRenderTarget(E),C.updateRenderTargetMipmap(E)),w.isScene===!0&&w.onAfterRender(b,w,B),ee.resetDefaultState(),v=-1,M=null,_.pop(),_.length>0?(u=_[_.length-1],Q===!0&&it.setGlobalState(b.clippingPlanes,u.state.camera)):u=null,y.pop(),y.length>0?f=y[y.length-1]:f=null};function mt(w,B,X,Z){if(w.visible===!1)return;if(w.layers.test(B.layers)){if(w.isGroup)X=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(B);else if(w.isLight)u.pushLight(w),w.castShadow&&u.pushShadow(w);else if(w.isSprite){if(!w.frustumCulled||Y.intersectsSprite(w)){Z&&wt.setFromMatrixPosition(w.matrixWorld).applyMatrix4(st);let Mt=K.update(w),Lt=w.material;Lt.visible&&f.push(w,Mt,Lt,X,wt.z,null)}}else if((w.isMesh||w.isLine||w.isPoints)&&(!w.frustumCulled||Y.intersectsObject(w))){let Mt=K.update(w),Lt=w.material;if(Z&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),wt.copy(w.boundingSphere.center)):(Mt.boundingSphere===null&&Mt.computeBoundingSphere(),wt.copy(Mt.boundingSphere.center)),wt.applyMatrix4(w.matrixWorld).applyMatrix4(st)),Array.isArray(Lt)){let It=Mt.groups;for(let Wt=0,Zt=It.length;Wt<Zt;Wt++){let Dt=It[Wt],se=Lt[Dt.materialIndex];se&&se.visible&&f.push(w,Mt,se,X,wt.z,Dt)}}else Lt.visible&&f.push(w,Mt,Lt,X,wt.z,null)}}let ct=w.children;for(let Mt=0,Lt=ct.length;Mt<Lt;Mt++)mt(ct[Mt],B,X,Z)}function Ot(w,B,X,Z){let H=w.opaque,ct=w.transmissive,Mt=w.transparent;u.setupLightsView(X),Q===!0&&it.setGlobalState(b.clippingPlanes,X),Z&&at.viewport(T.copy(Z)),H.length>0&&jt(H,B,X),ct.length>0&&jt(ct,B,X),Mt.length>0&&jt(Mt,B,X),at.buffers.depth.setTest(!0),at.buffers.depth.setMask(!0),at.buffers.color.setMask(!0),at.setPolygonOffset(!1)}function qt(w,B,X,Z){if((X.isScene===!0?X.overrideMaterial:null)!==null)return;u.state.transmissionRenderTarget[Z.id]===void 0&&(u.state.transmissionRenderTarget[Z.id]=new ni(1,1,{generateMipmaps:!0,type:ft.has("EXT_color_buffer_half_float")||ft.has("EXT_color_buffer_float")?vr:ti,minFilter:Bi,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ne.workingColorSpace}));let ct=u.state.transmissionRenderTarget[Z.id],Mt=Z.viewport||T;ct.setSize(Mt.z,Mt.w);let Lt=b.getRenderTarget();b.setRenderTarget(ct),b.getClearColor(F),D=b.getClearAlpha(),D<1&&b.setClearColor(16777215,.5),b.clear(),Rt&&Ft.render(X);let It=b.toneMapping;b.toneMapping=vi;let Wt=Z.viewport;if(Z.viewport!==void 0&&(Z.viewport=void 0),u.setupLightsView(Z),Q===!0&&it.setGlobalState(b.clippingPlanes,Z),jt(w,X,Z),C.updateMultisampleRenderTarget(ct),C.updateRenderTargetMipmap(ct),ft.has("WEBGL_multisampled_render_to_texture")===!1){let Zt=!1;for(let Dt=0,se=B.length;Dt<se;Dt++){let xe=B[Dt],ve=xe.object,Qe=xe.geometry,oe=xe.material,Ut=xe.group;if(oe.side===un&&ve.layers.test(Z.layers)){let Hn=oe.side;oe.side=nn,oe.needsUpdate=!0,Me(ve,X,Z,Qe,oe,Ut),oe.side=Hn,oe.needsUpdate=!0,Zt=!0}}Zt===!0&&(C.updateMultisampleRenderTarget(ct),C.updateRenderTargetMipmap(ct))}b.setRenderTarget(Lt),b.setClearColor(F,D),Wt!==void 0&&(Z.viewport=Wt),b.toneMapping=It}function jt(w,B,X){let Z=B.isScene===!0?B.overrideMaterial:null;for(let H=0,ct=w.length;H<ct;H++){let Mt=w[H],Lt=Mt.object,It=Mt.geometry,Wt=Z===null?Mt.material:Z,Zt=Mt.group;Lt.layers.test(X.layers)&&Me(Lt,B,X,It,Wt,Zt)}}function Me(w,B,X,Z,H,ct){w.onBeforeRender(b,B,X,Z,H,ct),w.modelViewMatrix.multiplyMatrices(X.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),H.onBeforeRender(b,B,X,Z,w,ct),H.transparent===!0&&H.side===un&&H.forceSinglePass===!1?(H.side=nn,H.needsUpdate=!0,b.renderBufferDirect(X,B,Z,H,w,ct),H.side=yi,H.needsUpdate=!0,b.renderBufferDirect(X,B,Z,H,w,ct),H.side=un):b.renderBufferDirect(X,B,Z,H,w,ct),w.onAfterRender(b,B,X,Z,H,ct)}function _e(w,B,X){B.isScene!==!0&&(B=Et);let Z=Tt.get(w),H=u.state.lights,ct=u.state.shadowsArray,Mt=H.state.version,Lt=Ct.getParameters(w,H.state,ct,B,X),It=Ct.getProgramCacheKey(Lt),Wt=Z.programs;Z.environment=w.isMeshStandardMaterial?B.environment:null,Z.fog=B.fog,Z.envMap=(w.isMeshStandardMaterial?W:S).get(w.envMap||Z.environment),Z.envMapRotation=Z.environment!==null&&w.envMap===null?B.environmentRotation:w.envMapRotation,Wt===void 0&&(w.addEventListener("dispose",$t),Wt=new Map,Z.programs=Wt);let Zt=Wt.get(It);if(Zt!==void 0){if(Z.currentProgram===Zt&&Z.lightsStateVersion===Mt)return re(w,Lt),Zt}else Lt.uniforms=Ct.getUniforms(w),w.onBeforeCompile(Lt,b),Zt=Ct.acquireProgram(Lt,It),Wt.set(It,Zt),Z.uniforms=Lt.uniforms;let Dt=Z.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(Dt.clippingPlanes=it.uniform),re(w,Lt),Z.needsLights=zn(w),Z.lightsStateVersion=Mt,Z.needsLights&&(Dt.ambientLightColor.value=H.state.ambient,Dt.lightProbe.value=H.state.probe,Dt.directionalLights.value=H.state.directional,Dt.directionalLightShadows.value=H.state.directionalShadow,Dt.spotLights.value=H.state.spot,Dt.spotLightShadows.value=H.state.spotShadow,Dt.rectAreaLights.value=H.state.rectArea,Dt.ltc_1.value=H.state.rectAreaLTC1,Dt.ltc_2.value=H.state.rectAreaLTC2,Dt.pointLights.value=H.state.point,Dt.pointLightShadows.value=H.state.pointShadow,Dt.hemisphereLights.value=H.state.hemi,Dt.directionalShadowMap.value=H.state.directionalShadowMap,Dt.directionalShadowMatrix.value=H.state.directionalShadowMatrix,Dt.spotShadowMap.value=H.state.spotShadowMap,Dt.spotLightMatrix.value=H.state.spotLightMatrix,Dt.spotLightMap.value=H.state.spotLightMap,Dt.pointShadowMap.value=H.state.pointShadowMap,Dt.pointShadowMatrix.value=H.state.pointShadowMatrix),Z.currentProgram=Zt,Z.uniformsList=null,Zt}function he(w){if(w.uniformsList===null){let B=w.currentProgram.getUniforms();w.uniformsList=ws.seqWithValue(B.seq,w.uniforms)}return w.uniformsList}function re(w,B){let X=Tt.get(w);X.outputColorSpace=B.outputColorSpace,X.batching=B.batching,X.batchingColor=B.batchingColor,X.instancing=B.instancing,X.instancingColor=B.instancingColor,X.instancingMorph=B.instancingMorph,X.skinning=B.skinning,X.morphTargets=B.morphTargets,X.morphNormals=B.morphNormals,X.morphColors=B.morphColors,X.morphTargetsCount=B.morphTargetsCount,X.numClippingPlanes=B.numClippingPlanes,X.numIntersection=B.numClipIntersection,X.vertexAlphas=B.vertexAlphas,X.vertexTangents=B.vertexTangents,X.toneMapping=B.toneMapping}function le(w,B,X,Z,H){B.isScene!==!0&&(B=Et),C.resetTextureUnits();let ct=B.fog,Mt=Z.isMeshStandardMaterial?B.environment:null,Lt=E===null?b.outputColorSpace:E.isXRRenderTarget===!0?E.texture.colorSpace:ks,It=(Z.isMeshStandardMaterial?W:S).get(Z.envMap||Mt),Wt=Z.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,Zt=!!X.attributes.tangent&&(!!Z.normalMap||Z.anisotropy>0),Dt=!!X.morphAttributes.position,se=!!X.morphAttributes.normal,xe=!!X.morphAttributes.color,ve=vi;Z.toneMapped&&(E===null||E.isXRRenderTarget===!0)&&(ve=b.toneMapping);let Qe=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,oe=Qe!==void 0?Qe.length:0,Ut=Tt.get(Z),Hn=u.state.lights;if(Q===!0&&(lt===!0||w!==M)){let mn=w===M&&Z.id===v;it.setState(Z,w,mn)}let ae=!1;Z.version===Ut.__version?(Ut.needsLights&&Ut.lightsStateVersion!==Hn.state.version||Ut.outputColorSpace!==Lt||H.isBatchedMesh&&Ut.batching===!1||!H.isBatchedMesh&&Ut.batching===!0||H.isBatchedMesh&&Ut.batchingColor===!0&&H.colorTexture===null||H.isBatchedMesh&&Ut.batchingColor===!1&&H.colorTexture!==null||H.isInstancedMesh&&Ut.instancing===!1||!H.isInstancedMesh&&Ut.instancing===!0||H.isSkinnedMesh&&Ut.skinning===!1||!H.isSkinnedMesh&&Ut.skinning===!0||H.isInstancedMesh&&Ut.instancingColor===!0&&H.instanceColor===null||H.isInstancedMesh&&Ut.instancingColor===!1&&H.instanceColor!==null||H.isInstancedMesh&&Ut.instancingMorph===!0&&H.morphTexture===null||H.isInstancedMesh&&Ut.instancingMorph===!1&&H.morphTexture!==null||Ut.envMap!==It||Z.fog===!0&&Ut.fog!==ct||Ut.numClippingPlanes!==void 0&&(Ut.numClippingPlanes!==it.numPlanes||Ut.numIntersection!==it.numIntersection)||Ut.vertexAlphas!==Wt||Ut.vertexTangents!==Zt||Ut.morphTargets!==Dt||Ut.morphNormals!==se||Ut.morphColors!==xe||Ut.toneMapping!==ve||Ut.morphTargetsCount!==oe)&&(ae=!0):(ae=!0,Ut.__version=Z.version);let yn=Ut.currentProgram;ae===!0&&(yn=_e(Z,B,H));let ji=!1,on=!1,Gs=!1,ye=yn.getUniforms(),In=Ut.uniforms;if(at.useProgram(yn.program)&&(ji=!0,on=!0,Gs=!0),Z.id!==v&&(v=Z.id,on=!0),ji||M!==w){at.buffers.depth.getReversed()?(V.copy(w.projectionMatrix),Pp(V),Lp(V),ye.setValue(P,"projectionMatrix",V)):ye.setValue(P,"projectionMatrix",w.projectionMatrix),ye.setValue(P,"viewMatrix",w.matrixWorldInverse);let ri=ye.map.cameraPosition;ri!==void 0&&ri.setValue(P,dt.setFromMatrixPosition(w.matrixWorld)),_t.logarithmicDepthBuffer&&ye.setValue(P,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(Z.isMeshPhongMaterial||Z.isMeshToonMaterial||Z.isMeshLambertMaterial||Z.isMeshBasicMaterial||Z.isMeshStandardMaterial||Z.isShaderMaterial)&&ye.setValue(P,"isOrthographic",w.isOrthographicCamera===!0),M!==w&&(M=w,on=!0,Gs=!0)}if(H.isSkinnedMesh){ye.setOptional(P,H,"bindMatrix"),ye.setOptional(P,H,"bindMatrixInverse");let mn=H.skeleton;mn&&(mn.boneTexture===null&&mn.computeBoneTexture(),ye.setValue(P,"boneTexture",mn.boneTexture,C))}H.isBatchedMesh&&(ye.setOptional(P,H,"batchingTexture"),ye.setValue(P,"batchingTexture",H._matricesTexture,C),ye.setOptional(P,H,"batchingIdTexture"),ye.setValue(P,"batchingIdTexture",H._indirectTexture,C),ye.setOptional(P,H,"batchingColorTexture"),H._colorsTexture!==null&&ye.setValue(P,"batchingColorTexture",H._colorsTexture,C));let Xs=X.morphAttributes;if((Xs.position!==void 0||Xs.normal!==void 0||Xs.color!==void 0)&&kt.update(H,X,yn),(on||Ut.receiveShadow!==H.receiveShadow)&&(Ut.receiveShadow=H.receiveShadow,ye.setValue(P,"receiveShadow",H.receiveShadow)),Z.isMeshGouraudMaterial&&Z.envMap!==null&&(In.envMap.value=It,In.flipEnvMap.value=It.isCubeTexture&&It.isRenderTargetTexture===!1?-1:1),Z.isMeshStandardMaterial&&Z.envMap===null&&B.environment!==null&&(In.envMapIntensity.value=B.environmentIntensity),on&&(ye.setValue(P,"toneMappingExposure",b.toneMappingExposure),Ut.needsLights&&Te(In,Gs),ct&&Z.fog===!0&&xt.refreshFogUniforms(In,ct),xt.refreshMaterialUniforms(In,Z,O,$,u.state.transmissionRenderTarget[w.id]),ws.upload(P,he(Ut),In,C)),Z.isShaderMaterial&&Z.uniformsNeedUpdate===!0&&(ws.upload(P,he(Ut),In,C),Z.uniformsNeedUpdate=!1),Z.isSpriteMaterial&&ye.setValue(P,"center",H.center),ye.setValue(P,"modelViewMatrix",H.modelViewMatrix),ye.setValue(P,"normalMatrix",H.normalMatrix),ye.setValue(P,"modelMatrix",H.matrixWorld),Z.isShaderMaterial||Z.isRawShaderMaterial){let mn=Z.uniformsGroups;for(let ri=0,oi=mn.length;ri<oi;ri++){let jc=mn[ri];k.update(jc,yn),k.bind(jc,yn)}}return yn}function Te(w,B){w.ambientLightColor.needsUpdate=B,w.lightProbe.needsUpdate=B,w.directionalLights.needsUpdate=B,w.directionalLightShadows.needsUpdate=B,w.pointLights.needsUpdate=B,w.pointLightShadows.needsUpdate=B,w.spotLights.needsUpdate=B,w.spotLightShadows.needsUpdate=B,w.rectAreaLights.needsUpdate=B,w.hemisphereLights.needsUpdate=B}function zn(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return A},this.getActiveMipmapLevel=function(){return R},this.getRenderTarget=function(){return E},this.setRenderTargetTextures=function(w,B,X){Tt.get(w.texture).__webglTexture=B,Tt.get(w.depthTexture).__webglTexture=X;let Z=Tt.get(w);Z.__hasExternalTextures=!0,Z.__autoAllocateDepthBuffer=X===void 0,Z.__autoAllocateDepthBuffer||ft.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),Z.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(w,B){let X=Tt.get(w);X.__webglFramebuffer=B,X.__useDefaultFramebuffer=B===void 0},this.setRenderTarget=function(w,B=0,X=0){E=w,A=B,R=X;let Z=!0,H=null,ct=!1,Mt=!1;if(w){let It=Tt.get(w);if(It.__useDefaultFramebuffer!==void 0)at.bindFramebuffer(P.FRAMEBUFFER,null),Z=!1;else if(It.__webglFramebuffer===void 0)C.setupRenderTarget(w);else if(It.__hasExternalTextures)C.rebindTextures(w,Tt.get(w.texture).__webglTexture,Tt.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){let Dt=w.depthTexture;if(It.__boundDepthTexture!==Dt){if(Dt!==null&&Tt.has(Dt)&&(w.width!==Dt.image.width||w.height!==Dt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");C.setupDepthRenderbuffer(w)}}let Wt=w.texture;(Wt.isData3DTexture||Wt.isDataArrayTexture||Wt.isCompressedArrayTexture)&&(Mt=!0);let Zt=Tt.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(Zt[B])?H=Zt[B][X]:H=Zt[B],ct=!0):w.samples>0&&C.useMultisampledRTT(w)===!1?H=Tt.get(w).__webglMultisampledFramebuffer:Array.isArray(Zt)?H=Zt[X]:H=Zt,T.copy(w.viewport),U.copy(w.scissor),I=w.scissorTest}else T.copy(rt).multiplyScalar(O).floor(),U.copy(nt).multiplyScalar(O).floor(),I=Bt;if(at.bindFramebuffer(P.FRAMEBUFFER,H)&&Z&&at.drawBuffers(w,H),at.viewport(T),at.scissor(U),at.setScissorTest(I),ct){let It=Tt.get(w.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_CUBE_MAP_POSITIVE_X+B,It.__webglTexture,X)}else if(Mt){let It=Tt.get(w.texture),Wt=B||0;P.framebufferTextureLayer(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,It.__webglTexture,X||0,Wt)}v=-1},this.readRenderTargetPixels=function(w,B,X,Z,H,ct,Mt){if(!(w&&w.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Lt=Tt.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&Mt!==void 0&&(Lt=Lt[Mt]),Lt){at.bindFramebuffer(P.FRAMEBUFFER,Lt);try{let It=w.texture,Wt=It.format,Zt=It.type;if(!_t.textureFormatReadable(Wt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!_t.textureTypeReadable(Zt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}B>=0&&B<=w.width-Z&&X>=0&&X<=w.height-H&&P.readPixels(B,X,Z,H,Vt.convert(Wt),Vt.convert(Zt),ct)}finally{let It=E!==null?Tt.get(E).__webglFramebuffer:null;at.bindFramebuffer(P.FRAMEBUFFER,It)}}},this.readRenderTargetPixelsAsync=async function(w,B,X,Z,H,ct,Mt){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Lt=Tt.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&Mt!==void 0&&(Lt=Lt[Mt]),Lt){let It=w.texture,Wt=It.format,Zt=It.type;if(!_t.textureFormatReadable(Wt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!_t.textureTypeReadable(Zt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(B>=0&&B<=w.width-Z&&X>=0&&X<=w.height-H){at.bindFramebuffer(P.FRAMEBUFFER,Lt);let Dt=P.createBuffer();P.bindBuffer(P.PIXEL_PACK_BUFFER,Dt),P.bufferData(P.PIXEL_PACK_BUFFER,ct.byteLength,P.STREAM_READ),P.readPixels(B,X,Z,H,Vt.convert(Wt),Vt.convert(Zt),0);let se=E!==null?Tt.get(E).__webglFramebuffer:null;at.bindFramebuffer(P.FRAMEBUFFER,se);let xe=P.fenceSync(P.SYNC_GPU_COMMANDS_COMPLETE,0);return P.flush(),await Rp(P,xe,4),P.bindBuffer(P.PIXEL_PACK_BUFFER,Dt),P.getBufferSubData(P.PIXEL_PACK_BUFFER,0,ct),P.deleteBuffer(Dt),P.deleteSync(xe),ct}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(w,B=null,X=0){w.isTexture!==!0&&(ar("WebGLRenderer: copyFramebufferToTexture function signature has changed."),B=arguments[0]||null,w=arguments[1]);let Z=Math.pow(2,-X),H=Math.floor(w.image.width*Z),ct=Math.floor(w.image.height*Z),Mt=B!==null?B.x:0,Lt=B!==null?B.y:0;C.setTexture2D(w,0),P.copyTexSubImage2D(P.TEXTURE_2D,X,0,0,Mt,Lt,H,ct),at.unbindTexture()},this.copyTextureToTexture=function(w,B,X=null,Z=null,H=0){w.isTexture!==!0&&(ar("WebGLRenderer: copyTextureToTexture function signature has changed."),Z=arguments[0]||null,w=arguments[1],B=arguments[2],H=arguments[3]||0,X=null);let ct,Mt,Lt,It,Wt,Zt,Dt,se,xe,ve=w.isCompressedTexture?w.mipmaps[H]:w.image;X!==null?(ct=X.max.x-X.min.x,Mt=X.max.y-X.min.y,Lt=X.isBox3?X.max.z-X.min.z:1,It=X.min.x,Wt=X.min.y,Zt=X.isBox3?X.min.z:0):(ct=ve.width,Mt=ve.height,Lt=ve.depth||1,It=0,Wt=0,Zt=0),Z!==null?(Dt=Z.x,se=Z.y,xe=Z.z):(Dt=0,se=0,xe=0);let Qe=Vt.convert(B.format),oe=Vt.convert(B.type),Ut;B.isData3DTexture?(C.setTexture3D(B,0),Ut=P.TEXTURE_3D):B.isDataArrayTexture||B.isCompressedArrayTexture?(C.setTexture2DArray(B,0),Ut=P.TEXTURE_2D_ARRAY):(C.setTexture2D(B,0),Ut=P.TEXTURE_2D),P.pixelStorei(P.UNPACK_FLIP_Y_WEBGL,B.flipY),P.pixelStorei(P.UNPACK_PREMULTIPLY_ALPHA_WEBGL,B.premultiplyAlpha),P.pixelStorei(P.UNPACK_ALIGNMENT,B.unpackAlignment);let Hn=P.getParameter(P.UNPACK_ROW_LENGTH),ae=P.getParameter(P.UNPACK_IMAGE_HEIGHT),yn=P.getParameter(P.UNPACK_SKIP_PIXELS),ji=P.getParameter(P.UNPACK_SKIP_ROWS),on=P.getParameter(P.UNPACK_SKIP_IMAGES);P.pixelStorei(P.UNPACK_ROW_LENGTH,ve.width),P.pixelStorei(P.UNPACK_IMAGE_HEIGHT,ve.height),P.pixelStorei(P.UNPACK_SKIP_PIXELS,It),P.pixelStorei(P.UNPACK_SKIP_ROWS,Wt),P.pixelStorei(P.UNPACK_SKIP_IMAGES,Zt);let Gs=w.isDataArrayTexture||w.isData3DTexture,ye=B.isDataArrayTexture||B.isData3DTexture;if(w.isRenderTargetTexture||w.isDepthTexture){let In=Tt.get(w),Xs=Tt.get(B),mn=Tt.get(In.__renderTarget),ri=Tt.get(Xs.__renderTarget);at.bindFramebuffer(P.READ_FRAMEBUFFER,mn.__webglFramebuffer),at.bindFramebuffer(P.DRAW_FRAMEBUFFER,ri.__webglFramebuffer);for(let oi=0;oi<Lt;oi++)Gs&&P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,Tt.get(w).__webglTexture,H,Zt+oi),w.isDepthTexture?(ye&&P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,Tt.get(B).__webglTexture,H,xe+oi),P.blitFramebuffer(It,Wt,ct,Mt,Dt,se,ct,Mt,P.DEPTH_BUFFER_BIT,P.NEAREST)):ye?P.copyTexSubImage3D(Ut,H,Dt,se,xe+oi,It,Wt,ct,Mt):P.copyTexSubImage2D(Ut,H,Dt,se,xe+oi,It,Wt,ct,Mt);at.bindFramebuffer(P.READ_FRAMEBUFFER,null),at.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else ye?w.isDataTexture||w.isData3DTexture?P.texSubImage3D(Ut,H,Dt,se,xe,ct,Mt,Lt,Qe,oe,ve.data):B.isCompressedArrayTexture?P.compressedTexSubImage3D(Ut,H,Dt,se,xe,ct,Mt,Lt,Qe,ve.data):P.texSubImage3D(Ut,H,Dt,se,xe,ct,Mt,Lt,Qe,oe,ve):w.isDataTexture?P.texSubImage2D(P.TEXTURE_2D,H,Dt,se,ct,Mt,Qe,oe,ve.data):w.isCompressedTexture?P.compressedTexSubImage2D(P.TEXTURE_2D,H,Dt,se,ve.width,ve.height,Qe,ve.data):P.texSubImage2D(P.TEXTURE_2D,H,Dt,se,ct,Mt,Qe,oe,ve);P.pixelStorei(P.UNPACK_ROW_LENGTH,Hn),P.pixelStorei(P.UNPACK_IMAGE_HEIGHT,ae),P.pixelStorei(P.UNPACK_SKIP_PIXELS,yn),P.pixelStorei(P.UNPACK_SKIP_ROWS,ji),P.pixelStorei(P.UNPACK_SKIP_IMAGES,on),H===0&&B.generateMipmaps&&P.generateMipmap(Ut),at.unbindTexture()},this.copyTextureToTexture3D=function(w,B,X=null,Z=null,H=0){return w.isTexture!==!0&&(ar("WebGLRenderer: copyTextureToTexture3D function signature has changed."),X=arguments[0]||null,Z=arguments[1]||null,w=arguments[2],B=arguments[3],H=arguments[4]||0),ar('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(w,B,X,Z,H)},this.initRenderTarget=function(w){Tt.get(w).__webglFramebuffer===void 0&&C.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?C.setTextureCube(w,0):w.isData3DTexture?C.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?C.setTexture2DArray(w,0):C.setTexture2D(w,0),at.unbindTexture()},this.resetState=function(){A=0,R=0,E=null,at.reset(),ee.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Kn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorspace=ne._getDrawingBufferColorSpace(t),e.unpackColorSpace=ne._getUnpackColorSpace()}};var Do=class extends Fe{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new On,this.environmentIntensity=1,this.environmentRotation=new On,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}},rc=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=Vl,this.updateRanges=[],this.version=0,this.uuid=Jn()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,i){t*=this.stride,i*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[i+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Jn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),i=new this.constructor(e,this.stride);return i.setUsage(this.usage),i}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Jn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},Ge=new N,Uo=class n{constructor(t,e,i,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=i,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,i=this.data.count;e<i;e++)Ge.fromBufferAttribute(this,e),Ge.applyMatrix4(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Ge.fromBufferAttribute(this,e),Ge.applyNormalMatrix(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Ge.fromBufferAttribute(this,e),Ge.transformDirection(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}getComponent(t,e){let i=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(i=Tn(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=ce(i,this.array)),this.data.array[t*this.data.stride+this.offset+e]=i,this}setX(t,e){return this.normalized&&(e=ce(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=ce(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=ce(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=ce(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=Tn(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=Tn(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=Tn(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=Tn(e,this.array)),e}setXY(t,e,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=ce(e,this.array),i=ce(i,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=i,this}setXYZ(t,e,i,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=ce(e,this.array),i=ce(i,this.array),s=ce(s,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=ce(e,this.array),i=ce(i,this.array),s=ce(s,this.array),r=ce(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new Ye(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new n(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},Si=class extends ii{static get type(){return"SpriteMaterial"}constructor(t){super(),this.isSpriteMaterial=!0,this.color=new Jt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},gs,nr=new N,xs=new N,_s=new N,vs=new Ht,ir=new Ht,rd=new fe,lo=new N,sr=new N,co=new N,Tu=new Ht,Qa=new Ht,Eu=new Ht,$i=class extends Fe{constructor(t=new Si){if(super(),this.isSprite=!0,this.type="Sprite",gs===void 0){gs=new qe;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new rc(e,5);gs.setIndex([0,1,2,0,2,3]),gs.setAttribute("position",new Uo(i,3,0,!1)),gs.setAttribute("uv",new Uo(i,2,3,!1))}this.geometry=gs,this.material=t,this.center=new Ht(.5,.5)}raycast(t,e){t.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),xs.setFromMatrixScale(this.matrixWorld),rd.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),_s.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&xs.multiplyScalar(-_s.z);let i=this.material.rotation,s,r;i!==0&&(r=Math.cos(i),s=Math.sin(i));let a=this.center;ho(lo.set(-.5,-.5,0),_s,a,xs,s,r),ho(sr.set(.5,-.5,0),_s,a,xs,s,r),ho(co.set(.5,.5,0),_s,a,xs,s,r),Tu.set(0,0),Qa.set(1,0),Eu.set(1,1);let o=t.ray.intersectTriangle(lo,sr,co,!1,nr);if(o===null&&(ho(sr.set(-.5,.5,0),_s,a,xs,s,r),Qa.set(0,1),o=t.ray.intersectTriangle(lo,co,sr,!1,nr),o===null))return;let l=t.ray.origin.distanceTo(nr);l<t.near||l>t.far||e.push({distance:l,point:nr.clone(),uv:xi.getInterpolation(nr,lo,sr,co,Tu,Qa,Eu,new Ht),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}};function ho(n,t,e,i,s,r){vs.subVectors(n,e).addScalar(.5).multiply(i),s!==void 0?(ir.x=r*vs.x-s*vs.y,ir.y=s*vs.x+r*vs.y):ir.copy(vs),n.copy(t),n.x+=ir.x,n.y+=ir.y,n.applyMatrix4(rd)}var Us=class extends ii{static get type(){return"LineBasicMaterial"}constructor(t){super(),this.isLineBasicMaterial=!0,this.color=new Jt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},No=new N,Fo=new N,Au=new fe,rr=new Vi,uo=new Is,tl=new N,Cu=new N,oc=class extends Fe{constructor(t=new qe,e=new Us){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,i=[0];for(let s=1,r=e.count;s<r;s++)No.fromBufferAttribute(e,s-1),Fo.fromBufferAttribute(e,s),i[s]=i[s-1],i[s]+=No.distanceTo(Fo);t.setAttribute("lineDistance",new Ae(i,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){let i=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),uo.copy(i.boundingSphere),uo.applyMatrix4(s),uo.radius+=r,t.ray.intersectsSphere(uo)===!1)return;Au.copy(s).invert(),rr.copy(t.ray).applyMatrix4(Au);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,h=i.index,p=i.attributes.position;if(h!==null){let d=Math.max(0,a.start),g=Math.min(h.count,a.start+a.count);for(let x=d,f=g-1;x<f;x+=c){let u=h.getX(x),y=h.getX(x+1),_=fo(this,t,rr,l,u,y);_&&e.push(_)}if(this.isLineLoop){let x=h.getX(g-1),f=h.getX(d),u=fo(this,t,rr,l,x,f);u&&e.push(u)}}else{let d=Math.max(0,a.start),g=Math.min(p.count,a.start+a.count);for(let x=d,f=g-1;x<f;x+=c){let u=fo(this,t,rr,l,x,x+1);u&&e.push(u)}if(this.isLineLoop){let x=fo(this,t,rr,l,g-1,d);x&&e.push(x)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function fo(n,t,e,i,s,r){let a=n.geometry.attributes.position;if(No.fromBufferAttribute(a,s),Fo.fromBufferAttribute(a,r),e.distanceSqToSegment(No,Fo,tl,Cu)>i)return;tl.applyMatrix4(n.matrixWorld);let l=t.ray.origin.distanceTo(tl);if(!(l<t.near||l>t.far))return{distance:l,point:Cu.clone().applyMatrix4(n.matrixWorld),index:s,face:null,faceIndex:null,barycoord:null,object:n}}var Ru=new N,Pu=new N,gr=class extends oc{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,i=[];for(let s=0,r=e.count;s<r;s+=2)Ru.fromBufferAttribute(e,s),Pu.fromBufferAttribute(e,s+1),i[s]=s===0?0:i[s-1],i[s+1]=i[s]+Ru.distanceTo(Pu);t.setAttribute("lineDistance",new Ae(i,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var Ns=class extends dn{constructor(t,e,i,s,r,a,o,l,c){super(t,e,i,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var ko=class n extends qe{constructor(t=1,e=32,i=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));let l=Math.min(a+o,Math.PI),c=0,h=[],m=new N,p=new N,d=[],g=[],x=[],f=[];for(let u=0;u<=i;u++){let y=[],_=u/i,b=0;u===0&&a===0?b=.5/e:u===i&&l===Math.PI&&(b=-.5/e);for(let L=0;L<=e;L++){let A=L/e;m.x=-t*Math.cos(s+A*r)*Math.sin(a+_*o),m.y=t*Math.cos(a+_*o),m.z=t*Math.sin(s+A*r)*Math.sin(a+_*o),g.push(m.x,m.y,m.z),p.copy(m).normalize(),x.push(p.x,p.y,p.z),f.push(A+b,1-_),y.push(c++)}h.push(y)}for(let u=0;u<i;u++)for(let y=0;y<e;y++){let _=h[u][y+1],b=h[u][y],L=h[u+1][y],A=h[u+1][y+1];(u!==0||a>0)&&d.push(_,b,A),(u!==i-1||l<Math.PI)&&d.push(b,L,A)}this.setIndex(d),this.setAttribute("position",new Ae(g,3)),this.setAttribute("normal",new Ae(x,3)),this.setAttribute("uv",new Ae(f,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var sn=class extends ii{static get type(){return"MeshStandardMaterial"}constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.color=new Jt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Jt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=qu,this.normalScale=new Ht(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new On,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};function po(n,t,e){return!n||!e&&n.constructor===t?n:typeof t.BYTES_PER_ELEMENT=="number"?new t(n):Array.prototype.slice.call(n)}function T_(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}var Fs=class{constructor(t,e,i,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(i),this.sampleValues=e,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,i=this._cachedIndex,s=e[i],r=e[i-1];n:{t:{let a;e:{i:if(!(t<s)){for(let o=i+2;;){if(s===void 0){if(t<r)break i;return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=s,s=e[++i],t<s)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(i=2,r=o);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=e[--i-1],t>=r)break t}a=i,i=0;break e}break n}for(;i<a;){let o=i+a>>>1;t<e[o]?a=o:i=o+1}if(s=e[i],r=e[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=i[r+a];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},ac=class extends Fs{constructor(t,e,i,s){super(t,e,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Rh,endingEnd:Rh}}intervalChanged_(t,e,i){let s=this.parameterPositions,r=t-2,a=t+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Ph:r=t,o=2*e-i;break;case Lh:r=s.length-2,o=e+s[r]-s[r+1];break;default:r=t,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case Ph:a=t,l=2*i-e;break;case Lh:a=1,l=i+s[1]-s[0];break;default:a=t-1,l=e}let c=(i-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-i),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,m=this._offsetNext,p=this._weightPrev,d=this._weightNext,g=(i-e)/(s-e),x=g*g,f=x*g,u=-p*f+2*p*x-p*g,y=(1+p)*f+(-1.5-2*p)*x+(-.5+p)*g+1,_=(-1-d)*f+(1.5+d)*x+.5*g,b=d*f-d*x;for(let L=0;L!==o;++L)r[L]=u*a[h+L]+y*a[c+L]+_*a[l+L]+b*a[m+L];return r}},lc=class extends Fs{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(i-e)/(s-e),m=1-h;for(let p=0;p!==o;++p)r[p]=a[c+p]*m+a[l+p]*h;return r}},cc=class extends Fs{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t){return this.copySampleValue_(t-1)}},Rn=class{constructor(t,e,i,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=po(e,this.TimeBufferType),this.values=po(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,i;if(e.toJSON!==this.toJSON)i=e.toJSON(t);else{i={name:t.name,times:po(t.times,Array),values:po(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(i.interpolation=s)}return i.type=t.ValueTypeName,i}InterpolantFactoryMethodDiscrete(t){return new cc(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new lc(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new ac(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case yo:e=this.InterpolantFactoryMethodDiscrete;break;case Hl:e=this.InterpolantFactoryMethodLinear;break;case Ea:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return console.warn("THREE.KeyframeTrack:",i),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return yo;case this.InterpolantFactoryMethodLinear:return Hl;case this.InterpolantFactoryMethodSmooth:return Ea}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]*=t}return this}trim(t,e){let i=this.times,s=i.length,r=0,a=s-1;for(;r!==s&&i[r]<t;)++r;for(;a!==-1&&i[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let i=this.times,s=this.values,r=i.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(s!==void 0&&T_(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===Ea,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(s)l=!0;else{let m=o*i,p=m-i,d=m+i;for(let g=0;g!==i;++g){let x=e[m+g];if(x!==e[p+g]||x!==e[d+g]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let m=o*i,p=a*i;for(let d=0;d!==i;++d)e[p+d]=e[m+d]}++a}}if(r>0){t[a]=t[r];for(let o=r*i,l=a*i,c=0;c!==i;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*i)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),i=this.constructor,s=new i(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};Rn.prototype.TimeBufferType=Float32Array;Rn.prototype.ValueBufferType=Float32Array;Rn.prototype.DefaultInterpolation=Hl;var Wi=class extends Rn{constructor(t,e,i){super(t,e,i)}};Wi.prototype.ValueTypeName="bool";Wi.prototype.ValueBufferType=Array;Wi.prototype.DefaultInterpolation=yo;Wi.prototype.InterpolantFactoryMethodLinear=void 0;Wi.prototype.InterpolantFactoryMethodSmooth=void 0;var hc=class extends Rn{};hc.prototype.ValueTypeName="color";var uc=class extends Rn{};uc.prototype.ValueTypeName="number";var dc=class extends Fs{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(i-e)/(s-e),c=t*o;for(let h=c+o;c!==h;c+=4)Cn.slerpFlat(r,0,a,c-o,a,c,l);return r}},Oo=class extends Rn{InterpolantFactoryMethodLinear(t){return new dc(this.times,this.values,this.getValueSize(),t)}};Oo.prototype.ValueTypeName="quaternion";Oo.prototype.InterpolantFactoryMethodSmooth=void 0;var Gi=class extends Rn{constructor(t,e,i){super(t,e,i)}};Gi.prototype.ValueTypeName="string";Gi.prototype.ValueBufferType=Array;Gi.prototype.DefaultInterpolation=yo;Gi.prototype.InterpolantFactoryMethodLinear=void 0;Gi.prototype.InterpolantFactoryMethodSmooth=void 0;var fc=class extends Rn{};fc.prototype.ValueTypeName="vector";var pc=class{constructor(t,e,i){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,m){return c.push(h,m),this},this.removeHandler=function(h){let m=c.indexOf(h);return m!==-1&&c.splice(m,2),this},this.getHandler=function(h){for(let m=0,p=c.length;m<p;m+=2){let d=c[m],g=c[m+1];if(d.global&&(d.lastIndex=0),d.test(h))return g}return null}}},E_=new pc,mc=class{constructor(t){this.manager=t!==void 0?t:E_,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let i=this;return new Promise(function(s,r){i.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}};mc.DEFAULT_MATERIAL_NAME="__DEFAULT";var xr=class extends Fe{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Jt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}},Bo=class extends xr{constructor(t,e,i){super(t,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Fe.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Jt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}},el=new fe,Lu=new N,Iu=new N,zo=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ht(512,512),this.map=null,this.mapPass=null,this.matrix=new fe,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new mr,this._frameExtents=new Ht(1,1),this._viewportCount=1,this._viewports=[new de(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera,i=this.matrix;Lu.setFromMatrixPosition(t.matrixWorld),e.position.copy(Lu),Iu.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Iu),e.updateMatrixWorld(),el.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(el),i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(el)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}};var Du=new fe,or=new N,nl=new N,gc=class extends zo{constructor(){super(new Ve(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new Ht(4,2),this._viewportCount=6,this._viewports=[new de(2,1,1,1),new de(0,1,1,1),new de(3,1,1,1),new de(1,1,1,1),new de(3,0,1,1),new de(1,0,1,1)],this._cubeDirections=[new N(1,0,0),new N(-1,0,0),new N(0,0,1),new N(0,0,-1),new N(0,1,0),new N(0,-1,0)],this._cubeUps=[new N(0,1,0),new N(0,1,0),new N(0,1,0),new N(0,1,0),new N(0,0,1),new N(0,0,-1)]}updateMatrices(t,e=0){let i=this.camera,s=this.matrix,r=t.distance||i.far;r!==i.far&&(i.far=r,i.updateProjectionMatrix()),or.setFromMatrixPosition(t.matrixWorld),i.position.copy(or),nl.copy(i.position),nl.add(this._cubeDirections[e]),i.up.copy(this._cubeUps[e]),i.lookAt(nl),i.updateMatrixWorld(),s.makeTranslation(-or.x,-or.y,-or.z),Du.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Du)}},Ho=class extends xr{constructor(t,e,i=0,s=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=s,this.shadow=new gc}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}},xc=class extends zo{constructor(){super(new Ro(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},_r=class extends xr{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Fe.DEFAULT_UP),this.updateMatrix(),this.target=new Fe,this.shadow=new xc}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}};var Pc="\\[\\]\\.:\\/",A_=new RegExp("["+Pc+"]","g"),Lc="[^"+Pc+"]",C_="[^"+Pc.replace("\\.","")+"]",R_=/((?:WC+[\/:])*)/.source.replace("WC",Lc),P_=/(WCOD+)?/.source.replace("WCOD",C_),L_=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Lc),I_=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Lc),D_=new RegExp("^"+R_+P_+L_+I_+"$"),U_=["material","materials","bones","map"],_c=class{constructor(t,e,i){let s=i||be.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(t,e)}setValue(t,e){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].unbind()}},be=class n{constructor(t,e,i){this.path=e,this.parsedPath=i||n.parseTrackName(e),this.node=n.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new n.Composite(t,e,i):new n(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(A_,"")}static parseTrackName(t){let e=D_.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);U_.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=i(o.children);if(l)return l}return null},s=i(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)t[e++]=i[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,i=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=n.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=e.objectIndex;switch(i){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(c!==void 0){if(t[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[s];if(a===void 0){let c=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.needsUpdate!==void 0?o=this.Versioning.NeedsUpdate:t.matrixWorldNeedsUpdate!==void 0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};be.Composite=_c;be.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};be.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};be.prototype.GetterByBindingType=[be.prototype._getValue_direct,be.prototype._getValue_array,be.prototype._getValue_arrayElement,be.prototype._getValue_toArray];be.prototype.SetterByBindingTypeAndVersioning=[[be.prototype._setValue_direct,be.prototype._setValue_direct_setNeedsUpdate,be.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[be.prototype._setValue_array,be.prototype._setValue_array_setNeedsUpdate,be.prototype._setValue_array_setMatrixWorldNeedsUpdate],[be.prototype._setValue_arrayElement,be.prototype._setValue_arrayElement_setNeedsUpdate,be.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[be.prototype._setValue_fromArray,be.prototype._setValue_fromArray_setNeedsUpdate,be.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Kv=new Float32Array(1);var Uu=new fe,Vo=class{constructor(t,e,i=0,s=1/0){this.ray=new Vi(t,e),this.near=i,this.far=s,this.camera=null,this.layers=new pr,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return Uu.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Uu),this}intersectObject(t,e=!0,i=[]){return vc(t,this,i,e),i.sort(Nu),i}intersectObjects(t,e=!0,i=[]){for(let s=0,r=t.length;s<r;s++)vc(t[s],this,i,e);return i.sort(Nu),i}};function Nu(n,t){return n.distance-t.distance}function vc(n,t,e,i){let s=!0;if(n.layers.test(t.layers)&&n.raycast(t,e)===!1&&(s=!1),s===!0&&i===!0){let r=n.children;for(let a=0,o=r.length;a<o;a++)vc(r[a],t,e,!0)}}var wi=class{constructor(t=1,e=0,i=0){return this.radius=t,this.phi=e,this.theta=i,this}set(t,e,i){return this.radius=t,this.phi=e,this.theta=i,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=Math.max(1e-6,Math.min(Math.PI-1e-6,this.phi)),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,i){return this.radius=Math.sqrt(t*t+e*e+i*i),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,i),this.phi=Math.acos(He(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var $o=class extends ei{constructor(t,e=null){super(),this.object=t,this.domElement=e,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(){}disconnect(){}dispose(){}update(){}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"170"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="170");var od={type:"change"},Dc={type:"start"},ld={type:"end"},Zo=new Vi,ad=new hn,N_=Math.cos(70*je.DEG2RAD),Le=new N,rn=2*Math.PI,pe={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},Ic=1e-6,Yo=class extends $o{constructor(t,e=null){super(t,e),this.state=pe.NONE,this.enabled=!0,this.target=new N,this.cursor=new N,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Xi.ROTATE,MIDDLE:Xi.DOLLY,RIGHT:Xi.PAN},this.touches={ONE:Zi.ROTATE,TWO:Zi.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this._lastPosition=new N,this._lastQuaternion=new Cn,this._lastTargetPosition=new N,this._quat=new Cn().setFromUnitVectors(t.up,new N(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new wi,this._sphericalDelta=new wi,this._scale=1,this._panOffset=new N,this._rotateStart=new Ht,this._rotateEnd=new Ht,this._rotateDelta=new Ht,this._panStart=new Ht,this._panEnd=new Ht,this._panDelta=new Ht,this._dollyStart=new Ht,this._dollyEnd=new Ht,this._dollyDelta=new Ht,this._dollyDirection=new N,this._mouse=new Ht,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=k_.bind(this),this._onPointerDown=F_.bind(this),this._onPointerUp=O_.bind(this),this._onContextMenu=G_.bind(this),this._onMouseWheel=H_.bind(this),this._onKeyDown=V_.bind(this),this._onTouchStart=$_.bind(this),this._onTouchMove=W_.bind(this),this._onMouseDown=B_.bind(this),this._onMouseMove=z_.bind(this),this._interceptControlDown=X_.bind(this),this._interceptControlUp=Z_.bind(this),this.domElement!==null&&this.connect(),this.update()}connect(){this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(t){t.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=t}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(od),this.update(),this.state=pe.NONE}update(t=null){let e=this.object.position;Le.copy(e).sub(this.target),Le.applyQuaternion(this._quat),this._spherical.setFromVector3(Le),this.autoRotate&&this.state===pe.NONE&&this._rotateLeft(this._getAutoRotationAngle(t)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let i=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(i)&&isFinite(s)&&(i<-Math.PI?i+=rn:i>Math.PI&&(i-=rn),s<-Math.PI?s+=rn:s>Math.PI&&(s-=rn),i<=s?this._spherical.theta=Math.max(i,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(i+s)/2?Math.max(i,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let a=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=a!=this._spherical.radius}if(Le.setFromSpherical(this._spherical),Le.applyQuaternion(this._quatInverse),e.copy(this.target).add(Le),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let a=null;if(this.object.isPerspectiveCamera){let o=Le.length();a=this._clampDistance(o*this._scale);let l=o-a;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),r=!!l}else if(this.object.isOrthographicCamera){let o=new N(this._mouse.x,this._mouse.y,0);o.unproject(this.object);let l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=l!==this.object.zoom;let c=new N(this._mouse.x,this._mouse.y,0);c.unproject(this.object),this.object.position.sub(c).add(o),this.object.updateMatrixWorld(),a=Le.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;a!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(a).add(this.object.position):(Zo.origin.copy(this.object.position),Zo.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(Zo.direction))<N_?this.object.lookAt(this.target):(ad.setFromNormalAndCoplanarPoint(this.object.up,this.target),Zo.intersectPlane(ad,this.target))))}else if(this.object.isOrthographicCamera){let a=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),a!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>Ic||8*(1-this._lastQuaternion.dot(this.object.quaternion))>Ic||this._lastTargetPosition.distanceToSquared(this.target)>Ic?(this.dispatchEvent(od),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(t){return t!==null?rn/60*this.autoRotateSpeed*t:rn/60/60*this.autoRotateSpeed}_getZoomScale(t){let e=Math.abs(t*.01);return Math.pow(.95,this.zoomSpeed*e)}_rotateLeft(t){this._sphericalDelta.theta-=t}_rotateUp(t){this._sphericalDelta.phi-=t}_panLeft(t,e){Le.setFromMatrixColumn(e,0),Le.multiplyScalar(-t),this._panOffset.add(Le)}_panUp(t,e){this.screenSpacePanning===!0?Le.setFromMatrixColumn(e,1):(Le.setFromMatrixColumn(e,0),Le.crossVectors(this.object.up,Le)),Le.multiplyScalar(t),this._panOffset.add(Le)}_pan(t,e){let i=this.domElement;if(this.object.isPerspectiveCamera){let s=this.object.position;Le.copy(s).sub(this.target);let r=Le.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*t*r/i.clientHeight,this.object.matrix),this._panUp(2*e*r/i.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(t*(this.object.right-this.object.left)/this.object.zoom/i.clientWidth,this.object.matrix),this._panUp(e*(this.object.top-this.object.bottom)/this.object.zoom/i.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(t,e){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let i=this.domElement.getBoundingClientRect(),s=t-i.left,r=e-i.top,a=i.width,o=i.height;this._mouse.x=s/a*2-1,this._mouse.y=-(r/o)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(t){return Math.max(this.minDistance,Math.min(this.maxDistance,t))}_handleMouseDownRotate(t){this._rotateStart.set(t.clientX,t.clientY)}_handleMouseDownDolly(t){this._updateZoomParameters(t.clientX,t.clientX),this._dollyStart.set(t.clientX,t.clientY)}_handleMouseDownPan(t){this._panStart.set(t.clientX,t.clientY)}_handleMouseMoveRotate(t){this._rotateEnd.set(t.clientX,t.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(rn*this._rotateDelta.x/e.clientHeight),this._rotateUp(rn*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(t){this._dollyEnd.set(t.clientX,t.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(t){this._panEnd.set(t.clientX,t.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(t){this._updateZoomParameters(t.clientX,t.clientY),t.deltaY<0?this._dollyIn(this._getZoomScale(t.deltaY)):t.deltaY>0&&this._dollyOut(this._getZoomScale(t.deltaY)),this.update()}_handleKeyDown(t){let e=!1;switch(t.code){case this.keys.UP:t.ctrlKey||t.metaKey||t.shiftKey?this._rotateUp(rn*this.rotateSpeed/this.domElement.clientHeight):this._pan(0,this.keyPanSpeed),e=!0;break;case this.keys.BOTTOM:t.ctrlKey||t.metaKey||t.shiftKey?this._rotateUp(-rn*this.rotateSpeed/this.domElement.clientHeight):this._pan(0,-this.keyPanSpeed),e=!0;break;case this.keys.LEFT:t.ctrlKey||t.metaKey||t.shiftKey?this._rotateLeft(rn*this.rotateSpeed/this.domElement.clientHeight):this._pan(this.keyPanSpeed,0),e=!0;break;case this.keys.RIGHT:t.ctrlKey||t.metaKey||t.shiftKey?this._rotateLeft(-rn*this.rotateSpeed/this.domElement.clientHeight):this._pan(-this.keyPanSpeed,0),e=!0;break}e&&(t.preventDefault(),this.update())}_handleTouchStartRotate(t){if(this._pointers.length===1)this._rotateStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._rotateStart.set(i,s)}}_handleTouchStartPan(t){if(this._pointers.length===1)this._panStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panStart.set(i,s)}}_handleTouchStartDolly(t){let e=this._getSecondPointerPosition(t),i=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(i*i+s*s);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enablePan&&this._handleTouchStartPan(t)}_handleTouchStartDollyRotate(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enableRotate&&this._handleTouchStartRotate(t)}_handleTouchMoveRotate(t){if(this._pointers.length==1)this._rotateEnd.set(t.pageX,t.pageY);else{let i=this._getSecondPointerPosition(t),s=.5*(t.pageX+i.x),r=.5*(t.pageY+i.y);this._rotateEnd.set(s,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(rn*this._rotateDelta.x/e.clientHeight),this._rotateUp(rn*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(t){if(this._pointers.length===1)this._panEnd.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panEnd.set(i,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(t){let e=this._getSecondPointerPosition(t),i=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(i*i+s*s);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let a=(t.pageX+e.x)*.5,o=(t.pageY+e.y)*.5;this._updateZoomParameters(a,o)}_handleTouchMoveDollyPan(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enablePan&&this._handleTouchMovePan(t)}_handleTouchMoveDollyRotate(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enableRotate&&this._handleTouchMoveRotate(t)}_addPointer(t){this._pointers.push(t.pointerId)}_removePointer(t){delete this._pointerPositions[t.pointerId];for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId){this._pointers.splice(e,1);return}}_isTrackingPointer(t){for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId)return!0;return!1}_trackPointer(t){let e=this._pointerPositions[t.pointerId];e===void 0&&(e=new Ht,this._pointerPositions[t.pointerId]=e),e.set(t.pageX,t.pageY)}_getSecondPointerPosition(t){let e=t.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[e]}_customWheelEvent(t){let e=t.deltaMode,i={clientX:t.clientX,clientY:t.clientY,deltaY:t.deltaY};switch(e){case 1:i.deltaY*=16;break;case 2:i.deltaY*=100;break}return t.ctrlKey&&!this._controlActive&&(i.deltaY*=10),i}};function F_(n){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(n.pointerId),this.domElement.addEventListener("pointermove",this._onPointerMove),this.domElement.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(n)&&(this._addPointer(n),n.pointerType==="touch"?this._onTouchStart(n):this._onMouseDown(n)))}function k_(n){this.enabled!==!1&&(n.pointerType==="touch"?this._onTouchMove(n):this._onMouseMove(n))}function O_(n){switch(this._removePointer(n),this._pointers.length){case 0:this.domElement.releasePointerCapture(n.pointerId),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(ld),this.state=pe.NONE;break;case 1:let t=this._pointers[0],e=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:e.x,pageY:e.y});break}}function B_(n){let t;switch(n.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case Xi.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(n),this.state=pe.DOLLY;break;case Xi.ROTATE:if(n.ctrlKey||n.metaKey||n.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(n),this.state=pe.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(n),this.state=pe.ROTATE}break;case Xi.PAN:if(n.ctrlKey||n.metaKey||n.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(n),this.state=pe.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(n),this.state=pe.PAN}break;default:this.state=pe.NONE}this.state!==pe.NONE&&this.dispatchEvent(Dc)}function z_(n){switch(this.state){case pe.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(n);break;case pe.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(n);break;case pe.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(n);break}}function H_(n){this.enabled===!1||this.enableZoom===!1||this.state!==pe.NONE||(n.preventDefault(),this.dispatchEvent(Dc),this._handleMouseWheel(this._customWheelEvent(n)),this.dispatchEvent(ld))}function V_(n){this.enabled===!1||this.enablePan===!1||this._handleKeyDown(n)}function $_(n){switch(this._trackPointer(n),this._pointers.length){case 1:switch(this.touches.ONE){case Zi.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(n),this.state=pe.TOUCH_ROTATE;break;case Zi.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(n),this.state=pe.TOUCH_PAN;break;default:this.state=pe.NONE}break;case 2:switch(this.touches.TWO){case Zi.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(n),this.state=pe.TOUCH_DOLLY_PAN;break;case Zi.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(n),this.state=pe.TOUCH_DOLLY_ROTATE;break;default:this.state=pe.NONE}break;default:this.state=pe.NONE}this.state!==pe.NONE&&this.dispatchEvent(Dc)}function W_(n){switch(this._trackPointer(n),this.state){case pe.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(n),this.update();break;case pe.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(n),this.update();break;case pe.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(n),this.update();break;case pe.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(n),this.update();break;default:this.state=pe.NONE}}function G_(n){this.enabled!==!1&&n.preventDefault()}function X_(n){n.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function Z_(n){n.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}var br=new N;function vn(n,t,e,i,s,r){let a=2*Math.PI*s/4,o=Math.max(r-2*s,0),l=Math.PI/4;br.copy(t),br[i]=0,br.normalize();let c=.5*a/(a+o),h=1-br.angleTo(n)/l;return Math.sign(br[e])===1?h*c:o/(a+o)+c+c*(1-h)}var qo=class extends si{constructor(t=1,e=1,i=1,s=2,r=.1){if(s=s*2+1,r=Math.min(t/2,e/2,i/2,r),super(1,1,1,s,s,s),s===1)return;let a=this.toNonIndexed();this.index=null,this.attributes.position=a.attributes.position,this.attributes.normal=a.attributes.normal,this.attributes.uv=a.attributes.uv;let o=new N,l=new N,c=new N(t,e,i).divideScalar(2).subScalar(r),h=this.attributes.position.array,m=this.attributes.normal.array,p=this.attributes.uv.array,d=h.length/6,g=new N,x=.5/s;for(let f=0,u=0;f<h.length;f+=3,u+=2)switch(o.fromArray(h,f),l.copy(o),l.x-=Math.sign(l.x)*x,l.y-=Math.sign(l.y)*x,l.z-=Math.sign(l.z)*x,l.normalize(),h[f+0]=c.x*Math.sign(o.x)+l.x*r,h[f+1]=c.y*Math.sign(o.y)+l.y*r,h[f+2]=c.z*Math.sign(o.z)+l.z*r,m[f+0]=l.x,m[f+1]=l.y,m[f+2]=l.z,Math.floor(f/d)){case 0:g.set(1,0,0),p[u+0]=vn(g,l,"z","y",r,i),p[u+1]=1-vn(g,l,"y","z",r,e);break;case 1:g.set(-1,0,0),p[u+0]=1-vn(g,l,"z","y",r,i),p[u+1]=1-vn(g,l,"y","z",r,e);break;case 2:g.set(0,1,0),p[u+0]=1-vn(g,l,"x","z",r,t),p[u+1]=vn(g,l,"z","x",r,i);break;case 3:g.set(0,-1,0),p[u+0]=1-vn(g,l,"x","z",r,t),p[u+1]=1-vn(g,l,"z","x",r,i);break;case 4:g.set(0,0,1),p[u+0]=1-vn(g,l,"x","y",r,t),p[u+1]=1-vn(g,l,"y","x",r,e);break;case 5:g.set(0,0,-1),p[u+0]=vn(g,l,"x","y",r,t),p[u+1]=1-vn(g,l,"y","x",r,e);break}}};var jo=class{constructor(){this.current=new Map,this.next=new Map}_get(t,e,i){let s=t+":"+e.join(",");return this.next.has(s)||this.next.set(s,this.current.get(s)??i(...e)),this.next.get(s)}box(...t){return this._get("box",t,Y_)}wedge(...t){return this._get("wedge",t,q_)}rounded(...t){return this._get("rounded",t,(...e)=>new qo(...e))}pot(t){return this._get("pot",[t],e=>new ko(e,28,14,0,Math.PI*2,Math.PI*.5,Math.PI*.5))}finishBuild(){for(let[t,e]of this.current)this.next.has(t)||e.dispose();this.current=this.next,this.next=new Map}};function cd(n){switch(n){case"brick":return[1,1.008];case"tile":return[1.2,1.2];case"wood":return[.8,.8];default:return[1.2,1.2]}}function Y_(n,t,e,i,s,r=!1){let a=new si(n,t,e),o=a.attributes.uv,l=[[e,t],[e,t],[n,e],[n,e],[n,t],[n,t]];for(let c=0;c<6;c++)for(let h=0;h<4;h++){let m=c*4+h;o.setXY(m,o.getX(m)*l[c][0]/i,o.getY(m)*l[c][1]/s)}return r&&a.translate(n/2,0,0),a}function q_(n,t,e,i,s,r,a){let o=a==="x0"?n:t,l=a==="x0"?t:n,c={a:[o,e,s],b:[l,e,s],c:[l,e+i,s],d:[o,e,r],e:[l,e,r],f:[l,e+i,r]},h=[(o+l)/2,e+i/3,(s+r)/2],m=[[c.a,c.d,c.e],[c.a,c.e,c.b],[c.b,c.e,c.f],[c.b,c.f,c.c],[c.a,c.b,c.c],[c.d,c.f,c.e],[c.a,c.c,c.f],[c.a,c.f,c.d]],p=[],d=[],g=new N,x=new N,f=new N,u=new N;for(let _ of m){g.set(_[1][0]-_[0][0],_[1][1]-_[0][1],_[1][2]-_[0][2]),x.set(_[2][0]-_[0][0],_[2][1]-_[0][1],_[2][2]-_[0][2]),f.crossVectors(g,x),u.set((_[0][0]+_[1][0]+_[2][0])/3-h[0],(_[0][1]+_[1][1]+_[2][1])/3-h[1],(_[0][2]+_[1][2]+_[2][2])/3-h[2]);let b=f.dot(u)<0?[_[0],_[2],_[1]]:_;for(let L of b)p.push(...L),d.push(L[0]/1.2,(L[2]+L[1])/1.2)}let y=new qe;return y.setAttribute("position",new Ae(p,3)),y.setAttribute("uv",new Ae(d,2)),y.computeVertexNormals(),y}function hd(n,t,e,i){let s=new wi().setFromVector3(n.clone().sub(t)),r=new wi().setFromVector3(e.p.clone().sub(e.t)),a=r.theta-s.theta;return r.theta=s.theta+Math.atan2(Math.sin(a),Math.cos(a)),{from:s,end:r,fromTarget:t.clone(),to:e,start:i}}function ud(n,t,e,i){let{from:s,end:r,fromTarget:a,to:o,start:l}=n,c=Math.min(1,(i-l)/700),h=1-(1-c)**3;return e.lerpVectors(a,o.t,h),t.setFromSphericalCoords(je.lerp(s.radius,r.radius,h),je.lerp(s.phi,r.phi,h),je.lerp(s.theta,r.theta,h)).add(e),c<1}function dd(n,t=requestAnimationFrame){let e=!1,i=!0;function s(){e||!i||(e=!0,t(r))}function r(){let o;try{o=i&&n()}finally{e=!1}o&&s()}function a(o){i!==o&&(i=o,i&&s())}return{request:s,setVisible:a}}function fd(n,t,e){let i=n.map(o=>new N(...o)),s=o=>t&&o<2?t:o>=i.length-3?e:null,r=[],a=0;for(let o=1;o<i.length;o++){let l=i[o-1],c=i[o],h=l.distanceTo(c);h!==0&&(r.push({a:l,b:c,d:h,shiftA:s(o-1),shiftB:s(o)}),a+=h)}return{segs:r,len:a}}function Mr(n,t){for(let e of n){let i=e.off+e.speed*t;if(e.off=i%e.len,e.chimneyAt!==void 0){let r=i>=e.chimneyAt;r!==e.inChimney&&(e.inChimney=r,e.sp.material.color.set(r?"#ffd9a8":"#ffb070"),e.sp.scale.setScalar(r?.16:.11))}if(i>=e.len){let r=e.segs[e.segs.length-1];e.sp.position.copy(r.b),r.shiftB&&e.sp.position.add(r.shiftB);continue}let s=e.off;for(let r of e.segs){if(s<=r.d){let a=s/r.d;e.sp.position.lerpVectors(r.a,r.b,a),r.shiftA&&e.sp.position.addScaledVector(r.shiftA,1-a),r.shiftB&&e.sp.position.addScaledVector(r.shiftB,a);break}s-=r.d}}}function pd(n,t,e){return t===n.children.length&&n.add(new $i(new Si(e))),n.children[t]}function md(n,t){for(;n.children.length>t;){let e=n.children[n.children.length-1];e.removeFromParent(),e.material.dispose()}}function gd(n,t,e,i,s,r){let a=[],o=[],l={map:r.glow,blending:Ts,depthWrite:!1,transparent:!0,opacity:.85};for(let h of n.smokeRoutes){let m=h.map(f=>fd(f.pts,f.kind==="trunk"?t:null,f.kind==="chimney"?e:null)),p=m.flatMap(f=>f.segs),d=m.reduce((f,u)=>f+u.len,0);if(!d)continue;let g=d-m[m.length-1].len,x=Math.ceil((14+7*n.nCh)/n.smokeRoutes.length);for(let f=0;f<x;f++){let u=pd(i,a.length,l);u.material.color.set("#ffb070"),u.scale.setScalar(.11),a.push({sp:u,segs:p,len:d,chimneyAt:g,inChimney:!1,off:(f+Math.random())/x*d,speed:.35+Math.random()*.12})}}md(i,a.length);let c={map:r.smoke,depthWrite:!1,depthTest:!1,transparent:!0,opacity:.9,color:"#2f8fe0"};for(let h of n.ventFlow||[]){let{segs:m,len:p}=fd(h.pts,null,e);if(p)for(let d=0;d<12;d++){let g=pd(s,o.length,c);g.scale.setScalar(.16),g.renderOrder=5,o.push({sp:g,segs:m,len:p,off:d/12*p,speed:.28+Math.random()*.08})}}return md(s,o.length),Mr(a,0),Mr(o,0),{flowPts:a,ventPts:o}}var Uc=n=>document.createElementNS("http://www.w3.org/2000/svg",n);function xd(n,t,e,i){let s=0;function r(l,c,h,m,p,d=""){let g=n[s++];if(!g){let x=document.createElement("div");t.appendChild(x),g={el:x,pos:new N},n.push(g)}g.pos.set(h,m,p),g.group=l,g.tone=d,g.el.className=d?"lbl "+d:"lbl",g.el.textContent!==c&&(g.el.textContent=c)}let a=(i.kangX0+i.kangX1)/2,o={tile:"\u5730\u7816",vinyl:"\u5730\u677F\u9769",cement:"\u6C34\u6CE5\u538B\u5149",mat:"\u7AF9\u7095\u5E2D"}[e.finish];for(r("finish",`\u7095\u9762\u88C5\u9970\uFF08${o}\uFF09`,a,i.kangH,i.kangW*.5,"hot"),r("plaster",`\u627E\u5E73\u62B9\u9762 ${(e.plasterT*1e3).toFixed(0)}mm`,a,i.slabTop+e.plasterT/2,i.kangW*.78),r("slab",`\u7095\u9762\u677F ${(e.slabT*1e3).toFixed(0)}mm`,a,i.slabBottom+e.slabT/2,i.kangW*.25),r("partition",`\u9694\u5899 \xD7${i.nCh-1} \xB7 \u9053\u5BBD ${(i.chW*1e3).toFixed(0)}mm`,a,i.yFloor+e.flueH/2,i.kangW*.5),r("kangWall",`\u7095\u5899 ${(e.wallT*1e3).toFixed(0)}mm`,a,i.slabBottom/2,i.kangW+.02),r("ins",`\u4FDD\u6E29 ${(e.insT*1e3).toFixed(0)}mm \xB7 \u5761\u5DEE ${(i.riseTotal*1e3).toFixed(0)}mm`,a,i.yFloor/2,i.kangW*.62),e.type==="luodi"?r("damp","\u9632\u6F6E\u5C42 30mm",a,.015,i.kangW*.9):r("base","\u67B6\u7A7A\u5E95\u677F 100mm",a,i.airGap+.05,i.kangW*.9),r("stove",`${i.stoveOut?"\u5BA4\u5916":"\u5BA4\u5185"}\u7076\u53F0 ${(i.stoveH*1e3).toFixed(0)}mm`,(i.stoveX0+i.stoveX1)/2,i.stoveH,(i.stoveZ0+i.stoveZ1)/2,"hot"),i.stoveOut&&r("stove",`\u8FC7\u5899\u70DF\u9053 ${(i.throatLen*1e3).toFixed(0)}mm`,(i.throatX0+i.throatX1)/2,i.inTop+.12,i.inZ,"fire"),r(i.chimLeft?"chimL":"chimR",`\u70DF\u56F1\u5185\u5F84 ${(e.chimIn*1e3).toFixed(0)}mm \xB7 \u9AD8 ${e.chimH}m`,(i.chimX0+i.chimX1)/2,Math.min(e.chimH,e.roomH)*.72,i.chimZ1),r("port",`\u8FDB\u706B\u53E3 ${(e.inW*1e3).toFixed(0)}\xD7${(e.inH*1e3).toFixed(0)}`,i.kangX0,(i.inBot+i.inTop)/2,i.inZ,"fire"),r("port",`\u51FA\u70DF\u53E3 ${(e.outW*1e3).toFixed(0)}\xD7${(e.outH*1e3).toFixed(0)}`,i.chimLeft?i.kangX0:i.kangX1,(i.outBot+i.outTop)/2,i.outZ,"fire"),r("cleanout","\u6E05\u626B\u53E3",i.cleanX,i.yFloor+.09,i.kangZ1+.03,"cool"),r(i.chimLeft?"chimL":"chimR","\u70DF\u56F1\u53E3\u9632\u96E8\u5E3D + \u9632\u9E1F\u7F51",...i.chimOutlet,"cool");n.length>s;){let l=n.pop();l.el.remove(),l.leader?.remove()}}function _d({el:n,groups:t,labels:e,camera:i,clipPlanes:s,labelLines:r,state:a}){let o=n.clientWidth,l=n.clientHeight,c=n.parentElement.querySelector(".heat-legend"),h=c.offsetTop+c.offsetHeight+6,m=new N,p=[];for(let g of e){let x=t[g.group];g.show=!1,!(g.el.style.display==="none"||!x?.visible)&&(m.copy(g.pos).applyMatrix4(x.matrixWorld),!s.some(f=>f.distanceToPoint(m)<0)&&(m.project(i),!(Math.max(Math.abs(m.x),Math.abs(m.y),Math.abs(m.z))>1)&&(g.show=!0,g.x=(m.x+1)*o/2,g.y=(1-m.y)*l/2,g.w=g.el.offsetWidth,g.h=g.el.offsetHeight,p.push(g))))}vd(p,o,h,l-6);let d=a.night?"#e6edf5":"#485766";r.setAttribute("stroke",d),r.setAttribute("fill",d);for(let g of e){let{el:x,x:f,y:u,left:y,top:_,show:b}=g;if(x.style.visibility=b?"":"hidden",!b){g.leader&&(g.leader.style.display="none");continue}g.leader||(g.leader=Uc("g"),g.path=Uc("path"),g.dot=Uc("circle"),g.dot.setAttribute("r","2"),g.leader.append(g.path,g.dot),r.append(g.leader)),g.leader.style.display="",x.style.transform=`translate(${y}px,${_}px)`;let L=y<o/2?y+g.w:y;g.path.setAttribute("d",`M${f} ${u} L${L} ${_+g.h/2}`),g.dot.setAttribute("cx",f),g.dot.setAttribute("cy",u)}}function vd(n,t,e,i){n.sort((l,c)=>l.x-c.x);let s=l=>l.reduce((c,h)=>c+h.h,0),r=s(n)/2,a=0,o=0;for(let l of n){let c=o+l.h/2;if(c>r||c===r&&l.x>t/2)break;a++,o+=l.h}for(let[l,c]of[n.slice(0,a),n.slice(a)].entries()){c.sort((g,x)=>g.y-x.y);let h=je.clamp(Math.floor((i-e-s(c))/Math.max(1,c.length-1)),0,7),m=[],p=e;for(let g of c){g.left=l?t-g.w-6:6,g.top=p;let x=g.y-g.h/2-p,f=1;for(;m.length&&m[m.length-1].offset>x;){let u=m.pop();x=(u.offset*u.count+x*f)/(u.count+f),f+=u.count}m.push({offset:x,count:f}),p+=g.h+h}let d=0;for(let{offset:g,count:x}of m){let f=Math.round(je.clamp(g,0,i-p+h));for(let u=0;u<x;u++)c[d++].top+=f}}}function $e(n,t){let e=document.createElement("canvas");return e.width=n,e.height=t,e}function Pn(n){let t=n;return()=>(t=t*16807%2147483647,t%1e5/1e5)}function fn(n,t=!0){let e=new Ns(n);return t&&(e.wrapS=Rs,e.wrapT=Rs),e.colorSpace=Ue,e.anisotropy=8,e}function Hs(n,t,e,i,s,r,a=4e3){for(let o=0;o<a;o++){let l=r()*t,c=r()*e,h=(r()-.5)*s;n.fillStyle=`rgba(${h>0?255:0},${h>0?255:0},${h>0?255:0},${Math.abs(h)/255})`,n.fillRect(l,c,1+r()*2,1+r()*2)}}function yd(){let e=$e(512,512),i=e.getContext("2d"),s=Pn(7);i.fillStyle="#b9b2a6",i.fillRect(0,0,512,512);let r=4,a=16,o=512/r,l=512/a,c=3;for(let h=0;h<a;h++){let m=h%2*(o/2);for(let p=-1;p<r+1;p++){let d=8+s()*14,g=38+s()*18,x=40+s()*14;i.fillStyle=`hsl(${d},${g}%,${x}%)`,i.fillRect(p*o+m+c/2,h*l+c/2,o-c,l-c);for(let f=0;f<26;f++)i.fillStyle=`rgba(${s()>.5?0:255},${s()>.5?0:255},${s()>.5?0:255},${.03+s()*.06})`,i.fillRect(p*o+m+c/2+s()*(o-c-6),h*l+c/2+s()*(l-c-4),2+s()*6,1+s()*3)}}return Hs(i,512,512,0,30,s,5e3),fn(e)}function Nc(n="#a8a8a4"){let i=$e(256,256),s=i.getContext("2d"),r=Pn(21);s.fillStyle=n,s.fillRect(0,0,256,256),Hs(s,256,256,0,46,r,9e3);for(let a=0;a<40;a++)s.fillStyle=`rgba(0,0,0,${.03+r()*.05})`,s.beginPath(),s.arc(r()*256,r()*256,2+r()*14,0,7),s.fill();return fn(i)}function bd(){let e=$e(256,256),i=e.getContext("2d"),s=Pn(33);i.fillStyle="#6d6257",i.fillRect(0,0,256,256);for(let r=0;r<2600;r++){let a=60+s()*90;i.fillStyle=`rgb(${a+12},${a+4},${a-6})`,i.fillRect(s()*256,s()*256,2+s()*5,2+s()*4)}return fn(e)}function Md(){let e=$e(256,256),i=e.getContext("2d"),s=Pn(45);return i.fillStyle="#9d9b95",i.fillRect(0,0,256,256),Hs(i,256,256,0,34,s,7e3),fn(e)}function Sd(){let e=$e(256,256),i=e.getContext("2d"),s=Pn(57);i.fillStyle="#a9764a",i.fillRect(0,0,256,256);for(let r=0;r<90;r++){i.strokeStyle=`rgba(${60+s()*40},${30+s()*20},${10+s()*15},${.15+s()*.25})`,i.lineWidth=1+s()*3,i.beginPath();let a=s()*256;i.moveTo(0,a),i.bezierCurveTo(256*.3,a+(s()-.5)*16,256*.7,a+(s()-.5)*16,256,a+(s()-.5)*8),i.stroke()}return fn(e)}function wd(){let e=$e(512,512),i=e.getContext("2d"),s=Pn(69);i.fillStyle="#8f8b84",i.fillRect(0,0,512,512);let r=2,a=512/r;for(let o=0;o<r;o++)for(let l=0;l<r;l++){i.fillStyle=`hsl(38,${14+s()*6}%,${82+s()*6}%)`,i.fillRect(o*a+2,l*a+2,a-4,a-4);let c=i.createLinearGradient(o*a,l*a,o*a+a,l*a+a);c.addColorStop(0,"rgba(255,255,255,0.18)"),c.addColorStop(1,"rgba(0,0,0,0.06)"),i.fillStyle=c,i.fillRect(o*a+2,l*a+2,a-4,a-4)}return Hs(i,512,512,0,14,s,3e3),fn(e)}function Td(){let e=$e(256,256),i=e.getContext("2d"),s=Pn(81);i.fillStyle="#8a6f4f",i.fillRect(0,0,256,256);for(let r=0;r<60;r++)i.fillStyle=`rgba(${40+s()*40},${25+s()*20},${10+s()*10},${.1+s()*.2})`,i.fillRect(0,s()*256,256,1+s()*3);return fn(e)}function Ed(){let e=$e(256,256),i=e.getContext("2d"),s=Pn(93);i.fillStyle="#c9a55e",i.fillRect(0,0,256,256);for(let r=0;r<64;r++)i.fillStyle=`rgba(${90+s()*40},${65+s()*30},${20+s()*20},${.25+s()*.2})`,i.fillRect(0,r*4,256,2);for(let r=0;r<24;r++)i.fillStyle="rgba(70,45,15,0.35)",i.fillRect(r*11,0,2,256);return fn(e)}function Ad(){let e=$e(512,512),i=e.getContext("2d"),s=Pn(105);i.fillStyle="#7d7a74",i.fillRect(0,0,512,512);let r=4,a=512/r;for(let o=0;o<r;o++)for(let l=0;l<r;l++)i.fillStyle=`hsl(30,${5+s()*5}%,${52+s()*8}%)`,i.fillRect(o*a+1.5,l*a+1.5,a-3,a-3);return Hs(i,512,512,0,26,s,8e3),fn(e)}function Cd(){let e=$e(256,256),i=e.getContext("2d"),s=Pn(117);return i.fillStyle="#e9e4d8",i.fillRect(0,0,256,256),Hs(i,256,256,0,12,s,4e3),fn(e)}function Ko(n,t=!1){let s=$e(256,256),r=s.getContext("2d"),a=Pn(129);r.fillStyle=n,r.fillRect(0,0,256,256);for(let o=0;o<256;o+=4)r.fillStyle=`rgba(255,255,255,${.03+a()*.05})`,r.fillRect(0,o,256,1),r.fillStyle=`rgba(0,0,0,${.03+a()*.05})`,r.fillRect(o,0,1,256);if(t){r.strokeStyle="rgba(100,27,12,.28)",r.lineWidth=2,r.beginPath();for(let o=-256;o<=256;o+=64)r.moveTo(o,0),r.lineTo(256+o,256),r.moveTo(o,256),r.lineTo(256+o,0);r.stroke(),r.strokeStyle="#e79865",r.strokeRect(14,14,228,228),r.strokeRect(19,19,218,218)}return fn(s)}function Fc(n,t){let e=$e(2,256),i=e.getContext("2d"),s=i.createLinearGradient(0,0,0,e.height);return s.addColorStop(0,n),s.addColorStop(1,t),i.fillStyle=s,i.fillRect(0,0,e.width,e.height),fn(e,!1)}function Rd(){let n=$e(256,256),t=n.getContext("2d");return t.shadowBlur=17,t.shadowColor="#283341",t.fillStyle="#283341",t.fillRect(32,32,192,192),fn(n,!1)}function kc(n="rgba(255,220,120,1)",t="rgba(255,120,20,0)"){let i=$e(128,128),s=i.getContext("2d"),r=s.createRadialGradient(128/2,128/2,0,128/2,128/2,128/2);r.addColorStop(0,n),r.addColorStop(.45,n.replace(/[\d.]+\)$/,"0.55)")),r.addColorStop(1,t),s.fillStyle=r,s.fillRect(0,0,128,128);let a=new Ns(i);return a.colorSpace=Ue,a}function Pd(){let t=$e(128,128),e=t.getContext("2d"),i=e.createRadialGradient(128/2,128/2,0,128/2,128/2,128/2);i.addColorStop(0,"rgba(210,210,215,0.85)"),i.addColorStop(.6,"rgba(190,190,195,0.35)"),i.addColorStop(1,"rgba(180,180,185,0)"),e.fillStyle=i,e.fillRect(0,0,128,128);let s=new Ns(t);return s.colorSpace=Ue,s}var zs=[0,60];function Jo(n){return je.clamp((n-zs[0])/(zs[1]-zs[0]),0,1)}var Bs=[[0,[40,70,160]],[.25,[50,160,210]],[.5,[80,200,120]],[.75,[245,200,70]],[1,[225,55,40]]];function Ld(n){for(let t=0;t<Bs.length-1;t++){let[e,i]=Bs[t],[s,r]=Bs[t+1];if(n<=s){let a=(n-e)/(s-e);return[i[0]+(r[0]-i[0])*a,i[1]+(r[1]-i[1])*a,i[2]+(r[2]-i[2])*a]}}return Bs[Bs.length-1][1]}function Id(){let n=$e(220,14),t=n.getContext("2d"),e=t.createLinearGradient(0,0,220,0);for(let[i,s]of Bs)e.addColorStop(i,`rgb(${s.join(",")})`);return t.fillStyle=e,t.fillRect(0,0,220,14),n.toDataURL()}var Dd={room:[0,0,0],damp:[0,0,0],base:[0,.03,0],ins:[0,.22,0],kangWall:[0,0,0],partition:[0,.95,0],slab:[0,1.75,0],plaster:[0,2.35,0],finish:[0,2.95,0],kangyan:[0,2.95,.4],port:[0,0,0],cleanout:[0,0,.3],stove:[-.75,.15,0],door:[-.75,.15,.3],grate:[-.75,.15,0],chimL:[-.45,.9,-.55],chimR:[.45,.9,-.55],furniture:[0,2.95,0],layout:[0,0,0]},K_={damp:"rise",base:"rise",ins:"rise",kangWall:"rise",partition:"rise",chimL:"rise",chimR:"rise",stove:"rise",door:"rise",grate:"rise",slab:"drop",plaster:"drop",finish:"drop",kangyan:"drop",furniture:"drop",port:"pop",cleanout:"pop",layout:"pop"},J_=["glass","frame","wall","wallGhost","floor","ceiling","quilt","sheet","pillow","table"],Qo=class{constructor(t,e,i){this.el=t,this.labelEl=e,this.labelLines=document.createElementNS("http://www.w3.org/2000/svg","svg"),this.labelLines.setAttribute("aria-hidden","true"),this.labelLines.setAttribute("opacity","0.8"),e.appendChild(this.labelLines),this.renderer=new Io({canvas:i,antialias:!0,preserveDrawingBuffer:!0}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=yc,this.renderer.shadowMap.autoUpdate=!1,this.renderer.domElement.addEventListener("webglcontextrestored",()=>this._invalidate(!0)),this.renderer.toneMapping=bc,this.renderer.toneMappingExposure=1.05,this.renderer.localClippingEnabled=!0,t.appendChild(this.renderer.domElement),this.scene=new Do,this.camera=new Ve(40,1,.05,200),this.controls=new Yo(this.camera,this.renderer.domElement),this.controls.enableDamping=!0,this.controls.dampingFactor=.08,this.controls.maxPolarAngle=Math.PI*.497,this.controls.addEventListener("change",()=>this._invalidate()),this.controls.addEventListener("start",()=>{this.animTarget=null,this._alignView=!1}),this.root=new Ze,this.scene.add(this.root),this.geometry=new jo,this.groups={},this.M={},this.clippables=[],this.labels=[],this.walls={},this.state={explode:0,fire:!0,heat:!1,heatT:1,xray:!1,night:!1,labels:!1,ceiling:!1,season:"winter"},this.hiddenLayers=new Set,this.clip={on:!1,axis:"z",pos:.5},this.highlight=new Set,this.bst={on:!1,shown:new Set},this.t0=performance.now(),this.animTarget=null,this._initLights(),this._initTextures(),this._initEffects(),this._loop=dd(()=>this._tick()),typeof IntersectionObserver<"u"&&(this._visibility=new IntersectionObserver(s=>this._loop.setVisible(s[s.length-1].isIntersecting)),this._visibility.observe(t)),this._ro=new ResizeObserver(()=>this.resize()),this._ro.observe(t),this.resize()}_invalidate(t=!1){this._dirty=!0,t&&(this.renderer.shadowMap.needsUpdate=!0),this._loop?.request()}_initLights(){this.hemi=new Bo("#ffffff","#8a7a66",1.1),this.scene.add(this.hemi),this.sun=new _r("#fff6e6",2),this.sun.position.set(4.5,7,6),this.sun.castShadow=!0,this.sun.shadow.mapSize.set(2048,2048);let t=this.sun.shadow.camera;t.left=-6,t.right=6,t.top=6,t.bottom=-6,t.near=.5,t.far=30,this.sun.shadow.bias=-6e-4,this.sun.shadow.normalBias=.02,this.scene.add(this.sun),this.scene.add(this.sun.target),this.fill=new _r("#cfe0ff",.5),this.fill.position.set(-5,4,3),this.scene.add(this.fill)}_initTextures(){this.T={day:Fc("#f5f7f9","#d3dce5"),night:Fc("#243246","#0e141e"),brick:yd(),concrete:Nc("#b4b2ac"),concreteDark:Nc("#8f8d88"),slag:bd(),mortar:Md(),wood:Sd(),tile:wd(),vinyl:Td(),mat:Ed(),floor:Ad(),wall:Cd(),glow:kc(),flame:kc("rgba(255,190,70,1)","rgba(255,60,0,0)"),smoke:Pd()}}_mat(t,e){let i=e?`${e}:${t}`:`_:${t}`;if(this.M[i])return this.M[i];let s=this.T,r=l=>(this.clippables.push(l),l),a=l=>r(new sn(l)),o;switch(t){case"brick":o=a({map:s.brick,roughness:.92});break;case"concrete":o=a({map:s.concrete,roughness:.85});break;case"mortar":o=a({map:s.mortar,roughness:.9}),e==="stove"&&(o.polygonOffset=!0,o.polygonOffsetFactor=-1,o.polygonOffsetUnits=-2);break;case"slag":o=a({map:s.slag,roughness:1});break;case"damp":o=a({color:"#1c2a3a",roughness:.25,metalness:.1});break;case"wood":o=a({map:s.wood,roughness:.6});break;case"tile":o=a({map:s.tile,roughness:.25,metalness:.05});break;case"vinyl":o=a({map:s.vinyl,roughness:.45});break;case"cement":o=a({map:s.mortar,color:"#b8b8b4",roughness:.7});break;case"mat":o=a({map:s.mat,roughness:.75});break;case"iron":o=a({color:"#2b2c2e",roughness:.5,metalness:.75});break;case"port":o=a({color:"#120c08",roughness:.9,emissive:"#ff6a1a",emissiveIntensity:0});break;case"glass":o=new sn({color:"#bfe0f5",roughness:.05,transparent:!0,opacity:.32});break;case"frame":o=new sn({color:"#6b4a2e",roughness:.6});break;case"wall":o=new sn({map:s.wall,roughness:.95});break;case"wallGhost":o=new sn({map:s.wall,roughness:.95,transparent:!0,opacity:.32,depthWrite:!1});break;case"floor":o=new sn({map:s.floor,roughness:.8});break;case"ceiling":o=new sn({color:"#f3f0e8",roughness:.95,side:un});break;case"quilt":o=new sn({map:Ko("#b94a32",!0),roughness:.95});break;case"sheet":o=new sn({map:Ko("#e8e2d2"),roughness:.95});break;case"pillow":o=new sn({map:Ko("#f6f3ea"),roughness:.95});break;case"table":o=new sn({map:s.wood,roughness:.5,color:"#c99a66"});break;case"pot":o=a({color:"#1b1c1e",roughness:.45,metalness:.8,side:un});break;default:o=a({color:"#888888"})}return o.userData.base={transparent:o.transparent,opacity:o.opacity},o.userData.clip=!J_.includes(t),this.M[i]=o,t==="port"&&!this.Mport&&(this.Mport=o),o}_initEffects(){this.floorShadow=new Ne(new Mi,new bi({map:Rd(),transparent:!0,depthWrite:!1,opacity:.36,toneMapped:!1})),this.floorShadow.rotation.x=-Math.PI/2,this.root.add(this.floorShadow),this.fire=new Ze,this.flames=[];for(let t=0;t<7;t++){let e=new $i(new Si({map:this.T.flame,blending:Ts,depthWrite:!1,transparent:!0}));this.fire.add(e),this.flames.push(e)}this.fireLight=new Ho("#ff8a2a",0,3.4,1.8),this.fire.add(this.fireLight),this.ember=new Ne(new Mi(1,1),new bi({color:"#ff7a22",transparent:!0,opacity:.9})),this.ember.rotation.x=-Math.PI/2,this.fire.add(this.ember),this.root.add(this.fire),this.smoke=[];for(let t=0;t<16;t++){let e=new $i(new Si({map:this.T.smoke,depthWrite:!1,transparent:!0,opacity:0}));this.root.add(e),this.smoke.push(e)}this.flow=new Ze,this.root.add(this.flow),this.flowPts=[],this.vent=new Ze,this.root.add(this.vent),this.ventPts=[],this.heatMesh=null}build(t,e,i){this.p=t,this.g=e,this.simulatedSurfaceMean=i;let{root:s,geometry:r}=this;for(let V of Object.keys(this.groups)){let st=this.groups[V];s.remove(st),st.traverse(dt=>{dt.isLineSegments&&(dt.geometry.dispose(),dt.material.dispose())})}this.groups={},this.clippables=Object.values(this.M).filter(V=>V.userData.clip),this.walls={};let a=V=>{if(!this.groups[V]){let st=new Ze;st.name=V,st.userData.explode=new N(...Dd[V]||[0,0,0]),s.add(st),this.groups[V]=st}return this.groups[V]},o=(V,st,dt,wt=!0,Et=!0)=>{let Rt=new Ne(st,dt);return Rt.castShadow=wt,Rt.receiveShadow=Et,V.add(Rt),Rt},l=a("room"),c=bn,h=e.layout,{roomL:m,roomW:p}=h,{roomH:d}=t;s.matrixAutoUpdate=!1,s.matrix.set(h.xx,0,h.zx,h.ox,0,1,0,0,h.xz,0,h.zz,h.oz,0,0,0,1),s.updateMatrixWorld(!0);let g=(V,st,dt)=>{o(l,r.box(st-V,.06,p+c*2,1.2,1.2),this._mat("floor"),!1,!0).position.set((V+st)/2,dt-.03,p/2)};g(-c,m+c,0),e.stoveOut&&g(e.stoveX0-.35,-c,-.02);let x=e.stoveOut?e.stoveX0-.35:-c;this.floorShadow.position.set((x+m+c)/2,-.085,p/2),this.floorShadow.scale.set((m+c-x)*4/3,(p+c*2)*4/3,1);let f=(V,st,dt,wt,Et,Rt,Pt,P,At="")=>{if(dt-st<.001||Et-wt<.001)return;let ft=V==="back"||V==="front",_t=(st+dt)/2,at=(Rt+Pt)/2,Nt=ft?dt-st:Pt-Rt,Tt=ft?Pt-Rt:dt-st,C=o(this.walls[V],r.box(Nt,Et-wt,Tt,1.5,1.5),this._mat(P),P!=="glass");C.position.set(ft?_t:V==="left"?-at:m+at,(wt+Et)/2,ft?V==="back"?-at:p+at:_t),C.name=At};for(let[V,st]of Object.entries(e.roomWalls)){let dt=this.walls[V]=new Ze;l.add(dt);let wt=e.stoveOut&&V==="left"?"wallGhost":"wall";for(let Et of st)f(V,Et.z0,Et.z1,Et.y0,Et.y1,0,c,wt)}let u=h.window,{localWall:y,start:_,end:b,y0:L,y1:A}=u,R=(_+b)/2;f(y,_,b,L,L+.05,.04,.2,"frame"),f(y,_,b,A-.05,A,.04,.2,"frame"),f(y,_,_+.05,L+.05,A-.05,.04,.2,"frame"),f(y,b-.05,b,L+.05,A-.05,.04,.2,"frame"),f(y,R-.02,R+.02,L+.05,A-.05,.06,.18,"frame"),f(y,_+.05,b-.05,L+.05,A-.05,.115,.125,"glass","windowGlass");let E=h.door;if(E){f(E.localWall,E.start,E.end,0,E.y1,.02,.07,"frame","roomDoor");let V=[],st=E.reversed?[E.x1,E.z1]:[E.x0,E.z0],dt=([Et,Rt],[Pt,P])=>V.push(Et,.004,Rt,Pt,.004,P);for(let Et=0;Et<24;Et++)dt(Ei(E,Et*Math.PI/48),Ei(E,(Et+1)*Math.PI/48));dt(st,Ei(E,Math.PI/2));let wt=new qe;wt.setAttribute("position",new Ae(V,3)),l.add(new gr(wt,new Us({color:"#6b4a2e"})))}this.ceilingMesh=new Ze,l.add(this.ceilingMesh);for(let V of e.ceilingPanels)o(this.ceilingMesh,r.box(V.x1-V.x0,.05,V.z1-V.z0,1,1),this._mat("ceiling"),!1,!1).position.set((V.x0+V.x1)/2,d+.025,(V.z0+V.z1)/2);let v={tile:"tile",vinyl:"vinyl",cement:"cement",mat:"mat"}[t.finish]||"tile";for(let V of e.boxes){let st=a(V.group),dt=V.mat==="finish"?v:V.mat,wt=V.wedge?r.wedge(V.x0,V.x1,V.y0,V.y1-V.y0,V.z0,V.z1,V.wedge.lowAt):r.box(V.x1-V.x0,V.y1-V.y0,V.z1-V.z0,...cd(V.mat),V.id==="cleanout"),Et=o(st,wt,this._mat(dt,V.group));V.wedge||Et.position.set((V.x0+V.x1)/2,(V.y0+V.y1)/2,(V.z0+V.z1)/2),V.id==="cleanout"&&(Et.position.x=V.x0,this.cleanoutDoor=Et),Et.userData.box=V,Et.name=V.id}let M=a("stove"),T=new Ne(r.pot(e.pot.r),this._mat("pot","stove"));T.position.set(e.pot.x,e.stoveH+.005,e.pot.z),T.castShadow=!0,M.add(T);let U=a("furniture"),I=(e.kangX0+e.kangX1)/2,F=o(U,r.rounded(e.kangL*.94,.07,e.kangW*.86,2,.026),this._mat("sheet"));F.position.set(I,e.kangH+.035,e.kangW*.5);let D=o(U,r.rounded(e.kangL*.52,.12,e.kangW*.7,3,.055),this._mat("quilt"));D.position.set(e.kangX1-e.kangL*.31,e.kangH+.13,e.kangW*.48);let z=o(U,r.rounded(.45,.11,.27,3,.052),this._mat("pillow"));z.position.set(D.position.x,e.kangH+.245,e.kangW*.3);let $=this.kangTable=new Ze;U.add($);let O=Math.min(.62,e.kangL*.35);$.position.set(e.kangX0+e.kangL*.23,e.kangH,e.kangW*.5);let q=o($,r.rounded(O,.04,.42,1,.01),this._mat("table"));q.position.y=.28;for(let V of[-1,1])for(let st of[-1,1])o($,r.box(.04,.26,.04,1,1),this._mat("table")).position.set(V*(O/2-.04),.13,st*.17);this.winterBedding=[F,D,z];let ot=o(U,r.box(e.kangL*.96,.02,e.kangW*.9,.9,.9),this._mat("mat","furniture"));ot.position.set(I,e.kangH+.012,e.kangW*.5);let rt=o(U,r.rounded(.42,.09,.26,2,.042),this._mat("pillow"));rt.position.set(z.position.x,e.kangH+.067,z.position.z),this.summerBedding=[ot,rt],r.finishBuild();{let st=[],dt=(At,ft,_t,at)=>st.push(At,.006,_t,ft,.006,_t,ft,.006,_t,ft,.006,at,ft,.006,at,At,.006,at,At,.006,at,At,.006,_t),wt=(At,ft,_t,at)=>st.push(At,.006,ft,_t,.006,at);dt(e.kangX0,e.kangX1,e.kangZ0,e.kangZ1),dt(e.inX0,e.inX1,e.inZ0,e.inZ1);for(let At of e.parts||[])wt(e.xA,At,e.xB,At);dt(e.stoveX0,e.stoveX1,e.stoveZ0,e.stoveZ1),dt(e.chimX0,e.chimX1,e.chimZ0,e.chimZ1);let Et=new qe;Et.setAttribute("position",new Ae(st,3));let Rt=new Us({color:"#c62828"}),Pt=new gr(Et,Rt);Pt.name="layoutLines";let P=a("layout");P.add(Pt),P.visible=!1}let nt=(e.fbX0+e.fbX1)/2,Bt=(e.fbZ0+e.fbZ1)/2;this.ember.scale.set(Math.max(.2,e.fbX1-e.fbX0-.06),Math.max(.2,e.fbZ1-e.fbZ0-.06),1),this.ember.position.y=.012,this.fireBox={x:nt,y:e.grateY,z:Bt,h:e.fireboxH},this.chimTop=new N(...e.chimOutlet),this.chimney=this.groups[e.chimLeft?"chimL":"chimR"];let{flowPts:Y,ventPts:Q}=gd(e,M.position,this.chimney.position,this.flow,this.vent,this.T);this.flowPts=Y,this.ventPts=Q,this._lastHeatMean=void 0;let lt=this.heatMesh?.geometry;if(!lt||lt.parameters.width!==e.kangL||lt.parameters.height!==e.kangW){let V=new Mi(e.kangL,e.kangW,44,30);V.rotateX(-Math.PI/2),V.setAttribute("color",new Ye(new Float32Array(V.attributes.position.count*3),3)),lt?(lt.dispose(),this.heatMesh.geometry=V):(this.heatMesh=new Ne(V,new bi({vertexColors:!0,toneMapped:!1,transparent:!0,side:un})),this.root.add(this.heatMesh))}this.heatOffsets=Q_(this.heatMesh.geometry,t,e),this.clippables.push(this.heatMesh.material),this.heatMesh.position.set((e.kangX0+e.kangX1)/2,e.kangH+.006,e.kangW/2),xd(this.labels,this.labelEl,t,e),this._xrayApplied=void 0,this._lblApplied=void 0,this._clipSig=void 0,this.bst.on&&this.bst.anim.clear(),this.applyState(),(!this._lastView||this._alignView)&&this.setView(this._lastView||"iso",!0)}setState(t){Object.assign(this.state,t);let e=Object.keys(t);if(e.every(i=>i==="heatT"))this._applyHeat(),this._heatDirty=!0,this._loop.request();else{let i=e.some(s=>!["fire","labels","night","heatT"].includes(s));this.applyState(i)}}applyState(t=!0){this._invalidate(t);let e=this.state;if(this._applyBuildTransforms(),this._xrayApplied!==e.xray){this._xrayApplied=e.xray;for(let o of["slab","plaster","finish","chimL","chimR"]){let l=this.groups[o];l&&l.traverse(c=>{if(!c.isMesh)return;let h=c.material,m=e.xray||h.userData.base.transparent;h.transparent!==m&&(h.needsUpdate=!0),h.transparent=m,h.opacity=e.xray?.16:h.userData.base.opacity,h.depthWrite=!e.xray})}}this.Mport&&(this.Mport.emissiveIntensity=e.fire?.6:0);let i=e.season==="winter";this.cleanoutDoor&&(this.cleanoutDoor.rotation.y=i?0:-Math.PI/2);for(let o of this.winterBedding||[])o.visible=i;for(let o of this.summerBedding||[])o.visible=e.season==="summer";this.kangTable&&(this.kangTable.position.y=this.g.kangH+(i?.07:e.season==="summer"?.022:0));for(let[o,l]of Object.entries(this.groups))l.visible=this.layerAvailable(o)&&!this.hiddenLayers.has(o);this.floorShadow.visible=this.getLayerVisible("room"),this._applyHeat(),this.ceilingMesh&&(this.ceilingMesh.visible=e.ceiling);let s=e.labels||e.explode>.12,r=e.season!=="winter",a=`${s}|${r}|${e.explode>.12}`;if(this._lblApplied!==a){this._lblApplied=a,this.labelLines.style.display=s?"":"none";for(let o of this.labels)o.el.style.display=s&&(!r||e.explode>.12||o.tone==="cool")?"":"none"}this._applyLight(),this._applyClip()}_applyLight(){let t=this.state.night;this._nightApplied!==t&&(this._nightApplied=t,this.scene.background=t?this.T.night:this.T.day,this.hemi.intensity=t?.38:1.1,this.hemi.color.set(t?"#6f86b5":"#ffffff"),this.sun.intensity=t?.25:2,this.sun.color.set(t?"#8fa6d8":"#fff6e6"),this.fill.intensity=t?.16:.5,this.renderer.toneMappingExposure=t?1.25:1.05)}_applyClip(){let t=this.clip,e=t.on?`${t.axis}:${t.pos.toFixed(4)}`:"";if(this._clipSig!==e){if(this._invalidate(),t.on&&this._clipSig){this.clipPlanes[0].setComponents(t.axis==="x"?-1:0,0,t.axis==="x"?0:-1,t.pos),this._clipSig=e;return}this._clipSig=e,this.clipPlanes=t.on?[new hn(t.axis==="x"?new N(-1,0,0):new N(0,0,-1),t.pos)]:[];for(let i of this.clippables)i.clippingPlanes?.length!==this.clipPlanes.length&&(i.needsUpdate=!0),i.clippingPlanes=this.clipPlanes}}setClip(t,e,i){this.clip={on:t,axis:e||this.clip.axis,pos:i??this.clip.pos},this._applyClip()}layerAvailable(t){return!!this.groups[t]&&(this.bst.on?this.bst.shown.has(t):t!=="layout")&&!((t==="door"||t==="grate")&&this.hiddenLayers.has("stove"))&&!(t==="furniture"&&(this.state.xray||this.state.heat))}setLayerVisible(t,e){Object.hasOwn(this.groups,t)&&(e?this.hiddenLayers.delete(t):this.hiddenLayers.add(t),this.applyState())}getLayerVisible(t){let e=this.groups[t];return e?e.visible:!1}setBuildMode(t){this.bst={on:t,shown:new Set,anim:new Map},this.hiddenLayers.clear(),t&&this.bst.shown.add("room"),this.state.explode=0,this.applyState()}buildReveal(t,e=!1){let i=[];for(let s of t){let r=this.groups[s];r&&(this.bst.shown.has(s)||i.push(s),this.bst.shown.add(s),r.visible=this.layerAvailable(s)&&!this.hiddenLayers.has(s))}if(i.length)if(this._invalidate(!0),e){for(let s of i)this.bst.anim.delete(s);this._applyBuildTransforms()}else for(let s of i)this.bst.anim.set(s,0);return i}_applyBuildTransforms(){let t=this.state;for(let[e,i]of Object.entries(this.groups)){let s=i.userData.explode||{x:0,y:0,z:0},r=0,a=1,o=this.bst.on?this.bst.anim.get(e):void 0;if(o!==void 0&&o<1){let l=1-Math.pow(1-o,3),c=K_[e]||"pop";c==="rise"?a=Math.max(.02,l):c==="drop"&&(r=(1-l)*.9)}i.position.set(s.x*t.explode,s.y*t.explode+r,s.z*t.explode),i.scale.set(1,a,1)}}buildBusy(){return this.bst.on&&this.bst.anim.size>0}setView(t,e){let i=this.p,s=this.g;if(!i)return;this._lastView=t,this._alignView=!0;let r=s.layout,a=s.stoveOut?-s.stoveX0:0,o=(i.roomL-a*r.xx)/2,l=(i.roomW-a*r.xz)/2,[c,h]=tn(r,(s.chimX0+s.chimX1)/2,s.chimOutlet[2]),m=Math.max(i.roomH,i.chimH),p=m*.47,d=Math.max(r.roomL+a,r.roomW,m)*1.35,g=(s.kangX0+s.kangX1)/2,[x,f]=tn(r,g+.35,r.roomW/2+d*.5),[u,y]=tn(r,g,s.kangW*.45),_={iso:{pos:[o+d*.3,m*.95+d*.45,l+d*1.25],tgt:[o,m*.41,l*.7]},explode:{pos:[o+d*.55,m*.6+d*1.05,l+d*1.75],tgt:[o,m*.55,l*.7]},top:{pos:[o,d*1.9,l+.01],tgt:[o,0,l]},front:{pos:[o,p*1.35,l+d*1.5],tgt:[o,p,l*.4]},left:{pos:[-d*1.35,p*1.3,l+d*.35],tgt:[o,p,l*.7]},right:{pos:[o+d*1.35,p*1.3,l+d*.35],tgt:[o,p,l*.7]},inside:{pos:[x,s.slabBottom+1.35,f],tgt:[u,s.yFloor+.12,y]},chimney:{pos:[o+d*.55,i.chimH*1.05,l+d*.95],tgt:[c,i.chimH*.5,h]}},b=_[t]||_.iso;this._camTo(b.pos,b.tgt,e,t)}focus(t,e){this._alignView=!1,this._camTo(t,e,!1)}focusLocal(t,e){let i=([s,r,a])=>{let[o,l]=tn(this.g.layout,s,a);return[o,r,l]};this.focus(i(t),i(e))}_camTo(t,e,i,s){let r={p:new N(...t),t:new N(...e)};if(s&&s!=="inside"&&s!=="chimney"){let a=r.p.clone().sub(r.t).normalize(),o=new N().crossVectors(this.camera.up,a).normalize(),l=new N().crossVectors(a,o),c=Math.tan(je.degToRad(this.camera.fov/2))*.94,h=c*this.camera.aspect,m=new N,p=s==="explode"?1:this.state.explode,d=r.p.distanceTo(r.t),{roomL:g,roomW:x}=this.g.layout,f={group:"room",x0:-bn,x1:g+bn,y0:-.08,y1:this.p.roomH+.05,z0:-bn,z1:x+bn},u=[...this.g.boxes,f];this.g.stoveOut&&u.push({...f,x0:this.g.stoveX0-.35,x1:-bn,y1:0});for(let y of u){let[_,b,L]=Dd[y.group];for(let A of[y.x0,y.x1])for(let R of[y.y0,y.y1])for(let E of[y.z0,y.z1]){let[v,M]=tn(this.g.layout,A+_*p,E+L*p);m.set(v,R+b*p,M).sub(r.t);let T=Math.max(Math.abs(m.dot(o))/h,Math.abs(m.dot(l))/c);d=Math.max(d,m.dot(a)+T)}}r.p.copy(r.t).addScaledVector(a,d)}if(i||globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches){this.camera.position.copy(r.p),this.controls.target.copy(r.t),this.controls.update(),this._invalidate(),this.animTarget=null;return}this.animTarget=hd(this.camera.position,this.controls.target,r,performance.now()),this._invalidate()}focusStep(t){this.clearStep(),this.hiddenLayers=new Set(t.view?.hide);let e=t.view||{};this.state.explode=e.explode||0,this.state.xray=!!e.xray,this.applyState(),e.cam?this.setView(e.cam):e.pos&&this.focusLocal(e.pos,e.tgt),this.highlight=new Set(t.highlight||[])}clearStep(){this._invalidate(),this.highlight=new Set;for(let t of Object.values(this.M))if(t.emissive){if(t===this.Mport){t.emissive.set("#ff6a1a");continue}t.emissive.set("#000000"),t.emissiveIntensity=0}}get displayedHeatMean(){return je.lerp(this.p.indoorT,this.simulatedSurfaceMean,this.state.heatT)}updateSimulation(t){this.simulatedSurfaceMean=t,this.state.heat&&(this._applyHeat(),this._invalidate())}_applyHeat(){if(!this.heatMesh)return;let t=this.state,e=["finish","plaster","slab"].find(r=>this.getLayerVisible(r));if(this.heatMesh.visible=t.heat&&t.season==="winter"&&!!e,!this.heatMesh.visible)return;let i=this.groups[e];this.heatMesh.position.y=i.children[0].userData.box.y1+i.position.y+.006,this.heatMesh.material.opacity=t.xray?.55:1;let s=this.displayedHeatMean;(this._lastHeatMean!==s||this._lastIndoorT!==this.p.indoorT)&&(this._updateHeat(s),this._lastHeatMean=s,this._lastIndoorT=this.p.indoorT)}_updateHeat(t){let e=this.heatMesh.geometry.attributes.color,i=.36*Math.abs(t-this.p.indoorT),s=new Jt;for(let r=0;r<e.count;r++){let a=t+this.heatOffsets[r]*i,[o,l,c]=Ld(Jo(a));s.setRGB(o/255,l/255,c/255,Ue),e.setXYZ(r,s.r,s.g,s.b)}e.needsUpdate=!0}_tick(){let t=performance.now(),e=Math.min(.05,(t-this.t0)/1e3);this.t0=t;let i=t/1e3,s=this.state;this.animTarget&&(ud(this.animTarget,this.camera.position,this.controls.target,t)||(this.animTarget=null),this._dirty=!0);let r=this.controls.update()||!!this.animTarget;if(this.bst.on&&this.bst.anim.size){for(let[a,o]of this.bst.anim){let l=Math.min(1,o+e/1.1);l>=1?this.bst.anim.delete(a):this.bst.anim.set(a,l)}this._applyBuildTransforms(),this._applyHeat(),this._invalidate(!0),r||(r=this.buildBusy())}if(this.p){let a=s.season==="winter",o=s.fire&&a,l=o&&this.groups.stove.visible,c=o&&this.chimney.visible&&this.flowPts.length>0,h=o&&this.flowPts.length>0&&(s.xray||this._slabHidden()),m=!a&&this.ventPts.length>0&&(s.xray||this._slabHidden()||s.labels);if(r||(r=l||c||h||m||this.highlight.size>0),!this._dirty&&!this._heatDirty&&!r)return!1;this._dirty&&this._dollhouse();let p=this.fireBox;if(this.fire.visible=l,this.fire.visible){this.fire.position.set(p.x,p.y,p.z).add(this.groups.stove.position);let d=.75+.25*Math.sin(i*9)*Math.sin(i*5.3)+.1*Math.sin(i*23);this.fireLight.intensity=2.6*d,this.flames.forEach((g,x)=>{let f=i*(2.2+x*.35)+x*1.7,u=f%1.6/1.6;g.position.set((x-3)*.06+Math.sin(f*2)*.02,.05+u*Math.min(.3,p.h*.9),Math.cos(x*2.1)*.07);let y=.14+.1*Math.sin(f*3)+u*.08;g.scale.set(y,y*1.5,1),g.material.opacity=.85*(1-u*.75)}),this.ember.material.opacity=.7+.25*Math.sin(i*7)}if(this.smoke.forEach((d,g)=>{if(d.visible=c,!d.visible){d.material.opacity=0;return}let x=(i*.32+g/this.smoke.length)%1,f=this.chimTop;d.position.set(f.x+Math.sin(x*5+g)*.12*x+x*.25,f.y+.15+x*1.5,f.z+Math.cos(x*4+g)*.1*x),d.position.add(this.chimney.position);let u=.22+x*.9;d.scale.set(u,u,1),d.material.opacity=.5*(1-x)*Math.min(1,x*6)}),this.flow.visible=h,h&&Mr(this.flowPts,e),this.vent.visible=m,m&&Mr(this.ventPts,e),this.highlight.size){let d=.3+.22*Math.sin(i*4);for(let g of this.highlight){let x=this.groups[g];x&&x.traverse(f=>{!f.isMesh||!f.material.emissive||f.material===this.Mport||(f.material.emissive.set("#ffb02e"),f.material.emissiveIntensity=d)})}}}return this.renderer.render(this.scene,this.camera),this._dirty&&(s.labels||s.explode>.12)&&_d(this),this._dirty&&this.onRendered?.(),this._dirty=!1,this._heatDirty=!1,r}_dollhouse(){let t=this.camera.position,e=this.g.layout,[i,s]=Qc(e,t.x,t.z),r={back:s>-.02,front:s<e.roomW+.02,left:i>-.02,right:i<e.roomL+.02};for(let[a,o]of Object.entries(this.walls))o.visible!==r[a]&&this._invalidate(!0),o.visible=r[a];this.ceilingMesh&&(this.ceilingMesh.visible=this.state.ceiling&&t.y<this.p.roomH)}_slabHidden(){let t=this.groups.slab;return t&&!t.visible}resize(){let t=this.el.clientWidth||800,e=this.el.clientHeight||500;this._width===t&&this._height===e||(this._width=t,this._height=e,this.renderer.setSize(t,e),this.camera.aspect=t/e,this.camera.updateProjectionMatrix(),this._alignView&&this.setView(this._lastView,!this.animTarget),this._invalidate())}screenshot(){return this._invalidate(),this._tick(),this.renderer.domElement.toDataURL("image/png")}};function Q_(n,t,e){let i=n.attributes.position,s=new Float32Array(i.count),r=t.flueType==="huidong",a=r?e.parts[e.nCh/2-1]:0;for(let c=0;c<i.count;c++){let h=je.clamp((i.getX(c)+e.kangL/2-t.wallT)/e.inL,0,1),m=i.getZ(c)+e.kangW/2,p=h;r&&(p=m>=a?h/2:1-h/2),s[c]=-p}let o=n.index.array,l=o.reduce((c,h)=>c+s[h],0)/o.length;for(let c=0;c<s.length;c++)s[c]-=l;return s}function tv(n,t,e){let i=[];function s(r,a,o,l){let c=new N(...o),h=new N(...l);i.push({key:r,title:a,start:c,end:h,length:c.distanceTo(h)})}if(n==="kang"){let{kangX0:r,kangX1:a,kangZ0:o,kangZ1:l,kangH:c}=e;s("kangL","\u7095\u957F",[r,c,l],[a,c,l]),s("kangW","\u7095\u5BBD",[a,c,o],[a,c,l])}else if(n==="room")s("roomL","\u623F\u957F",[0,0,t.roomW],[t.roomL,0,t.roomW]),s("roomW","\u8FDB\u6DF1",[t.roomL,0,0],[t.roomL,0,t.roomW]),s("roomH","\u5C42\u9AD8",[0,0,0],[0,t.roomH,0]);else if(n==="stove"){let{stoveX0:r,stoveX1:a,stoveZ0:o,stoveZ1:l,stoveH:c}=e;s("stoveL","\u7076\u957F",[r,c,l],[a,c,l]),s("stoveW","\u7076\u5BBD",[r,c,o],[r,c,l]),s("chimH","\u70DF\u56F1\u9AD8",[e.chimX1,0,e.chimZ1],[e.chimX1,t.chimH,e.chimZ1])}else if(n==="openings"){let{window:r,door:a}=e.layout;r&&(s("windowW","\u7A97\u5BBD",[r.x0,r.y1,r.z0],[r.x1,r.y1,r.z1]),s("windowH","\u7A97\u9AD8",[r.x0,r.y0,r.z0],[r.x0,r.y1,r.z0])),a&&s("doorW","\u95E8\u5BBD",[a.x0,0,a.z0],[a.x1,0,a.z1])}return i}function ev(n,t){let e=new Vo;e.setFromCamera(t,n.camera);let i=[];for(let s of Object.values(n.groups))s.traverseVisible(r=>{r.isMesh&&i.push(r)});for(let s of e.intersectObjects(i,!1)){let r=s.object.material,a=Array.isArray(r)?r[s.face.materialIndex]:r;if(!a.visible||a.opacity===0||a.clippingPlanes?.some(l=>l.distanceToPoint(s.point)<-1e-6))continue;let o=s.point.clone().project(n.camera).z;if(o>=-1&&o<=1)return s.point}return null}var Sr=n=>Math.round(n*1e3)+" mm",Oc=(n,t,e)=>Math.max(t,Math.min(n,e));function Ud(n,t,e){let i=n.renderer.domElement,s=document.querySelector("#dimensions"),r=document.querySelector("#btnMeasure"),a=s.querySelector(".dim-tags"),o=s.querySelector("svg"),l=s.querySelector(".dim-tools"),c=document.createElementNS(o.namespaceURI,"path"),h=document.createElementNS(o.namespaceURI,"path");h.setAttribute("stroke-dasharray","3 3"),o.append(c,h);let m=[],p=s.querySelector("[role=status]"),d=s.querySelector("#dimClear"),g=document.querySelector("#dimensionDialog"),x=g.querySelector("#dimValue"),f="kang",u=[],y=[],_=null,b,L=new fe,A=new fe,R,E;function v(D=!1){if(s.hidden)return;let{camera:z,root:$}=n,O=i.clientWidth,q=i.clientHeight;if(A.multiplyMatrices(z.projectionMatrix,z.matrixWorldInverse),f!=="room"&&f!=="distance"&&A.multiply($.matrixWorld),!D&&R===O&&E===q&&L.equals(A))return;L.copy(A),R=O,E=q;function ot(Q){let{x:lt,y:V,z:st}=Q.clone().applyMatrix4(A);return st>=-1&&st<=1?[(1+lt)*O/2,(1-V)*q/2]:null}let rt="",nt="",Bt=[],Y=[];if(f==="distance"){let Q=u.map(ot).filter(Boolean);Q.length===2&&(rt=`M${Q[0]} L${Q[1]}`),Bt.push(...Q)}else{let Q=l.offsetHeight+28,lt=q-p.parentElement.offsetHeight-28;for(let{start:V,end:st,button:dt}of y){let wt=ot(V),Et=ot(st);if(dt.hidden=!wt||!Et,dt.hidden)continue;let Rt=[(wt[0]+Et[0])/2,(wt[1]+Et[1])/2],Pt=Oc(Rt[0],60,O-60),P=[0,-36,36,-72,72,-108,108].map(At=>Oc(Rt[1],Q,lt)+At).find(At=>At>=Q&&At<=lt&&!Y.some(([ft,_t])=>Math.abs(Pt-ft)<116&&Math.abs(At-_t)<34))??Oc(Rt[1],Q,lt);Y.push([Pt,P]),rt+=`M${wt} L${Et}`,nt+=`M${Rt} L${Pt},${P}`,Bt.push(wt,Et),dt.style.transform=`translate(${Pt}px,${P}px) translate(-50%,-50%)`}}for(c.setAttribute("d",rt),h.setAttribute("d",nt);m.length>Bt.length;)m.pop().remove();Bt.forEach(([Q,lt],V)=>{if(!m[V]){let st=document.createElementNS(o.namespaceURI,"circle");st.setAttribute("r","3.5"),o.append(st),m.push(st)}m[V].setAttribute("cx",Q),m[V].setAttribute("cy",lt)})}function M({key:D,length:z}){let{min:$,max:O,step:q,label:ot}=Qi.get(D);b=D,g.querySelector("#dimTitle").textContent=`\u4FEE\u6539${ot} \xB7 ${Sr(z)}`;let rt=D==="kangL"&&t.p.autoKang;g.querySelector("#dimHelp").textContent=`${$} \u81F3 ${O} m\uFF0C\u6BCF\u6B21\u8C03\u8282 ${q} m\u3002`+(rt?"\u5E94\u7528\u540E\u5C06\u5173\u95ED\u7095\u957F\u81EA\u52A8\u9002\u914D\u3002":"");let nt=rt?$+Math.round((z-$)/q)*q:t.p[D];Object.assign(x,{min:$,max:O,step:q,value:Number(nt.toFixed(6))}),g.showModal(),x.select()}g.querySelector("#dimCancel").onclick=()=>g.close(),g.querySelector("form").onsubmit=D=>{D.preventDefault(),x.checkValidity()&&(g.close(),e(b,x.valueAsNumber))};function T(){_=null,u=[],d.hidden=!0,f==="distance"&&!s.hidden&&(p.textContent="\u4F9D\u6B21\u70B9\u9009\u4E24\u4E2A\u6A21\u578B\u8868\u9762\uFF0C\u6D4B\u91CF\u7A7A\u95F4\u76F4\u7EBF\u8DDD\u79BB",v(!0))}function U(){if(!s.hidden){T(),y=tv(f,t.p,t.g),a.replaceChildren();for(let D of y){let z=D.button=document.createElement("button");z.textContent=`${D.title} ${Sr(D.length)}`,z.dataset.dimension=D.key,z.title="\u70B9\u51FB\u4FEE\u6539"+Qi.get(D.key).label,z.onclick=()=>M(D),a.append(z)}f!=="distance"&&(p.textContent="\u70B9\u51FB\u5C3A\u5BF8\u4FEE\u6539"+(f==="kang"?` \xB7 \u7095\u9AD8 ${Sr(t.g.kangH)}\uFF08\u5404\u5C42\u5408\u8BA1\uFF09`:f==="openings"&&!t.g.layout.door?" \xB7 \u5F53\u524D\u6CA1\u6709\u53EF\u6807\u6CE8\u7684\u623F\u95E8":" \xB7 \u53EF\u62D6\u52A8\u65CB\u8F6C\u89C6\u89D2")),v(!0)}}function I(D){f=D;for(let z of s.querySelectorAll("[data-measure]"))z.classList.toggle("on",z.dataset.measure===f),z.setAttribute("aria-pressed",z.dataset.measure===f);i.classList.toggle("picking",f==="distance"),U()}function F(D){s.hidden=!D,s.parentElement.classList.toggle("measuring",D),r.setAttribute("aria-pressed",D),r.classList.toggle("on",D),n.onRendered=D?v:null,D?(I(f),s.scrollIntoView({block:"nearest"})):(i.classList.remove("picking"),T())}r.onclick=()=>F(s.hidden),s.querySelector("#dimClose").onclick=()=>F(!1);for(let D of s.querySelectorAll("[data-measure]"))D.onclick=()=>I(D.dataset.measure);return d.onclick=T,i.addEventListener("pointerdown",D=>{_=!s.hidden&&f==="distance"&&D.isPrimary&&D.button===0?D:null}),i.addEventListener("pointercancel",()=>{_=null}),i.addEventListener("pointermove",D=>{_&&Math.hypot(D.clientX-_.clientX,D.clientY-_.clientY)>5&&(_=null)}),i.addEventListener("pointerup",D=>{if(!_||D.pointerId!==_.pointerId)return;_=null;let z=i.getBoundingClientRect(),$=ev(n,{x:2*(D.clientX-z.left)/z.width-1,y:1-2*(D.clientY-z.top)/z.height});if(!$){p.textContent="\u672A\u9009\u4E2D\u5B9E\u4F53\uFF0C\u8BF7\u70B9\u51FB\u53EF\u89C1\u7684\u6A21\u578B\u8868\u9762";return}u.length===2&&(u=[]),u.push($),d.hidden=!1,p.textContent=u.length===1?"\u5DF2\u9009\u8D77\u70B9\uFF0C\u8BF7\u70B9\u9009\u7EC8\u70B9":`\u76F4\u7EBF\u8DDD\u79BB ${Sr(u[0].distanceTo($))} \xB7 \u9AD8\u5DEE ${Sr(Math.abs(u[0].y-$.y))}`,v(!0)}),{rebuild:U,clearPoints:T,setAvailable(D){r.disabled===!D&&r.title||(!D&&!s.hidden&&F(!1),r.disabled=!D,r.title=D?"\u4FEE\u6539\u6A21\u578B\u5C3A\u5BF8\u6216\u6D4B\u91CF\u4EFB\u610F\u4E24\u70B9\u8DDD\u79BB":"\u8BF7\u9000\u51FA\u642D\u5EFA\u6216\u6559\u5B66\u5E76\u5C06\u5C55\u5F00\u8C03\u81F3 0%")}}}var nv=[["room","\u623F\u95F4"],["kangWall","\u7095\u5899"],["partition","\u70DF\u9053\u9694\u5899"],["slab","\u7095\u9762\u677F"],["plaster","\u627E\u5E73\u5C42"],["finish","\u88C5\u9970\u9762"],["ins","\u4FDD\u6E29\u5C42"],["damp","\u9632\u6F6E\u5C42"],["stove","\u7076\u53F0"],["port","\u706B\u53E3"],["kangyan","\u7095\u6CBF\u6728"],["furniture","\u5BB6\u5177"]];function Nd(){let n=document.createElement("canvas");if(n.getContext("webgl2",{antialias:!0,preserveDrawingBuffer:!0}))return new Qo(G("#canvas3d"),G("#labels3d"),n);for(let t of Oe(".toolbar, #btnBuild, #canvas3d, #exportDlg [value=png]"))t.hidden=!0;return G("#fallbackView").hidden=!1,null}function iv(){let n=G("#btnExpandView"),t=0;function e(){let i=document.body.classList.toggle("expanded-view");n.setAttribute("aria-pressed",i),n.title=i?"\u8FD8\u539F\u89C6\u56FE\uFF08Esc\uFF09":"\u653E\u5927\u89C6\u56FE",n.setAttribute("aria-label",n.title),i?(window.scrollTo(0,0),G(".stage").scrollTop=0):window.scrollTo(0,t),n.focus({preventScroll:!0})}n.onclick=()=>{document.body.classList.contains("expanded-view")||(t=window.scrollY),e()},window.addEventListener("keydown",i=>{i.key!=="Escape"||i.defaultPrevented||G("dialog[open]")||!document.body.classList.contains("expanded-view")||e()})}function Fd(n,t,e,i){let s=Ud(t,n,e),r=G("#explode"),a=G("#explodeOut"),o=G("#btnExplodeAnim"),l=G("#btnLabels"),c=G("#heatNow"),h=G("#heatMarker"),m=Oe("[data-view]"),p=0,d=0,g,x;function f(){let{p:T,g:U}=n,{season:I,fire:F}=t.state,D=Se[I],z;if(I==="winter")z=`\u51AC\u5B63 \xB7 ${F?"\u70B9\u706B\u4E2D":"\u5DF2\u7184\u706B"}`,F&&U.smokePauseReason&&(z+=` \xB7 ${U.smokePauseReason}\uFF0C\u70DF\u6C14\u52A8\u753B\u5DF2\u6682\u505C`);else{let ot=t.state.xray||t.state.labels||!t.getLayerVisible("slab"),rt=U.ventPauseReason?`${U.ventPauseReason}\uFF0C\u901A\u98CE\u52A8\u753B\u5DF2\u6682\u505C`:ot?"\u84DD\u8272\u4E3A\u7095\u6D1E\u901A\u98CE\u6C14\u6D41":"\u5F00\u542F\u900F\u89C6\u67E5\u770B\u901A\u98CE\u6C14\u6D41";z=`${D.name.split(" \xB7 ")[0]} \xB7 \u505C\u706B\uFF08${rt}\uFF09`}let $=I==="winter"?F&&U.smokePauseReason:U.ventPauseReason,O=G("#canvasNote");O.classList.toggle("paused",!!$),O.classList.toggle("burning",F);let q=`<b>${z}</b>
      <span>${ke[T.flueType].short} \xB7 ${U.stoveOut?"\u5BA4\u5916\u7076":"\u5BA4\u5185\u7076"} \xB7 \u7095\u9760${U.layout.kangWallName} \xB7 ${U.nCh} \u6761\u70DF\u9053</span>
      <span class="gestures">${matchMedia("(pointer: coarse)").matches?"\u5355\u6307\u65CB\u8F6C \xB7 \u53CC\u6307\u7F29\u653E\u6216\u5E73\u79FB":"\u62D6\u52A8\u65CB\u8F6C \xB7 \u6EDA\u8F6E\u7F29\u653E"}</span>`;q!==g&&(O.innerHTML=q,g=q)}function u(){let T=G("#layerChips");for(let[U,I]of[...nv,["chimL","\u70DF\u56F1"],["chimR","\u70DF\u56F1"],["base","\u67B6\u7A7A\u5E95\u677F"]]){let F=document.createElement("button");F.className="chip",F.textContent=I,F.dataset.layer=U,F.addEventListener("click",()=>{t.setLayerVisible(U,!t.getLayerVisible(U)),y(),f()}),T.insertBefore(F,G("#showLayers"))}G("#btnLayers").onclick=()=>{let U=G("#layerPanel");U.hidden=!U.hidden,G("#btnLayers").setAttribute("aria-expanded",!U.hidden),U.hidden||U.scrollIntoView({block:"nearest"})},G("#showLayers").onclick=()=>{t.hiddenLayers.clear(),t.applyState(),y(),f()}}function y(){let T=0,U=0;for(let I of Oe("#layerChips .chip")){let F=I.dataset.layer,D=t.getLayerVisible(F);I.hidden=!t.groups[F],I.disabled=!t.layerAvailable(F),I.className="chip "+(D?"on":"off"),I.setAttribute("aria-pressed",D),!I.hidden&&!I.disabled&&(U++,D&&T++)}G("#layerCount").textContent=T+"/"+U,G("#showLayers").disabled=T===U}function _(){let{explode:T,labels:U}=t.state;s.setAvailable(n.step<0&&!n.build.on&&T===0);let I=Math.round(T*100);(a.textContent!==I+"%"||!r.style.getPropertyValue("--fill"))&&(es(r,I),a.textContent=I+"%");let F=T>.5?"\u5408\u62E2":"\u6F14\u793A";o.textContent!==F&&(o.textContent=F);let D=T>.12;x===U&&l.disabled===D||(x=U,l.classList.toggle("on",U||D),l.setAttribute("aria-pressed",U||D),l.disabled=D,l.title=D?"\u5C55\u5F00\u89C6\u56FE\u81EA\u52A8\u663E\u793A\u6807\u6CE8":"")}function b(){let T=t.state,U=T.season==="winter"&&(!n.build.on||n.step>=Ks);for(let I of Oe("#seasonSel button"))I.classList.toggle("active",I.dataset.season===T.season),I.setAttribute("aria-pressed",I.dataset.season===T.season),I.disabled=n.build.on;for(let[I,F]of[["#btnFire","fire"],["#btnHeat","heat"],["#btnNight","night"],["#btnXray","xray"]])G(I).classList.toggle("on",T[F]),G(I).setAttribute("aria-pressed",T[F]);G("#btnFire").disabled=!U,G("#btnHeat").disabled=!U,G("#heatLegend").hidden=!T.heat,G("#btnHeatPlay").disabled=!T.heat,T.heat?E():cancelAnimationFrame(d),_(),y(),f()}function L(T){for(let U of m){let I=U.dataset.view===T;U.classList.toggle("active",I),U.setAttribute("aria-pressed",I)}}function A(T,U=!1){t.setView(T,U),L(T)}function R(){let T=G("#cutAxis").value,U=T==="x"?n.p.roomL:n.p.roomW,I=G("#cutPos");es(I,I.value),G("#cutOut").textContent=I.value+"%";let F=G("#cutOn").checked;(F||t.clip.on)&&s.clearPoints(),t.setClip(F,T,I.valueAsNumber/100*U)}function E(){let T=t.displayedHeatMean,U=t.state.heatT,I=U>=1?`\u6A21\u62DF\u7095\u9762\u5747\u6E29 ${ht(T)}\u2103`:`\u6F14\u793A\u7095\u9762\u5747\u6E29 ${ht(T)}\u2103\uFF08${Math.round(U*100)}%\uFF09`;c.textContent!==I&&(c.textContent=I),h.style.left=Jo(T)*100+"%"}function v(T){let U=T.get("view");(U==="explode"||m.some(F=>F.dataset.view===U))&&A(U,!0);let I={};for(let F of["xray","heat","night","labels","fire"])T.has(F)&&(I[F]=T.get(F)==="1");if((t.state.season!=="winter"||n.build.on&&n.step<Ks)&&(I.fire=!1,I.heat=!1),T.has("explode")&&Number.isFinite(Number(T.get("explode")))&&(cancelAnimationFrame(p),I.explode=Math.max(0,Math.min(100,Number(T.get("explode"))))/100),Object.keys(I).length&&t.setState(I),T.has("cut")){let[F,D,z]=T.get("cut").split(",");["x","z"].includes(F)&&Number.isFinite(Number(D))&&(G("#cutAxis").value=F,G("#cutPos").value=D,G("#cutOn").checked=z==="1",R())}if(T.has("hide"))for(let F of T.get("hide").split(","))t.setLayerVisible(F,!1)}function M(){s.rebuild(),R()}u(),G("#heatBar").src=Id(),G("#heatMin").textContent="\u2264"+zs[0]+"\u2103",G("#heatMax").textContent="\u2265"+zs[1]+"\u2103",iv(),L("iso"),t.controls.addEventListener("start",()=>L(null));for(let T of m)T.addEventListener("click",()=>A(T.dataset.view));r.addEventListener("input",()=>{cancelAnimationFrame(p),t.setState({explode:r.valueAsNumber/100}),_()}),o.addEventListener("click",()=>{cancelAnimationFrame(p);let T=t.state.explode,U=T>.5?0:1;A(U?"explode":"iso");let I=performance.now(),F=D=>{let z=Math.max(0,Math.min(1,(D-I)/1400));t.setState({explode:T+(U-T)*(1-Math.pow(1-z,3))}),_(),z<1&&(p=requestAnimationFrame(F))};p=requestAnimationFrame(F)}),G("#cutOn").addEventListener("change",R),G("#cutAxis").addEventListener("change",R),G("#cutPos").addEventListener("input",R);for(let[T,U]of[["#btnFire","fire"],["#btnXray","xray"],["#btnLabels","labels"],["#btnNight","night"],["#btnHeat","heat"]])G(T).addEventListener("click",()=>{let I={[U]:!t.state[U]};U==="heat"&&(I.heatT=1),t.setState(I),b()});for(let T of Oe("#seasonSel .tbtn"))T.addEventListener("click",()=>i(T.dataset.season));return G("#btnHeatPlay").addEventListener("click",()=>{cancelAnimationFrame(d);let T=performance.now(),U=I=>{let F=Math.max(0,Math.min(1,(I-T)/7e3));t.setState({heatT:F}),E(),F<1&&(d=requestAnimationFrame(U))};d=requestAnimationFrame(U)}),{rebuild:M,applyViewHash:v,selectView:A,markView:L,syncSceneControls:b,updateHeatNow:E,cancelExplosion:()=>cancelAnimationFrame(p)}}function kd(n,t,e,i,s){let r=null,a={sleep:"winter",sealoff:"spring",summer:"summer",reopen:"autumn"};function o(){e?.cancelExplosion(),!(r||!t)&&(r={effects:{...t.state},layers:new Set(t.hiddenLayers),view:t._lastView,position:t.camera.position.toArray(),target:t.controls.target.toArray()})}function l(){e?.cancelExplosion(),t?.clearStep(),r&&(t.hiddenLayers=r.layers,t.setState(r.effects),e.selectView(r.view),t.focus(r.position,r.target),r=null),n.step=-1,e?.syncSceneControls()}function c(v){if(G("#stepTitle").textContent=`${v.title} \xB7 ${v.dur}`,!t)return;let M=a[v.id]||n.season,T=m(v);t.setState({season:M,fire:M==="winter"&&v.id!=="sleep",heat:M==="winter"&&t.state.heat}),t.focusStep({...v,view:T,highlight:h(v)}),e.markView(T.cam)}function h(v){return(v.highlight||[]).map(M=>typeof M=="function"?M(n.g):M)}function m(v){let M={...v.view};for(let T of["pos","tgt"])typeof M[T]=="function"&&(M[T]=M[T](n.p,n.g));return M}function p(v){if(!Number.isInteger(v)||v<-1||v>=te.length)return;if(n.build.on){b(v);return}let M=G("#stepBar");if(v<0){M.hidden=!0,l(),(n.tab==="steps"||n.tab==="season")&&i();return}o(),n.step=v;let T=ci(te[v],n.p);M.hidden=!1,G("#stepNo").textContent=`\u7B2C ${v+1}/${te.length} \u6B65`,G("#stepPrev").disabled=v===0,G("#stepNext").textContent=v===te.length-1?"\u5B8C\u6210":"\u4E0B\u4E00\u6B65 \u2192",c(T),e?.syncSceneControls(),n.tab="steps",i()}let d=5.5;function g(){o(),n.build.on=!0,G("#stepBar").hidden=!0,G("#buildBar").hidden=!1,G("#btnBuild").classList.add("on"),G("#btnBuild span").textContent="\u642D\u5EFA\u4E2D\u2026",n.tab="steps",_(),b(0,!0),y(!0),G("#bbPlay").focus({preventScroll:!0}),matchMedia("(max-width: 1040px)").matches&&G(".canvas-wrap").scrollIntoView({block:"start"})}function x(){f(),n.build.on=!1,n.build.playing=!1,G("#buildBar").hidden=!0,G("#btnBuild").classList.remove("on"),G("#btnBuild span").textContent="\u4ECE\u96F6\u5F00\u59CB\u642D\u5EFA",t.setBuildMode(!1),l(),i(),We("\u5DF2\u9000\u51FA\u642D\u5EFA\u6A21\u5F0F")}function f(){n.build.timer&&(clearTimeout(n.build.timer),n.build.timer=null)}function u(){f(),!(!n.build.on||!n.build.playing)&&(n.build.timer=setTimeout(()=>{!n.build.on||!n.build.playing||(b(n.step+1),u())},d*1e3))}function y(v){v&&n.step===te.length-1&&b(0,!0),n.build.playing=v;let M=G("#bbPlay");M&&(M.textContent=v?"\u23F8 \u6682\u505C":n.step===te.length-1?"\u25B6 \u91CD\u65B0\u64AD\u653E":"\u25B6 \u7EE7\u7EED\u64AD\u653E"),v?u():f()}function _(){let v=G("#bbTrack");if(!v.childElementCount){v.innerHTML=te.map((M,T)=>`<button class="bb-dot" data-i="${T}" title="\u7B2C ${T+1} \u6B65 \xB7 ${M.title}"><i></i><span>${T+1}</span></button>`).join("");for(let M of Oe(".bb-dot",v))M.addEventListener("click",()=>{y(!1),b(+M.dataset.i)})}}function b(v,M=!1,T=!1){if(v<0||v>=te.length)return;let U=n.step;e?.cancelExplosion(),t.clearStep(),n.step=v;let I=ci(te[v],n.p);if(v<U||M){t.setBuildMode(!0),t.buildReveal(ba(v,n.g),!0);let O=(Fr[te[v].id]||[]).map(q=>q==="chim"?n.g.chimLeft?"chimL":"chimR":q);if(!M)for(let q of O)t.bst.shown.delete(q);t.buildReveal(O,M)}else t.buildReveal(ba(v,n.g),!1);let F=m(I),D=a[I.id]||"winter",z=D==="winter"&&v>=Ks;t.setState({explode:0,xray:!!F.xray,season:D,fire:z&&I.id!=="sleep",heat:z&&t.state.heat}),F.pos?t.focusLocal(F.pos,F.tgt):t.setView(F.cam||"iso"),t.highlight=new Set(h(I)),e.markView(F.cam),G("#bbNo").textContent=`\u7B2C ${v+1}/${te.length} \u6B65`,G("#bbTitle").textContent=`${I.title} \xB7 ${I.dur}`;let $=kr(te[v].id);G("#bbNew").textContent=$.length?`\u672C\u6B65\u780C\u51FA\uFF1A${$.join("\u3001")}`:"\u672C\u6B65\u4E0D\u65B0\u589E\u90E8\u4EF6\uFF08\u68C0\u67E5 / \u70D8\u7095 / \u4F7F\u7528\uFF09",G("#bbPrev").disabled=v===0,G("#bbNext").textContent=v===te.length-1?"\u5B8C\u6210":"\u4E0B\u4E00\u6B65 \u2192";for(let O of Oe("#bbTrack .bb-dot")){let q=+O.dataset.i;O.classList.toggle("done",q<v),O.classList.toggle("cur",q===v)}v===te.length-1?y(!1):n.build.playing||(G("#bbPlay").textContent="\u25B6 \u7EE7\u7EED\u64AD\u653E"),T||(e.syncSceneControls(),(n.tab==="steps"||n.tab==="season")&&i())}function L(){G("#btnBuild").addEventListener("click",()=>n.build.on?x():g()),G("#bbPrev").addEventListener("click",()=>{y(!1),b(n.step-1)}),G("#bbNext").addEventListener("click",()=>{if(y(!1),n.step>=te.length-1){x();return}b(n.step+1)}),G("#bbPlay").addEventListener("click",()=>y(!n.build.playing)),G("#bbExit").addEventListener("click",x)}function A(v,M=!1){!Object.hasOwn(Se,v)||n.build.on||(M||Nn("season"),n.season=v,s(),t?.setState({season:v,fire:v==="winter",heat:v==="winter"&&t.state.heat}),r&&Object.assign(r.effects,{season:v,fire:v==="winter",heat:t.state.heat}),e?.syncSceneControls(),n.tab==="season"&&i())}function R(){n.build.on?b(n.step,!0,!0):n.step>=0&&c(ci(te[n.step],n.p))}function E(v){n.build.on&&y(!1),p(v),G(".stepdetail")?.scrollIntoView({block:"start"})}return t&&L(),G("#stepPrev").addEventListener("click",()=>p(n.step-1)),G("#stepNext").addEventListener("click",()=>p(n.step===te.length-1?-1:n.step+1)),G("#stepExit").addEventListener("click",()=>p(-1)),window.addEventListener("keydown",v=>{if(!(v.defaultPrevented||G("dialog[open]")||v.target.closest('input, select, textarea, [contenteditable="true"]')||v.altKey||v.ctrlKey||v.metaKey)){if(n.build.on){if(v.key===" "&&!v.target.closest("button, summary")){v.preventDefault(),y(!n.build.playing);return}(v.key==="ArrowRight"||v.key==="ArrowLeft")&&(v.preventDefault(),y(!1),b(n.step+(v.key==="ArrowRight"?1:-1)));return}n.step>=0&&(v.key==="ArrowRight"||v.key==="ArrowLeft")&&(v.preventDefault(),p(Math.max(0,n.step+(v.key==="ArrowRight"?1:-1))))}}),{gotoStep:p,selectStep:E,setSeason:A,restoreStep:R,toggleBuild:()=>n.build.on?x():g(),pauseBuild:()=>{n.build.playing&&y(!1)}}}var Od="huokang-projects-v1",zc=40;function Bc(n,t){let e=typeof n=="string"?n.trim():"";if(!e||e.length>zc)throw new Error("\u8BF7\u586B\u5199 1 \u5230 40 \u4E2A\u5B57\u7B26\u7684\u65B9\u6848\u540D\u79F0\u3002");if(e==="\u5F53\u524D\u65B9\u6848"||t.some(i=>i.name===e))throw new Error("\u540D\u79F0\u5DF2\u4F7F\u7528\u3002\u8BF7\u6362\u4E2A\u540D\u79F0\uFF0C\u6216\u5728\u5DF2\u4FDD\u5B58\u7684\u65B9\u6848\u4E2D\u9009\u62E9\u201C\u8986\u76D6\u201D\u3002");return e}function sv(n,t){function e(){try{return n.getItem(Od)}catch{throw new Error("\u65E0\u6CD5\u8BFB\u53D6\u672C\u5730\u65B9\u6848\uFF0C\u8BF7\u68C0\u67E5\u6D4F\u89C8\u5668\u7684\u5B58\u50A8\u6743\u9650\u3002")}}let i=e(),s=[];if(i!==null)try{let c=JSON.parse(i);if(!Array.isArray(c))throw new Error;for(let h of c){let m=Bc(h.name,s);if(!Number.isFinite(h.updatedAt)||!Number.isFinite(new Date(h.updatedAt).getTime()))throw new Error;s.push({name:m,updatedAt:h.updatedAt,snapshot:t(h.snapshot)})}}catch{throw new Error("\u65B9\u6848\u5E93\u6570\u636E\u635F\u574F\u6216\u7248\u672C\u4E0D\u517C\u5BB9\u3002\u5DF2\u4FDD\u7559\u539F\u59CB\u6570\u636E\uFF0C\u8BF7\u5148\u5BFC\u51FA\u5F53\u524D\u8BBE\u8BA1\u3002")}function r(){if(e()!==i)throw new Error("\u5176\u4ED6\u7A97\u53E3\u5DF2\u66F4\u6539\u65B9\u6848\u5E93\uFF0C\u8BF7\u5173\u95ED\u5F39\u7A97\u540E\u91CD\u65B0\u6253\u5F00\u3002")}function a(c){r();let h=JSON.stringify(c);try{n.setItem(Od,h)}catch{throw new Error("\u4FDD\u5B58\u5931\u8D25\uFF0C\u539F\u65B9\u6848\u5DF2\u4FDD\u7559\u3002\u8BF7\u68C0\u67E5\u5B58\u50A8\u6743\u9650\u548C\u5269\u4F59\u7A7A\u95F4\uFF0C\u6216\u5BFC\u51FA JSON \u5907\u4EFD\u3002")}i=h,s=c}function o(c){let h=s.find(m=>m.name===c);if(!h)throw new Error("\u627E\u4E0D\u5230\u6307\u5B9A\u65B9\u6848\uFF0C\u8BF7\u91CD\u65B0\u6253\u5F00\u65B9\u6848\u5E93\u3002");return h}function l(c,h){return{name:c,updatedAt:Date.now(),snapshot:t(structuredClone(h))}}return{get items(){return s},save(c,h){let m=l(Bc(c,s),h);return a([m,...s]),m.name},open(c){return r(),structuredClone(o(c).snapshot)},overwrite(c,h){let m=o(c),p=l(c,h);a(s.map(d=>d===m?p:d))},rename(c,h){let m=o(c),p=Bc(h,s.filter(d=>d!==m));return a(s.map(d=>d===m?{...d,name:p}:d)),p},remove(c){let h=o(c);a(s.filter(m=>m!==h))}}}function rv({params:n}){let t=Ki(n),e=Ji(n,t),i=e.forecast.fuel,s=o=>e.bom.find(l=>l.key===o)?.qty??0,r=e.bom.filter(o=>o.included&&o.price===null).map(o=>o.name);function a(o,l){if(!o)return"\u672A\u5E03\u7F6E";let c=o.wall==="back"||o.wall==="front",h=(c?n.roomL:n.roomW)-o.roomStart-o.width;return`${Ce[o.wall]} \xB7 \u8DDD${c?"\u53F3":"\u524D"}\u7AEF ${Number(h.toFixed(3))} \xB7 ${l}`}return{climate:Qt[n.climate].name,room:`${n.roomL} \xD7 ${n.roomW}`,kang:`${t.kangL.toFixed(2)} \xD7 ${t.kangW.toFixed(2)}`,layout:`${t.layout.kangWallName} \xB7 ${n.stoveSide==="right"?"\u53F3\u7AEF":"\u5DE6\u7AEF"} \xB7 \u671D${t.layout.facingName}`,design:(t.stoveOut?"\u5BA4\u5916\u7076":"\u5BA4\u5185\u7076")+" \xB7 "+ke[n.flueType].short,door:a(t.layout.door,`\u5BBD ${n.doorW}`),window:a(t.layout.window,`${n.windowW} \xD7 ${n.windowH}`),warnings:e.checks.filter(o=>o.level==="warn").length,surface:e.sim.statK.avg,indoor:e.sim.statR.avg,fuel:en[n.fuel].name,...i,brick:s("brick"),cement:s("cement"),sand:s("sand"),steel:s("steel"),precast:s("precast"),...e.cost,pending:r.length?r.join("\u3001"):"\u65E0"}}var ov=[["climate","\u6C14\u5019\u533A"],["room","\u623F\u95F4\u957F\u5BBD (m)"],["kang","\u7095\u9762\u957F\u5BBD (m)"],["layout","\u7095\u9760\u5899 \xB7 \u7076\u4F4D\u4E0E\u671D\u5411"],["design","\u7076\u53F0\u4E0E\u70DF\u9053"],["door","\u623F\u95E8\u4F4D\u7F6E\u4E0E\u5BBD (m)"],["window","\u7A97\u6237\u4F4D\u7F6E\u4E0E\u5BBD\u9AD8 (m)"],["warnings","\u9700\u8C03\u6574 (\u9879)",0],["surface","\u7095\u9762\u5747\u6E29 (\u2103)",1],["indoor","\u5BA4\u5185\u5747\u6E29 (\u2103)",1],["fuel","\u71C3\u6599"],["perDay","\u65E5\u6295\u6599 (kg)",1],["heatDays","\u91C7\u6696\u671F (\u5929)",0],["perSeason","\u91C7\u6696\u5B63\u7528\u91CF (kg)",1],["fuelPrice","\u71C3\u6599\u5355\u4EF7 (\u5143/kg)",2],["costSeason","\u91C7\u6696\u5B63\u71C3\u6599\u8D39 (\u5143)",2],["brick","\u5B9E\u5FC3\u7816 (\u5757)",0],["cement","\u6C34\u6CE5 (kg)",2],["sand","\u4E2D\u7C97\u7802 (m\xB3)",3],["steel","\u94A2\u7B4B (kg)",2],["precast","\u9884\u5236\u677F (\u5757)",0],["materials","\u6750\u6599\u4E0E\u914D\u4EF6 (\u5143)",2],["labor","\u4EBA\u5DE5 (\u5143)",2],["transport","\u8FD0\u8D39 (\u5143)",2],["extra","\u5DF2\u9009\u7528\u54C1 (\u5143)",2],["total","\u5DF2\u62A5\u4EF7\u5408\u8BA1 (\u5143)",2],["unquoted","\u5F85\u8BE2\u4EF7 (\u9879)",0],["pending","\u672A\u8BA1\u4EF7\u914D\u4EF6"]],ta=n=>n.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");function av(n,t,{differencesOnly:e=!1,cache:i=new Map}={}){let s=[n,...t.map(o=>o.snapshot)].map(o=>{let l=JSON.stringify(o.params);return i.has(l)||i.set(l,rv(o)),i.get(l)}),r=t.map(o=>`<th scope="col">${ta(o.name)}</th>`).join(""),a=ov.map(([o,l,c])=>{let h=10**(c??0),m=s.map(d=>c===void 0?d[o]:Math.round(d[o]*h));if(e&&m.every(d=>d===m[0]))return"";let p=m.map(d=>{if(c===void 0)return`<td>${ta(d)}</td>`;let g=d-m[0],x=g?`<small>${g>0?"+":""}${(g/h).toFixed(c)}</small>`:"";return`<td>${(d/h).toFixed(c)}${x}</td>`}).join("");return`<tr data-metric="${o}"><th scope="row">${l}</th>${p}</tr>`}).join("");return a?`<table aria-label="\u65B9\u6848\u5BF9\u6BD4"><thead><tr><th scope="col">\u6307\u6807</th><th scope="col">\u5F53\u524D\u65B9\u6848</th>${r}</tr></thead><tbody>${a}</tbody></table>`:'<p role="status">\u6240\u9009\u65B9\u6848\u7684\u8868\u4E2D\u6307\u6807\u5747\u4E0E\u5F53\u524D\u65B9\u6848\u4E00\u81F4\u3002</p>'}var Bd={open:["\u6253\u5F00","\u5C06\u66FF\u6362\u5F53\u524D\u8BBE\u8BA1\u53CA\u5B9E\u6D4B\u6570\u636E\uFF0C\u5C1A\u672A\u53E6\u5B58\u7684\u4FEE\u6539\u4F1A\u4E22\u5931\u3002"],overwrite:["\u8986\u76D6","\u5C06\u7528\u5F53\u524D\u8BBE\u8BA1\u53CA\u5B9E\u6D4B\u6570\u636E\u66FF\u6362\u5DF2\u4FDD\u5B58\u7684\u7248\u672C\uFF0C\u65E0\u6CD5\u64A4\u9500\u3002"],rename:["\u91CD\u547D\u540D",""],delete:["\u5220\u9664","\u5C06\u5220\u9664\u8FD9\u4E2A\u672C\u5730\u65B9\u6848\uFF0C\u65E0\u6CD5\u64A4\u9500\u3002"]};function zd(n,{getSnapshot:t,loadSnapshot:e,normalizeSnapshot:i}){let s=x=>n.querySelector(x);n.classList.add("projects-dlg"),n.setAttribute("aria-labelledby","projectsTitle"),n.innerHTML=`
    <header><h3 id="projectsTitle">\u6211\u7684\u65B9\u6848</h3><button id="projectClose" class="ghost">\u5173\u95ED</button></header>
    <div class="project-body">
      <form id="projectForm">
        <input id="projectName" aria-label="\u65B9\u6848\u540D\u79F0" maxlength="${zc}" placeholder="\u8F93\u5165\u65B9\u6848\u540D\u79F0" autocomplete="off">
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
    </div>`;let r=s("#projectList"),a=s("#projectStatus"),o=s("#projectName"),l=s("#projectDifferences"),c=new Map,h,m=new Set;function p(x,f=!1){a.textContent=x,a.classList.toggle("failed",f)}function d(){let x=h.items.filter(f=>m.has(f.name));s("#projectResults").hidden=!x.length,s("#projectComparison").innerHTML=x.length?av(t(),x,{differencesOnly:l.checked,cache:c}):""}l.onchange=d;function g(){let{items:x}=h;s("#projectCount").textContent=x.length?`\u5DF2\u4FDD\u5B58 ${x.length} \u4E2A\u65B9\u6848 \xB7 \u52FE\u9009\u540E\u4E0E\u5F53\u524D\u65B9\u6848\u5BF9\u6BD4`:"\u8FD8\u6CA1\u6709\u4FDD\u5B58\u65B9\u6848",r.innerHTML=x.map(({name:f,snapshot:u,updatedAt:y},_)=>{let b=u.params;return`<li class="project-item" data-index="${_}">
        <label><input type="checkbox" ${m.has(f)?"checked":""}>
          <span><b>${ta(f)}</b><small>${Qt[b.climate].name} \xB7 ${b.roomL} \xD7 ${b.roomW} m \xB7 ${new Date(y).toLocaleString("zh-CN")}${u.calibration?" \xB7 \u542B\u5B9E\u6D4B":""}</small></span>
        </label>
        <div class="project-actions">${Object.entries(Bd).map(([L,[A]])=>`<button data-action="${L}">${A}</button>`).join("")}</div>
      </li>`}).join(""),d()}return s("#projectClose").onclick=()=>n.close(),s("#projectForm").onsubmit=x=>{if(x.preventDefault(),!!h)try{let f=h.save(o.value,t());o.value="",g(),r.scrollTop=0,p(`\u5DF2\u4FDD\u5B58\u201C${f}\u201D\u3002`)}catch(f){p(f.message,!0)}},r.onchange=x=>{if(x.target.type!=="checkbox")return;let{name:f}=h.items[x.target.closest("li").dataset.index];x.target.checked?m.add(f):m.delete(f),d()},r.onclick=x=>{let f=x.target.closest("[data-action]");if(!f)return;let u=f.closest("li"),{name:y}=h.items[u.dataset.index],_=f.dataset.action,[b,L]=Bd[_];p(""),s("#projectPrompt")?.remove();let A=document.createElement("form");A.id="projectPrompt",A.innerHTML=`${_==="rename"?`<input id="projectRename" aria-label="\u65B0\u65B9\u6848\u540D\u79F0" maxlength="${zc}" autocomplete="off">`:`<span>\u786E\u8BA4${b}\u201C${ta(y)}\u201D\uFF1F${L}</span>`}
      <button type="button" id="projectCancel">\u53D6\u6D88</button>
      <button id="projectConfirm" class="primary">\u786E\u8BA4${b}</button>`,u.append(A),s("#projectCancel").onclick=()=>{A.remove(),f.focus()},_==="rename"?(s("#projectRename").value=y,s("#projectRename").select()):s("#projectCancel").focus(),A.scrollIntoView({block:"nearest"}),A.onsubmit=R=>{R.preventDefault();try{if(_==="open"){e(h.open(y),`\u5DF2\u6253\u5F00\u201C${y}\u201D`),n.close();return}if(_==="overwrite"&&h.overwrite(y,t()),_==="delete"&&(h.remove(y),m.delete(y)),_==="rename"){let E=h.rename(y,s("#projectRename").value);m.delete(y)&&m.add(E)}g(),p(`\u5DF2${b}\u201C${y}\u201D\u3002`)}catch(E){p(E.message,!0)}}},()=>{o.value="",m.clear(),c.clear(),l.checked=!1,p(""),h=null;try{h=sv(window.localStorage,i),g()}catch(x){r.replaceChildren(),s("#projectCount").textContent="",s("#projectResults").hidden=!0,p(x.name==="SecurityError"?"\u8BF7\u5141\u8BB8\u6D4F\u89C8\u5668\u672C\u5730\u5B58\u50A8\uFF0C\u6216\u5BFC\u51FA JSON \u5907\u4EFD\u3002":x.message,!0)}o.disabled=s("#projectSave").disabled=!h,n.showModal(),s(".project-body").scrollTop=r.scrollTop=0}}var Yi=[{key:"plan",id:"drawPlan",title:"\u706B\u7095\u5E73\u9762\u56FE",render:zr},{key:"a",id:"drawA",title:"A-A \u7EB5\u5256\u9762\u56FE",render:Mh},{key:"b",id:"drawB",title:"B-B \u6A2A\u5256\u9762\u56FE",render:Sh},{key:"axon",id:"drawAxon",title:"\u7095\u4F53\u6784\u9020\u5206\u5C42\u8F74\u6D4B\u56FE",render:bh}];function Hd(n){return`<div class="card"><h3>\u8BBE\u8BA1\u56FE\u7EB8</h3><p class="sub">\u6253\u5F00\u56FE\u7EB8\u53EF\u653E\u5927\u5C3A\u5BF8\u3001\u5207\u6362\u56FE\u5E45\u6216\u4E0B\u8F7D SVG\u3002\u6807\u6CE8\u5355\u4F4D\u4E3A mm\uFF0C\u53E6\u6709\u6CE8\u660E\u7684\u9664\u5916\u3002</p></div>
    ${Yi.map(t=>`<button class="drawbox sheet-preview" id="${t.id}" data-sheet="${t.key}" aria-label="\u67E5\u770B${t.title}">
      <b>${t.title}</b>${t.render(n.p,n.g)}</button>`).join("")}`}var Hc=[100,150,200,300,400];function Vd(n,t,e){let i=0;function s(a){let o=G("#drawDlgBody"),l=G("svg",o),{width:c,height:h}=l.getBoundingClientRect(),m=(o.scrollLeft+o.clientWidth/2)/c,p=(o.scrollTop+o.clientHeight/2)/h;i=Math.max(0,Math.min(a,Hc.length-1));let d=Hc[i];l.style.width=d+"%",G("#drawZoom").textContent=d+"%",G("#drawZoomOut").disabled=i===0,G("#drawZoomIn").disabled=i===Hc.length-1,o.scrollLeft=i?m*l.getBoundingClientRect().width-o.clientWidth/2:0,o.scrollTop=i?p*l.getBoundingClientRect().height-o.clientHeight/2:0}function r(a){t.flush();let o=Yi.find(l=>l.key===a);G("#drawSheet").value=a,G("#drawDlgBody").innerHTML=o.render(n.p,n.g),G("#drawDlg").open||G("#drawDlg").showModal(),s(0)}return G("#drawDlgClose").addEventListener("click",()=>G("#drawDlg").close()),G("#drawSheet").innerHTML=Yi.map(a=>`<option value="${a.key}">${a.title}</option>`).join(""),G("#drawSheet").addEventListener("change",a=>r(a.target.value)),G("#drawZoomOut").addEventListener("click",()=>s(i-1)),G("#drawZoomIn").addEventListener("click",()=>s(i+1)),G("#drawFit").addEventListener("click",()=>s(0)),G("#drawDlgSave").addEventListener("click",()=>e("svg-"+G("#drawSheet").value)),G("#drawDlg").addEventListener("click",a=>{a.target.id==="drawDlg"&&G("#drawDlg").close()}),G("#fallbackPlan").addEventListener("click",()=>r("plan")),r}var lv=new Intl.NumberFormat("zh-CN",{style:"currency",currency:"CNY"}),Ln=n=>lv.format(n),Vs=n=>n.unquoted?"\u5DF2\u62A5\u4EF7\u5408\u8BA1":"\u9884\u7B97\u5408\u8BA1";function Vc(n){return`<table class="bom estimate-table"><thead><tr><th>\u9879\u76EE / \u89C4\u683C</th><th>\u6570\u91CF</th><th>\u5355\u4EF7\uFF08\u5143\uFF09</th><th>\u5408\u4EF7\uFF08\u5143\uFF09</th></tr></thead><tbody>
    ${Object.entries(li).map(([t,e])=>`<tr class="estimate-group"><th scope="rowgroup" colspan="3">${e}</th><th class="num">${n.cost[t].toFixed(2)}</th></tr>
      ${n.bom.filter(i=>i.group===t).map(i=>`<tr${i.included?"":' class="omitted"'}><td><b>${i.name}</b><small>${i.spec}</small><small class="print-estimate-note">${i.note}</small>${i.included?"":"<small>\u672A\u9009\u8D2D</small>"}</td>
        <td class="num">${i.qty}<small>${i.unit}</small></td><td class="num">${i.price?.toFixed(2)??"\u5F85\u62A5\u4EF7"}</td><td class="num">${i.price===null?"\u2014":(i.included?i.amount:0).toFixed(2)}</td></tr>`).join("")}`).join("")}
    <tr class="total"><td colspan="3">${Vs(n.cost)}</td><td class="num">${n.cost.total.toFixed(2)}</td></tr></tbody></table>`}function $d(n){let{r:t}=n,{cost:e,econ:i,forecast:s}=t,r=s.fuel;return`<div class="card estimate-summary">
    <div class="estimate-head"><h3>\u65BD\u5DE5\u4E0E\u91C7\u8D2D\u9884\u7B97</h3><button id="editQuotes" class="ghost">\u7F16\u8F91\u62A5\u4EF7</button></div>
    <div class="big" id="estimateTotal">${Ln(e.total)}</div>
    ${e.unquoted?`<p class="quote-pending">\u5DF2\u62A5\u4EF7\u5408\u8BA1 \xB7 ${e.unquoted} \u9879\u5F85\u8BE2\u4EF7\uFF1A${t.bom.filter(a=>a.included&&a.price===null).map(a=>a.name).join("\u3001")}</p>`:""}
    <div class="cost-bar" aria-hidden="true">${Object.keys(li).map(a=>`<i class="cost-${a}" style="flex-grow:${e[a]}"></i>`).join("")}</div>
    <dl class="cost-breakdown">${Object.entries(li).map(([a,o])=>`<div><dt><i class="cost-${a}"></i>${o}</dt><dd>${Ln(e[a])}</dd></div>`).join("")}</dl>
    <p class="sub">\u571F\u5EFA\u5C0F\u8BA1 ${Ln(e.build)}\u3002\u8FD0\u8F93\u6309\u6574\u5355\u62A5\u4EF7\u8BA1\u5165\uFF0C\u53EF\u9009\u7528\u54C1\u6309\u52FE\u9009\u8BA1\u5165\u3002</p>
  </div>
  <div class="card"><div class="estimate-head"><h3>\u5206\u9879\u6E05\u5355</h3><button id="saveEstimate" class="ghost">\u4E0B\u8F7D CSV</button></div>${Vc(t)}</div>
  <div class="card"><h3>\u91C7\u6696\u5B63\u8FD0\u884C\u8D39</h3><dl class="kv">
    <dt>\u6BCF\u6B21\u6295\u6599 / \u6BCF\u65E5\u6B21\u6570</dt><dd>${r.perBurn} kg \xD7 ${n.p.burns} \u6B21</dd>
    <dt>\u91C7\u6696\u671F / \u71C3\u6599\u5355\u4EF7</dt><dd>${i.heatDays} \u5929 \xB7 ${Ln(i.fuelPrice)}/kg</dd>
    <dt>\u6309\u5F53\u524D\u6295\u6599\u65B9\u6848</dt><dd>${we(r.perSeason)} kg \xB7 ${Ln(r.costSeason)}</dd>
    <dt>\u6309\u623F\u95F4\u9700\u70ED\u91CF\u6298\u7B97</dt><dd>${we(i.kgNeedDay*i.heatDays)} kg \xB7 ${Ln(i.seasonFuelCost)}</dd>
    <dt>\u7535\u6696\u5668\u5BF9\u7167</dt><dd>${Ln(i.elecCost)}<small>\uFF081.5 kW\uFF0C\u6BCF\u5929 10 h\uFF09</small></dd>
  </dl></div>`}function Wd(n,t,e){function i(){t.flush(),G("#quoteFields").innerHTML=Object.entries(li).map(([r,a])=>`<fieldset><legend>${a}</legend>${n.r.bom.filter(o=>o.group===r).map(o=>{let l=o.key==="baseConcrete",c=$n[o.key]===null,h=l&&n.p.prices.baseConcrete==null?"":o.price??"";return`<div class="quote-line"><label for="price-${o.key}"><b>${o.name}</b><small>${o.spec} \xB7 ${o.qty} ${o.unit}</small></label>
          <span><input id="price-${o.key}" data-price="${o.key}" type="number" min="0" max="${js}" step="0.01" value="${h}"
            ${l?`placeholder="${o.price}"`:c?'placeholder="\u5F85\u62A5\u4EF7"':"required"} aria-label="${o.name}\u5355\u4EF7"> \u5143/${o.unit}</span>
          ${o.opt?`<label><input type="checkbox" data-include="${o.key}" ${o.included?"checked":""}> \u8BA1\u5165\u9884\u7B97</label>`:""}
          ${l?"<small>\u7559\u7A7A\u65F6\u6839\u636E\u6C34\u6CE5\u3001\u7802\u548C\u788E\u77F3\u7684\u5355\u4EF7\u8BA1\u7B97\u3002</small>":""}${o.note?`<details><summary>\u4F30\u7B97\u8BF4\u660E</summary>${o.note}</details>`:""}</div>`}).join("")}</fieldset>`).join(""),G("#quoteDlg").showModal(),G("#quoteFields").scrollTop=0}function s(r){r.preventDefault(),Nn("p");for(let a of Oe("#quoteFields [data-price]"))a.value===""?delete n.p.prices[a.dataset.price]:n.p.prices[a.dataset.price]=a.valueAsNumber;for(let a of Oe("#quoteFields [data-include]"))n.p.optionalItems[a.dataset.include]=a.checked;G("#quoteDlg").close(),e(),t.change("prices"),t.flush()}return G("#quoteForm").addEventListener("submit",s),G("#quoteCancel").addEventListener("click",()=>G("#quoteDlg").close()),i}function $s(n,t,e){let i=t instanceof Blob?t:new Blob([t],{type:e}),s=document.createElement("a");s.href=URL.createObjectURL(i),s.download=n,s.click(),setTimeout(()=>URL.revokeObjectURL(s.href),2e3)}function cv(n){let t=G("#importDlg"),e=G("#importFile"),i=G("#importStatus"),s=G("#importApply"),r;G("#btnImport").addEventListener("click",()=>{r=null,e.value="",i.textContent="",s.disabled=!0,t.showModal()}),e.addEventListener("change",async()=>{r=null,s.disabled=!0;let a=e.files[0];if(i.textContent="",!!a){if(a.size>1024*1024){i.textContent="\u6587\u4EF6\u8D85\u8FC7 1 MB\uFF0C\u8BF7\u68C0\u67E5\u662F\u5426\u4E3A\u5BFC\u51FA\u7684\u8BBE\u8BA1 JSON\u3002";return}try{let o=Ma(ca(await a.text()));if(e.files[0]!==a)return;let{params:l,calibration:c}=o,h=Ki(l),m=Ji(l,h);i.textContent=`${Qt[l.climate].name} \xB7 \u623F\u95F4 ${l.roomL} \xD7 ${l.roomW} m \xB7 ${ke[l.flueType].name}\u3002
${Vs(m.cost)} ${Ln(m.cost.total)}\uFF0C${m.checks.filter(p=>p.level==="warn").length} \u9879\u9700\u8C03\u6574\u3002`,i.textContent+=c?`
\u542B ${c.samples.length} \u6761\u6D4B\u6E29\u8BB0\u5F55\u3002`:`
\u4E0D\u542B\u6D4B\u6E29\u8BB0\u5F55\u3002`,r=o,s.disabled=!1}catch(o){e.files[0]===a&&(i.textContent=o.message||"\u65E0\u6CD5\u8BFB\u53D6\u8BBE\u8BA1\u6587\u4EF6\u3002")}}}),G("#importCancel").addEventListener("click",()=>t.close()),G("#importForm").addEventListener("submit",a=>{a.preventDefault(),r&&(t.close(),n(r,"\u5DF2\u8F7D\u5165\u8BBE\u8BA1\u5E76\u91CD\u65B0\u8BA1\u7B97"))})}function Gd(n,t,e,i,s){function r(){return e.flush(),structuredClone({params:n.p,calibration:n.calibration,done:[...n.done]})}function a({params:h,calibration:m=null,done:p=[]},d){Nn("p"),n.p=structuredClone(h),n.calibration=structuredClone(m),n.done=new Set(p),i(),e.refresh(),We(d)}function o(h,m){n.calibration&&!confirm("\u66F4\u6362\u65B9\u6848\u4F1A\u6E05\u9664\u5F53\u524D\u7684\u6D4B\u6E29\u8BB0\u5F55\u3002\u8BF7\u5148\u7528\u300C\u4FDD\u5B58\u4E0E\u5BF9\u6BD4\u300D\u4FDD\u5B58\u9700\u8981\u4FDD\u7559\u7684\u65B9\u6848\u3002\u786E\u5B9A\u7EE7\u7EED\u5417\uFF1F")||a({params:h},m)}function l(h){e.flush();let{p:m,g:p,r:d}=n,g=new Date,x=[g.getFullYear(),g.getMonth()+1,g.getDate()].map(f=>String(f).padStart(2,"0")).join("-");if(h==="json")$s(`\u706B\u7095\u8BBE\u8BA1_${x}.json`,JSON.stringify({...r(),derived:{kangH:p.kangH,nCh:p.nCh,chW:p.chW,riseTotal:p.riseTotal},cost:d.cost.total,budget:d.cost,items:d.bom},null,2),"application/json");else if(h==="measurements")$s(`\u6D4B\u6E29\u8BB0\u5F55_${x}.csv`,ya(n.calibration.samples),"text/csv;charset=utf-8");else if(h==="csv"){let f=[["\u7C7B\u522B","\u540D\u79F0","\u89C4\u683C","\u6570\u91CF","\u5355\u4F4D","\u5355\u4EF7(\u5143)","\u8BA1\u5165\u5408\u4EF7(\u5143)","\u72B6\u6001","\u5907\u6CE8"]];for(let[y,_]of Object.entries(li)){for(let b of d.bom.filter(L=>L.group===y))f.push([_,b.name,b.spec,b.qty,b.unit,b.price?.toFixed(2)??"",b.price===null?"":(b.included?b.amount:0).toFixed(2),b.included?b.price===null?"\u5F85\u62A5\u4EF7":"\u5DF2\u8BA1\u5165":"\u672A\u9009\u8D2D",b.note]);f.push([_,"\u5C0F\u8BA1","","","","",d.cost[y].toFixed(2),"",""])}f.push(["",Vs(d.cost),"","","","",d.cost.total.toFixed(2),"",d.cost.unquoted?`${d.cost.unquoted} \u9879\u5F85\u62A5\u4EF7`:""]);let u="\uFEFF"+f.map(y=>y.map(_=>`"${String(_).replace(/"/g,'""')}"`).join(",")).join(`\r
`);$s(`\u706B\u7095\u6750\u6599\u6E05\u5355_${x}.csv`,u,"text/csv;charset=utf-8")}else if(h.startsWith("svg-")){let f=Yi.find(u=>u.key===h.slice(4));$s(`${f.title}_${x}.svg`,f.render(m,p),"image/svg+xml")}else if(h==="png"){let f=t.screenshot(),u=document.createElement("a");u.href=f,u.download=`\u706B\u7095\u6548\u679C\u56FE_${x}.png`,u.click()}We("\u5DF2\u5BFC\u51FA")}cv(a);let c=zd(G("#projectsDlg"),{getSnapshot:r,loadSnapshot:a,normalizeSnapshot:Ma});return G("#btnProjects").addEventListener("click",()=>{s(),c()}),G("#preset").addEventListener("change",h=>{let m=h.target.value;m&&(o(oh(m,n.p),"\u5DF2\u8F7D\u5165\u9884\u8BBE\u65B9\u6848"),h.target.value="")}),G("#btnReset").addEventListener("click",()=>{o(structuredClone(xn),"\u5DF2\u6062\u590D\u9ED8\u8BA4")}),G("#btnExport").addEventListener("click",()=>{G("#exportDlg [value=measurements]").hidden=!n.calibration,G("#exportDlg").showModal()}),G("#exportDlg form").addEventListener("submit",h=>{let m=h.submitter?.value;m&&m!=="cancel"&&l(m)}),l}function $c(n){return"\xA5"+Math.round(n).toLocaleString("zh-CN")}function Wc(n){return(ht(n)>0?"+":"")+ht(n)+"\u2103"}var Xd=n=>`${Vs(n)} <b>${Ln(n.total)}</b>`,Zd=n=>`\u7EA6 ${Math.round(n.perSeason)} kg \u2248 ${$c(n.costSeason)} <small>\uFF08${n.heatDays} \u5929\uFF0C${we(n.fuelPrice)} \u5143/kg\uFF09</small>`;function Yd(n,t){G("[data-jump=bom]",n).innerHTML=Xd(t.cost),G("[data-season-cost]",n).innerHTML=Zd(t.forecast.fuel)}function qd(n){let{p:t,g:e,r:i}=n,s=i.sim,r=i.absorb,a=i.checks.filter(c=>c.level==="warn").length,o=i.checks.filter(c=>c.level==="site").length,l=[["\u9505\u5177\u505A\u996D",r.ratioPot,"#8b5a2b"],[e.stoveOut?"\u7076\u4F53\u6563\u70ED\uFF08\u7559\u5728\u5BA4\u5916\uFF09":"\u7076\u4F53\u5411\u5BA4\u5185",r.ratioStove,e.stoveOut?"#7a8b99":"#c0843c"],["\u7095\u4F53\u5438\u6536",r.ratioK,"#c2410c"],["\u70DF\u56F1\u6392\u8D70",r.ratioStack,"#9aa3ad"]];return`
  ${e.smokePauseReason?`<div class="safety"><b>${e.smokePauseReason}</b><p>\u8BF7\u5148\u590D\u6838\u5C3A\u5BF8\u3002\u6E29\u5EA6\u548C\u71C3\u6599\u4F30\u7B97\u672A\u8BA1\u5165\u8BE5\u95EE\u9898\u3002</p></div>`:""}
  <div class="card key-results">
    <h3>\u6A21\u62DF\u7ED3\u679C <span class="tag">${Qt[t.climate].name} \xB7 ${Vn[t.type].name} \xB7 ${e.stoveOut?"\u5BA4\u5916\u7076":"\u5BA4\u5185\u7076"}</span></h3>
    <div class="metrics">
      <div>\u7095\u9762\u5E73\u5747\u6E29\u5EA6<div class="big">${ht(s.statK.avg).toFixed(1)}<small> \u2103</small></div>
        <div class="sub">${ht(s.statK.min)}\u2013${ht(s.statK.max)}\u2103 \xB7 \u76EE\u6807 ${t.surfT}\u2103</div></div>
      <div>\u5BA4\u5185\u5E73\u5747\u6E29\u5EA6<div class="big">${ht(s.statR.avg).toFixed(1)}<small> \u2103</small></div>
        <div class="sub">${ht(s.statR.min)}\u2013${ht(s.statR.max)}\u2103 \xB7 \u8FBE\u6807 ${ht(s.comfortHours)}h</div></div>
    </div>
    <div class="result-links">
      <button data-jump="bom">${Xd(i.cost)}</button>
      <button data-jump="checks" class="${a?"needs-review":""}">${a?a+" \u9879\u9700\u8C03\u6574":o+" \u9879\u9700\u73B0\u573A\u786E\u8BA4"}</button>
    </div>
  </div>

  <div class="card">
    <h3>24 \u5C0F\u65F6\u6E29\u5EA6\u66F2\u7EBF <span class="tag">\u6A21\u62DF\u7B2C 4 \u5929</span></h3>
    <div class="temp-chart" data-chart="day"></div>
    <p class="sub">\u6D45\u6A59\u8272\u4E3A\u70E7\u706B\u65F6\u6BB5\u3002${s.fire.some(c=>c>1)?"\u6DF1\u6A59\u8272\u8868\u793A\u4E24\u6279\u71C3\u6599\u7684\u71C3\u70E7\u65F6\u6BB5\u91CD\u53E0\uFF0C\u6A21\u62DF\u6309\u6279\u6B21\u7D2F\u52A0\u70ED\u91CF\u3002":""}\u66F2\u7EBF\u4E3A\u6A21\u62DF\u503C\u3002</p>
  </div>

  <div class="card cal-entry">
    <div><b>\u5B9E\u6D4B\u6E29\u5EA6\u6821\u51C6${n.calibration?" \xB7 "+n.calibration.samples.length+" \u4E2A\u65F6\u523B":""}</b><button class="tbtn" id="btnCalibrate" aria-haspopup="dialog">${n.calibration?"\u67E5\u770B\u4E0E\u7F16\u8F91":"\u5F55\u5165\u6D4B\u6E29\u6570\u636E"}</button></div>
    ${Nr(n,!1)||'<p class="sub">\u6BCF\u9879\u5F55\u5165\u81F3\u5C11 4 \u4E2A\u65F6\u523B\u7684\u6E29\u5EA6\uFF0C\u5373\u53EF\u6838\u5BF9\u9884\u6D4B\u8BEF\u5DEE\u3002</p>'}
  </div>

  ${hv(n)}

  <div class="card">
    <h3>\u71C3\u6599\u70ED\u91CF\u53BB\u5411</h3>
    <div class="stack">${l.map(([,c,h])=>`<div style="width:${(c*100).toFixed(1)}%;background:${h}" title="${(c*100).toFixed(0)}%">${c>.09?(c*100).toFixed(0)+"%":""}</div>`).join("")}</div>
    <div class="legend">${l.map(([c,h,m])=>`<span><i style="background:${m}"></i>${c} ${(h*100).toFixed(0)}%</span>`).join("")}</div>
    <p class="sub">\u6A21\u578B\u4F30\u7B97\u7CFB\u7EDF\u603B\u70ED\u6548\u7387\uFF08\u542B\u505A\u996D\uFF09\u7EA6 <b>${ht(r.sysEta*100)}%</b>\uFF0C\u8FDB\u5165\u5367\u5BA4\u7684\u70ED\u91CF\u7EA6\u5360\u71C3\u6599\u70ED\u91CF\u7684 <b>${ht(r.roomEta*100)}%</b>\u3002${e.stoveOut?"\u5BA4\u5916\u7076\u7684\u6563\u70ED\u672A\u8BA1\u5165\u5367\u5BA4\u3002":""}</p>
  </div>

  <div class="card">
    <h3>\u623F\u95F4\u9700\u70ED\u91CF\u6784\u6210 <span class="tag">${ht(i.heat.Qneed)} W \xB7 ${ht(i.heat.perM2)} W/m\xB2</span></h3>
    <div class="bars">
      ${i.heat.share.map(([c,h],m)=>`<div class="bar"><span>${c}</span><div class="track"><div class="fill" style="width:${(h/(i.heat.Qneed||1)*100).toFixed(1)}%;background:${["#c2410c","#c0843c","#8b7b66","#5b9bd5","#9aa3ad"][m]}"></div></div><span class="val">${ht(h)} W</span></div>`).join("")}
    </div>
    <p class="sub">\u8BBE\u8BA1\u5DE5\u51B5\uFF1A\u5BA4\u5916 ${t.outdoorT}\u2103\uFF08\u663C\u591C \xB1${t.outSwing}\u2103\uFF09/ \u5BA4\u5185 ${t.indoorT}\u2103\u3002\u5C4B\u9762\u548C\u5730\u9762\u5F80\u5F80\u662F\u5927\u5934\uFF0C\u5148\u505A\u540A\u9876\u4FDD\u6E29\u6700\u5212\u7B97\u3002</p>
  </div>

  <div class="card">
    <h3>\u5173\u952E\u5C3A\u5BF8</h3>
    <dl class="kv">
      <dt>\u7095 \u957F\xD7\u5BBD\xD7\u9AD8</dt><dd>${e.kangL.toFixed(2)} \xD7 ${e.kangW.toFixed(2)} \xD7 ${me(e.kangH)} m</dd>
      <dt>\u6237\u578B</dt><dd>${e.layout.summary}</dd>
      <dt>\u70DF\u9053</dt><dd>${e.nCh} \u6761 \xD7 ${(e.chW*1e3).toFixed(0)}mm \u5BBD \xD7 ${(t.flueH*1e3).toFixed(0)}mm \u9AD8</dd>
      <dt>\u70DF\u9053\u5E95\u603B\u62AC\u5347</dt><dd>${(e.riseTotal*1e3).toFixed(0)} mm\uFF08${(e.slope*1e3).toFixed(0)}\u2030\uFF09</dd>
      <dt>\u7076\u53F0</dt><dd>${e.stoveOut?"\u5BA4\u5916":"\u5BA4\u5185"} \xB7 ${t.stoveL}\xD7${t.stoveW}\xD7${me(e.stoveH)} m</dd>
      ${e.stoveOut?`<dt>\u8FC7\u5899\u70DF\u9053</dt><dd>\u957F ${(e.throatLen*1e3).toFixed(0)} mm\uFF08\u623F\u95F4\u5899 ${(e.roomWallT*1e3).toFixed(0)} + \u7095\u5899 ${(t.wallT*1e3).toFixed(0)}\uFF09</dd>`:""}
      <dt>\u8FDB\u706B\u53E3</dt><dd>${(t.inW*1e3).toFixed(0)} \xD7 ${(t.inH*1e3).toFixed(0)} mm\uFF0C\u5E95\u6807\u9AD8 ${(e.inBot*1e3).toFixed(0)}mm</dd>
      <dt>\u51FA\u70DF\u53E3</dt><dd>${(t.outW*1e3).toFixed(0)} \xD7 ${(t.outH*1e3).toFixed(0)} mm\uFF0C\u5E95\u6807\u9AD8 ${(e.outBot*1e3).toFixed(0)}mm${e.chimOutside?`\uFF0C\u8FC7\u5899\u957F ${(e.outPortLen*1e3).toFixed(0)}mm`:""}</dd>
      <dt>\u70DF\u56F1</dt><dd>\u5185\u5F84 ${(t.chimIn*1e3).toFixed(0)}mm \xD7 \u9AD8 ${t.chimH}m\uFF0C\u5728${e.layout.chimneyWallName}\u4E00\u4FA7${e.chimOutside?"\uFF08\u5BA4\u5916\uFF09":""}</dd>
      <dt>\u70DF\u6C14\u505C\u7559</dt><dd>${ht(i.flue.tRes)} \u79D2</dd>
      <dt>\u70DF\u56F1\u51FA\u53E3\u70DF\u6E29</dt><dd>${ht(i.absorb.T_top)} \u2103</dd>
    </dl>
  </div>`}function Gc(n){return n.holdH===0?"\u505C\u706B\u65F6\u7095\u9762\u672A\u8D85\u8FC7 25\u2103\uFF0C\u4FDD\u6E29\u65F6\u957F\u4E3A 0 \u5C0F\u65F6":`\u505C\u706B\u4E14\u4E0D\u518D\u6DFB\u706B\uFF0C\u7095\u9762 \u226525\u2103 \u53EF\u7EF4\u6301${n.holdAllDay?"\u81F3\u5C11 24 \u5C0F\u65F6":`\u7EA6 ${ht(n.holdH)} \u5C0F\u65F6`}`}function hv(n){let{p:t,g:e,r:i}=n,s=i.forecast,r=en[t.fuel].name,a=s.cold.tTarget,o=l=>s.cold.reach[l]?`${ht(s.cold.reach[l])}h`:"\u2014";return`
  <div class="card">
    <h3>\u5347\u6E29\u4E0E\u71C3\u6599\u9884\u6D4B <span class="tag">${r}</span></h3>
    <div class="metrics">
      <div><div class="sub">\u51B7\u7095\u70E7\u5230\u76EE\u6807 ${t.surfT}\u2103</div>
        <div class="big">${a?ht(a):"\u2014"}<small> \u5C0F\u65F6</small></div>
        <div class="sub">${a?`\u8FDE\u7EED\u70E7\u7EA6 ${ht(s.cold.firstKg)} kg`:"36 \u5C0F\u65F6\u5185\u5230\u4E0D\u4E86"} \xB7 \u5934 1 \u5C0F\u65F6 ${Wc(s.cold.rate1h)}</div></div>
      <div><div class="sub">\u672B\u6B21\u6295\u6599\u65F6\u6BB5\u7095\u9762\u5347\u6E29</div>
        <div class="big">+${ht(s.burn.riseK)}<small> \u2103</small></div>
        <div class="sub">\u5CF0\u503C ${ht(s.burn.peakT)}\u2103 \xB7 ${Gc(s.burn)}</div></div>
    </div>
    <div class="temp-chart" data-chart="cold"></div>
    <p class="sub" style="margin-top:4px">\u4E0A\u56FE\u6A21\u62DF\u7095\u9762\u4ECE ${ht(s.cold.startT)}\u2103 \u5F00\u59CB\u8FDE\u7EED\u52A0\u70ED\u7684\u524D 12 \u5C0F\u65F6\u3002\u8FBE\u5230 25\u2103 / 30\u2103 / 35\u2103 \u5206\u522B\u9700\u8981 ${o(25)} / ${o(30)} / ${o(35)}\u3002</p>
    <dl class="kv">
      <dt>\u6BCF\u6B21\u6295\u6599</dt><dd>${ht(s.fuel.perBurn)} kg \xD7 ${t.burnH} \u5C0F\u65F6</dd>
      <dt>\u6BCF\u5929\u71C3\u6599</dt><dd>${ht(s.fuel.perDay)} kg <small>\uFF08${t.burns} \u6B21\uFF09</small></dd>
      <dt>\u9996\u6B21\u70B9\u706B</dt><dd>${s.cold.firstKg?`\u7EA6 ${ht(s.cold.firstKg)} kg`:"\u2014"} <small>\uFF08\u51B7\u7095\u8FDE\u7EED\u70E7\u5230\u76EE\u6807\u6E29\u5EA6\uFF09</small></dd>
      <dt>\u6574\u4E2A\u91C7\u6696\u5B63</dt><dd data-season-cost>${Zd(s.fuel)}</dd>
      <dt>\u623F\u95F4\u80FD\u5347\u5230</dt><dd>\u5BA4\u6E29 ${ht(s.room.min)}~${ht(s.room.max)}\u2103\uFF08\u5747 ${ht(s.room.avg)}\u2103\uFF09\uFF0C\u226512\u2103 \u8FBE\u6807 ${ht(s.room.comfortHours)} \u5C0F\u65F6/\u5929</dd>
    </dl>
    ${e.stoveOut?'<p class="sub">\u5BA4\u5916\u7076\u7684\u7076\u4F53\u6563\u70ED\u7559\u5728\u5BA4\u5916\u3002\u53EF\u4EE5\u7528\u201C\u6309\u76EE\u6807\u7095\u6E29\u81EA\u52A8\u914D\u71C3\u6599\u201D\u6BD4\u8F83\u4E0D\u540C\u65B9\u6848\u7684\u6A21\u62DF\u7ED3\u679C\u3002</p>':""}
  </div>`}function jd(n,t){let e=n.g.warnings,i=n.r.checks.filter(r=>r.level==="warn").length,s=G("#warnCount");s.hidden=!i,s.textContent=i,s.title=i+" \u9879\u9700\u8C03\u6574",t&&(G("#geomWarn").innerHTML=e.length?`<b>\u5C3A\u5BF8\u9700\u8981\u6CE8\u610F</b><ul>${e.map(r=>`<li>${r}</li>`).join("")}</ul>`:"")}var ea={ok:"\u81EA\u52A8\u901A\u8FC7",warn:"\u9700\u8C03\u6574",site:"\u9700\u73B0\u573A\u786E\u8BA4",info:"\u8BA1\u7B97\u53C2\u8003"};function Xc(n){return["ok","warn","site"].map(t=>`${n.filter(e=>e.level===t).length} \u9879${ea[t]}`).join(" \xB7 ")}var Ws="\u4E00\u6C27\u5316\u78B3\u65E0\u8272\u65E0\u5473\u3002\u7761\u524D\u8981\u786E\u8BA4\u71C3\u6599\u5B8C\u5168\u71C3\u5C3D\u3001\u4F59\u706B\u7184\u706D\uFF0C\u4FDD\u6301\u901A\u98CE\u548C\u6392\u70DF\u901A\u7545\u3002\u4E0D\u80FD\u51ED\u770B\u4E0D\u89C1\u660E\u706B\u6216\u6CA1\u6709\u70DF\u5473\u5224\u65AD\u5B89\u5168\u3002",Zc="\u672C\u5DE5\u5177\u4E0D\u68C0\u6D4B\u4E00\u6C27\u5316\u78B3\u6216\u5B9E\u9645\u6392\u70DF\u3002\u65BD\u5DE5\u548C\u4F7F\u7528\u524D\uFF0C\u8BF7\u4E13\u4E1A\u4EBA\u5458\u73B0\u573A\u590D\u6838\u901A\u98CE\u3001\u70DF\u9053\u6C14\u5BC6\u6027\u548C\u62A5\u8B66\u5668\u5E03\u7F6E\uFF0C\u6309\u4EA7\u54C1\u8BF4\u660E\u5B89\u88C5\u5E76\u6D4B\u8BD5\u62A5\u8B66\u5668\u3002";function Kd(n){let{r:t,g:e}=n,i=["warn","site","info","ok"].flatMap(s=>t.checks.filter(r=>r.level===s));return`
  <div class="safety">
    <h3>\u26A0\uFE0F \u5B89\u5168\u987B\u77E5\uFF08\u5148\u770B\u8FD9\u4E00\u6BB5\uFF09</h3>
    <ul class="note-list">
      <li>${Ws}</li>
      ${e.stoveOut?"<li><b>\u5F53\u524D\u4E3A\u5BA4\u5916\u7076\u3002</b>\u8BF7\u540C\u65F6\u6838\u67E5\u8FC7\u5899\u70DF\u9053\u548C\u63A5\u7F1D\u3002</li>":"<li><b>\u5F53\u524D\u4E3A\u5BA4\u5185\u7076\u3002</b>\u6A21\u578B\u4EC5\u7528\u4E8E\u6BD4\u8F83\u5E03\u5C40\u3002\u8BF7\u52FF\u5728\u5367\u5BA4\u5185\u4F7F\u7528\u7164\u7089\u3001\u70AD\u706B\u7B49\u53D6\u6696\u8BBE\u5907\u3002</li>"}
      <li>\u7981\u6B62\u7528\u6C7D\u6CB9\u3001\u9152\u7CBE\u7B49\u6613\u71C3\u6DB2\u4F53\u52A9\u71C3\u3002</li>
      <li>${Zc}</li>
    </ul>
  </div>
  <div class="card">
    <h3>\u8BBE\u8BA1\u6821\u9A8C <span class="tag">${Xc(t.checks)}</span></h3>
    ${i.map(s=>`<div class="check ${s.level}">
      <div class="ic" aria-hidden="true">${{ok:"\u2714",warn:"\u26A0",site:"\u25C7",info:"\u24D8"}[s.level]}</div>
      <div><div class="t">${s.title} \xB7 ${ea[s.level]}</div><div class="v">${s.value}</div><div class="r">${s.req}</div></div>
      <div class="n">${s.note}</div>
    </div>`).join("")}
  </div>
  <div class="card">
    <h3>\u8BA1\u7B97\u4F9D\u636E</h3>
    <p class="sub">\u5C3A\u5BF8\u7C7B\u8981\u6C42\u4F9D\u636E\u300A\u519C\u6751\u706B\u7095\u7CFB\u7EDF\u901A\u7528\u6280\u672F\u89C4\u7A0B\u300BJGJ/T 358-2015 \u53CA\u300A\u519C\u6751\u5C45\u4F4F\u5EFA\u7B51\u8282\u80FD\u8BBE\u8BA1\u6807\u51C6\u300BGB/T 50824\u3002</p>
    <p class="sub">\u6D41\u901F\u3001\u70DF\u6E29\u3001\u505C\u7559\u65F6\u95F4\u7B49\u4E3A\u7ECF\u9A8C\u533A\u95F4\uFF0C\u7528\u4E8E\u5224\u65AD"\u662F\u5426\u660E\u663E\u504F\u79BB\u5E38\u89C4"\uFF0C\u4E0D\u662F\u89C4\u8303\u5F3A\u6761\u3002</p>
    <p class="sub">\u70ED\u5DE5\u90E8\u5206\u91C7\u7528\uFF1A\u56F4\u62A4\u7ED3\u6784\u6E29\u5DEE\u6CD5 + \u51B7\u98CE\u6E17\u900F\uFF1B\u70DF\u6C14\u91CF\u6309\u71C3\u6599\u5DE5\u4E1A\u5206\u6790\u6210\u5206\u4E0E\u8FC7\u91CF\u7A7A\u6C14\u7CFB\u6570\u4F30\u7B97\uFF08\u6728\u67F4 \u03B1\u22482.2\uFF0C\u578B\u7164 \u03B1\u22481.6\uFF0C\u6728\u70AD \u03B1\u22481.5\uFF09\uFF1B\u7095\u4F53\u5438\u70ED\u53D7\u70DF\u6C14\u70ED\u5BB9\u9650\u5236\uFF1B24 \u5C0F\u65F6\u52A8\u6001\u6A21\u62DF\u6B65\u957F 1 \u5206\u949F\u3002</p>
  </div>`}var na=["winter","spring","summer","autumn"],Yc={winter:"\u2744\uFE0F",spring:"\u{1F331}",summer:"\u2600\uFE0F",autumn:"\u{1F342}"};function qc(n){return`<table class="bom season-table">
      <thead><tr><th>\u90E8\u4EF6</th><th>\u2744\uFE0F \u51AC</th><th>\u{1F331} \u6625</th><th>\u2600\uFE0F \u590F</th><th>\u{1F342} \u79CB</th></tr></thead>
      <tbody>${[["\u70DF\u9053","\u4FDD\u6301\u7545\u901A","\u505C\u7528\u540E\u68C0\u67E5","\u9632\u6F6E\u68C0\u67E5","\u590D\u67E5\u6392\u70DF"],["\u6E05\u626B\u53E3 / \u901A\u98CE\u53E3","\u68C0\u67E5\u6C14\u5BC6\u6027","\u6309\u73B0\u573A\u65B9\u6848\u7EF4\u62A4","\u68C0\u67E5\u901A\u98CE","\u68C0\u67E5\u79EF\u7070\u548C\u5BC6\u5C01"],["\u70DF\u56F1\u53E3","\u68C0\u67E5\u7545\u901A","\u68C0\u67E5\u9632\u96E8\u8BBE\u65BD","\u9632\u96E8\u3001\u9632\u9E1F","\u6392\u67E5\u5835\u585E"],["\u7076\u819B / \u7070\u5751","\u68C0\u67E5\u4F59\u706B","\u5B8C\u5168\u51B7\u5374\u540E\u6E05\u7070","\u4FDD\u6301\u5E72\u71E5","\u4E13\u4E1A\u68C0\u4FEE"],["\u7095\u9762","\u68C0\u67E5\u5B9E\u9645\u6E29\u5EA6","\u6E05\u6D01\u5E72\u71E5","\u6CE8\u610F\u9632\u6F6E","\u68C0\u67E5\u88C2\u7F1D"]].map(e=>`<tr><td><b>${e[0]}</b></td>${e.slice(1).map((i,s)=>`<td class="${s===na.indexOf(n)?"cur":""}">${i}</td>`).join("")}</tr>`).join("")}</tbody>
    </table>`}function Jd(n,t){let{p:e}=n,i=t?.state.season??n.season,s=Se[i],r=Qt[e.climate],a=na.map(c=>{let h=Se[c];return`<button class="seasonbtn ${c===i?"active":""}" data-season="${c}" ${n.build.on?"disabled":""} style="--sc:${h.color}">
      <span class="si">${Yc[c]}</span><span class="sn">${h.name.split(" \xB7 ")[0]}</span><span class="st">${h.tag}</span>
    </button>`}).join(""),o=c=>`<ul class="note-list">${c.map(h=>`<li>${h}</li>`).join("")}</ul>`,l="";return i==="winter"?l=`
    <div class="card season-main">
      <h3 style="color:${s.color}">${s.name} \xB7 ${s.headline}</h3>
      <p class="sub">\u91C7\u6696\u671F\uFF1A<b>${r.period}</b>\uFF0C\u7EA6 <b>${r.heatDays}</b> \u5929\u3002\u5F53\u524D\u65B9\u6848\u6BCF\u6B21\u70E7 ${e.feedKg}kg \xD7 ${e.burnH}h\uFF0C\u6BCF\u5929 ${e.burns} \u6B21\u3002</p>
      <h4>\u600E\u4E48\u7761\u7095</h4>
      ${o(s.sleep)}
      <h4>\u7095\u9762\u6E29\u5EA6\u600E\u4E48\u63A7</h4>
      <table class="bom">
        <thead><tr><th>\u88AB\u8925\u4E0B\u7095\u9762\u6E29\u5EA6</th><th>\u600E\u4E48\u529E</th></tr></thead>
        <tbody>${s.temp.map(([c,h])=>`<tr><td><b>${c}</b></td><td>${h}</td></tr>`).join("")}</tbody>
      </table>
      <h4>\u6BCF\u5929\u600E\u4E48\u505A</h4>
      ${o(s.doList)}
      <h4>\u4E0D\u8981\u8FD9\u6837</h4>
      <div class="box bad"><ul style="margin:0;padding-left:18px">${s.dont.map(c=>`<li>${c}</li>`).join("")}</ul></div>
    </div>`:l=`
    <div class="card season-main">
      <h3 style="color:${s.color}">${s.name} \xB7 ${s.headline}</h3>
      ${s.when?`<p class="sub"><b>\u4EC0\u4E48\u65F6\u5019\u505A\uFF1A</b>${s.when}</p>`:""}
      ${s.core?`<div class="box key">${s.core}</div>`:""}
      <h4>\u600E\u4E48\u505A</h4>
      ${o(s.doList)}
      <h4>\u4E0D\u8981\u8FD9\u6837</h4>
      <div class="box bad"><ul style="margin:0;padding-left:18px">${s.dont.map(c=>`<li>${c}</li>`).join("")}</ul></div>
    </div>`,`
  <div class="card">
    <h3>\u56DB\u5B63\u4F7F\u7528 <span class="tag">${r.name} \xB7 \u91C7\u6696\u671F ${r.heatDays} \u5929</span></h3>
    <p class="sub">${r.offSeason}</p>
    <div class="seasonbar">${a}</div>
    <p class="sub" style="margin-top:8px" ${t?"":"hidden"}>\u5207\u6362\u5B63\u8282\u540E\uFF0C\u4E2D\u95F4\u4E09\u7EF4\u89C6\u56FE\u4F1A\u540C\u6B65\u53D8\u5316\u3002\u51AC\u5B63\u70B9\u706B\u5E76\u663E\u793A\u88AB\u8925\uFF0C\u5176\u4F59\u4E09\u5B63\u7184\u706B\u3002\u590F\u5B63\u7095\u9762\u6362\u6210\u7AF9\u51C9\u5E2D\uFF0C\u5F00\u542F\u900F\u89C6\u53EF\u67E5\u770B\u84DD\u8272\u7684<b>\u7095\u6D1E\u901A\u98CE\u6C14\u6D41</b>\u3002</p>
  </div>
  ${l}
  <div class="card">
    <h3>\u56DB\u5B63\u68C0\u67E5\u8981\u70B9</h3>
    ${qc(i)}
    <div class="box key">${Ws} \u505C\u7528\u671F\u7684\u7EF4\u62A4\u5E94\u5728\u786E\u8BA4\u6CA1\u6709\u4F59\u706B\u540E\u8FDB\u884C\u3002</div>
  </div>
  <div class="card">
    <h3>\u4E3A\u4EC0\u4E48\u590F\u5929\u8FD8\u8981\u7BA1\u7095</h3>
    <ul class="note-list">
      <li>\u7095\u6D1E\u662F\u4E00\u4E2A<b>\u5C01\u95ED\u7A7A\u8154</b>\uFF0C\u590F\u5B63\u5730\u9762\u6F6E\u6C14\u5F80\u4E0A\u8D70\uFF0C\u5982\u679C\u70DF\u9053\u4E24\u5934\u90FD\u5835\u6B7B\uFF0C\u6F6E\u6C14\u5C31\u95F7\u5728\u7095\u6D1E\u91CC\uFF0C\u7095\u9762\u8FD4\u6F6E\u3001\u88AB\u8925\u53D1\u9709\u3002</li>
      <li>\u7095\u4F53\u91CC\u7684\u5E72\u571F\u3001\u7089\u6E23\u662F<b>\u591A\u5B54\u5438\u6E7F\u6750\u6599</b>\uFF0C\u5438\u9971\u4E86\u6C34\u4E4B\u540E\u51AC\u5929\u70E7\u7095\u8981\u5148\u70E4\u5E72\u6C34\u5206\uFF0C\u5347\u6E29\u6162\u4E00\u534A\u3002</li>
      <li>\u5357\u65B9"\u590F\u5929\u7761\u7095"\u662F\u4F20\u7EDF\u505A\u6CD5\uFF1A\u7816\u77F3\u84C4\u70ED + \u7095\u6D1E\u901A\u98CE\uFF0C\u7095\u9762\u6BD4\u6728\u5E8A\u3001\u677F\u5E8A\u51C9\u5FEB\u3002\u94FA\u4E0A\u7AF9\u51C9\u5E2D\u5C31\u80FD\u76F4\u63A5\u7761\u3002</li>
      <li>\u5317\u65B9\u505C\u706B\u671F\u6CE8\u610F\u9632\u5C18\u3001\u9632\u9E1F\u7B51\u5DE2\u548C\u9632\u96E8\uFF0C\u8BF7\u6309\u73B0\u573A\u60C5\u51B5\u7EF4\u62A4\u3002</li>
    </ul>
  </div>`}function Qd(n){let{p:t}=n,e=Qt[t.climate];return`
  <div class="card">
    <h3>${e.name}\uFF1A\u706B\u7095\u8BE5\u600E\u4E48\u505A <span class="tag">${e.sub}</span></h3>
    <dl class="kv">
      <dt>\u91C7\u6696\u671F</dt><dd>\u7EA6 ${e.heatDays} \u5929\uFF08${e.period}\uFF09</dd>
      <dt>\u8BBE\u8BA1\u5BA4\u5916\u6E29\u5EA6</dt><dd>${e.outdoorT} \u2103\uFF08\u663C\u591C \xB1${e.outSwing}\u2103\uFF09</dd>
      <dt>\u6C14\u5019\u7279\u5F81</dt><dd>${e.cold}</dd>
    </dl>
    <ul class="note-list">
      ${e.focus.map(i=>`<li>${i}</li>`).join("")}
    </ul>
    <div class="box key"><b>\u505C\u706B\u671F\u600E\u4E48\u529E\uFF1A</b>${e.offSeason}\u8BE6\u89C1"\u56DB\u5B63"\u6807\u7B7E\u9875\u3002</div>
  </div>
  <div class="card">
    <h3>\u5176\u4ED6\u6C14\u5019\u533A\u5BF9\u6BD4</h3>
    <table class="bom">
      <thead><tr><th>\u6C14\u5019\u533A</th><th class="num">\u91C7\u6696\u671F</th><th class="num">\u8BBE\u8BA1\u5BA4\u5916\u6E29\u5EA6</th><th>\u4EE3\u8868\u5730\u533A</th></tr></thead>
      <tbody>
        ${Object.entries(Qt).map(([i,s])=>`<tr class="${i===t.climate?"cur":""}"><td><b>${s.name}</b></td><td class="num">${s.heatDays} \u5929</td><td class="num">${s.outdoorT} \u2103</td><td>${s.sub}</td></tr>`).join("")}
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
    ${Object.entries(en).map(([,i])=>`<p><b>${i.name}</b>\u3000\u70ED\u503C\u7EA6 ${i.hv} MJ/kg<br><span class="sub">${i.note}</span></p>`).join("")}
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
    <p class="sub">\u5BA4\u5916\u7076\u6A21\u578B\u628A\u7076\u53F0\u653E\u5728\u5367\u5BA4\u5899\u5916\u3002\u6309\u5F53\u524D\u53C2\u6570\uFF0C\u8FC7\u5899\u70DF\u9053\u7ECF\u8FC7\u623F\u95F4\u5899 ${me(n.g.roomWallT*1e3)} mm \u548C\u7095\u5899 ${me(t.wallT*1e3)} mm\u3002\u56DE\u6D1E\u5F0F\u70DF\u56F1\u4E5F\u4F4D\u4E8E\u5899\u5916\u3002</p>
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
  </div>`}function uv(n){let{p:t,g:e,r:i}=n,s=(o,l)=>`<div class="p-sec"><h2>${o}</h2>${l}</div>`,r=o=>`<table><tbody>${o.map(([l,c])=>`<tr><th style="width:34%">${l}</th><td>${c}</td></tr>`).join("")}</tbody></table>`,a=G("#printable");a.innerHTML=`
  <div class="p-page">
    <div class="p-head"><h1>\u706B\u7095\u65BD\u5DE5\u8BF4\u660E\u4E66</h1>
      <p>\u751F\u6210\u65E5\u671F ${new Date().toLocaleDateString("zh-CN")}\u3000\xB7\u3000${ke[t.flueType].name}\u3000\xB7\u3000${Vn[t.type].name}\u3000\xB7\u3000${e.stoveOut?"\u5BA4\u5916\u7076":"\u5BA4\u5185\u7076"}\u3000\xB7\u3000\u623F\u95F4 ${t.roomL}\xD7${t.roomW}\xD7${t.roomH}m</p></div>
    <div class="p-warn"><b>\u5B89\u5168\u987B\u77E5\u3000</b>${Ws}${e.stoveOut?"\u8BF7\u540C\u65F6\u6838\u67E5\u8FC7\u5899\u70DF\u9053\u548C\u63A5\u7F1D\u3002":"\u8BF7\u52FF\u5728\u5367\u5BA4\u5185\u4F7F\u7528\u7164\u7089\u3001\u70AD\u706B\u7B49\u53D6\u6696\u8BBE\u5907\u3002"}${Zc}</div>
    ${s("\u4E00\u3001\u8BBE\u8BA1\u53C2\u6570",r([["\u623F\u95F4 \u957F\xD7\u8FDB\u6DF1\xD7\u5C42\u9AD8",`${t.roomL} \xD7 ${t.roomW} \xD7 ${t.roomH} m`],["\u6237\u578B\u5E03\u7F6E",e.layout.summary],["\u56F4\u62A4\u7ED3\u6784",Un[t.envelope].name],["\u8BBE\u8BA1\u6E29\u5EA6",`\u5BA4\u5916 ${t.outdoorT}\u2103\uFF08\u663C\u591C \xB1${t.outSwing}\u2103\uFF09/ \u5BA4\u5185 ${t.indoorT}\u2103`],["\u7095 \u957F\xD7\u5BBD\xD7\u9AD8",`${e.kangL.toFixed(2)} \xD7 ${e.kangW.toFixed(2)} \xD7 ${me(e.kangH)} m`],["\u7095\u578B / \u4FDD\u6E29\u5C42",`${Vn[t.type].name} / ${(t.insT*1e3).toFixed(0)} mm`],["\u70DF\u9053",`${ke[t.flueType].name}\uFF0C${e.nCh} \u6761 \xD7 ${(e.chW*1e3).toFixed(0)}mm \u5BBD \xD7 ${(t.flueH*1e3).toFixed(0)}mm \u9AD8\uFF0C\u5761\u5EA6 ${(e.slope*1e3).toFixed(0)}\u2030\uFF08\u603B\u62AC\u5347 ${(e.riseTotal*1e3).toFixed(0)}mm\uFF09`],["\u7095\u9762\u677F",`${t.slabType==="cast"?"\u73B0\u6D47 C25 \u94A2\u7B4B\u6DF7\u51DD\u571F":"\u9884\u5236\u7A7A\u5FC3\u677F"}\uFF0C\u539A ${(t.slabT*1e3).toFixed(0)}mm`],["\u7076\u53F0",`${e.stoveOut?"\u5BA4\u5916":"\u5BA4\u5185"}\uFF0C${t.stoveL}\xD7${t.stoveW}\xD7${me(e.stoveH)} m${e.stoveOut?`\uFF0C\u8FC7\u5899\u70DF\u9053\u957F ${(e.throatLen*1e3).toFixed(0)}mm`:""}`],["\u8FDB\u706B\u53E3\uFF08\u5589\u773C\uFF09",`${(t.inW*1e3).toFixed(0)} \xD7 ${(t.inH*1e3).toFixed(0)} mm\uFF0C\u5E95\u6807\u9AD8 ${(e.inBot*1e3).toFixed(0)}mm\uFF0C\u4E0A\u6A90\u8DDD\u677F\u5E95 ${(t.inTopGap*1e3).toFixed(0)}mm`],["\u51FA\u70DF\u53E3",`${(t.outW*1e3).toFixed(0)} \xD7 ${(t.outH*1e3).toFixed(0)} mm\uFF0C\u5E95\u6807\u9AD8 ${(e.outBot*1e3).toFixed(0)}mm${e.chimOutside?`\uFF0C\u8FC7\u5899\u957F ${(e.outPortLen*1e3).toFixed(0)}mm`:""}`],["\u70DF\u56F1",`\u5185\u5F84 ${(t.chimIn*1e3).toFixed(0)}mm\uFF0C\u9AD8 ${t.chimH}m\uFF0C\u4F4D\u4E8E${e.layout.chimneyWallName}\u4E00\u4FA7${e.chimOutside?"\uFF08\u5BA4\u5916\uFF09":""}`],["\u71C3\u6599\u4E0E\u8FD0\u884C",`${en[t.fuel].name}\uFF0C\u6BCF\u6B21 ${t.feedKg}kg \xD7 ${t.burnH}h\uFF0C\u6BCF\u5929 ${t.burns} \u6B21\uFF0C\u76EE\u6807\u7095\u9762 ${t.surfT}\u2103`]]))}
    ${s("\u4E8C\u3001\u70ED\u5DE5\u4E0E\u6392\u70DF\u6821\u6838",r([["\u623F\u95F4\u9700\u70ED\u91CF",`${ht(i.heat.Qneed)} W\uFF08${ht(i.heat.perM2)} W/m\xB2\uFF09`],["\u71C3\u6599\u653E\u70ED\u529F\u7387",`${ht(i.flue.P_fuel)} kW\uFF0C\u70DF\u6C14\u91CF ${ht(i.flue.Vg)} m\xB3/h`],["\u7095\u4F53\u5438\u70ED\u529F\u7387",`${ht(i.absorb.Qk)} kW\uFF08\u5360\u71C3\u6599 ${ht(i.absorb.ratioK*100)}%\uFF09`],["\u7CFB\u7EDF\u70ED\u6548\u7387\uFF08\u542B\u505A\u996D\uFF09",`${ht(i.absorb.sysEta*100)}%\uFF0C\u5176\u4E2D\u8FDB\u5165\u5367\u5BA4 ${ht(i.absorb.roomEta*100)}%`],["\u70DF\u56F1\u51FA\u53E3\u70DF\u6E29",`${ht(i.absorb.T_top)} \u2103`],["\u5589\u773C / \u70DF\u56F1 / \u70DF\u9053\u6D41\u901F",`${me(i.flue.v_throat)} / ${me(i.flue.v_chim)} / ${me(i.flue.v_leg)} m/s`],["\u70DF\u6C14\u505C\u7559\u65F6\u95F4",`${ht(i.flue.tRes)} \u79D2`],["\u70DF\u56F1\u62BD\u529B / \u7CFB\u7EDF\u963B\u529B",`${ht(i.draft.dP_avail)} Pa / ${we(i.draft.dP_req)} Pa`],["24h \u6A21\u62DF\u7ED3\u679C",`\u7095\u9762 ${ht(i.sim.statK.min)}~${ht(i.sim.statK.max)}\u2103\uFF08\u5747 ${ht(i.sim.statK.avg)}\u2103\uFF09\uFF0C\u5BA4\u6E29 ${ht(i.sim.statR.min)}~${ht(i.sim.statR.max)}\u2103\uFF08\u5747 ${ht(i.sim.statR.avg)}\u2103\uFF09`]]))}
    ${s("\u4E09\u3001\u5347\u6E29\u4E0E\u71C3\u6599\u9884\u6D4B",r([["\u51B7\u7095\u70E7\u5230\u76EE\u6807\u7095\u6E29",i.forecast.cold.tTarget?`${ht(i.forecast.cold.tTarget)} \u5C0F\u65F6\uFF0C\u7EA6\u9700 ${ht(i.forecast.cold.firstKg)} kg`:"36 \u5C0F\u65F6\u5185\u5230\u4E0D\u4E86"],["\u5934 1 \u5C0F\u65F6\u6E29\u5EA6\u53D8\u5316",Wc(i.forecast.cold.rate1h)],["\u672B\u6B21\u6295\u6599\u65F6\u6BB5\u7095\u9762\u5347\u6E29",`+${ht(i.forecast.burn.riseK)} \u2103\uFF0C\u5CF0\u503C ${ht(i.forecast.burn.peakT)}\u2103${i.sim.fire.some(o=>o>1)?"\uFF08\u91CD\u53E0\u65F6\u6BB5\u6309\u6279\u6B21\u7D2F\u52A0\u70ED\u91CF\uFF09":""}`],["\u505C\u706B\u540E\u4FDD\u6E29\u65F6\u95F4",Gc(i.forecast.burn)],["\u6BCF\u5929\u71C3\u6599",`${ht(i.forecast.fuel.perDay)} kg\uFF08\u6BCF\u6B21 ${ht(i.forecast.fuel.perBurn)} kg \xD7 ${t.burns} \u6B21\uFF09`],["\u9996\u6B21\u70B9\u706B",i.forecast.cold.firstKg?`\u7EA6 ${ht(i.forecast.cold.firstKg)} kg`:"\u2014"],["\u6574\u4E2A\u91C7\u6696\u5B63",`\u7EA6 ${Math.round(i.forecast.fuel.perSeason)} kg \u2248 ${$c(i.forecast.fuel.costSeason)}\uFF08${i.forecast.fuel.heatDays} \u5929\uFF09`]]))}
    <div class="p-warn"><b>\u8BBE\u8BA1\u6821\u9A8C\u3000${Xc(i.checks)}</b>
      ${i.checks.filter(o=>o.level==="warn"||o.level==="site").map(o=>`<div>${ea[o.level]} \xB7 ${o.title}\uFF1A${o.value}\uFF08${o.req}\uFF09\u3002${o.note}</div>`).join("")}
    </div>
  </div>

  ${Yi.map(o=>`<div class="p-page print-sheet">${s(o.title,o.render(t,e))}</div>`).join("")}

  <div class="p-page">
    ${s("\u4E94\u3001\u56DB\u5B63\u4F7F\u7528\u4E0E\u5C01\u7095",`
      <p><b>${Qt[t.climate].name}\uFF08${Qt[t.climate].sub}\uFF09\u91C7\u6696\u671F\u7EA6 ${Qt[t.climate].heatDays} \u5929\uFF08${Qt[t.climate].period}\uFF09\u3002</b>${Qt[t.climate].offSeason}</p>
      ${qc()}
      <p>${Ws} \u505C\u7528\u671F\u7684\u7EF4\u62A4\u5E94\u5728\u786E\u8BA4\u6CA1\u6709\u4F59\u706B\u540E\u8FDB\u884C\u3002</p>
      ${na.map(o=>{let l=Se[o],c=o==="winter"?l.sleep:l.doList;return`<h3>${Yc[o]} ${l.name} \xB7 ${l.headline}</h3>
      ${l.when?`<p><b>\u4EC0\u4E48\u65F6\u5019\u505A\uFF1A</b>${l.when}</p>`:""}
      ${l.core?`<p>${l.core}</p>`:""}
      <ul>${c.map(h=>`<li>${h}</li>`).join("")}</ul>
      <p><b>\u4E0D\u8981\u8FD9\u6837\uFF1A</b>${l.dont.join("\uFF1B")}</p>`}).join("")}
    `)}
  </div>

  <div class="p-page">
    ${s("\u516D\u3001\u65BD\u5DE5\u4E0E\u91C7\u8D2D\u9884\u7B97",Vc(i))}
    ${Nr(n)}
  </div>

  ${te.map((o,l)=>{let c=ci(o,t);return`<div class="p-page">
    <div class="p-head"><h1>\u7B2C ${l+1} \u6B65 \xB7 ${c.title}</h1><p>${c.phase} \xB7 \u9884\u8BA1 ${c.dur}</p></div>
    <p><b>\u76EE\u6807\uFF1A</b>${c.goal}</p>
    ${s("\u5DE5\u5177",c.tools.join("\u3001"))}
    ${s("\u6750\u6599",c.materials.join("\u3001"))}
    ${s("\u505A\u6CD5\u8981\u70B9",`<ol>${c.points.map(h=>`<li>${h}</li>`).join("")}</ol>`)}
    ${s("\u9A8C\u6536\u6807\u51C6",c.accept)}
    ${s("\u5E38\u89C1\u9519\u8BEF",`<ul>${c.mistakes.map(h=>`<li>${h}</li>`).join("")}</ul>`)}
    ${s(`${Qt[t.climate].name}\u63D0\u9192`,c.local)}
  </div>`}).join("")}`}function tf(n,t){let e,i;function s(){t.flush(),!(e===n.r&&i===n.calibration)&&(uv(n),i=n.calibration,e=n.r)}window.addEventListener("beforeprint",s),window.addEventListener("afterprint",()=>{e=i=null}),G("#btnPrint").addEventListener("click",()=>{s(),window.print()})}var nf=400,qi=38,Er=392,Ar=56,wr="#c2410c",Tr="#1a6fb4";function dv(n,t,e){let i="",s=0;for(let r=1;r<=n.length;r++){let a=n[s];n[r]!==a&&(a&&(i+=`<rect x="${t(s)}" y="${Ar}" width="${(t(r)-t(s)).toFixed(2)}" height="${e}" fill="${a>1?"#f6c88f":"#fdecd9"}"/>`),s=r)}return i}function ef(n,t,e,i,s,r){let a=!!s,o=a?1:10,l=t.length-1,c=a?142:116,h=Ar+c,m=[...t,...e,i];a&&m.push(12);let p=Math.min(...m),d=Math.max(...m),g=Math.max(d-p,1),x=E=>qi+E/l*(Er-qi),f=E=>(Ar+5+(d-E)/g*(c-10)).toFixed(1),u=(E,v)=>`<path d="${E.map((M,T)=>`${T?"L":"M"}${x(T).toFixed(1)},${f(M)}`).join("")}" fill="none" stroke="${v}" stroke-linejoin="round" stroke-width="2.6"/>`,y=(E,v,M,T)=>`
    <path d="M${T} 37 h22 M${qi} ${f(E)} H${Er}" fill="none" stroke="${v}" stroke-width="1.3" stroke-dasharray="5 4" opacity=".75"/>
    <text x="${T+26}" y="41" fill="${v}">${M} ${E}\u2103</text>`,_="",b=Math.max(5,Math.round(g/25)*5);for(let E=Math.ceil(p/b)*b;E<=d;E+=b)_+=`<path stroke="#e8e3db" d="M${qi} ${f(E)} H${Er}"/>
      <text x="${qi-6}" y="${f(E)}" dy="4" text-anchor="end">${E}</text>`;for(let E=0;E<=l;E+=(a?6:2)*60/o){let v=E*o/60;_+=`<path stroke="#edeae4" d="M${x(E)} ${Ar} V${h}"/>
      <text x="${x(E)}" y="${h+18}" text-anchor="${E===l?"end":"middle"}">${a?v+":00":v+"h"}</text>`}n.tabIndex=0,n.setAttribute("role","slider"),n.setAttribute("aria-label",a?"\u6A21\u62DF\u7B2C 4 \u5929\u6E29\u5EA6\uFF0C\u6309\u5206\u949F\u67E5\u770B":"\u8FDE\u7EED\u52A0\u70ED\u6E29\u5EA6\uFF0C\u6BCF 10 \u5206\u949F\u4E00\u4E2A\u8BFB\u6570"),n.setAttribute("aria-valuemin",0),n.setAttribute("aria-valuemax",l*o),n.innerHTML=`<svg viewBox="0 0 ${nf} ${h+24}" aria-hidden="true" fill="#6a635b" font-size="13" style="font-variant-numeric:tabular-nums">
    <g font-size="15" font-weight="600">
      <text x="2" y="18" fill="#3e3832"></text>
      <circle cx="148" cy="13" r="4" fill="${wr}"/><text x="160" y="18" fill="${wr}"></text>
      <circle cx="278" cy="13" r="4" fill="${Tr}"/><text x="290" y="18" fill="${Tr}"></text>
    </g>
    <text x="${Er}" y="41" text-anchor="end">\u6ED1\u52A8\u67E5\u770B\u8BFB\u6570</text>
    ${a?dv(s,x,c):""}${_}
    ${y(i,wr,"\u76EE\u6807\u7095\u6E29",2)}
    ${a?y(12,Tr,"\u5BA4\u6E29\u4E0B\u9650",142):""}
    ${u(e,Tr)}${u(t,wr)}
    <g class="chart-cursor">
      <path d="M0 ${Ar} V${h}" stroke="#817669" stroke-dasharray="3 3"/>
      <circle r="5" fill="${wr}" stroke="white" stroke-width="2"/>
      <circle r="5" fill="${Tr}" stroke="white" stroke-width="2"/>
    </g>
  </svg>`;let L=n.querySelectorAll("g text"),A=n.querySelector(".chart-cursor"),R=A.querySelectorAll("circle");fv(n,l,o,r,E=>{let v=E*o,M=Math.floor(v/60),T=String(v%60).padStart(2,"0"),I=[a?`${String(M).padStart(2,"0")}:${T}`:`${M} \u5C0F\u65F6 ${T} \u5206`,`\u7095\u9762 ${ht(t[E])}\u2103`,`\u5BA4\u6E29 ${ht(e[E])}\u2103`];L.forEach((F,D)=>{F.textContent!==I[D]&&(F.textContent=I[D])}),n.setAttribute("aria-valuenow",v),n.setAttribute("aria-valuetext",I.join("\uFF0C")),A.setAttribute("transform",`translate(${x(E)} 0)`),R[0].setAttribute("cy",f(t[E])),R[1].setAttribute("cy",f(e[E]))})}function fv(n,t,e,i,s){let r;function a(d){d=Math.max(0,Math.min(t,d)),r!==d&&(r=d,s(d))}let o=n.firstElementChild,l=null,c;function h(){l!==null&&cancelAnimationFrame(l),l=null}function m(d){if(!o.isConnected)return;let g=o.getBoundingClientRect();if(!g.width)return;let x=(d-g.left)/g.width*nf;a(Math.round((x-qi)/(Er-qi)*t))}let p;n.onpointerdown=d=>{h(),d.pointerType==="touch"?p=d.isPrimary?d:null:m(d.clientX)},n.onpointermove=d=>{d.pointerType==="touch"&&(!p||Math.abs(d.clientX-p.clientX)<=Math.abs(d.clientY-p.clientY))||(c=d.clientX,l??(l=requestAnimationFrame(()=>{l=null,m(c)})))},n.onpointerup=d=>{p&&d.pointerType==="touch"&&(h(),m(d.clientX)),p=null},n.onpointercancel=()=>{h(),p=null},n.onkeydown=d=>{let g={ArrowRight:r+1,ArrowUp:r+1,ArrowLeft:r-1,ArrowDown:r-1,PageUp:r+60/e,PageDown:r-60/e,Home:0,End:t};!Object.hasOwn(g,d.key)||d.altKey||d.ctrlKey||d.metaKey||(d.preventDefault(),d.stopPropagation(),h(),a(g[d.key]))},a(i==null?t/2:Math.round(i/e))}function sf(n,{sim:t,forecast:e},{surfT:i},s){let r=o=>s?.querySelector(o)?.getAttribute("aria-valuenow"),a=e.cold.curve;ef(n.querySelector("[data-chart=cold]"),a.map(o=>o[1]),a.map(o=>o[2]),i,null,r("[data-chart=cold]")),ef(n.querySelector("[data-chart=day]"),[t.startTk,...t.Tk],[t.startTr,...t.Tr],i,t.fire,r("[data-chart=day]"))}function rf(n,t){let e=n.step,i=e>=0?pv(n,ci(te[e],n.p),e):"",s=n.build.on;return`
  <div class="card buildcard ${s?"on":""}" ${t?"":"hidden"}>
    <h3>\u{1F9F1} \u4ECE\u96F6\u5F00\u59CB\u642D\u5EFA <span class="tag">${te.length} \u6B65\u52A8\u753B</span></h3>
    <p class="sub">${s?"\u6B63\u5728\u642D\u5EFA\uFF1A\u4E09\u7EF4\u89C6\u56FE\u4ECE\u7A7A\u623F\u95F4\u5F00\u59CB\uFF0C\u6BCF\u4E00\u6B65\u628A\u5BF9\u5E94\u7684\u90E8\u4EF6\u780C\u51FA\u6765\u3002\u53F3\u4FA7\u662F\u8FD9\u4E00\u6B65\u7684\u505A\u6CD5\u3001\u9A8C\u6536\u6807\u51C6\u548C\u5E38\u89C1\u9519\u8BEF\u3002":"\u70B9\u4E0B\u9762\u7684\u6309\u94AE\uFF0C\u4E09\u7EF4\u89C6\u56FE\u4F1A\u56DE\u5230<b>\u7A7A\u623F\u95F4</b>\uFF0C\u7136\u540E\u6309\u65BD\u5DE5\u987A\u5E8F\u4E00\u6B65\u6B65\u628A\u7095\u780C\u51FA\u6765\uFF1A\u653E\u7EBF \u2192 \u9632\u6F6E \u2192 \u4FDD\u6E29 \u2192 \u7095\u5899 \u2192 \u706B\u53E3 \u2192 \u70DF\u9053 \u2192 \u70DF\u56F1 \u2192 \u7076\u53F0 \u2192 \u7095\u9762\u677F \u2192 \u62B9\u9762 \u2192 \u6C14\u5BC6 \u2192 \u70D8\u7095 \u2192 \u9762\u5C42 \u2192 \u4F7F\u7528\u3002"}</p>
    <button id="btnBuildInline" class="build big">${s?"\u23F9 \u9000\u51FA\u642D\u5EFA":"\u25B6 \u4ECE\u96F6\u5F00\u59CB\u642D\u5EFA"}</button>
    ${s?`<div class="buildtip">\u5F53\u524D\uFF1A\u7B2C ${e+1}/${te.length} \u6B65 \xB7 ${te[e].title}</div>`:""}
  </div>
  ${i}
  <div class="card">
    <h3>\u5206\u6B65\u6559\u5B66 <span class="tag">${te.length} \u6B65</span></h3>
    <p class="sub">\u70B9\u4EFB\u610F\u4E00\u6B65\u67E5\u770B\u8BE6\u60C5\uFF0C\u53EF\u52FE\u9009\u201C\u5DF2\u5B8C\u6210\u201D\u3002${t?"\u4E09\u7EF4\u89C6\u56FE\u4F1A\u81EA\u52A8\u5207\u6362\u89C6\u89D2\u5E76\u9AD8\u4EAE\u5BF9\u5E94\u90E8\u4EF6\u3002":""}${s?"\u642D\u5EFA\u6A21\u5F0F\u4E0B\u70B9\u51FB\u4F1A\u76F4\u63A5\u8DF3\u5230\u8BE5\u6B65\u7684\u642D\u5EFA\u8FDB\u5EA6\u3002":""}</p>
  </div>
  <div class="card">
    <h3>\u5168\u90E8\u6B65\u9AA4</h3>
    ${te.map((r,a)=>`<button class="stepcard ${a===e?"active":""} ${n.done.has(r.id)?"done":""}" data-step="${a}">
      <span class="sh">
        <span class="no">${n.done.has(r.id)?"\u2713":a+1}</span>
        <span class="st">${r.title}</span>
        <span class="ph">${r.phase}</span>
        <span class="sd">${r.dur}</span>
      </span>
    </button>`).join("")}
  </div>`}function pv(n,t,e){let i=kr(te[e].id);return`<div class="card stepdetail">
    <h3>\u7B2C ${e+1} \u6B65 \xB7 ${t.title} <span class="tag">${t.phase} \xB7 ${t.dur}</span></h3>
    <p><b>\u76EE\u6807\uFF1A</b>${t.goal}</p>
    ${i.length?`<div class="box buildbox"><b>\u{1F9F1} \u672C\u6B65\u780C\u51FA\uFF1A</b>${i.join("\u3001")}</div>`:""}
    <h4>\u5DE5\u5177</h4><div class="chips2">${t.tools.map(s=>`<span>${s}</span>`).join("")}</div>
    <h4>\u6750\u6599</h4><div class="chips2">${t.materials.map(s=>`<span>${s}</span>`).join("")}</div>
    <h4>\u505A\u6CD5\u8981\u70B9</h4><ol>${t.points.map(s=>`<li>${s}</li>`).join("")}</ol>
    <div class="box ok"><b>\u2714 \u9A8C\u6536\u6807\u51C6\uFF1A</b>${t.accept}</div>
    <div class="box bad"><b>\u2718 \u5E38\u89C1\u9519\u8BEF\uFF1A</b><ul style="margin:4px 0 0;padding-left:18px">${t.mistakes.map(s=>`<li>${s}</li>`).join("")}</ul></div>
    <div class="box loc"><b>\u{1F4CD} ${Qt[n.p.climate].name}\u63D0\u9192\uFF1A</b>${t.local}</div>
    <label class="fchk" style="margin-top:10px"><input type="checkbox" id="stepDone" ${n.done.has(t.id)?"checked":""}> \u6807\u8BB0\u8FD9\u4E00\u6B65\u5DF2\u5B8C\u6210</label>
  </div>`}var mv={overview:{html:qd,deps:n=>[n.r.sim,n.calibration,n.p.slabType]},checks:{html:Kd,deps:n=>[n.r.checks]},bom:{html:$d,deps:n=>[n.r.cost]},draw:{html:Hd,deps:n=>[n.g,n.p.slabType]},steps:{html:rf,deps:n=>[n.step,n.done,n.build.on,n.p.climate,n.p.stovePos]},season:{html:Jd,deps:(n,t)=>[t?.state.season??n.season,n.build.on,n.p.climate,n.p.feedKg,n.p.burnH,n.p.burns]},local:{html:Qd,deps:n=>[n.p.climate,n.p.wallT,n.g.roomWallT]}};function of(n,t,e,i){let s=G("#tabBody"),r=G("#tabs"),a=Oe("[data-tab]",r),o=new Map,l,c=!1;s.addEventListener("scroll",()=>{c=s.scrollTop>0});function h(){let{tab:d,r:g,p:x}=n,f=mv[d],u=f.deps(n,t),y=o.get(d);if(!y||u.some((_,b)=>_!==y.deps[b])){let _=document.createElement("div");_.innerHTML=f.html(n,t),d==="overview"&&sf(_,g,x,y?.root),y={root:_,deps:u,cost:g.cost},o.set(d,y)}else d==="overview"&&y.cost!==g.cost&&(Yd(y.root,g),y.cost=g.cost);if(d!==l&&c&&(s.scrollTop=0,c=!1),s.firstElementChild!==y.root&&s.replaceChildren(y.root),d!==l){l=d;for(let _ of a){let b=_.dataset.tab===d;_.classList.toggle("active",b),_.setAttribute("aria-selected",b),_.tabIndex=b?0:-1,b&&s.setAttribute("aria-labelledby",_.id)}}}function m(d,g=!1){let x=a.find(u=>u.dataset.tab===d);if(!x)return;let f=n.tab!==d;if(n.tab=d,e.pending?e.flush():h(),g&&(x.focus({preventScroll:!0}),x.scrollIntoView({block:"nearest",inline:"nearest"})),f&&matchMedia("(max-width: 1040px)").matches){let u=G(".side.right");u.getBoundingClientRect().top<0&&u.scrollIntoView({block:"start"})}}a.forEach((d,g)=>{d.id="tab-"+d.dataset.tab,d.setAttribute("role","tab"),d.setAttribute("aria-controls",s.id),d.addEventListener("click",()=>m(d.dataset.tab)),d.addEventListener("keydown",x=>{if(x.altKey||x.ctrlKey||x.metaKey)return;let f=a.length,u={ArrowRight:(g+1)%f,ArrowLeft:(g+f-1)%f,Home:0,End:f-1};Object.hasOwn(u,x.key)&&(x.preventDefault(),m(a[u[x.key]].dataset.tab,!0))})});function p({lesson:d,exportAs:g,syncForm:x}){let f=Vd(n,e,g),u=Wd(n,e,x);s.addEventListener("click",y=>{let _=y.target.closest("button");if(!_)return;let{jump:b,sheet:L,season:A,step:R}=_.dataset;b?m(b,!0):L?f(L):A?(d.setSeason(A),G(".seasonbtn.active",s)?.focus({preventScroll:!0})):R!==void 0?d.selectStep(Number(R)):_.id==="btnBuildInline"?d.toggleBuild():_.id==="editQuotes"?u():_.id==="saveEstimate"?g("csv"):_.id==="btnCalibrate"&&(e.flush(),mh(G("#calibrationDialog"),n,E=>{n.calibration=E,i(),h(),We(E?"\u5DF2\u66F4\u65B0\u672C\u65B9\u6848\u7684\u6D4B\u6E29\u8BB0\u5F55":"\u5DF2\u6E05\u9664\u672C\u65B9\u6848\u7684\u6D4B\u6E29\u8BB0\u5F55")},$s))}),s.addEventListener("change",y=>{if(y.target.id!=="stepDone")return;let{id:_}=te[n.step],b=y.target.checked;b?n.done.add(_):n.done.delete(_);let L=G(`[data-step="${n.step}"]`,s);L.classList.toggle("done",b),G(".no",L).textContent=b?"\u2713":n.step+1,i()})}return{renderTab:h,bindActions:p}}function af(){let n=_h(We),t=yh(n,h),{syncForm:e,applyDimension:i}=Th(n,t),s=Nd(),r=of(n,s,t,c),a=s&&Fd(n,s,i,p=>o.setSeason(p)),o=kd(n,s,a,r.renderTab,c),l=Gd(n,s,t,e,o.pauseBuild);r.bindActions({lesson:o,exportAs:l,syncForm:e}),tf(n,t);function c(){G("#storageWarning").hidden=vh(n)}function h({geometry:p,simulation:d}){c(),p&&s?(s.build(n.p,n.g,n.r.sim.statK.avg),a.rebuild(),o.restoreStep(),a.syncSceneControls()):p?G("#fallbackPlan").innerHTML=zr(n.p,n.g):d&&s&&(s.updateSimulation(n.r.sim.statK.avg),s.state.heat&&a.updateHeatNow()),d&&jd(n,p),r.renderTab()}function m(p=!1){let d=new URLSearchParams(location.hash.slice(1)),g=!1;if(d.has("p")){let f;try{f=JSON.parse(d.get("p"))}catch{We("\u94FE\u63A5\u4E2D\u7684\u8BBE\u8BA1\u53C2\u6570\u65E0\u6548\uFF0C\u5DF2\u4FDD\u7559\u5F53\u524D\u65B9\u6848")}f&&typeof f=="object"&&!Array.isArray(f)&&(n.p=Ai(f,n.p),e(),g=!0)}let x=d.get("tab");x&&Oe("#tabs button").some(f=>f.dataset.tab===x)&&(n.tab=x),p||g?t.refresh():t.flush(),location.hash&&(d.has("season")&&o.setSeason(d.get("season"),!0),a?.applyViewHash(d),d.has("step")&&/^\d+$/.test(d.get("step"))&&o.gotoStep(Number(d.get("step"))),a?.syncSceneControls(),r.renderTab())}s?.setState({season:n.season,fire:n.season==="winter"}),m(!0),window.__kang={state:n,scene3d:s,gotoStep:o.gotoStep,refresh:t.refresh,setSeason:o.setSeason},window.addEventListener("hashchange",()=>m()),window.addEventListener("pagehide",()=>{t.pending&&c()})}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",af):af();})();
