import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { siteConfig } from "@/config/site";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const phone = typeof body?.phone === "string" ? body.phone.trim() : "";
    const message = typeof body?.message === "string" ? body.message.trim() : "";

    if (!name || !phone || !message) {
      return NextResponse.json(
        { error: "অনুগ্রহ করে নাম, মোবাইল নম্বর এবং বার্তা পূরণ করুন।" },
        { status: 400 }
      );
    }

    const host = process.env.SMTP_HOST;
    const port = Number(process.env.SMTP_PORT || 465);
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;

    if (!host || !user || !pass) {
      console.error("SMTP configuration is missing (SMTP_HOST, SMTP_USER, SMTP_PASS).");
      return NextResponse.json(
        { error: "সার্ভারে ইমেইল কনফিগারেশন সম্পন্ন হয়নি। অনুগ্রহ করে অ্যাডমিনের সাথে যোগাযোগ করুন।" },
        { status: 500 }
      );
    }

    const toEmail = process.env.CONTACT_TO_EMAIL || siteConfig.contact.email;
    const fromEmail = process.env.SMTP_FROM || user;

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: {
        user,
        pass,
      },
    });

    const safeName = escapeHtml(name);
    const safePhone = escapeHtml(phone);
    const safeMessage = escapeHtml(message).replace(/\n/g, "<br />");

    await transporter.sendMail({
      from: `"${siteConfig.englishName} Contact" <${fromEmail}>`,
      to: toEmail,
      subject: `নতুন যোগাযোগ বার্তা — ${name} (${phone})`,
      text: `নাম: ${name}\nমোবাইল: ${phone}\n\nবার্তা:\n${message}`,
      html: `
        <div style="font-family: sans-serif; line-height: 1.6; color: #111827; max-width: 600px;">
          <h2 style="color: #063b23; margin-bottom: 12px;">নতুন যোগাযোগ বার্তা (${siteConfig.name})</h2>
          <p><strong>নাম:</strong> ${safeName}</p>
          <p><strong>মোবাইল নম্বর:</strong> ${safePhone}</p>
          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 16px 0;" />
          <p><strong>বার্তা:</strong></p>
          <p style="background: #f9fafb; padding: 12px 16px; border-radius: 8px; border: 1px solid #e5e7eb;">${safeMessage}</p>
        </div>
      `,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error sending contact email via SMTP:", error);
    return NextResponse.json(
      { error: "মেসেজ পাঠানো যায়নি। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।" },
      { status: 500 }
    );
  }
}
