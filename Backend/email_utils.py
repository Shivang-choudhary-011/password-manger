import smtplib
import os

from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

from dotenv import load_dotenv

load_dotenv()

EMAIL = os.getenv("EMAIL")
PASSWORD = os.getenv("PASSWORD")



def send_otp_email(receiver_email, otp):

    subject = "Email Verification OTP"

    body = f"""
    Your OTP is: {otp}

    Do not share this OTP.
    """

    msg = MIMEMultipart()

    msg["From"] = EMAIL
    msg["To"] = receiver_email
    msg["Subject"] = subject

    msg.attach(MIMEText(body, "plain"))

    server = smtplib.SMTP(
        "smtp.gmail.com",
        587
    )

    server.starttls()

    server.login(
        EMAIL,
        PASSWORD
    )

    server.sendmail(
        EMAIL,
        receiver_email,
        msg.as_string()
    )

    server.quit()