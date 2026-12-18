import {languages,languageOf,translation,type Language} from '../services/languages';
import {useEffect, useReducer, useState} from 'react';
import {BackHandler} from 'react-native';
import {OpeningScreen} from '../screens/opening';
import {
  WelcomeScreen, LanguageScreen, NeedsScreen, SupportScreen, MatchesScreen,
  type MatchedProfessional,
} from '../screens/onboarding';
import {firstQuestion, initial, transition, type Answers} from './orientation';

export type OnboardingFlowProps = {
  skipOpening?:boolean;
  questionsOnly:boolean;
  onStart:()=>void;
  language:Language;
  onLanguage:(value:Language)=>void;
  onLogin:()=>void;
  onHelp:()=>void;
  onSkip:()=>void;
  onContinue:(answers:Answers)=>void;
  onOpen:(id:string,answers:Answers)=>void;
  loadProfessionals:(signal:AbortSignal,answers:Answers)=>Promise<readonly (MatchedProfessional & {matched?:boolean})[]>;
};

export function OnboardingFlow(props:OnboardingFlowProps){
  const first=firstQuestion(languages.length);
  const [state,dispatch]=useReducer(transition,{
    ...initial,language:props.language,step:props.questionsOnly?first:props.skipOpening?'welcome':'opening',
  });
  const {step,language,needs,styles,intensity}=state;
  const advance=()=>dispatch({type:'advance',from:step});
  const back=()=>{
    if(step===first)return props.onSkip();
    dispatch({type:'back'});
  };
  useEffect(()=>{
    if(step==='welcome'||step==='opening') return;
    const event=BackHandler.addEventListener('hardwareBackPress',()=>{
      back();
      return true;
    });
    return ()=>event.remove();
  },[step,props.onSkip]);

  switch(step){
    case 'opening':return <OpeningScreen onFinish={advance}/>;
    case 'welcome':return <WelcomeScreen onStart={props.onStart} onLogin={props.onLogin} onSkip={props.onSkip} onHelp={props.onHelp}/>;
    case 'language':return <LanguageScreen languages={languages}
      selected={language} onSelect={value=>dispatch({type:'language',value:languageOf(value)})}
      onBack={back} onContinue={()=>{props.onLanguage(languageOf(language));advance();}}/>;
    case 'needs':return <NeedsScreen selected={needs} onToggle={value=>dispatch({type:'need',value})}
      onBack={back} onSkip={props.onSkip} onContinue={advance}/>;
    case 'support':return <SupportScreen styles={styles} intensity={intensity}
      onToggleStyle={value=>dispatch({type:'style',value})}
      onSelectIntensity={value=>dispatch({type:'intensity',value})}
      onHelp={props.onHelp} onSkip={props.onSkip} onBack={back} onContinue={advance}/>;
    case 'matches':return <Results {...props} answers={{language,needs,styles,intensity}} onBack={back}/>;
  }
}

function Results({answers,loadProfessionals,onBack,onOpen,onContinue}:OnboardingFlowProps & {
  answers:Answers; onBack:()=>void;
}){
  const [attempt,retry]=useReducer((n:number)=>n+1,0);
  const [matched,setMatched]=useState(false);
  const [people,setPeople]=useState<readonly MatchedProfessional[]|null>(null);
  const [error,setError]=useState<string|null>(null);
  useEffect(()=>{
    const controller=new AbortController();
    setError(null);
    setPeople(null);
    // The public directory must never receive private orientation answers.
    void loadProfessionals(controller.signal,answers).then(list=>{
      if(!controller.signal.aborted){setPeople(list);setMatched(list.some(p=>p.matched));}
    }).catch(()=>{
      if(!controller.signal.aborted) setError(translation(answers.language).messages.offline);
    });
    return ()=>controller.abort();
  },[attempt,loadProfessionals]);
  return <MatchesScreen matched={matched} professionals={people??[]} loading={people===null && !error}
    error={error} onRetry={retry} onBack={onBack} onOpen={id=>onOpen(id,answers)}
    onContinue={()=>onContinue(answers)}/>;
}
