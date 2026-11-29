// Turn a Flowroute inbound-message webhook body into { data, attachments } in the
// v2 JSON:API shape the mailer expects: data.id, data.attributes.{from,to,body}.
//
// Flowroute sends two formats (https://developer.flowroute.com):
// - v2 JSON:API (Content-Type application/vnd.api+json):
//     { "data": { "id": "mdr2-…", "type": "message", "attributes": { "from", "to", "body", … } },
//       "included": [ media… ] }                       (included: MMS only)
// - legacy flat (Content-Type application/json), still sent to accounts whose SMS callback
//   uses the older format:  { "to": "…", "from": "…", "body": "…", "id": "mdr2-…" }
function normalize(reqBody) {
  const body = reqBody || {};
  const attachments = body?.data?.included || body?.included || [];
  let data = body?.data?.data || body?.data || body;

  if (data && !data.attributes && typeof data.from === "string" && typeof data.to === "string") {
    data = {
      id: data.id,
      type: "message",
      attributes: { from: data.from, to: data.to, body: data.body ?? "", is_mms: false },
    };
  }
  return { data, attachments };
}

module.exports = { normalize };
