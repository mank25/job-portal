from celery_worker import celery
from utils.email_utils import send_email
from jose import jwt
import os
from dotenv import load_dotenv

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = os.getenv("ALGORITHM", "HS256")


@celery.task
def send_welcome_email(to_email: str, username: str):
    subject = "🎉 Welcome to Our Platform!"

    body_html = f"""
    <html>
      <body style="margin: 0; padding: 0; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
        <table width="100%" cellpadding="0" cellspacing="0" style="padding: 40px 20px;">
          <tr>
            <td align="center">
              <table width="600" cellpadding="0" cellspacing="0" 
                     style="background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 40px rgba(0,0,0,0.1);">
                <tr>
                  <td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 50px 40px; text-align: center;">
                    <div style="font-size: 64px; margin-bottom: 10px;">🎉</div>
                    <h1 style="color: #ffffff; margin: 0; font-size: 32px; font-weight: 700;">Welcome Aboard!</h1>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 40px;">
                    <h2 style="color: #333; margin: 0 0 20px 0; font-size: 24px;">Hello {username},</h2>
                    <p style="font-size: 16px; color: #666; line-height: 1.6; margin: 0 0 30px 0;">
                      We're absolutely thrilled to have you join our community! Your journey to amazing opportunities starts right now.
                    </p>
                    <table width="100%" cellpadding="0" cellspacing="0">
                      <tr>
                        <td align="center">
                          <a href="http://localhost:5174/" 
                             style="display:inline-block; padding:16px 40px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                             color:white; text-decoration:none; border-radius:30px; font-size:16px; font-weight: 600; box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);">
                             Get Started Now
                          </a>
                        </td>
                      </tr>
                    </table>
                    <p style="font-size: 14px; color: #999; margin: 30px 0 0 0; text-align: center; line-height: 1.5;">
                      Need help? We're here for you!<br>
                      Contact us anytime at support@jobportal.com
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
    """

    send_email(to_email, subject, body_html, is_html=True)


@celery.task
def send_otp_email_task(to_email: str, otp: str):
    print(f"[CELERY] Sending Reset Password Link to {to_email}")

    payload = {"email": to_email, "otp": otp}
    token = jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

    FRONTEND_RESET_URL = "http://localhost:5174/api/auth/reset-password"
    reset_link = f"{FRONTEND_RESET_URL}?token={token}"

    subject = "🔒 Reset Your Password"

    body_html = f"""
    <html>
      <body style="margin: 0; padding: 0; background: #f0f2f5;">
        <table width="100%" cellpadding="0" cellspacing="0" style="padding: 40px 20px;">
          <tr>
            <td align="center">
              <table width="600" cellpadding="0" cellspacing="0" 
                     style="background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">
                <tr>
                  <td style="padding: 40px; text-align: center; border-bottom: 4px solid #ff6b6b;">
                    <div style="background: #fff5f5; width: 80px; height: 80px; border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center;">
                      <span style="font-size: 40px;">🔒</span>
                    </div>
                    <h1 style="color: #333; margin: 0; font-size: 28px; font-weight: 700;">Password Reset Request</h1>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 40px;">
                    <p style="font-size: 16px; color: #555; line-height: 1.6; margin: 0 0 25px 0; text-align: center;">
                      We received a request to reset your password. Click the button below to create a new password.
                    </p>
                    <table width="100%" cellpadding="0" cellspacing="0">
                      <tr>
                        <td align="center" style="padding: 10px 0 30px 0;">
                          <a href="{reset_link}" 
                             style="display:inline-block; padding:16px 50px; background:#ff6b6b;
                             color:white; text-decoration:none; border-radius:8px; font-size:16px; font-weight: 600; box-shadow: 0 4px 12px rgba(255, 107, 107, 0.3);">
                             Reset My Password
                          </a>
                        </td>
                      </tr>
                    </table>
                    <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; border-left: 4px solid #ff6b6b;">
                      <p style="font-size: 13px; color: #666; margin: 0 0 10px 0; font-weight: 600;">
                        Or copy and paste this link:
                      </p>
                      <p style="font-size: 12px; color: #999; margin: 0; word-break: break-all;">
                        <a href="{reset_link}" style="color:#ff6b6b; text-decoration: none;">{reset_link}</a>
                      </p>
                    </div>
                    <div style="margin-top: 30px; padding: 20px; background: #fff9e6; border-radius: 8px; text-align: center;">
                      <p style="font-size: 14px; color: #856404; margin: 0; line-height: 1.5;">
                        ⚠️ <strong>Security Notice</strong><br>
                        This link expires in 5 minutes. If you didn't request this reset, please ignore this email and your password will remain unchanged.
                      </p>
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
    """

    send_email(to_email, subject, body_html, is_html=True)


