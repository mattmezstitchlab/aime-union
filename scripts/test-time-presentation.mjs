import assert from 'node:assert/strict';
import {splitTimeLabel,localTimeLabel,localDateLabel} from '../src/lib/timePresentation.ts';
for(const [input,main,context] of [['09 h 00','09:00',''],['9:05','09:05',''],['15:30:00','15:30',''],['Lundi · 18 h 00','18:00','Lundi'],['00:00','00:00','']])assert.deepEqual(splitTimeLabel(input),{main,context,clock:true});
assert.equal(splitTimeLabel('2027').clock,false);assert.equal(splitTimeLabel('Semaine 3').main,'Semaine 3');assert.equal(splitTimeLabel('25:00').clock,false);assert.equal(splitTimeLabel(null).main,'À définir');assert.equal(localTimeLabel('invalid'),'');assert.equal(localDateLabel(null),'');console.log('Time presentation: 11 cases verified');
