import React, {createContext,useContext,useEffect,useMemo,useState} from 'react';
import {useSQLiteContext} from 'expo-sqlite';
import * as SecureStore from 'expo-secure-store';
import type {Patient,Route,TabName} from '../types';
import {addPromotion,getPatient,signIn,signUp} from '../db/database';
interface Session {
  user:Patient|null; route:Route; busy:boolean; version:number;
  login:(contact:string,password:string)=>Promise<void>;
  register:(name:string,contact:string,password:string)=>Promise<void>;
  logout:()=>Promise<void>; updateUser:(user:Patient)=>void;
  go:(route:Route)=>void; back:()=>void; tab:(name:TabName)=>void; refresh:()=>void;
}
const Context=createContext<Session|null>(null);
const SESSION_KEY='mediconnect-patient-id';
export const useApp=()=>{const value=useContext(Context);if(!value)throw Error('Missing AppContext');return value;};
export function AppProvider({children}:{children:React.ReactNode}) {
 const db=useSQLiteContext(); const [user,setUser]=useState<Patient|null>(null);
 const [route,setRoute]=useState<Route>({name:'home'}); const [stack,setStack]=useState<Route[]>([]);
 const [busy,setBusy]=useState(true); const [version,setVersion]=useState(0);
 useEffect(()=>{let live=true;(async()=>{try{const uid=await SecureStore.getItemAsync(SESSION_KEY);if(uid){const found=await getPatient(db,uid);if(live&&found){setUser(found);await addPromotion(db,uid);}}}catch(e){console.warn('Failed to restore saved session',e);}finally{if(live)setBusy(false);}})();return()=>{live=false;};},[db]);
 const login=async(c:string,p:string)=>{const found=await signIn(db,c,p);await SecureStore.setItemAsync(SESSION_KEY,found.id);setUser(found);setRoute({name:'home'});setStack([]);await addPromotion(db,found.id);};
 const register=async(n:string,c:string,p:string)=>{const found=await signUp(db,n,c,p);await SecureStore.setItemAsync(SESSION_KEY,found.id);setUser(found);setRoute({name:'home'});setStack([]);await addPromotion(db,found.id);};
 const logout=async()=>{await SecureStore.deleteItemAsync(SESSION_KEY);setUser(null);setRoute({name:'home'});setStack([]);};
 const go=(next:Route)=>{setStack(prev=>[...prev,route]);setRoute(next);};
 const back=()=>{if(stack.length){setRoute(stack[stack.length-1]);setStack(s=>s.slice(0,-1));}else setRoute({name:'home'});};
 const tab=(name:TabName)=>{setRoute({name});setStack([]);};
 const refresh=()=>setVersion(v=>v+1);
 const value=useMemo(()=>({user,route,busy,version,login,register,logout,updateUser:setUser,go,back,tab,refresh}),[user,route,stack,busy,version]);
 return <Context.Provider value={value}>{children}</Context.Provider>;
}
