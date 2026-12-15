import * as SecureStore from 'expo-secure-store';
import {Alert} from 'react-native';
import {createDraftVault} from '../services/chatDrafts';

export const draftVault=createDraftVault(SecureStore,'test',()=>Alert.alert(
  'Stockage des brouillons indisponible',
  'La sauvegarde ou l’effacement sur ce téléphone n’a pas pu être confirmé.'
));
