import type {ArchitectureWorkflowConfig,OrientationPoints} from '../../engine/sequenceWorkflow';
import narration from './narration-60s.generated.json';

const pos=(x:number,y:number,px:number,py:number):OrientationPoints=>({landscape:{x,y},portrait:{x:px,y:py}});
const trip={dates:'Jul 10–13, 2027',room:'Ocean View · 2 adults',price:'$240 total',reference:'HB-2048'};
/** Authored architecture, not a row-count template. Material/motion belongs to the engine. */
export const MCP_SEQUENCE_DEMO:ArchitectureWorkflowConfig={
  durationInFrames:1800,fps:30,previewPlaybackRate:.75,sampleLabel:'Illustrative integration · fictional hotel data',narration:narration.segments,
  overviewActors:['you','chatgpt','mcp','hotel','rooms'],
  actors:[
    {id:'you',narrationAliases:['you', 'your message'],label:'You',role:'Ask and approve',subject:'traveler',visual:'user',color:'#35DDF2',pixels:160,position:pos(.10,.60,.18,.54)},
    {id:'chatgpt',narrationAliases:['ChatGPT'],label:'ChatGPT',role:'AI application / host',subject:'chat',visual:'chatgpt',color:'#25E2A3',pixels:178,position:pos(.29,.60,.50,.54),windowAnchor:pos(.30,.30,.26,.28)},
    {id:'mcp',narrationAliases:['MCP', 'MCP connection'],label:'MCP connection',role:'Standard tool requests and results',subject:'connector',visual:'link',color:'#B176FF',pixels:178,position:pos(.50,.60,.82,.54)},
    {id:'hotel',narrationAliases:['hotel', 'hotel system', 'hotel API'],label:'Hotel system',role:'Existing hotel API',subject:'hotel',visual:'hotel',color:'#409DFF',pixels:178,position:pos(.80,.60,.82,.78),windowAnchor:pos(.80,.30,.74,.31)},
    {id:'rooms',narrationAliases:['room data', 'rooms', 'inventory', 'availability'],label:'Room data',role:'Inventory, rates and dates',subject:'ticket',visual:'room-data',color:'#2DEBA1',pixels:150,position:pos(.80,.81,.30,.78)},
    {id:'client',narrationAliases:['client', 'MCP client'],label:'MCP client',role:'Inside the AI host',subject:'connector',visual:'client',color:'#35DCE7',pixels:166,position:pos(.34,.60,.50,.54)},
    {id:'server',narrationAliases:['server', 'MCP server'],label:'MCP server',role:'Exposes supported hotel tools',subject:'connector',visual:'server',color:'#A473FF',pixels:166,position:pos(.56,.60,.82,.54)},
  ],
  connections:[{from:'you',to:'chatgpt'},{from:'chatgpt',to:'mcp'},{from:'mcp',to:'hotel'},{from:'hotel',to:'rooms'},{from:'chatgpt',to:'client'},{from:'client',to:'server'},{from:'server',to:'hotel'}],
  beats:[
    {id:'hook',start:0,end:180,title:'FROM QUESTION TO REAL DATA',caption:'A real request. A connected system. A real result.',messages:[{from:'you',to:'chatgpt',label:'Ask',detail:'2 guests',at:30,kind:'request',labelPosition:pos(.195,.50,.34,.44)}],platform:{entity:'chatgpt',kind:'chat',prompt:'Can you find and book a hotel for two?',status:'Natural-language request'}},
    {id:'ask',start:180,end:450,title:'YOU ASK IN NATURAL LANGUAGE',caption:'ChatGPT receives your dates, guests and budget.',messages:[{from:'you',to:'chatgpt',label:'Request',detail:'2 guests',at:25,kind:'request',labelPosition:pos(.195,.50,.34,.44)}],platform:{entity:'chatgpt',kind:'chat',prompt:`Find a room for two in Da Nang. ${trip.dates}. Budget: $300 total.`,status:'Trip details ready'}},
    {id:'check',start:450,end:720,title:'HOW THE REQUEST REACHES THE HOTEL',caption:'The client calls a tool; the server connects to the hotel API.',visibleActors:['chatgpt','client','server','hotel','rooms'],actorPositions:{chatgpt:pos(.12,.60,.18,.54)},messages:[
      {from:'chatgpt',to:'client',label:'Select tool',detail:'A supported hotel search',at:10,kind:'request',labelPosition:pos(.23,.43,.34,.44)},
      {from:'client',to:'server',label:'tools/call',detail:'search_rooms(dates, guests)',technical:'MCP request',at:65,kind:'request',labelPosition:pos(.45,.43,.66,.44)},
      {from:'server',to:'hotel',label:'Hotel API',detail:'Check actual availability',at:125,kind:'request',labelPosition:pos(.68,.43,.66,.65)},
      {from:'hotel',to:'rooms',label:'Read inventory',detail:'Rooms · rates · dates',at:185,kind:'request',labelPosition:pos(.65,.76,.55,.69)},
    ]},
    {id:'options',start:720,end:990,title:'THE HOTEL RETURNS LIVE ROOM DATA',caption:'Results travel back through MCP to ChatGPT.',platforms:[
      {entity:'hotel',kind:'hotel',start:0,summary:'3 rooms available · $80/night',status:'Live availability · not reserved',answer:trip.room,room:{available:3,nightlyRate:'$80/night'},facts:[['Price',trip.price],['Stay',trip.dates]]},
      {entity:'chatgpt',kind:'chat',start:94,summary:'3 rooms · $240 total',status:'Result received through MCP',answer:'Three rooms match your dates. Ocean View is $80 per night.',facts:[['Stay',trip.dates]]},
    ],messages:[
      {from:'rooms',to:'hotel',label:'Inventory result',detail:'3 rooms · $80/night',at:5,kind:'result',labelPosition:pos(.65,.77,.55,.69)},
      {from:'hotel',to:'mcp',label:'Tool result',detail:'rooms[] · price_total',at:60,kind:'result',labelPosition:pos(.65,.50,.66,.65)},
      {from:'mcp',to:'chatgpt',label:'Rooms',detail:'3 rooms · $240',at:115,kind:'result',labelPosition:pos(.40,.50,.66,.44)},
    ]},
    {id:'approve',start:990,end:1260,title:'YOU APPROVE THE EXACT OFFER',caption:'Checking rooms does not create a reservation.',messages:[{from:'you',to:'chatgpt',label:'Approve',detail:'$240 total',at:210,kind:'request',labelPosition:pos(.195,.50,.34,.44)}],platform:{entity:'chatgpt',kind:'chat',prompt:`Reserve ${trip.room}. ${trip.dates}. ${trip.price}.`,status:'Your approval is required',action:'Confirm booking'}},
    {id:'reserve',start:1260,end:1400,title:'CREATE THE APPROVED RESERVATION',caption:'The hotel rechecks availability before it books.',messages:[
      {from:'chatgpt',to:'mcp',label:'Book room',detail:'Approved',at:5,kind:'request',labelPosition:pos(.40,.43,.66,.44)},
      {from:'mcp',to:'hotel',label:'Reserve',detail:'create_reservation()',at:65,kind:'request',labelPosition:pos(.65,.43,.66,.65)},
    ]},
    {id:'return',start:1400,end:1530,title:'THE HOTEL CONFIRMS SUCCESS',caption:'The confirmation comes back through the same connection.',messages:[
      {from:'hotel',to:'mcp',label:'Confirmed',detail:trip.reference,at:5,kind:'result',labelPosition:pos(.65,.43,.66,.65)},
      {from:'mcp',to:'chatgpt',label:'Receipt',detail:trip.reference,at:60,kind:'result',labelPosition:pos(.40,.43,.66,.44)},
    ]},
    {id:'done',start:1530,end:1800,title:'YOUR BOOKING IS CONFIRMED',caption:'Natural language → supported tools → hotel data → answer.',messages:[],platform:{entity:'chatgpt',kind:'chat',status:'Hotel confirmation received',answer:`Booked: ${trip.room}.`,facts:[['Confirmation',trip.reference],['Stay',trip.dates]]}},
  ],
};
