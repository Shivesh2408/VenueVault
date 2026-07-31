import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY || "");
const FROM_EMAIL = process.env.EMAIL_FROM || "VenueVault <onboarding@resend.dev>";

function getBaseTemplate(title: string, subtitle: string, bodyContent: string) {
  return `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${title} - VenueVault</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F8FAFC; color: #111111; margin: 0; padding: 40px 20px; -webkit-font-smoothing: antialiased; }
          .container { max-width: 600px; margin: 0 auto; background: #FFFFFF; border-radius: 28px; border: 1px solid #E5E7EB; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.05); }
          .header { background: #111111; padding: 36px 32px; text-align: center; color: #FFFFFF; }
          .logo { font-size: 26px; font-weight: 800; tracking: -0.5px; margin: 0; color: #FFFFFF; text-decoration: none; }
          .subtitle { font-size: 11px; font-weight: 700; color: #C89B3C; text-transform: uppercase; letter-spacing: 1.5px; margin-top: 6px; }
          .content { padding: 36px 32px; font-size: 14px; line-height: 1.6; color: #111111; }
          .card { background: #FAFAFA; border: 1px solid #E5E7EB; border-radius: 20px; padding: 24px; margin: 24px 0; }
          .btn { display: inline-block; background: #111111; color: #FFFFFF !important; font-weight: 700; font-size: 13px; text-decoration: none; padding: 14px 32px; border-radius: 16px; margin-top: 16px; text-align: center; }
          .footer { text-align: center; padding: 24px 32px; font-size: 12px; color: #64748B; border-top: 1px solid #E5E7EB; background: #FAFAFA; }
          .row { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px dashed #E5E7EB; }
          .row:last-child { border-bottom: none; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">VenueVault</div>
            <div class="subtitle">${subtitle}</div>
          </div>
          <div class="content">
            ${bodyContent}
          </div>
          <div class="footer">
            &copy; 2026 VenueVault Luxury Spaces Platform Inc. All rights reserved.
          </div>
        </div>
      </body>
    </html>
  `;
}

