import type {RadialStoryConfig} from '../../engine/radialStory';
import narration from './narration.generated.json';

const trip={dates:'Jul 10–12, 2027',room:'Ocean View · 2 adults',price:'$240 total',reference:'HB-2048'};
const request=`Find a room for two in Da Nang. ${trip.dates}. Budget: $300 total.`;
const overview:[string,string][]=[['you','chatgpt'],['chatgpt','mcp'],['mcp','hotel'],['hotel','confirmation']];

/** Fresh episode data: no imports from existing demos, scripts or audio. */
export const MCP_DEMO:RadialStoryConfig={
  title:'From a chat to a real hotel booking',durationInFrames:1800,fps:30,center:'mcp',
  sampleLabel:'Illustrative integration · fictional hotel data',
  entities:[
    {id:'mcp',label:'MCP connection',subject:'connector',color:'#a688fc'},
    {id:'you',label:'You',subject:'traveler',color:'#8498f5'},
    {id:'chatgpt',label:'ChatGPT',subject:'chat',color:'#26c79a'},
    {id:'hotel',label:'Hotel system',subject:'hotel',color:'#4aaff5'},
    {id:'confirmation',label:'Booking confirmation',subject:'ticket',color:'#4cd6c8'},
  ],
  narration:narration.segments,
  beats:[
    {id:'overview',start:0,end:180,title:'Can a chat become a real booking?',caption:'One request. Real availability. Your approval.',active:['chatgpt','mcp','hotel'],connections:overview},
    {id:'ask',start:180,end:450,title:'Start with an ordinary message.',caption:'Your words describe the trip.',focus:'chatgpt',companions:['you','mcp'],active:['chatgpt','you'],connections:[['you','chatgpt']],projection:{entity:'chatgpt',kind:'chat',prompt:request,status:'Trip details ready'}},
    {id:'check',start:450,end:720,title:'Check the hotel, not a guess.',caption:'Searching is not booking.',focus:'mcp',framing:'workflow',companions:['chatgpt','hotel'],active:['mcp','hotel'],connections:[['chatgpt','mcp'],['mcp','hotel']]},
    {id:'options',start:720,end:990,title:'The answer comes from hotel data.',caption:'An available room, with an actual price.',focus:'hotel',companions:['mcp','chatgpt'],active:['hotel','chatgpt'],connections:[['hotel','mcp'],['mcp','chatgpt']],projection:{entity:'hotel',kind:'hotel',status:'Availability returned · not reserved',answer:trip.room,facts:[['Stay',trip.dates],['Price',trip.price]]}},
    {id:'approve',start:990,end:1260,title:'You decide before anything is booked.',caption:'Approve this room, these dates, this price.',focus:'chatgpt',companions:['you','mcp'],active:['you','chatgpt'],connections:[['you','chatgpt'],['chatgpt','mcp']],projection:{entity:'chatgpt',kind:'chat',prompt:`Reserve ${trip.room}. ${trip.dates}. ${trip.price}.`,status:'Approval required before reservation',action:'Confirm booking'}},
    {id:'confirmed',start:1260,end:1400,title:'Confirmed by the hotel.',caption:'A reservation exists only after the hotel confirms.',focus:'hotel',companions:['mcp','confirmation'],active:['hotel','confirmation'],connections:[['mcp','hotel'],['hotel','confirmation']],projection:{entity:'hotel',kind:'hotel',status:'Availability rechecked · reservation created',answer:'Your reservation is confirmed.',facts:[['Confirmation',trip.reference],['Stay',trip.dates]]}},
    {id:'reply',start:1400,end:1530,title:'Your confirmation comes back to the chat.',caption:'The same reservation. The same confirmation number.',focus:'chatgpt',companions:['mcp','confirmation'],active:['chatgpt','confirmation'],connections:[['mcp','chatgpt']],projection:{entity:'chatgpt',kind:'chat',status:'Hotel confirmation received',answer:`Booked: ${trip.room}.`,facts:[['Confirmation',trip.reference],['Stay',trip.dates]]}},
    {id:'recap',start:1530,end:1800,title:'You ask. The system confirms.',caption:'MCP connects the conversation to supported actions.',active:['you','chatgpt','mcp','hotel','confirmation'],connections:overview},
  ],
};
