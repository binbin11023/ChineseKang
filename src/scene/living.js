import * as THREE from 'three';

// 家具和示意人物使用场景的材质、几何缓存，尺寸和位置与平面图一致。
export function addLiving(scene, room, addMesh) {
  const { g, p, geometry } = scene;
  if (!g.living) return null;
  const root = new THREE.Group();
  root.name = 'living';
  room.add(root);
  const mat = color => scene._mat(color, 'living');
  function block(parent, color, x, y, z, w, h, d, bevel = 0) {
    const geo = bevel ? geometry.rounded(w, h, d, 1, bevel) : geometry.box(w,h,d,.95,.95);
    const obj = addMesh(parent, geo, mat(color));
    obj.position.set(x,y,z);
    return obj;
  }
  function oval(parent, color, x, y, z, a, b, c) {
    const o = addMesh(parent, geometry.oval(), mat(color));
    o.scale.set(a,b,c);
    o.position.set(x,y,z);
    return o;
  }
  function group(x,z,yaw,name) {
    const obj = new THREE.Group();
    obj.name = name;
    obj.rotation.y = yaw;
    obj.position.set(x,0,z);
    root.add(obj);
    return obj;
  }
  const oak = 'table', dark = 'frame', brass = '#daac5b';
  for (const item of g.living.items) {
    const yaw = { back: 0, front: Math.PI, left: Math.PI/2, right: -Math.PI/2 }[item.wall];
    const body = group(item.x,item.z,yaw,item.kind);
    if (item.kind === 'storage') {
      block(body, dark, 0,.075,0,.76,.15,.46);
      block(body, oak, 0,.94,-.015,.81,1.68,.47);
      for (const side of [-1,1]) {
        block(body, dark, side*.196,1.06,.222,.382,1.335,.025);
        block(body, oak, side*.196,1.06,.24,.353,1.29,.02);
        block(body, '#9f5b35', side*.196,1.08,.25,.295,1.14,.009);
        oval(body, brass, side*.047,1.01,.252,.02,.045,.012);
        block(body, dark, side*.405,.95,0,.022,1.65,.49);
        block(body, oak, side*.415,.95,0,.008,1.47,.39);
      }
      block(body, dark, 0,.25,.23,.75,.205,.035);
      block(body, brass, 0,.25,.25,.13,.018,.017);
      block(body, dark, 0,1.788,0,.84,.064,.52,.012);
      // 背板两条压边，切换视角后仍能看清柜体。
      for (const x of [-.36,.36]) block(body, dark, x,.95,-.252,.033,1.62,.012);
    } else {
      block(body, oak, 0,.722,-.09,.94,.056,.5,.012);
      block(body, dark, 0,.631,-.09,.84,.136,.41);
      block(body, oak, 0,.632,.12,.73,.1,.02);
      block(body, brass, 0,.635,.14,.085,.016,.02);
      for (const x of [-1,1]) for (const z of [-1,1]) {
        block(body, dark, x*.411,.319,-.09+z*.183,.052,.64,.052);
        block(body, dark, x*.13,.183,.155+z*.125,.038,.366,.038);
      }
      block(body, oak, 0,.389,.155,.37,.058,.36,.018);
      block(body, '#397171', -.185,.773,-.12,.265,.045,.19,.005).rotation.y = .09;
      block(body, '#ead8b4', -.185,.804,-.12,.225,.02,.16,.003).rotation.y = -.15;
      oval(body, '#d5b092', .29,.831,-.16,.085,.098,.085);
      for (let i = -2; i <= 2; i++) {
        oval(body, i%2 ? '#53775a' : '#386249', .29+i*.034,.983-Math.abs(i)*.025,-.16+.038*(i%2),.034,.10,.041).rotation.z = -i*.39;
      }
    }
  }
  const { person, route } = g.living;
  if (person) {
    const atStove = p.personSpot === 'stove' && !g.stoveOut;
    const yaw = atStove && p.stoveFacing === 'side' ? Math.PI/2 : p.personSpot === 'entry' ? -.6 : Math.PI+.42;
    const body = group(person[0], person[1], yaw, 'person');
    const skin = '#d79b74', hair = '#392c24', coat = '#397b80', pants = '#383f50';
    for (const sign of [-1,1]) {
      const x = sign*.088, stride = sign*.043;
      block(body,hair,x,.055,stride+.035,.12,.108,.238,.047);
      block(body,pants,x,.295,stride,.13,.468,.144,.055).rotation.x = -sign*.055;
      block(body,pants,x,.66,stride*.4,.153,.427,.188,.062).rotation.x = -sign*.064;
      block(body,coat,sign*.192,1.197,0,.118,.345,.155,.052).rotation.z = sign*.11;
      block(body,coat,sign*.206,.917,.037,.106,.29,.128,.049).rotation.x = -.28;
      oval(body,skin,sign*.205,.746,.085,.047,.089,.049);
    }
    block(body,pants,0,.832,0,.326,.18,.219,.068);
    block(body,coat,0,1.126,0,.361,.561,.243,.088);
    block(body,'#285b62',0,.889,0,.366,.064,.246,.027);
    oval(body,skin,0,1.419,0,.071,.1,.075);
    oval(body,'#c8913d',0,1.383,0,.126,.056,.127);
    oval(body,skin,0,1.563,.015,.112,.137,.117);
    oval(body,hair,0,1.612,-.017,.12,.104,.123);
    oval(body,hair,0,1.565,-.077,.106,.112,.069);
    oval(body,skin,0,1.552,.127,.023,.024,.02);
    for (const s of [-1,1]) oval(body,hair,s*.045,1.578,.123,.008,.009,.006);
  }
  // 脚下的虚线仅表示示意路线。
  for (let i = 0; i < route.length; i += 2) {
    const [x,z] = route[i];
    oval(root, '#3a9d8b', x,.012,z,.037,.007,.037).castShadow = false;
  }
  return root;
}