export const emailService = {
  async sendEmail(to: string, subject: string, htmlContent: string) {
    try {
      const response = await resend.emails.send({
        from: FROM_EMAIL,
        to: [to],
        subject,
        html: htmlContent,
      });
      console.log(`[RESEND EMAIL DISPATCH] To: ${to} | Subject: ${subject} | Response ID:`, response.data?.id);
      return { success: true, id: response.data?.id };
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : "Failed to send email via Resend";
      console.error("[RESEND EMAIL ERROR]:", errorMsg);
      return { success: false, error: errorMsg };
    }
  },

  async sendWelcomeEmail(to: string, userName: string) {
    const html = getBaseTemplate(
      "Welcome to VenueVault",
      "Account Created Successfully",
      `
        <p>Dear <strong>${userName}</strong>,</p>
        <p>Welcome to <strong>VenueVault</strong> — the premier marketplace for discovering and booking executive meeting suites, sports turfs, community halls, and event auditoriums.</p>
        <div class="card">
          <p style="margin:0; font-size: 13px; color: #64748B;">Your account is ready. Explore curated venues or list your own space to start earning.</p>
        </div>
        <p style="text-align: center;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL || "https://venuevault.com"}/venues" class="btn">Browse Luxury Venues</a>
        </p>
      `
    );
    return await this.sendEmail(to, "Welcome to VenueVault!", html);
  },

  async sendEmailVerification(to: string, userName: string, verificationLink: string) {
    const html = getBaseTemplate(
      "Verify Your Email",
      "Email Address Verification",
      `
        <p>Hi <strong>${userName}</strong>,</p>
        <p>Please confirm your email address to complete your registration and activate your VenueVault account.</p>
        <p style="text-align: center;">
          <a href="${verificationLink}" class="btn">Verify Email Address</a>
        </p>
        <p style="font-size: 12px; color: #64748B; margin-top: 24px;">If you did not request this email, please ignore it.</p>
      `
    );
    return await this.sendEmail(to, "Verify Your VenueVault Email Address", html);
  },

  async sendPasswordResetEmail(to: string, userName: string, resetLink: string) {
    const html = getBaseTemplate(
      "Reset Password",
      "Security & Account Access",
      `
        <p>Hi <strong>${userName}</strong>,</p>
        <p>We received a request to reset your VenueVault password. Click the secure link below to create a new password:</p>
        <p style="text-align: center;">
          <a href="${resetLink}" class="btn">Reset My Password</a>
        </p>
        <p style="font-size: 12px; color: #64748B; margin-top: 24px;">This link expires in 60 minutes for security reasons.</p>
      `
    );
    return await this.sendEmail(to, "Reset Your VenueVault Password", html);
  },

  async sendBookingConfirmationEmail(
    to: string,
    details: {
      userName: string;
      venueTitle: string;
      bookingNumber: string;
      totalAmount: number;
      bookingDate: string;
      startTime: string;
      endTime: string;
    }
  ) {
    const html = getBaseTemplate(
      "Booking Confirmation",
      "Spatial Reservation Confirmed",
      `
        <p>Dear <strong>${details.userName}</strong>,</p>
        <p>Your reservation for <strong>${details.venueTitle}</strong> is officially confirmed!</p>
        <div class="card">
          <div class="row"><span><strong>Reference Number</strong></span> <span>${details.bookingNumber}</span></div>
          <div class="row"><span><strong>Reservation Date</strong></span> <span>${details.bookingDate}</span></div>
          <div class="row"><span><strong>Time Slot</strong></span> <span>${details.startTime} - ${details.endTime}</span></div>
          <div class="row"><span><strong>Total Paid</strong></span> <span>$${details.totalAmount}</span></div>
        </div>
        <p style="text-align: center;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL || "https://venuevault.com"}/dashboard" class="btn">View Reservation in Dashboard</a>
        </p>
      `
    );
    return await this.sendEmail(to, `Booking Confirmed: ${details.bookingNumber}`, html);
  },

  async sendBookingCancellationEmail(
    to: string,
    details: {
      userName: string;
      venueTitle: string;
      bookingNumber: string;
      cancelReason?: string;
    }
  ) {
    const html = getBaseTemplate(
      "Booking Cancelled",
      "Reservation Update",
      `
        <p>Hi <strong>${details.userName}</strong>,</p>
        <p>Your booking for <strong>${details.venueTitle}</strong> (Ref: <strong>${details.bookingNumber}</strong>) has been cancelled.</p>
        ${
          details.cancelReason
            ? `<div class="card"><p style="margin:0;"><strong>Reason:</strong> ${details.cancelReason}</p></div>`
            : ""
        }
        <p>Any eligible refund will be credited to your original payment method automatically within 3–5 business days.</p>
      `
    );
    return await this.sendEmail(to, `Booking Cancelled: ${details.bookingNumber}`, html);
  },

  async sendPaymentReceiptEmail(
    to: string,
    details: {
      userName: string;
      venueTitle: string;
      transactionId: string;
      amount: number;
      paymentMethod: string;
      paidAt: string;
    }
  ) {
    const html = getBaseTemplate(
      "Payment Receipt",
      "Official Payment Receipt",
      `
        <p>Dear <strong>${details.userName}</strong>,</p>
        <p>Thank you for your payment. Here is your official payment receipt for <strong>${details.venueTitle}</strong>:</p>
        <div class="card">
          <div class="row"><span><strong>Transaction ID</strong></span> <span>${details.transactionId}</span></div>
          <div class="row"><span><strong>Amount Paid</strong></span> <span>$${details.amount}</span></div>
          <div class="row"><span><strong>Payment Provider</strong></span> <span>${details.paymentMethod}</span></div>
          <div class="row"><span><strong>Payment Date</strong></span> <span>${details.paidAt}</span></div>
        </div>
        <p style="text-align: center;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL || "https://venuevault.com"}/dashboard" class="btn">Download Official Receipt</a>
        </p>
      `
    );
    return await this.sendEmail(to, `Payment Receipt: ${details.transactionId}`, html);
  },
};
