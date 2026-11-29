const router = require("express").Router();
const pkg    = require("./package.json");
const mailer = require("./mailer");
const { normalize } = require("./normalize");

router.get("/", sendIdent);
router.post("/", sendEmail);

module.exports = router;

function sendEmail(req, res, next) {

  // Accepts both the v2 JSON:API and the legacy flat webhook format (see normalize.js).
  const { data, attachments } = normalize(req.body);

  mailer.sendMessage({ data, attachments }, function (err, next) {
    // console.log(JSON.stringify(data));
    res.status(200).send();
  });
}

function sendIdent(req, res, next) {
  res.send(pkg.description);
}
