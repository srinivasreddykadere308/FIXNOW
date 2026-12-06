import bcrypt from "bcrypt";
import prisma from "./config/prisma";

const email = "worker1@fixnow.com";
const newPassword = "Agent@12345";

async function resetPassword() {
  try {
    const passwordHash = await bcrypt.hash(newPassword, 12);

    const user = await prisma.user.update({
      where: {
        email,
      },
      data: {
        passwordHash,
        role: "AGENT",
      },
    });

    console.log("Agent password reset successfully");
    console.log("Email:", user.email);
    console.log("New password: Agent@12345");
  } catch (error) {
    console.error("Password reset failed:", error);
  } finally {
    await prisma.$disconnect();
  }
}

resetPassword();