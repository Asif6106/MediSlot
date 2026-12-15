import express from 'express';
import cors from 'cors';


import appointmentRoutes from './routes/appointments.routes.js'
import doctorRoutes from './routes/doctors.routes.js'
import dashboarRoutes from './routes/dashboard.routes.js'
import specializationsRoutes from './routes/specializations.routes.js'
import authRoutes from './routes/auth.routes.js'
import availabilityRoutes from './routes/availability.routes.js';
import errorHandler from './middlewares/error.middleware.js';
import patientRoutes from './routes/patients.routes.js';

const app = express();

// Middleware
app.use(express.json());

app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:4200'
}));


// Basic health-check route
app.get('/api/health', (req, res) => {
    res.status(200).json({ message: 'Server is running!' });
});


app.use('/api/patients', patientRoutes);
app.use('/api/availability', availabilityRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/Dashboard', dashboarRoutes);
app.use('/api/specializations', specializationsRoutes);

// global error handler
app.use(errorHandler);


export default app;
