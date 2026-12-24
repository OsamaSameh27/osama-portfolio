import test from "node:test";
import assert from "node:assert/strict";
import ts from "typescript";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";

const js = ts.transpileModule(readFileSync("src/cloud.ts","utf8"),{
 compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}
}).outputText;

test("studio restores only a verified tab account and respects explicit sign-out",async()=>{
 const auth={currentUser:null,async authStateReady(){}};
 let popups=0,checks=0,allowed=true;
 const persistence=Symbol("tab");
 const mocks={
 "firebase/app":{initializeApp:()=>({})},
 "./runtime-config":{settings:{firebase:{}}},
 "firebase/firestore/lite":{
   getFirestore:()=>({}),doc:(_,path)=>path,
   getDoc:async path=>{assert.equal(path,"admins");checks++;return {exists:()=>allowed}}
 },
 "firebase/auth":{
   browserSessionPersistence:persistence,
   initializeAuth:(_,options)=>{assert.equal(options.persistence,persistence);return auth},
   GoogleAuthProvider:class{setCustomParameters(){}},
   signInWithPopup:async()=>{popups++;auth.currentUser={uid:"example",getIdToken:async()=>"mock-token"};return {user:auth.currentUser}},
   signOut:async()=>{auth.currentUser=null}
 }
 };
 const load=async()=>{
   const exports={};
   runInNewContext(js,{exports,fetch:async(url,opts)=>{assert.equal(url,"/api/studio");assert.equal(opts.headers.Authorization,"Bearer mock-token");return {ok:true,json:async()=>({authorized:true})}},require:id=>mocks[id]});
   return exports.prepareLogin();
 };
 const login=await load();
 assert.equal(await login(true),null);
 assert.equal(popups,0);
 await login();
 const restored=await (await load())(true);
 assert.equal(popups,1);
 assert.equal(checks,2);
 await restored.logout();
 assert.equal(await (await load())(true),null);
 await login();
 allowed=false;
 await assert.rejects((await load())(true),{code:"studio/not-admin"});
 assert.equal(auth.currentUser,null);
 assert.equal(popups,2);
});
