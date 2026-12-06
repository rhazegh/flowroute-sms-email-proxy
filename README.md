# flowroute-sms-email-proxy

Receives Flowroute SMS/MMS webhooks (API v2, JSON:API format) and forwards each message by email via SMTP.

## About this fork (branch `homelab-1.0.4`)

- Based on Fred Lackey's version 1.0.4, which was published only as the Docker Hub image `fredlackey/flowroute-proxy:1.0.4` (its source was never committed and the original GitHub repository is gone). It was recovered from that image unchanged in commit "Import flowroute-proxy 1.0.4 as published on Docker Hub".
- **Changes in this fork** (Apache-2.0 §4(b)), see the commits on this branch:
  - accept **both** Flowroute webhook formats (`normalize.js`, tests in `test/`, run with `npm test`): the v2 JSON:API body (`data.attributes`, `application/vnd.api+json`, now parsed) and the **legacy flat body** (`{"to","from","body","id"}`, `application/json`), which is what Flowroute actually sends to this account (seen on 2026-11-29). Before, every inbound SMS crashed the request;
  - an unset `FROM_EMAIL` no longer becomes the sender address `undefined` (rejected by SES);
  - SMTP credentials are no longer printed to the log at startup;
  - SMS text and attachment names are HTML-escaped in the email;
  - Node 22 LTS instead of 18, `npm ci`, runs as the non-root `node` user.
  - **1.0.5** (2026-12-06), security updates: Express 4.22.3, body-parser 1.20.9, nodemailer 10.6.3 (from 6.9.14), Alpine 3.25 base; npm, corepack and yarn are removed from the image (the app runs with plain `node`). Trivy: 0 HIGH/CRITICAL with a fix, down from 51 (2 CRITICAL).
- Image: `ghcr.io/rhazegh/flowroute-sms-email-proxy`, built by `.github/workflows/publish.yml` when a `v*` tag is pushed (tag `v1.0.5` → image `1.0.5`). Versions continue from 1.0.4 (2026-12-06, owner); the first two releases of this fork were tagged `v1.0.4-homelab.1` and `v1.0.4-homelab.2`.
- Note: the variable is spelled **`MOCK_DOMMAIN`** in the code (the settings below say `MOCK_DOMAIN`). `FROM_EMAIL`, `FROM_NAME`, `TO_NAME` and `SEND_ID` are also supported.

The original documentation follows.

## Original README

## Local Usage  

    TO_DOMAIN=batmail.com SMTP_PASS=brucenrobin SMTP_USER=bruce@batcave.com SMTP_HOST=smtp.batcave.com node ./server.js

... or ...

    TO_EMAIL=bruce@batcave.com SMTP_PASS=brucenrobin SMTP_USER=bruce@batcave.com SMTP_HOST=smtp.batcave.com node ./server.js

## Docker Usage  

    docker run --name test -p 3000:3000 \
        -e TO_DOMAIN=batmail.com \
        -e SMTP_PASS=brucenrobin \
        -e SMTP_USER=bruce@batcave.com \
        -e SMTP_HOST=smtp.batcave.com 
        fredlackey/flowroute-proxy  

... or ...  

    docker run --name test -p 3000:3000 \
        -e TO_EMAIL=bruce@batcave.com \
        -e SMTP_PASS=brucenrobin \
        -e SMTP_USER=bruce@batcave.com \
        -e SMTP_HOST=smtp.batcave.com 
        fredlackey/flowroute-proxy  

## Settings  

### General  
NODE_PORT: (default 3000)  
MOCK_DOMAIN: (default flowroute.com) Placeholder domain of mock sending email address  

### Outbound  
SMTP_HOST: Outgoing SMTP server  
SMTP_PORT: (default 587)  
SMTP_SECURE: (default false)  
SMTP_USER: Username or email address for outbound mailing  
SMTP_PASS: Password for outbound mailing  

### Recipient  
TO_NAME: (optional) Cosmetic name of destination email recipient  
TO_EMAIL: Destination email address (required if TO_DOMAIN is not set)  
TO_DOMAIN: Destination domain for wildcard recipients (required if TO_EMAIL is not set)  

#### `TO_DOMAIN` vs `TO_EMAIL` Settings  
In most scenarios, the `TO_EMAIL` is desired.  When used, all incoming SMS messages will be sent to this one single address.  The `TO_DOMAIN` setting is used for "wildcard forwarding" or "catchall" domains and is helpful when sorting email messages by sender.  When used, all messages will be sent to a fictitious email address at that domain.  It is your responsibility to ensure every possible email address at that domain is received.  In the examples above, when using the `TO_DOMAIN` (as shown in the first examples) an SMS message sent to `14075551212` will be sent via email to `14075551212@batmail.com`.  

---  

## Contact Info & Status  

This project was whipped up out of neccessity for something I needed.  Feel free to use it.  Send any bugs or feature requests to me at:  

Fred Lackey  
fred.lackey@gmail.com  



