import {describe,it,expect} from 'vitest';
import {createMemoryStorage,newExamSession,reduceExamSession} from '@solo/core';
import {createExamDraftStore,examDraftKey} from '../src/exam/draft.ts';
import {choice} from './fixtures.tsx';
const questions=[choice('a',['yes','no'],0),choice('b',['yes','no'],0)];
const exam={instructions:{vi:'Test'},sections:[{title:{vi:'Nghe'},durationSeconds:10,questionIds:['a']},{title:{vi:'Đọc'},durationSeconds:20,questionIds:['b']}],weights:{a:2,b:3},passPoints:2};
const scope={accountId:'user-a',language:'ko',course:'topik',testId:'test'};
const key=examDraftKey(scope);
function setup(){const storage=createMemoryStorage();return {storage,store:createExamDraftStore(storage,key,exam,questions)};}
const session=()=>reduceExamSession(newExamSession(),exam,{type:'start',now:1000});
describe('scoped exam drafts',()=>{
 it('keeps accounts, courses, tests and local mode separate',()=>{
  const {storage,store}=setup();store.save({session:session(),seed:'stable',delivery:'idle'});
  for(const other of [{...scope,accountId:null},{...scope,accountId:'user-b'},{...scope,course:'other'},{...scope,testId:'other'},{...scope,language:'en'}])expect(createExamDraftStore(storage,examDraftKey(other),exam,questions).load(2000).status).toBe('missing');
 });
 it('recovers the original deadline and accounts for time spent away across sections',()=>{
  const {store}=setup();store.save({session:session(),seed:'stable',delivery:'idle'});
  expect(store.load(6000).draft).toMatchObject({seed:'stable',session:{section:0,deadline:11000}});
  expect(store.load(16000).draft?.session).toMatchObject({phase:'active',section:1,deadline:31000});
  expect(store.load(32000).draft?.session.phase).toBe('finished');
 });
 it('invalidates a draft when question keys or timing change',()=>{
  const {storage,store}=setup();store.save({session:session(),seed:'stable',delivery:'idle'});
  const changed=questions.map(q=>q.kind==='choice'?{...q,correctIndex:1}:q);
  expect(createExamDraftStore(storage,key,exam,changed).load(2000).status).toBe('invalid');
  expect(createExamDraftStore(storage,key,{...exam,passPoints:3},questions).load(2000).status).toBe('invalid');
 });
 it('rejects malformed state and unsafe answer ids/indexes without crashing',()=>{
  const {storage,store}=setup();store.save({session:session(),seed:'stable',delivery:'idle'});
  const raw=JSON.parse(storage.getItem(key)!);
  for(const session of [{...raw.session,section:-1},{...raw.session,index:9},{...raw.session,deadline:0},{...raw.session,inputs:{a:99}},{...raw.session,inputs:{foreign:0}},{...raw.session,inputs:{b:0}},{...raw.session,phase:'intro'}]){
   storage.setItem(key,JSON.stringify({...raw,session}));expect(store.load(2000).status).toBe('invalid');
  }
  storage.setItem(key,'{bad');expect(store.load(2000).status).toBe('invalid');
 });
 it('does not let an older completed request clear the next attempt',()=>{
  const {store}=setup();store.save({session:session(),seed:'new-attempt',delivery:'idle'});
  expect(store.clear('old-attempt')).toBe(true);expect(store.load(2000).draft?.seed).toBe('new-attempt');
  expect(store.clear('new-attempt')).toBe(true);expect(store.load(2000).status).toBe('missing');
 });
 it('reports unavailable storage and failed writes instead of claiming a save',()=>{
  const store=createExamDraftStore({getItem(){throw new Error('blocked');},setItem(){throw new Error('full');},removeItem(){throw new Error('blocked');}},key,exam,questions);
  expect(store.load(2000).status).toBe('unavailable');expect(store.save({session:session(),seed:'s',delivery:'idle'})).toBe(false);expect(store.clear()).toBe(false);
 });
});
