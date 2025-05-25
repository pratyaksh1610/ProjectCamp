import express from "express"
import app from "./app.js"
import dotenv from "dotenv"
import cors from "cors"
import  connectToDB  from "./db/index.js"
import { ApiResponse } from "./utils/ApiResponse.js"

dotenv.config()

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
  res.send(new ApiResponse(200,null,"Server is running"))
})

connectToDB()

app.listen(port, () => {
  console.log(`ProjectCamp app listening on port ${port}`)
})