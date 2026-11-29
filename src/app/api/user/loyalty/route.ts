import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";
import LoyaltyPoints from "@/services/models/LoyaltyPoints";
import connectDB from "@/lib/db";

export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 },
    );
  }

  try {
    await connectDB();

    // Get user's loyalty points, create if doesn't exist
    let loyaltyData = await LoyaltyPoints.findOne({ userId: session.user.id });

    if (!loyaltyData) {
      // Create loyalty points record with 0 points if user doesn't have one
      loyaltyData = await LoyaltyPoints.create({
        userId: session.user.id,
        points: 0,
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        points: loyaltyData.points,
        userId: loyaltyData.userId,
      },
    });
  } catch (error) {
    console.error("Error fetching user loyalty points:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Server Error",
      },
      { status: 500 },
    );
  }
}
