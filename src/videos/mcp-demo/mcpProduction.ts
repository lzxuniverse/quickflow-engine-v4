import script from './episode.json';
import assets from './narration.generated.json';
import prompts from './build-prompts.json';
import type {SequenceActor} from '../../engine/sequenceWorkflow';
import {compileArchitectureEpisode,type AuthoredArchitectureEpisode} from '../../engine/compileArchitectureEpisode';

const subjects: [string,string,string,string,string[]][]=[
  ['guest','You','human','#E2E8F0',['you','guest']],
  ['chatgpt','ChatGPT','chatgpt','#F472B6',['ChatGPT','AI app','application','host']],
  ['client','MCP Client','mcp-client','#60A5FA',['client','MCP client']],
  ['server','Hotel MCP','mcp-server','#FB923C',['server','MCP server']],
  ['api','Hotel API','api-gateway','#22D3EE',['API','hotel API']],
  ['hotel','Hotel System','booking-system','#34D399',['hotel','hotel system']],
  ['inventory','Room Inventory','database','#60A5FA',['inventory','rooms','availability']],
  ['gate','Approval','authorization-service','#A3E635',['approval','permission','approve']],
  ['tools','Tools','worker','#FBBF24',['tools','tool']],
  ['resources','Resources','file-system','#A78BFA',['resource','resources','policy']],
  ['prompts','Prompts','client','#F472B6',['prompt','prompts']],
];
const actors:SequenceActor[]=subjects.map(([id,label,semanticActor,color,narrationAliases])=>({id,label,semanticActor,color,narrationAliases,role:'',subject:id==='guest'?'traveler':id==='chatgpt'?'chat':id==='hotel'?'hotel':'connector',visual:id==='chatgpt'?'chatgpt':id==='client'?'client':id==='server'?'server':id==='hotel'?'hotel':undefined,identityMarks:id==='chatgpt'?['chatgpt']:[],pixels:190}));

export const MCP_PRODUCTION=compileArchitectureEpisode(script as AuthoredArchitectureEpisode,assets,actors,prompts);
