export {center} from './world'
import {world} from './world'
import {simulation,defaults} from './simulation'
import {levels} from './chapters'
import {restoreCargo} from './cargo'
import {record} from './story'
export {levels,defaults,record}
export function run(l,checkpoint,diff,event) {
 const {boxes,dynamic}=world(l,levels[l])
 const env={boxes,dynamic}
 const game=simulation(l,env,{keys:defaults,diff},event,checkpoint?.step||0)
 if(checkpoint){
   for(const k of ['time','stars','revives','damage','solvedHard'])game[k]=checkpoint[k]
   restoreCargo(game,checkpoint.cargo,env)
 }
 return game
}
