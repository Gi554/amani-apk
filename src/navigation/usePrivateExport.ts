import {createContext,useContext,useLayoutEffect,useMemo} from 'react';
import {StorageAccessFramework as files,EncodingType} from 'expo-file-system/legacy';
import type {createExportGate} from '../services/exportGate';

export const ExportGate=createContext<ReturnType<typeof createExportGate>|null>(null);
export type PrivateExport=(kind:'amani'|'carnet'|'recu',contents:string)=>Promise<boolean>;

export function usePrivateExport(scope?:number):PrivateExport{
  const gate=useContext(ExportGate);
  const controller=useMemo(()=>new AbortController(),[scope,gate]);
  useLayoutEffect(()=>()=>controller.abort(),[controller]);
  return async(kind,contents)=>{
    if(!gate)return false;
    const json=kind==='amani';
    return gate.save({
      async choose(){
        const folder=await files.requestDirectoryPermissionsAsync();
        return folder.granted?folder.directoryUri:null;
      },
      create:folder=>files.createFileAsync(folder,kind+'-'+Date.now(),json?'application/json':'application/pdf'),
      write:uri=>files.writeAsStringAsync(uri,contents,{encoding:json?EncodingType.UTF8:EncodingType.Base64})
    },controller.signal);
  };
}
