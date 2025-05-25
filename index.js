import express from "express"
import dotenv from "dotenv"
import cors from "cors"

dotenv.config()

const app = express()

app.use(
  cors({
    origin: process.env.BASE_URL,
    credentials: true,
    allowedHeaders:['Content-Type','Authorization']
  })
)

app.use(express.json())
app.use(express.urlencoded({credentials: true}))

const port = process.env.PORT ?? 3000

app.get('/v1/health', (req, res) => {
  console.log("GET /v1/health")
  res.status(200).json({message : 'Server is running'})
})

app.listen(port, () => {
  console.log(`ProjectCamp app listening on port ${port}`)
})