@celery.task
def send_password_changed_email(to_email: str, username: str):
    subject = "✅ Your Password Has Been Changed Successfully"

    body_html = f"""
    <html>
      <body style="margin: 0; padding: 0; background: #f0f2f5;">
        <table width="100%" cellpadding="0" cellspacing="0" style="padding: 40px 20px;">
          <tr>
            <td align="center">
              <table width="600" cellpadding="0" cellspacing="0" 
                     style="background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">
                <tr>
                  <td style="padding: 40px; text-align: center; background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);">
                    <div style="font-size: 64px; margin-bottom: 15px;">✅</div>
                    <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 700;">Password Changed Successfully</h1>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 40px;">
                    <h2 style="color: #333; margin: 0 0 20px 0; font-size: 22px;">Hello {username},</h2>
                    <p style="font-size: 16px; color: #555; line-height: 1.6; margin: 0 0 25px 0;">
                      Your password has been <strong style="color: #11998e;">successfully updated</strong>. You can now use your new password to log in to your account.
                    </p>
                    <div style="background: #e8f5e9; padding: 25px; border-radius: 8px; border-left: 4px solid #11998e; margin-bottom: 25px;">
                      <p style="font-size: 15px; color: #2e7d32; margin: 0; line-height: 1.6;">
                        <strong>✓ Your account is secure</strong><br>
                        All active sessions have been logged out. Please log in again with your new password.
                      </p>
                    </div>
                    <div style="background: #fff3cd; padding: 25px; border-radius: 8px; border-left: 4px solid #ffc107; margin-bottom: 25px;">
                      <p style="font-size: 14px; color: #856404; margin: 0 0 15px 0; line-height: 1.6;">
                        <strong>⚠️ Didn't make this change?</strong><br>
                        If you didn't perform this action, your account may be compromised. Reset your password immediately.
                      </p>
                      <table width="100%" cellpadding="0" cellspacing="0">
                        <tr>
                          <td align="center">
                            <a href="http://localhost:5174/api/auth/reset-password"
                               style="display:inline-block; padding:12px 30px; background:#dc3545;
                               color:white; text-decoration:none; border-radius:6px; font-size:14px; font-weight: 600;">
                               Secure My Account
                            </a>
                          </td>
                        </tr>
                      </table>
                    </div>
                    <p style="font-size: 13px; color: #999; margin: 0; text-align: center;">
                      This is an automated security notification. Please do not reply to this email.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
    """

    send_email(to_email, subject, body_html, is_html=True)


