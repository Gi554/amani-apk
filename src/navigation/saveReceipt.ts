import type {PrivateExport} from './usePrivateExport';
import {Asset} from 'expo-asset';
import {File} from 'expo-file-system';
import {fromByteArray} from 'base64-js';
import type {ReceiptContent,ReceiptExport} from '../screens/account';

export async function saveReceipt(receipt:ReceiptContent,save:PrivateExport):Promise<ReceiptExport>{
  try{
    const font=await Asset.fromModule(require('../assets/fonts/Andika-Regular.ttf')).downloadAsync();
    if(!font.localUri)return 'failed';
    const {receiptPdf}=await import('../services/receiptPdf');
    const bytes=await receiptPdf(receipt,await new File(font.localUri).bytes());
    return await save('recu',fromByteArray(bytes))?'saved':'cancelled';
  }catch{return 'failed';}
}
