import app from './app.js'
import { connectDatabase } from './config/database.js'

const port = Number(process.env.PORT || 5000)
await connectDatabase()
app.listen(port, () => console.log(`UrbanPulse API listening on port ${port}`))
