# MCPhowitworks — audience-first hotel story

22 scenes · 11.19 minutes · English narration

Illustrated hotel data. No live hotel integration, real reservation or payment.

The legacy technical diagram and audio are preserved in this repository; the new composition does not reuse that narration.

## 01 · 1 · The question · Can ChatGPT check a real hotel?

Screen: **Find a room for two in Da Nang this weekend.**


Imagine you are planning a weekend away. You open ChatGPT and type one ordinary sentence: find a room for two in Da Nang this weekend. You do not want to learn how a hotel computer works. You want to know whether a room is available, what it costs, and what you can do next. Let us follow that familiar request, one small step at a time, from your chat to the hotel and back.

## 02 · 1 · The question · A confident answer is not enough.

Screen: **Find a room for two in Da Nang this weekend.**
I need current hotel availability to answer that.

There is one important catch. A helpful sounding answer is not the same as a checked answer. Rooms can sell out, and prices can change. Without a suitable connection, the assistant cannot simply know what is available in this hotel's system right now. In our example, it needs to ask a real tool for information before it answers. The question is simple: how does your everyday message reach the place that has the information?

## 03 · 2 · The simple setup · Your chat. A real hotel.

Screen: **ChatGPT**
Hotel system

There are only two places you need to recognize for now. On one side is the chat where you describe what you want. On the other is the hotel's system, where room information is kept. You do not type directly into that system. You stay in the conversation. A connected application can ask the hotel a specific question on your behalf. This is an illustrated example, rather than a claim that every hotel is already connected to ChatGPT.

## 04 · 2 · The simple setup · MCP helps connect the two.

Screen: **ChatGPT**
Hotel system

The connection in this example uses MCP, short for Model Context Protocol. Think of it as an agreed way for an AI application to work with an outside tool. It does not contain the hotel rooms, and it does not create the answer by itself. The assistant interprets your request, the connected tool asks the hotel's system, and the hotel provides the data. You can understand the journey without learning the technical names inside that connection.

## 05 · 2 · The simple setup · Searching is not booking.

Screen: **Check available rooms**
No reservation has been made.

Before we continue, separate two actions that can look similar in a conversation. Looking for a room asks for information. Booking a room changes something in the outside world. In this example, the first request is only a search. No reservation is made and no payment is taken. That boundary matters because a useful assistant should not turn a casual question into an unwanted commitment. We will return to confirmation after we have seen the search result.

## 06 · 3 · Follow one request · Start with a normal message.

Screen: **Find a room for two in Da Nang this weekend.**


Let us follow the request now. The user writes the same kind of message they might send to a person: find a room for two in Da Nang this weekend. The assistant needs enough detail for a useful search, including the destination, the number of guests, and the dates. A real application may need to ask which dates you mean by this weekend. For this walkthrough, assume those dates have already been confirmed in the conversation.

## 07 · 3 · Follow one request · The request becomes an action.

Screen: **Check hotel availability**
Da Nang · 2 guests · confirmed dates

The assistant turns the message into a specific action the connected tool understands: check availability for this destination, these guests, and these dates. Your sentence does not magically become a room. It becomes a request to look up information. This is the useful bridge between conversation and a practical task. On screen, we only need to see the action and the details that matter. The formatting used behind the scenes can stay behind the scenes.

## 08 · 3 · Follow one request · The hotel checks its rooms.

Screen: **Checking availability**
Da Nang · 2 guests · confirmed dates

The connected tool asks the hotel system to check those details. The hotel system is the source of the room information in this example. The assistant is not browsing its own memory for an old price, and it is not deciding how many rooms the hotel has. It is waiting for the result of the request. The important thing to notice is where the answer will come from: the outside system that manages the information you need.

## 09 · 3 · Follow one request · A concrete result comes back.

Screen: **3 rooms available**
From $80 per night

Suppose the hotel returns three available rooms, with prices starting at eighty dollars per night. Those numbers are sample data for our story, not a live offer. What matters is the change: we now have a result from a tool, rather than an unsupported suggestion. A complete real search may also include room types, cancellation terms, taxes, and the time of the check. Here we show only the two facts needed to understand the journey: availability and price.

