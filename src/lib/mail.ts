import { SESv2Client, SendEmailCommand } from "@aws-sdk/client-sesv2"
import nodemailer from "nodemailer"
import type Mail from "nodemailer/lib/mailer"

const sesClient = new SESv2Client({
  credentials: {
    accessKeyId: String(process.env.AWS_SES_ACCESS_KEY_ID ?? ""),
    secretAccessKey: String(process.env.AWS_SES_SECRET_ACCESS_KEY ?? ""),
  },
  region: String(process.env.AWS_SES_REGION ?? ""),
})

const transporter = nodemailer.createTransport({
  SES: { SendEmailCommand, sesClient },
})

const from = String(process.env.EMAIL_FROM ?? "")

export const sendMail = (options: Mail.Options) =>
  transporter.sendMail({ from, ...options })
