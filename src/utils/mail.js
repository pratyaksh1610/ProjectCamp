import nodemailer from "nodemailer";
import dotenv from "dotenv"
import { LOGGER } from "./logger.js";

dotenv.config()

export const sendEmailNodeMailer = async (email,link) => {

    console.log(LOGGER.INFO + "Link generated: ",link)

    const transporter = nodemailer.createTransport({
    host: process.env.NODEMAILER_HOST,
    port: process.env.NODEMAILER_PORT,
    auth: {
      user: process.env.NODEMAILER_USER,
      pass: process.env.NODEMAILER_PASS,
    },
  });

  // Configure the mailoptions object
  const mailOptions = {
    from: "from@example.com",
    to: email,
    subject: "On your email",
    text: "Click on the link -> " + link,
  };

  // Send the email
  transporter.sendMail(mailOptions, function (error, info) {
    if (error) {
      console.log(LOGGER.ERROR + "Error:", error);
    } else {
      console.log(LOGGER.INFO + "Email sent:", info.response);
    }
  });

};