"""Canonical authored MCP story. Writes only the existing mcp-demo episode inputs."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / 'src/videos/mcp-demo'
chapters = []

def chapter(id, title, seconds):
    item = {'id': id, 'title': title, 'targetSeconds': seconds, 'scenes': []}
    chapters.append(item)
    return item

def scene(c, id, title, caption, narration, actors, flow=None, projection=None, **extra):
    item = dict(id=id, title=title, caption=caption, narration=narration, actors=actors,
                flow=flow or [], projections=projection or [], **extra)
    c['scenes'].append(item)

def chat(prompt=None, answer=None, **extra):
    return dict(entity='chatgpt', kind='chat', status='Illustrative connected app',
                **({'prompt': prompt} if prompt else {}), **({'answer': answer} if answer else {}), **extra)

def app(entity, title, layout, **extra):
    return dict(entity=entity, kind='application', status='Sample system data', application=dict(
        id=entity, title=title, accent={'server':'#FB923C','api':'#22D3EE','inventory':'#34D399','client':'#60A5FA','gate':'#A3E635','ide':'#A78BFA'}.get(entity,'#34D399'), layout=layout, **extra))

def flow(a,b,label,detail,at=.24):
    return dict(fromActor=a,toActor=b,label=label,detail=detail,fraction=at)

c=chapter('hook','1 · Hook',40)
scene(c,'hook-question','Can a chat become a real booking?','A fluent answer is not a reservation.',
      'You ask ChatGPT to find a hotel room. A confident answer appears in seconds. But did it actually check the hotel, or just describe a room that sounds plausible? And if you say book it, who changes the hotel records? Let us follow one request all the way to a real confirmation.',
      ['guest','chatgpt','hotel'],[flow('guest','chatgpt','Find a room','2 adults',.18)], [chat('Find a room for two in Da Nang.')])
scene(c,'hook-proof','Follow the confirmation, not the promise.','The hotel must create the reservation.',
      'Our example ends with a confirmation number from the hotel system, not a sentence invented by the model. The bridge is MCP, the Model Context Protocol. We will see the everyday experience first, then open the connection to understand the parts that make it work. The hotel and every record here are illustrative sample data.',
      ['chatgpt','server','hotel'],[flow('hotel','server','Confirmed','HB-2048',.20),flow('server','chatgpt','Booking result','HB-2048',.5)],
      [chat(answer='Booking confirmed: HB-2048.',facts=[['Confirmation','HB-2048']])])
c=chapter('journey','Our Journey',20)
scene(c,'roadmap','From your request to a confirmed stay','Experience → mechanism → failures → build.',
      'Here is our journey. Meet the people and systems. Follow a search and a booking. Look inside the host, client and server. See what happens when approval is denied or a request fails. Finally, use three complete coding prompts to build a small version yourself. Every chapter follows the same hotel story.',[],view='roadmap')
c=chapter('setup','2 · The Real-World Setup',75)
scene(c,'setup-guest','Start with a familiar request.','Two adults. Three nights. One request.',
      'Imagine a stay in Da Nang for two adults, checking in on July tenth and leaving on July thirteenth, twenty twenty-seven. That is three nights. The budget is three hundred dollars total. You type normally in ChatGPT. You do not write a database query, choose an API endpoint, or manually translate your sentence into machine instructions.',
      ['guest','chatgpt'],[flow('guest','chatgpt','Your request','Dates · guests · budget',.24)],
      [chat('Find a room for two. Budget: $300.')])
scene(c,'setup-host','The AI app coordinates the conversation.','The model proposes. The host coordinates.',
      'ChatGPT represents the AI application in this example. The language model interprets the request, while the surrounding application manages tools, permissions and conversation context. Those are different jobs. A model can propose a useful action, but an application still has to send an allowed request and decide how returned information becomes part of the answer.',
      ['chatgpt','client','server'],[flow('chatgpt','client','Choose a tool','Within the AI host',.35)],
      [app('client','Connected tools','dashboard',fields=[['Host','AI application'],['Connection','Hotel MCP server']])])
scene(c,'setup-systems','The hotel remains the source of truth.','MCP server ≠ hotel database.',
      'The hotel system owns room availability, prices and reservations. Its API exposes selected operations. A hotel MCP server translates those operations into a standard tool interface the AI application understands. The server is a program, not the hotel database itself. It may call an existing API rather than storing any rooms of its own.',
      ['server','api','hotel'],[flow('server','api','Hotel operation','Supported API call',.2),flow('api','hotel','Read hotel records','Authoritative data',.5)],
      [app('hotel','Hotel Admin','dashboard',fields=[['Property','Ocean View'],['Available rooms','3'],['Nightly rate','$80'],['Selected stay','Jul 10–13, 2027']])])
scene(c,'setup-map','One connection. Clear responsibilities.','Guest → AI App → MCP Server → Hotel API → Hotel System.',
      'This is the complete map. The guest talks to the AI app. The app communicates through an MCP client with the hotel MCP server. That server uses the hotel API, which reaches hotel records. The same standard can connect other compatible apps and services, but actual access still depends on implemented tools, credentials and permissions. A standard does not connect everything automatically.',
      ['guest','chatgpt','server','api','hotel'],[flow('chatgpt','server','MCP','Standard tool interface',.3)],portal='out')
c=chapter('flow','3 · Follow the Flow',120)
scene(c,'flow-search','Turn the request into a supported search.','The model selects a tool, not an arbitrary action.',
      'The application has discovered a tool called search rooms. Its description says it checks availability for dates and guests. ChatGPT selects that tool and proposes arguments for the chosen stay. The application checks the shape of those arguments before sending them. The request is now specific: two adults, three nights, and the selected property, rather than an open-ended instruction to do anything.',
      ['chatgpt','client','server'],[flow('client','server','search_rooms','Dates · guests · property',.35)],
      [app('server','Hotel tools','editor',messages=[{'author':'Tool call','text':'search_rooms\ncheck_in: 2027-07-10\ncheck_out: 2027-07-13\nguests: 2'}])],portal='in')
scene(c,'flow-inventory','The request reaches the hotel records.','Searching does not reserve a room.',
      'The MCP server calls the hotel API. The hotel checks inventory for all three nights and returns matching options. This is a read operation. It does not hold a room or create a reservation. The diagram highlights each system as the request reaches it, so you can separate the transport of the request from the business operation at its destination.',
      ['server','api','hotel','inventory'],[flow('server','api','Availability search','Read only',.12),flow('api','hotel','Check stay','All three nights',.32),flow('hotel','inventory','Read inventory','3 available',.55)],
      [app('inventory','Hotel inventory','table',headline='Availability snapshot',columns=['Room type','Available','Per night'],rows=[['Ocean View','3','$80']])])
scene(c,'flow-result','Facts travel back through the same chain.','3 rooms · $80/night · $240 total.',
      'The response returns through the hotel API and MCP server to the application. Three Ocean View rooms are available for the requested stay, at eighty dollars per night. Three nights cost two hundred forty dollars in this simplified example, with no additional charges. ChatGPT can explain those returned facts. MCP did not choose the price, and the model did not create the inventory.',
      ['chatgpt','server','hotel'],[flow('hotel','server','Availability result','3 rooms · $240 total',.15),flow('server','chatgpt','Tool result','Grounded room information',.5)],
      [chat(answer='3 rooms available. $240 total.',summary='$240 total'),dict(entity='hotel',kind='hotel',status='Availability only',room={'available':3,'nightlyRate':'$80/night'},facts=[['Price','$240 total'],['Stay','Jul 10–13, 2027']])])
scene(c,'flow-approval','You approve the exact booking.','Approval belongs to this offer.',
      'Finding a room is not permission to buy it. The application presents the room, dates and total for your review. You approve this exact offer. That decision is distinct from signing in to the hotel service. Having credentials allows certain requests; it does not mean every requested booking has been approved. Our host requires an explicit confirmation before the write operation.',
      ['guest','chatgpt','gate'],[flow('guest','chatgpt','Approve','Ocean View · $240',.35),flow('chatgpt','gate','Approval recorded','Exact offer',.58)],
      [chat('Reserve Ocean View for $240.',action='Confirm booking',facts=[['Stay','Jul 10–13, 2027']])])
scene(c,'flow-reserve','The hotel checks again and writes once.','Recheck inventory before committing.',
      'Only now does the application request create reservation. The server checks the input and the hotel rechecks availability. A transaction prevents two guests from taking the same last room. A booking request key prevents an accidental duplicate when a call is retried. These are application and hotel responsibilities. MCP carries the tool request and result; it does not provide a booking database transaction for you.',
      ['server','api','hotel'],[flow('server','api','create_reservation','Approved request',.22),flow('api','hotel','Commit reservation','Recheck · write once',.5)],
      [app('hotel','Hotel reservations','dashboard',fields=[['Approval','Verified'],['Reservation','HB-2048'],['Remaining rooms','2'],['Total','$240']])])
scene(c,'flow-confirmed','A confirmation is evidence of the result.','HB-2048 comes from the hotel.',
      'The hotel returns confirmation H B twenty forty-eight. That result travels back to ChatGPT, which shows the booking details. Inventory now has two matching rooms left for the same stay. Notice the difference between I can book this and the hotel has confirmed this. The visible confirmation should come from the completed operation, not from a hopeful message while the request is still running.',
      ['chatgpt','server','hotel'],[flow('hotel','server','Reservation created','HB-2048',.16),flow('server','chatgpt','Confirmed result','2 rooms remain',.48)],
      [chat(answer='Your room is booked.',facts=[['Confirmation','HB-2048'],['Stay','Jul 10–13, 2027']])],portal='out')
c=chapter('mechanism','4 · Under the Hood',150)
scene(c,'hood-host','Open the AI host.','The client is part of the host application.',
      'Now open the AI application. The host coordinates the model, conversation and permissions. Its MCP client communicates with a particular server. A host can create multiple clients for different servers, keeping responsibilities and security boundaries separate. The client does not replace the language model, and the server does not receive unrestricted access to every conversation or every other connected service.',
      ['chatgpt','client','server'],[flow('chatgpt','client','Host coordination','Model · context · permissions',.3),flow('client','server','MCP exchange','One server relationship',.55)],
      [app('client','Host connections','dashboard',fields=[['Client','Hotel connection'],['Server','Hotel tools'],['Context','Only required fields'],['Policy','Host controlled']])],portal='in')
scene(c,'hood-discovery','Discover what this server supports.','Current protocol: 2026-07-28.',
      'This video uses the July twenty-eighth, twenty twenty-six protocol revision for its technical examples. In this revision, requests are self-contained. The server exposes server discover so a client can inspect supported versions and capabilities. The earlier initialize handshake is not the current mechanism. Existing products and older deployments may still use earlier revisions, so client and server compatibility must be checked explicitly.',
      ['client','server'],[flow('client','server','server/discover','Versions · capabilities',.3),flow('server','client','Discovery result','Supported features',.6)],
      [app('server','Protocol discovery','dashboard',fields=[['Protocol','2026-07-28'],['Model','Stateless requests'],['Capabilities','Tools · resources · prompts'],['Discovery','server/discover']])])
scene(c,'hood-tools','The tool list is a menu with a contract.','Names, descriptions and input schemas.',
      'The client requests tools list. Each tool has a name, description and input schema. Search rooms accepts dates and guest count; create reservation also needs the selected offer and required approval. These contracts help the model choose a supported action and help the application reject malformed arguments. A tool description is useful guidance, but it is not a substitute for validation or authorization.',
      ['client','server','api'],[flow('client','server','tools/list','Discover supported operations',.2),flow('server','client','Tool definitions','Descriptions · schemas',.52)],
      [app('server','Hotel tool catalog','table',columns=['Tool','Operation'],rows=[['search_rooms','Read availability'],['create_reservation','Create approved booking']])])
scene(c,'hood-call','A tool call is a request with an identity.','Request ID connects the reply to its call.',
      'Tools call names the selected tool and supplies its arguments. JSON R P C gives the request an identifier so the reply can be matched to it. The current revision also carries protocol version and relevant client capabilities in request metadata. You do not need to memorize the envelope to understand the workflow: the important point is that a defined request produces a corresponding, inspectable result.',
      ['client','server','api'],[flow('client','server','tools/call','Request 42',.25),flow('server','client','Complete result','Reply to request 42',.57)],
      [app('server','MCP request inspector','editor',messages=[{'author':'JSON-RPC · request 42','text':'method: tools/call\ntool: search_rooms\nprotocol: 2026-07-28'},{'author':'Result','text':'resultType: complete'}])])
scene(c,'hood-primitives','Tools act. Resources inform. Prompts guide.','Three distinct server features.',
      'MCP servers can expose more than tools. Resources provide context, such as a cancellation policy the application can read. Prompts are reusable interaction templates, such as a hotel planning guide. Tools perform operations, such as checking availability or creating a booking. A resource read is not a booking, and selecting a prompt does not grant permission to perform every action described in that prompt.',
      ['server','tools','resources','prompts'],[flow('server','resources','Read context','Cancellation policy',.25),flow('server','tools','Invoke operation','Search or reserve',.55)],
      [app('resources','Hotel policy','editor',messages=[{'author':'hotel://policies/cancellation','text':'Free cancellation before the stated cutoff.\nReview the exact offer before booking.'}])])
scene(c,'hood-transports','Local and remote use the same concepts.','Stdio locally. Streamable HTTP remotely.',
      'A server may run as a local process using standard input and output, or as a remote service using Streamable H T T P. The transport moves the messages. The tool contract describes the operation. In our hotel example the server is remote. Choosing a different transport does not change the difference between a search and a reservation, or remove the need for permissions.',
      ['client','server','api'],[flow('client','server','Streamable HTTP','Remote hotel server',.3)],
      [app('client','Connection settings','form',fields=[['Local option','stdio'],['Hotel example','Streamable HTTP'],['Protocol','JSON-RPC messages']])])
scene(c,'hood-permissions','Access and approval are separate checks.','Account access does not approve every write.',
      'For a protected remote service, authorization establishes what the application may access on the user’s behalf. The host also controls which tools are enabled and which actions need confirmation. The hotel enforces its own business rules. These checks work together. MCP provides a standard interface, but it does not automatically make a connected server trustworthy or guarantee that an action is appropriate.',
      ['chatgpt','gate','server'],[flow('chatgpt','gate','Review action','User approval',.25),flow('gate','server','Allowed operation','Scoped access',.58)],
      [app('gate','Action permissions','dashboard',fields=[['Account access','Authorized scope'],['Write action','Ask for confirmation'],['Business rules','Checked by hotel'],['Audit','Request and result']])])
scene(c,'hood-map','Return to the same workflow.','The protocol connects components; it is not the whole application.',
      'Close the technical view and return to our map. The application interprets and coordinates. MCP carries standard exchanges between client and server. The server integrates with the hotel, and the hotel owns its records. Clear boundaries make the story easier to understand and the system easier to debug. When something goes wrong, we can identify which responsibility failed instead of calling the entire chain the AI.',
      ['guest','chatgpt','server','api','hotel'],[flow('chatgpt','server','Standard exchange','Defined capabilities',.33)],portal='out')
c=chapter('failure','5 · When Things Go Wrong',90)
scene(c,'failure-denied','You can say no.','No approval → no reservation call.',
      'First, you reject the booking. The application stops before the reservation operation. The search result can remain visible, but there is no new hotel confirmation and no inventory change. The animation must stop at the approval gate, because a denied request is not a request that somehow continues invisibly behind the scenes.',
      ['guest','gate','server'],[flow('guest','gate','Denied','Stop before write',.3)],
      [app('gate','Booking approval','dashboard',fields=[['Decision','Denied'],['Reservation call','Not sent'],['Hotel records','Unchanged']])])
scene(c,'failure-soldout','Availability can change before you approve.','A search result is not a guaranteed hold.',
      'Second, another guest takes the remaining offer while you are reviewing it. The hotel rechecks availability during creation and returns unavailable. ChatGPT should explain that result and offer another search. It must not reuse an old availability snapshot as proof of a successful reservation. A confirmation number appears only when the hotel has actually created the booking.',
      ['server','api','hotel'],[flow('api','hotel','Recheck offer','Before commit',.2),flow('hotel','server','Unavailable','No confirmation',.55)],
      [app('hotel','Reservation result','dashboard',fields=[['Selected offer','No longer available'],['Booking created','No'],['Confirmation','None'],['Next action','Search again']])])
scene(c,'failure-timeout','A timeout is an unknown outcome.','No reply is not proof of success or failure.',
      'Third, the request times out. Perhaps it never reached the hotel, or perhaps the hotel wrote the reservation and the reply was lost. The application should not guess. It should check the operation status or retry through a carefully designed deduplication mechanism. A new protocol request identifier is not, by itself, a business guarantee against creating the same booking twice.',
      ['client','server','hotel'],[flow('client','server','Request timed out','Outcome unknown',.3)],
      [app('server','Operation status','dashboard',fields=[['Network reply','Missing'],['Business outcome','Unknown'],['Safe next step','Check booking status'],['Retry policy','Deduplicate writes']])])
scene(c,'failure-retry','Retry the operation safely.','One approved intent. At most one booking.',
      'A booking request key lets the hotel integration recognize a repeated attempt for the same approved intent. If the first attempt succeeded, the system returns the existing confirmation instead of creating another room reservation. This behavior must be implemented and tested in the application or backend. It is not a magic property of a glowing line on a diagram.',
      ['server','api','hotel'],[flow('server','api','Retry same intent','booking-request-17',.23),flow('hotel','server','Existing result','HB-2048 · not duplicated',.57)],
      [app('hotel','Booking audit','table',columns=['Request key','Reservations'],rows=[['booking-request-17','1'],['Confirmation','HB-2048']])])
scene(c,'failure-recap','Show the actual result, including uncertainty.','Denied · unavailable · unknown · confirmed.',
      'These outcomes deserve different messages. Denied means do not send the write. Unavailable means the hotel rejected the offer. Unknown means investigate before claiming success or retrying blindly. Confirmed means the backend returned a completed reservation. A useful AI application makes these distinctions visible to the person using it, rather than hiding them behind the same cheerful response.',
      ['chatgpt','server','hotel'],[flow('server','chatgpt','Actual outcome','Honest user feedback',.35)],
      [chat(answer='The outcome is unknown. I will check status.')])
c=chapter('takeaways','6 · Takeaways',45)
scene(c,'recap-answer','Yes—when a real system completes the action.','Chat → supported operation → verified result.',
      'Can ChatGPT help book a real hotel? Yes, when it is connected to an implemented service with the required permissions and the hotel actually completes the action. The model interprets your intent. The application coordinates a supported request. The hotel supplies the facts and performs the booking. The answer should reflect the result that came back.',
      ['guest','chatgpt','server','api','hotel'],[flow('hotel','api','Confirmed','HB-2048',.15),flow('api','server','Result','Completed reservation',.35),flow('server','chatgpt','Answer','Verified confirmation',.55)])
scene(c,'recap-boundaries','MCP is the standard, not the hotel or the AI.','Standardization does not replace business logic.',
      'Remember the boundaries. MCP does not train the model, invent tool implementations, manage hotel inventory, or guarantee user consent. It standardizes how compatible clients and servers exchange capabilities and results. The host, integration and backend still need good engineering. That is why both the real-world interface and the architecture matter when we explain how the system works.',
      ['chatgpt','server','hotel'],[flow('chatgpt','server','MCP','Shared interface',.3)],portal='out')
scene(c,'recap-principle','Ask naturally. Verify the result.','One request. Clear responsibility at every step.',
      'Here is the principle to keep: ask naturally, act through a defined contract, and verify the result. Once you can follow that chain, a hotel booking, a calendar update or a database lookup becomes much less mysterious. Now let us turn this same example into something you can build with an AI coding assistant.',
      ['chatgpt','server','hotel'],[flow('server','chatgpt','Verified result','Ground the answer',.35)],
      [chat(answer='Confirmed by the hotel: HB-2048.',facts=[['Confirmation','HB-2048']])])
c=chapter('build','7 · Build It With AI',180)
for lang,first,second in [
('TypeScript',
 'Start with the TypeScript prompt. Ask your coding agent to use an official MCP S D K and inspect its current, supported protocol version before writing code. The example needs a small hotel backend, a search tool and a reservation tool. Keep the hotel logic separate from the MCP adapter. We are building a local learning project, not connecting to a real guest account or making a paid booking.',
 'Give the agent the exact sample stay and expected price. Require tests for input validation, approval, inventory races and duplicate retries. Ask it to print setup commands and demonstrate the tool calls with an inspector. A working search is the first milestone. Only add the write operation after the read path and its error cases are clear.'),
('Python',
 'The Python prompt implements the same contract, so language choice does not change the story. The server exposes search rooms and create reservation, a cancellation policy resource, and a reusable planning prompt. Use explicit data models for the input and result. Store sample data locally, and keep the integration boundary visible so a real hotel A P I can replace the mock later.',
 'Require a safe reservation transaction and a persistent booking request key. The tests should prove that an unapproved request changes nothing, an unavailable room returns no confirmation, and a repeated approved request returns the same reservation. Have the coding agent show both successful and failed examples. Ask for a short explanation of how each result travels back to the client.'),
('Go',
 'The Go prompt has the same external behavior with a separate service layer and MCP transport adapter. Ask for the official S D K, clear schemas, request-scoped context and bounded timeouts. The coding agent should name the protocol revision it actually supports. Do not let it mix the old initialization handshake with the current metadata format merely because two tutorials used different versions.',
 'Finish by running the same acceptance cases across the chosen implementation: search without writing, approved booking, no inventory oversell, duplicate retry, and an unknown outcome handled honestly. The full prompts accompany the video. You can pause on each prompt, copy it into your coding agent, and use the visible workflow as the checklist for what the generated system must really do.')]:
    scene(c,'build-'+lang.lower()+'-contract',f'Build the same contract in {lang}.','Use the full prompt; keep the architecture boundaries.',first,[],view='build-ai',language=lang,promptPage='contract')
    scene(c,'build-'+lang.lower()+'-verify',f'Verify the {lang} implementation.','Tests must prove behavior, not just compilation.',second,[],view='build-ai',language=lang,promptPage='verify')

# Keep implementation narration concise; the complete prompts remain in the companion files.
build_voice={
 'build-typescript-contract':'Use the TypeScript prompt to build the same hotel contract. Ask your agent to inspect the official SDK, pin dependencies and declare the protocol version it really supports. Separate the MCP adapter, hotel service and local repository. Start with a search that cannot change any booking records.',
 'build-typescript-verify':'Then add reservation creation with exact-offer approval, an inventory transaction and a persistent booking request key. Require tests for denied approval, sold-out rooms and duplicate retries. Have the agent demonstrate calls with an inspector and explain the returned confirmation. The full prompt accompanies the video.',
 'build-python-contract':'The Python prompt exposes the same tools, cancellation-policy resource and planning prompt. Ask for validated data models and a local SQLite repository. Keep transport handlers thin so the mock hotel API can later be replaced. Language choice changes the implementation, not the responsibilities in our diagram.',
 'build-python-verify':'Ask for tests proving that a search performs no writes, an unapproved request changes nothing, and a repeated approved request returns the same reservation. Show both successful and failed calls. The generated project must explain how hotel data becomes a result the client can inspect.',
 'build-go-contract':'The Go prompt uses service and repository interfaces, request contexts, timeouts and the official SDK. Require a declared protocol revision. Never mix an old initialization handshake with current request metadata. The goal is the same supported tool contract, not a different architecture for every language.',
 'build-go-verify':'Run the same acceptance cases in your chosen implementation: read-only search, approved booking, no overselling, safe duplicate retry and honest handling of an unknown outcome. Pause to read each prompt, or copy the complete text from the accompanying file. Verify behavior before connecting a real service.'
}
for ch in chapters:
    for item in ch['scenes']:
        if item['id'] in build_voice:item['narration']=build_voice[item['id']]

from mcp_storyboard import apply_storyboard, STAY
apply_storyboard(chapters)
episode={'title':'How MCP Turns a Chat into a Real Booking','protocolVersion':'2026-07-28','fps':30,'fixture':STAY,'overviewActors':['guest','chatgpt','server','api','hotel'],'connections':[{'from':a,'to':b} for a,b in [('guest','chatgpt'),('chatgpt','server'),('server','api'),('api','hotel')]],'chapters':chapters}
episode['sampleLabel']='Illustrative integration · fictional hotel and sample data'
DEST.mkdir(parents=True,exist_ok=True)
(DEST/'episode.json').write_text(json.dumps(episode,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
# Generous initial slots preserve natural speech; the measured manifest is compiled audio-first.
segments=[]
for ch in chapters:
    for s in ch['scenes']:
        segments.append({'id':s['id'],'startFrame':0,'windowFrames':3600,'text':s['narration']})
(DEST/'narration.script.json').write_text(json.dumps({'fps':30,'audioFirst':True,'segments':segments},indent=2)+'\n',encoding='utf-8')
print(f"Authored {len(chapters)} chapter sections, {len(segments)} scenes, {sum(len(s['text'].split()) for s in segments)} spoken words.")

if __name__=='__main__':
    pass
