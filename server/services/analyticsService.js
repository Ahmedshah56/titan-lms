import Enrollment from "../models/Enrollment.js";
import QuizAttempt from "../models/QuizAttempt.js";
import Submission from "../models/Submission.js";
import Assignment from "../models/Assignment.js";

export async function getStudentSuccess(studentId) {
  const enrollments = await Enrollment.find({ student: studentId });
  const attempts = await QuizAttempt.find({ student: studentId });
  const submissions = await Submission.find({ student: studentId }).populate("assignment");

  const courseProgress = enrollments.length
    ? enrollments.reduce((a, e) => a + e.progress, 0) / enrollments.length : 0;
  const quizPerformance = attempts.length
    ? attempts.reduce((a, q) => a + (q.percentage || 0), 0) / attempts.length : 0;
  const graded = submissions.filter(s => Number.isFinite(s.score));
  const assignmentPerformance = graded.length
    ? graded.reduce((a, s) => a + s.score, 0) / graded.length : 0;

  const recentActivity = Math.min(100, enrollments.reduce((a, e) => a + e.completedLessons.length * 8, 0));
  const consistency = Math.min(100, 50 + enrollments.reduce((a, e) => a + e.progress, 0) / Math.max(1, enrollments.length) / 2);

  const score = Math.round(
    courseProgress * .25 +
    quizPerformance * .25 +
    assignmentPerformance * .20 +
    recentActivity * .15 +
    consistency * .15
  );

  let status = "AT RISK";
  if (score >= 80) status = "ON TRACK";
  else if (score >= 60) status = "NEEDS ATTENTION";

  return {
    score,
    status,
    breakdown: {
      courseProgress: Math.round(courseProgress),
      quizPerformance: Math.round(quizPerformance),
      assignmentPerformance: Math.round(assignmentPerformance),
      learningActivity: Math.round(recentActivity),
      consistency: Math.round(consistency)
    }
  };
}

export async function detectRisk(studentId) {
  const analytics = await getStudentSuccess(studentId);
  const reasons = [];
  const attempts = await QuizAttempt.find({ student: studentId });
  const submissions = await Submission.find({ student: studentId }).populate("assignment");

  const quizAvg = attempts.length
    ? attempts.reduce((a, q) => a + q.percentage, 0) / attempts.length : 100;

  if (quizAvg < 50) reasons.push("Quiz average is below 50%");
  if (analytics.breakdown.courseProgress < 45) reasons.push("Course progress is below expected pace");
  if (submissions.filter(s => s.assignment?.dueDate && new Date(s.assignment.dueDate) < new Date() && s.status !== "graded").length >= 2)
    reasons.push("Multiple overdue assignments");
  if (analytics.breakdown.learningActivity < 35) reasons.push("Low recent learning activity");

  let riskLevel = "LOW";
  if (analytics.score < 60 || reasons.length >= 3) riskLevel = "HIGH";
  else if (analytics.score < 80 || reasons.length) riskLevel = "MEDIUM";

  return {
    ...analytics,
    riskLevel,
    reasons,
    recommendedActions: reasons.length
      ? ["Send a reminder", "Review progress", "Offer targeted support"]
      : ["Keep encouraging consistent progress"]
  };
}
