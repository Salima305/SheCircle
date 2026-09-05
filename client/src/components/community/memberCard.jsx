import { Mail, ShieldCheck, User } from "lucide-react";

function MemberCard({ member }) {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center">
          <User className="text-indigo-600" size={22} />
        </div>

        <div className="min-w-0">
          <h3 className="font-semibold text-gray-800">{member.name}</h3>

          <div className="flex items-center gap-2 text-gray-500 text-sm mt-1">
            <Mail size={14} />
            <span className="min-w-0 break-all">{member.email}</span>
          </div>
        </div>
      </div>

      <span
        className={`self-start px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1 sm:self-auto
        ${
          member.role === "admin"
            ? "bg-indigo-100 text-indigo-700"
            : "bg-green-100 text-green-700"
        }`}
      >
        <ShieldCheck size={14} />
        {member.role}
      </span>
    </div>
  );
}

export default MemberCard;
