const test = require("node:test");
const assert = require("node:assert");
const { normalize } = require("../normalize");

test("legacy flat format (what Flowroute sent on 2026-11-29)", () => {
  const { data, attachments } = normalize({ body: "Hello", to: "12012673227", from: "12067392634", id: "mdr2-abc" });
  assert.deepStrictEqual(data, {
    id: "mdr2-abc", type: "message",
    attributes: { from: "12067392634", to: "12012673227", body: "Hello", is_mms: false },
  });
  assert.deepStrictEqual(attachments, []);
});

test("v2 JSON:API SMS is passed through unchanged", () => {
  const v2 = { data: { id: "mdr2-x", type: "message", attributes: { from: "+12067392634", to: "+12012673227", body: "Final test" } } };
  const { data, attachments } = normalize(v2);
  assert.strictEqual(data, v2.data);
  assert.deepStrictEqual(attachments, []);
});

test("v2 MMS keeps its included media", () => {
  const media = [{ id: "m1", type: "media", attributes: { url: "https://x", file_name: "a.jpg", mime_type: "image/jpeg" } }];
  const { data, attachments } = normalize({ data: { id: "mdr2-y", type: "message", attributes: { from: "1", to: "2", is_mms: true } }, included: media });
  assert.strictEqual(data.attributes.is_mms, true);
  assert.strictEqual(attachments, media);
});

test("flat message without body gets an empty body", () => {
  assert.strictEqual(normalize({ to: "1", from: "2", id: "mdr1-z" }).data.attributes.body, "");
});

test("unknown shapes are not invented into messages", () => {
  assert.strictEqual(normalize({}).data.attributes, undefined);
  assert.strictEqual(normalize(undefined).data.attributes, undefined);
  assert.strictEqual(normalize({ hello: "world" }).data.attributes, undefined);
});
