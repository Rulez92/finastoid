// // "use server";

// // import { redirect } from "next/navigation";
// // import { z } from "zod";
// // import { Resend } from "resend";
// // import { createAdminClient } from "@/lib/supabase/admin";
// // import { createClient } from "@/lib/supabase/server";

// // const emailSchema = z.object({
// //   email: z.string().trim().toLowerCase().email().max(254),
// // });
// // const passwordSchema = z.object({ password: z.string().min(8).max(72) });

// // export async function requestResetAction(
// //   input: unknown,
// // ): Promise<{ ok: true } | { error: string }> {
// //   const parsed = emailSchema.safeParse(input);
// //   if (!parsed.success) return { error: "Enter a valid email." };

// //   try {
// //     const admin = createAdminClient();
// //     const { data, error } = await admin.auth.admin.generateLink({
// //       type: "recovery",
// //       email: parsed.data.email,
// //     });

// //     // Unknown email -> silently do nothing (prevents account enumeration)
// //     if (!error && data?.properties?.hashed_token) {
// //       const link = `${process.env.NEXT_PUBLIC_SITE_URL}/auth/confirm?token_hash=${data.properties.hashed_token}&type=recovery`;
// //       const resend = new Resend(process.env.RESEND_API_KEY);
// //       await resend.emails.send({
// //         from: process.env.RESEND_FROM_EMAIL!,
// //         to: parsed.data.email,
// //         subject: "Reset your Finasto password",
// //         html: `
// //           <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:32px;background:#FBF7F1;color:#321E18">
// //             <h2 style="margin:0 0 12px">Reset your password</h2>
// //             <p style="font-size:15px;line-height:1.6">We received a request to reset your Finasto password. This link expires in 1 hour.</p>
// //             <p style="margin:28px 0">
// //               <a href="${link}" style="background:#321E18;color:#FBF7F1;padding:14px 28px;border-radius:999px;text-decoration:none;font-size:15px">Reset password</a>
// //             </p>
// //             <p style="font-size:13px;color:#7A6E66">If you didn't request this, you can ignore this email.</p>
// //           </div>`,
// //       });
// //     }
// //   } catch (e) {
// //     console.error("requestResetAction failed", e);
// //   }
// //   // Same response whether or not the account exists
// //   return { ok: true };
// // }

// // export async function updatePasswordAction(
// //   input: unknown,
// // ): Promise<{ error: string } | void> {
// //   const parsed = passwordSchema.safeParse(input);
// //   if (!parsed.success)
// //     return { error: "Password must be at least 8 characters." };

// //   const supabase = await createClient();
// //   const { data } = await supabase.auth.getUser();
// //   if (!data.user) return { error: "Reset link expired. Request a new one." };

// //   const { error } = await supabase.auth.updateUser({
// //     password: parsed.data.password,
// //   });
// //   if (error) return { error: "Could not update password. Try again." };

// //   await supabase.auth.signOut();
// //   redirect("/login");
// // }


// "use server";

// import { redirect } from "next/navigation";
// import { z } from "zod";
// import { Resend } from "resend";
// import { createAdminClient } from "@/lib/supabase/admin";
// import { createClient } from "@/lib/supabase/server";

// const emailSchema = z.object({
//   email: z.string().trim().toLowerCase().email().max(254),
// });
// const passwordSchema = z.object({ password: z.string().min(8).max(72) });

// function buildResetEmail(link: string, email: string) {
//   const href = link.replace(/&/g, "&amp;"); // safe inside HTML attributes

