"use strict";
// Each mission contains fixed fictional records, two graded tasks and one evidence word.
const missions = [
{
 title:"The first request", theme:"HTTP REQUESTS", icon:"↗", nodes:["Browser","Shop","Profile"],
 lesson:"Your browser sends a new request each time you open a page. At sign-in the server checks your identity. It then issues a session ID or token so later requests carry proof without resending your password.",
 goal:"Run the same profile request before and after sign-in. Compare the request headers and response codes.",
 probes:[
 ["Open profile before sign-in","GET /profile\nCookie: —\n\n401 • Sign-in required"],
 ["Sign in as Priya","POST /sign-in\nDemo password and MFA accepted\nSet-Cookie: session_id=DEMO-P7; Secure; HttpOnly"],
 ["Open profile after sign-in","GET /profile\nCookie: session_id=DEMO-P7\n\n200 • Profile for Priya • trace reference RETURN"]
 ],
 tasks:[
 ["order","Place the steps in the order Priya experienced them.",["Browser sends session ID","Shop issues a session ID","Shop verifies the initial sign-in"],[2,1,0],"Start with the one step that establishes identity."],
 ["pick","What does the browser send on the second profile request?",["The password again","The session ID","A copy of Priya’s profile"],[1],"Compare the Cookie lines on the two profile requests."]
 ], flag:["Find the trace reference on the successful profile response.","RETURN"]
},
{
 title:"Find the session", theme:"STATEFUL AUTHENTICATION", icon:"▤", nodes:["Cookie","Server","Session store"],
 lesson:"In a stateful login the browser holds an unpredictable identifier. The server uses it to find an active session record. This is like a cloakroom ticket. The ticket is a reference to a record held elsewhere.",
 goal:"Inspect the cookie, then compare the two session records. A matching record must also be active.",
 probes:[
 ["Inspect browser cookie","session_id=DEMO-P7\nThe cookie carries a reference."],
 ["Inspect record S18","Reference: DEMO-P7\nAccount: Priya\nStatus: active\nRecord label: ANCHOR"],
 ["Inspect record S19","Reference: DEMO-P8\nAccount: Devon\nStatus: expired"]
 ],
 tasks:[
 ["pick","Which record can authenticate this browser?",["S19","Either record","S18"],[2],"Match the reference first, then check status."],
 ["pick","Where is the information that DEMO-P7 belongs to Priya?",["In S18 at the server","Encoded into the cookie name","In the browser page title"],[0],"The cookie contains only an identifier."]
 ], flag:["Find the label on Priya’s active session record.","ANCHOR"]
},
{
 title:"Route to another server", theme:"SHARED SESSION STORAGE", icon:"⇄", nodes:["Browser","Server B","Shared store"],
 lesson:"A shop can run several web servers. A request may reach a different server from the one that handled sign-in. Those servers can recognise the same session when they can look up the same session record.",
 goal:"Send Priya’s request to server A and then server B in two storage configurations.",
 probes:[
 ["Route to A · local store","Cookie: DEMO-P7\nA finds its local record → 200"],
 ["Route to B · local store","Cookie: DEMO-P7\nB has a different local store → 401, record missing"],
 ["Route to B · shared store","Cookie: DEMO-P7\nB finds the shared record → 200\nRouting test label: BRIDGE"]
 ],
 tasks:[
 ["pick","Which change lets B recognise the same session?",["Remove the cookie","Skip the lookup","Give B access to the shared session store"],[2],"The same identifier worked once B could find the record."],
 ["pick","Which two protections matter for this session identifier?",["Use HTTPS","Put it in the address bar","Replace it after authentication","Keep accepting expired IDs"],[0,2],"Protect the identifier in transit and replace pre-login identifiers."]
 ], flag:["Find the routing test label where B can recognise Priya.","BRIDGE"]
},
{
 title:"Read the three parts", theme:"JWT INSPECTOR", icon:"◇", nodes:["Header","Payload","Signature"], inspector:true,
 lesson:"JWT means JSON Web Token. A typical compact signed JWT has three dot-separated sections. The header describes protection. The payload carries claims. The signature protects the header and payload together. The first two sections are readable after Base64url decoding.",
 goal:"Use the built-in inspector to reveal the pieces of one fictional token. The signature display is a placeholder.",
 probes:[
 ["Decode header","Header describes protection."],
 ["Decode payload","Payload contains claims."],
 ["Inspect signature","Signature placeholder for this lesson: SAMPLE_SIGNATURE\nInspection reference: DOTS\nDecoding these parts does not verify a signature."]
 ],
 tasks:[
 ["order","Arrange the parts in compact token order.",["Signature","Header","Payload"],[1,2,0],"Follow the inspector from left to right."],
 ["pick","Which statement about the signed example is correct?",["Anyone who can read it can sign it","Decoding establishes that the issuer is trusted","Its payload can be read without a signing key"],[2],"Visibility and verification answer different questions."]
 ], flag:["Find the inspection reference in the third panel.","DOTS"]
},
{
 title:"Translate the claims", theme:"CLAIM RECORDS", icon:"≡", nodes:["Subject","Audience","Time"],
 lesson:"Claims are named pieces of information. sub gives the subject. iss identifies the issuer and aud names the intended recipient. iat means issued at, nbf gives the earliest use time and exp gives the expiry. jti identifies a token. The service defines its required claims.",
 goal:"Compare the token’s intended recipient and time window with three requests. Times are displayed in UTC.",
 probes:[
 ["Check orders at 10:01","sub: user-104 | iss: login.training.example\naud: orders-api | nbf: 10:02 | exp: 10:05\niat: 10:00 | jti: T-84\nResult: too early"],
 ["Check reports at 10:03","Token audience: orders-api\nReceiving service: reports-api\nResult: wrong recipient"],
 ["Check orders at 10:03","Receiving service: orders-api\nTime is within the allowed window\nMatching window reference: WINDOW"]
 ],
 tasks:[
 ["pick","Which claims describe the two time boundaries for acceptance?",["iat","exp","jti","nbf"],[1,3],"Issue time says when the token was made. Use the earliest acceptable time and expiry."],
 ["pick","Which claim does the reports service compare with its own identifier?",["iss","sub","aud"],[2],"Find the claim for the intended recipient."]
 ], flag:["Find the reference on the matching recipient and time check.","WINDOW"]
},
{
 title:"Choose the right key", theme:"SIGNING AND VERIFICATION", icon:"⌁", nodes:["Issuer","Trusted keys","Verifier"],
 lesson:"HS256 uses a shared secret. A verifier holding that secret can also produce valid authentication codes. RS256 uses a private key to sign and a corresponding public key to verify. The receiving service chooses its accepted algorithms and trusted keys.",
 goal:"Compare two approved key designs and review a fixed integrity test result. No keys are exposed in this simulation.",
 probes:[
 ["Inspect HS256 arrangement","Issuer: holds shared secret\nVerifier: holds same secret\nBoth can produce a valid code"],
 ["Inspect RS256 arrangement","Issuer: holds private key\nVerifier: holds corresponding public key\nReview record: PUBLICKEY"],
 ["Inspect integrity test","Fixture: token content changed after issue\nExpected trusted verification: failed\nResult: reject"]
 ],
 tasks:[
 ["pick","Which RS256 key belongs at a service that verifies only?",["The issuer’s private key","The corresponding public key","Any key named by the incoming token"],[1],"Keep the ability to sign with the issuer."],
 ["pick","What does the integrity test show?",["Readable text guarantees a valid signature","A signature makes it impossible to copy a token","A change to protected content can cause verification to fail"],[2],"The fixed test reports a mismatch after a change."]
 ], flag:["Find the review record in the design with separate signing and verification keys.","PUBLICKEY"]
},
{
 title:"Gate the request", theme:"VALIDATION AND PERMISSIONS", icon:"◈", nodes:["Integrity","Claims","Permission"],
 lesson:"A service verifies the signature with its configured algorithm and trusted key, checks the required claims, then applies access rules for the specific resource. A valid credential can identify Priya while the requested record still belongs to someone else.",
 goal:"Compare the recorded verdicts for three requests to the certificates service.",
 probes:[
 ["Check Priya’s certificate","Signature: pass | Issuer and audience: pass | Expiry: pass\nOwner: Priya | Requester: Priya\n200 • Allowed • Decision reference OWNER"],
 ["Check Devon’s certificate","Signature: pass | Issuer and audience: pass | Expiry: pass\nOwner: Devon | Requester: Priya\n403 • Permission denied"],
 ["Check expired credential","Signature: pass | Issuer and audience: pass | Expiry: fail\n401 • Credential rejected before the ownership check"]
 ],
 tasks:[
 ["order","Put the review checks in this exercise’s order.",["Check resource ownership","Verify signature with trusted configuration","Check required claims"],[1,2,0],"Start by checking that the presented token can be trusted."],
 ["pick","Why did Priya receive 403 for Devon’s certificate?",["The signature was invalid","The credential passed, but resource permission failed","The token was expired"],[1],"Use the ownership comparison on that request."]
 ], flag:["Find the reference on the request that passes both validation and permission.","OWNER"]
},
{
 title:"Get the credential there", theme:"COOKIES AND BEARER TOKENS", icon:"→", nodes:["Client","HTTPS","API"],
 lesson:"A cookie is a way for a browser to carry data. It can hold a session ID or a JWT. An API client can also use the Authorization header with a bearer token. A bearer credential is usable by its holder within its scope while it remains valid.",
 goal:"Compare three request patterns and pick where a bearer credential belongs for the orders API.",
 probes:[
 ["View session-cookie request","GET /profile\nCookie: session_id=[redacted]\nBrowser sends the cookie within its scope."],
 ["View bearer-header request","GET /my-orders\nAuthorization: Bearer [redacted]\nTransport: HTTPS\nRequest reference: HEADER"],
 ["Review URL record","GET /my-orders?access_token=[redacted]\nProxy recorded URL\nFinding: credentials must stay out of URLs and unnecessary logs"]
 ],
 tasks:[
 ["pick","Which carrier matches the configured bearer API?",["A URL query parameter","The Authorization header over HTTPS","A username inside the path"],[1],"Use the second request pattern."],
 ["pick","What should you do with a credential found in operational logs?",["Copy it to a public decoding site","Handle the log as sensitive and follow the organisation’s credential exposure process","Add it to every new log entry"],[1],"Treat a credential as sensitive even when it appears in an unexpected place."]
 ], flag:["Find the request reference on the approved bearer request.","HEADER"]
},
{
 title:"Review browser storage", theme:"COOKIE AND SCRIPT RISKS", icon:"▦", nodes:["Browser","Storage","App"],
 lesson:"HttpOnly limits JavaScript access to a cookie. Cookies can be attached automatically to matching requests, so check controls against unwanted cross-site requests. JavaScript-readable storage can expose a token when untrusted script runs in the page.",
 goal:"Read the three design notes, then identify which protections answer which risks.",
 probes:[
 ["Review cookie settings","Cookie: Secure + HttpOnly\nSecure restricts cookie transport to secure connections.\nHttpOnly restricts JavaScript access to the cookie."],
 ["Review request policy","Cookie-authenticated changes:\nAppropriate SameSite setting plus request forgery protection under application policy.\nReview note: GUARD"],
 ["Review JavaScript storage","Token is readable to JavaScript in the origin.\nConcern: unwanted script can read it.\nReduce injection risk and review storage design."]
 ],
 tasks:[
 ["pick","Which setting specifically limits script from reading a cookie?",["Secure","HttpOnly","A longer token lifetime"],[1],"The transport and script controls do different jobs."],
 ["pick","Which review items matter for cookie-based writes?",["Check cross-site request protection","Disable permission checks for every write","Review cookie settings and request scope"],[0,2],"Consider when the browser attaches cookies and how the server validates the request."]
 ], flag:["Find the review note attached to the cross-site request policy.","GUARD"]
},
{
 title:"Renew at the right place", theme:"ACCESS AND REFRESH TOKENS", icon:"◷", nodes:["Orders API","Expiry","Issuer"],
 lesson:"An access token goes to the API. A refresh token goes to the authorisation service to request a replacement, if renewal is still allowed. Some systems rotate refresh tokens so older ones can be identified and rejected on reuse.",
 goal:"Check the order request just before expiry, at expiry, and after approved renewal.",
 probes:[
 ["Send access token at 10:04","Orders API → 200\nToken T-84 expires at 10:05"],
 ["Try access token at 10:05","Orders API → 401\nClock reached expiry"],
 ["Request renewal at issuer","Authorisation service accepts the current refresh credential\nIssues access token T-85 and replacement refresh credential\nOrders API accepts T-85\nRenewal reference: ROTATE"]
 ],
 tasks:[
 ["order","Arrange the recovery path when T-84 has expired.",["Send T-85 to the orders API","Send allowed refresh credential to the issuer","Receive replacement access token T-85"],[1,2,0],"The issuer handles renewal. The API receives the resulting access token."],
 ["pick","Which observation could merit a security review in a rotating design?",["The old refresh token was used again","T-85 went to its intended API","T-84 reached its scheduled expiry"],[0],"Look for a refresh credential that should have been replaced."]
 ], flag:["Find the reference on the authorised renewal response.","ROTATE"]
},
{
 title:"Run the logout comparison", theme:"INVALIDATION", icon:"⊘", nodes:["Logout","Server checks","Decision"],
 lesson:"Stateful logout can invalidate the session record and clear the browser cookie. Clearing a token from a browser does not erase other copies. An API that verifies only signature and claims can still accept a previously issued token until expiry. Immediate invalidation can use a current server-side validity check.",
 goal:"Compare three defensive test fixtures using the same 10:03 post-logout test time.",
 probes:[
 ["Inspect old session decision","10:02 session invalidated at server\n10:03 test request → 401\nSession lookup: inactive"],
 ["Inspect expiry-only token decision","10:02 client cleared token and renewal stopped\n10:03 expiry-only test → 200\nAccess token expiry: 10:05"],
 ["Inspect token with revocation check","10:02 token validity record updated\n10:03 test request → 401\nServer-side status: revoked\nComparison reference: REVOKE"]
 ],
 tasks:[
 ["pick","What explains the expiry-only result?",["Clearing the browser copy invalidated every copy","The token was still valid within the API’s configured checks","JWTs always live forever"],[1],"Compare 10:03 with 10:05 and read which checks the API performs."],
 ["pick","Which requirement can need a current server-side validity check?",["Immediate access removal after an account is disabled","Reading the token header","Converting a timestamp into UTC"],[0],"Old claims do not update on their own."]
 ], flag:["Find the reference on the token fixture that rejected access before expiry.","REVOKE"]
},
{
 title:"Solve the 10:03 case", theme:"FINAL INVESTIGATION", icon:"⚑", nodes:["Timeline","Explain","Handoff"],
 lesson:"Two requests arrived after Priya signed out. Build a timeline and explain the different outcomes. Verify the credentials, the applicable policy and the timestamps. The records establish what happened to the requests. They do not establish who held the token.",
 goal:"Open all four records. Find the order of events and make a recommendation that meets immediate access removal.",
 probes:[
 ["Open identity event · L13","10:02 UTC • Logout completed\nSession S18 invalidated\nClient token removed and renewal ended"],
 ["Open API event · E41","10:03 UTC • Orders API token request\nSignature and claims accepted\nExpiry at 10:05 • no live validity check • 200"],
 ["Open web event · E42","10:03 UTC • Web session request\nS18 status inactive • 401"],
 ["Open service policy · P09","Business requirement: immediate rejection after account disabling\nHandoff owner: Identity team\nCase reference: HANDOFF"]
 ],
 tasks:[
 ["order","Arrange the timeline. The two 10:03 events share one entry.",["Access token reaches expiry at 10:05","Logout invalidates S18 and ends renewal","Session and token requests return different results"],[1,2,0],"Order the three timestamp groups, rather than trying to order the two 10:03 requests."],
 ["pick","Select the two supportable handoff statements.",["E41 proves Priya personally made the request","E42 was rejected because S18 had been invalidated","E41 shows the API accepted a token still within its accepted lifetime","No logs are needed because logout ended renewal"],[1,2],"The records show acceptance and rejection. They cannot establish who held the credential."]
 ], flag:["Find the case reference in the policy that requires immediate rejection.","HANDOFF"]
}
];
