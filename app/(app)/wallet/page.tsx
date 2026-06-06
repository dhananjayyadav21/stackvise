import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import WalletClient from "./WalletClient";
import User from "@/lib/models/User";
import WalletTransaction from "@/lib/models/Wallet";

export default async function WalletPage() {
    const user = await getCurrentUser();
    if (!user) redirect("/login");

    await connectDB();

    const dbUser = await User.findById(user._id).lean();
    if (!dbUser) redirect("/login");

    const rawTransactions = await WalletTransaction.find({ userId: user._id })
        .sort({ createdAt: -1 })
        .limit(20)
        .lean();

    const transactions = rawTransactions.map((t: any) => ({
        ...t,
        _id: t._id.toString(),
        userId: t.userId.toString(),
        createdAt: t.createdAt.toISOString(),
        updatedAt: t.updatedAt.toISOString(),
    }));

    return <WalletClient balance={dbUser.balance || 0} initialTransactions={transactions} />;
}
