import type {OnboardingNeed, OnboardingStyle, OnboardingIntensity} from '../screens/onboarding/answers';

export type Answers = {
  language: string;
  needs: OnboardingNeed[];
  styles: OnboardingStyle[];
  intensity: OnboardingIntensity | null;
};
export type Step = 'opening' | 'welcome' | 'language' | 'needs' | 'support' | 'matches';
type State = Answers & {step:Step};
type Action =
  | {type:'advance'; from:Step}
  | {type:'back'}
  | {type:'language'; value:string}
  | {type:'need'; value:OnboardingNeed}
  | {type:'style'; value:OnboardingStyle}
  | {type:'intensity'; value:OnboardingIntensity};

const order:Step[]=['opening','welcome','language','needs','support','matches'];
export const initial:State={step:'opening',language:'fr',needs:[],styles:[],intensity:null};

export function firstQuestion(languageCount:number):Step{
  return languageCount>1?'language':'needs';
}

function toggle<T>(values:T[],value:T){
  return values.includes(value)?values.filter(v=>v!==value):[...values,value];
}
export function transition(state:State,action:Action):State {
  const index=order.indexOf(state.step);
  switch(action.type){
    case 'advance':
      return state.step===action.from ? {...state,step:order[index+1]??state.step} : state;
    case 'back':
      if(index<=1) return state;
      if(state.step==='language') return {...initial,language:state.language,step:'welcome'};
      return {...state,step:order[index-1]??'welcome'};
    case 'language': return {...state,language:action.value};
    case 'need': return {...state,needs:toggle(state.needs,action.value)};
    case 'style': return {...state,styles:toggle(state.styles,action.value)};
    case 'intensity': return {...state,intensity:action.value};
  }
}
