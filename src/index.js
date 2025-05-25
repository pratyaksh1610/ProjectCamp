import express from "express"
import app from "./app.js"
import dotenv from "dotenv"
import cors from "cors"
import  connectToDB  from "./db/index.js"
import router from "./routes/healthcheck.routes.js"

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

connectToDB()

app.use("/health", router)

app.listen(port, () => {
  console.log(`ProjectCamp app listening on port ${port}`)
})