## 10 · 3 · Follow one request · The information returns to the chat.

Screen: **3 rooms · from $80/night**
Hotel result → ChatGPT

The result travels back to the application hosting the conversation. Notice what comes back: information about rooms and prices. It is not yet the friendly answer the user reads. The assistant can use that returned information to respond in ordinary language. Keeping these two steps separate helps explain the whole idea. The hotel supplies the facts for this search. The assistant helps you understand those facts in the context of the question you originally asked.

## 11 · 3 · Follow one request · Now the answer has a source.

Screen: **Find a room for two in Da Nang this weekend.**
The hotel returned 3 available rooms, starting at $80 per night. Would you like to see the options?

Now ChatGPT can give a useful answer: the hotel returned three available rooms, starting at eighty dollars per night. Would you like to see the options? The wording is conversational, but the key facts come from the returned result. You have stayed in one familiar chat while information moved to and from another system. That is the outcome we wanted to explain. A natural language question led to a concrete lookup, and the lookup supported the reply.

## 12 · 4 · What MCP adds · What did MCP contribute?

Screen: **ChatGPT**
Hotel system

We have already seen the useful part. Now we can name the connection more precisely. MCP provides a standard way for the application and a compatible tool to describe available operations and exchange requests and results. The hotel still needs an integration, and the application still needs permission to use it. MCP does not make every service available automatically. Its role is to make this kind of connection more consistent, so the assistant can work with a tool the application has actually connected.

## 13 · 4 · What MCP adds · The hotel supplies the facts.

Screen: **3 rooms available**
From $80 per night

Here is the distinction worth remembering. The assistant helps interpret the question and explain the result. The connected hotel tool supplies the information returned by the hotel system. Those are different jobs. If the tool returns no price, the assistant should not invent one to make the answer look complete. If the result includes limits or warnings, the answer should preserve them. A useful connection makes information available; a careful response makes clear what that information does and does not say.

## 14 · 4 · What MCP adds · A connection has limits.

Screen: **Only connected information is available.**
Access and tool results still matter.

A connected assistant is not automatically connected to everything. It can use only the tools that have been made available, with the access those tools are allowed to have. The hotel result can also be incomplete or become out of date. MCP does not remove these limits. That is why a good conversation sometimes includes a follow-up question, a warning, or an honest explanation that a check could not be completed. Being connected helps; it is not a guarantee of a perfect answer.

## 15 · 5 · When plans change · What if the room sells out?

Screen: **No rooms left**
Availability changed before booking.

Now imagine you take a few minutes to decide, and another guest books the last suitable room. The result you saw earlier is no longer enough to complete a reservation. The application needs a fresh check before making the booking, and the hotel may return no availability. This is not a reason to hide the problem. It is a normal part of working with a changing outside system. A search result describes what was returned for that check, not a promise that a room will remain available forever.

## 16 · 5 · When plans change · Say what actually happened.

Screen: **Can I book that room?**
That room is no longer available. Would you like me to check another option?

The assistant should tell you what happened: that room is no longer available. Would you like me to check another option? It should not say the booking succeeded just because an earlier search found a room. The same principle applies if the connection fails or the hotel does not respond. An unsuccessful tool request must not be presented as a successful action. For the user, a short honest explanation is more useful than technical error codes or a confident but incorrect confirmation.

## 17 · 5 · When plans change · You decide before booking.

Screen: **Reserve this room?**
2 nights · $80/night · $160 before taxes

If another suitable room is found, a booking is a new action. In this example, the application shows the selected room, two nights at eighty dollars per night, and a total of one hundred sixty dollars before taxes. It asks the user to confirm before proceeding. This confirmation is a safety choice in our application, not a claim that MCP automatically adds the same approval screen everywhere. The point is simple: checking information and committing to a reservation should be clearly different steps.

## 18 · 6 · The takeaway · One familiar conversation.