//   return `<!DOCTYPE html>
// <html lang="en">
// <head>
//   <meta charset="UTF-8" />
//   <meta name="viewport" content="width=device-width, initial-scale=1.0" />
//   <meta name="color-scheme" content="light only" />
//   <title>Reset your FINASTO™ password</title>
// </head>
// <body style="margin:0;padding:0;background-color:#F1EADB;-webkit-text-size-adjust:100%;">
//   <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:#F1EADB;font-size:1px;line-height:1px;">
//     Use this secure link to choose a new password for your FINASTO™ account.
//   </div>
//   <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#F1EADB" style="background-color:#F1EADB;">
//     <tr><td align="center" style="padding:36px 16px;">
//       <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:580px;background-color:#FFFFFF;border-radius:20px;overflow:hidden;">
//         <tr>
//           <td align="center" bgcolor="#10260F" style="background-color:#10260F;padding:34px 32px 30px 32px;">
//             <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center"><tr>
//               <td align="center" bgcolor="#F7F1E6" style="background-color:#F7F1E6;border-radius:16px;padding:12px 18px;">
//                 <a href="https://www.finasto.id" target="_blank" style="text-decoration:none;">
//                   <img src="https://www.finasto.id/brand/finasto-logo.png" alt="FINASTO™" width="96" style="display:block;width:96px;height:auto;border:0;font-family:Georgia,'Times New Roman',serif;font-size:20px;letter-spacing:4px;color:#2B1810;" />
//                 </a>
//               </td>
//             </tr></table>
//             <div style="margin-top:16px;font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#E0A56D;">Coffee &amp; Tea from Indonesia</div>
//           </td>
//         </tr>
//         <tr><td height="4" bgcolor="#C9803F" style="height:4px;line-height:4px;font-size:0;background-color:#C9803F;">&nbsp;</td></tr>
//         <tr>
//           <td align="center" style="padding:34px 32px 0 32px;">
//             <span style="display:inline-block;background-color:#EEF3EA;color:#234D2A;border:1px solid #D5E1CE;border-radius:999px;padding:7px 16px;font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;">Password Reset</span>
//           </td>
//         </tr>
//         <tr>
//           <td align="center" style="padding:20px 36px 0 36px;font-family:Georgia,'Times New Roman',serif;font-size:30px;line-height:1.2;color:#2B1810;font-weight:bold;">Reset your password</td>
//         </tr>
//         <tr>
//           <td align="center" style="padding:14px 40px 0 40px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.7;color:#5F554D;">
//             We received a request to reset the password for your FINASTO™ account. Click the button below to choose a new one. This link expires in 1 hour.
//           </td>
//         </tr>
//         <tr>
//           <td align="center" style="padding:30px 32px 6px 32px;">
//             <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
//               <td align="center" bgcolor="#234D2A" style="background-color:#234D2A;border-radius:999px;border:2px solid #C9803F;">
//                 <a href="${href}" target="_blank" style="display:inline-block;padding:16px 44px;font-family:Arial,Helvetica,sans-serif;font-size:16px;font-weight:bold;color:#F7F1E6;text-decoration:none;border-radius:999px;">Reset password &rarr;</a>
//               </td>
//             </tr></table>
//           </td>
//         </tr>
//         <tr>
//           <td style="padding:28px 40px 0 40px;">
//             <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
//               <td height="1" style="height:1px;line-height:1px;font-size:0;background-color:#E4DAC8;">&nbsp;</td>
//             </tr></table>
//           </td>
//         </tr>
//         <tr>
//           <td style="padding:22px 40px 0 40px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.6;color:#2B1810;">
//             <strong>Didn&rsquo;t request this?</strong><br />
//             <span style="color:#7A6F66;">You can safely ignore this email. Your password will not change unless you click the button above and set a new one.</span>
//           </td>
//         </tr>
//         <tr>
//           <td style="padding:26px 40px 0 40px;">
//             <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#F7F1E6" style="background-color:#F7F1E6;border-radius:12px;"><tr>
//               <td style="padding:16px 18px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.6;color:#7A6F66;">
//                 Button not working? Copy and paste this link into your browser:<br />
//                 <a href="${href}" style="color:#234D2A;word-break:break-all;">${href}</a>
//               </td>
//             </tr></table>
//           </td>
//         </tr>
//         <tr>
//           <td align="center" style="padding:30px 40px 34px 40px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.7;color:#7A6F66;">
//             This email was sent to <strong style="color:#5F554D;">${email}</strong>.<br />
//             For your security, the link works for a limited time and can be used once.
//           </td>
//         </tr>
//         <tr>
//           <td align="center" bgcolor="#10260F" style="background-color:#10260F;padding:18px 32px;font-family:Georgia,'Times New Roman',serif;font-size:12px;letter-spacing:2px;color:#E0A56D;">&copy; FINASTO™</td>
//         </tr>
//       </table>
//     </td></tr>
//   </table>
// </body>
// </html>`;
// }

// export async function requestResetAction(
//   input: unknown,
// ): Promise<{ ok: true } | { error: string }> {
//   const parsed = emailSchema.safeParse(input);
//   if (!parsed.success) return { error: "Enter a valid email." };

//   try {
//     const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
//     const from = process.env.SUPPORT_FROM_EMAIL;
//     const apiKey = process.env.RESEND_KEY;

//     if (!siteUrl || !from || !apiKey) {
//       console.error("[reset] Missing env vars", {
//         NEXT_PUBLIC_SITE_URL: !!siteUrl,
//         RESEND_FROM_EMAIL: !!from,
//         RESEND_KEY: !!apiKey,
//       });
//       return { ok: true };
//     }

//     const admin = createAdminClient();
//     const { data, error } = await admin.auth.admin.generateLink({
//       type: "recovery",
//       email: parsed.data.email,
//     });

//     if (error) {
//       if (error.code !== "user_not_found") {
//         console.error("[reset] generateLink failed", error);
//       }
//       return { ok: true };
//     }

//     const tokenHash = data?.properties?.hashed_token;
//     if (!tokenHash) {
//       console.error("[reset] generateLink returned no hashed_token");
//       return { ok: true };
//     }

//     const link = `${siteUrl}/auth/confirm?token_hash=${encodeURIComponent(
//       tokenHash,
//     )}&type=recovery`;

//     const resend = new Resend(apiKey);
//     const { data: sent, error: sendError } = await resend.emails.send({
//       from,
//       to: parsed.data.email,
//       subject: "Reset your FINASTO™ password",
//       html: buildResetEmail(link, parsed.data.email),
//       text: `Reset your FINASTO password using this link (valid for 1 hour): ${link}\n\nIf you didn't request this, you can ignore this email.`,
//     });

