import express from "express"
import app from "./app.js"
import dotenv from "dotenv"
import cors from "cors"
import  connectToDB  from "./db/index.js"
import router from "./routes/healthcheck.routes.js"
import userRouter from "./routes/auth.routes.js"
import { LOGGER } from "./utils/logger.js"
import cookieParser from  "cookie-parser"
import projectRouter from "./routes/project.routes.js"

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
app.use(cookieParser())

const port = process.env.PORT ?? 3000

connectToDB()

app.use("/health", router)
app.use("/v1/user" , userRouter)
app.use("/v1/project" , projectRouter)

app.listen(port, () => {
  console.log(`${LOGGER.INFO}ProjectCamp app listening on port ${port}`)
})