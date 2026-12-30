export type SubjectIdentityMark='chatgpt'|'mcp';
/** Explicit identity only; never imply that an unspecified hotel deploys a particular vendor. */
export function subjectIdentityMarks(subject?:string,explicit?:SubjectIdentityMark[]):SubjectIdentityMark[]{
  if(explicit)return explicit;
  return subject==='chatgpt'||subject==='chat'?['chatgpt']:subject==='mcp'||subject==='link'||subject==='connector'?['mcp']:[];
}