//     if (sendError) {
//       console.error("[reset] Resend rejected the email", sendError);
//     } else {
//       console.log("[reset] Email accepted by Resend", sent?.id);
//     }
//   } catch (e) {
//     console.error("[reset] unexpected failure", e);
//   }

//   return { ok: true };
// }

// export async function updatePasswordAction(
//   input: unknown,
// ): Promise<{ error: string } | void> {
//   const parsed = passwordSchema.safeParse(input);
//   if (!parsed.success)
//     return { error: "Password must be at least 8 characters." };
//   const supabase = await createClient();
//   const { data } = await supabase.auth.getUser();
//   if (!data.user) return { error: "Reset link expired. Request a new one." };

//   const isAdmin = data.user.app_metadata?.role === "admin";

//   const { error } = await supabase.auth.updateUser({
//     password: parsed.data.password,
//   });
//   if (error) return { error: "Could not update password. Try again." };

//   await supabase.auth.signOut();
//   redirect(isAdmin ? (process.env.ADMIN_LOGIN_PATH ?? "/sign-in") : "/sign-in");
// }
export function buildResetEmail(link: string, email: string) {
  const href = link.replace(/&/g, "&amp;"); // safe inside HTML attributes

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light only" />
  <meta name="supported-color-schemes" content="light only" />
  <title>Reset your FINASTO™ password</title>
</head>
<body style="margin:0;padding:0;background-color:#F1EADB;-webkit-text-size-adjust:100%;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:#F1EADB;font-size:1px;line-height:1px;">
    Use this secure link to choose a new password for your FINASTO™ account.
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#F1EADB" style="background-color:#F1EADB;">
    <tr>
      <td align="center" style="padding:36px 16px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:580px;background-color:#FFFFFF;border-radius:20px;overflow:hidden;box-shadow:0 18px 40px rgba(16,38,15,0.12);">

          <!-- Header -->
          <tr>
            <td align="center" bgcolor="#10260F" style="background-color:#10260F;background-image:linear-gradient(135deg,#10260F 0%,#1B4A24 100%);padding:34px 32px 30px 32px;">
              <a href="https://www.finasto.id" target="_blank" style="text-decoration:none;font-family:Georgia,'Times New Roman',serif;font-size:34px;font-weight:bold;letter-spacing:8px;color:#E0A56D;">FINASTO™</a>
            </td>
          </tr>

          <!-- Copper rule -->
          <tr>
            <td height="4" bgcolor="#C9803F" style="height:4px;line-height:4px;font-size:0;background-color:#C9803F;background-image:linear-gradient(90deg,#C9803F 0%,#E0A56D 50%,#C9803F 100%);">&nbsp;</td>
          </tr>

          <!-- Badge -->
          <tr>
            <td align="center" style="padding:34px 32px 0 32px;">
              <span style="display:inline-block;background-color:#EEF3EA;color:#234D2A;border:1px solid #D5E1CE;border-radius:999px;padding:7px 16px;font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;">Password Reset</span>
            </td>
          </tr>

          <!-- Heading -->
          <tr>
            <td align="center" style="padding:20px 36px 0 36px;font-family:Georgia,'Times New Roman',serif;font-size:30px;line-height:1.2;color:#2B1810;font-weight:bold;">Reset your password</td>
          </tr>

          <!-- Intro -->
          <tr>
            <td align="center" style="padding:14px 40px 0 40px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.7;color:#5F554D;">
              We received a request to reset the password for your FINASTO™ account. Click the button below to choose a new one.
            </td>
          </tr>

          <!-- Button -->
          <tr>
            <td align="center" style="padding:30px 32px 6px 32px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="center" bgcolor="#234D2A" style="background-color:#234D2A;border-radius:999px;border:2px solid #C9803F;">
                    <a href="${href}" target="_blank" style="display:inline-block;padding:16px 28px;white-space:nowrap;font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;color:#F7F1E6;text-decoration:none;border-radius:999px;">Reset password &rarr;</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Closing line -->
          <tr>
            <td align="center" style="padding:26px 40px 0 40px;font-family:Georgia,'Times New Roman',serif;font-size:15px;line-height:1.6;font-style:italic;color:#234D2A;">
              Thank you for being part of the FINASTO™ community!
            </td>
          </tr>

          <!-- Divider -->
          <tr>
            <td style="padding:28px 40px 0 40px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td height="1" style="height:1px;line-height:1px;font-size:0;background-color:#E4DAC8;">&nbsp;</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="padding:28px 40px 34px 40px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.7;color:#7A6F66;">
              This email was sent to <strong style="color:#5F554D;">${email}</strong>.<br />
              For your security, the link works for a limited time and can be used once.<br />
              If you did not request a password reset, you can safely ignore this email.
            </td>
          </tr>

          <!-- Bottom band -->
          <tr>
            <td align="center" bgcolor="#10260F" style="background-color:#10260F;padding:18px 32px;font-family:Georgia,'Times New Roman',serif;font-size:12px;letter-spacing:2px;color:#E0A56D;">&copy; FINASTO™</td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}