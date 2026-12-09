import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import authRoutes from './routes/authRoutes.js'
import alertRoutes from './routes/alertRoutes.js'
import notificationRoutes from './routes/notificationRoutes.js'
import complaintRoutes from './routes/complaintRoutes.js'
import userRoutes from './routes/userRoutes.js'
import zoneRoutes from './routes/zoneRoutes.js'
import predictionRoutes from './routes/predictionRoutes.js'
import dashboardRoutes from './routes/dashboardRoutes.js'
import securityRoutes from './routes/securityRoutes.js'
import systemRoutes from './routes/systemRoutes.js'
import dataRoutes from './routes/dataRoutes.js'
import { errorHandler } from './middleware/errorHandler.js'

const app = express()
const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173'
app.use(cors({ origin: frontendUrl, credentials: true }))
app.use(express.json({ limit: '25mb' }))
app.use(express.urlencoded({ extended: true, limit: '25mb' }))
app.use(cookieParser())
app.get('/api/health', (_request, response) => response.json({ success: true, service: 'UrbanPulse AI API' }))
app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/alerts', alertRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/complaints', complaintRoutes)
app.use('/api/zones', zoneRoutes)
app.use('/api/predictions', predictionRoutes)
app.use('/api/dashboard', dashboardRoutes)
app.use('/api/security', securityRoutes)
app.use('/api/system', systemRoutes)
app.use('/api/data', dataRoutes)
app.use((_request, response) => response.status(404).json({ success: false, message: 'Route not found.' }))
app.use(errorHandler)
export default app
