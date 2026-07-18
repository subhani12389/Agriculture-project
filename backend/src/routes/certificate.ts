import { Router } from "express";
import { createClient } from "@supabase/supabase-js";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import QRCode from "qrcode";
import crypto from "crypto";

const router = Router();

router.post("/generate", async (req, res) => {
  try {
    const { enrollment_id } = req.body;

    if (!enrollment_id) {
      return res.status(400).json({ error: "Missing enrollment ID." });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    // 1. Fetch enrollment, profile, and course details
    const { data: enrollment, error: enrollError } = await supabase
      .from("enrollments")
      .select(`
        id,
        status,
        student_id,
        course_id,
        profiles (full_name, email, student_code),
        courses (title, duration_weeks)
      `)
      .eq("id", enrollment_id)
      .single();

    if (enrollError || !enrollment) {
      return res.status(404).json({ error: "Enrollment record not found." });
    }

    const student = enrollment.profiles as any;
    const course = enrollment.courses as any;

    // 2. Validate prerequisites: check attendance
    const { data: attendance } = await supabase
      .from("attendance")
      .select("status")
      .eq("enrollment_id", enrollment_id);

    const totalSessions = attendance ? attendance.length : 0;
    const presentSessions = attendance
      ? attendance.filter((a) => a.status === "present" || a.status === "late").length
      : 0;
    const attendanceRate = totalSessions > 0 ? (presentSessions / totalSessions) * 100 : 100;

    if (attendanceRate < 75) {
      return res.status(400).json({
        error: `Prerequisite failed: Attendance rate is ${Math.round(attendanceRate)}% (Minimum 75% required).`,
      });
    }

    // Validate prerequisites: check exam
    const { data: exam } = await supabase
      .from("exams")
      .select("id, passing_marks")
      .eq("course_id", enrollment.course_id)
      .eq("is_active", true)
      .maybeSingle();

    if (exam) {
      const { data: response } = await supabase
        .from("exam_responses")
        .select("score")
        .eq("exam_id", exam.id)
        .eq("student_id", enrollment.student_id)
        .maybeSingle();

      if (!response || Number(response.score) < Number(exam.passing_marks)) {
        return res.status(400).json({
          error: `Prerequisite failed: Student has not passed the final examination.`,
        });
      }
    }

    // 3. Check if certificate is already generated
    let { data: certificate, error: certError } = await supabase
      .from("certificates")
      .select("*")
      .eq("enrollment_id", enrollment_id)
      .maybeSingle();

    let certNumber = certificate?.certificate_number;
    let verificationCode = certificate?.verification_code;

    if (!certificate) {
      const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
      certNumber = `CERT-2026-${suffix}`;
      verificationCode = `VERIFY-${crypto.randomBytes(5).toString("hex").toUpperCase()}`;

      const { data: newCert, error: createError } = await supabase
        .from("certificates")
        .insert({
          enrollment_id: enrollment_id,
          certificate_number: certNumber,
          verification_code: verificationCode,
          signed_by: "Dr. Vasundhara Sen, Director",
          is_valid: true,
        })
        .select("*")
        .single();

      if (createError) {
        console.error("DB Certificate creation failed:", createError);
        return res.status(500).json({ error: "Failed to allocate certificate in database." });
      }
      certificate = newCert;

      // Update enrollment status to completed
      await supabase
        .from("enrollments")
        .update({ status: "completed" })
        .eq("id", enrollment_id);
    }

    // 4. Generate Certificate PDF using pdf-lib
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([841.89, 595.27]);
    const { width, height } = page.getSize();

    const fontTimesBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
    const fontTimesItalic = await pdfDoc.embedFont(StandardFonts.TimesRomanItalic);
    const fontTimes = await pdfDoc.embedFont(StandardFonts.TimesRoman);
    const fontHelvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);

    const loamColor = rgb(0.11, 0.1, 0.09);
    const mossColor = rgb(0.18, 0.35, 0.27);
    const wheatColor = rgb(0.83, 0.64, 0.45);
    const greyColor = rgb(0.4, 0.4, 0.4);

    // Border
    page.drawRectangle({
      x: 20,
      y: 20,
      width: width - 40,
      height: height - 40,
      borderColor: mossColor,
      borderWidth: 4,
    });

    page.drawRectangle({
      x: 28,
      y: 28,
      width: width - 56,
      height: height - 56,
      borderColor: wheatColor,
      borderWidth: 1.5,
    });

    const corners = [
      { x: 32, y: 32 },
      { x: width - 42, y: 32 },
      { x: 32, y: height - 42 },
      { x: width - 42, y: height - 42 },
    ];
    corners.forEach((c) => {
      page.drawCircle({
        x: c.x,
        y: c.y,
        size: 4,
        color: wheatColor,
      });
    });

    const titleText = "AGRISKILL ACADEMY";
    const titleWidth = fontTimesBold.widthOfTextAtSize(titleText, 32);
    page.drawText(titleText, {
      x: width / 2 - titleWidth / 2,
      y: height - 90,
      size: 32,
      font: fontTimesBold,
      color: mossColor,
    });

    const subTitleText = "INNOVATIVE SUSTAINABLE AGRICULTURAL TRAINING";
    const subTitleWidth = fontTimes.widthOfTextAtSize(subTitleText, 10);
    page.drawText(subTitleText, {
      x: width / 2 - subTitleWidth / 2,
      y: height - 110,
      size: 10,
      font: fontTimes,
      color: loamColor,
    });

    const certDeclare = "CERTIFICATE OF GRADUATION";
    const certDeclareWidth = fontTimesBold.widthOfTextAtSize(certDeclare, 20);
    page.drawText(certDeclare, {
      x: width / 2 - certDeclareWidth / 2,
      y: height - 170,
      size: 20,
      font: fontTimesBold,
      color: wheatColor,
    });

    const certifyText = "This is to certify that";
    const certifyWidth = fontTimesItalic.widthOfTextAtSize(certifyText, 14);
    page.drawText(certifyText, {
      x: width / 2 - certifyWidth / 2,
      y: height - 210,
      size: 14,
      font: fontTimesItalic,
      color: loamColor,
    });

    const nameText = student.full_name.toUpperCase();
    const nameWidth = fontTimesBold.widthOfTextAtSize(nameText, 26);
    page.drawText(nameText, {
      x: width / 2 - nameWidth / 2,
      y: height - 260,
      size: 26,
      font: fontTimesBold,
      color: mossColor,
    });

    const courseText1 = "has successfully completed all requirements of the certificate course";
    const courseText1Width = fontTimes.widthOfTextAtSize(courseText1, 14);
    page.drawText(courseText1, {
      x: width / 2 - courseText1Width / 2,
      y: height - 300,
      size: 14,
      font: fontTimes,
      color: loamColor,
    });

    const courseTitle = `"${course.title}"`;
    const courseTitleWidth = fontTimesBold.widthOfTextAtSize(courseTitle, 18);
    page.drawText(courseTitle, {
      x: width / 2 - courseTitleWidth / 2,
      y: height - 330,
      size: 18,
      font: fontTimesBold,
      color: loamColor,
    });

    const durationText = `a ${course.duration_weeks}-week short-term vocational training program of the academy.`;
    const durationWidth = fontTimes.widthOfTextAtSize(durationText, 13);
    page.drawText(durationText, {
      x: width / 2 - durationWidth / 2,
      y: height - 360,
      size: 13,
      font: fontTimes,
      color: loamColor,
    });

    // Verification QR Code
    const origin = req.headers.origin || "http://localhost:3000";
    const verificationUrl = `${origin}/verify/${verificationCode}`;
    const qrDataUrl = await QRCode.toDataURL(verificationUrl, { margin: 1, width: 100 });
    const qrImageBytes = Buffer.from(qrDataUrl.split(",")[1], "base64");
    const qrImage = await pdfDoc.embedPng(qrImageBytes);
    
    page.drawImage(qrImage, {
      x: 75,
      y: 65,
      width: 90,
      height: 90,
    });

    page.drawText("Scan to Verify Credential", {
      x: 60,
      y: 50,
      size: 8,
      font: fontHelvetica,
      color: greyColor,
    });

    // Signatures
    page.drawLine({
      start: { x: width - 250, y: 105 },
      end: { x: width - 75, y: 105 },
      thickness: 1.5,
      color: mossColor,
    });

    page.drawText("Vasundhara Sen", {
      x: width - 210,
      y: 112,
      size: 18,
      font: fontTimesItalic,
      color: mossColor,
    });

    page.drawText("Authorized Signature", {
      x: width - 200,
      y: 90,
      size: 9,
      font: fontHelvetica,
      color: loamColor,
    });
    page.drawText("AgriSkill Certifications Board", {
      x: width - 220,
      y: 75,
      size: 8,
      font: fontHelvetica,
      color: greyColor,
    });

    // Metadata footer
    page.drawText(`Certificate ID: ${certNumber}`, {
      x: width / 2 - 100,
      y: 90,
      size: 8.5,
      font: fontHelvetica,
      color: loamColor,
    });
    page.drawText(`Issued: ${new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}`, {
      x: width / 2 - 100,
      y: 75,
      size: 8.5,
      font: fontHelvetica,
      color: loamColor,
    });
    page.drawText(`Verifiable ID: ${verificationCode}`, {
      x: width / 2 - 100,
      y: 60,
      size: 8.5,
      font: fontHelvetica,
      color: loamColor,
    });

    const pdfBytes = await pdfDoc.save();

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="Certificate_${certNumber}.pdf"`);
    res.setHeader("Content-Length", pdfBytes.length.toString());
    
    return res.status(200).send(Buffer.from(pdfBytes));
  } catch (err: any) {
    console.error("Certificate API error:", err);
    return res.status(500).json({ error: err.message || "Failed to generate certificate." });
  }
});

export default router;