Screen: **Find a room for two in Da Nang this weekend.**
Ask naturally. Check real information. Decide what happens next.

Return to what the user actually experienced. They opened a chat, asked a question, received information checked through a connected tool, and kept control over the next action. They did not need to see the messages passed between technical components. That is the simple story behind the complex machinery. When explaining an AI workflow, start with the task someone recognizes, show where the relevant information comes from, and finish with the answer or action the person can understand.

## 19 · 6 · The takeaway · Ask → check → answer.

Screen: **ChatGPT**
Hotel system

The memorable idea is this: asking, checking, and answering are not the same step. Your message expresses what you want. The application uses a suitable connected tool to check the outside system. The assistant then explains the returned result. MCP helps standardize that connection; it is not the source of every fact and it is not the intelligence doing every part of the job. You can carry this picture into other tasks, from checking an order to finding a document, without learning a new diagram each time.

## 20 · 7 · Build it with AI · Build the example with TypeScript.

Screen: **TypeScript**


If you want to build this example, the first prompt is for a TypeScript project. Ask your coding agent to inspect the repository, create a small hotel availability tool using fixture data, and connect it through the official MCP software development kit. Keep search separate from reservation, and require explicit confirmation for any booking action. The prompt also asks for tests that prove the answer uses the returned data. The complete implementation prompt is shown here for viewers who want the technical layer.

```text
Inspect the current repository. Build the hotel lookup example in TypeScript using the official Model Context Protocol SDK. Expose a read-only check_availability tool accepting destination, guest count, check-in and check-out dates. Use deterministic fixture data: three rooms from 80 USD per night. Connect a small host demonstration that passes the returned facts to an assistant; never invent unavailable fields. Keep reservations disabled by default; any optional booking requires explicit user confirmation. Add tests for available rooms, sold out, invalid dates, tool failure, and no unapproved booking. Include setup instructions and a runnable local example. Do not contact real hotels or take payments.
```

## 21 · 7 · Build it with AI · Build the example with Python.

Screen: **Python**


The second prompt asks for the same behavior in Python. The language changes, but the user's journey stays the same: a normal question, a checked result, and a clear answer. The sample hotel data should be deterministic so the example can be tested without contacting a real hotel. Include a sold-out case and a failed lookup, and make sure neither becomes a false success message. This keeps the implementation tied to the story we have explained, rather than adding complexity for its own sake.

```text
Inspect the current repository. Build the hotel lookup example in Python using the official Model Context Protocol SDK. Expose a read-only check_availability tool accepting destination, guest count, check-in and check-out dates. Use deterministic fixture data: three rooms from 80 USD per night. Connect a small host demonstration that passes the returned facts to an assistant; never invent unavailable fields. Keep reservations disabled by default; any optional booking requires explicit user confirmation. Add tests for available rooms, sold out, invalid dates, tool failure, and no unapproved booking. Include setup instructions and a runnable local example. Do not contact real hotels or take payments.
```

## 22 · 7 · Build it with AI · Build the example with Go.

Screen: **Go**


The third prompt is for Go. It keeps the same small scope and the same boundaries: fixture hotel data, a read-only availability check, clear errors, and no reservation without explicit confirmation. You can choose the language that fits your own project. The lesson is independent of that choice. A useful AI workflow connects a person's intention to a real, permitted operation, then turns the returned information into an understandable response. The conversation stays simple because the application handles the complexity behind it.

```text
Inspect the current repository. Build the hotel lookup example in Go using the official Model Context Protocol SDK. Expose a read-only check_availability tool accepting destination, guest count, check-in and check-out dates. Use deterministic fixture data: three rooms from 80 USD per night. Connect a small host demonstration that passes the returned facts to an assistant; never invent unavailable fields. Keep reservations disabled by default; any optional booking requires explicit user confirmation. Add tests for available rooms, sold out, invalid dates, tool failure, and no unapproved booking. Include setup instructions and a runnable local example. Do not contact real hotels or take payments.
```
