import {View} from 'react-native';
import {AmaniText,Band,Button,Screen,TabBar,TextLink,type TabKey} from '../components';
import {spacing} from '../theme';

export type GuestHomeProps={
  tab:(value:TabKey)=>void;
  help:()=>void;
  questions:()=>void;
  login:()=>void;
  signup:()=>void;
};

// Navigation adapter. The presentation can be replaced without changing guest routes.
export function GuestHome({tab,help,questions,login,signup}:GuestHomeProps){
  return <Screen backdrop="quotidien" footer={<TabBar active="today" onSelect={tab} onHelp={help}/>}>
    <Band top color="lavender">
      <AmaniText variant="label">Aujourd’hui</AmaniText>
      <AmaniText variant="title">De quoi avez-vous besoin ?</AmaniText>
      <View style={{gap:spacing.sm,marginTop:spacing.md}}>
        <Button label="Respirer deux minutes" onPress={()=>tab('breathe')}/>
        <Button label="Trouver quelqu’un à qui parler" variant="outline" onPress={()=>tab('talk')}/>
        <Button label="J’ai besoin d’aide" variant="help" onPress={help}/>
      </View>
    </Band>
    <Band bottom grow>
      <View style={{gap:spacing.sm}}>
        <AmaniText>Quelques questions peuvent vous aider à choisir une personne. Vos réponses ne sont pas enregistrées.</AmaniText>
        <Button label="Voir les questions" variant="outline" onPress={questions}/>
        <AmaniText>Un compte vous permet de retrouver votre carnet et vos rendez-vous.</AmaniText>
        <Button label="Créer un compte" onPress={signup}/>
        <TextLink label="J’ai déjà un compte" align="center" onPress={login}/>
      </View>
    </Band>
  </Screen>;
}
