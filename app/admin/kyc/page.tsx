import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";
import KYCClient from "./KYCClient";

async function getKYCUsers() {
    await connectDB();
    const users = await User.find({ kycStatus: { $in: ["PENDING", "VERIFIED", "REJECTED"] }, role: "user" })
        .select("fullName email phone pan dob kycStatus createdAt")
        .sort({ updatedAt: -1 })
        .lean();
    
    return users.map((u: any) => ({
        ...u,
        _id: u._id.toString(),
        createdAt: u.createdAt.toISOString(),
    }));
}

export default async function KYCManagementPage() {
    const users = await getKYCUsers();

    const pending = users.filter((u: any) => u.kycStatus === "PENDING").length;
    const verified = users.filter((u: any) => u.kycStatus === "VERIFIED").length;
    const rejected = users.filter((u: any) => u.kycStatus === "REJECTED").length;

    return <KYCClient initialUsers={users} counts={{ pending, verified, rejected }} />;
}
