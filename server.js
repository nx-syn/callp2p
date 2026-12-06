const express = require('express');
const twilio = require('twilio');

const app = express();
app.use(express.json());
app.use(express.static(__dirname));

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioNumber = process.env.TWILIO_NUMBER; 

const client = twilio(accountSid, authToken);

app.post('/api/call', async (req, res) => {
  const { target, spoof } = req.body;

  if (!target || !spoof) {
    return res.status(400).json({ error: 'Numéros manquants' });
  }

  try {
    const call = await client.calls.create({
      to: target,
      from: twilioNumber,
      callerId: spoof, 
      url: 'http://demo.twilio.com/docs/voice.xml' 
    });
    res.json({ success: true, sid: call.sid });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log('up on ' + port));