@celery.task
def send_account_deleted_email(to_email: str, username: str):
    subject = "⚠️ Your Account Has Been Deleted"

    body_html = f"""
    <html>
      <body style="margin: 0; padding: 0; background: #f0f2f5;">
        <table width="100%" cellpadding="0" cellspacing="0" style="padding: 40px 20px;">
          <tr>
            <td align="center">
              <table width="600" cellpadding="0" cellspacing="0" 
                     style="background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08); border-top: 5px solid #dc3545;">
                <tr>
                  <td style="padding: 40px; text-align: center;">
                    <div style="background: #fff5f5; width: 100px; height: 100px; border-radius: 50%; margin: 0 auto 25px; display: inline-flex; align-items: center; justify-content: center; border: 3px solid #dc3545;">
                      <span style="font-size: 50px;">⚠️</span>
                    </div>
                    <h1 style="color: #dc3545; margin: 0 0 15px 0; font-size: 28px; font-weight: 700;">Account Deleted</h1>
                    <p style="font-size: 16px; color: #666; margin: 0;">We're sorry to see you go</p>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 0 40px 40px 40px;">
                    <h2 style="color: #333; margin: 0 0 20px 0; font-size: 20px;">Hello {username},</h2>
                    <p style="font-size: 16px; color: #555; line-height: 1.6; margin: 0 0 25px 0;">
                      This email confirms that your account has been <strong>permanently deleted</strong> from our platform. All your data has been removed from our systems.
                    </p>
                    <div style="background: #f8f9fa; padding: 25px; border-radius: 8px; margin-bottom: 25px;">
                      <h3 style="color: #333; margin: 0 0 15px 0; font-size: 16px; font-weight: 600;">What happens next?</h3>
                      <ul style="margin: 0; padding-left: 20px; color: #666; line-height: 1.8;">
                        <li>Your profile and personal information have been removed</li>
                        <li>You will no longer receive emails from us</li>
                        <li>All your saved preferences have been cleared</li>
                      </ul>
                    </div>
                    <div style="background: #e7f3ff; padding: 25px; border-radius: 8px; border-left: 4px solid #0066cc; margin-bottom: 25px;">
                      <p style="font-size: 15px; color: #004085; margin: 0 0 15px 0; line-height: 1.6;">
                        <strong>Was this a mistake?</strong><br>
                        If you believe your account was deleted in error or without your authorization, please contact our support team immediately.
                      </p>
                      <table width="100%" cellpadding="0" cellspacing="0">
                        <tr>
                          <td align="center">
                            <a href="mailto:support@jobportal.com"
                               style="display:inline-block; padding:14px 35px; background:#0066cc;
                               color:white; text-decoration:none; border-radius:6px; font-size:15px; font-weight: 600;">
                               Contact Support Team
                            </a>
                          </td>
                        </tr>
                      </table>
                    </div>
                    <p style="font-size: 13px; color: #999; margin: 0; text-align: center; line-height: 1.5;">
                      Thank you for being part of our community.<br>
                      This is an automated notification. Please do not reply to this email.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
    """

    send_email(to_email, subject, body_html, is_html=True)


