import nodemailer from "nodemailer"
import dotenv from "dotenv"

dotenv.config()

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
})

export const sendReceiptEmail = async (
  toEmail: string,
  orderId: number,
  total: number,
  items: any[]
) => {
  const itemsList = items
    .map(item => `<tr>
      <td style="padding:8px;border-bottom:1px solid #eee">${item.name}</td>
      <td style="padding:8px;border-bottom:1px solid #eee">${item.qty}</td>
      <td style="padding:8px;border-bottom:1px solid #eee">Rs. ${item.price * item.qty}</td>
    </tr>`)
    .join("")

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: toEmail,
    subject: `Nepal POS - Order #${orderId} Receipt`,
    html: `
      <div style="font-family:sans-serif;max-width:500px;margin:0 auto">
        <h2 style="color:#2563eb">Nepal POS</h2>
        <p>Thank you for your order!</p>
        <h3>Order #${orderId}</h3>
        <table style="width:100%;border-collapse:collapse">
          <thead>
            <tr style="background:#f9fafb">
              <th style="padding:8px;text-align:left">Item</th>
              <th style="padding:8px;text-align:left">Qty</th>
              <th style="padding:8px;text-align:left">Price</th>
            </tr>
          </thead>
          <tbody>${itemsList}</tbody>
        </table>
        <h3 style="color:#2563eb">Total: Rs. ${total}</h3>
        <p style="color:#6b7280;font-size:12px">Thank you for shopping with us!</p>
      </div>
    `
  }

  await transporter.sendMail(mailOptions)
}

export default transporter