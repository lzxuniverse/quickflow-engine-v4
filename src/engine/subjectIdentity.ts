export type SubjectIdentityMark='chatgpt'|'mcp'|'gemini'|'claude'|'cloudbeds'|'mews'|'guesty'|'cursor'|'vscode'|'github'|'figma'|'sentry';
/** Explicit identity only; never imply that an unspecified hotel deploys a particular vendor. */
export function subjectIdentityMarks(subject?:string,explicit?:SubjectIdentityMark[]):SubjectIdentityMark[]{
  if(explicit)return explicit;
  if(['chatgpt','chat','ai-application','ai-host','chat-window','chat-symbol'].includes(subject??''))return ['chatgpt','gemini','claude'];
  if(['mcp','link','connector','mcp-client','mcp-server','ai-core'].includes(subject??''))return ['mcp'];
  if(['booking-system','hotel','booking','store'].includes(subject??''))return ['cloudbeds','mews','guesty'];
  return [];
}

/** Multiple examples need a category label; actual platform windows retain native names. */
export function subjectDisplayLabel(label:string,subject:string|undefined,marks:readonly SubjectIdentityMark[]){
  if(marks.length<2)return label;
  if(['chatgpt','chat','ai-application','ai-host','chat-window','chat-symbol'].includes(subject??'')&&/^(chatgpt|claude|gemini|ai app|ai host|ai application|ai chatbot)$/i.test(label))return 'AI Chatbot';
  if(marks.some(m=>m===label.toLowerCase()))return ['booking-system','hotel','booking','store'].includes(subject??'')?'Hotel System':'Platform';
  return label;
}
