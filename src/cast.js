import {outfit} from "./rig";import {assets} from "./fleet"
export const cast=['CarryMinati','Mythpat','Triggered Insaan','Scout','Mortal','Jonathan','Payal Gaming','Techno Gamerz','Total Gaming','Dynamo Gaming']
const outfits=[
// torso, sleeves, trim, complexion, eyewear, beard, build
[0x666337,0x737449,0xffe2a3,0xb77b56,1,3,1],
[0x20232e,0x262733,0xb4baba,0xb5724c,0,0,1.065],
[0xf5f4eb,0xfb8229,0x182447,0xc48460,2,1,1.015],
[0x172340,0x101c34,0xff7a31,0xbc785a,0,3,.996],
[0x1c2a43,0x1c2843,0xbb363a,0xb77656,3,2,1.029],
[0xf0eee5,0xf14232,0x2450bc,0xb17450,1,0,.983],
[0x204ac3,0xffede5,0xf0a452,0xd18b68,0,0,.952],
[0xffdb32,0xffde40,0xd69828,0xb0744d,0,3,.978],
[0xc78c56,0xb57b49,0x433331,0xbd7d59,0,2,1.005],
[0xdb9791,0xe4aaa3,0x9c6265,0xa9684a,0,1,1.036]]
export function actor(index){
 const slot=outfits[index],model=index===6?4:3
 if(!Number.isInteger(index)||!slot)throw Error('Invalid cast ID '+index)
 if(!window.PORTRAITS[index])throw Error('Missing src/portraits/id-'+String(index).padStart(3,'0')+'.jpg')
 if(!assets[model]?.g)throw Error('Missing src/meshes/t-pose-'+(model===4?'female':'male')+'-character.glb')
 const rig=outfit(index,slot)
 rig.id=index;rig.o.name=cast[index];rig.o.userData.castId=index
 rig.skin.name=cast[index]+' / body'
 return rig
}
