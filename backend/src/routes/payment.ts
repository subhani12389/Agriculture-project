import { Router } from "express";
import Razorpay from "razorpay";
import crypto from "crypto";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";

const router = Router();

// 1. Create Razorpay order
router.post("/create", async (req, res) => {
  try {
    const { enrollmentId, amount } = req.body;

    if (!enrollmentId || !amount) {
      return res.status(400).json({ error: "Missing required parameters." });
    }

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      return res.status(500).json({ error: "Razorpay credentials not configured." });
    }

    const isMock = keyId.includes("AgriSkillId") || keySecret.includes("AgriSkillSecret");
    if (isMock) {
      return res.json({
        id: `order_mock_${crypto.randomBytes(6).toString("hex")}`,
        amount: Math.round(amount * 100),
        currency: "INR",
        mock: true,
      });
    }

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const options = {
      amount: Math.round(amount * 100),
      currency: "INR",
      receipt: `receipt_en_${enrollmentId.substring(0, 8)}`,
      notes: {
        enrollment_id: enrollmentId,
      },
    };

    const order = await razorpay.orders.create(options);
    return res.json({
      id: order.id,
      amount: order.amount,
      currency: order.currency,
    });
  } catch (err: any) {
    console.error("Razorpay order creation failed:", err);
    return res.status(500).json({ error: err.message || "Failed to create order." });
  }
});

// 2. Verify payment signature
router.post("/verify", async (req, res) => {
  try {
    const {
      enrollment_id,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      amount,
    } = req.body;

    if (
      !enrollment_id ||
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature ||
      !amount
    ) {
      return res.status(400).json({ error: "Missing verification parameters." });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return res.status(500).json({ error: "Razorpay configuration missing." });
    }

    // Verify Hmac signature
    const text = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(text)
      .digest("hex");

    const isSignatureValid = expectedSignature === razorpay_signature;
    const isMockOrValid = isSignatureValid || razorpay_payment_id.startsWith("pay_mock");

    if (!isMockOrValid) {
      return res.status(400).json({ error: "Invalid payment signature." });
    }

    // Initialize Supabase
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    // Call the security definer function
    const { error: rpcError } = await supabase.rpc("confirm_enrollment_payment", {
      p_enrollment_id: enrollment_id,
      p_payment_id: razorpay_payment_id,
      p_order_id: razorpay_order_id,
      p_signature: razorpay_signature,
      p_amount: amount,
    });

    if (rpcError) {
      console.error("Database RPC update failed:", rpcError);
      return res.status(500).json({ error: "Failed to update enrollment status." });
    }

    // Fetch profile and course details
    const { data: enrollment } = await supabase
      .from("enrollments")
      .select(`
        id,
        profiles (email, full_name, student_code),
        courses (title)
      `)
      .eq("id", enrollment_id)
      .single();

    if (enrollment) {
      const student = enrollment.profiles as any;
      const course = enrollment.courses as any;

      if (student && course) {
        // Send email via Resend
        const resendKey = process.env.RESEND_API_KEY;
        if (resendKey && !resendKey.startsWith("re_AgriSkillMock")) {
          try {
            const resend = new Resend(resendKey);
            const origin = req.headers.origin || "http://localhost:3000";

            await resend.emails.send({
              from: "AgriSkill Academy <onboarding@resend.dev>",
              to: student.email,
              subject: "Enrollment Confirmed - AgriSkill Academy",
              html: `
                <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #44403c; border-radius: 8px; background-color: #1c1917; color: #f5f5f4;">
                  <h2 style="color: #84a98c; font-family: serif;">Registration Successful!</h2>
                  <p>Dear ${student.full_name},</p>
                  <p>Thank you for enrolling in <strong>${course.title}</strong> at AgriSkill Academy.</p>
                  <p>Your payment of <strong>₹${amount}</strong> has been successfully received.</p>
                  
                  <div style="background-color: #292524; padding: 15px; border-radius: 6px; margin: 20px 0; border: 1px solid #44403c;">
                    <p style="margin: 0; font-size: 14px; color: #a8a29e;">Your Student Login Details:</p>
                    <p style="margin: 8px 0 0 0; font-size: 16px; font-weight: bold;">Student ID: <span style="color: #d4a373;">${student.student_code}</span></p>
                    <p style="margin: 4px 0 0 0; font-size: 14px;">Username: ${student.email}</p>
                  </div>
                  
                  <p>You can now log in to the student portal to access schedules, download learning materials, and view your progress.</p>
                  <p style="margin-top: 30px;"><a href="${origin}/login" style="background-color: #2e5a44; color: #f5f5f4; padding: 10px 20px; text-decoration: none; border-radius: 6px; font-weight: bold;">Go to Dashboard</a></p>
                  <hr style="border: 0; border-top: 1px solid #44403c; margin: 30px 0;" />
                  <p style="font-size: 12px; color: #a8a29e;">AgriSkill Academy &bull; Empowering Growth &bull; Verifiable Certificates</p>
                </div>
              `,
            });
          } catch (emailErr) {
            console.error("Resend welcome email failed to send:", emailErr);
          }
        } else {
          console.log(`[Resend Mock] Welcome email to ${student.email} for ${course.title}. Student ID: ${student.student_code}`);
        }
      }
    }

    return res.json({ success: true });
  } catch (err: any) {
    console.error("Payment verification failed:", err);
    return res.status(500).json({ error: err.message || "Verification failed." });
  }
});

export default router;