@celery.task
def send_application_applied_email(
    candidate_email: str, candidate_name: str, job_title: str, recruiter_email: str
):
    subject = f"📨 Application received for {job_title}"
    body_html = f"""
    <html>
      <body style="margin: 0; padding: 0; background: #f0f2f5;">
        <table width="100%" cellpadding="0" cellspacing="0" style="padding: 40px 20px;">
          <tr>
            <td align="center">
              <table width="600" cellpadding="0" cellspacing="0" 
                     style="background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">
                <tr>
                  <td style="padding: 35px 40px; background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); text-align: center;">
                    <div style="font-size: 48px; margin-bottom: 10px;">📨</div>
                    <h1 style="color: #ffffff; margin: 0; font-size: 26px; font-weight: 700;">Application Received!</h1>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 40px;">
                    <h2 style="color: #333; margin: 0 0 20px 0; font-size: 22px;">Hi {candidate_name},</h2>
                    <p style="font-size: 16px; color: #555; line-height: 1.6; margin: 0 0 25px 0;">
                      Great news! Your application for <strong style="color: #4facfe;">{job_title}</strong> has been successfully received and is now under review.
                    </p>
                    <div style="background: #f8f9fa; padding: 25px; border-radius: 8px; margin-bottom: 25px;">
                      <h3 style="color: #333; margin: 0 0 15px 0; font-size: 16px; font-weight: 600;">What's Next?</h3>
                      <div style="display: block; margin-bottom: 12px;">
                        <span style="display: inline-block; width: 28px; height: 28px; background: #4facfe; color: white; border-radius: 50%; text-align: center; line-height: 28px; font-weight: 600; margin-right: 10px;">1</span>
                        <span style="color: #666; font-size: 14px;">Our recruiting team will review your application</span>
                      </div>
                      <div style="display: block; margin-bottom: 12px;">
                        <span style="display: inline-block; width: 28px; height: 28px; background: #4facfe; color: white; border-radius: 50%; text-align: center; line-height: 28px; font-weight: 600; margin-right: 10px;">2</span>
                        <span style="color: #666; font-size: 14px;">You'll hear back from us within 5-7 business days</span>
                      </div>
                      <div style="display: block;">
                        <span style="display: inline-block; width: 28px; height: 28px; background: #4facfe; color: white; border-radius: 50%; text-align: center; line-height: 28px; font-weight: 600; margin-right: 10px;">3</span>
                        <span style="color: #666; font-size: 14px;">Check your email regularly for status updates</span>
                      </div>
                    </div>
                    <div style="background: #e8f5e9; padding: 20px; border-radius: 8px; border-left: 4px solid #4caf50;">
                      <p style="font-size: 14px; color: #2e7d32; margin: 0;">
                        <strong>💡 Pro Tip:</strong> Keep your profile updated and check your email for any requests from the recruiter at <strong>{recruiter_email}</strong>
                      </p>
                    </div>
                    <p style="font-size: 13px; color: #999; margin: 25px 0 0 0; text-align: center;">
                      Good luck! We're excited to learn more about you.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
    """
    send_email(candidate_email, subject, body_html, is_html=True)

    # Notify recruiter
    subject_r = f"🆕 New applicant for {job_title}"
    body_r = f"""
    <html>
      <body style="margin: 0; padding: 0; background: #f0f2f5;">
        <table width="100%" cellpadding="0" cellspacing="0" style="padding: 20px;">
          <tr>
            <td align="center">
              <table width="600" cellpadding="30" cellspacing="0" 
                     style="background: #ffffff; border-radius: 10px; border-left: 5px solid #4facfe;">
                <tr>
                  <td>
                    <h2 style="color: #333; margin: 0 0 15px 0; font-size: 20px;">🆕 New Application Alert</h2>
                    <p style="font-size: 15px; color: #555; margin: 0 0 15px 0; line-height: 1.6;">
                      <strong>{candidate_name}</strong> has applied for <strong>{job_title}</strong>.
                    </p>
                    <p style="font-size: 14px; color: #666; margin: 0;">
                      📧 Contact: {candidate_email}
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
    """
    send_email(recruiter_email, subject_r, body_r, is_html=True)


