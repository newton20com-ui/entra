import test from 'node:test';import assert from 'node:assert/strict';import {csv,csvCell} from '../lib/csv.mjs';
test('escapes CSV separators, quotes and newlines',()=>{assert.equal(csvCell('a,"b"'),'"a,""b"""');assert.equal(csvCell('a\nb'),'"a\nb"')});
test('prevents spreadsheet formula execution',()=>{for(const x of ['=SUM(A1)',' +1','@cmd','-1','\tfoo'])assert.ok(csvCell(x).startsWith('"\''));assert.equal(csvCell('buyer@example.com'),'"buyer@example.com"')});
test('encodes UTF-8 CSV with header',()=>assert.equal(csv([['a','b'],['é',1]]),'\ufeff"a","b"\r\n"é","1"\r\n'));
