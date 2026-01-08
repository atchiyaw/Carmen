import { Resend } from 'resend'

if (!process.env.RESEND_API_KEY) {
  console.warn('RESEND_API_KEY is not set. Email functionality will be disabled.')
}

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null

export interface EmailOptions {
  to: string
  subject: string
  html: string
}

export async function sendEmail({ to, subject, html }: EmailOptions) {
  if (!resend) {
    console.log('Email service not configured. Would send:', { to, subject })
    return { success: false, error: 'Email service not configured' }
  }

  try {
    const result = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || 'Caleb <onboarding@resend.dev>',
      to,
      subject,
      html,
    })

    return { success: true, data: result }
  } catch (error) {
    console.error('Failed to send email:', error)
    return { success: false, error }
  }
}

export async function sendRequestNotificationEmail(
  officeAdminEmail: string,
  requesterName: string,
  roomName: string,
  startDateTime: Date,
  endDateTime: Date,
  purpose: string
) {
  const subject = `New Room Request: ${roomName}`
  const html = `
    <h2>New Room Request</h2>
    <p>A new room request has been submitted and requires your approval.</p>
    <p><strong>Requested by:</strong> ${requesterName}</p>
    <p><strong>Room:</strong> ${roomName}</p>
    <p><strong>Date & Time:</strong> ${startDateTime.toLocaleString()} - ${endDateTime.toLocaleString()}</p>
    <p><strong>Purpose:</strong> ${purpose}</p>
    <p>Please log in to the system to approve or deny this request.</p>
  `

  return sendEmail({
    to: officeAdminEmail,
    subject,
    html,
  })
}

export async function sendRequestStatusEmail(
  userEmail: string,
  userName: string,
  roomName: string,
  status: 'approved' | 'denied',
  startDateTime: Date,
  endDateTime: Date
) {
  const subject = `Room Request ${status === 'approved' ? 'Approved' : 'Denied'}: ${roomName}`
  const html = `
    <h2>Room Request ${status === 'approved' ? 'Approved' : 'Denied'}</h2>
    <p>Dear ${userName},</p>
    <p>Your room request has been <strong>${status}</strong>.</p>
    <p><strong>Room:</strong> ${roomName}</p>
    <p><strong>Date & Time:</strong> ${startDateTime.toLocaleString()} - ${endDateTime.toLocaleString()}</p>
    ${status === 'approved' ? '<p>Your room reservation is confirmed.</p>' : '<p>Please contact the office administrator if you have questions.</p>'}
  `

  return sendEmail({
    to: userEmail,
    subject,
    html,
  })
}


