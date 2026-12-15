import {Asset} from 'expo-asset';
import {File} from 'expo-file-system';
import {StorageAccessFramework as files,EncodingType} from 'expo-file-system/legacy';
import {fromByteArray} from 'base64-js';
import type {ReceiptContent,ReceiptExport} from '../screens/account';

export async function saveReceipt(receipt:ReceiptContent,active:()=>boolean):Promise<ReceiptExport>{
  try{
    const font=await Asset.fromModule(require('../assets/fonts/Andika-Regular.ttf')).downloadAsync();
    if(!font.localUri)return 'failed';
    const {receiptPdf}=await import('../services/receiptPdf');
    const bytes=await receiptPdf(receipt,await new File(font.localUri).bytes());
    if(!active())return 'cancelled';
    const folder=await files.requestDirectoryPermissionsAsync();
    if(!folder.granted||!active())return 'cancelled';
    const uri=await files.createFileAsync(folder.directoryUri,'recu-'+Date.now(),'application/pdf');
    await files.writeAsStringAsync(uri,fromByteArray(bytes),{encoding:EncodingType.Base64});
    return 'saved';
  }catch{return 'failed';}
}
