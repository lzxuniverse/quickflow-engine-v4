"""Episode authoring only. Rendering, materials, framing and motion live in the engine."""
from copy import deepcopy

STAY = dict(property='Ocean View', stay='Jul 10–13, 2027', guests='2 adults',
            nightlyRate='$80/night', total='$240 total', available=3, nights=3, state='available')

def point(x,y,px,py):
    return dict(landscape=dict(x=x,y=y),portrait=dict(x=px,y=py))

def exchange(a,b,label,detail,fraction):
    return dict(fromActor=a,toActor=b,label=label,detail=detail,fraction=fraction)

def return_chain(label,detail):
    return [exchange('hotel','api',label,detail,.12),exchange('api','server','API result',detail,.28),
            exchange('server','chatgpt','Tool result',detail,.46)]

def apply_storyboard(chapters):
    scenes={s['id']:s for c in chapters for s in c['scenes']}
    # The opening has one familiar interface, not a technical diagram dumped on frame zero.
    scenes['hook-question']['actors']=['chatgpt']
    scenes['hook-question']['flow']=[]
    scenes['hook-question']['projections'][0]['prompt']='Find a room for two, July 10–13.'
    scenes['hook-question']['projections'][0]['facts']=[]
    scenes['setup-guest']['actors']=['chatgpt']
    scenes['setup-guest']['flow']=[]
    scenes['setup-guest']['projections'][0]['prompt']='2 adults · July 10–13 · under $300 total.'
    # Real systems remain in the result path. Host contains the client at macro scale.
    for sid in ['hook-proof','flow-result','flow-confirmed']:
        s=scenes[sid];s['actors']=['chatgpt','server','api','hotel']
        confirmed=sid!='flow-result'
        s['flow']=return_chain('Booking result' if confirmed else 'Availability result',
                               'HB-2048 · 2 rooms remain' if confirmed else '3 rooms · $240 total')
        if sid=='flow-result':s['projections']=s['projections'][:1]
        for cue in s['projections']:
            cue['result']={**STAY,**(dict(state='confirmed',confirmation='HB-2048',available=2) if confirmed else {})}
            cue['prompt']='Find a room for two, July 10–13.'
    scenes['flow-result']['projections'][0]['readableAt']=dict(phrase='Three Ocean View rooms')
    # Inventory is explicitly a data store, rather than another fabricated market app.
    s=scenes['flow-inventory']
    for step,fraction in zip(s['flow'],[.12,.26,.40]):step['fraction']=fraction
    s['flow'].append(exchange('inventory','hotel','Inventory result','3 rooms · $80/night',.56))
    s['projections']=[dict(entity='hotel',kind='hotel',status='Sample hotel data',result=deepcopy(STAY))]
    # The target state arrives only after the approval/commit story has actually completed.
    for sid in ['flow-reserve','failure-soldout','failure-retry']:
        for cue in scenes[sid]['projections']:
            cue['afterArrival']=True
    for sid in ['recap-principle']:
        scenes[sid]['projections'][0]['result']={**STAY,'state':'confirmed','confirmation':'HB-2048','available':2}
    for sid in ['failure-soldout','failure-retry']:
        s=scenes[sid]
        s['flow']=[exchange('server','api','Reservation request','Approved offer',.12),
                   exchange('api','hotel','Recheck offer','Atomic hotel operation',.26),
                   exchange('hotel','api','Unavailable' if sid=='failure-soldout' else 'Existing result','No confirmation' if sid=='failure-soldout' else 'HB-2048 · not duplicated',.48),
                   exchange('api','server','Tool result','No booking created' if sid=='failure-soldout' else 'Same confirmation',.64)]
    # Internal host responsibility is shown as architecture, not a fabricated empty app window.
    for sid in ['setup-host','hood-host']:
        scenes[sid]['projections']=[]
    scenes['flow-approval']['actors']=['chatgpt','gate']
    scenes['flow-approval']['flow']=[exchange('chatgpt','gate','Approval recorded','Ocean View · $240',.45)]
    scenes['flow-approval']['flow'][0]['timing']=dict(phrase='approve this exact offer',phase='arrival')
    call=scenes['flow-search']['projections'][0]['application']
    call.update(layout='dashboard',headline='search_rooms',fields=[['Dates','Jul 10–13, 2027'],['Guests','2 adults']])
    call.pop('messages',None)
    for s in scenes.values():
        ids=s['actors']
        if 'guest' not in ids and 'hotel' in ids and 'server' in ids and ('chatgpt' in ids or 'client' in ids):
            host='chatgpt' if 'chatgpt' in ids else 'client'
            s['actors']=[host,'server','api','hotel']
            s['connections']=[{'from':a,'to':b} for a,b in [(host,'server'),('server','api'),('api','hotel')]]
    overview={
        'guest':point(.10,.46,.23,.31), 'chatgpt':point(.25,.78,.77,.31),
        'server':point(.50,.78,.23,.54), 'api':point(.75,.78,.77,.54),
        'hotel':point(.90,.46,.50,.78),
    }
    for chapter in chapters:
        for s in chapter['scenes']:
            if s.get('view') in ['roadmap','build-ai']:continue
            ids=s['actors'];owners=[c['entity'] for c in s['projections']];count=len(ids)
            experience=count==1;result=any(c.get('result') for c in s['projections'])
            presentation='experience' if experience else 'data' if result else 'architecture'
            pixels=420 if experience else 380 if count==2 else 300 if count==3 else 300 if count==4 else 270
            positions={}
            for i,id in enumerate(ids):
                x=.24 if experience else .14+i*.72/max(1,count-1)
                positions[id]=point(x,.84 if owners else .62,
                    .5 if experience else .23 if i%2==0 else .77,
                    .83 if experience else .60+(i//2)*.22)
            if set(ids)==set(overview):
                positions=deepcopy(overview)
                s['connections']=[{'from':a,'to':b} for a,b in [('guest','chatgpt'),('chatgpt','server'),('server','api'),('api','hotel')]]
            rectangles={}
            for cue in s['projections']:
                cx=positions[cue['entity']]['landscape']['x']*1920
                w,h=(1100,520) if experience else (880,390) if cue.get('result') or cue.get('action') else (880,350)
                x=760 if experience else max(60,min(1860-w,cx-w/2))
                if count==2 and not experience:x=520
                if cue.get('action'):x=510
                if 'chatgpt' in ids and 'client' in ids and not cue.get('result'):h=320
                rectangles[cue['entity']]=dict(landscape=dict(x=x,y=180 if experience else 160,width=w,height=h),
                    portrait=dict(x=90,y=250,width=900,height=620 if experience else 550 if cue.get('result') or cue.get('action') else 500))
            stage=dict(presentation=presentation,positions=positions,projections=rectangles,actorPixels=pixels)
            if 'chatgpt' in ids and 'client' in ids:
                stage['groups']=[dict(id='ai-host',label='Inside the AI application',actors=['chatgpt','client'],color='#2DCCA4')]
            if owners:stage['focus']=[{'entity':owners[0],'from':20}]
            s['staging']=stage
