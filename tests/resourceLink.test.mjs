import test from 'node:test';
import assert from 'node:assert/strict';
import {resourceLink} from '../src/adapters/resourceLink.ts';

test('allows media paths and HTTPS content without credentials',()=>{
  assert.equal(resourceLink({file:'/media/demo.mp3'}),'https://api-test.amanibj.com/media/demo.mp3');
  assert.equal(resourceLink({file:'file:///tmp',url:'https://example.org/audio'}),'https://example.org/audio');
  for(const file of ['//example.org','javascript:void(0)','https://u:p@example.org','http://example.org','/api/private']){
    assert.equal(resourceLink({file}),null);
  }
});
