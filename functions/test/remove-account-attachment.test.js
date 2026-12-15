'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const remove = require('../remove-account-attachment');

test('Removal resumes after an interruption and never deletes a replacement generation', async () => {
    const prefix = 'fixture/', path = prefix + 'sample.jpg';
    const expected = {wrapIv:'sample',paths:[path]};
    let state, exists = true, generation = '12', attempts = 0;
    const receipt = {set:async value => { state = value; }};
    const db = {collection:() => ({doc:() => receipt})};
    const row = {path:'sample',id:'file',parent:{where:() => ({limit:() => ({})})}};
    const tx = {
        get:async ref => ref === receipt ? {exists:!!state,data:() => state} : {empty:true,docs:[]},
        create:(ref,value) => { assert.equal(ref,receipt); state = value; },
        delete:ref => { assert.equal(ref,row); exists = false; }
    };
    const check = fn => fn(tx,{exists,data:() => ({encryption:{version:1,wrapIv:'sample'},storagePath:path})});
    const bucket = {file:() => ({
        getMetadata:async () => [{generation}],
        delete:async options => {
            assert.equal(options.ifGenerationMatch,'12');
            if (++attempts === 1) throw Error('interrupted');
        }
    })};
    const run = () => remove({db,bucket,check,row,prefix,id:row.id,expected});
    assert.equal((await run()).cleanupPending,true);
    assert.equal(exists,false);
    assert.equal(state.status,'pending');
    generation = '13';
    assert.equal((await run()).cleanupPending,true);
    assert.equal(attempts,1);
    generation = '12';
    assert.equal((await run()).ok,true);
    assert.equal(state.status,'complete');
    assert.equal((await run()).ok,true);
    assert.equal(attempts,2);
});
