import MemberCard from "./MemberCard";

function MembersSection({ members }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mt-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-5">
        Members ({members.length})
      </h2>

      {members.length === 0 ? (
        <p className="text-gray-500 text-center py-6">No members found.</p>
      ) : (
        <div className="space-y-4">
          {members.map((member) => (
            <MemberCard key={member._id} member={member} />
          ))}
        </div>
      )}
    </div>
  );
}
export default MembersSection;
