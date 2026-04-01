const express = require('express');
const { google } = require('googleapis');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// 1. CONFIGURACIÓN DE SEGURIDAD: Leer desde variable de entorno
const googleCredentialsVar = process.env.GOOGLE_CREDENTIALS;

if (!googleCredentialsVar) {
    console.error("❌ ERROR: No se encontró la variable GOOGLE_CREDENTIALS en Render.");
    // No detenemos el proceso para que Render no falle al arrancar, 
    // pero las rutas darán error hasta que se configure.
}

// 2. RUTA DE PRUEBA (Para saber si el servidor vive)
app.get('/', (req, res) => {
    res.send('🚀 Servidor de Salud Digital funcionando correctamente en Render');
});

// 3. RUTA PARA OBTENER CITAS DE GOOGLE CALENDAR
app.get('/api/citas', async (req, res) => {
    try {
        if (!googleCredentialsVar) {
            return res.status(500).json({ error: "Credenciales de Google no configuradas en el servidor." });
        }

        const credentials = JSON.parse(googleCredentialsVar);
        
        const auth = new google.auth.GoogleAuth({
            credentials,
            scopes: ['https://www.googleapis.com/auth/calendar.readonly'],
        });

        const calendar = google.calendar({ version: 'v3', auth });
        
        // REEMPLAZA ESTO: Pon el ID de tu calendario (tu email o el ID que copiaste)
        const calendarId = '4b8c9076db332561333d8feb4de76d05416dfcf7cd9eed5f384a99d0332e33b4@group.calendar.google.com'; 

        const response = await calendar.events.list({
            calendarId: calendarId,
            timeMin: new Date().toISOString(),
            maxResults: 15,
            singleEvents: true,
            orderBy: 'startTime',
        });

        const events = response.data.items || [];
        const formattedEvents = events.map(event => ({
            id: event.id,
            title: event.summary || 'Cita Médica',
            start: event.start.dateTime || event.start.date,
            end: event.end.dateTime || event.end.date,
        }));

        res.json(formattedEvents);
    } catch (error) {
        console.error('🔴 Error en Google Calendar:', error);
        res.status(500).json({ 
            error: 'Error al obtener el calendario', 
            details: error.message 
        });
    }
});

// 4. CONFIGURACIÓN DEL PUERTO DINÁMICO
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`✅ Servidor activo en puerto ${PORT}`);
});