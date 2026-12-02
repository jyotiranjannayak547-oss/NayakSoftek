# NayakSoftek website

Responsive company website with an employee sign-in/register flow and a general welcome dashboard. The client enquiry form prepares an email to `jyotiranjannayak547@gmail.com` in the visitor's default email app.

## Run locally

Serve this folder over HTTP (ES modules do not work reliably from a `file://` URL). For example, with Python installed:

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Configure employee sign-in

1. In Firebase Console, create or select a project and add a Web app.
2. In **Authentication → Sign-in method**, enable **Email/Password**.
3. Copy the Firebase web app's `apiKey`, `authDomain`, `projectId`, and `appId` into `firebase-config.js`, replacing the `YOUR_...` placeholders.
4. Add the website's development and production hostnames under **Authentication → Settings → Authorized domains**.

Firebase web app configuration identifies the project and is intended for client-side use; do not put Firebase Admin credentials or other server secrets in this website.

## Registration and dashboard scope

Registration is open to any email address, as requested. Firebase authenticates accounts, but this implementation does not verify employment or assign employee roles. The dashboard is a general welcome page with no private employee records. Do not use it for confidential staff data. A private employee portal requires an approval/invitation flow and server-enforced authorization.

## Client enquiries

The contact form opens the visitor's configured email app with the entered details addressed to the contact email. It does not submit or store the message on a server.