@celery.task
def send_application_status_changed_email(
    candidate_email: str,
    candidate_name: str,
    job_title: str,
    new_status: str,
    recruiter_email: str,
):
    subject = f"🔔 Application status updated: {job_title}"
    
    # Status-specific colors and messages
    status_config = {
        "accepted": {"color": "#4caf50", "emoji": "✅", "message": "Congratulations! Your application has been accepted."},
        "rejected": {"color": "#f44336", "emoji": "❌", "message": "We appreciate your interest, but we've decided to move forward with other candidates."},
        "pending": {"color": "#ff9800", "emoji": "⏳", "message": "Your application is currently being reviewed."},
        "interview": {"color": "#2196f3", "emoji": "📅", "message": "Great news! We'd like to schedule an interview with you."},
    }
    
    config = status_config.get(new_status.lower(), {"color": "#4facfe", "emoji": "🔔", "message": f"Your application status has been updated to {new_status}."})
    
    body_html = f"""
    <html>
      <body style="margin: 0; padding: 0; background: #f0f2f5;">
        <table width="100%" cellpadding="0" cellspacing="0" style="padding: 40px 20px;">
          <tr>
            <td align="center">
              <table width="600" cellpadding="0" cellspacing="0" 
                     style="background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">
                <tr>
                  <td style="padding: 35px 40px; background: {config['color']}; text-align: center;">
                    <div style="font-size: 48px; margin-bottom: 10px;">{config['emoji']}</div>
                    <h1 style="color: #ffffff; margin: 0; font-size: 26px; font-weight: 700;">Status Update</h1>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 40px;">
                    <h2 style="color: #333; margin: 0 0 20px 0; font-size: 22px;">Hi {candidate_name},</h2>
                    <p style="font-size: 16px; color: #555; line-height: 1.6; margin: 0 0 25px 0;">
                      {config['message']}
                    </p>
                    <div style="background: #f8f9fa; padding: 25px; border-radius: 8px; margin-bottom: 25px; border-left: 4px solid {config['color']};">
                      <table width="100%" cellpadding="0" cellspacing="0">
                        <tr>
                          <td style="padding: 8px 0;">
                            <strong style="color: #333; font-size: 14px;">Position:</strong>
                            <span style="color: #666; font-size: 14px; margin-left: 10px;">{job_title}</span>
                          </td>
                        </tr>
                        <tr>
                          <td style="padding: 8px 0;">
                            <strong style="color: #333; font-size: 14px;">New Status:</strong>
                            <span style="display: inline-block; background: {config['color']}; color: white; padding: 4px 12px; border-radius: 12px; font-size: 13px; font-weight: 600; margin-left: 10px;">{new_status}</span>
                          </td>
                        </tr>
                        <tr>
                          <td style="padding: 8px 0;">
                            <strong style="color: #333; font-size: 14px;">Recruiter:</strong>
                            <span style="color: #666; font-size: 14px; margin-left: 10px;">{recruiter_email}</span>
                          </td>
                        </tr>
                      </table>
                    </div>
                    <div style="background: #fff9e6; padding: 20px; border-radius: 8px;">
                      <p style="font-size: 14px; color: #856404; margin: 0;">
                        <strong>📌 Note:</strong> If you have any questions about this status update, feel free to reach out to your recruiter.
                      </p>
                    </div>
                    <p style="font-size: 13px; color: #999; margin: 25px 0 0 0; text-align: center;">
                      Thank you for your continued interest in this position.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
    """
    send_email(candidate_email, subject, body_html, is_html=True)

    # Notify recruiter
    subject_r = f"✅ You changed an applicant status: {job_title}"
    body_r = f"""
    <html>
      <body style="margin: 0; padding: 0; background: #f0f2f5;">
        <table width="100%" cellpadding="0" cellspacing="0" style="padding: 20px;">
          <tr>
            <td align="center">
              <table width="600" cellpadding="30" cellspacing="0" 
                     style="background: #ffffff; border-radius: 10px; border-left: 5px solid #4caf50;">
                <tr>
                  <td>
                    <h2 style="color: #333; margin: 0 0 15px 0; font-size: 20px;">✅ Status Update Confirmation</h2>
                    <p style="font-size: 15px; color: #555; margin: 0 0 10px 0; line-height: 1.6;">
                      You successfully updated the application status for <strong>{job_title}</strong>:
                    </p>
                    <div style="background: #f8f9fa; padding: 15px; border-radius: 6px; margin: 15px 0;">
                      <p style="font-size: 14px; color: #333; margin: 0 0 8px 0;">
                        <strong>Candidate:</strong> {candidate_name} ({candidate_email})
                      </p>
                      <p style="font-size: 14px; color: #333; margin: 0;">
                        <strong>New Status:</strong> <span style="background: {config['color']}; color: white; padding: 3px 10px; border-radius: 10px; font-size: 12px;">{new_status}</span>
                      </p>
                    </div>
                    <p style="font-size: 13px; color: #999; margin: 0;">
                      The candidate has been notified of this change.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
    """
    send_email(recruiter_email, subject_r, body_r, is_html=True)