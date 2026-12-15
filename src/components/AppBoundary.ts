import {Component,type ReactNode} from 'react';

type Props={
  children:ReactNode;
  onFailure:()=>void;
  fallback:(retry:()=>void)=>ReactNode;
};

// Drop the entire tree, including any media consumers and open modals.
// Neither the exception nor the component trace belongs in the recovery UI.
export class AppBoundary extends Component<Props,{failed:boolean}>{
  state={failed:false};

  static getDerivedStateFromError(){
    return {failed:true};
  }

  componentDidCatch(){
    this.props.onFailure();
  }

  retry=()=>{
    this.setState({failed:false});
  };

  render(){
    return this.state.failed?this.props.fallback(this.retry):this.props.children;
  }
}
