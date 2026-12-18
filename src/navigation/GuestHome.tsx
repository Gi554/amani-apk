import type {TabKey} from '../components';
import {VisitorHomeScreen} from '../screens/home';

export type GuestHomeProps={
  tab:(value:TabKey)=>void;
  help:()=>void;
  questions:()=>void;
  login:()=>void;
  signup:()=>void;
};

// Navigation adapter. The presentation can be replaced without changing guest routes.
export function GuestHome({tab,help,questions,login,signup}:GuestHomeProps){
  return <VisitorHomeScreen onBreathe={()=>tab('breathe')} onFindProfessional={()=>tab('talk')}
    onAnswerQuestions={questions} onCreateAccount={signup} onLogin={login} onSelectTab={tab} onHelp={help}/>;
}
