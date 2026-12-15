type Reply={status:number;data:unknown};
const path='/api/notifications/preferences/';
const fields={
  appointmentUpdates:'appointment_updates',
  appointmentReminders:'appointment_reminders',
  messages:'message_notifications_enabled',
  journalReminders:'emotional_checkin_reminders_enabled',
  email:'email_enabled'
} as const;
type Key=keyof typeof fields;
type Choices=Record<Key,boolean>;
function parse({status,data}:Reply){
  const raw=data as Record<string,unknown>|null;
  const choices={} as Choices;
  for(const key of Object.keys(fields) as Key[]){
    const value=raw?.[fields[key]];
    if(status!==200||typeof value!=='boolean')throw Error('invalid-preferences');
    choices[key]=value;
  }
  return choices;
}
export function createPreferences(get:(path:string,signal?:AbortSignal)=>Promise<Reply>,
  patch:(path:string,body:unknown)=>Promise<Reply>){
  return {
    load:async(signal?:AbortSignal)=>parse(await get(path,signal)),
    async change(change:Partial<Choices>){
      const keys=Object.keys(change);
      const key=keys[0] as Key;
      if(keys.length!==1||!Object.prototype.hasOwnProperty.call(fields,key)||typeof change[key]!=='boolean')throw Error('invalid-change');
      const saved=parse(await patch(path,{[fields[key]]:change[key]}));
      if(saved[key]!==change[key])throw Error('not-saved');
      return saved;
    }
  };
}
