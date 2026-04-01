const express = require('express');
const { google } = require('googleapis');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// Cargar credenciales
const CREDENTIALS_PATH = path.join(__dirname, 'credentials.json');
const SCOPES = ['https://www.googleapis.com/auth/calendar.readonly'];

const auth = new google.auth.GoogleAuth({
  keyFile: CREDENTIALS_PATH,
  scopes: SCOPES,
});

app.get('/api/citas', async (req, res) => {
  try {
    const calendar = google.calendar({ version: 'v3', auth });
    
    // Aquí pon el ID de tu calendario (suele ser tu email)
    const calendarId = 'TU_EMAIL_AQUI@gmail.com'; 

    const response = await calendar.events.list({
      calendarId: calendarId,
      timeMin: new Date().toISOString(),
      maxResults: 10,
      singleEvents: true,
      orderBy: 'startTime',
    });

    const events = response.data.items;
    const formattedEvents = events.map(event => ({
      id: event.id,
      title: event.summary,
      start: event.start.dateTime || event.start.date,
    }));

    res.json(formattedEvents);
  } catch (error) {
    console.error('Error en Google Calendar:', error);
    res.status(500).send('Error al obtener el calendario');
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor activo en puerto ${PORT}`);
});